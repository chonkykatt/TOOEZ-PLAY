/* TOOEZ Play - QUẢNG CÁO + TIKTOK. File DUY NHẤT cần sửa khi có người thuê chỗ quảng cáo hoặc khi đăng video TikTok mới.

   ===== 1. Chỗ quảng cáo (slots) =====
   Để null = chỗ trống, web tự hiện khung "CHO THUÊ" vui vui để người ta liên hệ thuê.
   Có người thuê thì điền như ví dụ:
     home: { title: 'Trà sữa Mây', text: 'Giảm 20% cho học sinh ôn TOEIC', img: 'img/ads/tra-sua.jpg', url: 'https://...', cta: 'Lấy mã', until: '2026-12-31' },
   - img: ảnh ngang (home, end, more: 1200x400), ảnh dọc (tok: 1080x1350), ảnh đứng (side: 300x600). Không có ảnh thì hiện chữ trên nền màu bg.
   - until: hết hạn thuê thì tự quay về khung CHO THUÊ (bỏ trống = không hết hạn).
   Vị trí: home = trang Truyện (dưới các trò) - tok = 1 clip quảng cáo xen giữa Lướt (khoảng 18 clip một lần)
           side = cột bên phải trên máy tính - end = màn kết thúc Phá Án / Drama / Sửa email - more = cuối menu Thêm

   ===== 2. TikTok =====
   codes: mã bí mật đọc ở cuối video. Người xem gõ mã trong web (menu Thêm → Mã từ TikTok) hoặc bấm link tooez.../#/ma/MÃ.
   Mã KHÔNG ghi thẳng vào đây (repo public): chạy  node tools/tiktok_code.mjs TOOEZ123  để lấy số băm rồi dán vào.
   reward: { c: xu, fish: cá, chest: 1 rương, boost: phút x2 điểm }   -   note: ghi chú cho dev, không hiện ra web.
   q: câu hỏi trong video (để người xem bấm link #/v/<khóa câu> làm lại đúng câu đó). Khóa câu xem ở nút "Thách bạn" trong Lướt. */
window.ADS = {
  contact: 'https://zalo.me/0947483685',   // nút "Liên hệ thuê" mở link này
  slots: { home: null, tok: null, side: null, end: null, more: null },
};
window.TIKTOK = {
  handle: '@toeic_tooez',
  url: 'https://www.tiktok.com/@toeic_tooez',
  followReward: 50,                        // xu khi bấm Theo dõi lần đầu (tính theo lời hứa danh dự 😼)
  codes: [
    { h: 'nyh9ziobn7', reward: { c: 100, fish: 3 }, note: 'Mã mẫu: TOOEZ (chạy tool để đổi mã khác)' },
  ],
};
