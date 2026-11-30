/* TOOEZ Play - HỆ THỐNG TRUYỆN: xương sống của cả app.
   Học ở bất cứ đâu (Lướt, Săn quái, Game, Quẹt thẻ) đều ra ⭐. Đủ ⭐ là mở tập kế, không phải chờ sang ngày.
   Mỗi tập là một cảnh truyện tranh động: thoại, tin nhắn, email, nhãn chỉ trỏ, rung, mưa emoji,
   thử thách học ngay trong truyện (đúng là điểm TOEIC của Tooez tăng thật), lựa chọn A/B có hậu quả ngay,
   Tooez nhớ lựa chọn (các tập sau nhắc lại), ảnh polaroid dán tủ lạnh, glow-up cuối mỗi phần, câu bỏ lửng,
   và thanh "còn X⭐ để mở tập sau" kéo người học quay lại Lướt. */
'use strict';
(() => {
const { $, $$, esc } = P;
const S = () => P.S(), G = () => P.game, M = () => P.meta, D = () => P.deck, ST = () => window.STORY, SC = () => P.scene;
/* ---------- mỗi truyện là một "saga" riêng: trạng thái riêng, mở tập bằng ⭐ riêng. Mùa 1 = P.saga ---------- */
const SAGAS = (P.sagas = []);
const mkSaga = o => {
  const X = Object.assign({}, o);
  X.st = () => { const s = S(); if (!s[o.key]) s[o.key] = o.init(); return s[o.key]; };
  X.has = () => !!S()[o.key];
  X.total = () => o.data().eps.length;
  X.goal = () => o.data().goal;
  X.doneCount = () => Object.keys(X.st().done).length;
  X.pending = () => { const g = X.st(); return g.unlocked > X.doneCount() && X.doneCount() < X.total() ? X.doneCount() + 1 : 0; };
  X.prog = () => { const g = X.st(), n = g.unlocked + 1; return { n, have: Math.min(g.key, X.cost(n)), need: X.cost(n), end: n > X.total() }; };
  X.tryUnlock = (silent) => {
    const g = X.st(); let ch = false;
    while (g.unlocked < X.total() && g.unlocked <= X.doneCount()) { const n = g.unlocked + 1, c = X.cost(n); if (g.key < c) break; g.key -= c; g.unlocked = n; ch = true; }
    if (ch) { P.save(); if (g.popped < g.unlocked) { g.popped = g.unlocked; if (!silent) X.banner(g.unlocked); } }
    P.$$('.sagachip').forEach(el => { el.outerHTML = SG.chip(); });
    return ch;
  };
  X.banner = n => {
    if (location.hash.startsWith(o.base) || document.querySelector('.unlockbar')) return;
    const ep = o.data().eps[n - 1], b = document.createElement('a'); b.className = 'unlockbar'; b.href = o.base + n;
    b.innerHTML = `<span class="ub-lock">🔓</span><span><small>${o.short ? esc(o.short) + ': ' : ''}TẬP ${n} ĐÃ MỞ!</small><b>${esc(ep.t)}</b></span><em>Xem ▶</em>`;
    document.body.appendChild(b); P.sfx('level'); P.buzz([40, 40, 80]); setTimeout(() => b.classList.add('in'), 20);
    b.onclick = () => b.remove(); setTimeout(() => { b.classList.remove('in'); setTimeout(() => b.remove(), 400); }, 7000);
  };
  SAGAS.push(X); return X;
};
const SG = (P.saga = mkSaga({ id: 's1', key: 'saga', base: '#/tap/', home: '#/', data: () => window.STORY, lead: 'tz', leadName: 'Tooez',
  init: () => ({ done: {}, unlocked: 1, key: 0, score: ST().start, conf: 30, flags: {}, popped: 1, ending: null }),
  cost: n => n <= 2 ? 0 : Math.min(170, 50 + (n - 3) * 5),
  meter: { min: 300, max: 990, label: 'TOEIC', long: 'TOEIC của Tooez', unit: 'TOEIC', reveal: 'ĐIỂM TOEIC CỦA TOOEZ' },
  per: k => k === 'final' ? 6 : k === 'boss' ? 5 : 4,
  hud: n => `<div class="hud-day"><small>CÒN</small><b data-day>${SG.daysLeft(n)}</b><small>NGÀY</small></div>`,
  days: n => SG.daysLeft(n), look: n => SG.look(n), art: (n, mood, size) => G().cat(size, SG.look(n), mood),
  endKey: st => st.score >= ST().goal ? 'win' : st.score >= 650 ? 'near' : 'low', tone: k => k,
  kicker: 'HẾT MÙA 1', endTitle: key => key === 'win' ? '🏆 Tooez vào Mây Xanh!' : key === 'near' ? '💼 Thực tập sinh Mây Xanh' : '🌱 Còn Mùa 2',
  summary: (g, st) => `${Object.keys(g.flags).length} lựa chọn Tooez còn nhớ - ${SG.doneCount()} tập - TOEIC ${ST().start} → <b>${st.score}</b>` }));
SG.daysLeft = n => { const twist = SG.st().flags.twist; return n < 20 || (n === 20 && !twist) ? 31 - n : Math.max(0, Math.round(8 * (30 - n) / 10)); };
SG.look = (upto = SG.doneCount()) => { const L = {}; Object.entries(ST().glow).forEach(([n, it]) => { if (+n <= upto) Object.assign(L, it); }); return Object.assign(L, S().equip || {}); };
SG.mood = () => { const c = SG.st().conf; return c >= 70 ? 'happy' : c >= 40 ? 'idle' : c >= 20 ? 'think' : 'sad'; };
/* ---------- ⭐ từ mọi nơi đổ vào truyện ---------- */
// ⭐ học được ở đâu cũng đổ vào Mùa 1, và vào các truyện khác người chơi đã bắt đầu
P.on('xp', d => SAGAS.forEach(X => { if (X === SG || X.has()) { X.st().key += d; X.tryUnlock(); } }));
/* chip tiến độ dùng ở mọi màn hình: biết ngay còn bao nhiêu nữa là mở tập */
SG.chip = () => { const pe = SG.pending(), p = SG.prog();
  if (pe) return `<a class="sagachip ready" href="#/tap/${pe}">📺 <b>Tập ${pe} đã mở</b> ▶</a>`;
  if (p.end) return `<a class="sagachip" href="#/">📺 <b>Hết mùa 1</b></a>`;
  return `<a class="sagachip" href="#/" title="Còn ${p.need - p.have}⭐ để mở tập ${p.n}">🔒 <b>Tập ${p.n}</b><i><u style="width:${p.need ? p.have / p.need * 100 : 100}%"></u></i><span>${p.need - p.have}⭐</span></a>`; };

/* ---------- câu hỏi cho thử thách trong truyện ---------- */
const KMAP = { p2: ['p2x'], p1: ['p1m'], para: ['para'], voc: ['voc'], p5: ['p5x'], snd: ['snd'], sc: ['sc'], mix: ['p2x', 'p1m', 'para', 'voc', 'p5x', 'snd'], final: ['p2x', 'p1m', 'para', 'voc', 'p5x', 'snd', 'sc'] };
const pickQ = (k, used, boss) => {
  for (let i = 0; i < 30; i++) {
    let key;
    if (k === 'boss') key = P.pick(P.mon.pool(boss));
    else { const t = P.pick(KMAP[k] || KMAP.mix); key = t === 'p1m' ? `p1m|${P.pick(window.CARDS.P1).id}` : D().next({ types: [t], used }); }
    if (!key || used.has(key)) continue; used.add(key); const q = P.mon.buildQ(key); if (q && q.opts && q.opts.length) return q;
  }
  return null;
};

/* câu hỏi viết riêng cho từng tập (đúng mạch truyện, đúng dạng đề TOEIC). same: 1 = dùng chung bài nghe / bài đọc với câu trước */
const PARTN = { p2: 'Part 2', p3: 'Part 3', p4: 'Part 4', p5: 'Part 5', p6: 'Part 6', p7: 'Part 7' };
const ITEM_T = { p2: 'p2x', p3: 'sc', p4: 'sc', p5: 'p5x', p6: 'p6', p7: 'p7' };
const ASK0 = { p2: 'Chọn câu đáp hợp nhất', p5: 'Chọn từ đúng điền vào chỗ trống', p6: 'Chọn từ đúng điền vào chỗ trống' };
const mkItem = (it, base) => { const b = it.same && base ? base : it, lines = b.say ? [[b.r || 'W', b.say]] : b.lines || null;
  return { t: ITEM_T[it.t] || it.t, part: it.t, key: null, opts: it.o.map(tx => ({ tx })), a: it.a, ex: it.ex || '', ask: it.ask || ASK0[it.t] || '',
    q: it.q, text: b.text, lines, sub: b.say || (b.lines ? b.lines.map(l => l[1]).join('  ') : '') }; };
SG.mkItem = mkItem;

/* ================= BẢN ĐỒ TRUYỆN (trang nhà) ================= */
const thumb = (ep, n, mood = 'happy', X = SG) => `<div class="pthumb">${SC().bg(ep.bg, ep.time)}${ep.boss ? `<div class="pt-mon">${P.mon.svg(ep.boss, 54)}</div>` : ''}<div class="pt-cat">${X.art(n, mood, 52)}</div></div>`;
SG.thumb = thumb;
P.route(/^\/$/, view => {
  const s = S(), g = SG.st(); M().rollQuests(); M().rollLeague(); SG.tryUnlock(true);
  if (!s.introShown && !s.onboard && !Object.keys(s.cards).length && !s.cnt.tok && !SG.doneCount()) { s.introShown = 1; P.save(); return P.go('#/tap/1'); }
  const done = SG.doneCount(), pe = SG.pending(), p = SG.prog(), eps = ST().eps, dl = SG.daysLeft(Math.min(done + 1, 30));
  const gifts = (M().questsLeft() ? 1 : 0) + (M().spins() ? 1 : 0) + (M().checkinReady() ? 1 : 0) + (M().pigReady() ? 1 : 0);
  const pct = Math.max(0, Math.min(100, (g.score - 300) / (ST().goal - 300) * 100)), goalPct = (ST().goal - 300) / (990 - 300) * 100;
  const nodes = []; let arcI = 0;
  eps.forEach((ep, i) => { const n = i + 1, arc = ST().arcs.find(a => a[0] === n); if (arc) nodes.push(`<div class="arc-h"><span>${esc(arc[1])}</span></div>`);
    const side = i % 2 ? 'r' : 'l';
    if (g.done[n]) nodes.push(`<a class="node done ${side}" href="#/tap/${n}"><div class="polaroid" style="--rot:${(i % 3 - 1) * 3}deg">${thumb(ep, n, 'happy')}<b>${n}. ${esc(ep.t)}</b><small>${g.done[n].c ? 'Đã chọn ' + g.done[n].c : ''}${g.done[n].gain ? ` - TOEIC +${g.done[n].gain}` : ''}</small></div></a>`);
    else if (n === pe) nodes.push(`<a class="node now ${side}" href="#/tap/${n}" id="sg-now"><div class="polaroid big">${thumb(ep, n - 1, 'wow')}<span class="newrib">MỚI</span><b>${n}. ${esc(ep.t)}</b><em>▶ XEM NGAY</em></div></a>`);
    else if (n === p.n && !pe) nodes.push(`<a class="node next ${side}" href="#/tok" id="sg-now"><div class="polaroid locked">${thumb(ep, n - 1, 'idle')}<div class="lockov">🔒<div class="ring" style="--p:${p.need ? p.have / p.need * 100 : 0}"><span>${p.have}/${p.need}⭐</span></div></div><b>${n}. ${esc(ep.t.split(' ')[0])} ${'█'.repeat(Math.min(6, ep.t.split(' ').length + 1))}</b><small>${ep.boss ? '👾 Có trùm!' : 'Còn ' + (p.need - p.have) + '⭐ để mở'}</small></div></a>`);
    else nodes.push(`<div class="node far ${side}"><div class="qdot">${ep.boss ? '👾' : ep.final ? '🏁' : '?'}</div><small>Tập ${n}</small></div>`);
    arcI++; });
  const cta = pe ? `<a class="playbtn" href="#/tap/${pe}"><span class="pb-ic">▶</span><span><b>XEM TẬP ${pe}</b><small>${esc(eps[pe - 1].t)}</small></span></a>`
    : p.end ? `<a class="playbtn" href="#/tok"><span class="pb-ic">▶</span><span><b>LƯỚT TIẾP</b><small>Hết mùa 1. Ôn để giữ phong độ!</small></span></a>`
    : `<a class="playbtn" href="#/tok"><span class="pb-ic">▶</span><span><b>LƯỚT KIẾM ⭐</b><small>Còn ${p.need - p.have}⭐ là mở Tập ${p.n}</small></span><span class="pb-prog"><i style="width:${p.need ? p.have / p.need * 100 : 0}%"></i></span></a>`;
  view.innerHTML = `<div class="saga">${M().topbar()}
    <div class="sg-hero">
      <div class="sg-cat" data-pet>${G().cat(124, SG.look(), SG.mood())}${M().food() < 40 ? '<a class="hungrytag" href="#/meo">🐟 Đói rồi!</a>' : ''}</div>
      <div class="sg-hud">
        <div class="hud-days ${dl <= 5 ? 'hot' : ''}"><small>CÒN</small><b>${dl}</b><small>NGÀY</small></div>
        <div class="hud-meter"><small>TOEIC của Tooez</small><b data-count="${g.score}">${g.score}</b><div class="meter"><i style="width:${pct}%"></i><span class="goalflag" style="left:${goalPct}%">🚩750</span></div></div>
        <div class="hud-conf">😎 Tự tin <b>${g.conf}</b></div>
      </div>
      <button class="giftbtn" data-gift>🎁${gifts ? `<i class="badge">${gifts}</i>` : ''}</button>
    </div>
    ${cta}${P.tvShelf ? P.tvShelf() : ''}
    <div class="modes4"><a href="#/tok"><span>📱</span><b>Lướt</b><small>2-3⭐</small></a><a href="#/ghep"><span>💘</span><b>Ghép Đôi</b><small>2-3⭐</small></a><a href="#/an"><span>🕵️</span><b>Phá Án</b><small>6⭐</small></a><a href="#/sua"><span>✉️</span><b>Sửa email</b><small>4⭐</small></a><a href="#/drama"><span>🍵</span><b>Hóng Drama</b><small>8⭐</small></a></div><p class="sg-explain">Câu càng khó, ⭐ càng nhiều. Đủ ⭐ là mở tập mới.</p>${P.ad ? P.ad('home') : ''}${P.ttBox ? `<div class="home-tt">${P.ttBox()}</div>` : ''}
    <div class="path">${nodes.join('')}</div>
  </div>`;
  $('[data-gift]', view).onclick = giftSheet; if (P.ttWire) P.ttWire(view);
  $('[data-pet]', view).onclick = e => { if (e.target.closest('a')) return; const c = e.currentTarget; c.classList.remove('jump'); void c.offsetWidth; c.classList.add('jump'); P.sfx('pop'); };
  const now = $('#sg-now', view); if (now && done > 1) setTimeout(() => now.scrollIntoView({ block: 'center', behavior: 'smooth' }), 250);
  const last = s.league.last; if (last && !last.seen) P.hub.leagueResult(last); else M().restReward();
});
const giftSheet = () => {
  const t = (ic, l, sub, hot, act) => `<button class="gtile ${hot ? 'hot' : ''}" data-a="${act}"><span>${ic}</span><b>${l}</b><small>${sub}</small>${hot ? '<i class="badge">!</i>' : ''}</button>`;
  const pig = M().pig();
  const sh = P.sheet(`<h2>🎁 Quà của bạn</h2><div class="gtiles">
    ${t('🎯', 'Nhiệm vụ', `${S().quests.list.filter(q => q.done).length}/3 xong`, M().questsLeft(), 'nv')}${t('📅', 'Điểm danh', M().checkinReady() ? 'Nhận hôm nay' : 'Mai quay lại', M().checkinReady(), 'ck')}
    ${t('🎡', 'Vòng quay', `${M().spins()} lượt`, M().spins(), 'spin')}${t('🐷', 'Heo đất', `${pig.c} 🪙`, M().pigReady(), 'pig')}
    ${t('🏆', 'Giải đấu tuần', `Hạng ${M().rank()}/10`, 0, 'giai')}${t('🛒', 'Cửa hàng', 'Đồ mặc vào truyện', 0, 'shop')}</div>`);
  $$('[data-a]', sh.el).forEach(b => b.onclick = () => { const a = b.dataset.a; sh.close();
    setTimeout(() => { if (a === 'ck') P.hub.checkinSheet(); else if (a === 'spin') P.hub.spinSheet(); else if (a === 'pig') P.hub.pigSheet(); else return P.go('#/' + a);
      // đóng bảng quà thì vẽ lại trang chủ để số trên hộp quà cập nhật ngay
      const h = location.hash, w = setInterval(() => { if (location.hash !== h) return clearInterval(w); if (!document.querySelector('.sheet-bg:not(.closing)')) { clearInterval(w); P.render(); } }, 400); }, 260); });
};
SG.giftSheet = giftSheet;

/* ================= TRÌNH CHIẾU TẬP ================= */
const player = (view, n, X) => {
  const D = X.data(), ep = D.eps[n - 1], g = X.st(), M_ = X.meter, STATS = X.stats || {};
  if (!ep) return P.go(X.home);
  if (n > g.unlocked) { P.toast(`🔒 Tập ${n} chưa mở. Còn ${X.prog().need - X.prog().have}⭐ nữa!`); return P.go(X.home); }
  const replay = !!g.done[n], flags = replay ? { ...g.flags } : g.flags;
  const st = { score: g.score, conf: g.conf, s0: g.score, c0: g.conf, ok: 0, of: 0, choice: null, dead: false, stats: { ...(g.stats || {}) } }; st.k0 = { ...st.stats };
  const CAST = D.cast, LEAD = X.lead, look = X.look ? X.look(n - 1) : undefined;
  const mp = v => Math.max(0, Math.min(100, (v - M_.min) / (X.goal() - M_.min) * 100));
  document.body.classList.add('infeed', 'vnmode');
  view.innerHTML = `<div class="vn">
    <div class="vn-hud"><button class="x" data-x aria-label="Thoát">✕</button>${X.hud(n, ep)}
      <div class="hud-score"><small>${M_.label}</small><b data-sc>${st.score}</b><div class="meter"><i data-meter style="width:${mp(st.score)}%"></i></div></div>${Object.entries(STATS).map(([k, o]) => `<div class="hud-stat" data-stat="${k}" title="${esc(o.name)}">${o.ic}<b>${st.stats[k] || 0}</b></div>`).join('')}<button class="hud-voice" data-voice aria-label="Giọng kể">${S().settings.narr !== 0 ? '🔊' : '🔇'}</button><div class="hud-ep">Tập ${n}</div></div>
    <div class="vn-stage"><div class="bgwrap">${SC().bg(ep.bg, ep.time)}</div><div class="gk" hidden>${SC().gecko(54)}</div><div class="actors"></div><div class="vtags"></div><div class="fx"></div>
      <div class="phone" hidden><div class="ph-top"></div><div class="ph-msgs"></div></div><div class="mail" hidden></div><div class="monhud" hidden></div></div>
    <div class="vn-box"><div class="who" hidden></div><div class="line"></div><div class="vgl" hidden></div><div class="tapnext">▼</div></div>
    <div class="vn-panel" hidden></div></div>`;
  const stage = $('.vn-stage', view), actorsEl = $('.actors', view), box = $('.vn-box', view), lineEl = $('.line', box), viEl = $('.vgl', box), whoEl = $('.who', box), panel = $('.vn-panel', view);
  const phone = $('.phone', view), phMsgs = $('.ph-msgs', phone), mail = $('.mail', view), tagsEl = $('.vtags', view), fxEl = $('.fx', view), gk = $('.gk', view);
  /* ---- bảng câu hỏi mở ra thì dời nhân vật / quái / thanh máu sang phần sân khấu còn thấy, không bị che ---- */
  const dodge = () => {
    if (!view.isConnected || !stage.isConnected) return;   // đã rời màn truyện (sự kiện resize còn treo)
    const mh = $('.monhud', view), els = [actorsEl, mh, gk].filter(Boolean);
    if (panel.hidden) { els.forEach(e => { e.style.right = ''; e.style.bottom = ''; }); actorsEl.classList.remove('tight'); return; }
    // dùng offsetLeft/offsetTop thay vì getBoundingClientRect() để không bị lệch bởi hiệu ứng trượt panelin (tránh nhân vật giật 2 nhịp)
    const pw = panel.offsetWidth, sw = stage.offsetWidth, sh = stage.offsetHeight; if (!pw || !sw) return;
    const pLeft = panel.offsetLeft, pTop = panel.offsetTop, sLeft = stage.offsetLeft, sTop = stage.offsetTop;
    if (pLeft > sLeft + sw * 0.3) {                        // máy tính: bảng nằm bên phải
      const r = Math.max(0, sLeft + sw - pLeft + 10); actorsEl.style.right = r + 'px'; mh.style.right = (r + 8) + 'px'; gk.style.right = (r + 12) + 'px'; actorsEl.style.bottom = '';
    } else {                                               // điện thoại: bảng trượt từ dưới lên
      const ov = Math.max(0, sTop + sh - pTop); actorsEl.style.bottom = ov + 'px'; actorsEl.style.right = ''; mh.style.right = ''; gk.style.right = '';
      if (pTop - sTop < 300) actorsEl.classList.add('tight');
    }
  };
  const mo = new MutationObserver(() => requestAnimationFrame(dodge));
  mo.observe(panel, { attributes: true, attributeFilter: ['hidden'], childList: true });
  const onRes = () => requestAnimationFrame(dodge);
  addEventListener('resize', onRes);
  /* ---- diễn viên ---- */
  const actors = []; // {id, mood, el}
  const layout = () => { const slots = actors.length === 1 ? ['c'] : actors.length === 2 ? ['l', 'r'] : actors.length === 3 ? ['l', 'c', 'r'] : ['q1', 'q2', 'q3', 'q4', 'l2']; actors.forEach((a, i) => { a.el.dataset.slot = slots[i] || 'c'; }); };
  const draw = a => {
    if (a.id !== 'mon' && a.el.firstChild && SC().setMood && SC().setMood(a.el, a.id, a.mood, CAST)) return;
    a.el.innerHTML = a.id === 'mon' ? P.mon.svg(ep.boss, 130, a.mood === 'ko' ? 'ko' : 'idle') : SC().char(a.id, a.mood, 130, a.id === LEAD ? look : undefined, CAST);
  };
  const enter = (id, mood = 'idle') => { if (id === 'ke') { gk.hidden = false; gk.classList.add('in'); return; } if (actors.find(a => a.id === id)) return;
    const el = document.createElement('div'); el.className = 'actor enter'; const a = { id, mood, el }; actors.push(a); draw(a); actorsEl.appendChild(el); layout(); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('enter'))); };
  const exit = id => { if (id === 'ke') { gk.hidden = true; return; } const i = actors.findIndex(a => a.id === id); if (i < 0) return; const a = actors.splice(i, 1)[0]; a.el.classList.add('leave'); setTimeout(() => a.el.remove(), 300); layout(); };
  const speak = (id, mood) => { if (id !== 'ke' && !actors.find(a => a.id === id)) enter(id, mood);
    actors.forEach(a => { a.el.classList.toggle('talk', a.id === id); a.el.classList.toggle('dim', a.id !== id && id !== 'n'); if (a.id === id && mood && a.mood !== mood) { a.mood = mood; draw(a); } });
    if (id === 'ke') { gk.hidden = false; gk.classList.remove('hop'); void gk.offsetWidth; gk.classList.add('hop'); } };
  (ep.cast || []).forEach(id => enter(id, id === 'tz' ? 'idle' : 'idle'));
  /* ---- chạm để tiếp ---- */
  let waiter = null, typing = null;
  const tap = (auto) => new Promise(r => { waiter = r; if (auto) setTimeout(() => { if (waiter === r) { waiter = null; r(); } }, auto); });
  // tự qua câu sau khi đọc XONG (và ít nhất ms mili giây); chạm thì qua luôn. Trước đây tự qua sau 1,8 giây nên câu dài bị cắt giữa chừng.
  const tapVoice = ms => new Promise(r => { waiter = r; Promise.all([wait(ms), Promise.race([st.voiceP || Promise.resolve(), wait(15000)])]).then(() => { if (waiter === r) { waiter = null; r(); } }); });
  const onTap = e => { if (e.target.closest('button,a,.vn-panel')) return; if (typing) { typing(); return; } if (waiter) { const w = waiter; waiter = null; P.sfx('tap'); w(); } };
  stage.addEventListener('click', onTap); box.addEventListener('click', onTap);
  const key = e => { if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') { if (!panel.hidden) return; e.preventDefault(); onTap({ target: box }); } };
  document.addEventListener('keydown', key);
  const type = (el, text) => new Promise(res => { el.textContent = ''; let i = 0; const h = setInterval(() => { i += 2; el.textContent = text.slice(0, i); if (i >= text.length) { clearInterval(h); typing = null; res(); } }, 22); typing = () => { clearInterval(h); el.textContent = text; typing = null; res(); }; });
  const wait = ms => new Promise(r => setTimeout(r, ms));
  /* ---- hiệu ứng ---- */
  const fx = (name, arg) => {
    if (name === 'shake') { stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake'); P.buzz(40); P.sfx('hit'); }
    if (name === 'flash') { const f = document.createElement('i'); f.className = 'flashov'; fxEl.appendChild(f); setTimeout(() => f.remove(), 500); P.sfx('whoosh'); }
    if (name === 'zoom') { stage.classList.remove('zoom'); void stage.offsetWidth; stage.classList.add('zoom'); P.sfx('pop'); }
    if (name === 'rain') { for (let i = 0; i < 26; i++) { const e = document.createElement('i'); e.className = 'rainem'; e.textContent = arg || '✨'; e.style.left = Math.random() * 100 + '%'; e.style.animationDelay = Math.random() * 1.2 + 's'; e.style.fontSize = 16 + Math.random() * 18 + 'px'; fxEl.appendChild(e); setTimeout(() => e.remove(), 3200); } }
  };
  const statFx = (k, v) => {
    if (k === 'score') { st.score = Math.max(M_.min, Math.min(M_.max, st.score + v)); const sc = $('[data-sc]', view); sc.textContent = st.score; sc.classList.remove('bump'); void sc.offsetWidth; sc.classList.add('bump');
      $('[data-meter]', view).style.width = mp(st.score) + '%'; floatTxt(`${v > 0 ? '+' : ''}${v} ${M_.unit}`, v > 0 ? 'up' : 'dn'); P.sfx(v > 0 ? 'coin' : 'bad'); }
    if (STATS[k]) { const o = STATS[k]; st.stats[k] = Math.max(0, Math.min(100, (st.stats[k] || 0) + v)); const el = $(`[data-stat="${k}"] b`, view); if (el) { el.textContent = st.stats[k]; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
      floatTxt(`${o.ic} ${o.name} ${v > 0 ? '+' : ''}${v}`, v > 0 ? 'up' : 'dn'); if (v > 0 && o.fx) fx('rain', o.fx); else if (v < 0) P.sfx('bad'); }
    if (k === 'conf') { st.conf = Math.max(0, Math.min(100, st.conf + v)); floatTxt(`😎 Tự tin ${v > 0 ? '+' : ''}${v}`, v > 0 ? 'up' : 'dn'); }
    if (k === 'day') { flags.twist = 1; const d = $('[data-day]', view); d.textContent = X.days ? X.days(n) : ''; d.parentNode.classList.add('hot'); d.classList.remove('bump'); void d.offsetWidth; d.classList.add('bump'); floatTxt(`${v} NGÀY!`, 'dn'); fx('shake'); }
  };
  const floatTxt = (t, cls) => { const f = document.createElement('b'); f.className = 'floattxt ' + cls; f.textContent = t; fxEl.appendChild(f); setTimeout(() => f.remove(), 1400); };
  let tagAge = 0;
  const addTag = t => { const el = document.createElement('div'); el.className = 'tagstk'; el.innerHTML = `<span>${esc(t)}</span>`; tagsEl.appendChild(el); while (tagsEl.children.length > 3) tagsEl.firstChild.remove(); tagAge = 0; P.sfx('pop'); };
  const clearOverlays = (keepPhone) => { if (!keepPhone) phone.hidden = true; mail.hidden = true; if (++tagAge > 3) tagsEl.innerHTML = ''; };
  /* ---- giọng: tiếng Việt đọc bằng giọng Việt, tiếng Anh đọc bằng giọng Anh, mỗi nhân vật một cao độ ---- */
  const VOICE = {
    n: { pitch: 1, rate: 1.08 }, tz: { pitch: 1.25, rate: 1.12 }, mu: { pitch: .85, rate: 1.1 }, ba: { pitch: .75, rate: .92 }, ha: { pitch: 1.05, rate: 1.05 }, li: { pitch: 1.35, rate: 1.1 }, da: { pitch: .9, rate: 1 }, ke: { pitch: 1.9, rate: 1.2 },
    hk: { pitch: 1.18, rate: 1.1 }, bb: { pitch: 1.35, rate: 1.1 }, nh: { pitch: .88, rate: .98 }, mx: { pitch: .85, rate: 1.06 }, op: { pitch: .78, rate: .95 }, mo: { pitch: 1.28, rate: 1.12 },
  };
  const voiceOn = () => S().settings.narr !== 0;
  let lastSpeak = null;
  const roleOf = name => { const c = Object.values(CAST).find(x => x.name === name); return (c && c.role) || 'W'; };  // tin nhắn của nhân vật có tên trong truyện thì đọc bằng giọng của nhân vật đó
  const readMsg = (msg, name) => { const en = msg.includes(' ~ ') ? msg.split(' ~ ') : null; lastSpeak = () => en ? P.audio.say(en[0], name ? roleOf(name) : 'W') : P.audio.vi(msg, VOICE.n); if (voiceOn()) lastSpeak(); };
  /* ---- chạy 1 nhịp ---- */
  const say = async (who, text, mood) => {
    const en = text.includes(' ~ ') ? text.split(' ~ ') : null, c = CAST[who];
    if (who === 'n') { whoEl.hidden = true; box.classList.add('narr'); actors.forEach(a => a.el.classList.remove('talk', 'dim')); }
    else { box.classList.remove('narr'); whoEl.hidden = false; whoEl.textContent = c ? c.name : who; whoEl.className = 'who w-' + who; speak(who, mood); }
    viEl.hidden = !en; st.voiceP = null;
    lastSpeak = () => en ? P.audio.say(en[0], (c && c.role) || 'M') : P.audio.vi(text, VOICE[who] || VOICE.n);
    if (en) viEl.textContent = en[1];
    if (voiceOn()) st.voiceP = lastSpeak();
    box.classList.toggle('en', !!en); await type(lineEl, en ? en[0] : text);
  };
  const beat = async b => {
    if (b[0] === '*') { flags[b.slice(1)] = 1; return false; }
    if (b[0] === '?') { const i = b.indexOf('|'), cond = b.slice(1, i), neg = cond[0] === '!', f = neg ? cond.slice(1) : cond; if (!!flags[f] === neg) return false; return beat(b.slice(i + 1)); }
    if (b[0] === '+') { clearOverlays(); enter(b.slice(1)); P.sfx('whoosh'); await wait(300); return false; }
    if (b[0] === '-') { exit(b.slice(1)); await wait(250); return false; }
    if (b[0] === '@') { const [bg, t] = b.slice(1).split(':'); $('.bgwrap', view).innerHTML = SC().bg(bg, t || 'day'); tagsEl.innerHTML = ''; await wait(200); return false; }
    if (b[0] === '!') { const [nm, arg] = b.slice(1).split(':'); fx(nm, arg); await wait(nm === 'rain' ? 400 : 350); return false; }
    if (b[0] === '%') { const [k, v] = b.slice(1).split(':'); if (!replay || k === 'day') statFx(k, +v); else if (k === 'day') flags.twist = 1; await wait(700); return false; }
    if (b.startsWith('#chat:') || b.startsWith('#me|')) {
      mail.hidden = true; const me = b.startsWith('#me|'), [h, ...rest] = b.slice(me ? 4 : 6).split('|'); const name = me ? '' : h, msg = me ? [h, ...rest].join('|') : rest.join('|');
      if (phone.hidden) { phone.hidden = false; phMsgs.innerHTML = ''; $('.ph-top', phone).textContent = me ? '💬 Tin nhắn' : '💬 ' + name; phone.classList.remove('in'); void phone.offsetWidth; phone.classList.add('in'); }
      const en = msg.includes(' ~ ') ? msg.split(' ~ ') : null;
      phMsgs.insertAdjacentHTML('beforeend', `<div class="pm ${me ? 'me' : ''}">${me ? '' : `<small>${esc(name)}</small>`}<p>${esc(en ? en[0] : msg)}${en ? `<em>${esc(en[1])}</em>` : ''}</p></div>`); phMsgs.scrollTop = 1e6; readMsg(msg, me ? '' : name);
      P.sfx(me ? 'whoosh' : 'pop'); P.buzz(10); whoEl.hidden = true; box.classList.add('narr'); lineEl.textContent = me ? `${X.leadName} gõ...` : `${name} nhắn...`; viEl.hidden = true; return true; }
    phone.hidden = true;
    if (b.startsWith('#mail:')) { const [from, subj, body] = b.slice(6).split('|'); mail.innerHTML = `<div class="ml-h"><span>✉️</span><div><b>${esc(from)}</b><small>${esc(subj)}</small></div></div><p>${esc(body)}</p>`; mail.hidden = false; if (voiceOn()) P.audio.vi(`Email từ ${from}. ${body}`, VOICE.n); mail.classList.remove('in'); void mail.offsetWidth; mail.classList.add('in'); P.sfx('pop'); P.buzz([15, 30, 15]); whoEl.hidden = true; box.classList.add('narr'); lineEl.textContent = '📧 Email mới'; viEl.hidden = true; return true; }
    mail.hidden = true;
    if (b.startsWith('tag|')) { addTag(b.slice(4)); return 'auto'; }
    if (++tagAge > 3) tagsEl.innerHTML = '';
    const i = b.indexOf('|'), head = b.slice(0, i), text = b.slice(i + 1);
    if (head === 'n') { await say('n', text); return true; }
    const [who, mood] = head.split(':'); await say(who, text, mood || 'idle'); return true;
  };
  /* tải sẵn giọng của mấy nhịp sắp tới để khỏi khựng (bỏ qua điều kiện ?cờ| cho đơn giản: tải dư vài câu cũng không sao) */
  const warmBeat = b => { if (typeof b !== 'string' || !voiceOn()) return; while (b[0] === '?') b = b.slice(b.indexOf('|') + 1);
    const A_ = P.audio, enOf = s => s.includes(' ~ ') ? s.split(' ~ ')[0] : null;
    if (b.startsWith('#mail:')) { const [from, , body] = b.slice(6).split('|'); return A_.warmVi(`Email từ ${from}. ${body}`); }
    if (b.startsWith('#chat:') || b.startsWith('#me|')) { const me = b.startsWith('#me|'), [h, ...rest] = b.slice(me ? 4 : 6).split('|'), msg = me ? [h, ...rest].join('|') : rest.join('|'), en = enOf(msg);
      return en ? A_.warm(me ? 'W' : roleOf(h), en) : A_.warmVi(msg); }
    if ('*+-@!%'.includes(b[0]) || b.startsWith('tag|')) return;
    const i = b.indexOf('|'); if (i < 0) return; const who = b.slice(0, i).split(':')[0], text = b.slice(i + 1), en = enOf(text), c = CAST[who];
    if (en) A_.warm((c && c.role) || 'M', en); else A_.warmVi(text); };
  const runBeats = async list => { list = list || []; list.slice(0, 3).forEach(warmBeat);
    for (let k = 0; k < list.length; k++) { if (st.dead) return; warmBeat(list[k + 3]); const r = await beat(list[k]); if (r === 'auto') await tap(1300); else if (r) await tap(); } };
  const warmHead = (list, k = 2) => (list || []).slice(0, k).forEach(warmBeat);
  /* ---- thử thách học ---- */
  const challenge = async q => {
    if (!q.items && P.loadBank && !P.hasBank()) await P.loadBank();
    const n0 = q.items ? q.items.length : q.n, per = X.per(q.k), used = new Set();
    warmHead(q.win); warmHead(q.lose); if (ep.c) { warmHead(ep.c.A && ep.c.A.o); warmHead(ep.c.B && ep.c.B.o); }
    if (q.items && voiceOn()) q.items.forEach(it => { if (it.say) P.audio.warm(it.r || 'W', it.say); if (it.lines) P.audio.prefetch(it.lines); });
    let shared = null, lastAudio = '';
    let monHp = 0; const mon = q.k === 'boss' && ep.boss ? P.mon.LIST[ep.boss] : null;
    if (mon) { enter('mon'); monHp = n0; const mh = $('.monhud', view); mh.hidden = false; mh.innerHTML = `<b>${esc(mon.name)}</b><div class="hpbar sm"><i style="width:100%"></i><span>${n0}/${n0}</span></div>`; }
    await say('n', '⚡ ' + q.ask); await tap();
    tagsEl.innerHTML = ''; box.hidden = true; panel.hidden = false;
    for (let i = 0; i < n0; i++) {
      if (st.dead) return; let qq;
      if (q.items) { const it = q.items[i]; if (!it.same) shared = it; qq = mkItem(it, shared); } else qq = pickQ(q.k, used, ep.boss);
      if (!qq) break;
      const res = await new Promise(resolve => {
        panel.innerHTML = `<div class="ch"><div class="ch-h"><span>⚡ THỬ THÁCH${qq.part ? ` <em class="ch-part">${PARTN[qq.part]}</em>` : ''}</span><span>${i + 1}/${n0}</span></div><div class="ch-dots">${Array.from({ length: n0 }, (_, j) => `<i class="${j < i ? (st._r && st._r[j] ? 'ok' : 'bad') : j === i ? 'cur' : ''}"></i>`).join('')}</div>
          ${qq.img ? `<img class="ch-img" src="${qq.img}" alt="">` : ''}${qq.t === 'para' ? `<div class="said sm"><small>Bài nghe nói:</small><b>${esc(qq.said)}</b></div>` : ''}${qq.t === 'voc' ? `<div class="ar-w">${esc(qq.w)} <small>${esc(qq.ipa || '')}</small></div>` : ''}${qq.text ? `<div class="ch-doc">${esc(qq.text)}</div>` : ''}${qq.t === 'p5x' || qq.part === 'p6' ? `<div class="ar-s ${qq.part === 'p6' ? 'ch-doc' : ''}">${esc(qq.q).replace(/_{2,}/, '<u>&nbsp;?&nbsp;</u>')}</div>` : ''}
          ${qq.lines ? `<div class="ar-listen"><button class="play sm" data-rep>🔊</button>${qq.sub ? `<span class="subt">${esc(qq.sub)}</span><button class="mini-cc" data-cc>Hiện chữ</button>` : ''}</div>` : ''}
          <div class="ar-ask">${esc(qq.ask)}</div><div class="ar-opts">${qq.opts.map((o, j) => `<button data-o="${j}"><b>${'ABCD'[j]}</b><span>${esc(o.tx)}</span></button>`).join('')}</div><div class="ar-res"></div></div>`;
        const rp = $('[data-rep]', panel); if (rp) rp.onclick = () => P.audio.play(qq.lines);
        const cc = $('[data-cc]', panel); if (cc) cc.onclick = () => { $('.subt', panel).classList.add('on'); cc.remove(); };
        const ak = qq.lines ? JSON.stringify(qq.lines) : ''; if (qq.lines && ak !== lastAudio) P.audio.play(qq.lines); lastAudio = ak; const t0 = Date.now();
        $$('[data-o]', panel).forEach(bt => bt.onclick = () => {
          if (panel.dataset.lock) return; panel.dataset.lock = 1; P.audio.stop(); const j = +bt.dataset.o, ok = j === qq.a;
          if (qq.key) P.deck.grade(qq.key, ok ? 'ok' : 'bad'); G().log(qq.t, ok, Date.now() - t0); G().addXp(ok ? G().star(qq.t, ok, Date.now() - t0, qq) : 0);
          $$('[data-o]', panel).forEach(x => { const k = +x.dataset.o; x.disabled = true; if (k === qq.a) x.classList.add('right'); else if (k === j) x.classList.add('wrong'); if (qq.opts[k].why) x.insertAdjacentHTML('beforeend', `<em>${esc(qq.opts[k].why)}</em>`); });
          const tz = actors.find(a => a.id === LEAD); if (tz) { tz.mood = ok ? 'happy' : 'sad'; draw(tz); tz.el.classList.remove('hopa'); void tz.el.offsetWidth; tz.el.classList.add('hopa'); setTimeout(() => tz.el.classList.remove('hopa'), 520); }
          if (ok) { if (!replay) statFx('score', per); else floatTxt('✓', 'up'); P.sfx('ok'); P.buzz(15); fx('rain', P.pick(['⭐', '✨', '💯']));
            if (mon) { monHp--; const ma = actors.find(a => a.id === 'mon'); if (ma) { ma.el.classList.remove('hit'); void ma.el.offsetWidth; ma.el.classList.add('hit'); } const mh = $('.monhud', view); mh.querySelector('i').style.width = (monHp / n0 * 100) + '%'; mh.querySelector('span').textContent = `${monHp}/${n0}`; P.sfx('crit'); }
            $('.ar-res', panel).innerHTML = `<div class="okline">✓ ${P.pick([X.leadName + ' làm được!', 'Chuẩn!', 'Đỉnh!', 'Né bẫy ngon!'])}</div>`; setTimeout(() => resolve(true), 1000); }
          else { P.sfx('bad'); P.buzz(50); if (CAST.ke) { gk.hidden = false; gk.classList.remove('hop'); void gk.offsetWidth; gk.classList.add('hop'); floatTxt('Tắc kè!', 'ke'); } else floatTxt(X.oops || 'Ui!', 'ke');
            $('.ar-res', panel).innerHTML = `<div class="badline">✗ Chưa đúng</div><div class="exl">${esc(qq.ex || '')}</div><button class="btn pri wide" data-go>Tiếp ▶</button>`; $('[data-go]', panel).onclick = () => resolve(false); }
        });
      });
      delete panel.dataset.lock; st._r = st._r || []; st._r.push(res); st.of++; if (res) st.ok++;
    }
    panel.hidden = true; box.hidden = false; $('.monhud', view).hidden = true;
    if (mon) { const ma = actors.find(a => a.id === 'mon'); if (ma) { if (st.ok >= Math.ceil(st.of * .6)) { ma.mood = 'ko'; draw(ma); ma.el.classList.add('ko'); P.sfx('level'); fx('rain', '💥'); if (!replay) { const s = P.mon.state(ep.boss); s.star = Math.max(s.star, 1); P.save(); } } setTimeout(() => exit('mon'), 900); } }
    const tz = actors.find(a => a.id === LEAD); if (tz) { tz.mood = 'idle'; draw(tz); }
    const win = st.ok >= Math.ceil(st.of * .6);
    await say('n', `${win ? '🎉' : '💪'} Kết quả: ${st.ok}/${st.of} câu đúng${replay ? '' : ` - ${M_.long} +${st.ok * per}`}`); await tap();
    await runBeats(win ? q.win : q.lose);
  };
  /* ---- lựa chọn ---- */
  const choose = c => new Promise(resolve => {
    box.hidden = true; panel.hidden = false; const prev = replay ? g.done[n].c : null;
    panel.innerHTML = `<div class="vchoice"><div class="cq">${esc(c.ask)}</div><div class="cards2">${['A', 'B'].map(k => `<button class="copt c${k}" data-c="${k}"><span class="ck">${k}</span><b>${esc(c[k].l)}</b><small>${esc(c[k].d || '')}</small>${prev === k ? '<em>Lần trước bạn chọn</em>' : ''}</button>`).join('<div class="vvs">HAY</div>')}</div><p class="remember">🐾 ${esc(X.leadName)} sẽ nhớ lựa chọn này</p></div>`;
    $$('[data-c]', panel).forEach(bt => bt.onclick = async () => {
      const k = bt.dataset.c; $$('[data-c]', panel).forEach(x => x.classList.toggle('picked', x === bt)); P.sfx('whoosh'); P.buzz(25);
      await wait(550); panel.hidden = true; box.hidden = false; st.choice = k;
      const f = c[k].fx || {}; if (!replay) { if (f.flag) flags[f.flag] = 1; } else if (f.flag) flags[f.flag] = 1;
      if (f.score && !replay) statFx('score', f.score); if (f.conf && !replay) statFx('conf', f.conf);
      if (!replay) for (const sk of Object.keys(STATS)) if (f[sk]) { statFx(sk, f[sk]); await wait(500); }
      await runBeats(c[k].o); resolve(k);
    });
  });
  /* ---- kết tập ---- */
  const finish = () => {
    const gain = st.score - st.s0, cg = st.conf - st.c0, glow = !replay && (D.glow || {})[n];
    if (!replay) { g.done[n] = { c: st.choice, ok: st.ok, of: st.of, gain, day: P.day() }; g.score = st.score; g.conf = st.conf; g.stats = st.stats; P.save(); M().ev('ep'); X.tryUnlock(true); M().checkAch(); }
    const p = X.prog(), nx = n + 1, nep = D.eps[n], canNext = nx <= g.unlocked;
    const sd = Object.keys(STATS).length ? Object.entries(STATS).map(([k, o]) => { const d = (st.stats[k] || 0) - (st.k0[k] || 0); return `<span class="${d >= 0 ? 'up' : 'dn'}">${o.ic} ${d >= 0 ? '+' : ''}${d}</span>`; }).join('') : `<span class="${cg >= 0 ? 'up' : 'dn'}">😎 ${cg >= 0 ? '+' : ''}${cg}</span>`;
    panel.hidden = false; box.hidden = true;
    panel.innerHTML = `<div class="endcard">
      <div class="polaroid end" style="--rot:-3deg">${thumb(ep, n, gain > 0 ? 'happy' : 'idle', X)}<b>${X.epLabel ? X.epLabel(n, ep) : 'Ngày ' + n} - ${esc(ep.t)}</b></div>
      ${replay ? '' : `<div class="deltas"><span class="${gain >= 0 ? 'up' : 'dn'}">${M_.unit} ${gain >= 0 ? '+' : ''}${gain}</span>${sd}${st.of ? `<span>✓ ${st.ok}/${st.of}</span>` : ''}</div>`}
      ${glow ? `<div class="glowup"><div class="gl-h">✨ GLOW-UP!</div><div class="gl-row"><div>${G().cat(82, {}, 'sleep')}<small>Ngày 1</small></div><span>➜</span><div>${G().cat(96, SG.look(n), 'happy')}<small>Bây giờ</small></div></div></div>` : ''}
      ${ep.h ? `<div class="vcliff"><span>Tập sau...</span><p data-cliff></p></div>` : ''}
      ${!nep ? '' : canNext ? `<button class="btn pri big wide nextbtn" data-next>▶ XEM TẬP ${nx} NGAY</button>`
        : `<div class="lockcard"><div class="lk-h">🔒 Tập ${nx}: ${esc(nep.t.split(' ')[0])} ${'█'.repeat(4)}</div><div class="lk-bar"><i style="width:${p.need ? p.have / p.need * 100 : 0}%"></i><span>${p.have}/${p.need}⭐</span></div>
           <a class="btn pri big wide" href="#/tok">▶ Lướt kiếm ${p.need - p.have}⭐</a><div class="lk-alt"><a href="#/ghep">💘 Ghép Đôi</a><a href="#/an">🕵️ Phá Án (6⭐)</a><a href="#/sua">✉️ Sửa email (4⭐)</a><a href="#/drama">🍵 Drama (8⭐)</a></div></div>`}
      <a class="btn wide" href="${X.home}">🗺️ Về bản đồ truyện</a></div>`;
    P.sfx(glow ? 'level' : 'chest'); fx('rain', glow ? '✨' : '📸');
    const cl = $('[data-cliff]', panel); if (cl) type(cl, ep.h);
    const nb = $('[data-next]', panel); if (nb) nb.onclick = () => P.go(X.base + nx);
  };
  /* ---- tập cuối: chấm điểm và kết thúc ---- */
  const ending = async () => {
    const sc = st.score, key = X.endKey(st, flags), tone = X.tone(key), span = M_.max - M_.min;
    box.hidden = true; panel.hidden = false;
    panel.innerHTML = `<div class="sreveal"><small>${M_.reveal}</small><div class="bigscore">0</div><div class="meter big"><i></i><span class="goalflag" style="left:${(X.goal() - M_.min) / span * 100}%">🚩${X.goal()}</span></div>${Object.entries(STATS).map(([k, o]) => `<p class="rv-stat">${o.ic} ${esc(o.name)}: <b>${st.stats[k] || 0}</b></p>`).join('')}<button class="btn pri big wide" data-res hidden>Xem chuyện gì xảy ra ▶</button></div>`;
    const bs = $('.bigscore', panel), mi = $('.meter i', panel); let v = M_.min;
    await new Promise(r => { const h = setInterval(() => { v = Math.min(sc, v + Math.max(span > 200 ? 3 : 1, Math.round((sc - v) / 12))); bs.textContent = v; mi.style.width = (v - M_.min) / span * 100 + '%'; P.sfx('tap'); if (v >= sc) { clearInterval(h); r(); } }, 60); });
    bs.classList.add('s-' + tone); P.sfx(tone === 'win' ? 'level' : 'chest'); fx('rain', tone === 'win' ? '🎉' : tone === 'near' ? '💪' : '🌱'); P.buzz([40, 40, 100]);
    await new Promise(r => { const rb = $('[data-res]', panel); rb.hidden = false; rb.onclick = r; });
    panel.hidden = true; box.hidden = false;
    if (!replay) { g.ending = key; g.endings = Object.assign({}, g.endings, { [key]: 1 }); g.done[n] = { c: null, ok: st.ok, of: st.of, gain: st.score - st.s0, day: P.day() }; g.score = st.score; g.conf = st.conf; g.stats = st.stats; P.save(); M().ev('ep'); }
    await runBeats(D.endings[key]);
    panel.hidden = false; box.hidden = true;
    panel.innerHTML = `<div class="endcard"><div class="kicker">${X.kicker}</div><h2>${X.endTitle(key, flags, st)}</h2>
      <div class="polawall">${D.eps.filter((e, i) => g.done[i + 1]).slice(-6).map((e, i) => `<div class="polaroid mini" style="--rot:${(i % 3 - 1) * 5}deg">${thumb(e, i, 'happy', X)}</div>`).join('')}</div>
      <p>${X.summary(g, st)}</p>${X.endExtra ? X.endExtra(g) : ''}
      <a class="btn pri big wide" href="#/tok">▶ Tiếp tục ôn ở Lướt</a><a class="btn wide" href="${X.home}">🗺️ Xem lại bản đồ truyện</a></div>`;
    if (X.endWire) X.endWire(panel);
  };
  /* ---- chạy cả tập ---- */
  const leave = () => { st.dead = true; P.audio.onUnblock = null; if (waiter) waiter(); };
  $('[data-x]', view).onclick = () => { leave(); P.go(X.home); };
  $('[data-voice]', view).onclick = e => { const s2 = S(); s2.settings.narr = s2.settings.narr === 0 ? 1 : 0; P.save(); e.currentTarget.textContent = s2.settings.narr ? '🔊' : '🔇'; if (!s2.settings.narr) P.audio.stop(); else { P.toast('🔊 Đã bật giọng đọc', 1400); if (lastSpeak) lastSpeak(); } };
  // nếu vào thẳng tập truyện lúc trình duyệt chặn tự phát âm thanh: chạm bất kỳ đâu để mở khóa thì đọc bù luôn câu hiện tại
  P.audio.onUnblock = () => { if (!st.dead && voiceOn() && panel.hidden && lastSpeak && !typing) setTimeout(() => { if (!st.dead && voiceOn() && panel.hidden && lastSpeak) lastSpeak(); }, 40); };
  P.leave = () => { leave(); mo.disconnect(); removeEventListener('resize', onRes); document.removeEventListener('keydown', key); document.body.classList.remove('infeed', 'vnmode'); P.audio.stop(); };
  /* ---- lưu chỗ đang xem: thoát giữa chừng thì lần sau xem tiếp ---- */
  const RES = () => g.resume || (g.resume = {});
  const mark = (stage, i = 0) => { RES()[n] = { stage, i, score: st.score, conf: st.conf, stats: { ...st.stats }, ok: st.ok, of: st.of, at: Date.now() }; P.save(); };
  const clearMark = () => { if (g.resume && g.resume[n]) { delete g.resume[n]; P.save(); } };
  const hud = () => { $('[data-sc]', view).textContent = st.score; $('[data-meter]', view).style.width = mp(st.score) + '%'; Object.keys(STATS).forEach(k => { const el = $(`[data-stat="${k}"] b`, view); if (el) el.textContent = st.stats[k] || 0; }); };
  // chạy lại nhanh (không thoại) các nhịp đổi cảnh / nhân vật để cảnh đúng như lúc dừng
  const fastBeat = b => { if (typeof b !== 'string') return;
    if (b[0] === '*') { flags[b.slice(1)] = 1; return; }
    if (b[0] === '?') { const i = b.indexOf('|'), cond = b.slice(1, i), neg = cond[0] === '!', f = neg ? cond.slice(1) : cond; if (!!flags[f] === neg) return; return fastBeat(b.slice(i + 1)); }
    if (b[0] === '+') enter(b.slice(1)); else if (b[0] === '-') exit(b.slice(1));
    else if (b[0] === '@') { const [bg, t] = b.slice(1).split(':'); $('.bgwrap', view).innerHTML = SC().bg(bg, t || 'day'); } };
  const main = async res => {
    { if (!res && voiceOn()) P.audio.warmVi(`📺 TẬP ${n}: ${ep.t.toUpperCase()}`); const b0 = ep.b || [], i0 = res && res.stage === 'b' ? res.i : 0; b0.slice(i0, i0 + 3).forEach(warmBeat); }
    await wait(350);
    if (res) { Object.assign(st, { score: res.score, conf: res.conf, ok: res.ok || 0, of: res.of || 0 }); if (res.stats) st.stats = { ...res.stats }; hud(); }
    else { await say('n', `📺 TẬP ${n}: ${ep.t.toUpperCase()}`); await tapVoice(1800); }
    const stage = res ? res.stage : 'b', b = ep.b || [];
    if (stage === 'b') { const i0 = res ? Math.min(res.i, b.length) : 0; b.slice(0, i0).forEach(fastBeat);
      for (let i = i0; i < b.length; i++) { if (st.dead) return; mark('b', i); warmBeat(b[i + 3]); const r = await beat(b[i]); if (r === 'auto') await tap(1300); else if (r) await tap(); } }
    else b.forEach(fastBeat);
    if (st.dead) return;
    if (ep.q && (stage === 'b' || stage === 'q')) { mark('q'); await challenge({ ...ep.q, k: ep.boss && ep.q.k === 'boss' ? 'boss' : ep.q.k }); if (st.dead) return; }
    if (ep.end) { mark('end'); return ending().then(clearMark); }
    if (ep.c) { mark('c'); await choose(ep.c); if (st.dead) return; }
    clearMark(); finish();
  };
  const saved = g.resume && g.resume[n];
  if (saved) {
    const where = saved.stage === 'b' ? `cảnh ${saved.i + 1}/${(ep.b || []).length}` : saved.stage === 'q' ? 'phần thử thách' : saved.stage === 'c' ? 'phần lựa chọn' : 'phần kết';
    const sh = P.sheet(`<h2>📺 Tập ${n}: ${esc(ep.t)}</h2><p class="muted">Lần trước bạn dừng ở <b>${where}</b>.</p>
      <button class="btn pri wide big" data-go-on>▶ Xem tiếp</button><button class="btn wide" data-restart>↺ Xem lại từ đầu</button>`, { sticky: true, cls: 'center' });
    $('[data-go-on]', sh.el).onclick = () => { sh.close(); main(saved); };
    $('[data-restart]', sh.el).onclick = () => { sh.close(); clearMark(); main(null); };
  } else main(null);
};
P.route(/^\/tap\/(\d+)$/, (view, nStr) => player(view, +nStr, SG));
SG.player = player; SG.mk = mkSaga;
SG.st(); SG.tryUnlock(true);
})();
