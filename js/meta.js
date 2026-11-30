/* TOOEZ Play - lớp "muốn quay lại": xu, nhiệm vụ hằng ngày, điểm danh 7 ngày, vòng quay, giải đấu tuần, thành tựu,
   cửa hàng, cho mèo ăn, bùa x2 điểm. Không bán gì bằng tiền thật. Mọi tỉ lệ ngẫu nhiên ghi công khai.
   Đối thủ ở giải đấu tuần là máy (ghi rõ 🤖) vì web chưa có máy chủ; khi bật Supabase có thể thay bằng người thật. */
'use strict';
(() => {
const M = (P.meta = {}), G = P.game, S = () => P.S();
const now = () => Date.now();
/* ---------- khởi tạo phần lưu ---------- */
M.init = () => {
  const s = S(), def = {
    coins: 50, fish: 2, food: { v: 80, t: now() }, skin: 'cam', skins: ['cam'], boost: 0,
    quests: { day: '', list: [], bonus: 0 }, spin: { day: '', used: 0, extra: 0 }, checkin: { n: 0, last: '' },
    league: { wk: '', xp: 0, tier: 0, last: null }, ach: {}, games: {}, liked: [], saved: [],
    cnt: { ans: 0, ok: 0, tok: 0, games: 0, spins: 0, likes: 0, wordle: 0, duel: 0, fed: 0, maxCombo: 0, trap: 0, ep: 0 },
  };
  for (const k in def) if (s[k] === undefined) s[k] = def[k];
  for (const k in def.cnt) if (s.cnt[k] === undefined) s.cnt[k] = 0;
  M.rollQuests(); M.rollLeague();
};
/* ---------- xu ---------- */
M.coin = (n, from) => {
  if (!n) return; const s = S(); s.coins = Math.max(0, s.coins + n); P.save();
  P.$$('.coinc b').forEach(b => b.textContent = P.fmt(s.coins));
  if (n > 0 && from && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const tgt = P.$('.coinc'), r = from.getBoundingClientRect ? from.getBoundingClientRect() : from;
    if (tgt) { const t = tgt.getBoundingClientRect(); for (let i = 0; i < Math.min(6, Math.ceil(n / 5)); i++) { const c = document.createElement('i'); c.className = 'coinfly'; c.textContent = '🪙'; c.style.left = (r.left + r.width / 2) + 'px'; c.style.top = (r.top + r.height / 2) + 'px'; document.body.appendChild(c);
      c.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${t.left - r.left - r.width / 2 + 10}px, ${t.top - r.top - r.height / 2}px) scale(.6)`, opacity: .4 }], { duration: 650 + i * 70, easing: 'cubic-bezier(.5,-0.3,.7,1)' }).onfinish = () => c.remove(); } }
  }
  if (S().coins >= 1000) M.ev('check');
};
M.spend = n => { const s = S(); if (s.coins < n) { P.toast(`Thiếu ${n - s.coins} 🪙. Trả lời đúng, chơi game, làm nhiệm vụ để có thêm.`, 2600); return false; } s.coins -= n; P.save(); P.$$('.coinc b').forEach(b => b.textContent = P.fmt(s.coins)); return true; };
M.boostOn = () => S().boost > now();
M.boostLeft = () => Math.max(0, Math.ceil((S().boost - now()) / 60000));
/* ---------- mèo đói / no: tụt 1 điểm mỗi 30 phút. No (≥ 60) thì trả lời đúng được gấp đôi xu ---------- */
M.food = () => { const f = S().food, v = Math.max(0, f.v - (now() - f.t) / 1800000); return Math.round(v); };
M.feed = () => { const s = S(); if (s.fish <= 0) { P.toast('Hết cá rồi. Mua cá ở Cửa hàng nhé 🐟'); return false; } if (M.food() >= 100) { P.toast('Tooez no căng rồi 😸'); return false; }
  s.fish--; s.food = { v: Math.min(100, M.food() + 30), t: now() }; s.cnt.fed++; P.save(); P.sfx('ok'); M.ev('fed'); return true; };
M.mood = () => { const f = M.food(); return f < 25 ? 'sad' : f < 50 ? 'idle' : 'happy'; };
/* ---------- gắn vào luồng học: mỗi câu trả lời, điểm kinh nghiệm, lên cấp ---------- */
const log0 = G.log;
G.log = (t, ok, ms) => { log0(t, ok, ms); const s = S(); s.cnt.ans++; M.ev('ans'); if (ok) { s.cnt.ok++; M.ev('ok'); M.coin((M.food() >= 60 ? 2 : 1) * (M.golden() ? 2 : 1)); M.pigAdd(M.golden() ? 2 : 1); } };
/* ⭐ theo độ khó: câu khó đáng giá hơn, bấm bừa hoặc câu đã thuộc thì gần như không có ⭐ */
const STAR = { mcq: 3, p7: 5, voc: 2, p2: 2, p2x: 2, p1: 2, snd: 2, para: 3, p5: 3, p5x: 3, p6: 4, sc: 6, case: 6, drama: 8, match: 2 };
const LISTEN = ['p2', 'p2x', 'p1', 'snd', 'sc', 'case'];
G.star = (t, ok, ms = 9999, card) => { if (!ok) return 0; let n = STAR[t] || 2;
  if (t === 'p7' ? ms < 2500 : LISTEN.includes(t) ? ms < 1200 : ms < 600) return 0;
  const k = card && card.key ? S().cards[card.key] : null; if (k && k.b >= 4) n = 1; return n; };
const add0 = G.addXp;
G.addXp = n => { const k = Math.min(3, (M.boostOn() ? 2 : 1) * (M.golden() ? 2 : 1)); M.rollLeague(); S().league.xp += n * k; const up = add0(n * k); if (up) { M.coin(40 + up * 10); if (up % 5 === 0) M.giveItem(); M.ev('check'); } return up; };
const trap0 = G.trap;
G.trap = (code, caught) => { trap0(code, caught); if (caught) { S().cnt.trap++; M.ev('trap'); } };
M.combo = n => { const s = S(); if (n > s.cnt.maxCombo) s.cnt.maxCombo = n; M.ev('combo', n); };
M.giveItem = () => { const s = S(), left = G.ITEMS.filter(i => !s.items.includes(i.id)); if (!left.length) { M.coin(150); return null; } const it = P.pick(left); s.items.push(it.id); P.save(); P.toast(`🎁 Quà: ${P.esc(it.name)} cho Tooez!`, 2600); return it; };

/* ---------- nhiệm vụ hằng ngày: 3 cái, đổi mỗi ngày. Xong cả 3: +1 lượt quay + rương ---------- */
const QPOOL = [
  { id: 'ans', ev: 'ans', ns: [20, 30, 40], t: n => `Trả lời ${n} câu bất kỳ` },
  { id: 'ok', ev: 'ok', ns: [12, 20, 25], t: n => `Trả lời đúng ${n} câu` },
  { id: 'tok', ev: 'tok', ns: [8, 12, 15], t: n => `Lướt ${n} clip` },
  { id: 'combo', ev: 'combo', max: 1, ns: [5, 7, 10], t: n => `Đạt combo ${n}` },
  { id: 'match', ev: 'match', ns: [5, 8, 12], t: n => `Ghép đúng ${n} cặp ở Ghép Đôi` },
  { id: 'drama', ev: 'drama', ns: [1], t: () => 'Hóng xong 1 chuyện drama' },
  { id: 'case', ev: 'case', ns: [1, 2], t: n => `Phá ${n} vụ án` },
  { id: 'fix', ev: 'fix', ns: [1], t: () => 'Sửa xong 1 email cho sếp Kim' },
  { id: 'ep', ev: 'ep', ns: [1], t: () => 'Xem 1 tập truyện Tooez' },
  { id: 'fed', ev: 'fed', ns: [1], t: () => 'Cho Tooez ăn 1 lần' },
];
M.rollQuests = () => {
  const s = S(), d = P.day(); if (s.quests.day === d && s.quests.list.every(q => QPOOL.some(x => x.id === q.id))) return;
  const rng = P.seeded('q-' + d + '-' + P.anon()), pool = QPOOL.slice(), list = [];
  while (list.length < 3) { const q = pool.splice(Math.floor(rng() * pool.length), 1)[0]; const n = q.ns[Math.floor(rng() * q.ns.length)]; list.push({ id: q.id, need: n, have: 0, done: 0 }); }
  s.quests = { day: d, list, bonus: 0 }; P.save();
};
M.questText = q => { const d = QPOOL.find(x => x.id === q.id); return d ? d.t(q.need) : ''; };
M.questReward = q => 30 + Math.min(40, Math.round(q.need / 2));
M.claimQuest = (i, el) => {
  const s = S(), q = s.quests.list[i]; if (!q || q.done || q.have < q.need) return;
  q.done = 1; const c = M.questReward(q); M.coin(c, el); G.addXp(20); P.sfx('chest'); P.buzz([20, 30, 20]);
  if (s.quests.list.every(x => x.done) && !s.quests.bonus) { s.quests.bonus = 1; s.spin.extra++; P.toast('🏆 Xong cả 3 nhiệm vụ! +1 lượt quay và 🎁 rương', 3000); M.chestSheet('Rương hoàn thành nhiệm vụ'); }
  P.save();
};
M.questsLeft = () => S().quests.list.filter(q => !q.done && q.have >= q.need).length;
/* ---------- sự kiện: cập nhật nhiệm vụ + thành tựu ---------- */
M.ev = (type, val = 1) => {
  const s = S(); M.rollQuests(); let ping = false;
  s.quests.list.forEach(q => { const def = QPOOL.find(x => x.id === q.id); if (!def || q.done || def.ev !== type) return;
    const before = q.have; q.have = def.max ? Math.max(q.have, val) : q.have + val; if (before < q.need && q.have >= q.need) ping = true; });
  if (ping) { P.sfx('gold'); P.toast('✅ Xong một nhiệm vụ! Vào Nhiệm vụ để nhận xu', 2400); }
  M.checkAch(); P.save();
};
/* ---------- điểm danh 7 ngày (không reset khi lỡ ngày: chỉ đi tiếp) ---------- */
M.CHECKIN = [{ c: 20 }, { c: 30 }, { fish: 3 }, { c: 50 }, { shield: 1 }, { c: 80 }, { chest: 1 }];
M.checkinReady = () => S().checkin.last !== P.day();
M.rewardText = r => r.c ? `${r.c} 🪙` : r.fish ? `${r.fish} 🐟` : r.shield ? '1 🛡️' : r.boost ? `⚡ x2 điểm ${r.boost} phút` : r.item ? '🎁 Đồ hiếm' : r.chest ? '🎁 Rương lớn' : '';
M.give = (r, el) => {
  const s = S();
  if (r.c) M.coin(r.c, el);
  if (r.fish) s.fish += r.fish;
  if (r.shield) s.streak.shields = Math.min(5, s.streak.shields + r.shield);
  if (r.boost) s.boost = Math.max(now(), s.boost) + r.boost * 60000;
  if (r.item) M.giveItem();
  if (r.chest) M.chestSheet('Rương điểm danh ngày 7');
  P.save();
};
M.doCheckin = el => { const s = S(); if (!M.checkinReady()) return null; const r = M.CHECKIN[s.checkin.n % 7]; s.checkin.n++; s.checkin.last = P.day(); M.give(r, el); P.sfx('chest'); P.save(); return r; };
/* ---------- vòng quay: 1 lượt miễn phí mỗi ngày + 1 lượt khi xong cả 3 nhiệm vụ. Ô to bằng nhau, tỉ lệ khác nhau (bảng công khai) ---------- */
M.WHEEL = [
  { l: '10 🪙', w: 30, r: { c: 10 }, col: '#FFE7A8' }, { l: '25 🪙', w: 24, r: { c: 25 }, col: '#C9F0E4' },
  { l: '2 🐟', w: 12, r: { fish: 2 }, col: '#CFE6FF' }, { l: '⚡ x2', w: 10, r: { boost: 10 }, col: '#E5DCFF' },
  { l: '50 🪙', w: 10, r: { c: 50 }, col: '#FFD3DC' }, { l: '🛡️', w: 7, r: { shield: 1 }, col: '#D9F2C2' },
  { l: '100 🪙', w: 5, r: { c: 100 }, col: '#FFC98F' }, { l: '🎁 Hiếm', w: 2, r: { item: 1 }, col: '#FFB3C8' },
];
M.spins = () => { const s = S(), d = P.day(); if (s.spin.day !== d) { s.spin = { day: d, used: 0, extra: 0 }; } return Math.max(0, 1 + s.spin.extra - s.spin.used); };
M.spinPick = () => { let r = Math.random() * 100; for (let i = 0; i < M.WHEEL.length; i++) { r -= M.WHEEL[i].w; if (r <= 0) return i; } return 0; };
/* ---------- rương (dùng chung) ---------- */
M.chestSheet = (title = 'Rương bí ẩn') => {
  const sh = P.sheet(`<div class="chest"><div class="chest-ic">🎁</div><h2>${P.esc(title)}</h2><p class="muted">Chạm để mở</p></div>`, { sticky: true, cls: 'center' });
  sh.el.onclick = () => {
    sh.el.onclick = null; const roll = Math.random() * 100; let html;
    if (roll < 35) { const it = M.giveItem(); html = it ? `<div class="chest-cat">${G.cat(110, { [it.slot]: it.id })}</div><h2>${P.esc(it.name)}!</h2><p class="muted">Mặc thử ở Tủ đồ.</p>` : '<div class="chest-ic">🪙</div><h2>+150 xu</h2>'; }
    else if (roll < 55) { S().fish += 3; html = '<div class="chest-ic">🐟</div><h2>+3 cá cho Tooez</h2>'; }
    else if (roll < 70) { M.give({ boost: 15 }); html = '<div class="chest-ic">⚡</div><h2>x2 điểm trong 15 phút</h2>'; }
    else { const c = P.rnd(6, 12) * 10; M.coin(c); html = `<div class="chest-ic">🪙</div><h2>+${c} xu</h2>`; }
    P.sfx('level'); P.buzz([30, 30, 60]); P.save();
    sh.el.innerHTML = `<div class="chest open">${html}<button class="btn pri wide" data-close>Tuyệt!</button></div>`; P.$('[data-close]', sh.el).onclick = sh.close;
  };
  return sh;
};
M.CHEST_RATES = [['Đồ cho mèo (hết đồ thì 150 xu)', 35], ['3 cá', 20], ['x2 điểm 15 phút', 15], ['60-120 xu', 30]];

/* ---------- giải đấu tuần: 10 người một bảng (bạn + 9 máy 🤖). Top 3 lên hạng, 2 người cuối xuống hạng ---------- */
M.TIERS = [['Đồng', '🥉'], ['Bạc', '🥈'], ['Vàng', '🥇'], ['Bạch kim', '💠'], ['Kim cương', '💎'], ['Huyền thoại', '👑']];
const BOTS = ['Mèo Mun', 'Cá Mập Từ Vựng', 'Bé Part 2', 'Thánh Paraphrase', 'Cú Đêm', 'Gấu Ngữ Pháp', 'Chuột Nghe', 'Sóc Siêng', 'Hổ 900+', 'Thỏ Lướt', 'Vịt Bẫy', 'Rùa Bền Bỉ', 'Chim Sớm', 'Báo Đốm'];
const BASE = [180, 380, 620, 920, 1300, 1850];
const weekId = (d = new Date()) => { const x = new Date(d); x.setHours(0, 0, 0, 0); const wd = (x.getDay() + 6) % 7; x.setDate(x.getDate() - wd); return P.day(x); };
M.weekLeft = () => { const st = new Date(weekId() + 'T00:00:00'); st.setDate(st.getDate() + 7); const h = Math.max(0, (st - now()) / 36e5); return h > 48 ? `${Math.ceil(h / 24)} ngày` : `${Math.ceil(h)} giờ`; };
M.board = (wk = S().league.wk, tier = S().league.tier, frac = null) => {
  const rng = P.seeded('lg-' + wk + '-' + tier + '-' + P.anon()), names = BOTS.slice(), bots = [];
  const st = new Date(wk + 'T00:00:00').getTime(), f = frac != null ? frac : Math.min(1, Math.max(0, (now() - st) / (7 * 864e5)));
  for (let i = 0; i < 9; i++) { const nm = names.splice(Math.floor(rng() * names.length), 1)[0]; const target = BASE[tier] * (0.35 + rng() * 1.3), curve = 0.75 + rng() * 0.6;
    bots.push({ name: '🤖 ' + nm, xp: Math.round(target * Math.pow(f, curve) / 5) * 5, bot: 1 }); }
  const me = { name: (S().name || 'Bạn') + ' (bạn)', xp: S().league.xp, me: 1 };
  return [...bots, me].sort((a, b) => b.xp - a.xp || (a.me ? -1 : 1));
};
M.rank = () => M.board().findIndex(x => x.me) + 1;
M.rollLeague = () => {
  const s = S(), wk = weekId(), L = s.league; if (L.wk === wk) return;
  if (L.wk && L.xp > 0 && !(P.cloud && P.cloud.on)) {
    const b = M.board(L.wk, L.tier, 1), r = b.findIndex(x => x.me) + 1, coins = [200, 140, 100, 70, 50, 40, 30, 20, 10, 10][r - 1];
    const move = r <= 3 && L.tier < M.TIERS.length - 1 ? 1 : r >= 9 && L.tier > 0 ? -1 : 0;
    L.last = { wk: L.wk, rank: r, tier: L.tier, move, coins, seen: 0 }; L.tier += move; s.coins += coins;
  }
  L.wk = wk; L.xp = 0; P.save();
};
/* ---------- thành tựu ---------- */
const lv = () => G.level().lv, caughtAll = () => Object.keys(P.deck.TRAPS).every(k => (S().traps[k] || {}).caught > 0);
const gb = id => (S().games[id] || {}).best || 0;
M.ACH = [
  ['first', '🐣', 'Bước đầu', 'Trả lời câu đầu tiên', s => s.cnt.ans >= 1, 10],
  ['a100', '💯', 'Trăm câu', 'Trả lời 100 câu', s => s.cnt.ans >= 100, 50],
  ['a500', '🧠', 'Não to', 'Trả lời 500 câu', s => s.cnt.ans >= 500, 150],
  ['a2000', '🏛️', 'Thư viện sống', 'Trả lời 2.000 câu', s => s.cnt.ans >= 2000, 400],
  ['c10', '🔥', 'Lửa lên', 'Combo 10', s => s.cnt.maxCombo >= 10, 50],
  ['c25', '☄️', 'Không thể cản', 'Combo 25', s => s.cnt.maxCombo >= 25, 150],
  ['st3', '📅', 'Ba ngày liền', 'Chuỗi 3 ngày', () => G.streakAlive() >= 3, 40],
  ['st7', '🗓️', 'Một tuần trọn', 'Chuỗi 7 ngày', () => G.streakAlive() >= 7, 120],
  ['st30', '🏆', 'Thói quen thép', 'Chuỗi 30 ngày', () => G.streakAlive() >= 30, 500],
  ['t10', '🪤', 'Thợ săn tập sự', 'Bắt 10 con bẫy', s => s.cnt.trap >= 10, 50],
  ['t50', '🕵️', 'Thám tử bẫy', 'Bắt 50 con bẫy', s => s.cnt.trap >= 50, 150],
  ['tall', '🧩', 'Đủ bộ bẫy', 'Bắt đủ 8 loại bẫy', caughtAll, 200],
  ['l5', '⭐', 'Cấp 5', 'Lên cấp 5', () => lv() >= 5, 60],
  ['l10', '🌟', 'Cấp 10', 'Lên cấp 10', () => lv() >= 10, 150],
  ['l20', '💫', 'Cấp 20', 'Lên cấp 20', () => lv() >= 20, 400],
  ['k50', '📱', 'Nghiện lướt', 'Lướt 50 clip', s => s.cnt.tok >= 50, 60],
  ['k300', '🛋️', 'Lướt xuyên đêm', 'Lướt 300 clip', s => s.cnt.tok >= 300, 250],
  ['ep7', '📺', 'Fan cứng', 'Xem 7 tập truyện', () => P.saga && P.saga.doneCount() >= 7, 100],
  ['boss', '⚔️', 'Qua phòng thi', 'Xong buổi thi thử đầu tiên', () => P.saga && !!P.saga.st().done[7], 100],
  ['gold10', '🥇', 'Mười thẻ vàng', '10 thẻ lên hạng vàng', s => Object.values(s.cards).filter(c => c.b >= 5).length >= 10, 150],
  ['duel', '🤺', 'Dám đấu', 'Đấu với bạn 1 lần', s => s.cnt.duel >= 1, 40],
  ['m10', '💘', 'Biết yêu', 'Ghép 10 cặp', s => (s.match || {}).n >= 10, 50],
  ['m100', '💞', 'Bậc thầy mai mối', 'Ghép 100 cặp', s => (s.match || {}).n >= 100, 300],
  ['d3', '🍵', 'Thánh hóng', 'Hóng xong 3 chuyện drama', s => Object.keys(s.drama || {}).length >= 3, 100],
  ['d10', '📱', 'Biết hết mọi chuyện', 'Hóng hết 10 chuyện drama', s => Object.keys(s.drama || {}).length >= 10, 400],
  ['c5', '🕵️', 'Thám tử chính thức', 'Phá 5 vụ án', s => Object.values(s.cases || {}).filter(r => r.ok >= 2).length >= 5, 120],
  ['c20', '🔎', 'Thám tử lão luyện', 'Phá 20 vụ án', s => Object.values(s.cases || {}).filter(r => r.ok >= 2).length >= 20, 400],
  ['f8', '✉️', 'Thư ký của sếp', 'Sửa hết 8 email', s => Object.keys(s.fix || {}).length >= 8, 300],
  ['rich', '💰', 'Đại gia', 'Có 1.000 xu cùng lúc', s => s.coins >= 1000, 100],
  ['fash', '👗', 'Tín đồ thời trang', 'Có 5 món đồ', s => s.items.length >= 5, 80],
  ['gold', '🏅', 'Lên giải Vàng', 'Vào giải Vàng', s => s.league.tier >= 2, 150],
  ['spin', '🎡', 'Tay quay', 'Quay 10 lần', s => s.cnt.spins >= 10, 50],
  ['fed', '🐟', 'Sen chăm mèo', 'Cho Tooez ăn 10 lần', s => s.cnt.fed >= 10, 60],
];
let achBusy = false;
M.checkAch = () => {
  if (achBusy) return; achBusy = true; const s = S();
  try { M.ACH.forEach(([id, ic, name, , test, c]) => { if (s.ach[id]) return; let ok = false; try { ok = test(s); } catch (e) {} if (!ok) return;
    s.ach[id] = P.day(); s.coins += c; P.$$('.coinc b').forEach(b => b.textContent = P.fmt(s.coins));
    setTimeout(() => { const t = document.createElement('div'); t.className = 'achpop'; t.innerHTML = `<span>${ic}</span><div><small>Thành tựu mới</small><b>${P.esc(name)}</b></div><em>+${c} 🪙</em>`; document.body.appendChild(t); P.sfx('gold'); setTimeout(() => t.remove(), 3200); }, 300); }); }
  finally { achBusy = false; }
};
/* ---------- thanh trên cùng: xu, cá, chuỗi, cấp, bùa ---------- */
M.topbar = () => { const s = S(), L = G.level();
  return `<div class="topbar"><a class="tb-me" href="#/toi"><span class="tb-av" style="--p:${Math.round(L.have / L.need * 100)}">${G.cat(30, s.equip, 'happy')}<b>${L.lv}</b></span></a>
    <a class="pill fire ${G.streakAlive() ? 'on' : ''}" href="#/nv"><span>🔥</span><b>${G.streakAlive()}</b></a>
    ${M.boostOn() || M.golden() ? `<span class="pill boost"><span>⚡</span><b>x${Math.min(3, (M.boostOn() ? 2 : 1) * (M.golden() ? 2 : 1))}</b></span>` : `<a class="pill fish ${M.food() < 40 ? 'hungry' : ''}" href="#/meo"><span>🐟</span><b>${s.fish}</b></a>`}
    <a class="pill coin coinc" href="#/shop"><span>🪙</span><b>${P.fmt(s.coins)}</b><i>+</i></a></div>${P.saga && !['', '#/'].includes(location.hash) && !location.hash.startsWith('#/tv') ? `<div class="sagarow">${P.saga.chip()}</div>` : ''}`; };
/* ---------- nhắc nghỉ 20 phút (dùng chung cho Lướt và Game) ---------- */
M.restReward = () => {
  const s = S(), r = s.sess && s.sess.rested;
  if (r && r < P.day()) { s.sess.rested = ''; P.save(); M.chestSheet('😴 Rương thưởng nghỉ đúng giờ!'); }
};
M.restCheck = (ms, onRest) => {
  const s = S(), d = P.day(); if (s.sess.day !== d) { s.sess.day = d; s.sess.ms = 0; s.sess.warned = 0; }
  s.sess.ms += ms; if (s.sess.ms < 20 * 60000 || s.sess.warned) return; s.sess.warned = 1; P.save();
  const sh = P.sheet(`<div class="chest open">${P.art('main', 130)}<h2>Tooez ngáp rồi...</h2><p>Bạn đã học 20 phút hôm nay. Não cần nghỉ để "lưu file". Mai quay lại có <b>rương thưởng</b> cho người nghỉ đúng giờ.</p><button class="btn pri wide" data-rest>Nghỉ thôi 😴</button><button class="btn wide" data-more>Thêm 5 phút nữa</button></div>`, { sticky: true, cls: 'center' });
  P.$('[data-rest]', sh.el).onclick = () => { s.sess.rested = d; P.save(); sh.close(); onRest && onRest(); };
  P.$('[data-more]', sh.el).onclick = () => sh.close();
};

/* ---------- GIỜ VÀNG 20:00-21:00: x2 xu, x2 điểm. Hẹn giờ mỗi ngày (cùng lúc mở câu bẫy hôm nay) ---------- */
M.golden = () => new Date().getHours() === 20;
M.goldenIn = () => { const d = new Date(), t = new Date(d); t.setHours(20, 0, 0, 0); if (d.getHours() >= 21) t.setDate(t.getDate() + 1); return Math.max(0, t - d); };
M.goldenLeft = () => { const d = new Date(), t = new Date(d); t.setHours(21, 0, 0, 0); return Math.max(0, t - d); };
M.hms = ms => { const x = Math.round(ms / 1000), h = Math.floor(x / 3600), m = Math.floor(x % 3600 / 60), sec = x % 60; return (h ? h + ':' : '') + String(m).padStart(h ? 2 : 1, '0') + ':' + String(sec).padStart(2, '0'); };
/* ---------- HEO ĐẤT: mỗi câu đúng bỏ 1 xu vào heo. Heo chỉ đập được từ ngày hôm sau, đập ra x1/x2/x3 (tỉ lệ công khai) ---------- */
M.PIG_RATES = [[1, 50], [2, 35], [3, 15]];
M.pig = () => S().pig || (S().pig = { c: 0, from: '' });
M.pigAdd = n => { const p = M.pig(); if (!p.c) p.from = P.day(); p.c = Math.min(500, p.c + n); };
M.pigReady = () => { const p = M.pig(); return p.c >= 10 && p.from && p.from < P.day(); };
M.pigSmash = () => { const p = M.pig(); if (!M.pigReady()) return null; let r = Math.random() * 100, mult = 1; for (const [m, w] of M.PIG_RATES) { r -= w; if (r <= 0) { mult = m; break; } }
  const total = p.c * mult; const base = p.c; p.c = 0; p.from = ''; S().cnt.pig = (S().cnt.pig || 0) + 1; M.coin(total); P.save(); return { base, mult, total }; };
/* ---------- "còn chút nữa thôi": tìm mục tiêu gần xong để mời làm nốt (không dọa, không trách) ---------- */
M.almost = () => {
  const s = S(); M.rollQuests();
  for (const q of s.quests.list) { const def = QPOOL.find(x => x.id === q.id); if (!def || q.done || def.max) continue; const left = q.need - q.have; if (left >= 1 && q.have > 0 && left <= Math.max(2, Math.ceil(q.need * .15)) && ['ans', 'ok', 'tok', 'match'].includes(def.ev)) return `Còn <b>${left}</b> ${def.ev === 'tok' ? 'clip' : def.ev === 'match' ? 'cặp' : 'câu'} nữa là xong nhiệm vụ “${P.esc(M.questText(q))}” (+${M.questReward(q)} 🪙)`; }
  const ch = s.chestEvery - s.sinceChest; if (ch >= 1 && ch <= 2) return `Còn <b>${ch}</b> câu đúng nữa là mở 🎁 rương`;
  const L = G.level(), n = Math.ceil(L.left / 10); if (n >= 1 && n <= 2) return `Còn <b>${n}</b> câu đúng nữa là lên <b>cấp ${L.lv + 1}</b> (+${40 + (L.lv + 1) * 10} 🪙)`;
  return null;
};
M.exitGuard = (leave, stay) => {
  const msg = M.almost(); if (!msg) return leave();
  const sh = P.sheet(`<div class="chest open">${P.art('peek', 120)}<h2>Ơ khoan đã...</h2><p>${msg}</p><button class="btn pri wide big" data-stay>Làm nốt ▶</button><button class="btn wide" data-go>Thôi, để sau</button></div>`, { cls: 'center' });
  P.$('[data-stay]', sh.el).onclick = () => { sh.close(); stay && stay(); }; P.$('[data-go]', sh.el).onclick = () => { sh.close(); leave(); };
};
/* ---------- điểm dự đoán theo ngày: để thấy mình đang lên ---------- */
M.predTrack = () => { const s = S(), pr = G.pred(); if (!s.predHist) s.predHist = {}; if (!pr.total) return { pr, delta: null };
  const d = P.day(); s.predHist[d] = pr.total; const prevDays = Object.keys(s.predHist).filter(k => k < d).sort(); const prev = prevDays.length ? s.predHist[prevDays[prevDays.length - 1]] : null;
  return { pr, delta: prev == null ? null : pr.total - prev }; };
/* ---------- TẤT TAY trong Lướt: đúng liền 3 câu thì được cược 20 xu, đúng thì nhận 60 ---------- */
M.BET = 20;
M.init();
// sau khi nhập mã / xóa tiến độ: tự bổ sung phần lưu còn thiếu
const S0 = P.S; let initing = false;
P.S = () => { const s = S0(); if (s.cnt === undefined && !initing) { initing = true; try { M.init(); } finally { initing = false; } } return s; };
})();
