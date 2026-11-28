/* TOOEZ Play - màn lướt thẻ. Quẹt phải = có / hợp, quẹt trái = không, quẹt lên = chưa chắc, giữ ngón tay = xem gợi ý.
   Cơ chế "what's next": thẻ sau ló mép kèm nhãn, tự sang thẻ, combo, câu vàng ngẫu nhiên, rương sau 7-12 câu đúng,
   thanh "còn N thẻ nữa". Chống quẹt bừa: chưa nghe hết / quá nhanh thì không tính. */
'use strict';
(() => {
const { $, $$, esc } = P;
const D = () => P.deck, G = () => P.game;
const F = (P.feed = {});
const typeTag = t => { const T = D().TYPES[t] || {}; return `<span class="tag">${T.icon || ''} ${esc(T.name || t)} <i>${esc(T.tip || '')}</i></span>`; };

// nội dung mặt trước của thẻ
const face = c => {
  const reveal = (inner, open) => `<div class="reveal ${open ? 'open' : ''}"><button class="rv-btn" data-rv>👀 Hiện chữ</button><div class="rv-txt">${inner}</div></div>`;
  const play = `<button class="play" data-play aria-label="Nghe lại">🔊</button>`;
  switch (c.t) {
    case 'p2': return `${typeTag('p2')}${play}<div class="ask">${esc(c.ask)}</div>${reveal(`<p class="en">🙋 ${esc(c.q)}</p><p class="en">💬 ${esc(c.ans)}</p>`)}`;
    case 'p1': return `${typeTag('p1')}<div class="pic"><img src="${c.img}" alt="Tranh Part 1" loading="eager"></div>${play}<div class="ask">${esc(c.ask)}</div>${reveal(`<p class="en">${esc(c.ans)}</p>`)}`;
    case 'snd': return `${typeTag('snd')}${play}<div class="big">${esc(c.word)}</div><div class="ask">${esc(c.ask)}</div>`;
    case 'para': return `${typeTag('para')}<div class="pair"><div>${esc(c.a)}</div><span>≟</span><div>${esc(c.b)}</div></div><div class="ask">${esc(c.ask)}</div>`;
    case 'voc': return `${typeTag('voc')}<div class="big">${esc(c.w)} <button class="play sm" data-play aria-label="Nghe">🔊</button></div><div class="ipa">${esc(c.ipa || '')} ${esc(c.pos || '')}</div><div class="mean">${esc(c.vi)}</div><div class="ask">${esc(c.ask)}</div>`;
    case 'p5': return `${typeTag('p5')}<div class="sent">${c.sent}</div><div class="ask">${esc(c.ask)}</div>`;
    case 'sc': return `${typeTag('sc')}${play}<div class="small muted">${c.part === 4 ? 'Bài nói' : 'Hội thoại'}${c.title ? ' · ' + esc(c.title) : ''}</div><div class="q4">${esc(c.q)}</div><div class="opts">${c.opts.map((o, j) => `<button data-o="${j}"><b>${'ABCD'[j]}</b> ${esc(o)}</button>`).join('')}</div>${reveal(c.lines.map(([s, t]) => `<p class="en"><b>${s === 'W' || s === 'S' ? '👩' : '👨'}</b> ${esc(t)}</p>`).join(''))}`;
    case 'p5x': return `${typeTag('p5x')}<div class="q4">${esc(c.q)}</div><div class="opts">${c.opts.map((o, j) => `<button data-o="${j}"><b>${'ABCD'[j]}</b> ${esc(o)}</button>`).join('')}</div>`;
    case 'p2x': return `${typeTag('p2x')}${play}<div class="q4">Mark your answer.</div><div class="opts row3">${c.opts.map((o, j) => `<button data-o="${j}"><b>${o}</b></button>`).join('')}</div>${reveal(`<p class="en">🙋 ${esc(c.qtext)}</p>` + c.reveal.map(x => `<p class="en">${esc(x)}</p>`).join(''))}`;
  }
  return '';
};
const back = (c, ok, choice) => {
  const truthTxt = c.bin ? (c.truth ? 'ĐÚNG / HỢP' : 'SAI / KHÔNG HỢP') : `${'ABCD'[c.a]}. ${esc(c.opts[c.a])}`;
  const extra = c.t === 'p2' ? `<p class="en">🙋 ${esc(c.q)}<br>💬 ${esc(c.ans)}</p>${c.qv ? `<p class="vi">${esc(c.qv)}${c.ansv ? ' / ' + esc(c.ansv) : ''}</p>` : ''}${!c.truth ? `<p class="small">Câu đáp hợp: <b>${esc(c.right)}</b></p>` : ''}`
    : c.t === 'p1' ? `<p class="en">${esc(c.ans)}</p>${!c.truth ? `<p class="small">Câu tả đúng: <b>${esc(c.right)}</b></p>` : ''}`
    : c.t === 'voc' ? `<p class="en"><b>${esc(c.w)}</b> = ${esc(c.right)}</p>${c.ex ? `<p class="en small">${esc(c.ex)}</p>` : ''}`
    : c.t === 'p5' ? `<p class="en">${c.sent}</p>${c.qv ? `<p class="vi">${esc(c.qv)}</p>` : ''}`
    : c.t === 'para' ? `<p class="en">${esc(c.a)} ≟ ${esc(c.b)}</p>`
    : c.t === 'snd' ? `<p class="en">Từ trên thẻ: <b>${esc(c.word)}</b> · Từ được đọc: <b>${esc(c.right)}</b> <button class="play sm" data-replay>🔊</button></p>`
    : (c.t === 'sc' || c.t === 'p2x') ? `<details><summary>Lời thoại</summary>${(c.reveal ? [`🙋 ${c.qtext}`, ...c.reveal] : c.lines.map(([s, t]) => `${s === 'W' || s === 'S' ? '👩' : '👨'} ${t}`)).map(x => `<p class="en">${esc(x)}</p>`).join('')}</details>` : '';
  const trap = c.trap && !ok ? `<div class="trapbox">${D().TRAPS[c.trap].icon} <b>${esc(D().TRAPS[c.trap].name)}</b>: ${esc(D().TRAPS[c.trap].tip)}</div>` : '';
  return `<div class="verdict ${ok ? 'ok' : 'bad'}">${ok ? '✓ Chuẩn!' : choice === 'unsure' ? '🤔 Đáp án là' : '✗ Chưa đúng'}</div><div class="truth">${truthTxt}</div>${trap}<p class="why">${esc(c.why || '')}</p>${extra}<button class="btn pri wide" data-next>Hiểu rồi, tiếp →</button>`;
};

F.run = (view, opt) => {
  const S = P.S(), state = { n: 0, ok: 0, combo: 0, best: 0, list: [], gold: 0, requeue: [], used: new Set() };
  const mode = opt.mode || 'main', scoring = mode !== 'duel';
  const pull = () => {
    // thẻ sai quay lại sau 3-5 thẻ
    const rq = state.requeue.find(r => r.at <= state.n); if (rq) { state.requeue = state.requeue.filter(r => r !== rq); return rq.key; }
    const k = opt.source(state); if (k) state.used.add(k); return k;
  };
  let curKey = pull(), nextKey = curKey ? pull() : null, card = null, shownAt = 0, playing = false, hinted = false, locked = false, timer = null, sessT = Date.now();
  view.innerHTML = `<div class="feed ${mode}">
    <div class="fbar"><button class="x" data-quit aria-label="Thoát">✕</button><div class="fprog"><i></i></div><div class="combo" hidden></div></div>
    <div class="nearmiss" hidden></div>
    <div class="stack"><div class="card peek"></div><div class="card cur"></div></div>
    <div class="ctrl"><button class="no" data-ans="no">✗ <span>Không</span></button><button class="mid" data-ans="unsure">? <span>Chưa chắc</span></button><button class="yes" data-ans="yes">✓ <span>Có</span></button></div>
    <div class="hintline small">Quẹt phải: có · trái: không · lên: chưa chắc · giữ lâu: gợi ý</div>
    <div class="fx"></div></div>`;
  const cur = $('.card.cur', view), peek = $('.card.peek', view), ctrl = $('.ctrl', view), fx = $('.fx', view);
  const prog = () => {
    const pr = $('.fprog i', view), nm = $('.nearmiss', view);
    if (opt.limit) { pr.style.width = Math.min(100, state.n / opt.limit * 100) + '%'; }
    else { const L = G().level(); pr.style.width = (L.have / L.need * 100) + '%'; }
    let msg = '';
    if (opt.limit) { const left = opt.limit - state.n; if (left > 0 && left <= 3) msg = opt.nearMsg ? opt.nearMsg(left) : `Còn ${left} thẻ nữa!`; }
    else { const L = G().level(), cards = Math.ceil(L.left / 10); if (cards <= 3) msg = `⭐ Còn ${cards} câu đúng nữa là lên cấp ${L.lv + 1}`; else if (scoring && S.sinceChest >= S.chestEvery - 2) msg = `🎁 Còn ${S.chestEvery - S.sinceChest} câu đúng nữa là mở rương`; }
    nm.hidden = !msg; nm.innerHTML = msg;
    const cb = $('.combo', view); cb.hidden = state.combo < 3; cb.innerHTML = `🔥 ${state.combo}${state.combo >= 5 ? ' <b>x2</b>' : ''}`;
  };
  const peekHtml = k => {
    if (!k) return '<div class="peek-l">🏁 Hết lượt</div>';
    const t = k.split('|')[0], r = P.S().cards[k], T = D().TYPES[t] || {};
    const hot = r && r.n && r.b === 0 ? '🔥 Bẫy bạn từng dính' : (t === 'sc' ? '🎬 Cảnh hội thoại' : t === 'p2x' || t === 'p5x' ? '📝 Câu đúng format đề' : `${T.icon} ${T.name}`);
    return `<div class="peek-l">${hot}</div>`;
  };
  const showCard = () => {
    clearInterval(timer); locked = false; hinted = false;
    if (!curKey || (opt.limit && state.n >= opt.limit)) return finish();
    card = D().make(curKey);
    if (!card) { curKey = nextKey; nextKey = pull(); return showCard(); }
    cur.className = 'card cur in ' + (card.bin ? 'bin' : 'multi'); cur.style.transform = ''; cur.innerHTML = `<div class="front">${face(card)}</div>${card.bin ? '<i class="stamp s-yes">ĐÚNG ✓</i><i class="stamp s-no">SAI ✗</i><i class="stamp s-uns">CHƯA CHẮC 🤔</i>' : ''}`;
    peek.innerHTML = peekHtml(nextKey);
    ctrl.hidden = !card.bin; $('.hintline', view).hidden = !card.bin;
    shownAt = Date.now(); prog();
    if (card.lines && card.lines.length) speak();
    if (nextKey) { const nc = D().make(nextKey); if (nc && nc.lines) P.audio.prefetch(nc.lines); if (nc && nc.img) { const im = new Image(); im.src = nc.img; } }
    if (opt.timed && !card.bin) startTimer(card.t === 'sc' ? 45 + card.lines.length * 6 : card.t === 'p2x' ? 30 : 25);
    $$('[data-o]', cur).forEach(b => b.onclick = () => answerMulti(+b.dataset.o));
    $$('[data-play]', cur).forEach(b => b.onclick = e => { e.stopPropagation(); speak(); });
    $$('[data-rv]', cur).forEach(b => b.onclick = e => { e.stopPropagation(); b.parentNode.classList.add('open'); hinted = true; });
  };
  const speak = async () => {
    playing = true; cur.classList.add('playing');
    const ok = await P.audio.play(card.lines); playing = false; cur.classList.remove('playing');
    if (!ok && P.audio.blocked) { const r = $('.reveal', cur); if (r) r.classList.add('open'); P.toast('🔊 Chạm vào thẻ để bật âm thanh'); }
  };
  const startTimer = sec => {
    const bar = document.createElement('div'); bar.className = 'tbar'; bar.innerHTML = '<i></i>'; cur.prepend(bar);
    const t0 = Date.now(); timer = setInterval(() => { const left = 1 - (Date.now() - t0) / (sec * 1000); bar.firstChild.style.width = Math.max(0, left * 100) + '%'; if (left <= 0) { clearInterval(timer); answerMulti(-1); } }, 200);
  };
  // ---- trả lời
  const tooFast = () => {
    const ms = Date.now() - shownAt;
    if (ms < 350) return 'Từ từ nè';
    return '';
  };
  const answerBin = choice => {
    if (locked || !card || !card.bin) return; const why = tooFast();
    if (why) { cur.classList.remove('shake'); void cur.offsetWidth; cur.classList.add('shake'); P.toast(why, 1200); return; }
    locked = true; P.audio.stop();
    const ok = choice === 'unsure' ? false : (choice === 'yes') === card.truth;
    settle(ok, choice, choice === 'yes' ? 1 : choice === 'no' ? -1 : 0);
  };
  const answerMulti = j => {
    if (locked || !card || card.bin) return; locked = true; clearInterval(timer); P.audio.stop();
    const ok = j === card.a; $$('[data-o]', cur).forEach(b => { const k = +b.dataset.o; b.disabled = true; if (k === card.a) b.classList.add('right'); if (k === j && !ok) b.classList.add('wrong'); });
    setTimeout(() => settle(ok, j < 0 ? 'timeout' : 'pick', 0), 350);
  };
  const settle = (ok, choice, dir) => {
    const ms = Date.now() - shownAt, t = card.t;
    state.n++; if (ok) state.ok++; state.list.push({ key: card.key, t, ok, ms, hinted });
    if (scoring) {
      D().grade(card.key, ok ? (hinted ? 'unsure' : 'ok') : choice === 'unsure' ? 'unsure' : 'bad');
      G().log(t, ok, ms);
      if (card.trap && card.bin) G().trap(card.trap, ok);
    }
    if (ok) {
      state.combo++; state.best = Math.max(state.best, state.combo); if (scoring) P.meta.combo(state.combo);
      const gold = scoring && opt.golden !== false && Math.random() < 1 / 12; if (gold) state.gold++;
      let pts = G().star(card.t, true, ms, card) * (state.combo >= 5 ? 2 : 1) * (gold ? 3 : 1); if (hinted) pts = Math.min(pts, 1);
      let up = 0; if (scoring) { up = G().addXp(pts); P.S().sinceChest++; }
      P.sfx(gold ? 'gold' : state.combo === 5 || state.combo === 10 ? 'combo' : 'ok'); P.buzz(gold ? [20, 40, 20] : 15);
      float(`+${pts}${gold ? ' ✨ CÂU VÀNG x3' : ''}${card.trap && card.bin ? `<br><small>${D().TRAPS[card.trap].icon} Bắt được ${D().TRAPS[card.trap].name.toLowerCase()}!</small>` : ''}`, gold ? 'gold' : 'ok');
      if (gold) cur.classList.add('gold');
      cur.classList.add('fly'); cur.style.transform = `translate(${dir >= 0 ? 130 : -130}%, -10%) rotate(${dir >= 0 ? 18 : -18}deg)`;
      setTimeout(() => after(up), gold ? 900 : 520);
    } else {
      state.combo = 0; P.sfx('bad'); P.buzz(60);
      if (opt.requeue !== false && scoring) state.requeue.push({ key: card.key, at: state.n + P.rnd(3, 5) });
      if (opt.instant) { setTimeout(() => after(0), 500); return; }
      cur.classList.add('flip'); cur.innerHTML = `<div class="backf">${back(card, false, choice)}</div>`; ctrl.hidden = true; $('.hintline', view).hidden = true;
      $('[data-next]', cur).onclick = () => after(0);
      const rp = $('[data-replay]', cur); if (rp) rp.onclick = () => P.audio.play(card.lines);
    }
    prog();
  };
  const float = (html, cls) => { const f = document.createElement('div'); f.className = 'float ' + cls; f.innerHTML = html; fx.appendChild(f); setTimeout(() => f.remove(), 1200); };
  const after = up => {
    const go = () => { curKey = nextKey; nextKey = pull(); showCard(); };
    if (up) return levelUp(up, () => chestThen(go));
    chestThen(go);
  };
  const chestThen = go => {
    if (!scoring || opt.chests === false || !G().chestDue()) return go();
    const sh = P.sheet(`<div class="chest"><div class="chest-ic">🎁</div><h2>Rương bí ẩn!</h2><p class="muted">Chạm để mở</p></div>`, { sticky: true, cls: 'center' });
    P.sfx('chest');
    sh.el.onclick = () => {
      const r = G().openChest(); P.sfx('level'); P.buzz([30, 30, 60]);
      const body = r.kind === 'item' ? `<div class="chest-cat">${G().cat(110)}</div><h2>${esc(r.item.name)}!</h2><p class="muted">Đã mặc cho Tooez. Đổi đồ ở Bộ sưu tập.</p>`
        : r.kind === 'shield' ? `<div class="chest-ic">🛡️</div><h2>Khiên giữ chuỗi</h2><p class="muted">Lỡ một ngày, chuỗi vẫn còn. Bạn có ${P.S().streak.shields} khiên.</p>`
        : r.kind === 'tip' ? `<div class="chest-ic">💡</div><h2>Mẹo thi</h2><p>${esc(r.tip)}</p>`
        : `<div class="chest-ic">⭐</div><h2>+${r.n} điểm</h2>`;
      sh.el.innerHTML = `<div class="chest open">${body}<button class="btn pri wide" data-ok>Tiếp tục →</button></div>`;
      sh.el.onclick = null; $('[data-ok]', sh.el).onclick = () => { sh.close(); go(); };
    };
  };
  const levelUp = (lv, go) => { P.sfx('level'); const sh = P.sheet(`<div class="chest open">${P.art('love', 150)}<h2>Lên cấp ${lv}!</h2><p class="muted">+${40 + lv * 10} 🪙${lv % 5 === 0 ? ' · 🎁 quà cho Tooez' : ''}. Tooez tự hào về bạn.</p><button class="btn pri wide" data-ok>Tiếp →</button></div>`, { sticky: true, cls: 'center' }); $('[data-ok]', sh.el).onclick = () => { sh.close(); go(); }; };
  const finish = () => { cleanup(); opt.onDone && opt.onDone(state); };
  // ---- 20 phút thì mèo nhắc nghỉ (một lần mỗi ngày)
  const sessCheck = () => {
    if (mode !== 'main') return; const s = P.S(), d = P.day(); if (s.sess.day !== d) { s.sess.day = d; s.sess.ms = 0; s.sess.warned = 0; }
    s.sess.ms += Date.now() - sessT; sessT = Date.now();
    if (s.sess.ms > 20 * 60000 && !s.sess.warned) { s.sess.warned = 1; P.save();
      const sh = P.sheet(`<div class="chest open"><div class="chest-cat">${G().cat(110, P.S().equip, 'sleep')}</div><h2>Tooez ngáp rồi...</h2><p>Bạn đã học 20 phút. Học dồn không vào đầu bằng học đều mỗi ngày. Nghỉ thôi, mai quay lại có <b>rương thưởng</b> cho người nghỉ đúng giờ.</p><button class="btn pri wide" data-rest>Nghỉ thôi 😴</button><button class="btn wide" data-more>Thêm 5 phút</button></div>`, { sticky: true, cls: 'center' });
      $('[data-rest]', sh.el).onclick = () => { P.S().sess.rested = d; P.save(); sh.close(); finish(); };
      $('[data-more]', sh.el).onclick = () => sh.close(); }
  };
  // ---- quẹt (chuột + cảm ứng): đi theo tay, có quán tính, có dấu ĐÚNG/SAI hiện dần. Mặt sau: quẹt bất kỳ hướng nào để sang thẻ mới
  let sx = 0, sy = 0, dx = 0, dy = 0, drag = false, pressT = 0, pid = null, hist = [];
  cur.addEventListener('dragstart', e => e.preventDefault());
  cur.addEventListener('pointerdown', e => {
    if (!card || e.button > 0 || e.target.closest('button,details,summary,a,input')) return;
    const backSide = locked && $('[data-next]', cur);
    if (!backSide && (!card.bin || locked)) return;
    drag = backSide ? 'next' : 'ans'; pid = e.pointerId; sx = e.clientX; sy = e.clientY; dx = dy = 0; hist = [[e.clientX, e.clientY, e.timeStamp]];
    try { cur.setPointerCapture(e.pointerId); } catch (er) {}
    cur.classList.remove('in'); cur.style.transition = 'none';
    if (drag === 'ans') pressT = setTimeout(() => { if (drag && Math.abs(dx) < 8 && Math.abs(dy) < 8) { drag = false; cur.style.transform = ''; const r = $('.reveal', cur); if (r) r.classList.add('open'); hinted = true; hint(); } }, 550);
  });
  cur.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== pid) return; dx = e.clientX - sx; dy = e.clientY - sy; hist.push([e.clientX, e.clientY, e.timeStamp]); if (hist.length > 6) hist.shift();
    if (Math.abs(dx) > 8 || Math.abs(dy) > 8) clearTimeout(pressT);
    cur.style.transform = `translate(${dx}px, ${Math.min(dy, 0) * (drag === 'ans' ? 1 : .4) + Math.max(dy, 0) * .25}px) rotate(${dx / 16}deg)`;
    if (drag === 'ans') { const w = cur.clientWidth || 300, p = Math.min(1, Math.abs(dx) / (w * .28)), up = Math.min(1, -dy / 120);
      cur.dataset.lean = dx > 30 ? 'yes' : dx < -30 ? 'no' : dy < -40 ? 'unsure' : ''; cur.style.setProperty('--p', Math.max(p, up).toFixed(2)); }
  });
  const end = e => {
    clearTimeout(pressT); if (!drag || (e && e.pointerId !== pid)) return; const mode = drag; drag = false; pid = null;
    const lean = cur.dataset.lean; cur.dataset.lean = ''; cur.style.removeProperty('--p'); cur.style.transition = '';
    const h0 = hist[0], h1 = hist[hist.length - 1], dt = Math.max(16, (h1 && h0 ? h1[2] - h0[2] : 999)), vx = h1 && h0 ? (h1[0] - h0[0]) / dt : 0, vy = h1 && h0 ? (h1[1] - h0[1]) / dt : 0;
    const w = cur.clientWidth || 300, far = w * .26, flick = .55;
    if (mode === 'next') { if (Math.abs(dx) > 50 || Math.abs(dy) > 50 || Math.abs(vx) > flick) { const n = $('[data-next]', cur); cur.style.transform = `translate(${dx >= 0 ? 130 : -130}%, -6%) rotate(${dx >= 0 ? 16 : -16}deg)`; cur.classList.add('fly'); setTimeout(() => n && n.click(), 260); return; } cur.style.transform = ''; return; }
    let choice = null;
    if (dx > far || (vx > flick && dx > 24)) choice = 'yes'; else if (dx < -far || (vx < -flick && dx < -24)) choice = 'no'; else if (dy < -100 || (vy < -flick && dy < -30)) choice = 'unsure';
    if (choice) answerBin(choice);
    if (!locked) cur.style.transform = '';
    return lean;
  };
  cur.addEventListener('pointerup', end); cur.addEventListener('pointercancel', end); cur.addEventListener('lostpointercapture', end);
  const hint = () => { const vi = card.qv || card.ansv || ''; if (vi) P.toast(`💡 ${esc(vi)}`, 2600); };
  $$('[data-ans]', view).forEach(b => b.onclick = () => answerBin(b.dataset.ans));
  $('[data-quit]', view).onclick = () => { if (opt.limit && state.n < opt.limit) { const sh = P.sheet(`<div class="chest open">${P.art('peek', 110)}<h2>Còn ${opt.limit - state.n} thẻ nữa thôi</h2><p class="muted">Thoát giữa chừng thì phần đã làm vẫn được tính.</p><button class="btn pri wide big" data-close>Làm nốt ▶</button><button class="btn wide" data-q>Thoát</button></div>`, { cls: 'center' }); $('[data-q]', sh.el).onclick = () => { sh.close(); finish(); }; return; } P.meta.exitGuard(finish); };
  const key = e => {
    if (e.target.closest('input,textarea')) return;
    if (card && card.bin) { if (e.key === 'ArrowRight') answerBin('yes'); else if (e.key === 'ArrowLeft') answerBin('no'); else if (e.key === 'ArrowUp') answerBin('unsure'); }
    if (card && !card.bin && /^[1-4a-dA-D]$/.test(e.key)) { const j = isNaN(+e.key) ? 'abcd'.indexOf(e.key.toLowerCase()) : +e.key - 1; if (j < card.opts.length) answerMulti(j); }
    if (e.key === ' ' && card && card.lines) { e.preventDefault(); speak(); }
    if (e.key === 'Enter') { const n = $('[data-next]', cur); if (n) n.click(); }
  };
  document.addEventListener('keydown', key);
  const sint = setInterval(sessCheck, 15000);
  document.body.classList.add('infeed');
  const cleanup = () => { document.body.classList.remove('infeed'); document.removeEventListener('keydown', key); clearInterval(sint); clearInterval(timer); P.audio.stop(); };
  P.leave = cleanup;
  showCard();
  return state;
};
})();
