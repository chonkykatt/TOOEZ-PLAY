/* TOOEZ Play - lõi: tiện ích, lưu tiến độ trên máy, điều hướng, âm thanh hiệu ứng, rung, thông báo nhỏ. */
'use strict';
const P = (window.P = {});
P.$ = (s, r = document) => r.querySelector(s);
P.$$ = (s, r = document) => [...r.querySelectorAll(s)];
P.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
P.rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
P.pick = a => a[Math.floor(Math.random() * a.length)];
P.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// số ngẫu nhiên có hạt giống (đấu với bạn: hai người cùng một bộ thẻ)
P.seeded = seed => { let s = 0; for (const c of String(seed)) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
P.day = (d = new Date()) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
P.daysBetween = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5);
P.cyrb53 = (s, seed = 0) => {
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
};
/* kênh sự kiện nội bộ (thay cho việc bọc chồng hàm giữa các file) */
const bus = {};
P.on = (ev, fn) => (bus[ev] || (bus[ev] = [])).push(fn);
P.emit = (ev, ...args) => (bus[ev] || []).forEach(fn => fn(...args));

/* ---------- lưu tiến độ (localStorage, bọc try/catch: chế độ ẩn danh có thể chặn) ---------- */
const KEY = 'tooezplay.v1';
const fresh = () => ({
  v: 1, created: Date.now(), name: '', aim: 650, remindAt: '', onboard: 0,
  xp: 30, // tiến độ tặng sẵn: thanh cấp 1 đã đầy 20% ngay lần đầu
  streak: { n: 0, last: '', shields: 1 },
  cards: {}, stats: { by: {}, days: {}, hist: [] },
  story: { done: {}, tooez: 450, lastDay: '' },
  items: [], equip: {}, traps: {}, daily: {}, boss: {}, chestEvery: 9, sinceChest: 0,
  settings: { sound: 1, vib: 1 }, sess: { day: '', ms: 0, rested: '' },
});
let STATE = null;
P.S = () => {
  if (STATE) return STATE;
  try { STATE = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { STATE = null; }
  if (!STATE || STATE.v !== 1) STATE = fresh();
  const f = fresh(); for (const k in f) if (STATE[k] === undefined) STATE[k] = f[k];
  return STATE;
};
let saveT = 0;
P.save = () => { P.emit('save'); clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(P.S())); } catch (e) {} }, 120); };
P.exportCode = () => btoa(unescape(encodeURIComponent(JSON.stringify(P.S()))));
P.importCode = code => { const s = JSON.parse(decodeURIComponent(escape(atob(code.trim())))); if (!s || s.v !== 1) throw new Error('mã không hợp lệ'); STATE = s; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} };
P.reset = async () => { STATE = fresh(); try { localStorage.removeItem(KEY); } catch (e) {} if (P.cloud && P.cloud.reset) await P.cloud.reset(); };
P.anon = () => { let a = ''; try { a = localStorage.getItem('tooezplay.anon'); if (!a) { a = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2)); localStorage.setItem('tooezplay.anon', a); } } catch (e) { a = 'x' + Date.now(); } return a; };

/* ---------- tải ngầm ngân hàng câu hỏi (để trang chủ & truyện mở tức thì, không chờ gói 700KB) ---------- */
let bankP = null;
P.hasBank = () => !!(window.CARDS && window.DRAMA && window.PART6);
P.loadBank = () => {
  if (P.hasBank()) return Promise.resolve(true);
  if (bankP) return bankP;
  const src = document.documentElement.dataset.bank;
  if (!src) return Promise.resolve(false);
  return (bankP = new Promise(res => {
    const s = document.createElement('script'); s.src = src; s.async = true;
    s.onload = () => res(true); s.onerror = () => { bankP = null; res(false); };
    document.head.appendChild(s);
  }));
};
const BANK_RE = /^\/(tok|ghep|an|sua|drama|luot|game|quai|bay|dau|bst|v\/)/;

/* ---------- điều hướng #/đường-dẫn ---------- */
const routes = [];
P.route = (re, fn) => routes.push([re, fn]);
P.go = h => { if (location.hash === h) P.render(); else location.hash = h; };
let lastHash = null;
P.render = () => {
  const hNow = location.hash; if (lastHash !== null && hNow !== lastHash) P.$$('.sheet-bg').forEach(x => x.remove()); lastHash = hNow;
  const h = location.hash.slice(1) || '/';
  const view = P.$('#view'); P.leave && P.leave(); P.leave = null;
  if (!P.hasBank() && BANK_RE.test(h)) {
    if (!view.querySelector('.boot-splash')) view.innerHTML = '<div class="boot-splash" style="min-height:70vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;font:700 15px var(--fd);color:var(--syn)"><img src="img/mascot/peek.webp" width="110" height="110" alt=""><span>Đang mở bộ đề...</span></div>';
    P.nav(h);
    P.loadBank().then(ok => { if (ok) P.render(); else P.toast('Mạng chậm, thử tải lại trang nhé'); });
    return;
  }
  for (const [re, fn] of routes) { const m = h.match(re); if (m) { window.scrollTo(0, 0); fn(view, ...m.slice(1)); P.nav(h); return; } }
  P.go('#/');
};
P.nav = h => P.$$('.bn a').forEach(a => a.classList.toggle('on', (a.dataset.r === '/' ? h === '/' : h.startsWith(a.dataset.r))));
window.addEventListener('hashchange', P.render);

/* ---------- âm thanh hiệu ứng (tự tạo bằng WebAudio, không cần file) + rung ---------- */
let AC = null;
const ac = () => { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } } if (AC && AC.state === 'suspended') AC.resume(); return AC; };
P.sfx = name => {
  if (!P.S().settings.sound) return; const a = ac(); if (!a) return;
  const seq = { ok: [[880, 0.07], [1320, 0.11]], bad: [[220, 0.16]], combo: [[660, 0.06], [880, 0.06], [1100, 0.06], [1320, 0.12]], chest: [[523, 0.08], [659, 0.08], [784, 0.08], [1046, 0.2]], gold: [[1046, 0.06], [1318, 0.06], [1568, 0.16]], level: [[523, 0.1], [784, 0.1], [1046, 0.1], [1568, 0.25]], tap: [[600, 0.03]], hit: [[180, 0.05], [120, 0.09]], crit: [[1500, 0.04], [200, 0.05], [900, 0.1]], coin: [[1318, 0.04], [1975, 0.09]], pop: [[400, 0.03], [800, 0.05]], whoosh: [[300, 0.04], [500, 0.04], [700, 0.05]], smash: [[90, 0.08], [70, 0.12], [1568, 0.06], [2093, 0.14]] }[name] || [[600, 0.05]];
  let t = a.currentTime;
  seq.forEach(([f, d]) => { const o = a.createOscillator(), g = a.createGain(); o.type = name === 'bad' || name === 'hit' || name === 'smash' ? 'triangle' : name === 'crit' ? 'square' : 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.02); t += d * 0.85; });
};
P.buzz = ms => { if (P.S().settings.vib && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} };

/* ---------- thông báo nhỏ + bảng trượt lên ---------- */
P.toast = (html, ms = 2200) => { const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = html; document.body.appendChild(t); requestAnimationFrame(() => t.classList.add('in')); setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 300); }, ms); };
P.sheet = (html, opt = {}) => {
  const bg = document.createElement('div'); bg.className = 'sheet-bg';
  bg.innerHTML = `<div class="sheet ${opt.cls || ''}" role="dialog" aria-modal="true">${html}</div>`;
  document.body.appendChild(bg); requestAnimationFrame(() => bg.classList.add('in'));
  let closed = false; const close = () => { if (closed) return; closed = true; bg.classList.remove('in'); bg.classList.add('closing'); bg.style.pointerEvents = 'none'; setTimeout(() => bg.remove(), 250); opt.onClose && opt.onClose(); };
  if (!opt.sticky) bg.addEventListener('click', e => { if (e.target === bg) close(); });
  P.$$('[data-close]', bg).forEach(b => b.onclick = close);
  return { el: P.$('.sheet', bg), close };
};
P.fmt = n => Number(n || 0).toLocaleString('vi-VN');/* báo câu sai: ẩn câu đó khỏi mọi chế độ trên máy này */
P.reportSheet = (key, done) => {
  const sh = P.sheet(`<h2>🚩 Câu này có vấn đề?</h2><p class="muted">Ví dụ: có 2 đáp án đúng, đáp án sai, nghĩa không chuẩn. Câu sẽ bị ẩn khỏi máy bạn.</p><button class="btn pri wide" data-y>Ẩn câu này</button><button class="btn wide" data-close>Thôi</button>`);
  P.$('[data-y]', sh.el).onclick = () => { P.deck.report(key); if (P.cloud) P.cloud.report(key); sh.close(); P.toast('Đã ẩn. Cảm ơn bạn! 🙏'); done && done(); };
};
