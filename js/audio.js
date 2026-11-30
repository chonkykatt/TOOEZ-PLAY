/* TOOEZ Play - giọng đọc. Dùng chung kho file giọng Google Chirp của web TOOEZ (tts.2die429.com, ai cũng đọc được).
   Mã file PHẢI giống hệt TTS.key2 của web cũ (cyrb53 của "vai|câu"). Không có file thì đọc bằng giọng trình duyệt. */
'use strict';
(() => {
const CLOUD = (window.PLAY_CONFIG || {}).TTS_URL || 'https://tts.2die429.com';
const norm = t => String(t).replace(/\s+/g, ' ').trim();
const cyrb53 = (s, seed = 0) => {
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
};
const url = (role, text) => `${CLOUD}/a/v2/${cyrb53(role + '|' + norm(text)).toString(16).padStart(14, '0')}.mp3`;
const NOFILE = new Set();
/* File giọng tải sẵn giữ trong bộ nhớ (blob): tới lượt đọc là phát ngay, không chờ mạng. Giữ tối đa 80 câu gần nhất. */
const BLOB = new Map(), PEND = new Map();
const warmUrl = u => { if (NOFILE.has(u) || BLOB.has(u)) return Promise.resolve(); if (PEND.has(u)) return PEND.get(u);
  const pr = fetch(u).then(r => r.ok ? r.blob() : (NOFILE.add(u), null)).then(b => { if (b) { BLOB.set(u, URL.createObjectURL(b));
    while (BLOB.size > 80) { const [k, v] = BLOB.entries().next().value; BLOB.delete(k); try { URL.revokeObjectURL(v); } catch (e) {} } } }).catch(() => {}).finally(() => PEND.delete(u));
  PEND.set(u, pr); return pr; };
const EL = new Audio(); EL.preload = 'auto';
let token = 0, voices = [], unlocked = false, playingNow = false;
let viVoices = [];
const loadV = () => { try { const all = speechSynthesis.getVoices(); voices = all.filter(v => /^en[-_]/i.test(v.lang)); viVoices = all.filter(v => /^vi[-_]?/i.test(v.lang)); } catch (e) {} };
if ('speechSynthesis' in window) { loadV(); speechSynthesis.onvoiceschanged = loadV; }
const bestVoice = sex => {
  const score = v => (/natural|neural|online|google|premium|enhanced/i.test(v.name) ? 50 : 0) + (/en[-_]US/i.test(v.lang) ? 10 : 0) + ((sex === 'M' ? /male|guy|david|mark|james|daniel|fred/i : /female|zira|samantha|aria|jenny|susan|karen/i).test(v.name) ? 5 : 0);
  return voices.slice().sort((a, b) => score(b) - score(a))[0] || null;
};
const sexOf = { M: 'M', W: 'W', Q: 'W', A: 'M', N: 'M', S: 'W', SM: 'M', M2: 'M', K: 'W' };
const PITCH = { M: 1, W: 1.05, M2: 0.85, SM: 0.9, K: 1.2 };
const browserSay = (text, role, pitch) => new Promise(res => {
  if (!('speechSynthesis' in window)) return res();
  try { const u = new SpeechSynthesisUtterance(text); const v = bestVoice(sexOf[role] || 'W'); if (v) u.voice = v; u.lang = v ? v.lang : 'en-US'; u.rate = 0.95; u.pitch = pitch || PITCH[role] || 1; u.onend = u.onerror = () => res(); speechSynthesis.speak(u); setTimeout(res, 2000 + text.length * 90); } catch (e) { res(); }
});
const unlockEvs = ['pointerdown', 'touchend', 'keydown'];
const rmUnlock = () => unlockEvs.forEach(ev => document.removeEventListener(ev, unlock, true));
const playFile = async (src, tk, rate = 1) => {
  if (tk !== token) return 'stop';
  // nếu file đang tải sẵn dở dang thì đợi một nhịp để dùng luôn blob trong bộ nhớ, tránh tải trùng 2 lần
  if (!BLOB.has(src) && PEND.has(src)) await Promise.race([PEND.get(src), new Promise(r => setTimeout(r, 1200))]);
  if (tk !== token) return 'stop';
  return new Promise(res => {
    playingNow = true;
    const done = v => { playingNow = false; try { EL.defaultPlaybackRate = 1; EL.playbackRate = 1; } catch (e) {} res(v); };
    EL.onended = () => done('ok'); EL.onerror = () => done('err');
    EL.src = BLOB.get(src) || src;
    // gán playbackRate SAU EL.src (theo chuẩn HTMLMediaElement, gán src sẽ reset playbackRate về defaultPlaybackRate)
    try { const keep = rate === 1; EL.preservesPitch = keep; EL.mozPreservesPitch = keep; EL.webkitPreservesPitch = keep; EL.defaultPlaybackRate = rate; EL.playbackRate = rate; } catch (e) {}
    const p = EL.play();
    if (p && p.then) p.then(() => { unlocked = true; A.blocked = false; rmUnlock(); }, err => done(err && err.name === 'NotAllowedError' ? 'blocked' : tk !== token ? 'stop' : 'err'));
  });
};
// tách "A. câu" thành 2 file như web cũ
const split = t => { const m = norm(t).match(/^\(?([A-D])[).]\s+(.+)$/); return m ? [m[1] + '.', m[2]] : [norm(t)]; };
const A = (P.audio = {});
A.stop = () => { token++; playingNow = false; try { EL.pause(); } catch (e) {} try { speechSynthesis.cancel(); } catch (e) {} };
// lines: [[vai, câu], ...] → phát lần lượt; trả về Promise khi đọc xong (hoặc bị dừng)
A.play = async (lines, onLine) => {
  A.stop(); const tk = token;
  for (let i = 0; i < lines.length; i++) {
    const [role, text] = lines[i]; onLine && onLine(i);
    for (const part of split(text)) {
      if (tk !== token) return false;
      const u = url(role, part); let r = 'err';
      if (!NOFILE.has(u)) r = await playFile(u, tk);
      if (r === 'stop' || tk !== token) return false;
      if (r === 'blocked') { A.blocked = true; return false; }
      if (r !== 'ok') { NOFILE.add(u); await browserSay(part, role); }
    }
    await new Promise(r => setTimeout(r, 180));
  }
  return tk === token;
};
A.say = (text, role = 'W') => A.play([[role, text]]);
/* Giọng tiếng Việt cho lời kể và thoại tiếng Việt trong truyện. Tiếng Anh luôn đi qua A.say, không bao giờ đọc chữ Anh bằng giọng Việt. */
A.hasVi = () => viVoices.length > 0;
// chuẩn hóa câu tiếng Việt: PHẢI giống tools/tts/collect.mjs (viText) để ra đúng mã file
const DG = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
const vnNum = n => { n = +n; if (n < 10) return DG[n]; if (n < 100) { const c = Math.floor(n / 10), d = n % 10; return (c === 1 ? 'mười' : DG[c] + ' mươi') + (d === 0 ? '' : d === 1 && c > 1 ? ' mốt' : d === 5 ? ' lăm' : ' ' + DG[d]); }
  if (n < 1000) { const h = Math.floor(n / 100), r = n % 100; return DG[h] + ' trăm' + (r === 0 ? '' : r < 10 ? ' lẻ ' + DG[r] : ' ' + vnNum(r)); }
  if (n < 10000) { const k = Math.floor(n / 1000), r = n % 1000; return DG[k] + ' nghìn' + (r === 0 ? '' : r < 100 ? ' không trăm ' + (r < 10 ? 'lẻ ' + DG[r] : vnNum(r)) : ' ' + vnNum(r)); } return String(n); };
// "3/4" → "3 trên 4", "+12" → "cộng mười hai", "-5" (đứng riêng) → "trừ năm"
const nums = t => t.replace(/(\d+)\s*\/\s*(\d+)/g, (m, a, b) => `${vnNum(a)} trên ${vnNum(b)}`).replace(/(^|\s)\+(\d+)/g, (m, s, a) => `${s}cộng ${vnNum(a)}`).replace(/(^|\s)[-−](\d+)\b/g, (m, s, a) => `${s}trừ ${vnNum(a)}`);
const ACR = new Set(['IT', 'CV', 'HR', 'OK', 'ID', 'VIP', 'PDF', 'USB', 'AI', 'KPI', 'CEO', 'PR', 'QR', 'SMS', 'GPS', 'TV']);
const deCaps = t => { const s = String(t).replace(/[\p{L}]+/gu, w => w.length > 1 && w === w.toUpperCase() && w !== w.toLowerCase() && !ACR.has(w) ? w.toLowerCase() : w);
  return s.replace(/(^|[.!?:]\s+)(\p{Ll})/gu, (m, a, c) => a + c.toUpperCase()); };
const viText = t => norm(nums(deCaps(norm(String(t).replace(/[*_#~]/g, '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '').replace(/\bTOEIC\b/gi, 'tô ích').replace(/\bTOOEZ\b/gi, 'Tu-i-di')))));
const hasWord = t => /[\p{L}\d]/u.test(t);
const deviceVi = (t, opt, tk) => new Promise(res => {
  if (!('speechSynthesis' in window) || !viVoices.length) return res(false);
  try { const u = new SpeechSynthesisUtterance(t); const v = viVoices.slice().sort((a, b) => (/google|natural|online|linh|an/i.test(b.name) ? 1 : 0) - (/google|natural|online|linh|an/i.test(a.name) ? 1 : 0))[0];
    u.voice = v; u.lang = v.lang; u.rate = opt.rate || 1.05; u.pitch = opt.pitch || 1; u.onend = u.onerror = () => res(tk === token); speechSynthesis.speak(u); setTimeout(() => res(tk === token), 3000 + t.length * 110); } catch (e) { res(false); }
});
// Giọng Việt: ưu tiên file Google Chirp (vai VI, giống web cũ), chưa có file thì dùng giọng Việt của máy.
// Mỗi nhân vật nói nhanh/chậm khác nhau một chút (pitch của từng nhân vật đổi thành tốc độ phát, kèm đổi cao độ).
A.vi = async (text, opt = {}) => {
  A.stop(); const tk = token; const t = viText(text); if (!t || !hasWord(t)) return true;
  const u = url('VI', t);
  if (!NOFILE.has(u)) { const rate = Math.max(0.9, Math.min(1.15, 1 + ((opt.pitch || 1) - 1) * 0.2));
    const r = await playFile(u, tk, rate);
    if (r === 'ok') return tk === token; if (r === 'stop' || tk !== token) return false; if (r === 'blocked') { A.blocked = true; return false; } NOFILE.add(u); }
  return deviceVi(t, opt, tk);
};
A.prefetch = lines => (lines || []).forEach(([role, text]) => split(text).forEach(p => warmUrl(url(role, p))));
A.warm = (role, text) => A.prefetch([[role, text]]);
A.warmVi = text => { const t = viText(text); if (t && hasWord(t)) warmUrl(url('VI', t)); };
// iPhone/Safari: mở khóa thẻ audio bằng lần chạm đầu, nhưng KHÔNG ghi đè nếu câu thật đang phát và không reset khi bị AbortError
const SILENT = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
function unlock() {
  if (unlocked) { rmUnlock(); return; }
  if (playingNow || !EL.paused) return;
  unlocked = true; const wasBlocked = A.blocked; A.blocked = false;
  try {
    EL.src = SILENT;
    const p = EL.play();
    if (p && p.then) p.then(() => { rmUnlock(); if (wasBlocked && A.onUnblock) A.onUnblock(); }, err => { if (err && err.name === 'NotAllowedError') unlocked = false; });
  } catch (e) { unlocked = false; }
}
unlockEvs.forEach(ev => document.addEventListener(ev, unlock, { capture: true, passive: true }));
})();
