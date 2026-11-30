/* TOOEZ Play - SĂN QUÁI BẪY.
   Mỗi loại bẫy của đề TOEIC là một con quái có máu riêng và còn nhớ máu giữa các lần chơi.
   - Né đúng bẫy ở bất cứ đâu (Lướt, Quẹt thẻ, câu bẫy hôm nay) là quái đó mất máu: học ở đâu cũng là đánh quái.
   - Vào đấu trường đánh trực tiếp: mỗi câu hỏi đều là câu có chính loại bẫy của con quái đó.
   - Hạ được thì thuần hoá (tối đa 3 sao). Quái thuần hoá càng nhiều, danh hiệu càng cao.
   - "Quái của tuần" là con lừa bạn nhiều nhất: điểm yếu thật của bạn được biến thành con trùm. */
'use strict';
(() => {
const { $, $$, esc } = P;
const S = () => P.S(), G = () => P.game, M = () => P.meta, D = () => P.deck, C = () => window.CARDS;
const MON = P.mon = {};
MON.LIST = {
  rep: { name: 'Quái Gương', col: '#7FD1FF', dk: '#3E9BD6', lore: 'Nói lại y chang từ trong câu hỏi cho bạn tưởng là đúng.', move: 'Phản chiếu' },
  sound: { name: 'Thỏ Tai Lừa', col: '#FF9AD5', dk: '#D9579E', lore: 'Đọc một từ nghe na ná để bạn bắt nhầm (copy / coffee).', move: 'Âm thanh ảo' },
  type: { name: 'Lộn Xộn', col: '#FFB443', dk: '#D97B0B', lore: 'Hỏi Where mà đáp When, hỏi Wh- mà đáp Yes/No.', move: 'Đảo câu hỏi' },
  off: { name: 'Bong Bóng Lạc', col: '#7CE0B4', dk: '#2FAE7A', lore: 'Nghe xuôi tai nhưng bay lạc khỏi câu hỏi.', move: 'Thổi lạc đề' },
  pic: { name: 'Khung Tranh Ảo', col: '#B79CFF', dk: '#7A55E6', lore: 'Tả một bức tranh khác, đúng ngữ pháp mà sai cảnh.', move: 'Tranh giả' },
  para: { name: 'Song Sinh Giả', col: '#FF8A7A', dk: '#D9473A', lore: 'Đưa ra cụm từ gần nghĩa nhưng không cùng nghĩa.', move: 'Đổi lời' },
  gram: { name: 'Bút Sai', col: '#FFD84D', dk: '#D9A800', lore: 'Đúng nghĩa mà sai từ loại, sai thì, sai cấu trúc.', move: 'Vết mực sai' },
  word: { name: 'Mọt Nhầm', col: '#5EC8FF', dk: '#1F8FD6', lore: 'Gán nhầm nghĩa cho từ vựng quen mặt.', move: 'Gặm nghĩa' },
};
const CODES = Object.keys(MON.LIST);
const st = code => { const s = S(); if (!s.mon) s.mon = {}; return s.mon[code] || (s.mon[code] = { hp: 100, star: 0, wins: 0, loss: 0 }); };
MON.maxHp = code => 100 + 40 * Math.min(3, st(code).star);
MON.state = st;
MON.starHtml = n => { n = Math.min(3, n || 0); return '★'.repeat(n) + `<i>${'★'.repeat(3 - n)}</i>`; };
MON.stars = () => CODES.reduce((a, c) => a + Math.min(3, st(c).star), 0);
MON.TITLES = [[0, 'Thợ săn tập sự'], [4, 'Thợ săn bẫy'], [10, 'Thợ săn lão luyện'], [17, 'Bậc thầy né bẫy'], [24, 'Huyền thoại TOEIC']];
MON.title = () => { const n = MON.stars(); let t = MON.TITLES[0][1]; MON.TITLES.forEach(([k, v]) => { if (n >= k) t = v; }); return t; };
/* con quái lừa bạn nhiều nhất (tỉ lệ dính bẫy cao nhất, cần thấy ít nhất 3 lần), chưa có dữ liệu thì xoay vòng theo tuần */
MON.weekly = () => { const tr = S().traps || {}; let best = null, worst = -1;
  CODES.forEach(c => { const t = tr[c]; if (!t || t.seen < 3) return; const fail = 1 - t.caught / t.seen; if (fail > worst) { worst = fail; best = c; } });
  if (best) return best; const wk = Math.floor(Date.now() / (7 * 864e5)); return CODES[wk % CODES.length]; };

/* ---------- hình con quái (SVG). trạng thái: idle | hit | ko | atk ---------- */
const eye = (x, y, r, ko) => ko ? `<path d="M${x - r * .6} ${y - r * .6}l${r * 1.2} ${r * 1.2}M${x + r * .6} ${y - r * .6}l-${r * 1.2} ${r * 1.2}" stroke="#2A2350" stroke-width="3.2" stroke-linecap="round"/>`
  : `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#2A2350" stroke-width="2.6"/><circle cx="${x + r * .2}" cy="${y + r * .15}" r="${r * .48}" fill="#2A2350"/><circle cx="${x + r * .38}" cy="${y - r * .15}" r="${r * .16}" fill="#fff"/>`;
const mouth = (x, y, w, ko) => ko ? `<path d="M${x - w / 2} ${y + 4}q${w / 2}-8 ${w} 0" fill="none" stroke="#2A2350" stroke-width="3" stroke-linecap="round"/>`
  : `<path d="M${x - w / 2} ${y}q${w / 2} ${w * .7} ${w} 0z" fill="#2A2350"/><path d="M${x - w / 2 + 4} ${y}l3 5 3-5M${x + w / 2 - 10} ${y}l3 5 3-5" fill="#fff"/>`;
MON.svg = (code, size = 120, state = 'idle') => {
  const m = MON.LIST[code] || MON.LIST.off, ko = state === 'ko', c = m.col, k = m.dk, O = 'stroke="#2A2350" stroke-width="3" stroke-linejoin="round"';
  let body = '', face = '';
  if (code === 'rep') { body = `<path d="M20 70C20 38 38 22 60 22s40 16 40 48c0 22-14 32-40 32S20 92 20 70z" fill="${c}" ${O}/><ellipse cx="60" cy="76" rx="16" ry="14" fill="#E8F7FF" ${O}/><path d="M52 70q4-5 9-5" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
    face = eye(44, 50, 7, ko) + eye(76, 50, 7, ko) + eye(52, 36, 4.5, ko) + eye(68, 36, 4.5, ko) + mouth(60, 92, 14, ko); }
  if (code === 'sound') { body = `<ellipse cx="42" cy="22" rx="9" ry="24" fill="${c}" ${O} transform="rotate(-14 42 22)"/><ellipse cx="78" cy="22" rx="9" ry="24" fill="${c}" ${O} transform="rotate(14 78 22)"/><ellipse cx="42" cy="24" rx="4" ry="15" fill="#FFD6EC" transform="rotate(-14 42 24)"/><ellipse cx="78" cy="24" rx="4" ry="15" fill="#FFD6EC" transform="rotate(14 78 24)"/><path d="M22 74c0-24 16-36 38-36s38 12 38 36c0 18-14 28-38 28S22 92 22 74z" fill="${c}" ${O}/>`;
    face = eye(46, 66, 8, ko) + eye(74, 66, 8, ko) + mouth(60, 84, 16, ko) + '<path d="M96 52q8-6 14 0M100 60q6-3 10 0" stroke="#2A2350" stroke-width="2.4" fill="none" stroke-linecap="round"/>'; }
  if (code === 'type') { body = `<path d="M60 26q-10-12 0-20" fill="none" stroke="#2A2350" stroke-width="3"/><text x="60" y="10" text-anchor="middle" font-size="16" font-weight="900" fill="${k}" stroke="#2A2350" stroke-width=".8">?</text><path d="M24 40 92 30 100 92 30 102z" fill="${c}" ${O}/><path d="M34 46 88 38" stroke="${k}" stroke-width="3" opacity=".5"/>`;
    face = eye(46, 60, 8, ko) + eye(78, 56, 6, ko) + mouth(64, 80, 16, ko); }
  if (code === 'off') { body = `<path d="M60 100q-6 8 0 16t0 12" fill="none" stroke="#2A2350" stroke-width="2.4"/><path d="M60 100C30 100 22 76 22 58c0-22 17-38 38-38s38 16 38 38c0 18-8 42-38 42z" fill="${c}" ${O}/><path d="M55 100h10l-5 6z" fill="${k}" ${O}/><path d="M38 40q6-10 16-12" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;
    face = eye(46, 58, 8, ko) + eye(74, 58, 8, ko) + mouth(60, 78, 14, ko); }
  if (code === 'pic') { body = `<rect x="18" y="26" width="84" height="76" rx="10" fill="${k}" ${O}/><rect x="28" y="36" width="64" height="56" rx="4" fill="${c}" stroke="#2A2350" stroke-width="2"/><path d="M28 86l18-20 12 12 10-8 24 20z" fill="#fff" opacity=".45"/><circle cx="80" cy="46" r="5" fill="#FFD84D"/>`;
    face = eye(46, 58, 8, ko) + eye(74, 58, 8, ko) + mouth(60, 76, 14, ko); }
  if (code === 'para') { body = `<path d="M18 80c0-22 18-32 42-32s42 10 42 32c0 16-16 24-42 24S18 96 18 80z" fill="${c}" ${O}/><circle cx="38" cy="44" r="20" fill="${c}" ${O}/><circle cx="82" cy="44" r="20" fill="${k}" ${O}/>`;
    face = eye(32, 42, 6, ko) + eye(46, 42, 6, ko) + eye(76, 42, 6, ko) + eye(90, 42, 6, ko) + mouth(39, 54, 10, ko) + mouth(83, 54, 10, ko); }
  if (code === 'gram') { body = `<path d="M40 30 60 2 80 30z" fill="#F7DDB4" ${O}/><path d="M54 10 60 2 66 10z" fill="#2A2350"/><path d="M34 30h52v66q0 8-8 8H42q-8 0-8-8z" fill="${c}" ${O}/><path d="M48 30v74M72 30v74" stroke="${k}" stroke-width="2.6" opacity=".6"/><rect x="34" y="96" width="52" height="10" rx="4" fill="#FF8FA3" ${O}/>`;
    face = eye(50, 56, 7, ko) + eye(72, 56, 7, ko) + mouth(61, 74, 12, ko); }
  if (code === 'word') { body = `<circle cx="28" cy="88" r="14" fill="${k}" ${O}/><circle cx="48" cy="84" r="16" fill="${c}" ${O}/><circle cx="74" cy="64" r="28" fill="${c}" ${O}/><circle cx="64" cy="62" r="11" fill="none" stroke="#2A2350" stroke-width="2.4"/><circle cx="88" cy="62" r="11" fill="none" stroke="#2A2350" stroke-width="2.4"/><path d="M75 62h2" stroke="#2A2350" stroke-width="2.4"/>`;
    face = eye(64, 62, 6, ko) + eye(88, 62, 6, ko) + mouth(76, 80, 12, ko); }
  return `<svg class="mon mon-${code} ms-${state}" viewBox="0 0 120 130" width="${size}" height="${Math.round(size * 130 / 120)}" aria-hidden="true"><ellipse cx="60" cy="124" rx="34" ry="5" fill="rgba(42,35,80,.15)"/><g class="mon-b">${body}${face}</g></svg>`;
};

/* ---------- né bẫy ở bất cứ đâu = quái mất máu (không xuống dưới 1 máu: phải vào đấu trường hạ nốt) ---------- */
let inBattle = false, lastToast = 0;
const trap0 = G().trap;
G().trap = (code, caught) => {
  trap0(code, caught);
  if (!caught || inBattle || !MON.LIST[code]) return;
  const m = st(code); const before = m.hp; m.hp = Math.max(1, m.hp - 7); P.save();
  if (S().monSeen && Date.now() - lastToast > 15000 && before > 1) { lastToast = Date.now(); P.toast(`⚔️ Né bẫy! <b>${esc(MON.LIST[code].name)}</b> −7 máu (còn ${m.hp})${m.hp <= 20 ? ' - sắp gục, vào Săn quái hạ nốt!' : ''}`, 2200); }
};

/* ---------- câu hỏi cho từng con quái: đúng loại bẫy của nó ---------- */
const POOL = {};
const pool = code => {
  if (POOL[code]) return POOL[code]; const c = C(); let keys = [];
  if (['rep', 'sound', 'type', 'off'].includes(code)) keys = c.P2.filter(x => x.o.some((o, j) => j !== x.a && D().trapOf(x.why[j]) === code)).map(x => `p2x|${x.id}|`);
  if (code === 'sound') keys = keys.concat(c.SND.map(x => `snd|${x.id}|${x.a}`));
  if (code === 'pic') keys = c.P1.map(x => `p1m|${x.id}`);
  if (code === 'para') keys = c.PARA.map(x => `para|${x.id}|t`);
  if (code === 'gram') keys = c.P5.map(x => `p5x|${x.id}|`);
  if (code === 'word') keys = c.VOC.filter(x => x.ex && x.vi).map(x => `voc|${x.id}|t`);
  if (keys.length < 6) keys = keys.concat(c.P2.map(x => `p2x|${x.id}|`));
  return (POOL[code] = keys);
};
const buildQ = key => {
  if (key.startsWith('p1m|')) { const c = C(), id = key.split('|')[1], x = c.P1.find(y => y.id === id); if (!x) return null;
    const others = P.shuffle(c.P1.filter(y => y.id !== id && y.ppl === x.ppl)).slice(0, 2); if (others.length < 2) return null;
    const opts = P.shuffle([{ tx: x.s, ok: 1 }, ...others.map(o => ({ tx: o.s }))]);
    return { t: 'p1', key: `p1|${id}|t`, img: `img/p1/${id}.jpg`, opts, a: opts.findIndex(o => o.ok), ex: `Câu tả đúng: ${x.s}${x.v ? ' - ' + x.v : ''}`, ask: 'Câu nào tả đúng tranh?' }; }
  return P.tok.build(key);
};

MON.pool = pool; MON.buildQ = buildQ;
/* ================= Sổ quái ================= */
P.route(/^\/quai$/, view => {
  S().monSeen = 1; P.save();
  const wk = MON.weekly(), tr = S().traps || {};
  const card = code => { const m = MON.LIST[code], s = st(code), mx = MON.maxHp(code), t = tr[code] || { seen: 0, caught: 0 };
    return `<a class="moncard ${code === wk ? 'weekly' : ''}" href="#/quai/${code}" style="--mc:${m.col};--md:${m.dk}">${code === wk ? '<span class="wk">👑 Quái của tuần</span>' : ''}
      <div class="mc-pic">${MON.svg(code, 86)}</div><b>${esc(m.name)}</b><div class="stars">${MON.starHtml(s.star)}</div>
      <div class="hpbar sm"><i style="width:${s.hp / mx * 100}%"></i><span>${s.hp}/${mx}</span></div><small>Né ${t.caught} - dính ${t.seen - t.caught}</small></a>`; };
  view.innerHTML = `<div class="page">${M().topbar()}<div class="monhead"><div><div class="kicker">Săn quái bẫy</div><h1>${esc(MON.title())}</h1><div class="small muted">${MON.stars()}/24 ★ - Né bẫy ở đâu cũng làm quái mất máu</div></div><div class="bigstar">★<b>${MON.stars()}</b></div></div>
    <a class="weekbanner" href="#/quai/${wk}" style="--mc:${MON.LIST[wk].col};--md:${MON.LIST[wk].dk}">${MON.svg(wk, 96)}<div><small>👑 QUÁI CỦA TUẦN - lừa bạn nhiều nhất</small><b>${esc(MON.LIST[wk].name)}</b><span>${esc(MON.LIST[wk].lore)}</span><em>Hạ trong tuần này: x2 xu</em></div></a>
    <div class="mongrid">${CODES.map(card).join('')}</div>
    <p class="small faint center">Đánh thắng thì thuần hoá (tối đa ★★★). Thua thì quái giữ nguyên máu, quay lại đánh nốt.</p></div>`;
});

/* ================= Đấu trường ================= */
P.route(/^\/quai\/(\w+)$/, (view, code) => {
  const m = MON.LIST[code]; if (!m) return P.go('#/quai');
  const s = st(code); if (s.hp <= 0) s.hp = MON.maxHp(code);
  const mx = MON.maxHp(code), weekly = code === MON.weekly();
  let hearts = 3, combo = 0, used = new Set(), q = null, shown = 0, busy = false, dead = false, hits = 0;
  document.body.classList.add('infeed'); inBattle = true;
  view.innerHTML = `<div class="arena" style="--mc:${m.col};--md:${m.dk}">
    <div class="ar-top"><button class="x" data-x aria-label="Thoát">✕</button><div class="ar-name"><b>${esc(m.name)}</b><span class="stars">${MON.starHtml(s.star)}</span></div><div class="hearts"></div></div>
    <div class="ar-stage"><div class="ar-mon">${MON.svg(code, 120)}</div><div class="dmgs"></div></div>
    <div class="hpbar big"><i></i><span></span></div>
    <div class="ar-meta"><span class="ar-combo"></span><span class="ar-move">Chiêu: ${esc(m.move)}</span></div>
    <div class="ar-q card"></div></div>`;
  const monEl = $('.ar-mon', view), hpI = $('.hpbar i', view), hpT = $('.hpbar span', view), qEl = $('.ar-q', view), heartsEl = $('.hearts', view), dm = $('.dmgs', view), comboEl = $('.ar-combo', view), arena = $('.arena', view);
  const draw = (state = 'idle') => { monEl.innerHTML = MON.svg(code, 120, state); hpI.style.width = Math.max(0, s.hp / mx * 100) + '%'; hpT.textContent = `${Math.max(0, s.hp)} / ${mx}`; heartsEl.textContent = '❤️'.repeat(hearts) + '🖤'.repeat(3 - hearts); hpI.parentNode.classList.toggle('low', s.hp / mx < .3); };
  const pop = (txt, cls) => { const d = document.createElement('b'); d.className = 'dmg ' + cls; d.textContent = txt; d.style.left = (40 + Math.random() * 20) + '%'; dm.appendChild(d); setTimeout(() => d.remove(), 900); };
  const nextQ = () => {
    if (dead) return; busy = false;
    let k = null; const pl = pool(code); for (let i = 0; i < 25; i++) { const c = P.pick(pl); if (!used.has(c)) { k = c; break; } } k = k || P.pick(pl); used.add(k);
    q = buildQ(k); if (!q) return nextQ();
    qEl.innerHTML = `${q.img ? `<img class="ar-img" src="${q.img}" alt="">` : ''}${q.t === 'para' ? `<div class="said sm"><small>Bài nghe nói:</small><b>${esc(q.said)}</b></div>` : ''}${q.t === 'voc' ? `<div class="ar-w">${esc(q.w)} <small>${esc(q.ipa || '')}</small></div>` : ''}${q.t === 'p5x' ? `<div class="ar-s">${esc(q.q).replace(/_{2,}/, '<u>&nbsp;?&nbsp;</u>')}</div>` : ''}
      ${q.lines ? `<div class="ar-listen"><button class="play sm" data-rep>🔊</button><span class="subt ${S().settings.cc ? 'on' : ''}">${esc(q.sub || '')}</span>${q.t === 'p2x' ? '<button class="mini-cc" data-cc>Hiện chữ</button>' : ''}</div>` : ''}
      <div class="ar-ask">${esc(q.ask)}</div><div class="ar-opts">${q.opts.map((o, j) => `<button data-o="${j}"><b>${'ABCD'[j]}</b><span>${esc(o.tx)}</span></button>`).join('')}</div><div class="ar-res"></div>`;
    $$('[data-o]', qEl).forEach(b => b.onclick = () => answer(+b.dataset.o, b));
    const rp = $('[data-rep]', qEl); if (rp) rp.onclick = () => P.audio.play(q.lines);
    const cc = $('[data-cc]', qEl); if (cc) cc.onclick = () => { $('.subt', qEl).classList.add('on'); cc.remove(); };
    if (q.lines) P.audio.play(q.lines); shown = Date.now();
  };
  const answer = (j, btn) => {
    if (busy || dead || !q) return; busy = true; P.audio.stop();
    const ok = j === q.a, ms = Date.now() - shown;
    D().grade(q.key, ok ? 'ok' : 'bad'); G().log(q.t, ok, ms); G().trap(code, ok);
    $$('[data-o]', qEl).forEach(b => { const k = +b.dataset.o; b.disabled = true; if (k === q.a) b.classList.add('right'); else if (k === j) b.classList.add('wrong'); if (q.opts[k].why) b.insertAdjacentHTML('beforeend', `<em>${esc(q.opts[k].why)}</em>`); });
    if (ok) {
      combo++; hits++; const crit = ms < 5000 || combo >= 4, dmg = 20 + (crit ? 12 : 0) + Math.min(15, (combo - 1) * 3);
      s.hp = Math.max(0, s.hp - dmg); P.save(); draw('hit'); monEl.classList.remove('shake'); void monEl.offsetWidth; monEl.classList.add('shake');
      pop(`-${dmg}`, crit ? 'crit' : ''); if (crit) pop('CHÍ MẠNG!', 'critw'); P.sfx(crit ? 'crit' : 'hit'); P.buzz(crit ? [20, 30, 40] : 25); M().combo(combo);
      comboEl.textContent = combo >= 2 ? `🔥 Combo ${combo}` : '';
      G().addXp(10); P.S().sinceChest++;
      setTimeout(() => draw(), 380);
      if (s.hp <= 0) return win();
      $('.ar-res', qEl).innerHTML = `<div class="okline">✓ Né được chiêu ${esc(m.move)}!</div>`; setTimeout(nextQ, 1100);
    } else {
      combo = 0; comboEl.textContent = ''; hearts--; s.hp = Math.min(mx, s.hp + 8); P.save();
      monEl.classList.remove('atk'); void monEl.offsetWidth; monEl.classList.add('atk'); arena.classList.remove('hurt'); void arena.offsetWidth; arena.classList.add('hurt');
      P.sfx('bad'); P.buzz(80); pop('+8', 'heal'); draw();
      const tr = D().TRAPS[code];
      $('.ar-res', qEl).innerHTML = `<div class="badline">💥 ${esc(m.name)} dùng ${esc(m.move)}!</div><div class="trapl">${tr.icon} ${esc(tr.tip)}</div><div class="exl">${esc(q.ex || '')}</div>${hearts > 0 ? '<button class="btn pri wide" data-go>Đánh tiếp ⚔️</button>' : ''}`;
      if (hearts <= 0) return lose();
      $('[data-go]', qEl).onclick = nextQ;
    }
  };
  const win = () => {
    dead = true; inBattle = false; draw('ko'); monEl.classList.add('ko'); P.sfx('level'); P.buzz([40, 40, 80]);
    const up = s.star < 3; if (up) s.star++; s.wins++; s.hp = MON.maxHp(code);
    const coins = (60 + 40 * s.star) * (weekly ? 2 : 1); M().coin(coins); G().addXp(50); M().ev('mon', 1); P.save(); M().checkAch();
    const it = up && Math.random() < .35 ? M().giveItem() : null;
    setTimeout(() => {
      const sh = P.sheet(`<div class="chest open capture" style="--mc:${m.col}"><div class="cap-rays"></div>${MON.svg(code, 140)}<h2>${up ? `Thuần hoá ${esc(m.name)}! ${'★'.repeat(s.star)}` : `Hạ ${esc(m.name)} lần nữa!`}</h2>
        <p>Bạn đã né ${hits} chiêu ${esc(m.move)} liền tay.</p><div class="chips"><span class="chip">🪙 +${coins}${weekly ? ' (x2 quái tuần)' : ''}</span><span class="chip">⭐ +50</span>${it ? `<span class="chip">🎁 ${esc(it.name)}</span>` : ''}</div>
        <p class="small muted">Danh hiệu: <b>${esc(MON.title())}</b> - ${MON.stars()}/24 ★</p>${P.saga ? `<div class="sagarow">${P.saga.chip()}</div>` : ''}<button class="btn pri wide big" data-close>Săn con khác ▶</button><button class="btn wide" data-sh>📤 Khoe</button></div>`, { cls: 'center', onClose: () => P.go('#/quai') });
      $('[data-sh]', sh.el).onclick = async () => { const txt = `Mình vừa ${up ? 'thuần hoá' : 'hạ'} ${m.name} ${'★'.repeat(s.star)} trong TOOEZ Play 🐾 (${m.lore})`; try { if (navigator.share) { await navigator.share({ text: txt, url: location.href.split('#')[0] }); return; } } catch (e) { return; } try { await navigator.clipboard.writeText(txt); P.toast('Đã chép!'); } catch (e) {} };
    }, 700);
  };
  const lose = () => {
    dead = true; inBattle = false; s.loss++; P.save();
    setTimeout(() => {
      const sh = P.sheet(`<div class="chest open">${MON.svg(code, 110)}<h2>${esc(m.name)} còn ${s.hp} máu</h2><p>${s.hp / mx < .35 ? '😤 Suýt nữa là hạ được rồi!' : 'Quái giữ nguyên máu. Né bẫy ở Lướt cũng làm nó yếu đi.'}</p><button class="btn pri wide big" data-again>Đánh lại ⚔️</button><a class="btn wide" href="#/tok" data-close>Đi Lướt cho quái yếu bớt</a></div>`, { cls: 'center', sticky: true });
      $('[data-again]', sh.el).onclick = () => { sh.close(); P.render(); };
    }, 600);
  };
  $('[data-x]', view).onclick = () => { if (s.hp / mx < .4 && !dead) { const sh = P.sheet(`<div class="chest open">${MON.svg(code, 100)}<h2>Quái chỉ còn ${s.hp} máu!</h2><p>Thêm vài câu nữa là hạ được.</p><button class="btn pri wide big" data-close>Đánh nốt ⚔️</button><button class="btn wide" data-q>Thôi</button></div>`, { cls: 'center' }); $('[data-q]', sh.el).onclick = () => { sh.close(); P.go('#/quai'); }; return; } P.go('#/quai'); };
  P.leave = () => { inBattle = false; dead = true; document.body.classList.remove('infeed'); P.audio.stop(); };
  draw(); nextQ();
});
/* thành tựu riêng */
M().ACH.push(
  ['mon1', '👾', 'Bắt quái đầu tiên', 'Thuần hoá 1 con quái', () => MON.stars() >= 1, 60],
  ['pig', '🐷', 'Đập heo', 'Đập heo đất lần đầu', s => (s.cnt.pig || 0) >= 1, 30],
);
})();
