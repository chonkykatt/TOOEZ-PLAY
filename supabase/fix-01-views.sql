-- TOOEZ Play: sửa cảnh báo UNRESTRICTED của 2 view số liệu bình chọn. Chạy 1 lần trong SQL Editor.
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
revoke all on function public.vote_counts(int, int), public.daily_stats(date) from public;
grant execute on function public.vote_counts(int, int), public.daily_stats(date) to anon, authenticated;
