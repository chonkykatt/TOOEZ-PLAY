/* khởi động (tách khỏi index.html để chạy được với CSP không cho script nội tuyến) */
P.render();
// tải ngầm ngân hàng câu hỏi ngay sau khi vẽ xong màn đầu tiên để bấm qua Lướt / Ghép Đôi là vào tức thì
if (P.loadBank && !P.hasBank()) (window.requestIdleCallback || (fn => setTimeout(fn, 120)))(() => P.loadBank());
// lưu sẵn file web trên máy để lần sau mở nhanh (chỉ chạy trên https, không chạy khi mở src.html để sửa code)
if ('serviceWorker' in navigator && location.protocol === 'https:' && !/src\.html$/.test(location.pathname)) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
