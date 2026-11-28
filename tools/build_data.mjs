// Gom câu hỏi từ web TOOEZ cũ thành bộ thẻ cho TOOEZ Play.
// Chạy: node tools/build_data.mjs <đường dẫn repo tooez cũ>
// Chỉ ĐỌC repo cũ, không sửa gì. Không lấy câu của bài chuẩn đầu vào (src "pt") để bài đó vẫn "sạch".
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const OLD = process.argv[2] || '../tooez';
const OUT = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'data', 'cards.js');
const ctx = { window: {} }; ctx.window.window = ctx.window; vm.createContext(ctx);
for (const f of ['bank', 'exams', 'exam2', 'vocab', 'labs', 'p7more', 'imgex', 'imgpeople']) vm.runInContext(fs.readFileSync(path.join(OLD, 'data', f + '.js'), 'utf8'), ctx, { filename: f });
const W = ctx.window, B = W.BANK, E = W.EXAM_EXTRA || [];
const strip = s => String(s || '').replace(/<br\s*\/?>/gi, ' - ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const letter = s => strip(s).replace(/^\(?[A-D][).]\s+/, '');

// ---- Part 2: câu hỏi + 3 câu đáp (mỗi câu đáp là một thẻ "hợp hay không")
const P2 = B.filter(i => i.part === 2 && i.kind === 'p2' && i.options && i.options.length === 3).map(i => ({
  id: i.id, q: strip(i.prompt), qv: strip(i.vi), o: i.options.map(strip), ov: (i.optVi || []).map(strip), a: i.answer,
  why: (i.optWhy || []).map(strip), ex: strip(i.explain), qt: i.qt || '',
}));
// ---- Part 1: ảnh + câu tả đúng viết riêng cho ảnh đó (IMGEX). Câu sai lấy câu tả của ảnh khác lúc chơi.
const P1 = Object.entries(W.IMGEX).filter(([, v]) => v && v.ex && !v.bad && !v.img).map(([k, v]) => ({ id: k, s: strip(v.ex), v: strip(v.vi), ppl: W.IMGPEOPLE[k] ? 1 : 0 }));
// ---- Paraphrase: cặp cùng nghĩa (c = nhóm nghĩa, cùng nhóm thì không làm câu nhiễu cho nhau)
const PARA = [];
const addPairs = (k, src) => ((W.LABS[k] || {}).items || []).forEach((x, j) => x.q && x.a && PARA.push({ id: `${k}-${j}`, a: strip(x.q), b: strip(x.a), c: x.c || `${k}-${j}`, src }));
addPairs('para-p7', 'p7'); addPairs('para-pairs', 'chung'); addPairs('p34-pairs', 'p34');
((W.LABS.same || {}).items || []).forEach((x, j) => x.same && PARA.push({ id: `same-${j}`, a: strip(x.a), b: strip(x.b), c: `same-${j}`, src: 'câu' }));
// ---- Từ vựng (có nghĩa tiếng Việt)
const VOC = W.VOCAB.filter(v => v.w && v.vi && !/[\/…]|\.\.\./.test(v.w)).map(v => ({ id: v.id, w: strip(v.w), vi: strip(v.vi), pos: v.pos || '', ipa: v.ipa || '',
  ex: strip(Array.isArray(v.ex) ? (typeof v.ex[0] === 'string' ? v.ex[0] : (v.ex[0] || {}).en) : ''), p: (v.parts || [])[0] || 0, g: v.group || '' }));
// ---- Part 5: câu có chỗ trống + 4 lựa chọn
const P5 = B.filter(i => i.part === 5 && i.kind === 'p5' && i.options && i.options.length === 4 && /_{2,}/.test(i.prompt)).map(i => ({
  id: i.id, q: strip(i.prompt), qv: strip(i.vi), o: i.options.map(strip), a: i.answer, ex: strip(i.explain), cat: i.cat || '' }));
// ---- Từ dễ nghe nhầm (đọc 1 từ, hỏi có phải từ X không)
const SND = B.filter(i => i.src === 'conf' && i.tag === 'sound' && i.audio && i.options).map(i => ({ id: i.id, w: letter(i.audio[0].t), o: i.options.map(strip), a: i.answer, ex: strip(i.explain), role: i.audio[0].s }));
// ---- Cảnh hội thoại / bài nói (Part 3-4): cả đoạn + câu hỏi 4 lựa chọn, đúng format đề
const sets = {};
[...B, ...E].filter(i => (i.part === 3 || i.part === 4) && i.set && i.options && i.options.length === 4 && i.src !== 'pt').forEach(i => {
  const s = sets[i.set] || (sets[i.set] = { id: i.set, part: i.part, title: strip(i.setTitle || ''), lines: null, qs: [] });
  if (!s.lines && i.audio && i.audio.length) s.lines = i.audio.map(l => [l.s, strip(l.t)]);
  if (!s.qs.some(q => q.q === strip(i.prompt))) s.qs.push({ q: strip(i.prompt), qv: strip(i.vi), o: i.options.map(strip), a: i.answer, ex: strip(i.explain), g: i.passage ? strip(i.passage) : '' });
});
const SC = Object.values(sets).filter(s => s.lines && s.lines.length >= 2 && s.qs.length).map(s => ({ ...s, qs: s.qs.filter(q => !q.g) })).filter(s => s.qs.length);


// ================= v7: mở rộng ngân hàng câu hỏi =================
const NOPT = /\s*\((?:[^()]*[à-ỹđ][^()]*)\)/gi; // bỏ phần nghĩa tiếng Việt trong ngoặc ở phương án, vd "leave (rời đi)"
SND.forEach(x => { x.o = x.o.map(o => o.replace(NOPT, '').trim()); });
// Part 5 thêm: câu ngữ pháp có chỗ trống ở dạng mcq (old-p6), phương án tiếng Anh
B.filter(i => i.kind === 'mcq' && i.part === 6 && i.src === 'old-p6' && /_{2,}/.test(i.prompt) && i.options.length === 4).forEach(i => {
  if (!P5.some(x => x.q === strip(i.prompt))) P5.push({ id: i.id, q: strip(i.prompt), qv: '', o: i.options.map(strip), a: i.answer, ex: strip(i.explain), cat: i.cat || '' }); });
// Paraphrase thêm: câu viết lại (OUT_PARA) và từ đồng nghĩa Part 7
vm.runInContext(fs.readFileSync(path.join(OLD, 'data', 'output.js'), 'utf8'), ctx, { filename: 'output' });
(W.OUT_PARA || []).forEach((x, j) => x.a && x.ok && x.ok[0] && PARA.push({ id: `op-${j}`, a: strip(x.a), b: strip(x.ok[0]), c: `op-${j}`, src: 'p7', alt: x.ok.map(strip) }));
// Gom nhóm nghĩa để câu nhiễu KHÔNG BAO GIỜ đồng nghĩa với đáp án (vd "ahead of schedule" và "earlier than planned" ở hai cặp khác nhau).
// Hai cặp chung một cụm từ, hoặc cùng một "ý" trong bảng dưới, thì chung nhóm c.
{
  const CONCEPT = [
    ['early', /\b(early|earlier|ahead of|in advance|beforehand|before the deadline|sooner)\b/i],
    ['late', /\b(delay|delayed|postpone|put off|push(ed)? back|reschedul|running late|behind schedule|later than|until)\b/i],
    ['ontime', /\b(on time|on schedule|punctual)/i],
    ['free', /\b(free|complimentary|no (extra )?(cost|charge)|at no)\b/i],
    ['check', /\b(check|review|go over|look (over|through|into)|inspect|examine|proofread)\b/i],
    ['cancel', /\b(cancel|call(ed)? off|scrap)/i],
    ['buy', /\b(buy|bought|purchas|acquir|order(ed)?)\b/i],
    ['fix', /\b(fix|repair|mend|service)\b/i],
    ['start', /\b(start|begin|commence|launch|kick off|open)/i],
    ['end', /\b(end|finish|terminat|expire|conclude|wrap up|close)/i],
    ['up', /\b(increase|rise|rose|raise|boost|go up|went up|grow|expand|soar|skyrocket)/i],
    ['down', /\b(decrease|decline|fall|fell|drop|go down|went down|reduc|cut)/i],
    ['hold', /\b(hold|held|host|organi[sz]e|take place|happen)/i],
    ['manage', /\b(manag|supervis|oversee|in charge|run(s)?\b|responsible|accountable)/i],
    ['tell', /\b(tell|inform|notify|announce|reveal|disclose|let .* know)/i],
    ['must', /\b(require|mandatory|compulsory|obligatory|must)\b/i],
    ['famous', /\b(famous|renowned|well-known|known)\b/i],
    ['near', /\b(near|nearby|close to|next to|beside|adjacent|walking distance)\b/i],
    ['broken', /\b(broken|out of order|not working|out of service)\b/i],
    ['forbid', /\b(ban|prohibit|forbid|not allowed)/i],
    ['agree', /\b(approv|authori[sz]|sign(ed)? off|okay|accept)/i],
    ['refuse', /\b(reject|refuse|turn(ed)? down|declin)/i],
    ['send', /\b(submit|send in|hand in|turn in)\b/i],
    ['staff', /\b(employee|staff|worker|personnel)/i],
    ['stock', /\b(out of stock|sold out|unavailable|back order)/i],
  ];
  const root = {}; const find = x => root[x] === x ? x : (root[x] = find(root[x])); const join = (a, b) => { root[find(a)] = find(b); };
  const phrases = x => [x.a, x.b, ...(x.alt || [])].join(',').toLowerCase().split(/[,\/…;]|\.\.\.|\bor\b/).map(t => t.replace(/[“”"'.!?]/g, '').trim()).filter(t => t.length > 2);
  const own = {};
  PARA.forEach(x => { root[x.id] = x.id; });
  PARA.forEach(x => { const all = phrases(x);
    all.forEach(ph => { if (own[ph]) join(x.id, own[ph]); else own[ph] = x.id; });
    CONCEPT.forEach(([k, re]) => { if (all.some(ph => re.test(ph))) { const key = '#' + k; if (own[key]) join(x.id, own[key]); else own[key] = x.id; } }); });
  PARA.forEach(x => { x.c = find(x.id); delete x.alt; });
}
// Trắc nghiệm bẫy (MCQ): chỉ lấy câu có nội dung tiếng Anh thật, KHÔNG lấy câu mà ngữ cảnh tiếng Việt lộ đáp án (p1case) hay câu hỏi phân loại (qtype, radar, scanq...)
const MCQ = [];
const vi = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;
B.filter(i => i.kind === 'mcq' && ['old-rg', 'p7x', 'para', 'nghe-p34', 'p6lab', 'old-p3'].includes(i.src) && i.options && i.options.length >= 3 && !i.options.some(o => vi.test(o))).forEach(i => {
  let c = strip(i.context || ''), said = '';
  const m = c.match(/^(AUDIO|Nghe thấy|Nghe|Talk[^:]{0,14}|Conversation[^:]{0,14}|[A-Z][\w -]{1,22}):\s*(.+)$/); if (m) { c = strip(m[2]).replace(/^["“]|["”]$/g, ''); said = /AUDIO|^Nghe$|Talk|Conversation/i.test(m[1]) ? 'nghe' : /Nghe thấy/i.test(m[1]) ? 'kw' : 'doc'; if (said === 'doc') c = m[1] + ': ' + c; }
  MCQ.push({ id: i.id, kind: i.src, skill: strip(i.skill || ''), ctx: c, how: said, q: strip(i.prompt), o: i.options.map(strip), a: i.answer, why: (i.optWhy || []).map(strip), ex: strip(i.explain) }); });
((W.LABS['p7-syn'] || {}).items || []).forEach((x, j) => x.opts && MCQ.push({ id: `syn-${j}`, kind: 'syn', skill: 'Từ đồng nghĩa Part 7', ctx: strip(x.q), how: 'doc', q: 'Từ trong ngoặc gần nghĩa nhất với?', o: x.opts.map(strip), a: x.a, why: [], ex: strip(x.reveal || '') }));
// Part 6 thêm: đoạn văn 4 chỗ trống, đổi sang format "Sửa email" ({1}..{4})
const KMAP = { verb: 'grammar', wordform: 'grammar', pron: 'grammar', rel: 'grammar', prep: 'grammar', vocab: 'vocab', conn: 'connector', insert: 'sentence' };
const toText = h => String(h).replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>\s*<p[^>]*>/gi, '\n\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/[ \t]*\n[ \t]*(?!\n)/g, m => m).replace(/([^\n])\n(?!\n)/g, '$1 ').replace(/[ \t]+/g, ' ').trim();
const p6s = {};
[...B, ...E].filter(i => i.kind === 'p6' && i.src !== 'pt' && i.set && i.options && i.options.length === 4).forEach(i => (p6s[i.set] = p6s[i.set] || []).push(i));
const P6 = Object.entries(p6s).filter(([, v]) => v.length === 4).map(([k, v]) => {
  v.sort((a, b) => a.num - b.num); let body = toText(v[0].passage); const hdr = {};
  const h = body.split('\n\n')[0]; if (/To:|From:/.test(h)) { (h.match(/(To|From|Subject):\s*([^-]+?)(?=\s+-\s+|$)/g) || []).forEach(z => { const [a, ...b] = z.split(':'); hdr[a.trim()] = b.join(':').trim(); }); body = body.split('\n\n').slice(1).join('\n\n'); }
  v.forEach((q, j) => { body = body.replace(new RegExp('\\(' + q.num + '\\)\\s*_{2,}\\.?'), `{${j + 1}}`); });
  if (!/\{4\}/.test(body)) return null;
  const title = strip(v[0].setTitle).replace(/^Đoạn \d+ \(câu [\d-]+\):\s*/i, '');
  return { id: 'x' + k.replace(/\W/g, ''), t: hdr.Subject || (title.charAt(0).toUpperCase() + title.slice(1)), from: hdr.From || 'Tooez Mail', to: hdr.To || 'Khách hàng', subj: hdr.Subject || title, body, src: 'old',
    blanks: v.map(q => ({ k: q.options.every(o => strip(o).split(' ').length >= 5) ? 'sentence' : KMAP[q.cat] || 'grammar', o: q.options.map(strip), a: q.answer, ex: strip(q.explain) })) };
}).filter(Boolean);
// Part 7: bộ bài đọc + câu hỏi (giữ HTML gọn: đoạn, bảng, in đậm, đánh dấu bằng chứng data-ev)
const clean = h => String(h).replace(/<(\/?)(\w+)([^>]*)>/g, (m, sl, tg, at) => { tg = tg.toLowerCase(); if (!['p', 'b', 'strong', 'h4', 'table', 'thead', 'tbody', 'tr', 'td', 'th', 'br', 'span', 'div', 'i', 'em'].includes(tg)) return ''; if (sl) return `</${tg}>`; const ev = at.match(/data-ev="([\w-]+)"/); const cl = at.match(/class="([\w -]+)"/); return `<${tg}${ev ? ` data-ev="${ev[1]}"` : ''}${cl ? ` class="d-${cl[1].split(' ')[0]}"` : ''}>`; });
const p7s = {};
[...B, ...E].filter(i => i.kind === 'p7' && i.src !== 'pt' && i.set && i.options && i.options.length === 4 && i.passage).forEach(i => (p7s[i.set] = p7s[i.set] || []).push(i));
const P7 = Object.entries(p7s).map(([k, v]) => { v.sort((a, b) => (a.pos || a.num || 0) - (b.pos || b.num || 0));
  return { id: k, title: strip(v[0].setTitle), doc: clean(v[0].passage), qs: v.map(q => ({ q: strip(q.prompt), qv: strip(q.vi || ''), o: q.options.map(strip), a: q.answer, why: (q.optWhy || []).map(strip), ex: strip(q.explain), ev: q.evidence || [] })) }; });

// nhóm chủ đề của từ chỉ dùng để so sánh (chọn câu nhiễu cùng nhóm) → đổi chuỗi dài thành số cho file nhẹ hơn
{ const gi = {}; VOC.forEach(v => { if (v.g) v.g = gi[v.g] || (gi[v.g] = Object.keys(gi).length + 1); else delete v.g; if (!v.ex) delete v.ex; if (!v.p) delete v.p; }); }
const data = { P2, P1, PARA, VOC, P5, SND, SC, MCQ, P6, P7 };
const counts = Object.fromEntries(Object.entries(data).map(([k, v]) => [k, v.length]));
fs.writeFileSync(OUT, `/* TOOEZ Play - bộ thẻ gom từ web TOOEZ (tools/build_data.mjs). Số lượng: ${JSON.stringify(counts)} */\nwindow.CARDS = ${JSON.stringify(data)};\n`);
console.log(counts, (fs.statSync(OUT).size / 1024).toFixed(0) + ' KB');
// danh sách ảnh cần chép
fs.writeFileSync(path.join(path.dirname(OUT), '..', 'tools', 'p1-images.txt'), P1.map(x => x.id).join('\n'));
