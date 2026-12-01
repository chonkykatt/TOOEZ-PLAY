/* TOOEZ Play - phần thưởng và tiến độ: điểm kinh nghiệm, cấp, chuỗi ngày + khiên, rương ngẫu nhiên, câu vàng,
   bộ sưu tập bẫy, đồ cho mèo, điểm dự đoán. Tỉ lệ rơi công khai ở trang Bộ sưu tập. */
'use strict';
(() => {
const G = (P.game = {});
const S = () => P.S();
/* ---------- cấp: cần 150 điểm cho cấp 1, mỗi cấp sau thêm 50 ---------- */
G.need = lv => 150 + 50 * (lv - 1);
G.level = (xp = S().xp) => { let lv = 1, x = xp; while (x >= G.need(lv)) { x -= G.need(lv); lv++; } return { lv, have: x, need: G.need(lv), left: G.need(lv) - x }; };
G.xpMult = () => 1;
G.addXp = n => { const d = Math.max(0, Math.round((n || 0) * G.xpMult())); if (!d) return 0; const before = G.level().lv; S().xp += d; const after = G.level().lv, up = after > before ? after : 0; P.emit('xp', d, up); P.save(); return up; };
/* ---------- thống kê ---------- */
G.log = (t, ok, ms) => {
  const s = S(), d = P.day(); const by = s.stats.by[t] || (s.stats.by[t] = { n: 0, ok: 0 }); by.n++; if (ok) by.ok++;
  const dd = s.stats.days[d] || (s.stats.days[d] = { n: 0, ok: 0, ms: 0 }); dd.n++; if (ok) dd.ok++; dd.ms += Math.min(ms || 0, 60000);
  s.stats.hist.push([t, ok ? 1 : 0]); if (s.stats.hist.length > 400) s.stats.hist.splice(0, s.stats.hist.length - 400);
  P.emit('log', t, ok, ms);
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
G.trap = (code, caught) => { if (!code) return; const t = S().traps[code] || (S().traps[code] = { seen: 0, caught: 0, streak: 0 }); t.seen++; if (caught) { t.caught++; t.streak++; } else t.streak = 0; P.emit('trap', code, caught); };
G.trapLevel = code => { const t = S().traps[code]; return !t ? 0 : t.caught >= 15 ? 3 : t.caught >= 6 ? 2 : t.caught >= 1 ? 1 : 0; };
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
/* ---------- đồ & hình mèo Tooez: định nghĩa đầy đủ trong js/mascot.js ---------- */
G.ITEMS = [];
G.cat = () => '';
})();
