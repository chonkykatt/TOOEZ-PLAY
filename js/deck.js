/* TOOEZ Play - tạo thẻ, lịch ôn ngắt quãng, xếp hàng thẻ.
   Thẻ nhị phân (quẹt phải = hợp / đúng, quẹt trái = không hợp / sai) và thẻ 4 lựa chọn đúng format đề (cảnh hội thoại, Part 5, Part 2).
   Mỗi thẻ có khóa riêng để nhớ lịch ôn: hộp 0-5, ôn lại sau 0 / 1 / 3 / 7 / 14 / 30 ngày. */
'use strict';
(() => {
const C = () => window.CARDS || {};
const D = (P.deck = {});
const DAY = 864e5, GAP = [0, 1, 3, 7, 14, 30];
D.TYPES = {
  p2: { name: 'Hỏi đáp', icon: '💬', sec: 'L', tip: 'Part 2' }, p1: { name: 'Tranh', icon: '🖼️', sec: 'L', tip: 'Part 1' },
  snd: { name: 'Nghe nhầm', icon: '👂', sec: 'L', tip: 'Bẫy gần âm' }, sc: { name: 'Cảnh hội thoại', icon: '🎬', sec: 'L', tip: 'Part 3-4' },
  para: { name: 'Paraphrase', icon: '🔁', sec: 'R', tip: 'Part 3, 4, 7' }, voc: { name: 'Từ vựng', icon: '📚', sec: 'R', tip: 'Mọi Part' },
  p5: { name: 'Ngữ pháp', icon: '✏️', sec: 'R', tip: 'Part 5' }, p5x: { name: 'Part 5 thật', icon: '📝', sec: 'R', tip: 'Format đề' }, p2x: { name: 'Part 2 thật', icon: '🎧', sec: 'L', tip: 'Format đề' },
  mcq: { name: 'Né bẫy', icon: '🪤', sec: 'R', tip: 'Part 3, 4, 6, 7' }, p7: { name: 'Đọc hiểu', icon: '📄', sec: 'R', tip: 'Part 7' },
};
// ---- loại bẫy (bộ sưu tập): đọc từ ghi chú "vì sao sai" của câu nhiễu Part 2, bẫy being của Part 1, bẫy gần âm
D.TRAPS = {
  rep: { name: 'Bẫy lặp từ', icon: '🪞', tip: 'Đáp án lặp lại từ trong câu hỏi nhưng sai ý.' },
  sound: { name: 'Bẫy gần âm', icon: '👂', tip: 'Từ nghe giống nhưng khác nghĩa (copy / coffee).' },
  type: { name: 'Bẫy sai dạng câu', icon: '🔀', tip: 'Hỏi Where mà đáp When, hỏi WH mà đáp Yes/No.' },
  off: { name: 'Bẫy lạc đề', icon: '🎈', tip: 'Nghe hợp tai nhưng không trả lời câu hỏi.' },
  pic: { name: 'Bẫy tả sai tranh', icon: '🖼️', tip: 'Câu tả đúng ngữ pháp nhưng không khớp với tranh.' },
  para: { name: 'Bẫy nghĩa gần', icon: '🔁', tip: 'Hai cụm nghe liên quan nhưng không cùng nghĩa.' },
  gram: { name: 'Bẫy ngữ pháp', icon: '✏️', tip: 'Đúng nghĩa nhưng sai từ loại, thì hay cấu trúc.' },
  word: { name: 'Bẫy nghĩa từ', icon: '📚', tip: 'Gán nhầm nghĩa cho từ.' },
};
const trapOf = why => {
  const w = String(why || '').toLowerCase();
  if (/lặp|nhắc lại|cùng từ/.test(w)) return 'rep';
  if (/gần âm|nghe giống|phát âm|âm gần|đồng âm/.test(w)) return 'sound';
  if (/yes\/no|trả lời (where|when|who|why|how|what|người|nơi|thời gian|lý do|cách)|sai dạng|không phải câu hỏi|câu hỏi lựa chọn/.test(w)) return 'type';
  return 'off';
};
D.trapOf = trapOf;
/* hai nghĩa tiếng Việt có "na ná" nhau không (để không đưa từ gần nghĩa vào làm phương án sai) */
const STOP = new Set(['sự', 'việc', 'người', 'cái', 'được', 'có', 'làm', 'của', 'một', 'các', 'những', 'và', 'là', 'bị', 'để', 'với', 'trong', 'ra', 'vào', 'lên', 'xuống', 'về', 'cách', 'nhà', 'đồ']);
const toks = v => String(v || '').toLowerCase().split(/[;,()\/]/).map(x => x.trim()).filter(Boolean);
D.closeVi = (a, b) => { const A = toks(a), B = toks(b);
  for (const x of A) for (const y of B) { if (x === y || x.includes(y) || y.includes(x)) return true;
    const wx = x.split(/\s+/).filter(w => w.length > 1 && !STOP.has(w)), wy = new Set(y.split(/\s+/).filter(w => w.length > 1 && !STOP.has(w)));
    if (wx.some(w => wy.has(w))) return true; }
  return false; };
/* câu bị học sinh báo sai: không đưa ra nữa */
D.isBad = key => { const b = (P.S().bad || {}); const [t, id] = String(key).split('|'); return !!(b[t.replace(/x$/, '') + '|' + id] || b[t + '|' + id]); };
D.report = key => { const s = P.S(); if (!s.bad) s.bad = {}; const [t, id] = String(key).split('|'); s.bad[t.replace(/x$/, '') + '|' + id] = P.day(); P.save(); };
const item = (arr, id) => (arr || []).find(x => x.id === id);
// ---- tạo thẻ theo khóa (khóa đủ để dựng lại thẻ khi ôn)
D.make = key => {
  const [t, id, v] = key.split('|'), c = C();
  try {
    if (t === 'p2') { const x = item(c.P2, id), j = +v; if (!x) return null;
      return { key, t, bin: 1, truth: j === x.a, lines: [['Q', x.q], ['A', x.o[j]]], q: x.q, qv: x.qv, ans: x.o[j], ansv: x.ov[j] || '', why: j === x.a ? 'Câu đáp hợp: ' + (x.why[j] || '') : (x.why[j] || 'Không trả lời đúng câu hỏi'), ex: x.ex, right: x.o[x.a], trap: j === x.a ? null : trapOf(x.why[j]), ask: 'Câu đáp này có hợp không?' }; }
    if (t === 'p1') { const x = item(c.P1, id); if (!x) return null; const other = v === 't' ? null : item(c.P1, v);
      const s = other ? other.s : x.s; return { key, t, bin: 1, truth: !other, img: `img/p1/${x.id}.jpg`, lines: [['M', s]], ans: s, ansv: other ? other.v : x.v, right: x.s, why: other ? 'Câu này tả một bức tranh khác.' : 'Câu này tả đúng tranh.', trap: other ? 'pic' : null, ask: 'Câu này tả đúng tranh không?' }; }
    if (t === 'para') { const x = item(c.PARA, id); if (!x) return null; const o = v === 't' ? null : item(c.PARA, v);
      return { key, t, bin: 1, truth: !o, a: x.a, b: o ? o.b : x.b, right: x.b, why: o ? `“${x.a}” = “${x.b}”, không phải “${o.b}”.` : `“${x.a}” và “${x.b}” cùng nghĩa.`, trap: o ? 'para' : null, ask: 'Hai cụm này cùng nghĩa không?' }; }
    if (t === 'voc') { const x = item(c.VOC, id); if (!x) return null; const o = v === 't' ? null : item(c.VOC, v);
      return { key, t, bin: 1, truth: !o, w: x.w, ipa: x.ipa, pos: x.pos, vi: o ? o.vi : x.vi, right: x.vi, ex: x.ex, lines: [['W', x.w]], why: o ? `${x.w} nghĩa là: ${x.vi}` : `Đúng: ${x.w} = ${x.vi}`, trap: o ? 'word' : null, ask: 'Nghĩa này đúng không?' }; }
    if (t === 'p5') { const x = item(c.P5, id), j = +v; if (!x) return null;
      return { key, t, bin: 1, truth: j === x.a, sent: x.q.replace(/_{2,}/, `<u>${P.esc(x.o[j])}</u>`), qv: x.qv, right: x.o[x.a], why: j === x.a ? 'Câu đúng. ' + x.ex : `Phải là “${x.o[x.a]}”. ${x.ex}`, trap: j === x.a ? null : 'gram', ask: 'Câu này đúng ngữ pháp không?' }; }
    if (t === 'snd') { const x = item(c.SND, id), j = +v; if (!x) return null; const said = x.o[x.a];
      return { key, t, bin: 1, truth: j === x.a, word: x.o[j], lines: [[x.role || 'W', said]], right: said, why: j === x.a ? `Đúng, từ được đọc là “${said}”.` : `Từ được đọc là “${said}”, không phải “${x.o[j]}”. ${x.ex}`, trap: j === x.a ? null : 'sound', ask: 'Bạn có nghe thấy từ này không?' }; }
    if (t === 'sc') { const s = (c.SC || []).find(x => x.id === id), q = s && s.qs[+v]; if (!q) return null;
      return { key, t, bin: 0, lines: s.lines, q: q.q, qv: q.qv, opts: q.o, a: q.a, why: q.ex, part: s.part, title: s.title }; }
    if (t === 'p5x') { const x = item(c.P5, id); if (!x) return null; return { key, t, bin: 0, q: x.q, qv: x.qv, opts: x.o, a: x.a, why: x.ex }; }
    if (t === 'p2x') { const x = item(c.P2, id); if (!x) return null;
      return { key, t, bin: 0, lines: [['Q', x.q], ...x.o.map((o, j) => ['A', `${'ABC'[j]}. ${o}`])], q: 'Mark your answer.', opts: ['A', 'B', 'C'], a: x.a, why: x.ex, reveal: x.o.map((o, j) => `${'ABC'[j]}. ${o}`), qtext: x.q };
    }
  } catch (e) { return null; }
  return null;
};
// ---- sinh khóa thẻ mới theo loại (có câu nhiễu "gần" để thẻ không quá dễ)
const R = (rng, a) => a[Math.floor(rng() * a.length)];
D.newKey = (t, rng = Math.random) => {
  const c = C(); if (!c.P2) return null;
  if (t === 'p2') { const x = R(rng, c.P2); const j = rng() < 0.5 ? x.a : R(rng, [0, 1, 2].filter(k => k !== x.a)); return `p2|${x.id}|${j}`; }
  if (t === 'p1') { const x = R(rng, c.P1); if (rng() < 0.5) return `p1|${x.id}|t`;
    // câu sai: tranh khác cùng có / không có người, ưu tiên câu cùng chủ ngữ (A man / A woman / Some ...)
    const subj = x.s.split(' ').slice(0, 2).join(' ').toLowerCase(), pool = c.P1.filter(o => o.id !== x.id && o.ppl === x.ppl);
    const near = pool.filter(o => o.s.toLowerCase().startsWith(subj)); const o = R(rng, near.length ? near : pool); return `p1|${x.id}|${o.id}`; }
  if (t === 'para') { const x = R(rng, c.PARA); if (rng() < 0.5) return `para|${x.id}|t`; const pool = c.PARA.filter(o => o.c !== x.c && o.src === x.src); return `para|${x.id}|${R(rng, pool.length ? pool : c.PARA.filter(o => o.c !== x.c)).id}`; }
  if (t === 'voc') { const x = R(rng, c.VOC); if (rng() < 0.5) return `voc|${x.id}|t`; const pool = c.VOC.filter(o => o.id !== x.id && o.pos === x.pos && (o.g === x.g || o.p === x.p) && !D.closeVi(o.vi, x.vi)); return `voc|${x.id}|${R(rng, pool.length ? pool : c.VOC.filter(o => !D.closeVi(o.vi, x.vi))).id}`; }
  if (t === 'p5') { const x = R(rng, c.P5); const j = rng() < 0.5 ? x.a : R(rng, [0, 1, 2, 3].filter(k => k !== x.a)); return `p5|${x.id}|${j}`; }
  if (t === 'snd') { const x = R(rng, c.SND); const j = rng() < 0.5 ? x.a : R(rng, x.o.map((_, k) => k).filter(k => k !== x.a)); return `snd|${x.id}|${j}`; }
  if (t === 'sc') { const s = R(rng, c.SC); return `sc|${s.id}|${Math.floor(rng() * s.qs.length)}`; }
  if (t === 'p5x') return `p5x|${R(rng, c.P5).id}|`;
  if (t === 'p2x') return `p2x|${R(rng, c.P2).id}|`;
  if (t === 'mcq' && c.MCQ && c.MCQ.length) return `mcq|${R(rng, c.MCQ).id}|`;
  if (t === 'p7' && c.P7 && c.P7.length) { const s = R(rng, c.P7); return `p7|${s.id}|${Math.floor(rng() * s.qs.length)}`; }
  return null;
};
/* ---------- lịch ôn ngắt quãng ---------- */
D.rec = key => P.S().cards[key];
D.grade = (key, res) => {   // res: 'ok' | 'bad' | 'unsure'
  const S = P.S(), c = S.cards[key] || (S.cards[key] = { b: 0, due: 0, n: 0, ok: 0 });
  c.n++; c.last = Date.now();
  if (res === 'ok') { c.ok++; c.b = Math.min(5, c.b + 1); } else if (res === 'unsure') c.b = Math.max(0, c.b - 1); else c.b = 0;
  c.due = Date.now() + GAP[c.b] * DAY;
};
D.due = () => { const S = P.S(), now = Date.now(); return Object.entries(S.cards).filter(([, c]) => c.n > 0 && c.due <= now).map(([k]) => k); };
// tỉ lệ đúng theo loại (để đẩy loại yếu lên nhiều hơn, giống thuật toán TikTok nhưng đẩy theo điểm yếu)
D.acc = t => { const b = (P.S().stats.by || {})[t]; return b && b.n >= 6 ? b.ok / b.n : 0.6; };
D.weakPick = types => { const w = types.map(t => 1.4 - D.acc(t)); const s = w.reduce((a, b) => a + b, 0); let r = Math.random() * s; for (let i = 0; i < types.length; i++) { r -= w[i]; if (r <= 0) return types[i]; } return types[0]; };
// ---- hàng thẻ cho phiên lướt: ~70% thẻ đến hạn, phần còn lại thẻ mới (loại yếu ra nhiều hơn); cứ ~12 thẻ chen 1 thẻ format đề
D.FEED_TYPES = ['p2', 'p1', 'snd', 'para', 'voc', 'p5'];
D.next = (opt = {}) => {
  const types = opt.types || D.FEED_TYPES, used = opt.used || new Set();
  if (opt.format) { const t = P.pick(opt.formatTypes || ['sc', 'p5x', 'p2x']); for (let i = 0; i < 20; i++) { const k = D.newKey(t); if (k && !used.has(k) && !D.isBad(k)) return k; } }
  if (!opt.noDue && Math.random() < 0.7) { const due = D.due().filter(k => types.includes(k.split('|')[0]) && !used.has(k) && !D.isBad(k)); if (due.length) return P.pick(due); }
  for (let i = 0; i < 30; i++) { const k = D.newKey(D.weakPick(types)); if (k && !used.has(k) && !D.isBad(k) && !(P.S().cards[k] && P.S().cards[k].b >= 3)) return k; }
  return D.newKey(P.pick(types));
};
D.count = () => ({ due: D.due().length, seen: Object.keys(P.S().cards).length });
})();
