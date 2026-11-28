/* TOOEZ Play - phần thêm: menu Thêm (mọi trò ở một chỗ), Nhà Tooez (cho mèo ăn), khung quảng cáo cho thuê, kết nối TikTok.
   Dữ liệu quảng cáo và mã TikTok: data/ads.js */
'use strict';
(() => {
const { $, $$, esc } = P;
const S = () => P.S(), M = () => P.meta, G = () => P.game;
const AD = () => window.ADS || { slots: {} }, TT = () => window.TIKTOK || {};
const cyrb53 = (s, seed = 0) => {
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
};
const safeUrl = u => /^(https?:\/\/|#\/|img\/)/.test(String(u || '')) ? String(u) : '#/';
const ext = u => /^https?:/.test(u) ? ' target="_blank" rel="noopener sponsored"' : '';

/* ================= KHUNG QUẢNG CÁO ================= */
const RENT = [
  ['Chỗ này trống trơn, buồn hiu 😿', 'Logo của bạn đặt ở đây sẽ đẹp hơn mấy cái bẫy Part 2 nhiều.'],
  ['Biển quảng cáo xịn nhất phố TOEIC', 'Ngày nào cũng có người lướt qua đây. Ai cũng chăm học và rất mê trà sữa.'],
  ['Tooez đang giữ chỗ hộ bạn', 'Mèo cầm biển mỏi tay lắm rồi, thuê nhanh giùm cái.'],
  ['Quảng cáo ở đây = +990 điểm thiện cảm', '(Điểm thiện cảm thôi, điểm TOEIC thì phải tự ôn nha.)'],
  ['Đáp án đúng: (C) Thuê chỗ này', '(A) Để trống (B) Để trống tiếp (D) Hỏi lại sau. Ba câu kia đều là bẫy.'],
  ['Mặt bằng đẹp, view nhìn ra Part 7', 'Sạch sẽ, thoáng mát, không bao giờ bị hoãn họp như trong đề.'],
];
const live = a => a && (a.title || a.img) && (!a.until || new Date(a.until + 'T23:59:59') >= new Date());
P.ad = (slot, opt = {}) => {
  const a = (AD().slots || {})[slot], big = slot === 'tok' || slot === 'side';
  if (live(a)) {
    const u = safeUrl(a.url);
    return `<a class="adx paid ad-${slot}" href="${esc(u)}"${ext(u)} style="${a.bg ? `--adbg:${esc(a.bg)}` : ''}"><span class="adx-lbl">Quảng cáo</span>
      ${a.img ? `<img src="${esc(a.img)}" alt="${esc(a.title || 'Quảng cáo')}" loading="lazy">` : ''}<div class="adx-tx">${a.title ? `<b>${esc(a.title)}</b>` : ''}${a.text ? `<small>${esc(a.text)}</small>` : ''}${a.cta ? `<em>${esc(a.cta)} →</em>` : ''}</div></a>`;
  }
  const r = RENT[(opt.i != null ? opt.i : Math.floor(Math.random() * RENT.length)) % RENT.length], c = AD().contact;
  return `<div class="adx rent ad-${slot}"><span class="adx-lbl">Quảng cáo</span><div class="bulbs" aria-hidden="true"></div>
    <div class="rent-in"><div class="rent-sign">CHO THUÊ</div><div class="rent-tx"><b>${esc(r[0])}</b><small>${esc(r[1])}</small></div>
    <div class="rent-cat">${P.art(big ? 'wave' : 'peek', big ? 130 : 74)}<span class="rent-board">THUÊ<br>TUI ĐI</span></div>
    ${c ? `<a class="rent-cta" href="${esc(safeUrl(c))}"${ext(c)}>📞 Liên hệ thuê</a>` : ''}</div>
    <i class="adtape t1"></i><i class="adtape t2"></i><span class="pricetag">Giá: thương lượng<br><i>nhận cả trà sữa</i></span></div>`;
};
// cột quảng cáo bên phải trên màn máy tính rộng
const side = document.createElement('aside'); side.className = 'adside'; side.setAttribute('aria-label', 'Quảng cáo');
document.body.appendChild(side);
const sideNow = () => { side.innerHTML = P.ttBox(true) + P.ad('side', { i: Math.floor(Date.now() / 6e4) }); P.ttWire(side); };

/* ================= THANH ĐIỀU HƯỚNG: chấm đỏ mèo đói ================= */
const navDots = () => { const hungry = M().food() < 40; $$('.meo-dot').forEach(d => d.hidden = !hungry); };
window.addEventListener('hashchange', () => setTimeout(() => { navDots(); sideNow(); }, 30));
setTimeout(() => { navDots(); sideNow(); }, 60);
setInterval(navDots, 60000);

/* ================= MENU THÊM: mọi trò ở một chỗ ================= */
const tile = (href, ic, n, sub, cls = '') => `<a class="mtile ${cls}" href="${href}"><span>${ic}</span><b>${n}</b><small>${sub}</small></a>`;
P.route(/^\/them$/, view => {
  const s = S(), f = M().food(), tt = TT(), tr = s.tt || {};
  view.innerHTML = `<div class="page">${M().topbar()}<div class="dr-head"><h1>☰ Tất cả trò chơi</h1><p class="small muted">Đang chơi trò này muốn qua trò khác? Chọn ở đây.</p></div>
    <div class="mlbl">Kiếm ⭐ mở tập mới</div>
    <div class="mtiles">${tile('#/tok', '📱', 'Lướt', 'Câu ngắn, lướt liên tục - 2-5⭐', 'c1')}${tile('#/ghep', '💘', 'Ghép Đôi', 'Quẹt trái phải - 2-3⭐', 'c2')}
      ${tile('#/an', '🕵️', 'Phá Án', 'Part 3-4 - 6⭐', 'c3')}${tile('#/sua', '✉️', 'Sửa email', 'Part 6 - 4⭐', 'c4')}
      ${tile('#/drama', '🍵', 'Hóng Drama', 'Part 7 - 8⭐', 'c5')}${tile('#/', '📺', 'Truyện Tooez', 'Xem tập mới', 'c6')}${tile('#/tv', '💼', 'Thử Việc 30 Ngày', 'Truyện mới: Hukuma & Bun Bun', 'c2')}</div>
    <div class="mlbl">Tooez của bạn</div>
    <div class="mtiles">${tile('#/meo', '🐟', 'Cho mèo ăn', f < 40 ? '⚠️ Tooez đang đói!' : `No ${f}%`, f < 40 ? 'hot' : '')}${tile('#/shop', '🛍️', 'Cửa hàng', 'Đồ mặc, cá, khiên')}
      ${tile('#/nv', '🎯', 'Nhiệm vụ', `${s.quests.list.filter(q => q.done).length}/3 xong hôm nay`)}${tile('#/giai', '🏆', 'Giải đấu tuần', P.cloud && P.cloud.on ? 'Đấu người thật' : `Hạng ${M().rank()}/10`)}${tile('#/bxh', '📊', 'Bảng xếp hạng', 'Top tuần, top từng trò')}
      ${tile('#/toi', '😺', 'Tôi', 'Hồ sơ, cài đặt')}${tile('#/ghep/cap', '💞', 'Bộ sưu tập cặp', 'Các cặp đã ghép')}</div>
    <div class="mlbl">Tooez trên TikTok</div>${P.ttBox()}
    ${P.ad('more')}</div>`;
  P.ttWire(view);
});

/* ================= TIKTOK: mã bí mật + câu hỏi trong video ================= */
/* thẻ "Tooez trên TikTok" (dùng ở menu Thêm, trang chủ, cột phải máy tính) */
P.ttBox = (compact) => { const tt = TT(), tr = S().tt || {};
  return `<div class="ttbox ${compact ? 'compact' : ''}"><div class="ttcard"><div class="tt-ic">♪</div><div class="tt-m"><b>${esc(tt.handle || '@tooez')}</b><small>Video mẹo TOEIC mỗi ngày. Cuối video có <b>mã bí mật</b> đổi quà trong web.</small></div>
      <a class="btn pri" data-follow href="${esc(safeUrl(tt.url))}" target="_blank" rel="noopener">${tr.follow ? 'Xem kênh' : `Theo dõi +${tt.followReward || 50}🪙`}</a></div>
    <form class="ttcode" data-code><input name="c" maxlength="20" autocomplete="off" autocapitalize="characters" placeholder="Nhập mã từ video" aria-label="Mã từ video TikTok"><button class="btn pri">Đổi quà</button></form></div>`; };
P.ttWire = root => {
  $$('[data-follow]', root).forEach(a => a.onclick = () => { const tt = TT(), s2 = S(); s2.tt = s2.tt || {}; if (!s2.tt.follow) { s2.tt.follow = P.day(); M().give({ c: tt.followReward || 50 }); P.save(); P.toast(`Cảm ơn bạn đã theo dõi! +${tt.followReward || 50}🪙`); } });
  $$('[data-code]', root).forEach(f => f.onsubmit = e => { e.preventDefault(); const inp = e.target.c; redeem(inp.value, () => { inp.value = ''; }); });
};
// đổi mã: có máy chủ thì hỏi máy chủ (mã do chủ web thêm ở Supabase → bảng tiktok_codes), không có thì dò danh sách trong data/ads.js
const prize = (r, done) => { M().give({ c: r.c || 0, fish: r.fish || 0 }); P.save(); P.sfx('chest'); P.buzz([30, 30, 60]);
  P.sheet(`<div class="chest open">${P.art('love', 140)}<h2>Mã TikTok hợp lệ!</h2><p>${r.c ? `+${r.c} 🪙` : ''}${r.c && r.fish ? ' - ' : ''}${r.fish ? `+${r.fish} 🐟` : ''}</p><button class="btn pri wide" data-close>Tuyệt!</button></div>`, { cls: 'center', onClose: done }); };
let redeeming = false;
const redeem = async (raw, done) => {
  const code = String(raw || '').toUpperCase().replace(/\s+/g, ''); if (!code || redeeming) return;
  const s = S(); s.tt = s.tt || {}; s.tt.used = s.tt.used || {};
  if (P.cloud && P.cloud.on) { redeeming = true; P.toast('Đang kiểm tra mã...', 900);
    const r = await P.cloud.redeem(code); redeeming = false;
    if (r && r.ok) { s.tt.used[code] = P.day(); return prize({ c: r.coins, fish: r.fish }, done); }
    const why = r && r.why; if (why !== 'wrong' && why !== 'used' && why !== 'limit') { /* máy chủ lỗi: thử danh sách trong web */ } else {
      P.sfx('bad'); return P.toast(why === 'used' ? 'Mã này bạn đổi rồi 😼 Chờ video sau nha!' : why === 'limit' ? 'Thử nhiều quá rồi, mai thử lại nha' : 'Mã không đúng. Xem lại cuối video nha 👀'); } }
  const h = cyrb53('tt|' + code).toString(36), hit = (TT().codes || []).find(x => x.h === h);
  if (!hit) { P.sfx('bad'); P.toast('Mã không đúng. Xem lại cuối video nha 👀'); return; }
  if (s.tt.used[h]) { P.toast('Mã này bạn đổi rồi 😼 Chờ video sau nha!'); return; }
  s.tt.used[h] = P.day(); const rw = hit.reward || { c: 50 }; prize({ c: rw.c, fish: rw.fish }, done);
};
P.route(/^\/ma\/([\w-]+)$/, (view, code) => { P.go('#/them'); setTimeout(() => redeem(code), 300); });
// link trong video: #/v/<khóa câu> → mở Lướt, câu đó lên đầu
P.route(/^\/v\/(.+)$/, (view, k) => { let key = ''; try { key = decodeURIComponent(k); } catch (e) {} if (key && P.tok && P.tok.build(key)) { P.tokFirst = key; P.toast('🎬 Câu hỏi từ video TikTok của Tooez!', 1800); } P.go('#/tok'); });

/* ================= NHÀ TOOEZ: cho mèo ăn ================= */
const LINES = { hungry: ['Đói quá... 😿', 'Bụng kêu ọc ọc rồi nè', 'Cho Tooez xin miếng cá đi mà'], ok: ['Cũng tạm, ăn thêm thì vui hơn', 'Một miếng nữa thôi!', 'Cá ngon ghê'], full: ['No căng rồi! Học thôi 😼', 'No rồi, trả lời đúng được x2 xu nha', 'Hết chỗ chứa luôn'] };
P.route(/^\/meo$/, view => {
  const draw = () => {
    const s = S(), f = M().food(), st = f < 40 ? 'hungry' : f < 60 ? 'ok' : 'full', mood = f < 25 ? 'sad' : f < 60 ? 'idle' : 'happy';
    view.innerHTML = `<div class="page">${M().topbar()}<div class="dr-head"><h1>🐟 Nhà Tooez</h1><p class="small muted">Tooez đói dần theo thời gian. No (từ 60% trở lên) thì mỗi câu đúng được <b>x2 xu</b>.</p></div>
      <div class="meo ${st}"><div class="meo-room"><div class="meo-say">${esc(P.pick(LINES[st]))}</div><div class="meo-cat" data-pet>${G().cat(150, s.equip, mood)}</div><div class="meo-bowl">🥣</div><div class="meo-fly"></div></div>
        <div class="meo-bar"><div class="mb-l"><span>${st === 'hungry' ? '😿 Đói' : st === 'ok' ? '🙂 Tạm no' : '😻 No căng'}</span><b>${f}%</b></div><div class="mb-t"><i style="width:${f}%"></i><span class="mb-60" title="Mốc x2 xu"></span></div><small>Mốc 60%: x2 xu mỗi câu đúng</small></div>
        <div class="meo-act"><button class="btn pri big" data-feed ${s.fish ? '' : 'disabled'}>🐟 Cho ăn <small>(còn ${s.fish} cá)</small></button><button class="btn" data-buy>Mua 1 cá - 10🪙</button></div>
        <p class="small faint center">Cá kiếm được từ điểm danh, vòng quay, rương và mã TikTok.</p></div></div>`;
    $('[data-feed]', view).onclick = () => {
      const before = M().food(); if (!M().feed()) return; const fly = $('.meo-fly', view); fly.textContent = '🐟'; fly.classList.remove('go'); void fly.offsetWidth; fly.classList.add('go');
      const cat = $('.meo-cat', view); cat.classList.add('munch'); P.buzz([15, 40, 15]);
      setTimeout(() => { draw(); navDots(); const t = $('.meo-say', view); if (t) t.textContent = `+${M().food() - before}% - Ngon quá! 😋`; }, 700);
    };
    $('[data-buy]', view).onclick = () => { const s2 = S(); if (s2.coins < 10) return P.toast('Chưa đủ xu. Lướt vài câu là có liền!'); M().coin(-10); s2.fish++; P.save(); P.sfx('coin'); draw(); };
    $('[data-pet]', view).onclick = e => { const c = e.currentTarget; c.classList.remove('jump'); void c.offsetWidth; c.classList.add('jump'); P.sfx('pop'); };
  };
  draw();
});
P.extra = { redeem, navDots };
})();
