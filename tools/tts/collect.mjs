// TOOEZ Play - gom MỌI câu web sẽ đọc to (vai + câu) để tạo giọng Google Chirp 3 HD trước, giống web TOOEZ cũ.
// Chạy: node tools/tts/collect.mjs [tools/tts/lines.json]
// Ra file: [{ role, text, src }]. Vai VI = tiếng Việt (lời kể, thoại tiếng Việt trong Truyện).
// Quy tắc chuẩn hóa câu PHẢI giống js/audio.js (norm, viText, split "A. câu"), nếu không mã file sẽ lệch.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = process.argv[2] || path.join(ROOT, 'tools/tts/lines.json');
const ctx = { window: {} }; ctx.window.window = ctx.window; vm.createContext(ctx);
for (const f of ['cards', 'story', 'story_tv', 'cases']) vm.runInContext(fs.readFileSync(path.join(ROOT, 'data', f + '.js'), 'utf8'), ctx, { filename: f });
const W = ctx.window, C = W.CARDS;

export const norm = t => String(t).replace(/\s+/g, ' ').trim();
const DG = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
const vnNum = n => { n = +n; if (n < 10) return DG[n]; if (n < 100) { const c = Math.floor(n / 10), d = n % 10; return (c === 1 ? 'mười' : DG[c] + ' mươi') + (d === 0 ? '' : d === 1 && c > 1 ? ' mốt' : d === 5 ? ' lăm' : ' ' + DG[d]); }
  if (n < 1000) { const h = Math.floor(n / 100), r = n % 100; return DG[h] + ' trăm' + (r === 0 ? '' : r < 10 ? ' lẻ ' + DG[r] : ' ' + vnNum(r)); }
  if (n < 10000) { const k = Math.floor(n / 1000), r = n % 1000; return DG[k] + ' nghìn' + (r === 0 ? '' : r < 100 ? ' không trăm ' + (r < 10 ? 'lẻ ' + DG[r] : vnNum(r)) : ' ' + vnNum(r)); } return String(n); };
// "3/4" → "3 trên 4", "+12" → "cộng mười hai", "-5" (đứng riêng) → "trừ năm"
const nums = t => t.replace(/(\d+)\s*\/\s*(\d+)/g, (m, a, b) => `${vnNum(a)} trên ${vnNum(b)}`).replace(/(^|\s)\+(\d+)/g, (m, s, a) => `${s}cộng ${vnNum(a)}`).replace(/(^|\s)[-−](\d+)\b/g, (m, s, a) => `${s}trừ ${vnNum(a)}`);
const ACR = new Set(['IT', 'CV', 'HR', 'OK', 'ID', 'VIP', 'PDF', 'USB', 'AI', 'KPI', 'CEO', 'PR', 'QR', 'SMS', 'GPS', 'TV']);
const deCaps = t => { const s = String(t).replace(/[\p{L}]+/gu, w => w.length > 1 && w === w.toUpperCase() && w !== w.toLowerCase() && !ACR.has(w) ? w.toLowerCase() : w);
  return s.replace(/(^|[.!?:]\s+)(\p{Ll})/gu, (m, a, c) => a + c.toUpperCase()); };
export const viText = t => norm(nums(deCaps(norm(String(t).replace(/[*_#~]/g, '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '').replace(/\bTOEIC\b/gi, 'tô ích').replace(/\bTOOEZ\b/gi, 'Tu-i-di')))));
const split = t => { const m = norm(t).match(/^\(?([A-D])[).]\s+(.+)$/); return m ? [m[1] + '.', m[2]] : [norm(t)]; };
const out = new Map();
const add = (role, text, src) => { for (const p of split(text)) { if (!p || p.length > 600) continue; const k = role + '|' + p; if (!out.has(k)) out.set(k, { role, text: p, src }); } };
const addVi = (text, src) => { const t = viText(text); if (t && t.length <= 600 && /[a-zà-ỹđ]/i.test(t)) { const k = 'VI|' + t; if (!out.has(k)) out.set(k, { role: 'VI', text: t, src }); } };

// ---- thẻ câu hỏi
C.P2.forEach(x => { add('Q', x.q, 'p2'); x.o.forEach(o => add('A', o, 'p2-opt')); });
C.P1.forEach(x => add('M', x.s, 'p1'));
C.SND.forEach(x => add(x.role || 'W', x.w, 'snd'));
C.VOC.forEach(x => add('W', x.w, 'voc'));
C.SC.forEach(s => s.lines.forEach(([r, t]) => add(r, t, 'sc')));
(C.MCQ || []).filter(x => x.how === 'nghe').forEach(x => add('W', x.ctx, 'mcq'));
(W.CASES || []).forEach(s => s.lines.forEach(([r, t]) => add(r, t, 'case')));

// ---- Truyện: đi hết mọi chuỗi trong dữ liệu, đọc từng nhịp như js/story.js (mỗi truyện một dàn nhân vật)
let CAST = {};
const beat = (b, src) => {
  if (typeof b !== 'string') return;
  let m;
  if ((m = b.match(/^\?!?\w+\|(.+)$/s))) return beat(m[1], src);
  if ((m = b.match(/^#mail:([^|]*)\|([^|]*)\|(.*)$/s))) return addVi(`Email từ ${m[1]}. ${m[3]}`, src);
  if ((m = b.match(/^#(?:chat:([^|]*)|me)\|(.*)$/s))) { const en = m[2].includes(' ~ ') ? m[2].split(' ~ ') : null, c = m[1] && Object.values(CAST).find(x => x.name === m[1]);
    return en ? add((c && c.role) || 'W', en[0], src) : addVi(m[2], src); }
  if ((m = b.match(/^(\w+)(?::\w+)?\|(.*)$/s))) { const who = m[1], tx = m[2]; if (who === 'tag') return;
    const en = tx.includes(' ~ ') ? tx.split(' ~ ') : null; return en ? add((CAST[who] && CAST[who].role) || 'M', en[0], src) : addVi(tx, src); }
};
const walk = (o, src) => { if (typeof o === 'string') return beat(o, src); if (Array.isArray(o)) return o.forEach(x => walk(x, src)); if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { if (k === 'items') continue; if (k === 'ask' && typeof v === 'string') addVi('⚡ ' + v, src); else walk(v, src); } };
// long, per: giống cấu hình saga trong js/story.js (Mùa 1) và js/story_tv.js (Thử Việc 30 Ngày)
const SAGAS = [[W.STORY, 'tap', 'TOEIC của Tooez', k => k === 'final' ? 6 : k === 'boss' ? 5 : 4], [W.STORY_TV, 'tv', 'Tiếng Anh của Hukuma', () => 2]];
for (const [SD, pre, long, per] of SAGAS) {
  if (!SD) continue; CAST = SD.cast || {};
  (SD.eps || []).forEach((ep, i) => {
    walk(ep, pre + (i + 1));
    addVi(`📺 TẬP ${i + 1}: ${ep.t.toUpperCase()}`, pre + (i + 1));                 // dòng mở tập (js/story.js)
    const q = ep.q, qn = q && (q.items ? q.items.length : q.n);
    if (q && q.items) q.items.forEach(it => { if (it.say) add(it.r || 'W', it.say, pre + '-q'); (it.lines || []).forEach(([r, t]) => add(r, t, pre + '-q')); });   // câu hỏi viết riêng: bài nghe
    if (qn) {                                                                            // dòng kết quả thử thách
      for (let of = 1; of <= qn; of++) for (let ok = 0; ok <= of; ok++) {
        addVi(`Kết quả: ${ok}/${of} câu đúng - ${long} +${ok * per(q.k)}`, pre + '-kq');
        addVi(`Kết quả: ${ok}/${of} câu đúng`, pre + '-kq'); }
    }
  });
  walk(SD.endings || {}, pre + '-ket');
}

const list = [...out.values()];
fs.writeFileSync(OUT, JSON.stringify(list, null, 0));
const by = {}; list.forEach(x => { const s = x.src.replace(/\d+$/, ''); by[s] = by[s] || { n: 0, chars: 0 }; by[s].n++; by[s].chars += x.text.length; });
console.log(list.length, 'câu ·', list.reduce((a, x) => a + x.text.length, 0), 'ký tự'); console.table(by);
