/* khởi động (tách khỏi index.html để chạy được với CSP không cho script nội tuyến) */
P.render();
// lưu sẵn file web trên máy để lần sau mở nhanh (chỉ chạy trên https, không chạy khi mở src.html để sửa code)
if ('serviceWorker' in navigator && location.protocol === 'https:' && !/src\.html$/.test(location.pathname)) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
