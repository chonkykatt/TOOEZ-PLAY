/* TOOEZ Play - các màn: Hôm nay, Lướt, Tập truyện, Thi thử (boss), Câu bẫy hôm nay, Đấu với bạn, Bộ sưu tập, Tổng kết, Tôi. */
'use strict';
(() => {
const { $, $$, esc } = P;
const S = () => P.S(), G = () => P.game, D = () => P.deck, ST = () => window.STORY;

/* ================= truyện: tập nào đang mở ================= */
const story = () => {
  const s = S().story, eps = ST().eps, done = Object.keys(s.done).length, n = Math.min(done + 1, eps.length);
  const prev = s.done[n - 1], today = P.day();
  const finished = done >= eps.length;
  const open = !finished && (n === 1 || (prev && prev.day < today));
  return { n, ep: eps[n - 1], prev, open, finished, done };
};
const untilMidnight = () => { const d = new Date(); d.setHours(24, 0, 0, 0); const m = Math.round((d - Date.now()) / 60000); return m >= 60 ? `${Math.floor(m / 60)} giờ ${m % 60} phút` : `${m} phút`; };
const deckName = k => { const T = D().TYPES[k] || {}; return `${T.icon || ''} ${T.name || k}`; };

/* ================= Lướt ================= */
P.route(/^\/luot$/, view => {
  const s = S(), first = !s.onboard && !Object.keys(s.cards).length;
  const run = () => P.feed.run(view, {
    mode: 'main',
    source: st => D().next({ used: st.used, format: st.n > 0 && st.n % 12 === 11 }),
    onDone: st => { if (st.n) summary(view, st); else P.go('#/'); },
  });
  run();
  if (first) {
    const sh = P.sheet(`<div class="chest open">${P.art('wave', 140)}<h2>Chào bạn, tớ là Tooez!</h2>
      <p>Mỗi thẻ là một câu TOEIC nhỏ. Không cần nghĩ nhiều:</p><div class="howto"><div>👉 Quẹt <b>phải</b>: đúng / hợp</div><div>👈 Quẹt <b>trái</b>: sai / không hợp</div><div>👆 Quẹt <b>lên</b>: chưa chắc</div><div>✋ <b>Giữ lâu</b>: xem gợi ý</div></div>
      <p class="small muted">Máy tính: dùng phím ← → ↑. Có tiếng, nhớ bật loa nhé.</p><button class="btn pri wide" data-close>Chơi thôi! 🐾</button></div>`, { cls: 'center' });
    // sau ~6 thẻ đầu: giới thiệu câu chuyện + hẹn giờ học (hẹn cụ thể giúp thành thói quen)
    const chk = setInterval(() => { if (Object.keys(S().cards).length >= 6 && !S().onboard) { clearInterval(chk); onboardSheet(); } }, 1500);
    const old = P.leave; P.leave = () => { clearInterval(chk); old && old(); };
  }
});
const onboardSheet = () => {
  const s = S();
  const sh = P.sheet(`<div class="onb"><div class="chest-cat">${P.art('peek', 120)}</div><h2>Giúp tớ một chuyện nhé?</h2><p>${esc(ST().intro)}</p>
    <p><b>Mỗi ngày một tập.</b> Bạn chọn giúp tớ làm gì, rồi cùng tớ qua vài thẻ. Bạn học càng đều, tớ càng gần 750.</p>
    <div class="lbl">Bạn sẽ chơi 5 phút vào lúc nào?</div><div class="opts2" id="ob-t">${[['07:30', 'Trên đường đi học, làm'], ['12:30', 'Nghỉ trưa'], ['20:00', 'Sau bữa tối'], ['22:30', 'Trước khi ngủ']].map(([v, n]) => `<button data-v="${v}">${n}<small>${v}</small></button>`).join('')}</div>
    <div class="lbl">Điểm bạn muốn đạt?</div><div class="opts2" id="ob-a">${[450, 550, 650, 750, 850].map(v => `<button data-v="${v}" class="${v === s.aim ? 'on' : ''}">${v}</button>`).join('')}</div>
    <button class="btn pri wide" id="ob-go">Đồng ý, giúp Tooez! 🐾</button><button class="btn wide" data-close>Để sau</button></div>`, { cls: 'tall' });
  const pick = (id, f) => $$(`#${id} button`, sh.el).forEach(b => b.onclick = () => { $$(`#${id} button`, sh.el).forEach(x => x.classList.remove('on')); b.classList.add('on'); f(b.dataset.v); });
  pick('ob-t', v => s.remindAt = v); pick('ob-a', v => s.aim = +v);
  $('#ob-go', sh.el).onclick = () => { s.onboard = 1; P.save(); sh.close(); P.toast(s.remindAt ? `⏰ Hẹn bạn lúc ${s.remindAt} mỗi ngày. Thêm nhắc nhở vào lịch ở mục Tôi.` : 'Đã lưu!', 3200); setTimeout(() => P.go('#/tap/1'), 300); };
  sh.el.closest('.sheet-bg').addEventListener('click', () => { if (!s.onboard) { s.onboard = 1; P.save(); } });
};
P.onboardSheet = () => onboardSheet();
const summary = (view, st) => {
  const acc = st.n ? Math.round(st.ok / st.n * 100) : 0, L = G().level();
  view.innerHTML = `<div class="page center-page"><div class="chest-cat">${G().cat(120)}</div><h1>Ván này: ${st.ok}/${st.n} đúng</h1>
    <div class="chips"><span class="chip">🎯 ${acc}%</span><span class="chip">🔥 Combo dài nhất ${st.best}</span>${st.gold ? `<span class="chip">✨ ${st.gold} câu vàng</span>` : ''}</div>
    <div class="lvbar"><i style="width:${L.have / L.need * 100}%"></i><span>Cấp ${L.lv} - còn ${Math.ceil(L.left / 10)} câu đúng lên cấp</span></div>
    <p class="muted">${acc >= 85 ? 'Quá đỉnh! Mai tớ sẽ cho thẻ khó hơn chút.' : acc >= 60 ? 'Ổn áp! Những thẻ sai sẽ quay lại đúng lúc bạn sắp quên.' : 'Không sao, thẻ sai sẽ quay lại. Sai rồi nhớ mới lâu.'}</p>
    <a class="btn pri wide" href="#/luot">Thêm 1 ván ▶</a><a class="btn wide" href="#/">Về nhà</a></div>`;
};

/* ================= Tập truyện ================= */
/* (tập truyện: xem js/story.js) */
P.route(/^\/bay$/, view => {
  const day = P.day(), rec = S().daily[day], now = new Date();
  if (now.getHours() < 20 && !rec) {
    view.innerHTML = `<div class="page center-page"><div class="chest-cat">${G().cat(110, S().equip, 'sleep')}</div><h1>Câu bẫy hôm nay</h1><p>Mở lúc <b>20:00</b>. Mỗi ngày một câu bẫy khó, ai cũng làm chung một câu.</p><p class="small muted">Còn ${19 - now.getHours()} giờ ${60 - now.getMinutes()} phút</p><a class="btn pri wide" href="#/luot">Lướt thẻ trong lúc chờ ▶</a><a class="btn wide" href="#/">Về nhà</a></div>`;
    return;
  }
  if (rec) return trapResult(view, day, rec);
  // chọn câu theo ngày: thẻ Part 2 có câu nhiễu thuộc loại bẫy rõ ràng (lặp từ, gần âm, sai dạng)
  const rng = P.seeded('trap-' + day); let key = null;
  for (let i = 0; i < 60 && !key; i++) { const x = window.CARDS.P2[Math.floor(rng() * window.CARDS.P2.length)]; const j = [0, 1, 2].find(k => k !== x.a && /lặp|âm|yes\/no|trả lời/i.test(x.why[k] || '')); if (j != null) key = `p2|${x.id}|${j}`; }
  key = key || D().newKey('p2', rng);
  P.feed.run(view, { mode: 'daily', limit: 1, chests: false, golden: false, requeue: false, source: st => st.n ? null : key,
    onDone: st => { if (!st.n) return P.go('#/'); const r = { ok: st.ok === 1, key }; S().daily[day] = r; P.save(); P.community.daily(day, r.ok); trapResult(view, day, r); } });
});
const trapResult = async (view, day, r) => {
  const c = D().make(r.key), stat = P.community.on ? await P.community.dailyStats(day) : null;
  const days = Object.entries(S().daily).sort(), streak = (() => { let n = 0; for (let i = days.length - 1; i >= 0 && days[i][1].ok; i--) n++; return n; })();
  view.innerHTML = `<div class="page center-page"><div class="chest-cat">${G().cat(110, S().equip, r.ok ? 'happy' : 'sad')}</div><h1>${r.ok ? 'Né bẫy thành công!' : 'Dính bẫy rồi 😿'}</h1>
    ${c ? `<div class="card left"><p class="en">🙋 ${esc(c.q)}<br>💬 ${esc(c.ans)}</p><p><b>${c.truth ? 'Câu đáp này HỢP.' : 'Câu đáp này KHÔNG hợp.'}</b> ${esc(c.why)}</p>${c.trap ? `<p class="small">${D().TRAPS[c.trap].icon} ${esc(D().TRAPS[c.trap].name)}: ${esc(D().TRAPS[c.trap].tip)}</p>` : ''}</div>` : ''}
    ${stat ? `<p>${Math.round(stat.ok / stat.n * 100)}% trong ${P.fmt(stat.n)} người né được câu này.</p>` : ''}
    <p class="small">Chuỗi né bẫy: <b>${streak}</b> ngày liền</p><button class="btn pri wide" id="share">📤 Khoe kết quả</button><a class="btn wide" href="#/">Về nhà</a></div>`;
  $('#share', view).onclick = () => share(`Câu bẫy TOEIC hôm nay ${day.split('-').reverse().slice(0, 2).join('/')}: ${r.ok ? '🟩 Né được' : '🟥 Dính bẫy'} - chuỗi ${streak} ngày. Thử không? 🐾`, location.href.split('#')[0] + '#/bay');
};
const share = async (text, url) => { try { if (navigator.share) { await navigator.share({ text, url }); return; } } catch (e) { return; } try { await navigator.clipboard.writeText(text + ' ' + url); P.toast('Đã chép, dán vào tin nhắn là xong!'); } catch (e) { prompt('Chép đoạn này:', text + ' ' + url); } };

/* ================= Đấu với bạn (không cần máy chủ: hai người cùng một bộ thẻ nhờ hạt giống) ================= */
P.route(/^\/dau(?:\/([\w-]+))?(?:\?(.*))?$/, (view, seed, qs) => {
  const q = new URLSearchParams(qs || ''), them = q.get('ai') ? { n: q.get('ai').slice(0, 20), s: +q.get('d') || 0 } : null;
  if (!seed) seed = Math.random().toString(36).slice(2, 8);
  view.innerHTML = `<div class="page center-page"><div class="chest-cat">${G().cat(110)}</div><h1>⚔️ Đấu 10 thẻ</h1>
    ${them ? `<p><b>${esc(them.n)}</b> được <b>${them.s}/10</b>. Đến lượt bạn! Cùng 10 thẻ y hệt.</p>` : '<p>Làm 10 thẻ, rồi gửi link cho bạn. Bạn bạn sẽ làm đúng 10 thẻ đó và so điểm.</p>'}
    <div class="lbl">Tên hiện cho bạn kia thấy</div><input class="inp" id="nm" maxlength="20" value="${esc(S().name || '')}" placeholder="VD: Lan">
    <button class="btn pri wide big" id="go">Bắt đầu ▶</button><a class="btn wide" href="#/">Về nhà</a></div>`;
  $('#go', view).onclick = () => {
    const nm = $('#nm', view).value.trim() || 'Bạn'; S().name = nm; P.save();
    const rng = P.seeded('duel-' + seed), keys = []; const types = ['p2', 'p1', 'snd', 'para', 'p2', 'voc', 'p1', 'p2', 'para', 'p5'];
    types.forEach(t => { let k = null; for (let i = 0; i < 20 && (!k || keys.includes(k)); i++) k = D().newKey(t, rng); keys.push(k); });
    P.feed.run(view, { mode: 'duel', limit: 10, chests: false, golden: false, requeue: false, source: st => keys[st.n] || null,
      onDone: st => {
        if (st.n < 10) return P.go('#/');
        S().cnt.duel++; P.meta.ev('check'); const me = st.ok, link = `${location.href.split('#')[0]}#/dau/${seed}?ai=${encodeURIComponent(nm)}&d=${me}`;
        const verdict = them ? (me > them.s ? `🏆 Bạn thắng ${esc(them.n)}!` : me === them.s ? '🤝 Hòa!' : `😼 ${esc(them.n)} thắng lần này`) : `Bạn được ${me}/10`;
        view.innerHTML = `<div class="page center-page"><div class="chest-cat">${G().cat(120, S().equip, them && me < them.s ? 'sad' : 'happy')}</div><h1>${verdict}</h1>
          ${them ? `<div class="vs"><div><b>${me}</b><span>${esc(nm)}</span></div><div>vs</div><div><b>${them.s}</b><span>${esc(them.n)}</span></div></div>` : ''}
          <p>Gửi link này cho bạn bè, họ sẽ làm đúng 10 thẻ bạn vừa làm.</p><button class="btn pri wide" id="sh">📤 Thách đấu bạn bè</button><a class="btn wide" href="#/dau">Ván mới</a><a class="btn wide" href="#/">Về nhà</a></div>`;
        $('#sh', view).onclick = () => share(`${nm} được ${me}/10 thẻ TOEIC. Dám đấu không? ⚔️🐾`, link);
      } });
  };
});

/* ================= Bộ sưu tập ================= */
P.route(/^\/bst(?:\/(\w+))?$/, (view, tab = 'bay') => {
  const s = S(), tabs = [['bay', '🪤 Bẫy'], ['tu', '📚 Thẻ từ'], ['tt', '🏅 Thành tựu'], ['rate', '🎲 Tỉ lệ rơi']];
  if (tab === 'do') return P.go('#/shop');
  let body = '';
  if (tab === 'tt') body = P.achHtml();
  if (tab === 'bay') body = `<p class="small muted">Mỗi lần quẹt đúng "không hợp" ở thẻ có bẫy là bắt được một con. Bắt 1 / 6 / 15 lần để lên 1, 2, 3 sao.</p><div class="traps">${Object.entries(D().TRAPS).map(([k, T]) => { const t = s.traps[k] || { seen: 0, caught: 0 }, lv = G().trapLevel(k);
    return `<div class="trap ${lv ? '' : 'locked'}"><div class="ti">${lv ? T.icon : '❔'}</div><div><b>${esc(T.name)}</b> ${'★'.repeat(lv)}${'☆'.repeat(3 - lv)}<div class="small">${esc(T.tip)}</div><div class="small faint">Bắt được ${t.caught} - gặp ${t.seen}</div></div></div>`; }).join('')}</div>`;
  if (tab === 'tu') { const words = Object.entries(s.cards).filter(([k]) => k.startsWith('voc|')), tier = b => b >= 5 ? 'vang' : b >= 3 ? 'bac' : 'dong';
    const cnt = { dong: 0, bac: 0, vang: 0 }; words.forEach(([, c]) => cnt[tier(c.b)]++);
    const list = words.sort((a, b) => b[1].b - a[1].b).slice(0, 60).map(([k, c]) => { const w = window.CARDS.VOC.find(x => x.id === k.split('|')[1]); return w ? `<span class="wchip ${tier(c.b)}">${esc(w.w)}</span>` : ''; }).join('');
    body = `<p class="small muted">Ôn đúng hạn thì thẻ lên hạng: đồng → bạc → vàng. Thẻ vàng là từ bạn đã nhớ chắc.</p><div class="chips"><span class="chip dong">🥉 ${cnt.dong}</span><span class="chip bac">🥈 ${cnt.bac}</span><span class="chip vang">🥇 ${cnt.vang}</span></div><div class="words">${list || '<p class="muted">Chưa có thẻ từ nào. Lướt thẻ để bắt đầu!</p>'}</div>`; }
  if (tab === 'do') body = `<div class="closet"><div class="hero-cat">${G().cat(140)}</div></div><div class="items">${G().ITEMS.map(it => { const own = s.items.includes(it.id), on = s.equip[it.slot] === it.id;
    return `<button class="item ${own ? '' : 'locked'} ${on ? 'on' : ''}" data-it="${it.id}" ${own ? '' : 'disabled'}><div>${own ? G().cat(54, { [it.slot]: it.id }) : '❔'}</div><small>${own ? esc(it.name) : 'Chưa mở'}</small></button>`; }).join('')}</div><p class="small muted">Đồ rơi ngẫu nhiên từ rương. Bấm để mặc / cởi.</p>`;
  if (tab === 'rate') body = `<p>Rương xuất hiện sau mỗi 7-12 câu đúng (ngẫu nhiên). Tỉ lệ bên trong:</p><table class="tbl">${G().RATES.map(([, w, n]) => `<tr><td>${esc(n)}</td><td>${w}%</td></tr>`).join('')}</table><p class="small muted">Câu vàng (x3 điểm): 1/12 câu đúng. Vòng quay: ${P.meta.WHEEL.map(w => `${esc(w.l)} ${w.w}%`).join(' - ')}. Rương bí ẩn ở Cửa hàng: ${P.meta.CHEST_RATES.map(([n, w]) => `${esc(n)} ${w}%`).join(' - ')}. Không bán gì, không nạp tiền. Mọi phần thưởng chỉ đến từ câu trả lời đúng.</p>`;
  view.innerHTML = `<div class="page"><a class="back" href="#/">← Về nhà</a><h1>Bộ sưu tập</h1><div class="tabs">${tabs.map(([k, n]) => `<a class="${k === tab ? 'on' : ''}" href="#/bst/${k}">${n}</a>`).join('')}</div>${body}</div>`;
  $$('[data-it]', view).forEach(b => b.onclick = () => { const it = G().ITEMS.find(x => x.id === b.dataset.it); if (s.equip[it.slot] === it.id) delete s.equip[it.slot]; else s.equip[it.slot] = it.id; P.save(); P.render(); });
});

/* ================= Tổng kết (kiểu Spotify Wrapped) ================= */
const wrap = () => {
  const s = S(), days = Object.entries(s.stats.days), n = days.reduce((a, [, d]) => a + d.n, 0), ok = days.reduce((a, [, d]) => a + d.ok, 0);
  const by = Object.entries(s.stats.by).filter(([, b]) => b.n >= 8).map(([t, b]) => [t, b.ok / b.n]).sort((a, b) => b[1] - a[1]);
  const best = by[0] ? by[0][0] : null, traps = Object.values(s.traps).reduce((a, t) => a + t.caught, 0);
  const title = { p2: 'Thợ săn bẫy Part 2', p1: 'Mắt thần Part 1', snd: 'Đôi tai thính', para: 'Bậc thầy paraphrase', voc: 'Kho từ biết đi', p5: 'Bác sĩ ngữ pháp', sc: 'Người nghe hội thoại', p5x: 'Bác sĩ ngữ pháp', p2x: 'Thợ săn bẫy Part 2' }[best] || 'Người mới chăm chỉ';
  const heard = (s.stats.by.p2 || { ok: 0 }).ok + (s.stats.by.p1 || { ok: 0 }).ok + (s.stats.by.sc || { ok: 0 }).ok + (s.stats.by.p2x || { ok: 0 }).ok + (s.stats.by.snd || { ok: 0 }).ok;
  const gold = Object.values(s.cards).filter(c => c.b >= 5).length;
  return { days: days.length, n, ok, acc: n ? Math.round(ok / n * 100) : 0, title, traps, heard, gold, tooez: P.saga.st().score, eps: P.saga.doneCount(), streak: s.streak.n, lv: G().level().lv };
};
P.route(/^\/tongket$/, view => {
  const w = wrap();
  view.innerHTML = `<div class="page center-page wrapped"><a class="back" href="#/">← Về nhà</a><div class="kicker">Tổng kết của bạn</div>
    <div class="wcard"><div class="chest-cat">${G().cat(110)}</div><div class="wt">Bạn là</div><h1>${esc(w.title)}</h1>
      <div class="wgrid"><div><b>${w.days}</b><span>ngày học</span></div><div><b>${P.fmt(w.n)}</b><span>thẻ đã làm</span></div><div><b>${w.acc}%</b><span>tỉ lệ đúng</span></div>
      <div><b>${P.fmt(w.heard)}</b><span>câu nghe hiểu đúng</span></div><div><b>${w.traps}</b><span>bẫy đã bắt</span></div><div><b>${w.gold}</b><span>thẻ hạng vàng</span></div></div>
      <p>Bạn đã đưa Tooez từ ${ST().start} lên <b>${w.tooez}</b> sau ${w.eps} tập.</p></div>
    <button class="btn pri wide" id="dl">📥 Tải ảnh để đăng story</button><button class="btn wide" id="sh">📤 Chia sẻ</button></div>`;
  $('#dl', view).onclick = () => drawWrap(w).then(url => { const a = document.createElement('a'); a.href = url; a.download = 'tooez-tong-ket.png'; a.click(); });
  $('#sh', view).onclick = () => share(`Mình là "${w.title}" trên TOOEZ Play: ${w.n} thẻ, ${w.traps} bẫy đã bắt, đưa Tooez lên ${w.tooez} điểm 🐾`, location.href.split('#')[0]);
});
const drawWrap = w => new Promise(res => {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, '#6C4CF1'); g.addColorStop(1, '#FF8A5B'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '600 44px system-ui, sans-serif'; x.fillText('TOOEZ Play - Tổng kết', 540, 120);
  x.font = '500 40px system-ui, sans-serif'; x.fillText('Bạn là', 540, 470); x.font = '800 78px system-ui, sans-serif'; x.fillText(w.title, 540, 570);
  const cells = [[w.days, 'ngày học'], [w.n, 'thẻ đã làm'], [w.acc + '%', 'tỉ lệ đúng'], [w.heard, 'câu nghe đúng'], [w.traps, 'bẫy đã bắt'], [w.tooez, 'điểm của Tooez']];
  cells.forEach(([v, l], i) => { const cx = 210 + (i % 3) * 330, cy = 760 + Math.floor(i / 3) * 230; x.fillStyle = 'rgba(255,255,255,.16)'; x.beginPath(); x.roundRect ? x.roundRect(cx - 150, cy - 95, 300, 190, 30) : x.rect(cx - 150, cy - 95, 300, 190); x.fill(); x.fillStyle = '#fff'; x.font = '800 70px system-ui, sans-serif'; x.fillText(String(v), cx, cy + 10); x.font = '500 32px system-ui, sans-serif'; x.fillText(l, cx, cy + 62); });
  x.font = '500 34px system-ui, sans-serif'; x.fillText('Học TOEIC như lướt TikTok 🐾', 540, 1260);
  const img = new Image(); img.onload = () => { x.drawImage(img, 400, 160, 280, 318); res(c.toDataURL('image/png')); }; img.onerror = () => res(c.toDataURL('image/png'));
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(G().cat(280).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
});

/* ================= Tôi: cài đặt, nhắc giờ, sao lưu ================= */
P.route(/^\/toi$/, view => {
  const s = S();
  view.innerHTML = `<div class="page">${P.meta.topbar()}<div class="me-head">${P.art('wave', 110)}<div><h1>${esc(s.name || 'Tôi')}</h1><div class="small muted">Cấp ${G().level().lv} - ${P.meta.TIERS[s.league.tier][1]} Giải ${P.meta.TIERS[s.league.tier][0]} - ${Object.keys(s.ach).length} thành tựu</div></div></div>
    ${P.cloud ? P.cloud.card() : ''}<div class="card"><div class="lbl">Tên</div><input class="inp" id="nm" maxlength="20" value="${esc(s.name)}" placeholder="Tên của bạn">
      <div class="lbl">Điểm mục tiêu</div><select class="inp" id="aim">${[450, 550, 650, 750, 850, 950].map(v => `<option ${v === s.aim ? 'selected' : ''}>${v}</option>`).join('')}</select>
      <div class="lbl">Giờ chơi mỗi ngày</div><input class="inp" type="time" id="rm" value="${esc(s.remindAt || '20:00')}">
      <button class="btn wide" id="ics">📅 Thêm nhắc nhở hằng ngày vào lịch điện thoại</button></div>
    <div class="card"><label class="tog"><input type="checkbox" id="snd" ${s.settings.sound ? 'checked' : ''}> Âm thanh hiệu ứng</label><label class="tog"><input type="checkbox" id="vib" ${s.settings.vib ? 'checked' : ''}> Rung khi trả lời</label><label class="tog"><input type="checkbox" id="auto" ${s.settings.auto !== 0 ? 'checked' : ''}> Lướt: đúng thì tự sang clip sau</label><label class="tog"><input type="checkbox" id="cc" ${s.settings.cc ? 'checked' : ''}> Lướt: bật phụ đề câu nghe</label></div>
    ${P.cloud && P.cloud.on ? `<div class="card"><button class="btn wide danger" id="rst">Xóa hết tiến độ, chơi lại từ đầu</button></div><button class="hidebtn" id="exp" hidden></button><button class="hidebtn" id="imp" hidden></button>`
      : `<div class="card"><div class="lbl">Sao lưu tiến độ</div><p class="small muted">Tiến độ lưu trên máy này. Muốn chuyển sang máy khác: chép mã, mở web ở máy kia, dán vào.</p>
      <button class="btn wide" id="exp">📋 Chép mã tiến độ</button><button class="btn wide" id="imp">📥 Dán mã từ máy khác</button><button class="btn wide danger" id="rst">Xóa hết, chơi lại từ đầu</button></div>`}
    <div class="card small"><b>Về TOOEZ Play</b><p>Học TOEIC bằng thẻ ngắn, câu chuyện và trò chơi. Câu hỏi và giọng đọc lấy từ web TOOEZ. Muốn làm đề đầy đủ và đo điểm chuẩn: <a href="https://tooez.netlify.app/#/fulltest" target="_blank" rel="noopener">bài 200 câu ở TOOEZ</a>.</p></div></div>`;
  $('#nm', view).onchange = async e => { const old = s.name; s.name = e.target.value.trim().slice(0, 20); P.save(); if (P.cloud && P.cloud.on && P.cloud.user && s.name.length >= 2) { if (await P.cloud.setName(s.name)) { P.toast('Đã đổi tên trên bảng xếp hạng'); P.cloud.mountCard(view); } else { s.name = old; e.target.value = old || ''; P.save(); } } };
  if (P.cloud && P.cloud.on) P.cloud.mountCard(view);
  $('#aim', view).onchange = e => { s.aim = +e.target.value; P.save(); };
  $('#rm', view).onchange = e => { s.remindAt = e.target.value; P.save(); };
  $('#snd', view).onchange = e => { s.settings.sound = e.target.checked ? 1 : 0; P.save(); };
  $('#vib', view).onchange = e => { s.settings.vib = e.target.checked ? 1 : 0; P.save(); };
  $('#auto', view).onchange = e => { s.settings.auto = e.target.checked ? 1 : 0; P.save(); };
  $('#cc', view).onchange = e => { s.settings.cc = e.target.checked ? 1 : 0; P.save(); };
  $('#ics', view).onclick = () => {
    const [h, m] = (s.remindAt || '20:00').split(':'), d = P.day().replace(/-/g, ''), url = location.href.split('#')[0];
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TOOEZ Play//VI', 'BEGIN:VEVENT', `UID:tooezplay-${Date.now()}@tooez`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
      `DTSTART:${d}T${h}${m}00`, 'DURATION:PT5M', 'RRULE:FREQ=DAILY', 'SUMMARY:🐾 Chơi 1 ván TOOEZ Play (5 phút)', `DESCRIPTION:Tooez đang chờ bạn: ${url}`, `URL:${url}`,
      'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:Tooez đang chờ bạn!', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'tooez-nhac-hoc.ics'; a.click();
  };
  $('#exp', view).onclick = async () => { const c = P.exportCode(); try { await navigator.clipboard.writeText(c); P.toast('Đã chép mã tiến độ'); } catch (e) { prompt('Chép mã này:', c); } };
  $('#imp', view).onclick = () => { const c = prompt('Dán mã tiến độ:'); if (!c) return; try { P.importCode(c); P.toast('Đã nhập tiến độ!'); P.go('#/'); } catch (e) { P.toast('Mã không đúng'); } };
  $('#rst', view).onclick = () => { if (confirm(P.cloud && P.cloud.on && P.cloud.user ? 'Xóa hết tiến độ, cả bản lưu trên mây? Không lấy lại được.' : 'Xóa hết tiến độ trên máy này? Không lấy lại được.')) { P.reset(); P.go('#/'); } };
});
})();
