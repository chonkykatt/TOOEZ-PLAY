/* TOOEZ Play - Khu game: 6 trò ngắn 1-2 phút, trò nào cũng là ôn bài thật (từ vựng, nghe nhầm, paraphrase, Part 5).
   Kỷ lục cá nhân, "chỉ còn X điểm nữa là phá kỷ lục", xu theo điểm, xem lại câu sai sau mỗi ván. */
'use strict';
(() => {
const { $, $$, esc } = P;
const G = () => P.game, M = () => P.meta, C = () => window.CARDS;
const shortVi = v => String(v || '').split(/[;,(]/)[0].trim();
let VOCP = null;
const vocPool = () => VOCP || (VOCP = C().VOC.filter(x => /^[a-zA-Z][a-zA-Z' -]{1,18}$/.test(x.w) && shortVi(x.vi).length > 1 && shortVi(x.vi).length <= 26));
const distract = (x, n, key = o => shortVi(o.vi)) => { const right = key(x); let pool = vocPool().filter(o => o.id !== x.id && o.pos === x.pos && key(o) !== right && !P.deck.closeVi(o.vi, x.vi) && (o.g === x.g || o.p === x.p)); if (pool.length < n) pool = vocPool().filter(o => key(o) !== right && !P.deck.closeVi(o.vi, x.vi));
  const out = []; for (const o of P.shuffle(pool)) { if (!out.some(z => key(z) === key(o))) out.push(o); if (out.length >= n) break; } return out; };
const GAMES = [
  { id: 'roi', ic: '🌧️', name: 'Mưa từ', d: 'Từ tiếng Anh rơi xuống. Chạm đúng từ có nghĩa ở dưới trước khi chạm đất.', unit: 'điểm', rate: 0.1 },
  { id: 'blitz', ic: '⚡', name: '60 giây', d: 'Đúng hay sai? Bấm thật nhanh. Đúng liền 5 câu là nhân điểm.', unit: 'điểm', rate: 2 },
  { id: 'lat', ic: '🃏', name: 'Lật thẻ', d: 'Lật 2 thẻ, ghép từ với nghĩa. Dọn bàn để được thêm giờ.', unit: 'điểm', rate: 1 / 15 },
  { id: 'tai', ic: '🎯', name: 'Bắn tai', d: 'Nghe một từ, bắn đúng bong bóng. Mấy từ nghe giống nhau lắm đó.', unit: 'điểm', rate: 1 / 8 },
  { id: 'thap', ic: '🗼', name: 'Tháp sinh tồn', d: 'Mỗi câu đúng lên 1 tầng. 3 mạng. Tầng 10, 20, 30 là tầng boss.', unit: 'tầng', rate: 4 },
  { id: 'tu', ic: '🔤', name: 'Đoán từ', d: 'Mỗi ngày 1 từ TOEIC 5 chữ cái, 6 lần đoán. Ô xanh: đúng chỗ, vàng: có nhưng sai chỗ.', unit: 'ngày', rate: 0 },
];
const rec = id => { const s = P.S(); return s.games[id] || (s.games[id] = { best: 0, plays: 0 }); };
const shell = (view, g, extra = '') => {
  view.innerHTML = `<div class="arc g-${g.id}"><div class="arc-top"><a class="x" href="#/game" aria-label="Thoát">✕</a><b>${g.ic} ${esc(g.name)}</b><div class="arc-stat">${extra}</div></div><div class="arc-body"></div></div>`;
  document.body.classList.add('infeed'); return $('.arc-body', view);
};
const leaveWith = fn => { P.leave = () => { fn && fn(); if (RUN) RUN.stop(); document.body.classList.remove('infeed'); P.audio.stop(); }; };
/* bóng ma kỷ lục: ván kỷ lục được ghi lại từng giây, ván sau chạy song song để biết mình đang hơn hay thua */
let RUN = null;
const ghostStart = (view, g, getScore) => {
  const gh = rec(g.id).ghost || null, el = document.createElement('div'); el.className = 'ghostbar'; const arc = $('.arc', view); arc.insertBefore(el, $('.arc-body', view));
  const run = RUN = { id: g.id, tl: [], t0: Date.now(), stop: () => clearInterval(h) };
  const tick = () => { const sec = Math.floor((Date.now() - run.t0) / 1000), sc = getScore(); run.tl[sec] = sc;
    if (!gh) { el.innerHTML = '👻 Chưa có kỷ lục. Ván này sẽ thành <b>bóng ma</b> để ván sau đua.'; return; }
    const gs = gh[Math.min(sec, gh.length - 1)] || 0, d = sc - gs; el.className = 'ghostbar ' + (d > 0 ? 'ahead' : d < 0 ? 'behind' : '');
    el.innerHTML = `<span>👻 Kỷ lục lúc này: <b>${P.fmt(gs)}</b></span><span>${d > 0 ? `🔥 Bạn dẫn +${P.fmt(d)}` : d < 0 ? `Thua ${P.fmt(-d)}` : 'Ngang nhau'}</span><i style="--p:${Math.max(0, Math.min(100, 50 + d / Math.max(10, Math.abs(gs) + 10) * 50))}%"></i>`; };
  const h = setInterval(tick, 500); tick(); return run;
};
/* ---------- kết thúc ván ---------- */
const over = (view, g, score, miss = [], note = '') => {
  const r = rec(g.id), s = P.S(), oldBest = r.best, isBest = score > oldBest && score > 0;
  if (RUN && RUN.id === g.id) { RUN.stop(); if (isBest) r.ghost = Array.from(RUN.tl, v => v || 0).map((v, i, arr) => v || (i ? arr[i - 1] : 0)).slice(0, 400); RUN = null; }
  r.plays++; r.last = score; if (isBest) r.best = score; s.cnt.games++;
  const earn = Math.max(1, Math.round(score * g.rate)); M().coin(earn); G().addXp(Math.min(60, 5 + Math.round(earn / 2))); M().ev('game'); M().ev('g:' + g.id, score);
  const gap = oldBest - score;
  document.body.classList.remove('infeed');
  view.innerHTML = `<div class="page center-page arc-over">${isBest ? '<div class="confetti"></div>' : ''}${P.art(isBest ? 'love' : score > 0 ? 'wave' : 'peek', 150)}
    <div class="kicker">${g.ic} ${esc(g.name)}</div><h1>${isBest ? '🏆 KỶ LỤC MỚI!' : 'Hết ván!'}</h1><div class="arc-score">${P.fmt(score)}<small>${g.unit}</small></div>
    ${!isBest && oldBest && gap > 0 && gap <= Math.max(3, oldBest * 0.25) ? `<p class="near">😤 Chỉ thiếu <b>${gap}</b> nữa là phá kỷ lục ${oldBest}!</p>` : `<p class="muted">Kỷ lục: ${P.fmt(Math.max(oldBest, score))} ${g.unit}</p>`}
    ${note}<div class="chips"><span class="chip">🪙 +${earn}</span><span class="chip">⭐ +${Math.min(60, 5 + Math.round(earn / 2))}</span></div>
    ${P.saga ? `<div class="sagarow">${P.saga.chip()}</div>` : ''}<button class="btn pri wide big" data-again>Chơi lại ▶</button>
    ${miss.length ? `<details class="card left misses"><summary>📝 Xem lại ${miss.length} câu sai</summary>${miss.slice(0, 20).map(m => `<p class="en">${m}</p>`).join('')}</details>` : ''}
    <a class="btn wide" href="#/game">Game khác</a><a class="btn wide" href="#/">Về nhà</a></div>`;
  if (isBest) { P.sfx('level'); P.buzz([30, 30, 80]); } else P.sfx('chest');
  $('[data-again]', view).onclick = () => P.render();
};
const missV = x => `<b>${esc(x.w)}</b> = ${esc(x.vi)}`;
const timerTick = (sec, onTick, onEnd) => { const t0 = Date.now(); let extra = 0; const h = setInterval(() => { const left = sec + extra - (Date.now() - t0) / 1000; onTick(Math.max(0, left)); if (left <= 0) { clearInterval(h); onEnd(); } }, 100); return { stop: () => clearInterval(h), add: n => { extra += n; } }; };

/* ================= 1. Mưa từ ================= */
const roi = (view, g) => {
  const body = shell(view, g, '<span class="hp">❤️❤️❤️</span><span class="sc">0</span>');
  body.innerHTML = `<div class="rain"><div class="lanes"><i></i><i></i></div><div class="ground"></div></div><div class="target"><small>Chạm từ có nghĩa:</small><b></b><span class="cmb"></span></div>`;
  const rain = $('.rain', body), tgt = $('.target b', body), cmbEl = $('.cmb', body), hpEl = $('.hp', view), scEl = $('.sc', view);
  let hp = 3, score = 0, combo = 0, wave = 0, speed = 62, drops = [], cur = null, raf = 0, last = 0, dead = false; const miss = [];
  const H = () => rain.clientHeight;
  const spawn = () => {
    wave++; speed = Math.min(250, 62 + wave * 5.5); const x = P.pick(vocPool()), ds = distract(x, 2, o => o.w), gold = Math.random() < 0.1;
    cur = { x, gold, hit: false }; tgt.textContent = shortVi(x.vi); tgt.parentNode.classList.toggle('gold', gold);
    drops.forEach(d => d.el.remove()); drops = [];
    P.shuffle([{ w: x.w, ok: 1 }, ...ds.map(d => ({ w: d.w }))]).forEach((d, lane) => {
      const el = document.createElement('button'); el.className = 'drop' + (gold && d.ok ? ' gold' : ''); el.textContent = d.w; el.style.left = `calc(${lane * 33.33 + 16.66}% )`;
      const o = { el, ok: d.ok, y: -50 - Math.random() * 40 }; el.onpointerdown = e => { e.preventDefault(); tap(o); }; rain.appendChild(el); drops.push(o);
    });
  };
  const tap = o => {
    if (dead || !cur || cur.hit || o.gone) return;
    if (o.ok) { cur.hit = true; combo++; const mult = 1 + Math.floor(combo / 5), pts = 10 * mult * (cur.gold ? 3 : 1); score += pts; scEl.textContent = score; o.el.classList.add('pop'); P.sfx(cur.gold ? 'gold' : 'ok'); P.buzz(12);
      cmbEl.textContent = combo >= 3 ? `🔥 ${combo}${mult > 1 ? ' x' + mult : ''}` : ''; M().combo(combo); if (wave % 10 === 0 && hp < 5) { hp++; P.toast('❤️ +1 mạng'); }
      drops.filter(d => d !== o).forEach(d => d.el.classList.add('fade')); setTimeout(spawn, 350); }
    else { o.gone = true; o.el.classList.add('bad'); lose(); }
  };
  const lose = () => { combo = 0; cmbEl.textContent = ''; hp--; P.sfx('bad'); P.buzz(60); miss.push(missV(cur.x)); rain.classList.remove('hurt'); void rain.offsetWidth; rain.classList.add('hurt');
    hpEl.textContent = '❤️'.repeat(Math.max(0, hp)) + '🖤'.repeat(Math.max(0, 3 - hp)); if (hp <= 0) end(); };
  const loop = t => { if (dead) return; const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
    drops.forEach(d => { if (d.gone && !d.ok) return; d.y += speed * dt; d.el.style.transform = `translate(-50%, ${d.y}px)`; });
    if (cur && !cur.hit && drops.some(d => d.ok && d.y > H() - 58)) { cur.hit = true; const ok = drops.find(d => d.ok); ok.el.classList.add('missed'); lose(); if (!dead) setTimeout(spawn, 700); }
    raf = requestAnimationFrame(loop); };
  const end = () => { dead = true; cancelAnimationFrame(raf); setTimeout(() => over(view, g, score, miss), 600); };
  ghostStart(view, g, () => score);
  leaveWith(() => { dead = true; cancelAnimationFrame(raf); });
  spawn(); raf = requestAnimationFrame(loop);
};

/* ================= 2. 60 giây đúng / sai ================= */
const blitz = (view, g) => {
  const body = shell(view, g, '<span class="tm">60</span><span class="sc">0</span>');
  body.innerHTML = `<div class="tbar big"><i></i></div><div class="bz-mult"></div><div class="bz-card"></div><div class="bz-btns"><button class="no" data-a="0">✗ Sai</button><button class="yes" data-a="1">✓ Đúng</button></div><p class="small faint center">Máy tính: phím ← (sai) và → (đúng)</p>`;
  const card = $('.bz-card', body), multEl = $('.bz-mult', body), scEl = $('.sc', view), tmEl = $('.tm', view), bar = $('.tbar i', body);
  let score = 0, streak = 0, q = null, dead = false; const miss = [];
  const make = () => {
    if (Math.random() < 0.6) { const x = P.pick(vocPool()), tr = Math.random() < 0.5, o = tr ? x : distract(x, 1)[0] || x; q = { tr: tr || shortVi(o.vi) === shortVi(x.vi), html: `<b class="bzw">${esc(x.w)}</b><span>=</span><b>${esc(shortVi(o.vi))}</b>`, miss: missV(x) }; }
    else { const x = P.pick(C().PARA), tr = Math.random() < 0.5, o = tr ? x : P.pick(C().PARA.filter(y => y.c !== x.c)); q = { tr, html: `<b>${esc(x.a)}</b><span>≟ cùng nghĩa</span><b>${esc(o.b)}</b>`, miss: `${esc(x.a)} = ${esc(x.b)}` }; }
    card.innerHTML = q.html; card.classList.remove('ok', 'bad'); void card.offsetWidth; card.classList.add('in');
  };
  const ans = a => { if (dead) return; const ok = (a === 1) === q.tr;
    if (ok) { streak++; const m = Math.min(4, 1 + Math.floor(streak / 5)); score += m; scEl.textContent = score; P.sfx('ok'); M().combo(streak); multEl.textContent = m > 1 ? `🔥 x${m}` : ''; card.classList.add('ok'); }
    else { streak = 0; multEl.textContent = ''; P.sfx('bad'); P.buzz(40); miss.push(q.miss); card.classList.add('bad'); }
    setTimeout(make, 120); };
  $$('[data-a]', body).forEach(b => b.onpointerdown = e => { e.preventDefault(); ans(+b.dataset.a); });
  const key = e => { if (e.key === 'ArrowRight') ans(1); if (e.key === 'ArrowLeft') ans(0); }; document.addEventListener('keydown', key);
  const tm = timerTick(60, l => { tmEl.textContent = Math.ceil(l); bar.style.width = (l / 60 * 100) + '%'; }, () => { dead = true; over(view, g, score, miss); });
  ghostStart(view, g, () => score);
  leaveWith(() => { dead = true; tm.stop(); document.removeEventListener('keydown', key); });
  make();
};

/* ================= 3. Lật thẻ ================= */
const lat = (view, g) => {
  const body = shell(view, g, '<span class="tm">90</span><span class="sc">0</span>');
  body.innerHTML = '<div class="tbar big"><i></i></div><div class="memo"></div>';
  const grid = $('.memo', body), scEl = $('.sc', view), tmEl = $('.tm', view), bar = $('.tbar i', body);
  let score = 0, open = [], busy = false, combo = 0, dead = false, boards = 0; const miss = [];
  const deal = () => {
    boards++; const xs = []; while (xs.length < 6) { const x = P.pick(vocPool()); if (!xs.some(y => y.id === x.id || shortVi(y.vi) === shortVi(x.vi))) xs.push(x); }
    const tiles = P.shuffle(xs.flatMap(x => [{ id: x.id, tx: x.w, en: 1, x }, { id: x.id, tx: shortVi(x.vi), x }]));
    grid.innerHTML = tiles.map((t, i) => `<button class="tile" data-i="${i}"><span class="bk">🐾</span><span class="fr ${t.en ? 'en' : ''}">${esc(t.tx)}</span></button>`).join('');
    $$('.tile', grid).forEach(b => b.onclick = () => flip(b, tiles[+b.dataset.i]));
  };
  const flip = (b, t) => {
    if (dead || busy || b.classList.contains('up')) return; b.classList.add('up'); P.sfx('tap'); open.push([b, t]);
    if (open.length < 2) return; const [[b1, t1], [b2, t2]] = open; open = [];
    if (t1.id === t2.id && t1.en !== t2.en) { combo++; score += 20 + combo * 5; scEl.textContent = score; b1.classList.add('done'); b2.classList.add('done'); P.sfx('ok'); M().combo(combo); if (t1.en) P.audio.say(t1.tx, 'W'); else P.audio.say(t2.tx, 'W');
      if (!$$('.tile:not(.done)', grid).length) { tm.add(12); P.toast('🧹 Dọn sạch bàn! +12 giây', 1400); P.sfx('combo'); setTimeout(deal, 500); } }
    else { combo = 0; busy = true; miss.push(missV(t1.x)); P.sfx('bad'); setTimeout(() => { b1.classList.remove('up'); b2.classList.remove('up'); busy = false; }, 750); }
  };
  const tm = timerTick(90, l => { tmEl.textContent = Math.ceil(l); bar.style.width = Math.min(100, l / 90 * 100) + '%'; }, () => { dead = true; over(view, g, score, miss, `<p class="small muted">Dọn được ${boards - 1} bàn.</p>`); });
  ghostStart(view, g, () => score);
  leaveWith(() => { dead = true; tm.stop(); });
  deal();
};

/* ================= 4. Bắn tai ================= */
const tai = (view, g) => {
  const body = shell(view, g, '<span class="tm">60</span><span class="sc">0</span>');
  body.innerHTML = `<div class="tbar big"><i></i></div><div class="tai-top"><button class="play" data-rep aria-label="Nghe lại">🔊</button><div class="small muted">Nghe rồi bắn đúng từ. Sai bị trừ 4 giây.</div><div class="cmb"></div></div><div class="bubbles"></div>`;
  const bb = $('.bubbles', body), scEl = $('.sc', view), tmEl = $('.tm', view), bar = $('.tbar i', body), cmbEl = $('.cmb', body);
  let score = 0, combo = 0, q = null, dead = false, lock = false; const miss = [];
  const round = () => {
    const x = P.pick(C().SND); q = { x, said: x.o[x.a], role: x.role || 'W' }; lock = false;
    bb.innerHTML = P.shuffle(x.o).map((w, i) => `<button class="bub b${i}" data-w="${esc(w)}" style="--dl:${(Math.random() * 2).toFixed(2)}s">${esc(w)}</button>`).join('');
    $$('[data-w]', bb).forEach(b => b.onpointerdown = e => { e.preventDefault(); shoot(b); });
    P.audio.say(q.said, q.role);
  };
  const shoot = b => { if (dead || lock) return; const ok = b.dataset.w === q.said;
    if (ok) { lock = true; combo++; const m = 1 + Math.floor(combo / 4); score += 10 * m; scEl.textContent = score; b.classList.add('pop'); P.sfx('ok'); M().combo(combo); cmbEl.textContent = combo >= 3 ? `🔥 ${combo}${m > 1 ? ' x' + m : ''}` : ''; setTimeout(round, 450); }
    else { combo = 0; cmbEl.textContent = ''; b.classList.add('bad'); b.disabled = true; P.sfx('bad'); P.buzz(50); tm.add(-4); miss.push(`Nghe: <b>${esc(q.said)}</b> (không phải ${esc(b.dataset.w)}) - ${esc(q.x.ex || '')}`); } };
  $('[data-rep]', body).onclick = () => q && P.audio.say(q.said, q.role);
  const tm = timerTick(60, l => { tmEl.textContent = Math.ceil(l); bar.style.width = Math.min(100, l / 60 * 100) + '%'; }, () => { dead = true; P.audio.stop(); over(view, g, score, miss); });
  ghostStart(view, g, () => score);
  leaveWith(() => { dead = true; tm.stop(); });
  round();
};

/* ================= 5. Tháp sinh tồn ================= */
const thap = (view, g) => {
  const body = shell(view, g, '<span class="hp">❤️❤️❤️</span><span class="sc">Tầng 0</span>');
  body.innerHTML = '<div class="tower"><div class="floor-n"></div><div class="tbar"><i></i></div><div class="tq"></div><div class="opts tower-opts"></div></div>';
  const fl = $('.floor-n', body), tq = $('.tq', body), ops = $('.tower-opts', body), hpEl = $('.hp', view), scEl = $('.sc', view), bar = $('.tbar i', body), tw = $('.tower', body);
  let floor = 0, hp = 3, dead = false, q = null, tmr = null; const miss = [], used = new Set();
  const vocQ = () => { for (let i = 0; i < 40; i++) { const x = P.pick(vocPool()); if (!x.ex || used.has(x.id)) continue; const re = new RegExp(`\\b${x.w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'); if (!re.test(x.ex)) continue;
      const ds = distract(x, 3, o => o.w.toLowerCase()); if (ds.length < 3) continue; used.add(x.id); const opts = P.shuffle([x.w, ...ds.map(d => d.w)]);
      return { q: x.ex.replace(re, '_____'), opts, a: opts.indexOf(x.w), miss: `${esc(x.ex)} <small class="muted">(${esc(x.w)} = ${esc(shortVi(x.vi))})</small>` }; } return null; };
  const p5Q = () => { const x = P.pick(C().P5); return { q: x.q, opts: x.o, a: x.a, miss: `${esc(x.q.replace(/_{2,}/, x.o[x.a]))} <small class="muted">${esc(x.ex)}</small>` }; };
  const nextQ = () => {
    if (dead) return; const boss = (floor + 1) % 10 === 0; q = (Math.random() < 0.4 ? p5Q() : vocQ()) || p5Q();
    fl.innerHTML = boss ? `👹 TẦNG BOSS ${floor + 1}` : `Tầng ${floor + 1}`; tw.classList.toggle('boss', boss);
    tq.innerHTML = esc(q.q).replace(/_{2,}/, '<u>&nbsp;?&nbsp;</u>'); ops.innerHTML = q.opts.map((o, j) => `<button data-o="${j}"><b>${'ABCD'[j]}</b> ${esc(o)}</button>`).join('');
    $$('[data-o]', ops).forEach(b => b.onclick = () => pick(+b.dataset.o));
    const sec = boss ? 9 : Math.max(10, 18 - Math.floor(floor / 8)); clearInterval(tmr); const t0 = Date.now();
    tmr = setInterval(() => { const l = 1 - (Date.now() - t0) / (sec * 1000); bar.style.width = Math.max(0, l * 100) + '%'; if (l <= 0) { clearInterval(tmr); pick(-1); } }, 100);
  };
  const pick = j => { if (dead || !q) return; clearInterval(tmr); const ok = j === q.a, cur = q; q = null;
    $$('[data-o]', ops).forEach(b => { b.disabled = true; const k = +b.dataset.o; if (k === cur.a) b.classList.add('right'); else if (k === j) b.classList.add('wrong'); });
    if (ok) { floor++; scEl.textContent = 'Tầng ' + floor; P.sfx(floor % 10 === 0 ? 'combo' : 'ok'); M().combo(floor); tw.classList.add('up'); setTimeout(() => tw.classList.remove('up'), 400); if (floor % 10 === 0 && hp < 3) { hp++; P.toast('👹 Hạ boss! +1 mạng'); } }
    else { hp--; miss.push(cur.miss); P.sfx('bad'); P.buzz(60); if (j < 0) P.toast('⏰ Hết giờ!', 1000); }
    hpEl.textContent = '❤️'.repeat(Math.max(0, hp)) + '🖤'.repeat(Math.max(0, 3 - hp));
    if (hp <= 0) { dead = true; setTimeout(() => over(view, g, floor, miss), 900); } else setTimeout(nextQ, ok ? 500 : 1300); };
  ghostStart(view, g, () => floor);
  leaveWith(() => { dead = true; clearInterval(tmr); });
  nextQ();
};

/* ================= 6. Đoán từ (mỗi ngày 1 từ, kiểu Wordle) ================= */
let W5 = null;
const words5 = () => W5 || (W5 = C().VOC.filter(x => /^[a-z]{5}$/.test(x.w)).filter((x, i, a) => a.findIndex(y => y.w === x.w) === i));
const tu = (view, g, mode) => {
  const s = P.S(), daily = mode !== 'luyen', day = P.day();
  const list = words5(), x = daily ? list[Math.floor(P.seeded('wordle-' + day)() * list.length)] : P.pick(list), ans = x.w.toUpperCase();
  if (daily && (!s.wordle || s.wordle.day !== day)) s.wordle = { day, rows: [], done: 0, win: 0, hint: 0 };
  const W = daily ? s.wordle : { rows: [], done: 0, win: 0, hint: 0 };
  const body = shell(view, g, `<span class="small">${daily ? 'Từ hôm nay' : 'Luyện thêm'}</span>`);
  body.innerHTML = `<div class="wd-grid"></div><div class="wd-hint"></div><div class="wd-kb"></div><div class="wd-end"></div>`;
  const grid = $('.wd-grid', body), kb = $('.wd-kb', body), hintEl = $('.wd-hint', body), endEl = $('.wd-end', body);
  let cur = '';
  const score = guess => { const res = Array(5).fill('x'), a = ans.split(''), gg = guess.split(''); gg.forEach((c, i) => { if (c === a[i]) { res[i] = 'g'; a[i] = null; } }); gg.forEach((c, i) => { if (res[i] === 'g') return; const k = a.indexOf(c); if (k >= 0) { res[i] = 'y'; a[k] = null; } }); return res; };
  const draw = () => {
    grid.innerHTML = Array.from({ length: 6 }, (_, r) => { const row = W.rows[r], txt = row || (r === W.rows.length ? cur : ''), sc = row ? score(row) : null;
      return `<div class="wd-row ${r === W.rows.length && !W.done ? 'cur' : ''}">${Array.from({ length: 5 }, (_, i) => `<span class="${sc ? sc[i] : txt[i] ? 'f' : ''}" style="--d:${i * 0.08}s">${txt[i] || ''}</span>`).join('')}</div>`; }).join('');
    const st = {}; W.rows.forEach(r => score(r).forEach((v, i) => { const c = r[i]; if (st[c] !== 'g') st[c] = v === 'g' ? 'g' : v === 'y' ? 'y' : st[c] || 'x'; }));
    kb.innerHTML = ['QWERTYUIOP', 'ASDFGHJKL', '↵ZXCVBNM⌫'].map(row => `<div>${row.split('').map(c => `<button data-k="${c}" class="${st[c] || ''} ${c === '↵' || c === '⌫' ? 'wide' : ''}">${c === '↵' ? 'ĐOÁN' : c}</button>`).join('')}</div>`).join('');
    $$('[data-k]', kb).forEach(b => b.onclick = () => press(b.dataset.k));
    hintEl.innerHTML = W.done ? '' : W.hint ? `💡 ${esc(x.pos || '')} - ${esc(shortVi(x.vi))}` : `<button class="btn" data-hint>💡 Gợi ý nghĩa${W.rows.length < 2 ? ' (sau 2 lần đoán)' : ''}</button>`;
    const hb = $('[data-hint]', hintEl); if (hb) hb.onclick = () => { if (W.rows.length < 2) return P.toast('Đoán thử 2 lần trước đã nè'); W.hint = 1; P.save(); draw(); };
    if (W.done) endUi();
  };
  const press = k => {
    if (W.done) return;
    if (k === '⌫') cur = cur.slice(0, -1); else if (k === '↵') { if (cur.length < 5) { P.toast('Đủ 5 chữ cái nhé'); return; } W.rows.push(cur); cur = ''; P.sfx('tap');
      if (W.rows[W.rows.length - 1] === ans) { W.done = 1; W.win = 1; } else if (W.rows.length >= 6) W.done = 1; P.save(); if (W.done) finish(); }
    else if (cur.length < 5 && /^[A-Z]$/.test(k)) cur += k;
    draw();
  };
  const finish = () => {
    const earn = W.win ? (daily ? 70 - W.rows.length * 8 : 12) : (daily ? 5 : 2);
    if (W.win && daily) s.cnt.wordle++; s.cnt.games++; rec('tu').plays++; if (W.win && daily) rec('tu').best++;
    M().coin(earn); G().addXp(W.win ? 30 : 10); M().ev('game'); P.sfx(W.win ? 'level' : 'bad'); P.audio.say(x.w, 'W');
  };
  const endUi = () => {
    const grid2 = W.rows.map(r => score(r).map(v => v === 'g' ? '🟩' : v === 'y' ? '🟨' : '⬛').join('')).join('\n');
    endEl.innerHTML = `<div class="card center"><h2>${W.win ? `🎉 Đoán trúng sau ${W.rows.length} lần!` : '😿 Hết lượt'}</h2><p class="en">${esc(x.w)} ${esc(x.ipa || '')} - <b>${esc(x.vi)}</b></p>${x.ex ? `<p class="small">${esc(x.ex)}</p>` : ''}
      ${daily ? `<button class="btn pri wide" data-sh>📤 Khoe kết quả</button><p class="small muted">Từ mới lúc 0:00. Muốn chơi thêm?</p>` : ''}<a class="btn wide" href="#/game/tu/luyen">🔁 Luyện thêm từ khác</a><a class="btn wide" href="#/game">Game khác</a></div>`;
    const sh = $('[data-sh]', endEl); if (sh) sh.onclick = async () => { const txt = `Đoán từ TOEIC ${day.split('-').reverse().slice(0, 2).join('/')} ${W.win ? W.rows.length : 'X'}/6 🐾\n${grid2}`; try { if (navigator.share) { await navigator.share({ text: txt, url: location.href.split('#')[0] + '#/game/tu' }); return; } } catch (e) { return; } try { await navigator.clipboard.writeText(txt); P.toast('Đã chép!'); } catch (e) {} };
  };
  const key = e => { if (e.target.closest('input,textarea')) return; if (e.key === 'Enter') press('↵'); else if (e.key === 'Backspace') press('⌫'); else if (/^[a-zA-Z]$/.test(e.key)) press(e.key.toUpperCase()); };
  document.addEventListener('keydown', key); leaveWith(() => document.removeEventListener('keydown', key));
  draw();
};
const GAMEFN = { roi, blitz, lat, tai, thap, tu };

/* ================= sảnh game ================= */
P.route(/^\/game$/, view => {
  const s = P.S(), wd = s.wordle && s.wordle.day === P.day() ? s.wordle : null;
  view.innerHTML = `<div class="page">${M().topbar()}<h1>🎮 Khu game</h1><p class="muted small">Ván nào cũng 1-2 phút. Chơi là ôn, kỷ lục là của bạn.</p>
    <div class="gamegrid">${GAMES.map(g => { const r = s.games[g.id] || {};
      const badge = g.id === 'tu' ? (wd && wd.done ? (wd.win ? '✅ Hôm nay xong' : '😿 Mai thử lại') : '🆕 Từ hôm nay đã mở') : r.best ? `🏆 ${P.fmt(r.best)} ${g.unit}` : '✨ Chưa chơi';
      return `<a class="gcard gc-${g.id}" href="#/game/${g.id}"><div class="gi">${g.ic}</div><b>${esc(g.name)}</b><small>${esc(g.d)}</small><span class="gb">${badge}</span></a>`; }).join('')}
      <a class="gcard gc-dau" href="#/dau"><div class="gi">⚔️</div><b>Đấu với bạn</b><small>Gửi link, bạn làm cùng 10 thẻ, so điểm.</small><span class="gb">👥 2 người</span></a></div></div>`;
});
P.route(/^\/game\/(\w+)(?:\/(luyen))?$/, (view, id, mode) => { const g = GAMES.find(x => x.id === id); if (!g) return P.go('#/game');
  if (id === 'tu') return tu(view, g, mode);
  // màn đếm ngược 3-2-1 cho cảm giác "vào trận"
  view.innerHTML = `<div class="page center-page"><div class="gi xl">${g.ic}</div><h1>${esc(g.name)}</h1><p>${esc(g.d)}</p><p class="small muted">Kỷ lục: ${P.fmt(rec(id).best)} ${g.unit}</p><button class="btn pri big wide" data-go>Bắt đầu ▶</button><a class="btn wide" href="#/game">← Quay lại</a></div>`;
  $('[data-go]', view).onclick = () => { let n = 3; view.innerHTML = `<div class="countdown">${n}</div>`; P.sfx('tap');
    const h = setInterval(() => { n--; if (n <= 0) { clearInterval(h); GAMEFN[id](view, g); return; } view.querySelector('.countdown').textContent = n; P.sfx('tap'); }, 600); P.leave = () => clearInterval(h); };
});
P.arcade = { GAMES };
})();
