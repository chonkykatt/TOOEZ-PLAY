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
