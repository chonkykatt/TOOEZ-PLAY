/* TOOEZ Play - GHÉP ĐÔI: học như quẹt app hẹn hò.
   "Người ấy" ở trên (một nghĩa, một câu nói, một câu hỏi Part 2). Hồ sơ lần lượt hiện ra, hồ sơ sau ló mép và bị làm mờ.
   Quẹt phải = chọn, quẹt trái = bỏ qua, quẹt lên / ⭐ = siêu thích (đúng thì x3, sai mất 10 xu).
   Đúng người: IT'S A MATCH, cặp đôi vào bộ sưu tập. Chọn nhầm: lộ "red flag" (chiêu bẫy của đề).
   "💘 N người đang thích bạn" = những câu đến hạn ôn, bị làm mờ, phải ghép mới biết là ai. */
'use strict';
(() => {
const { $, $$, esc } = P;
const S = () => P.S(), G = () => P.game, M = () => P.meta, D = () => P.deck, C = () => window.CARDS;
const shortVi = v => String(v || '').split(/[;,(]/)[0].trim();
const st = () => { const s = S(); return s.match || (s.match = { pairs: [], n: 0, best: 0 }); };
/* ---------- quẹt dùng chung (chuột + cảm ứng, có quán tính, dấu hiện dần) ---------- */
P.swipe = (el, opt) => {
  let sx = 0, sy = 0, dx = 0, dy = 0, drag = false, pid = null, hist = [];
  el.addEventListener('dragstart', e => e.preventDefault());
  el.addEventListener('pointerdown', e => { if (e.button > 0 || e.target.closest('button,a') || (opt.can && !opt.can())) return; drag = true; pid = e.pointerId; sx = e.clientX; sy = e.clientY; dx = dy = 0; hist = [[sx, sy, e.timeStamp]]; try { el.setPointerCapture(pid); } catch (er) {} el.style.transition = 'none'; });
  el.addEventListener('pointermove', e => { if (!drag || e.pointerId !== pid) return; dx = e.clientX - sx; dy = e.clientY - sy; hist.push([e.clientX, e.clientY, e.timeStamp]); if (hist.length > 6) hist.shift();
    el.style.transform = `translate(${dx}px, ${Math.min(dy, 0) + Math.max(dy, 0) * .25}px) rotate(${dx / 14}deg)`;
    const w = el.clientWidth || 300; el.dataset.lean = dx > 30 ? 'r' : dx < -30 ? 'l' : dy < -50 && opt.up ? 'u' : ''; el.style.setProperty('--p', Math.min(1, Math.max(Math.abs(dx) / (w * .3), opt.up ? -dy / 130 : 0)).toFixed(2)); });
  const end = e => { if (!drag || (e && e.pointerId !== pid)) return; drag = false; el.style.transition = ''; el.dataset.lean = ''; el.style.removeProperty('--p');
    const h0 = hist[0], h1 = hist[hist.length - 1], dt = Math.max(16, h1[2] - h0[2]), vx = (h1[0] - h0[0]) / dt, vy = (h1[1] - h0[1]) / dt, w = el.clientWidth || 300;
    let dir = null; if (dx > w * .26 || (vx > .55 && dx > 24)) dir = 'r'; else if (dx < -w * .26 || (vx < -.55 && dx < -24)) dir = 'l'; else if (opt.up && (dy < -110 || (vy < -.55 && dy < -30))) dir = 'u';
    if (dir) opt.on(dir); else el.style.transform = ''; };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('lostpointercapture', end);
};
P.flyOut = (el, dir) => { el.style.transition = 'transform .35s ease-in, opacity .35s'; el.style.transform = dir === 'r' ? 'translate(140%, -10%) rotate(24deg)' : dir === 'l' ? 'translate(-140%, -10%) rotate(-24deg)' : 'translate(0, -140%) scale(.9)'; el.style.opacity = '0'; };
const BIOS = ['Hay xuất hiện trong email công ty', 'Fan cứng của Part 5', 'Thích đi họp lúc 9 giờ', 'Hay bị nhầm với người khác', 'Từng làm bao người rớt Part 7', 'Sống ở văn phòng, thích cà phê', 'Thích được nghe hơn được đọc'];
/* ---------- dựng một vòng ghép ---------- */
const round = (forceKey) => {
  const c = C(); let key = forceKey;
  if (!key) { const t = D().weakPick(['voc', 'para', 'p2x']); key = D().next({ types: [t === 'p2x' ? 'p2x' : t], noDue: true }); }
  const [t, id] = key.split('|');
  if (t === 'voc') { const x = c.VOC.find(y => y.id === id); if (!x || !x.vi) return null;
    let pool = c.VOC.filter(o => o.id !== x.id && o.pos === x.pos && o.vi && !D().closeVi(o.vi, x.vi)); if (pool.length < 3) pool = c.VOC.filter(o => o.id !== x.id && o.vi && !D().closeVi(o.vi, x.vi));
    const ds = []; for (const o of P.shuffle(pool)) { if (!ds.some(d => d.w === o.w || D().closeVi(d.vi, o.vi))) ds.push(o); if (ds.length >= 3) break; }
    const ex = (w, s) => s ? s.replace(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig'), '___') : '';
    const cands = P.shuffle([x, ...ds]).map(o => ({ ok: o.id === x.id, big: o.w, small: `${o.ipa || ''} - ${o.pos || ''}`, bio: o.ex ? '“' + ex(o.w, o.ex) + '”' : P.pick(BIOS), say: o.w }));
    return { t: 'voc', key: `voc|${id}|t`, ask: 'Tìm từ tiếng Anh có nghĩa', target: shortVi(x.vi), cands, pair: [x.w, shortVi(x.vi)], ex: `${x.w} = ${x.vi}` }; }
  if (t === 'para') { const x = c.PARA.find(y => y.id === id); if (!x) return null; const ds = P.shuffle(c.PARA.filter(o => o.c !== x.c && o.b !== x.b)).slice(0, 3);
    const cands = P.shuffle([{ ok: 1, big: x.b }, ...ds.map(o => ({ big: o.b }))]).map(o => ({ ...o, small: '', bio: P.pick(BIOS) }));
    return { t: 'para', key: `para|${id}|t`, ask: 'Người ấy nói', target: '“' + x.a + '”', sub: 'Tìm người nói cùng nghĩa', cands, pair: [x.a, x.b], ex: `“${x.a}” = “${x.b}”` }; }
  if (t === 'p2x') { const x = c.P2.find(y => y.id === id); if (!x) return null;
    const cands = P.shuffle(x.o.map((o, j) => ({ ok: j === x.a, big: o, small: 'câu đáp', role: 'A', bio: P.pick(['Nói chuyện tự nhiên lắm', 'Nghe kỹ giọng mình nha', 'Mình có hợp với câu hỏi không?', 'Đừng nhìn mặt mà bắt hình dong']), flag: j === x.a ? '' : (D().TRAPS[D().trapOf(x.why[j])] || {}).name, why: x.why[j], say: o })));
    return { t: 'p2x', key: `p2x|${id}|`, ask: '🙋 Câu hỏi', target: x.q, sub: 'Ai đáp hợp nhất?', lines: [['Q', x.q]], cands, pair: [x.q, x.o[x.a]], ex: x.ex || '' }; }
  return null;
};
/* ================= màn chơi ================= */
P.route(/^\/ghep$/, view => {
  const m = st(); let r = null, i = 0, streak = 0, busy = false, roundN = 0, shown = 0, sup = false;
  const likers = () => D().due().filter(k => /^(voc|para|p2x)\|/.test(k) && !D().isBad(k));
  document.body.classList.add('infeed');
  view.innerHTML = `<div class="mt"><div class="mt-top"><a class="x" href="#/" aria-label="Thoát">✕</a><b class="mt-logo">💘 Ghép Đôi</b><span class="mt-fire">🔥 <b>0</b></span><a class="mt-col" href="#/ghep/cap">💑 <b>${m.pairs.length}</b></a></div>
    ${P.saga ? `<div class="sagarow">${P.saga.chip()}</div>` : ''}<button class="likers" data-lk></button>
    <div class="mt-target"></div><div class="mt-stack"></div>
    <div class="mt-btns"><button class="mb no" data-a="l" aria-label="Bỏ qua">✕</button><button class="mb sup" data-a="u" aria-label="Siêu thích">⭐</button><button class="mb yes" data-a="r" aria-label="Chọn">❤</button></div>
    <p class="mt-hint">Phải: chọn - Trái: bỏ qua - Lên: siêu thích (x3, sai mất 10🪙)</p><div class="mt-fx"></div></div>`;
  const stack = $('.mt-stack', view), tgt = $('.mt-target', view), fxEl = $('.mt-fx', view);
  const drawLikers = () => { const L = likers(), b = $('[data-lk]', view); b.hidden = !L.length; b.innerHTML = `<span class="lk-av">${L.slice(0, 5).map(() => '<i></i>').join('')}</span><b>💘 ${L.length} người đang thích bạn</b><em>Ghép ngay ▶</em>`; };
  const newRound = (key) => {
    roundN++; let rr = null;
    if (!key && roundN % 4 === 0) { const L = likers().filter(x => !r || x !== r.key); if (L.length) { key = P.pick(L); P.toast('💘 Một người đang thích bạn vừa xuất hiện!', 1400); } }
    for (let k = 0; k < 8 && !rr; k++) rr = round(k ? null : key);
    r = rr; i = 0; busy = false; sup = false; r.gold = Math.random() < 1 / 8 ? Math.floor(Math.random() * r.cands.length) : -1;
    tgt.innerHTML = `<small>${esc(r.ask)}</small><b class="${r.t === 'p2x' ? 'q' : ''}">${esc(r.target)}</b>${r.sub ? `<em>${esc(r.sub)}</em>` : ''}${r.lines ? '<button class="play sm" data-rep>🔊</button>' : ''}`;
    tgt.classList.remove('in'); void tgt.offsetWidth; tgt.classList.add('in');
    const rp = $('[data-rep]', tgt); if (rp) { rp.onclick = () => P.audio.play(r.lines); P.audio.play(r.lines); }
    drawCards(); drawLikers();
  };
  const cardHtml = (c, k) => `<div class="pcard ${r.gold === k ? 'gold' : ''}" data-k="${k}"><div class="pc-top"><span class="pc-av">${['🐱', '🦊', '🐰', '🐶', '🐼', '🐨'][(k + roundN) % 6]}</span><span class="pc-n">${k + 1}/${r.cands.length}</span>${r.gold === k ? '<span class="pc-gold">✨ Hiếm: đúng thì x2</span>' : ''}</div>
    <div class="pc-big ${c.big.length > 28 ? 'long' : ''}">${esc(c.big)}</div><div class="pc-small">${esc(c.small || '')}</div>${c.bio ? `<div class="pc-bio">${esc(c.bio)}</div>` : ''}${c.say ? '<button class="pc-say" data-say>🔊</button>' : ''}
    <i class="stamp s-like">MATCH ❤</i><i class="stamp s-nope">BỎ QUA</i><i class="stamp s-super">SIÊU THÍCH ⭐</i></div>`;
  const drawCards = () => {
    stack.innerHTML = r.cands.map((c, k) => k < i ? '' : cardHtml(c, k)).reverse().join('');
    const cards = $$('.pcard', stack); cards.forEach((el, n) => { const k = +el.dataset.k; el.classList.toggle('top', k === i); el.classList.toggle('peek', k === i + 1); el.style.zIndex = 100 - k; });
    const top = $('.pcard.top', stack); if (!top) return; shown = Date.now();
    const sb = $('[data-say]', top); if (sb) sb.onclick = () => P.audio.say(r.cands[i].say, r.cands[i].role || 'W');
    P.swipe(top, { up: true, can: () => !busy, on: dir => act(dir) });
  };
  const act = dir => {
    if (busy || !r) return; const c = r.cands[i], top = $('.pcard.top', stack); if (!top) return;
    if (dir === 'u') { if (S().coins < 10) { P.toast('Cần 10🪙 để siêu thích'); top.style.transform = ''; return; } sup = true; }
    busy = true; P.flyOut(top, dir); P.sfx('whoosh'); P.buzz(12);
    const pick = dir !== 'l', ms = Date.now() - shown;
    setTimeout(() => {
      if (pick && c.ok) return win(ms);
      if (pick && !c.ok) return lose('wrong', c);
      if (!pick && c.ok) return lose('missed', c);
      i++; busy = false; if (i >= r.cands.length) return lose('missed', r.cands.find(x => x.ok)); popTxt('Né ✓', 'ok'); drawCards();
    }, 330);
  };
  const popTxt = (t, cls) => { const b = document.createElement('b'); b.className = 'mt-pop ' + cls; b.textContent = t; fxEl.appendChild(b); setTimeout(() => b.remove(), 900); };
  const win = ms => {
    streak++; m.n++; m.best = Math.max(m.best, streak); $('.mt-fire b', view).textContent = streak;
    const base = G().star(r.t === 'p2x' ? 'p2x' : r.t === 'para' ? 'para' : 'voc', true, Math.max(ms, 1300), r);
    const pts = base * (sup ? 3 : 1) * (r.gold === i ? 2 : 1) * (streak >= 5 ? 2 : 1);
    D().grade(r.key, 'ok'); G().log(r.t, true, ms); G().addXp(pts); M().combo(streak); M().ev('match');
    if (!m.pairs.includes(r.key)) { m.pairs.unshift(r.key); if (m.pairs.length > 800) m.pairs.pop(); } P.save(); $('.mt-col b', view).textContent = m.pairs.length;
    P.sfx(sup || r.gold === i ? 'gold' : 'level'); P.buzz([20, 30, 50]);
    const ov = document.createElement('div'); ov.className = 'matchov' + (sup ? ' super' : '');
    ov.innerHTML = `<div class="mo-t">${sup ? 'SUPER MATCH!' : "It's a Match!"}</div><div class="mo-row"><span class="mo-a">${esc(r.pair[0])}</span><span class="mo-h">💞</span><span class="mo-b">${esc(r.pair[1])}</span></div><div class="mo-s">+${pts}⭐${streak >= 3 ? ` - 🔥 ${streak} cặp liên tiếp` : ''}${r.gold ? ' - ✨ hiếm x2' : ''}</div><div class="mo-hearts">${Array.from({ length: 14 }, (_, k) => `<i style="left:${Math.random() * 100}%;animation-delay:${Math.random() * .6}s">${P.pick(['💖', '💘', '💞', '✨'])}</i>`).join('')}</div>`;
    document.body.appendChild(ov); const close = () => { if (!ov.parentNode) return; ov.remove(); newRound(); }; ov.onclick = close; setTimeout(close, 1500);
  };
  const lose = (why, c) => {
    if (sup) M().coin(-10); const had = streak; streak = 0; $('.mt-fire b', view).textContent = 0; D().grade(r.key, 'bad'); G().log(r.t, false, 3000); P.sfx('bad'); P.buzz(60); P.save();
    const right = r.cands.find(x => x.ok);
    const sh = P.sheet(`<div class="lose">${why === 'wrong' ? `<div class="lo-ic">💔</div><h2>Toang! Chọn nhầm người</h2>${c.flag ? `<div class="redflag">🚩 Red flag: <b>${esc(c.flag)}</b>${c.why ? `<br><small>${esc(c.why)}</small>` : ''}</div>` : ''}` : `<div class="lo-ic">😭</div><h2>Bạn vừa bỏ lỡ người định mệnh</h2>`}
      <div class="lo-right"><small>Người định mệnh là</small><b>${esc(right.big)}</b></div><p class="small muted">${esc(r.ex)}</p>${had >= 3 ? `<p class="small">💔 Mất chuỗi ${had} cặp</p>` : ''}${sup ? '<p class="small">⭐ Siêu thích hụt: −10🪙</p>' : ''}
      <p class="small muted">Người này sẽ quay lại tìm bạn sớm thôi 💘</p><button class="btn pri wide big" data-close>Quẹt tiếp ▶</button></div>`, { cls: 'center', onClose: () => setTimeout(() => newRound(), 150) });
  };
  $$('[data-a]', view).forEach(b => b.onclick = () => act(b.dataset.a));
  $('[data-lk]', view).onclick = () => { const L = likers(); if (!L.length) return; P.sfx('pop'); newRound(P.pick(L)); };
  const key = e => { if (document.querySelector('.sheet-bg:not(.closing)')) return; if (e.key === 'ArrowRight') act('r'); if (e.key === 'ArrowLeft') act('l'); if (e.key === 'ArrowUp') { e.preventDefault(); act('u'); } };
  document.addEventListener('keydown', key);
  P.leave = () => { document.removeEventListener('keydown', key); document.body.classList.remove('infeed'); P.audio.stop(); };
  newRound();
  if (!S().matchIntro) { S().matchIntro = 1; P.save(); P.sheet(`<div class="chest open"><div class="chest-ic">💘</div><h2>Ghép Đôi</h2><div class="howto"><div>Trên cùng là <b>người ấy</b>: một nghĩa, một câu nói, một câu hỏi.</div><div>👉 Quẹt <b>phải</b> nếu hợp, 👈 <b>trái</b> để bỏ qua.</div><div>⭐ Quẹt <b>lên</b> = siêu thích: đúng x3 ⭐</div><div>💘 "Người đang thích bạn" là câu bạn sắp quên. Ghép lại để nhớ lâu!</div></div><button class="btn pri wide" data-close>Bắt đầu ▶</button></div>`, { cls: 'center' }); }
});
/* bộ sưu tập cặp đôi */
P.route(/^\/ghep\/cap$/, view => {
  const m = st(), c = C();
  const row = k => { const [t, id] = k.split('|');
    if (t === 'voc') { const x = c.VOC.find(y => y.id === id); return x ? [x.w, shortVi(x.vi)] : null; }
    if (t === 'para') { const x = c.PARA.find(y => y.id === id); return x ? [x.a, x.b] : null; }
    if (t === 'p2x') { const x = c.P2.find(y => y.id === id); return x ? [x.q, x.o[x.a]] : null; } return null; };
  view.innerHTML = `<div class="page">${M().topbar()}<a class="back" href="#/ghep">← Ghép tiếp</a><h1>💑 Cặp đôi hoàn hảo</h1><p class="small muted">${m.pairs.length} cặp đã ghép - chuỗi dài nhất ${m.best}</p>
    <div class="pairs">${m.pairs.slice(0, 300).map(row).filter(Boolean).map(([a, b]) => `<div class="pair"><span>${esc(a)}</span><i>💞</i><span>${esc(b)}</span></div>`).join('') || '<p class="muted">Chưa có cặp nào. Đi quẹt thôi!</p>'}</div></div>`;
});
})();
