/* TOOEZ Play - service worker: lần sau mở web gần như tức thì (file đã lưu trên máy), mạng chập chờn vẫn vào được.
   dist/, fonts/, img/, js/vendor/: lấy từ bộ nhớ trước (tên file dist đổi theo nội dung nên không bao giờ cũ).
   Trang chính: lấy mạng trước để luôn có bản mới; mạng chậm quá 0,7 giây hoặc mất mạng thì mở ngay bản đã lưu (vẫn cập nhật ngầm cho lần sau). */
const CACHE = 'tooez-play-2';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'img/mascot/peek.webp']).catch(() => {})).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== location.origin) return;
  if (/\/(dist|fonts|img|js\/vendor)\//.test(u.pathname)) {
    e.respondWith((async () => { const c = await caches.open(CACHE), hit = await c.match(req); if (hit) return hit;
      const res = await fetch(req); if (res.ok) {
        // xóa bản cũ cùng loại (app.*.js, story.*.js, bank.*.js, app.*.css): cùng tiền tố + cùng đuôi
        if (/\/dist\//.test(u.pathname)) { const f = u.pathname.split('/').pop(), kind = f.split('.')[0] + '.' + f.split('.').pop(); for (const k of await c.keys()) { const g = new URL(k.url).pathname.split('/').pop(); if (/\/dist\//.test(new URL(k.url).pathname) && g !== f && g.split('.')[0] + '.' + g.split('.').pop() === kind) await c.delete(k); } }
        c.put(req, res.clone()); }
      return res; })());
  } else if (req.mode === 'navigate') {
    e.respondWith((async () => { const c = await caches.open(CACHE);
      const net = fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; });
      const old = await c.match(req) || await c.match('./');
      if (!old) return net.catch(() => Response.error());
      e.waitUntil(net.catch(() => {}));
      return Promise.race([net.catch(() => old), new Promise(r => setTimeout(() => r(old), 700))]); })());
  }
});
