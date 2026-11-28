/* TOOEZ Play - cấu hình. Để trống SUPABASE_* = chế độ một người (giải đấu với máy, tiến độ chỉ trên máy).
   Bật tài khoản, giải đấu người thật, bảng xếp hạng: làm theo README mục "Bật máy chủ (Supabase)", rồi điền URL + khóa publishable vào đây.
   Khóa publishable (sb_publishable_... hoặc anon) được phép công khai: quyền đã khóa bằng RLS trong supabase/schema.sql.
   KHÔNG bao giờ dán khóa secret / service_role vào file này. */
window.PLAY_CONFIG = {
  SUPABASE_URL: 'https://zlonlerwrftxcnfwytgf.supabase.co',
  SUPABASE_KEY: 'sb_publishable_c8ez9l74F5UkMZazcSIwhg_T3vzZA4d',
  TTS_URL: 'https://tts.2die429.com',
};
