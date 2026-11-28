/* TOOEZ Play - service worker: lần sau mở web gần như tức thì (file đã lưu trên máy), mạng chập chờn vẫn vào được.
   dist/, fonts/, img/: lấy từ bộ nhớ trước (tên file dist đổi theo nội dung nên không bao giờ cũ).
   Trang chính: lấy mạng trước để luôn có bản mới, mất mạng thì dùng bản đã lưu. */
const CACHE = 'tooez-play-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== location.origin) return;
  if (/\/(dist|fonts|img)\//.test(u.pathname)) {
    e.respondWith((async () => { const c = await caches.open(CACHE), hit = await c.match(req); if (hit) return hit;
      const res = await fetch(req); if (res.ok) {
        if (/\/dist\//.test(u.pathname)) { const ext = u.pathname.split('.').pop(); for (const k of await c.keys()) { const p = new URL(k.url).pathname; if (/\/dist\//.test(p) && p.endsWith('.' + ext)) await c.delete(k); } }
        c.put(req, res.clone()); }
      return res; })());
  } else if (req.mode === 'navigate') {
    e.respondWith((async () => { const c = await caches.open(CACHE);
      try { const res = await fetch(req); if (res.ok) c.put(req, res.clone()); return res; } catch (err) { return (await c.match(req)) || (await c.match('./')) || Response.error(); } })());
  }
});
