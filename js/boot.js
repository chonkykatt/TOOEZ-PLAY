/* khởi động (tách khỏi index.html để chạy được với CSP không cho script nội tuyến) */
if (/netlify\.app$/.test(location.hostname)) document.body.classList.add('nl');
P.render();
