/* TOOEZ Play - Lướt kiểu TikTok: clip dọc toàn màn hình, vuốt lên là clip mới, không có điểm dừng.
   Mỗi clip là một câu TOEIC nhỏ (nghe, nhìn tranh, đoán nghĩa, nghe nhầm, Part 5, cảnh hội thoại),
   xen giữa là clip mẹo của Tooez, rương bất ngờ, thử thách "đúng 3 câu liền". Nút bên phải: thích, giải thích, lưu, nghe lại, chia sẻ.
   Combo 8 câu đúng liền: FEVER x2 điểm x3 xu trong 25 giây. Học thật: câu sai quay lại sau 4-6 clip, câu đến hạn ôn được ưu tiên. */
'use strict';
(() => {
const { $, $$, esc } = P;
const D = () => P.deck, G = () => P.game, M = () => P.meta, C = () => window.CARDS;
const T = (P.tok = {});
const TYPES = ['p2x', 'p1', 'snd', 'para', 'voc', 'p5x', 'sc', 'mcq', 'p7'];
const LOOK = {
  p2x: { ic: '🎧', name: 'Bẫy Part 2', tags: '#part2 #hỏiđáp #bẫy', cap: 'Nghe câu hỏi, chọn câu đáp hợp. Đừng để bị lừa nha.' },
  p1: { ic: '📸', name: 'Ảnh này nói gì?', tags: '#part1 #tranh', cap: 'Nghe câu tả, đúng hay sai?' },
  snd: { ic: '👂', name: 'Nghe kỹ: từ nào?', tags: '#nghenhầm #phátâm', cap: 'Từ này nghe giống mấy từ khác lắm đó.' },
  para: { ic: '🔁', name: 'Đề nói kiểu khác', tags: '#paraphrase #part7', cap: 'Bài nói một kiểu, đáp án viết kiểu khác. Tìm cặp cùng nghĩa.' },
  voc: { ic: '📚', name: 'Từ này nghĩa gì?', tags: '#từvựng #toeic', cap: '3 giây thôi, đoán nhanh!' },
  p5x: { ic: '✏️', name: 'Điền 1 từ', tags: '#part5 #ngữpháp', cap: 'Nhìn 4 đáp án trước, đoán dạng câu.' },
  sc: { ic: '🎬', name: 'Phim ngắn 30 giây', tags: '#part3 #part4 #hộithoại', cap: 'Nghe đoạn hội thoại rồi trả lời.' },
  mcq: { ic: '🪤', name: 'Né bẫy', tags: '#bẫy #paraphrase', cap: 'Đáp án đúng nói lại ý, đáp án bẫy lặp lại chữ.' },
  p7: { ic: '📄', name: 'Đọc nhanh Part 7', tags: '#part7 #đọchiểu', cap: 'Đọc câu hỏi trước, rồi quét bài tìm bằng chứng.' },
};
const MEMES = [
  ['POV: đề hỏi "Where is..." và bạn chọn đáp án có y chang từ trong câu hỏi', 'Bẫy lặp từ 🪞 Đáp án lặp từ của câu hỏi thường là bẫy.'],
  ['POV: tranh không có ai mà câu tả "is being cleaned"', '"is being + V3" cần có người đang làm. Không người → gần như chắc chắn sai.'],
  ['Khi bạn nghe "copy" mà não load ra "coffee" ☕', 'Bẫy gần âm 👂 Nghe cả câu, đừng bắt mỗi một từ.'],
  ['"Why don\'t we grab lunch?" không phải hỏi lý do đâu nha', 'Đây là lời rủ. Đáp "Sounds good" mới hợp.'],
  ['Hỏi "A hay B?" mà trả lời "Yes" là toang', 'Câu hỏi lựa chọn không trả lời bằng Yes/No.'],
  ['Mẹo Part 3-4 mà ít ai làm', 'Đọc trước câu hỏi trong lúc audio đọc hướng dẫn. Biết cần nghe gì là thắng một nửa.'],
  ['Part 7: câu NOT true là câu bẫy thời gian', 'Gạch 3 đáp án tìm thấy trong bài. Cái còn lại là đáp án.'],
  ['Đáp án đúng hiếm khi dùng lại y từ trong bài', 'Nó nói lại ý bằng từ khác (paraphrase). Luyện nhận cặp cùng nghĩa là lên điểm nhanh nhất.'],
  ['Part 5: đừng dịch cả câu!', 'Nhìn 4 đáp án trước: cùng gốc từ khác đuôi → câu từ loại, làm trong 5 giây.'],
  ['Không chắc thì sao?', 'Chọn tạm, đi tiếp. Mắc kẹt 1 câu là mất 3 câu sau.'],
  ['Sự thật: sai rồi mới nhớ lâu', 'Câu bạn sai sẽ quay lại đúng lúc sắp quên. Đó là cách não lưu từ vào bộ nhớ dài.'],
  ['Tooez nhắc: uống ngụm nước đi 💧', 'Não thiếu nước là nghe kém liền. Xong rồi lướt tiếp nè.'],
  ['"Has the meeting been rescheduled?" → "It\'s in room B"', 'Hỏi có-không mà đáp chỗ: lạc đề 🎈 Nghe câu hỏi hỏi gì trước đã.'],
  ['Mẹo tranh Part 1', 'Tả người: nhìn tay họ đang làm gì. Tả vật: nhìn vị trí (on, next to, against).'],
];
// ---- dựng dữ liệu câu hỏi từ khóa thẻ
const shortVi = v => String(v || '').split(/[;,(]/)[0].trim();
const build = key => {
  const [t, id, v] = key.split('|'), c = C();
  try {
    if (t === 'p2x') { const x = c.P2.find(y => y.id === id); if (!x) return null;
      const tr = P.pick([0, 1, 2].filter(j => j !== x.a).map(j => D().trapOf(x.why[j]))) || 'off';
      return { t, key, lines: [['Q', x.q]], sub: x.q, subv: x.qv, opts: x.o.map((o, j) => ({ tx: o, why: x.why[j] || '', trap: j === x.a ? null : D().trapOf(x.why[j]) })), a: x.a, ex: x.ex, trap: tr, ask: 'Câu đáp nào hợp?' }; }
    if (t === 'p1') { const k = D().make(key); if (!k) return null; return { t, key, bin: 1, truth: k.truth, img: k.img, lines: k.lines, sub: k.ans, subv: k.ansv, right: k.right, ex: k.why, trap: k.trap, ask: 'Câu này tả đúng tranh không?' }; }
    if (t === 'snd') { const x = c.SND.find(y => y.id === id); if (!x) return null; const opts = P.shuffle(x.o.map((o, j) => ({ tx: o, ok: j === x.a })));
      return { t, key: `snd|${id}|${x.a}`, lines: [[x.role || 'W', x.w || x.o[x.a]]], opts, a: opts.findIndex(o => o.ok), ex: x.ex, trap: 'sound', ask: 'Bạn nghe thấy từ nào?', nosub: 1 }; }
    if (t === 'para') { const x = c.PARA.find(y => y.id === id); if (!x) return null; const pool = P.shuffle(c.PARA.filter(o => o.c !== x.c && o.b !== x.b)).slice(0, 2);
      const opts = P.shuffle([{ tx: x.b, ok: 1 }, ...pool.map(o => ({ tx: o.b }))]); return { t, key: `para|${id}|t`, said: x.a, opts, a: opts.findIndex(o => o.ok), ex: `“${x.a}” = “${x.b}”`, trap: 'para', ask: 'Đáp án sẽ viết thế nào?' }; }
    if (t === 'voc') { const x = c.VOC.find(y => y.id === id); if (!x) return null; const right = shortVi(x.vi);
      let pool = c.VOC.filter(o => o.id !== x.id && o.pos === x.pos && !D().closeVi(o.vi, x.vi) && (o.g === x.g || o.p === x.p)); if (pool.length < 2) pool = c.VOC.filter(o => !D().closeVi(o.vi, x.vi));
      const ds = []; for (const o of P.shuffle(pool)) { const v = shortVi(o.vi); if (v && !ds.some(d => D().closeVi(d, v))) ds.push(v); if (ds.length >= 2) break; }
      const opts = P.shuffle([{ tx: right, ok: 1 }, ...ds.map(d => ({ tx: d }))]); return { t, key: `voc|${id}|t`, w: x.w, ipa: x.ipa, pos: x.pos, lines: [['W', x.w]], opts, a: opts.findIndex(o => o.ok), ex: x.ex ? `${x.w} = ${x.vi} - ${x.ex}` : `${x.w} = ${x.vi}`, trap: 'word', ask: 'Nghĩa là gì?', nosub: 1 }; }
    if (t === 'p5x') { const x = c.P5.find(y => y.id === id); if (!x) return null; return { t, key, q: x.q, qv: x.qv, opts: x.o.map(o => ({ tx: o })), a: x.a, ex: x.ex, trap: 'gram', ask: 'Chọn từ điền vào chỗ trống' }; }
    if (t === 'sc') { const s = c.SC.find(y => y.id === id), q = s && s.qs[+v]; if (!q) return null; return { t, key, lines: s.lines, part: s.part, q: q.q, qv: q.qv, opts: q.o.map(o => ({ tx: o })), a: q.a, ex: q.ex, ask: q.q }; }
    if (t === 'mcq') { const x = (c.MCQ || []).find(y => y.id === id); if (!x) return null; const nghe = x.how === 'nghe';
      const tr = x.kind === 'para' ? 'para' : x.kind === 'syn' ? 'word' : x.kind === 'p6lab' ? 'gram' : 'off';
      return { t, key, ctx: x.ctx, how: x.how, lines: nghe ? [['W', x.ctx]] : null, sub: nghe ? x.ctx : '', opts: x.o.map((o, j) => ({ tx: o, why: x.why[j] || '' })), a: x.a, ex: x.ex, trap: tr, ask: x.q, skill: x.skill }; }
    if (t === 'p7') { const s = (c.P7 || []).find(y => y.id === id), q = s && s.qs[+v]; if (!q) return null;
      return { t, key, doc: s.doc, title: s.title, ev: q.ev, qn: `${+v + 1}/${s.qs.length}`, opts: q.o.map((o, j) => ({ tx: o, why: q.why[j] || '' })), a: q.a, ex: q.ex, ask: q.q, qv: q.qv }; }
  } catch (e) { return null; }
  return null;
};
const who = r => (/^(W|S|Q|K)$/.test(r) ? '👩' : '👨');
const words = s => esc(s).split(' ').map((w, i) => `<span style="--d:${(i * 0.32).toFixed(2)}s">${w}</span>`).join(' ');
// ---- HTML từng loại clip
const quizHtml = (q, i) => {
  const L = LOOK[q.t] || {}, cc = P.S().settings.cc;
  let mid = '';
  if (q.t === 'p2x') mid = `<div class="bigq">🙋 <span class="subt ${cc ? 'on' : ''}">${words(q.sub)}</span><span class="wave">▂▅▇▅▃▆▂</span></div>`;
  else if (q.t === 'p1') mid = `<img class="p1img" src="${q.img}" alt="Tranh Part 1" ${i > 1 ? 'loading="lazy" ' : ''}decoding="async"><div class="subt big ${cc ? 'on' : ''}">${words(q.sub)}</div><span class="wave">▂▅▇▅▃▆▂</span>`;
  else if (q.t === 'snd') mid = `<div class="ear">👂</div><span class="wave on">▂▅▇▅▃▆▂</span>`;
  else if (q.t === 'para') mid = `<div class="said"><small>Bài nghe nói:</small><b>${esc(q.said)}</b></div>`;
  else if (q.t === 'voc') mid = `<div class="wbig">${esc(q.w)}</div><div class="wipa">${esc(q.ipa || '')} - ${esc(q.pos || '')}</div>`;
  else if (q.t === 'p5x') mid = `<div class="p5s">${esc(q.q).replace(/_{2,}/, '<u>&nbsp;?&nbsp;</u>')}</div>`;
  else if (q.t === 'sc') mid = `<div class="chat">${q.lines.map(([r, tx], j) => `<div class="bub ${/^(W|S|Q|K)$/.test(r) ? 'l' : 'r'}" data-l="${j}"><span>${who(r)}</span><p><span class="subt ${cc ? 'on' : ''}">${esc(tx)}</span><span class="wave">▂▅▇▅▃▆▂▅</span></p></div>`).join('')}</div>`;
  else if (q.t === 'mcq') mid = q.how === 'nghe' ? `<div class="bigq">🔊 <span class="subt ${cc ? 'on' : ''}">${words(q.sub)}</span><span class="wave">▂▅▇▅▃▆▂</span></div>` : q.ctx ? `<div class="said doc"><small>${q.how === 'kw' ? 'Bạn nghe thấy:' : q.skill ? esc(q.skill) : 'Đọc đoạn này:'}</small><b>${esc(q.ctx).replace(/\[ \? \]/g, '<u>&nbsp;?&nbsp;</u>')}</b></div>` : '';
  else if (q.t === 'p7') mid = `<div class="p7doc"><div class="p7h">📄 ${esc(q.title)} - câu ${q.qn}</div><div class="p7b">${q.doc}</div></div>`;
  const opts = q.bin ? `<div class="polls two"><button data-b="1">✅ Đúng</button><button data-b="0">❌ Sai</button></div>`
    : `<div class="polls">${q.opts.map((o, j) => `<button data-o="${j}"><b>${q.opts.length === 3 && q.t === 'p2x' ? 'ABC'[j] : 'ABCD'[j]}</b><span>${esc(o.tx)}</span></button>`).join('')}</div>`;
  return `<section class="clip k-${q.t}" data-i="${i}">${q.img ? `<div class="cbg" style="background-image:url('${q.img}')"></div>` : '<div class="cbg"></div>'}
    <div class="cmain"><div class="ctagrow"><div class="ctag">${L.ic} ${esc(L.name)}</div><button class="betchip" data-bet hidden>🎲 Tất tay ${P.meta.BET}🪙 → ăn ${P.meta.BET * 3}🪙</button></div>${mid}<div class="cask">${esc(q.ask)}</div>${opts}<div class="cres"></div></div>
    ${rail(q)}<div class="cap"><b>@tooez</b> - ${esc(L.cap)}<div class="tags">${L.tags}</div><div class="music">♫ Tooez FM - giọng đọc chuẩn Mỹ</div></div><div class="cnext"></div><div class="cprog"><i></i></div><div class="tapplay" hidden>▶ Chạm để nghe</div></section>`;
};
const rail = q => `<aside class="rail"><button data-like aria-label="Thích"><span>${P.S().liked.includes(q.key) ? '❤️' : '🤍'}</span><small>Thích</small></button>
  <button data-ex aria-label="Giải thích"><span>💬</span><small>Giải thích</small></button><button data-save aria-label="Lưu"><span>🔖</span><small>Ôn lại</small></button>
  ${q.lines ? '<button data-rep aria-label="Nghe lại"><span>🔁</span><small>Nghe lại</small></button>' : ''}<button data-share aria-label="Chia sẻ"><span>↗️</span><small>Thách bạn</small></button><button data-bad aria-label="Báo câu sai"><span>🚩</span><small>Câu sai?</small></button>
  <div class="disc">${P.game.cat(44, P.S().equip, 'idle')}</div><div class="tzsay" hidden></div></aside>`;
const memeHtml = (m, i) => `<section class="clip k-meme" data-i="${i}"><div class="cbg"></div><div class="cmain"><div class="ctag">💡 Tooez kể</div>${P.art(i % 2 ? 'peek' : 'wave', 170, 'bob')}<h2 class="ctitle">${esc(m[0])}</h2><p class="cbody">${esc(m[1])}</p></div>
  <div class="cap"><b>@tooez</b> - mẹo nhỏ, điểm to<div class="tags">#meothi #toeic</div></div><div class="cnext"></div><div class="cprog"><i></i></div></section>`;
const adHtml = i => `<section class="clip k-ad" data-i="${i}"><div class="cbg"></div><div class="cmain">${P.ad('tok')}<p class="adskip">Clip quảng cáo - vuốt lên để lướt tiếp ↑</p></div><div class="cnext"></div></section>`;
const chestHtml = i => `<section class="clip k-chest" data-i="${i}"><div class="cbg"></div><div class="cmain"><div class="ctag">🎁 Bất ngờ!</div><button class="bigchest" data-chest>🎁</button><h2 class="ctitle">Rương bí ẩn rơi xuống feed của bạn</h2><p class="cbody">Chạm để mở. Trả lời đúng càng nhiều, rương rơi càng hay.</p><div class="cres"></div></div><div class="cnext"></div></section>`;
const challHtml = i => `<section class="clip k-chal" data-i="${i}"><div class="cbg"></div><div class="cmain"><div class="ctag">⚡ Thử thách</div>${P.art('love', 150, 'bob')}<h2 class="ctitle">Đúng 3 câu liền tiếp theo</h2><p class="cbody">Nhận ngay một rương. Sai 1 câu là trượt. Dám không?</p><button class="btn pri big" data-accept>Chơi luôn! 💪</button><div class="cres"></div></div><div class="cnext"></div></section>`;
T.build = k => build(k);
const peekLabel = n => !n ? '' : n.kind === 'quiz' ? `Tiếp theo: ${LOOK[n.q.t].ic} ${LOOK[n.q.t].name}${P.S().cards[n.q.key] && P.S().cards[n.q.key].b === 0 && P.S().cards[n.q.key].n ? ' - 🔥 câu bạn từng sai' : ''}` : n.kind === 'chest' ? 'Tiếp theo: 🎁 ???' : n.kind === 'chal' ? 'Tiếp theo: ⚡ thử thách' : n.kind === 'ad' ? 'Tiếp theo: 📢 quảng cáo' : 'Tiếp theo: 💡 mẹo của Tooez';

// nội dung dài hơn màn hình: thu nhỏ dần cho vừa; vẫn không vừa thì cho cuộn trong clip
// chừa đúng chỗ cho dòng chú thích @tooez ở đáy để nội dung căn giữa phần còn lại, không bị đè
const fit = el => { const cm = el.querySelector('.cmain'); if (!cm) return; const over = () => cm.scrollHeight > cm.clientHeight + 4;
  const cap = el.querySelector('.cap');
  if (cap && !el.classList.contains('tall')) { const r = cap.getBoundingClientRect(), er = el.getBoundingClientRect(); cm.style.paddingBottom = Math.ceil(er.bottom - r.top + 20) + "px"; }
  if (over()) { el.classList.add('tall'); cm.style.paddingBottom = ''; if (over()) el.classList.add('dense'); if (over()) el.classList.add('dense2'); } };
T.run = (view, tab = 'fy') => {
  const st = { clips: [], i: 0, combo: 0, best: 0, n: 0, ok: 0, used: new Set(), requeue: [], fever: 0, chal: null, active: -1, t0: Date.now(), lastTick: Date.now(), memeI: Math.floor(Math.random() * MEMES.length) };
  const s = P.S(); if (s.settings.cc === undefined) s.settings.cc = 0;
  const tabs = [['fy', 'Cho bạn'], ['on', `Đang ôn${D().due().length ? ' - ' + D().due().length : ''}`], ['tim', 'Đã thích']];
  view.innerHTML = `<div class="tok"><div class="tok-top"><a class="x" href="#/" aria-label="Về nhà">✕</a><a class="x tmenu" href="#/them" aria-label="Trò khác">☰</a><nav>${tabs.map(([k, n]) => `<a class="${k === tab ? 'on' : ''}" href="#/tok/${k}">${n}</a>`).join('')}</nav>
    ${M().golden() ? '<span class="goldpill">⏰ x2</span>' : ''}<button class="cc ${s.settings.cc ? 'on' : ''}" data-cc aria-label="Phụ đề">CC</button><span class="tb-chip coinc">🪙 <b>${P.fmt(s.coins)}</b></span></div>
    <div class="tok-saga">${P.saga ? P.saga.chip() : ''}</div><div class="tok-combo" hidden></div><div class="tok-scroll"></div><div class="tok-fx"></div></div>`;
  const box = $('.tok-scroll', view), fx = $('.tok-fx', view), comboEl = $('.tok-combo', view);
  document.body.classList.add('infeed', 'tokmode');
  // ---- nguồn clip theo tab
  const nextKey = () => {
    const rq = st.requeue.find(r => r.at <= st.i); if (rq) { st.requeue = st.requeue.filter(r => r !== rq); return rq.key; }
    if (tab === 'tim') { const L = P.S().liked.filter(k => !st.used.has(k)); return L.length ? P.pick(L) : null; }
    if (tab === 'on') { const due = D().due().filter(k => TYPES.includes(k.split('|')[0]) && !st.used.has(k)); return due.length ? P.pick(due) : null; }
    return D().next({ types: TYPES, used: st.used });
  };
  const make = () => {
    const i = st.i;
    if (P.tokFirst) { const k = P.tokFirst; P.tokFirst = null; st.used.add(k); const q = build(k); if (q) return { kind: 'quiz', q }; }
    if (tab === 'fy') {
      if (i > 10 && i % 18 === 14) return { kind: 'ad' };
      if (i > 2 && G().chestDue() && !st.clips.some(c => c.kind === 'chest' && !c.done)) return { kind: 'chest' };
      if (i > 0 && i % 7 === 4) return { kind: 'meme', m: MEMES[(st.memeI++) % MEMES.length] };
      if (i > 8 && i % 13 === 9 && !st.chal) return { kind: 'chal' };
    }
    for (let k = 0; k < 6; k++) { const key = nextKey(); if (!key) break; st.used.add(key); const q = build(key); if (q) return { kind: 'quiz', q }; }
    return null;
  };
  const endHtml = () => `<section class="clip k-end"><div class="cbg"></div><div class="cmain">${P.art('love', 150)}<h2 class="ctitle">${tab === 'tim' ? (P.S().liked.length ? 'Hết clip đã thích rồi' : 'Chưa thích clip nào') : 'Ôn xong hết thẻ đến hạn! 🎉'}</h2><p class="cbody">${tab === 'tim' ? 'Thả tim (hoặc chạm 2 lần) vào clip hay để xem lại ở đây.' : 'Não bạn vừa được lưu file. Lướt tiếp để học cái mới nhé.'}</p><a class="btn pri big" href="#/tok/fy">Dành cho bạn ▶</a></div></section>`;
  const append = n => {
    for (let k = 0; k < n; k++) {
      const c = make(); if (!c) { if (!box.querySelector('.k-end')) box.insertAdjacentHTML('beforeend', endHtml()); return; }
      const idx = st.clips.length; c.idx = idx; st.clips.push(c); st.i++;
      box.insertAdjacentHTML('beforeend', c.kind === 'quiz' ? quizHtml(c.q, idx) : c.kind === 'meme' ? memeHtml(c.m, idx) : c.kind === 'ad' ? adHtml(idx) : c.kind === 'chest' ? chestHtml(idx) : challHtml(idx));
      const el = box.lastElementChild; c.el = el; wire(c); io.observe(el);
      requestAnimationFrame(() => fit(el)); el.querySelectorAll('.cmain img').forEach(im => { if (!im.complete) im.addEventListener('load', () => fit(el), { once: true }); });
      const prev = st.clips[idx - 1]; if (prev) $('.cnext', prev.el).textContent = peekLabel(c) + ' ↓';
      if (c.kind === 'quiz' && c.q.lines) P.audio.prefetch(c.q.lines);
    }
  };
  // ---- bật / tắt clip khi cuộn tới
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && e.intersectionRatio > 0.6) activate(+e.target.dataset.i); }), { root: box, threshold: [0.6] });
  let seenT = 0;
  const activate = i => {
    if (st.active === i || !st.clips[i]) return; st.active = i; P.audio.stop(); clearTimeout(seenT);
    const c = st.clips[i];
    if (i >= st.clips.length - 3) append(3);
    seenT = setTimeout(() => { if (!c.seen) { c.seen = 1; P.S().cnt.tok++; M().ev('tok'); } }, 1500);
    if (c.kind === 'quiz' && !c.done) { play(c); const bc = $('[data-bet]', c.el); if (bc) bc.hidden = !(st.combo >= 3 && P.S().coins >= M().BET && !c.bet); }
    if (c.kind === 'meme') P.sfx('tap');
  };
  const estMs = lines => lines.reduce((a, [, tx]) => a + 700 + String(tx).split(' ').length * 330, 0);
  const play = async c => {
    const el = c.el, q = c.q, bar = $('.cprog i', el);
    if (!q.lines) return ready(c);
    el.classList.add('playing'); bar.style.transition = 'none'; bar.style.width = '0'; void bar.offsetWidth; bar.style.transition = `width ${estMs(q.lines)}ms linear`; bar.style.width = '100%';
    const safety = setTimeout(() => ready(c), estMs(q.lines) + 6000);
    const ok = await P.audio.play(q.lines, j => { const b = $(`[data-l="${j}"]`, el); if (b) b.classList.add('show'); });
    clearTimeout(safety); el.classList.remove('playing');
    if (!ok && P.audio.blocked) { const tp = $('.tapplay', el); tp.hidden = false; tp.onclick = () => { tp.hidden = true; P.audio.blocked = false; play(c); }; $$('.bub', el).forEach(b => b.classList.add('show')); }
    if (st.active === c.idx || !ok) ready(c);
  };
  const ready = c => { if (c.ready) return; c.ready = Date.now(); c.el.classList.add('ready'); $$('.bub', c.el).forEach(b => b.classList.add('show')); requestAnimationFrame(() => fit(c.el)); };
  // ---- trả lời
  const answer = (c, pick) => {
    if (c.done) return; const q = c.q;
    if (!c.ready) ready(c);
    c.done = 1; P.audio.stop();
    const ok = q.bin ? (pick === 1) === q.truth : pick === q.a, ms = Date.now() - (c.ready || Date.now()), fast = ok && ms < 6000;
    st.n++; if (ok) st.ok++;
    const trapKey = !ok && !q.bin && q.opts && q.opts[pick] && q.opts[pick].trap ? q.opts[pick].trap : q.trap;
    D().grade(q.key, ok ? 'ok' : 'bad'); G().log(q.t, ok, ms); if (trapKey) G().trap(trapKey, ok);
    const el = c.el;
    if (q.bin) $$('[data-b]', el).forEach(b => { b.disabled = true; if ((+b.dataset.b === 1) === q.truth) b.classList.add('right'); else if (+b.dataset.b === pick) b.classList.add('wrong'); });
    else $$('[data-o]', el).forEach(b => { const j = +b.dataset.o; b.disabled = true; if (j === q.a) b.classList.add('right'); else if (j === pick) b.classList.add('wrong'); else b.classList.add('dim');
      if (q.opts[j].why) b.insertAdjacentHTML('beforeend', `<em>${esc(q.opts[j].why)}</em>`); });
    if (q.t === 'p7' && q.ev && q.ev.length) { const hit = q.ev.map(id => el.querySelector(`.p7b [data-ev="${id}"]`)).filter(Boolean); hit.forEach(h => h.classList.add('evhit')); const pb = el.querySelector('.p7b'); if (hit[0] && pb) pb.scrollTo({ top: Math.max(0, hit[0].offsetTop - 24), behavior: 'smooth' }); }
    const res = $('.cres', el);
    if (ok) {
      st.combo++; st.best = Math.max(st.best, st.combo); M().combo(st.combo);
      if (st.combo === 8 && !feverOn()) startFever();
      const fv = feverOn(), pts = G().star(q.t, true, ms, q) * (st.combo >= 5 ? 2 : 1) * (fv ? 2 : 1), coins = (fast ? 2 : 1) * (fv ? 3 : 1);
      const up = G().addXp(pts); P.S().sinceChest++; M().coin(coins, el.querySelector('.right') || el);
      P.sfx(st.combo % 5 === 0 ? 'combo' : 'ok'); P.buzz(15); burst(el.querySelector('.right') || el, fv ? 28 : 14);
      if (c.bet) { M().coin(M().BET * 3, el); P.sfx('gold'); }
      res.innerHTML = `<div class="okline">✓ ${P.pick(['Chuẩn!', 'Đỉnh!', 'Quá ghê!', 'Ngon!', 'Mắt thần!', 'Tai thính!'])} <b>${pts ? `+${pts}⭐` : '0⭐'} +${coins}🪙</b>${pts ? '' : ' <i>(chọn trước khi nghe hết)</i>'}${fast ? ' <i>⚡ nhanh</i>' : ''}${c.bet ? ` <b class="betwin">🎲 +${M().BET * 3}🪙</b>` : ''}</div><div class="exl">${esc(q.ex || '')}</div>`;
      react(el, st.combo >= 5 ? 'wow' : 'happy', st.combo >= 8 ? P.pick(['FEVER!!! 🔥', 'Không ai cản nổi!']) : st.combo >= 3 ? `Combo ${st.combo}! 😼` : P.pick(['Giỏi quá!', 'Đúng rồi!', 'Hehe dễ ợt', 'Tai thính ghê']));
      if (st.chal) { st.chal.have++; if (st.chal.have >= 3) { st.chal = null; setTimeout(() => M().chestSheet('Thử thách thành công!'), 600); } else P.toast(`⚡ Thử thách: ${st.chal.have}/3`, 1200); }
      if (up) levelUp(up);
      else if (P.S().settings.auto !== 0) setTimeout(() => { if (st.active === c.idx && !document.querySelector('.sheet-bg:not(.closing)')) next(); }, 1700);
    } else {
      if (c.bet) { M().coin(-M().BET); P.toast(`🎲 Mất ${M().BET}🪙 tiền cược`, 1400); }
      react(el, 'sad', st.combo >= 5 ? `Tiếc combo ${st.combo} quá 😿` : P.pick(['Không sao, nhớ bẫy này nha', 'Lần sau né được!', 'Hụt rồi 😿']));
      if (st.combo >= 5) P.toast(`💔 Mất combo ${st.combo}`, 1400); st.combo = 0; P.sfx('bad'); P.buzz(60); el.classList.add('shake');
      st.requeue.push({ key: q.key, at: st.i + P.rnd(3, 5) });
      const trap = trapKey ? D().TRAPS[trapKey] : null;
      res.innerHTML = `<div class="badline">✗ Chưa đúng. ${q.bin ? `Câu này <b>${q.truth ? 'ĐÚNG' : 'SAI'}</b>.` : ''}</div>${trap ? `<div class="trapl">${trap.icon} <b>${esc(trap.name)}</b>: ${esc(trap.tip)}</div>` : ''}<div class="exl">${esc(q.ex || '')}${q.bin && !q.truth && q.right ? `<br>Câu tả đúng: ${esc(q.right)}` : ''}</div><div class="swipehint">Câu này sẽ quay lại sau vài clip - vuốt lên ↑</div>`;
      if (st.chal) { st.chal = null; P.toast('Thử thách trượt rồi. Lần sau nha!', 1800); }
    }
    if (P.cloud && P.cloud.on) P.cloud.logAnswer(q.key, ok).then(stt => { const ln = P.cloud.statLine(stt); if (ln && res.isConnected) res.insertAdjacentHTML('beforeend', ln); });
    showCombo(); el.classList.add('answered');
    requestAnimationFrame(() => { fit(el); const cm = el.querySelector('.cmain'); if (cm && cm.scrollHeight > cm.clientHeight + 4) setTimeout(() => cm.scrollTo({ top: cm.scrollHeight, behavior: 'smooth' }), 250); });
    if (st.n === 6 && !P.S().onboard && P.onboardSheet) setTimeout(() => { if (!document.querySelector('.sheet-bg:not(.closing)')) P.onboardSheet(); }, 1900);
  };
  const next = () => { const c = st.clips[st.active + 1]; if (c) box.scrollTo({ top: c.el.offsetTop, behavior: 'smooth' }); };
  const prev = () => { const c = st.clips[st.active - 1]; if (c) box.scrollTo({ top: c.el.offsetTop, behavior: 'smooth' }); };
  const levelUp = lv => { P.sfx('level'); const sh = P.sheet(`<div class="chest open">${P.art('love', 150)}<h2>Lên cấp ${lv}!</h2><p class="muted">+${40 + lv * 10} 🪙${lv % 5 === 0 ? ' - 🎁 quà cho Tooez' : ''}</p><button class="btn pri wide" data-close>Lướt tiếp ▶</button></div>`, { cls: 'center', onClose: () => setTimeout(next, 200) }); };
  // ---- FEVER
  let feverT = 0;
  const feverOn = () => st.fever > Date.now();
  const startFever = () => { st.fever = Date.now() + 25000; view.querySelector('.tok').classList.add('fever'); P.sfx('gold'); P.buzz([30, 40, 30, 40, 60]); P.toast('🔥 FEVER! x2 điểm, x3 xu trong 25 giây', 2200);
    clearTimeout(feverT); feverT = setTimeout(() => { view.querySelector('.tok') && view.querySelector('.tok').classList.remove('fever'); showCombo(); }, 25000); };
  const showCombo = () => { comboEl.hidden = st.combo < 3 && !feverOn(); comboEl.innerHTML = `${feverOn() ? '🔥 FEVER ' : '🔥 '}${st.combo}${st.combo >= 5 ? ' <b>x2</b>' : ''}`; };
  // ---- hiệu ứng
  const burst = (el, n) => { const r = el.getBoundingClientRect(), cols = ['#6C4CF1', '#FF5C7A', '#FFC83D', '#22C7A9', '#4CC3FF'];
    for (let k = 0; k < n; k++) { const p = document.createElement('i'); p.className = 'cf'; p.style.background = cols[k % 5]; p.style.left = (r.left + r.width / 2) + 'px'; p.style.top = (r.top + r.height / 2) + 'px'; fx.appendChild(p);
      const a = Math.random() * 6.28, v = 50 + Math.random() * 110; p.animate([{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: `translate(${Math.cos(a) * v}px, ${Math.sin(a) * v + 90}px) rotate(${Math.random() * 600}deg)`, opacity: 0 }], { duration: 700 + Math.random() * 400, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => p.remove(); } };
  const heartPop = (x, y) => { const h = document.createElement('i'); h.className = 'hpop'; h.textContent = '❤️'; h.style.left = x + 'px'; h.style.top = y + 'px'; fx.appendChild(h); setTimeout(() => h.remove(), 900); };
  // ---- nút bên phải + chạm 2 lần để thích
  const like = (c, force) => {
    const s = P.S(), k = c.q ? c.q.key : null; if (!k) return; const has = s.liked.includes(k);
    if (has && force) return; if (has) s.liked = s.liked.filter(x => x !== k); else { s.liked.unshift(k); if (s.liked.length > 300) s.liked.pop(); s.cnt.likes++; M().ev('like'); P.sfx('tap'); }
    const b = $('[data-like] span', c.el); b.textContent = has ? '🤍' : '❤️'; b.parentNode.classList.toggle('pop', !has); P.save();
  };
  const wire = c => {
    const el = c.el;
    if (c.kind === 'quiz') {
      $$('[data-o]', el).forEach(b => b.onclick = () => answer(c, +b.dataset.o));
      $$('[data-b]', el).forEach(b => b.onclick = () => answer(c, +b.dataset.b));
      $('[data-like]', el).onclick = () => like(c);
      $('[data-bet]', el).onclick = e => { if (c.done) return; c.bet = !c.bet; e.currentTarget.classList.toggle('on', c.bet); e.currentTarget.textContent = c.bet ? `🎲 Đã cược ${M().BET}🪙! Chọn đi...` : `🎲 Tất tay ${M().BET}🪙 → ăn ${M().BET * 3}🪙`; P.sfx(c.bet ? 'whoosh' : 'tap'); P.buzz(20); };
      $('[data-ex]', el).onclick = () => explain(c);
      $('[data-save]', el).onclick = () => { const r = P.S().cards[c.q.key] || (P.S().cards[c.q.key] = { b: 0, due: 0, n: 0, ok: 0 }); r.b = Math.max(1, Math.min(r.b, 1)); r.due = Date.now() + 864e5; P.save(); $('[data-save] span', el).textContent = '✅'; P.toast('🔖 Mai câu này hiện lại ở tab Đang ôn'); };
      const rp = $('[data-rep]', el); if (rp) rp.onclick = () => { P.audio.play(c.q.lines, j => { const b = $(`[data-l="${j}"]`, el); if (b) b.classList.add('show'); }); };
      $('[data-share]', el).onclick = () => shareQ(c);
      $('[data-bad]', el).onclick = () => P.reportSheet(c.q.key, () => { el.classList.add('reported'); next(); });
      let lastTap = 0; el.addEventListener('click', e => { if (e.target.closest('button,a')) return; const t = Date.now(); if (t - lastTap < 320) { like(c, true); heartPop(e.clientX, e.clientY); } lastTap = t; });
    }
    if (c.kind === 'chest') $('[data-chest]', el).onclick = e => { if (c.done) return; c.done = 1; const r = G().openChest(); P.sfx('chest'); P.buzz([30, 30, 60]); burst(e.currentTarget, 30); e.currentTarget.classList.add('open'); e.currentTarget.textContent = '✨';
      $('.cres', el).innerHTML = `<div class="okline">${r.kind === 'item' ? `🎁 ${esc(r.item.name)} cho Tooez!` : r.kind === 'shield' ? '🛡️ +1 khiên giữ chuỗi' : r.kind === 'tip' ? '💡 ' + esc(r.tip) : `⭐ +${r.n} điểm`}</div><div class="swipehint">Vuốt lên ↑</div>`; };
    if (c.kind === 'chal') $('[data-accept]', el).onclick = e => { if (c.done) return; c.done = 1; st.chal = { have: 0 }; e.currentTarget.disabled = true; e.currentTarget.textContent = 'Bắt đầu! ↓'; setTimeout(next, 500); };
  };
  const explain = c => {
    if (!c.done) { P.toast('Trả lời trước rồi xem giải thích nhé 😼', 1600); return; }
    const q = c.q, tr = q.lines && q.t !== 'voc' && q.t !== 'snd' ? `<div class="lbl">Lời thoại</div>${q.lines.map(([r, tx]) => `<p class="en">${who(r)} ${esc(tx)}</p>`).join('')}` : '';
    P.sheet(`<h2>${LOOK[q.t].ic} Giải thích</h2>${q.subv ? `<p class="vi">${esc(q.subv)}</p>` : ''}${q.qv ? `<p class="vi">${esc(q.qv)}</p>` : ''}
      ${q.opts ? q.opts.map((o, j) => `<p class="${j === q.a ? 'en okc' : 'en'}">${j === q.a ? '✓' : '✗'} ${esc(o.tx)}${o.why ? ` <small class="muted">- ${esc(o.why)}</small>` : ''}</p>`).join('') : ''}
      <p>${esc(q.ex || '')}</p>${tr}<button class="btn wide" data-close>Đóng</button>`);
  };
  const shareQ = async c => { const L = LOOK[c.q.t], txt = `${L.ic} ${L.name}: câu TOEIC này mình ${c.done ? 'làm rồi' : 'đang làm'}, bạn thử không? 🐾`, url = location.href.split('#')[0] + '#/v/' + encodeURIComponent(c.q.key);
    try { if (navigator.share) { await navigator.share({ text: txt, url }); return; } } catch (e) { return; } try { await navigator.clipboard.writeText(txt + ' ' + url); P.toast('Đã chép link thách đấu!'); } catch (e) {} };
  // ---- Tooez phản ứng ngay bên cạnh
  const react = (el, mood) => { const d = $('.disc', el); if (d) { d.innerHTML = G().cat(44, P.S().equip, mood); d.classList.remove('jump'); void d.offsetWidth; d.classList.add('jump'); } };
  // ---- lăn chuột / bàn di chuột trên máy tính: mỗi lần lăn đúng 1 clip
  let wheelLock = 0, wheelAcc = 0;
  box.addEventListener('wheel', e => { if (e.ctrlKey) return;
    // nội dung clip dài hơn màn hình: lăn chuột cuộn nội dung trước, cuộn hết mới sang clip khác
    const sc = e.target.closest && (e.target.closest('.p7b') || e.target.closest('.cmain')); if (sc && sc.scrollHeight > sc.clientHeight + 4) { const down = e.deltaY > 0; if ((down && sc.scrollTop + sc.clientHeight < sc.scrollHeight - 2) || (!down && sc.scrollTop > 2)) return; }
    e.preventDefault(); if (Date.now() < wheelLock) return; wheelAcc += e.deltaY; if (Math.abs(wheelAcc) < 30) return; if (wheelAcc > 0) next(); else prev(); wheelAcc = 0; wheelLock = Date.now() + 550; }, { passive: false });
  // ---- thoát: nếu sắp xong mục tiêu thì mời làm nốt
  $('.tok-top .x', view).onclick = e => { e.preventDefault(); M().exitGuard(() => P.go('#/')); };
  // ---- phím tắt (máy tính)
  const key = e => {
    if (document.querySelector('.sheet-bg:not(.closing)') || e.target.closest('input,textarea')) return; const c = st.clips[st.active]; if (!c) return;
    if (e.key === 'ArrowDown' || e.key === 'j') { e.preventDefault(); next(); } else if (e.key === 'ArrowUp' || e.key === 'k') { e.preventDefault(); prev(); }
    else if (c.kind === 'quiz' && !c.done) { if (c.q.bin) { if (e.key === 'ArrowRight' || e.key === '1') answer(c, 1); if (e.key === 'ArrowLeft' || e.key === '2') answer(c, 0); }
      else if (/^[1-4a-dA-D]$/.test(e.key)) { const j = isNaN(+e.key) ? 'abcd'.indexOf(e.key.toLowerCase()) : +e.key - 1; if (j < c.q.opts.length) answer(c, j); } }
    if (e.key === 'l' && c.kind === 'quiz') like(c); if (e.key === ' ' && c.q && c.q.lines) { e.preventDefault(); P.audio.play(c.q.lines); }
  };
  document.addEventListener('keydown', key);
  $('[data-cc]', view).onclick = e => { const s2 = P.S(); s2.settings.cc = s2.settings.cc ? 0 : 1; P.save(); e.currentTarget.classList.toggle('on', !!s2.settings.cc); $$('.subt', view).forEach(x => x.classList.toggle('on', !!s2.settings.cc)); P.toast(s2.settings.cc ? 'Bật phụ đề' : 'Tắt phụ đề: luyện tai thật sự 👂', 1400); };
  const tick = setInterval(() => { const d = Date.now() - st.lastTick; st.lastTick = Date.now(); M().restCheck(d, () => P.go('#/')); }, 15000);
  P.leave = () => { io.disconnect(); clearInterval(tick); clearTimeout(feverT); clearTimeout(seenT); document.removeEventListener('keydown', key); document.body.classList.remove('infeed', 'tokmode'); P.audio.stop(); };
  append(4);
  if (!s.tokIntro) { s.tokIntro = 1; P.save(); P.sheet(`<div class="chest open">${P.art('wave', 150)}<h2>Lướt như TikTok</h2><div class="howto"><div>👆 <b>Vuốt lên</b>: clip tiếp theo</div><div>👉 Nghe xong thì <b>chọn đáp án</b></div><div>❤️ <b>Chạm 2 lần</b>: thích, xem lại ở tab Đã thích</div><div>🔥 <b>Đúng 8 câu liền</b>: FEVER x3 xu</div><div><b>CC</b> ở góc trên: bật / tắt phụ đề</div></div><button class="btn pri wide" data-close>Lướt thôi ▶</button></div>`, { cls: 'center' }); }
  else M().restReward();
};
P.route(/^\/tok(?:\/(fy|on|tim))?$/, (view, tab) => T.run(view, tab || 'fy'));
})();
