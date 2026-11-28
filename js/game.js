/* TOOEZ Play - phần thưởng và tiến độ: điểm kinh nghiệm, cấp, chuỗi ngày + khiên, rương ngẫu nhiên, câu vàng,
   bộ sưu tập bẫy, đồ cho mèo, điểm dự đoán. Tỉ lệ rơi công khai ở trang Bộ sưu tập. */
'use strict';
(() => {
const G = (P.game = {});
const S = () => P.S();
/* ---------- cấp: cần 150 điểm cho cấp 1, mỗi cấp sau thêm 50 ---------- */
G.need = lv => 150 + 50 * (lv - 1);
G.level = (xp = S().xp) => { let lv = 1, x = xp; while (x >= G.need(lv)) { x -= G.need(lv); lv++; } return { lv, have: x, need: G.need(lv), left: G.need(lv) - x }; };
G.addXp = n => { const before = G.level().lv; S().xp += n; const after = G.level(); P.save(); return after.lv > before ? after.lv : 0; };
/* ---------- thống kê ---------- */
G.log = (t, ok, ms) => {
  const s = S(), d = P.day(); const by = s.stats.by[t] || (s.stats.by[t] = { n: 0, ok: 0 }); by.n++; if (ok) by.ok++;
  const dd = s.stats.days[d] || (s.stats.days[d] = { n: 0, ok: 0, ms: 0 }); dd.n++; if (ok) dd.ok++; dd.ms += Math.min(ms || 0, 60000);
  s.stats.hist.push([t, ok ? 1 : 0]); if (s.stats.hist.length > 400) s.stats.hist.splice(0, s.stats.hist.length - 400);
  G.touchStreak(); P.save();
};
/* ---------- chuỗi ngày: một ngày tính nếu làm ≥ 8 thẻ. Lỡ ngày thì khiên tự đỡ (mỗi khiên đỡ 1 ngày) ---------- */
G.touchStreak = () => {
  const s = S(), st = s.streak, today = P.day(), n = (s.stats.days[today] || {}).n || 0;
  if (n < 8 || st.last === today) return;
  const gap = st.last ? P.daysBetween(st.last, today) : 1;
  if (gap === 1) st.n++;
  else if (gap > 1 && st.shields >= gap - 1) { st.shields -= gap - 1; st.n++; P.toast(`🛡️ Khiên đã đỡ ${gap - 1} ngày bạn lỡ. Chuỗi vẫn giữ!`, 3000); }
  else st.n = 1;
  st.last = today; P.toast(`🔥 Chuỗi ${st.n} ngày!`, 1800); P.sfx('combo');
};
G.streakAlive = () => { const st = S().streak; if (!st.last) return 0; const gap = P.daysBetween(st.last, P.day()); return gap <= 1 + st.shields ? st.n : 0; };
/* ---------- bẫy đã gặp / đã bắt (bắt = quẹt đúng "không hợp" ở thẻ có bẫy) ---------- */
G.trap = (code, caught) => { if (!code) return; const t = S().traps[code] || (S().traps[code] = { seen: 0, caught: 0, streak: 0 }); t.seen++; if (caught) { t.caught++; t.streak++; } else t.streak = 0; };
G.trapLevel = code => { const t = S().traps[code]; return !t ? 0 : t.caught >= 15 ? 3 : t.caught >= 6 ? 2 : t.caught >= 1 ? 1 : 0; };
/* ---------- đồ cho mèo ---------- */
G.ITEMS = [
  { id: 'party', slot: 'hat', name: 'Mũ sinh nhật' }, { id: 'beanie', slot: 'hat', name: 'Mũ len' }, { id: 'crown', slot: 'hat', name: 'Vương miện' },
  { id: 'chef', slot: 'hat', name: 'Mũ đầu bếp' }, { id: 'cap', slot: 'hat', name: 'Mũ lưỡi trai' }, { id: 'round', slot: 'eyes', name: 'Kính tròn' },
  { id: 'sun', slot: 'eyes', name: 'Kính râm' }, { id: 'bow', slot: 'neck', name: 'Nơ' }, { id: 'tie', slot: 'neck', name: 'Cà vạt đi làm' },
  { id: 'scarf', slot: 'neck', name: 'Khăn quàng' }, { id: 'phones', slot: 'ears', name: 'Tai nghe' }, { id: 'coffee', slot: 'hand', name: 'Ly cà phê' },
];
/* ---------- rương: sau mỗi 7-12 câu đúng (ngẫu nhiên). Tỉ lệ: đồ cho mèo 30%, khiên 15%, điểm thưởng 45%, mẹo thi 10% ---------- */
G.RATES = [['item', 30, 'Đồ cho mèo'], ['shield', 15, 'Khiên giữ chuỗi'], ['xp', 45, 'Điểm thưởng 30-80'], ['tip', 10, 'Mẹo thi TOEIC']];
const TIPS = ['Part 2: đáp án lặp lại từ trong câu hỏi thường là bẫy.', 'Part 1: tranh không có người mà câu dùng "is being" thì gần như chắc chắn sai.', 'Part 3-4: đọc trước câu hỏi trong lúc audio đọc hướng dẫn.', 'Câu hỏi thứ 3 của mỗi đoạn Part 3-4 thường nằm ở 1-2 câu cuối.', 'Câu hỏi lựa chọn (A or B) gần như không bao giờ trả lời bằng Yes/No.', '"Why don\'t we...?" là lời gợi ý, không phải câu hỏi lý do.', 'Part 5: nhìn 4 đáp án trước để biết đây là câu từ loại, ngữ pháp hay từ vựng.', 'Part 7: câu NOT thì gạch 3 đáp án tìm thấy, còn lại là đáp án.', 'Đáp án đúng thường nói lại ý trong bài bằng từ khác (paraphrase).', 'Không chắc thì chọn tạm rồi đi tiếp, đừng mắc kẹt ở một câu.'];
G.chestDue = () => S().sinceChest >= S().chestEvery;
G.openChest = () => {
  const s = S(); s.sinceChest = 0; s.chestEvery = P.rnd(7, 12);
  let r = Math.random() * 100, kind = 'xp'; for (const [k, w] of G.RATES) { r -= w; if (r <= 0) { kind = k; break; } }
  if (kind === 'item') { const left = G.ITEMS.filter(i => !s.items.includes(i.id)); if (!left.length) kind = 'xp'; else { const it = P.pick(left); s.items.push(it.id); s.equip[it.slot] = it.id; P.save(); return { kind, item: it }; } }
  if (kind === 'shield') { s.streak.shields = Math.min(5, s.streak.shields + 1); P.save(); return { kind }; }
  if (kind === 'tip') { P.save(); return { kind, tip: P.pick(TIPS) }; }
  const n = P.rnd(3, 8) * 10; const up = G.addXp(n); return { kind: 'xp', n, up };
};
/* ---------- điểm dự đoán (thô): thẻ nhị phân đổi ra tỉ lệ đúng 4 lựa chọn tương đương, thẻ format đề tính thẳng ---------- */
const TBL = { L: [[0, 5], [10, 5], [20, 60], [30, 110], [40, 165], [50, 220], [60, 280], [70, 335], [80, 395], [90, 450], [95, 485], [100, 495]],
  R: [[0, 5], [10, 5], [20, 40], [30, 85], [40, 135], [50, 190], [60, 245], [70, 300], [80, 360], [90, 420], [95, 460], [100, 495]] };
const conv = (raw, t) => { for (let i = 1; i < t.length; i++) if (raw <= t[i][0]) { const [x0, y0] = t[i - 1], [x1, y1] = t[i]; return Math.round((y0 + (y1 - y0) * (raw - x0) / (x1 - x0)) / 5) * 5; } return 495; };
G.pred = () => {
  const h = S().stats.hist, out = {};
  for (const sec of ['L', 'R']) {
    let w = 0, sum = 0, n = 0;
    h.forEach(([t, ok]) => { const T = P.deck.TYPES[t]; if (!T || T.sec !== sec) return; n++;
      if (P.deck.make && /x$|^sc$/.test(t)) { w += 2; sum += 2 * ok; } else { w += 1; sum += ok; } });
    if (n < 30) { out[sec] = null; continue; }
    // đúng ở thẻ nhị phân: một nửa là may mắn. p = 2a - 1 là phần "biết thật", rồi cộng phần đoán trúng của 4 lựa chọn
    const a = sum / w, know = Math.max(0, Math.min(1, 2 * a - 1)), a4 = know + (1 - know) / 4;
    out[sec] = conv(Math.round(a4 * 100), TBL[sec]);
  }
  return out.L != null && out.R != null ? { ...out, total: out.L + out.R } : out;
};
/* ---------- mèo Tooez (SVG) + đồ đang mặc ---------- */
G.cat = (size = 120, equip = S().equip, mood = 'happy') => {
  const e = equip || {};
  const hat = { party: '<path d="M44 14 60 -14 76 14Z" fill="#FF6B8B" stroke="#221A4D" stroke-width="3"/><circle cx="60" cy="-15" r="5" fill="#FFD84D" stroke="#221A4D" stroke-width="2"/>',
    beanie: '<path d="M30 22Q60 -6 90 22Z" fill="#6C4CF1" stroke="#221A4D" stroke-width="3"/><circle cx="60" cy="2" r="6" fill="#fff" stroke="#221A4D" stroke-width="2"/>',
    crown: '<path d="M38 18 42 0 52 12 60 -4 68 12 78 0 82 18Z" fill="#FFD84D" stroke="#221A4D" stroke-width="3" stroke-linejoin="round"/>',
    chef: '<path d="M40 20V8a10 10 0 0 1 8-14 12 12 0 0 1 24 0 10 10 0 0 1 8 14v12Z" fill="#fff" stroke="#221A4D" stroke-width="3"/>',
    cap: '<path d="M32 22Q60 0 88 22Z" fill="#FF6B5B" stroke="#221A4D" stroke-width="3"/><path d="M84 20h20" stroke="#221A4D" stroke-width="5" stroke-linecap="round"/>' }[e.hat] || '';
  const eyes = { round: '<g fill="none" stroke="#221A4D" stroke-width="3"><circle cx="46" cy="52" r="9"/><circle cx="74" cy="52" r="9"/><path d="M55 52h10"/></g>',
    sun: '<g stroke="#221A4D" stroke-width="3"><rect x="34" y="44" width="22" height="14" rx="5" fill="#221A4D"/><rect x="64" y="44" width="22" height="14" rx="5" fill="#221A4D"/><path d="M56 50h8"/></g>' }[e.eyes] || '';
  const neck = { bow: '<path d="M50 88 60 94 70 88 70 100 60 94 50 100Z" fill="#FF6B8B" stroke="#221A4D" stroke-width="2.5"/>',
    tie: '<path d="M56 88h8l-2 6 4 18-6 6-6-6 4-18Z" fill="#6C4CF1" stroke="#221A4D" stroke-width="2.5"/>',
    scarf: '<path d="M34 86Q60 98 86 86L84 96Q60 106 36 96Z" fill="#2FB38A" stroke="#221A4D" stroke-width="2.5"/><path d="M76 96l4 16 8-2-4-15" fill="#2FB38A" stroke="#221A4D" stroke-width="2.5"/>' }[e.neck] || '';
  const ears = e.ears === 'phones' ? '<path d="M24 52Q24 10 60 10T96 52" fill="none" stroke="#221A4D" stroke-width="5"/><rect x="16" y="46" width="14" height="22" rx="6" fill="#6C4CF1" stroke="#221A4D" stroke-width="3"/><rect x="90" y="46" width="14" height="22" rx="6" fill="#6C4CF1" stroke="#221A4D" stroke-width="3"/>' : '';
  const hand = e.hand === 'coffee' ? '<g transform="translate(92 92)"><rect x="0" y="0" width="16" height="20" rx="3" fill="#fff" stroke="#221A4D" stroke-width="2.5"/><rect x="0" y="6" width="16" height="7" fill="#C98B4E"/><path d="M16 5q7 0 7 6t-7 6" fill="none" stroke="#221A4D" stroke-width="2.5"/></g>' : '';
  const mouth = mood === 'sad' ? '<path d="M53 72q7-6 14 0" fill="none" stroke="#221A4D" stroke-width="3" stroke-linecap="round"/>' : mood === 'sleep' ? '<path d="M55 71h10" stroke="#221A4D" stroke-width="3" stroke-linecap="round"/>' : '<path d="M52 68q8 8 16 0" fill="none" stroke="#221A4D" stroke-width="3" stroke-linecap="round"/>';
  const eye = mood === 'sleep' ? '<path d="M40 52q6 4 12 0M68 52q6 4 12 0" fill="none" stroke="#221A4D" stroke-width="3" stroke-linecap="round"/>' : '<circle cx="46" cy="52" r="4.5" fill="#221A4D"/><circle cx="74" cy="52" r="4.5" fill="#221A4D"/><circle cx="47.5" cy="50.5" r="1.4" fill="#fff"/><circle cx="75.5" cy="50.5" r="1.4" fill="#fff"/>';
  return `<svg class="cat" viewBox="-6 -24 132 150" width="${size}" height="${size * 150 / 132}" aria-hidden="true">
    <path d="M60 122q-30 0-34-22 34 10 68 0-4 22-34 22Z" fill="#FFA640" stroke="#221A4D" stroke-width="3"/>
    <path d="M26 40 20 6 46 24M94 40l6-34-26 18" fill="#FFA640" stroke="#221A4D" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M27 14 30 32l11-7M93 14l-3 18-11-7" fill="#FF9DB0"/>
    <ellipse cx="60" cy="58" rx="40" ry="34" fill="#FFA640" stroke="#221A4D" stroke-width="3.5"/>
    <path d="M48 26v9M60 24v10M72 26v9" stroke="#E07A1F" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="60" cy="72" rx="16" ry="11" fill="#FFF4E2"/>${eye}${eyes}<path d="M57 63h6l-3 3Z" fill="#FF6B8B"/>${mouth}
    <circle cx="34" cy="66" r="5" fill="#FFB8C6"/><circle cx="86" cy="66" r="5" fill="#FFB8C6"/>${ears}${neck}${hat}${hand}</svg>`;
};
})();
