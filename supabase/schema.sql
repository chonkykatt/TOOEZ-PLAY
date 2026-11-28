-- =====================================================================================
-- TOOEZ Play: máy chủ cho tài khoản, đồng bộ tiến độ, giải đấu tuần, bảng xếp hạng,
-- thống kê "x% người chọn sai", báo câu sai, bình chọn truyện.
-- Chạy TOÀN BỘ file này một lần trong Supabase → SQL Editor của project RIÊNG cho TOOEZ Play.
-- Chạy lại nhiều lần không sao (mọi lệnh đều "if not exists" / "or replace").
--
-- Nguyên tắc an toàn:
--  * Web chỉ dùng khóa publishable (anon). Không bao giờ đưa khóa secret / service_role vào web hay git.
--  * Mỗi người chỉ đọc / sửa được tiến độ của mình. Bảng điểm KHÔNG cho ghi thẳng: chỉ cộng điểm qua hàm
--    add_stars có giới hạn mỗi phút và mỗi ngày, nên sửa máy cũng không nhảy lên top được.
--  * Bảng xếp hạng chỉ lộ tên hiển thị + dáng mèo. Không bao giờ lộ email.
-- =====================================================================================

-- ---------- tiện ích: tuần (thứ Hai, giờ Việt Nam) ----------
create or replace function public.play_week(at timestamptz default now()) returns date
language sql stable set search_path = '' as $$
  select date_trunc('week', at at time zone 'Asia/Ho_Chi_Minh')::date
$$;

-- ---------- hồ sơ công khai ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default 'Mèo ẩn danh' check (char_length(name) between 2 and 20),
  look jsonb not null default '{}'::jsonb check (pg_column_size(look) < 2000),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "profiles: ai cũng xem" on public.profiles;
drop policy if exists "profiles: sửa của mình" on public.profiles;
create policy "profiles: ai cũng xem" on public.profiles for select to anon, authenticated using (true);
create policy "profiles: sửa của mình" on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
-- không cho tự thêm / xóa hồ sơ: hồ sơ được tạo tự động khi có tài khoản (trigger bên dưới)

-- tên hiển thị: chỉ chữ, số, khoảng trắng, . _ - ; chặn từ bậy và tên giả danh
create or replace function public.play_name_ok(n text) returns boolean
language sql immutable set search_path = '' as $$
  select n ~ '^[[:alnum:] ._-]{2,20}$'
     and lower(n) !~ '(địt|đụ|lồn|cặc|buồi|đéo|đĩ|vcl|vkl|vãi lồn|đm|dmm|dcm|clm|đcm|fuck|shit|bitch|cunt|dick|porn|sex|admin|tooez|moderator|quản trị)'
$$;
create or replace function public.play_profiles_guard() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.name := btrim(regexp_replace(new.name, '\s+', ' ', 'g'));
  if not public.play_name_ok(new.name) then raise exception 'Tên không hợp lệ' using errcode = '22023'; end if;
  if tg_op = 'UPDATE' then new.id := old.id; new.created_at := old.created_at; end if;
  return new;
end $$;
drop trigger if exists play_profiles_guard on public.profiles;
create trigger play_profiles_guard before insert or update on public.profiles for each row execute function public.play_profiles_guard();

-- tự tạo hồ sơ khi có tài khoản mới (kể cả tài khoản ẩn danh)
create or replace function public.play_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name) values (new.id, 'Mèo ' || lpad((floor(random() * 10000))::int::text, 4, '0'))
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists play_on_auth_user on auth.users;
create trigger play_on_auth_user after insert on auth.users for each row execute function public.play_new_user();

-- ---------- tiến độ (đồng bộ giữa các máy) ----------
create table if not exists public.progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null check (pg_column_size(data) < 600000),
  updated_at timestamptz not null default now()
);
alter table public.progress enable row level security;
drop policy if exists "progress: đọc của mình" on public.progress;
drop policy if exists "progress: thêm của mình" on public.progress;
drop policy if exists "progress: sửa của mình" on public.progress;
create policy "progress: đọc của mình" on public.progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "progress: thêm của mình" on public.progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "progress: sửa của mình" on public.progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- ---------- giải đấu tuần + điểm theo trò (không ai đọc / ghi thẳng, chỉ qua hàm) ----------
create table if not exists public.league (
  wk date not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  tier smallint not null default 0 check (tier between 0 and 5),
  grp int not null,
  xp int not null default 0 check (xp >= 0),
  primary key (wk, user_id)
);
create index if not exists league_grp on public.league (wk, tier, grp);
create index if not exists league_top on public.league (wk, xp desc);
create table if not exists public.mode_week (
  wk date not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  mode text not null check (mode in ('tok', 'ghep', 'an', 'sua', 'drama', 'tap')),
  xp int not null default 0,
  primary key (wk, user_id, mode)
);
create index if not exists mode_week_top on public.mode_week (wk, mode, xp desc);
create table if not exists public.rate (
  user_id uuid primary key references auth.users (id) on delete cascade,
  s_min timestamptz, s_n int not null default 0,      -- ⭐ trong phút hiện tại
  s_day date, s_dn int not null default 0,            -- ⭐ trong ngày
  a_min timestamptz, a_n int not null default 0,      -- số câu ghi thống kê trong phút
  r_day date, r_n int not null default 0              -- số báo lỗi trong ngày
);
alter table public.league enable row level security;
alter table public.mode_week enable row level security;
alter table public.rate enable row level security;

-- hạng tuần mới: dựa vào kết quả tuần gần nhất đã chơi. Top 5 nhóm lên, 5 người cuối (nhóm từ 10 người) xuống.
create or replace function public.play_last_result(uid uuid, before date)
returns table (wk date, tier smallint, rank int, size int, move int)
language sql stable security definer set search_path = '' as $$
  with mine as (select l.wk, l.tier, l.grp from public.league l where l.user_id = uid and l.wk < before order by l.wk desc limit 1),
  g as (select l.user_id, l.xp, rank() over (order by l.xp desc) as rk, count(*) over () as sz
        from public.league l, mine where l.wk = mine.wk and l.tier = mine.tier and l.grp = mine.grp)
  select mine.wk, mine.tier, g.rk::int, g.sz::int,
    case when g.rk <= 5 and g.sz >= 5 and mine.tier < 5 then 1
         when g.sz >= 10 and g.rk > g.sz - 5 and mine.tier > 0 then -1 else 0 end
  from mine join g on g.user_id = uid
$$;
revoke all on function public.play_last_result(uuid, date) from public, anon, authenticated;

-- cộng ⭐: gọi theo lô (web gom ⭐ khoảng 20 giây gửi một lần). Giới hạn 150⭐/phút, 4000⭐/ngày.
create or replace function public.add_stars(n int, mode text default 'tok') returns jsonb
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare
  uid uuid := auth.uid(); w date := public.play_week(); r public.rate; t smallint; g int; last record; cur public.league;
begin
  if uid is null then raise exception 'Chưa đăng nhập' using errcode = '28000'; end if;
  n := least(greatest(coalesce(n, 0), 0), 150);
  if mode is null or mode not in ('tok', 'ghep', 'an', 'sua', 'drama', 'tap') then mode := 'tok'; end if;
  insert into public.rate (user_id) values (uid) on conflict (user_id) do nothing;
  select * into r from public.rate where user_id = uid for update;
  if r.s_min is distinct from date_trunc('minute', now()) then r.s_min := date_trunc('minute', now()); r.s_n := 0; end if;
  if r.s_day is distinct from current_date then r.s_day := current_date; r.s_dn := 0; end if;
  n := least(n, greatest(0, 150 - r.s_n), greatest(0, 4000 - r.s_dn));
  update public.rate set s_min = r.s_min, s_n = r.s_n + n, s_day = r.s_day, s_dn = r.s_dn + n where user_id = uid;

  select * into cur from public.league where wk = w and user_id = uid;
  if not found then
    select * into last from public.play_last_result(uid, w);
    t := coalesce(last.tier + last.move, 0);
    perform pg_advisory_xact_lock(hashtext('league' || w::text || t::text));
    select l.grp into g from public.league l where l.wk = w and l.tier = t group by l.grp having count(*) < 20 order by l.grp limit 1;
    if g is null then select coalesce(max(l.grp), 0) + 1 into g from public.league l where l.wk = w and l.tier = t; end if;
    insert into public.league (wk, user_id, tier, grp, xp) values (w, uid, t, g, 0) returning * into cur;
  end if;
  if n > 0 then
    update public.league set xp = xp + n where wk = w and user_id = uid returning * into cur;
    insert into public.mode_week (wk, user_id, mode, xp) values (w, uid, mode, n)
      on conflict (wk, user_id, mode) do update set xp = public.mode_week.xp + excluded.xp;
  end if;
  return jsonb_build_object('wk', w, 'tier', cur.tier, 'grp', cur.grp, 'xp', cur.xp, 'added', n);
end $$;

-- bảng của nhóm mình tuần này (+ kết quả tuần trước để web phát thưởng / báo lên hạng)
create or replace function public.my_league() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare uid uuid := auth.uid(); w date := public.play_week(); cur public.league; last record; rows jsonb;
begin
  if uid is null then return null; end if;
  select * into cur from public.league where wk = w and user_id = uid;
  select * into last from public.play_last_result(uid, w);
  if cur.user_id is not null then
    select jsonb_agg(jsonb_build_object('name', p.name, 'look', p.look, 'xp', l.xp, 'me', l.user_id = uid) order by l.xp desc, l.user_id = uid desc)
      into rows from public.league l join public.profiles p on p.id = l.user_id
      where l.wk = w and l.tier = cur.tier and l.grp = cur.grp;
  end if;
  return jsonb_build_object('wk', w, 'tier', coalesce(cur.tier, coalesce(last.tier + last.move, 0)), 'joined', cur.user_id is not null, 'rows', coalesce(rows, '[]'::jsonb),
    'last', case when last.wk is null then null else jsonb_build_object('wk', last.wk, 'tier', last.tier, 'rank', last.rank, 'size', last.size, 'move', last.move) end);
end $$;

-- bảng xếp hạng tuần: toàn bộ (mode = null) hoặc theo trò. Trả top + hạng của mình.
create or replace function public.top_week(mode text default null, lim int default 50) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
#variable_conflict use_column
declare uid uuid := auth.uid(); w date := public.play_week(); rows jsonb; me jsonb;
begin
  lim := least(greatest(coalesce(lim, 50), 1), 100);
  if mode is null then
    select jsonb_agg(x) into rows from (select jsonb_build_object('name', p.name, 'look', p.look, 'xp', l.xp, 'me', l.user_id = uid) x
      from public.league l join public.profiles p on p.id = l.user_id where l.wk = w and l.xp > 0 order by l.xp desc limit lim) s;
    select jsonb_build_object('xp', l.xp, 'rank', (select count(*) + 1 from public.league o where o.wk = w and o.xp > l.xp))
      into me from public.league l where l.wk = w and l.user_id = uid;
  else
    select jsonb_agg(x) into rows from (select jsonb_build_object('name', p.name, 'look', p.look, 'xp', m.xp, 'me', m.user_id = uid) x
      from public.mode_week m join public.profiles p on p.id = m.user_id where m.wk = w and m.mode = top_week.mode and m.xp > 0 order by m.xp desc limit lim) s;
    select jsonb_build_object('xp', m.xp, 'rank', (select count(*) + 1 from public.mode_week o where o.wk = w and o.mode = top_week.mode and o.xp > m.xp))
      into me from public.mode_week m where m.wk = w and m.mode = top_week.mode and m.user_id = uid;
  end if;
  return jsonb_build_object('wk', w, 'rows', coalesce(rows, '[]'::jsonb), 'me', me);
end $$;

-- ---------- thống kê từng câu: "68% người chọn sai câu này" ----------
create table if not exists public.q_stats (
  qkey text primary key check (char_length(qkey) <= 80),
  n int not null default 0, ok int not null default 0
);
create table if not exists public.q_week (
  wk date not null, qkey text not null check (char_length(qkey) <= 80),
  n int not null default 0, ok int not null default 0,
  primary key (wk, qkey)
);
alter table public.q_stats enable row level security;
alter table public.q_week enable row level security;
drop policy if exists "q_stats: ai cũng xem" on public.q_stats;
create policy "q_stats: ai cũng xem" on public.q_stats for select to anon, authenticated using (true);
-- q_week: không ai đọc thẳng, xem qua hardest_week()

-- ghi một lần trả lời (tối đa 40 câu / phút / người), trả về số liệu sau khi ghi
create or replace function public.log_answer(qkey text, ok boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare uid uuid := auth.uid(); r public.rate; s public.q_stats;
begin
  if uid is null or qkey is null or char_length(qkey) > 80 or qkey !~ '^[a-z0-9]+\|[A-Za-z0-9._-]+\|[A-Za-z0-9._-]*$' then return null; end if;
  insert into public.rate (user_id) values (uid) on conflict (user_id) do nothing;
  select * into r from public.rate where user_id = uid for update;
  if r.a_min is distinct from date_trunc('minute', now()) then r.a_min := date_trunc('minute', now()); r.a_n := 0; end if;
  if r.a_n >= 40 then select * into s from public.q_stats where q_stats.qkey = log_answer.qkey; return jsonb_build_object('n', coalesce(s.n, 0), 'ok', coalesce(s.ok, 0)); end if;
  update public.rate set a_min = r.a_min, a_n = r.a_n + 1 where user_id = uid;
  insert into public.q_stats as q (qkey, n, ok) values (log_answer.qkey, 1, case when log_answer.ok then 1 else 0 end)
    on conflict (qkey) do update set n = q.n + 1, ok = q.ok + excluded.ok returning * into s;
  insert into public.q_week as q (wk, qkey, n, ok) values (public.play_week(), log_answer.qkey, 1, case when log_answer.ok then 1 else 0 end)
    on conflict (wk, qkey) do update set n = q.n + 1, ok = q.ok + excluded.ok;
  return jsonb_build_object('n', s.n, 'ok', s.ok);
end $$;

-- câu khó nhất tuần (từ 20 lượt làm trở lên): dùng làm video TikTok
create or replace function public.hardest_week(lim int default 10) returns table (qkey text, n int, ok int)
language sql stable security definer set search_path = '' as $$
  select q.qkey, q.n, q.ok from public.q_week q where q.wk = public.play_week() and q.n >= 20
  order by (q.n - q.ok)::float / q.n desc, q.n desc limit least(greatest(coalesce(lim, 10), 1), 50)
$$;

-- ---------- báo câu sai (chủ web xem trong Table Editor → reports) ----------
create table if not exists public.reports (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users (id) on delete set null,
  qkey text not null check (char_length(qkey) <= 80),
  reason text check (char_length(reason) <= 300),
  at timestamptz not null default now(),
  done boolean not null default false
);
alter table public.reports enable row level security;   -- không policy: chỉ chủ web (dashboard) xem được
create or replace function public.report_question(qkey text, reason text default null) returns boolean
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare uid uuid := auth.uid(); r public.rate;
begin
  if uid is null or qkey is null or char_length(qkey) > 80 then return false; end if;
  insert into public.rate (user_id) values (uid) on conflict (user_id) do nothing;
  select * into r from public.rate where user_id = uid for update;
  if r.r_day is distinct from current_date then r.r_day := current_date; r.r_n := 0; end if;
  if r.r_n >= 20 then return false; end if;
  update public.rate set r_day = r.r_day, r_n = r.r_n + 1 where user_id = uid;
  insert into public.reports (user_id, qkey, reason) values (uid, report_question.qkey, left(report_question.reason, 300));
  return true;
end $$;
create or replace view public.reports_by_question with (security_invoker = true) as
  select qkey, count(*) as n, max(at) as last_at, bool_and(done) as all_done from public.reports group by qkey order by n desc;

-- ---------- bình chọn A/B trong Truyện + câu bẫy hôm nay (giữ từ bản cũ) ----------
create table if not exists public.play_votes (
  id bigint generated always as identity primary key,
  season int not null check (season between 1 and 100),
  ep int not null check (ep between 1 and 100),
  choice text not null check (choice in ('A', 'B')),
  anon text not null check (length(anon) between 8 and 64),
  at timestamptz not null default now(),
  unique (season, ep, anon)
);
create table if not exists public.play_daily (
  id bigint generated always as identity primary key,
  day date not null, ok boolean not null,
  anon text not null check (length(anon) between 8 and 64),
  at timestamptz not null default now(),
  unique (day, anon)
);
alter table public.play_votes enable row level security;
alter table public.play_daily enable row level security;
drop policy if exists "them phieu" on public.play_votes;
drop policy if exists "them cau bay" on public.play_daily;
create policy "them phieu" on public.play_votes for insert to anon, authenticated with check (true);
create policy "them cau bay" on public.play_daily for insert to anon, authenticated with check (day between current_date - 1 and current_date + 1);
-- số tổng "62% chọn A": đọc qua hàm (không lộ từng phiếu). Bản đầu dùng view, Supabase báo UNRESTRICTED nên đổi sang hàm.
drop view if exists public.play_vote_counts;
drop view if exists public.play_daily_stats;
create or replace function public.vote_counts(p_season int, p_ep int) returns table (choice text, n int)
language sql stable security definer set search_path = '' as $$
  select v.choice, count(*)::int from public.play_votes v where v.season = p_season and v.ep = p_ep group by v.choice
$$;
create or replace function public.daily_stats(p_day date) returns table (n int, ok int)
language sql stable security definer set search_path = '' as $$
  select count(*)::int, (count(*) filter (where d.ok))::int from public.play_daily d where d.day = p_day
$$;

-- ---------- quyền ----------
revoke all on public.league, public.mode_week, public.rate, public.q_week, public.reports from anon, authenticated;
revoke all on public.reports_by_question from anon, authenticated;
grant select on public.profiles, public.q_stats to anon, authenticated;
grant update (name, look) on public.profiles to authenticated;
grant select, insert, update on public.progress to authenticated;
grant insert on public.play_votes, public.play_daily to anon, authenticated;
revoke all on function public.add_stars(int, text), public.my_league(), public.top_week(text, int), public.log_answer(text, boolean),
  public.hardest_week(int), public.report_question(text, text) from public, anon;
grant execute on function public.add_stars(int, text), public.my_league(), public.top_week(text, int), public.log_answer(text, boolean),
  public.report_question(text, text) to authenticated;
grant execute on function public.hardest_week(int), public.top_week(text, int) to anon, authenticated;
grant execute on function public.play_week(timestamptz) to anon, authenticated;
revoke all on function public.vote_counts(int, int), public.daily_stats(date) from public;
grant execute on function public.vote_counts(int, int), public.daily_stats(date) to anon, authenticated;
-- TOOEZ Play: mã bí mật TikTok quản lý ngay trên Supabase (không cần sửa code, không cần đẩy git).
-- Chạy 1 lần trong SQL Editor. Sau đó thêm mã ở Table Editor → tiktok_codes → Insert row.
-- Người dùng KHÔNG đọc được bảng mã (repo public cũng không lộ): chỉ gửi mã lên hàm redeem_code để đổi.
create table if not exists public.tiktok_codes (
  code text primary key check (code ~ '^[A-Z0-9]{3,20}$'),       -- viết HOA, không dấu, không cách, 3-20 ký tự
  coins int not null default 100 check (coins between 0 and 2000),
  fish int not null default 0 check (fish between 0 and 20),
  note text,                                                       -- ghi chú cho mình (video nào)
  active boolean not null default true,                            -- tắt mã: bỏ tick
  expires date,                                                    -- để trống = không hết hạn
  created_at timestamptz not null default now()
);
create table if not exists public.tiktok_redeemed (
  user_id uuid not null references auth.users (id) on delete cascade,
  code text not null references public.tiktok_codes (code) on delete cascade,
  at timestamptz not null default now(),
  primary key (user_id, code)
);
alter table public.tiktok_codes enable row level security;     -- không policy: chỉ chủ web xem / sửa trong dashboard
alter table public.tiktok_redeemed enable row level security;
alter table public.rate add column if not exists c_day date;
alter table public.rate add column if not exists c_n int not null default 0;
revoke all on public.tiktok_codes, public.tiktok_redeemed from anon, authenticated;

-- đổi mã: mỗi tài khoản đổi mỗi mã 1 lần, tối đa 20 lần thử / ngày (chống dò mã)
create or replace function public.redeem_code(p_code text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); r public.rate; c public.tiktok_codes; k text := upper(regexp_replace(coalesce(p_code, ''), '\s+', '', 'g')); n int;
begin
  if uid is null then return jsonb_build_object('ok', false, 'why', 'login'); end if;
  insert into public.rate (user_id) values (uid) on conflict (user_id) do nothing;
  select * into r from public.rate where user_id = uid for update;
  if r.c_day is distinct from current_date then r.c_day := current_date; r.c_n := 0; end if;
  if r.c_n >= 20 then return jsonb_build_object('ok', false, 'why', 'limit'); end if;
  update public.rate set c_day = r.c_day, c_n = r.c_n + 1 where user_id = uid;
  select * into c from public.tiktok_codes where code = k and active and (expires is null or expires >= (now() at time zone 'Asia/Ho_Chi_Minh')::date);
  if not found then return jsonb_build_object('ok', false, 'why', 'wrong'); end if;
  insert into public.tiktok_redeemed (user_id, code) values (uid, k) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 0 then return jsonb_build_object('ok', false, 'why', 'used'); end if;
  return jsonb_build_object('ok', true, 'coins', c.coins, 'fish', c.fish);
end $$;
revoke all on function public.redeem_code(text) from public, anon;
grant execute on function public.redeem_code(text) to authenticated;

-- mã mẫu để thử (xóa hoặc bỏ tick active nếu không dùng)
insert into public.tiktok_codes (code, coins, fish, note) values ('CHAOTOOEZ', 100, 3, 'Mã mẫu để thử') on conflict (code) do nothing;
