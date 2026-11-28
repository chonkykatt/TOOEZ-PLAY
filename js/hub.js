/* TOOEZ Play - Trang nhà mới, Nhiệm vụ (+ điểm danh, vòng quay), Giải đấu tuần, Cửa hàng + tủ đồ, Thành tựu. */
'use strict';
(() => {
const { $, $$, esc } = P;
const S = () => P.S(), G = () => P.game, M = () => P.meta, D = () => P.deck, ST = () => window.STORY;
const untilMidnight = () => { const d = new Date(); d.setHours(24, 0, 0, 0); const m = Math.round((d - Date.now()) / 60000); return m >= 60 ? `${Math.floor(m / 60)} giờ ${m % 60} phút` : `${m} phút`; };
const story = () => { const s = S().story, eps = ST().eps, done = Object.keys(s.done).length, n = Math.min(done + 1, eps.length), prev = s.done[n - 1];
  const finished = done >= eps.length; return { n, ep: eps[n - 1], prev, finished, open: !finished && (n === 1 || (prev && prev.day < P.day())) }; };

/* ---------- heo đất ---------- */
const pigSheet = () => {
  const p = M().pig(), ok = M().pigReady();
  const sh = P.sheet(`<div class="chest open"><div class="pigbig ${ok ? 'ready' : ''}">🐷</div><h2>Heo đất: ${p.c} 🪙</h2>
    <p>${ok ? 'Heo đầy rồi! Đập ra được <b>x1, x2 hoặc x3</b>.' : p.c < 10 ? 'Mỗi câu đúng bỏ 1 xu vào heo (giờ vàng: 2 xu). Đủ 10 xu và sang ngày mai là đập được.' : '🔒 Heo chỉ đập được từ <b>ngày mai</b>. Hôm nay cứ học để heo béo thêm!'}</p>
    <button class="btn pri wide big" data-smash ${ok ? '' : 'disabled'}>${ok ? '🔨 ĐẬP HEO!' : 'Mai quay lại đập nhé'}</button>
    <p class="small faint">Tỉ lệ: ${M().PIG_RATES.map(([m, w]) => `x${m} ${w}%`).join(' · ')}</p></div>`, { cls: 'center' });
  const b = $('[data-smash]', sh.el); if (!ok) return;
  let taps = 0; b.onclick = () => { taps++; const pg = $('.pigbig', sh.el); pg.classList.remove('hitme'); void pg.offsetWidth; pg.classList.add('hitme'); P.sfx('hit'); P.buzz(30);
    if (taps < 3) { b.textContent = `🔨 Đập thêm ${3 - taps} cái!`; return; }
    const r = M().pigSmash(); if (!r) return; P.sfx('smash'); P.buzz([40, 30, 80]); pg.textContent = '💥'; M().ev('check');
    setTimeout(() => { sh.el.innerHTML = `<div class="chest open"><div class="chest-ic">🪙</div><h2>${r.mult > 1 ? `x${r.mult}!!! ` : ''}+${r.total} xu</h2><p class="muted">${r.base} xu trong heo${r.mult > 1 ? ` × ${r.mult}` : ''}. Heo mới đã sẵn sàng, học tiếp để nuôi heo nhé.</p><button class="btn pri wide" data-close>Tuyệt!</button></div>`; $('[data-close]', sh.el).onclick = () => { sh.close(); P.render(); }; }, 500); };
};
const leagueResult = last => { last.seen = 1; P.save(); const T = M().TIERS;
  P.sheet(`<div class="chest open">${P.art(last.move > 0 ? 'love' : 'wave', 140)}<h2>Kết thúc tuần: hạng ${last.rank}/${last.size || 10}</h2><p>${last.move > 0 ? `🎉 Lên giải <b>${T[last.tier + 1][1]} ${T[last.tier + 1][0]}</b>!` : last.move < 0 ? `Xuống giải ${T[last.tier - 1][0]}. Tuần này lấy lại nhé!` : `Giữ hạng ${T[last.tier][0]}.`}</p><p>+${last.coins} 🪙</p><button class="btn pri wide" data-close>Vào tuần mới ▶</button></div>`, { cls: 'center' }); };

/* ---------- điểm danh ---------- */
const checkinSheet = () => {
  const s = S(), cur = s.checkin.n % 7, ready = M().checkinReady();
  const sh = P.sheet(`<h2>📅 Điểm danh 7 ngày</h2><p class="small muted">Mỗi ngày mở app nhận 1 quà. Lỡ ngày cũng không mất tiến độ.</p>
    <div class="ckgrid">${M().CHECKIN.map((r, i) => `<div class="ck ${i < cur || (i === cur && !ready) ? 'got' : ''} ${i === cur && ready ? 'now' : ''} ${i === 6 ? 'big' : ''}"><small>Ngày ${i + 1}</small><b>${M().rewardText(r)}</b>${i < cur ? '<i>✓</i>' : ''}</div>`).join('')}</div>
    <button class="btn pri wide big" data-get ${ready ? '' : 'disabled'}>${ready ? 'Nhận quà hôm nay 🎁' : 'Mai quay lại nhé 👋'}</button>`, { cls: 'center' });
  const b = $('[data-get]', sh.el); if (ready) b.onclick = () => { const r = M().doCheckin(b); if (!r) return; P.buzz([20, 30, 20]); sh.close(); P.toast(`🎁 ${M().rewardText(r)}`, 2200); if (location.hash === '' || location.hash === '#/') setTimeout(P.render, 300); };
};
/* ---------- vòng quay ---------- */
const spinSheet = () => {
  const W = M().WHEEL, n = W.length, seg = 360 / n;
  const wedge = i => { const a0 = (i * seg - 90) * Math.PI / 180, a1 = ((i + 1) * seg - 90) * Math.PI / 180, R = 100;
    return `<path d="M0 0L${(R * Math.cos(a0)).toFixed(2)} ${(R * Math.sin(a0)).toFixed(2)}A${R} ${R} 0 0 1 ${(R * Math.cos(a1)).toFixed(2)} ${(R * Math.sin(a1)).toFixed(2)}Z" fill="${W[i].col}" stroke="#2A2350" stroke-width="1.5"/>
      <text transform="rotate(${i * seg + seg / 2}) translate(0 -64) rotate(0)" text-anchor="middle" font-size="12" font-weight="800" fill="#2A2350">${esc(W[i].l)}</text>`; };
  const sh = P.sheet(`<h2>🎡 Vòng quay may mắn</h2><div class="wheel-wrap"><div class="wptr">▼</div><svg class="wheel" viewBox="-104 -104 208 208">${W.map((_, i) => wedge(i)).join('')}<circle r="16" fill="#6C4CF1" stroke="#2A2350" stroke-width="2"/></svg></div>
    <button class="btn pri wide big" data-go>${M().spins() ? `Quay! (còn ${M().spins()} lượt)` : 'Hết lượt hôm nay'}</button>
    <details class="small"><summary>🎲 Tỉ lệ công khai</summary><table class="tbl">${W.map(w => `<tr><td>${esc(w.l)}</td><td>${w.w}%</td></tr>`).join('')}</table><p class="faint">Ô to bằng nhau nhưng tỉ lệ khác nhau như bảng trên. Lượt quay chỉ đến từ việc học, không bán.</p></details>`, { cls: 'center' });
  const btn = $('[data-go]', sh.el), wheel = $('.wheel', sh.el); let rot = 0;
  if (!M().spins()) btn.disabled = true;
  btn.onclick = () => {
    if (!M().spins()) return; S().spin.used++; S().cnt.spins++; P.save(); btn.disabled = true;
    const i = M().spinPick(); rot += 360 * 6 + (360 - (i * seg + seg / 2)) - (rot % 360);
    wheel.style.transition = 'transform 4.2s cubic-bezier(.12,.75,.12,1)'; wheel.style.transform = `rotate(${rot}deg)`;
    let tk = 0; const tick = setInterval(() => { P.sfx('tap'); if (++tk > 22) clearInterval(tick); }, 170);
    setTimeout(() => { clearInterval(tick); const w = W[i]; M().give(w.r, btn); M().ev('spin'); P.sfx(w.w <= 5 ? 'level' : 'chest'); P.buzz([30, 40, 60]);
      btn.textContent = `🎉 Trúng ${w.l}!`; setTimeout(() => { btn.disabled = !M().spins(); btn.textContent = M().spins() ? `Quay tiếp (còn ${M().spins()})` : 'Hết lượt hôm nay'; }, 1600);
      if (location.hash === '' || location.hash === '#/') setTimeout(() => { if (!document.querySelector('.sheet-bg:not(.closing)')) P.render(); }, 100); }, 4300);
  };
};
P.hub = { spinSheet, checkinSheet, pigSheet, leagueResult, untilMidnight };

/* ================= Nhiệm vụ ================= */
P.route(/^\/nv$/, view => {
  const s = S(); M().rollQuests();
  view.innerHTML = `<div class="page">${M().topbar()}<h1>🎯 Nhiệm vụ</h1><p class="small muted">Đổi mới sau ${untilMidnight()}. Xong cả 3: <b>+1 lượt quay + rương</b>.</p>
    ${s.quests.list.map((q, i) => { const ok = q.have >= q.need; return `<div class="card qcard ${q.done ? 'done' : ok ? 'ready' : ''}"><div><b>${esc(M().questText(q))}</b><div class="qbar"><i style="width:${Math.min(100, q.have / q.need * 100)}%"></i></div><small>${Math.min(q.have, q.need)}/${q.need}</small></div>
      <button class="btn ${ok && !q.done ? 'pri' : ''}" data-q="${i}" ${ok && !q.done ? '' : 'disabled'}>${q.done ? '✅' : `${M().questReward(q)} 🪙`}</button></div>`; }).join('')}
    <div class="rew2"><button class="card rw ${M().checkinReady() ? 'hot' : ''}" data-ck><span>📅</span><b>Điểm danh</b><small>Ngày ${S().checkin.n % 7 + (M().checkinReady() ? 1 : 0)}/7</small></button><button class="card rw ${M().spins() ? 'hot' : ''}" data-spin><span>🎡</span><b>Vòng quay</b><small>${M().spins()} lượt</small></button></div>
    <div class="card"><b>🔥 Chuỗi ${G().streakAlive()} ngày · 🛡️ ${s.streak.shields} khiên</b><p class="small muted">Một ngày tính khi trả lời từ 8 câu. Lỡ ngày thì khiên tự đỡ.</p></div>
    <a class="btn pri wide big" href="#/tok">▶ Đi làm nhiệm vụ</a></div>`;
  $$('[data-q]', view).forEach(b => b.onclick = () => { M().claimQuest(+b.dataset.q, b); setTimeout(() => { if (!document.querySelector('.sheet-bg:not(.closing)')) P.render(); }, 700); });
  $('[data-ck]', view).onclick = checkinSheet; $('[data-spin]', view).onclick = spinSheet;
});

/* ================= Giải đấu tuần ================= */
P.route(/^\/giai$/, view => {
  if (P.social && P.cloud && P.cloud.on) return P.social.giai(view);
  const s = S(); M().rollLeague(); const b = M().board(), T = M().TIERS, t = s.league.tier;
  view.innerHTML = `<div class="page">${M().topbar()}<h1>${T[t][1]} Giải ${T[t][0]}</h1><p class="small muted">Hết tuần sau ${M().weekLeft()}. Top 3 lên hạng, 2 người cuối xuống hạng. Điểm tuần = điểm kinh nghiệm bạn kiếm trong tuần (bùa x2 có tính).</p>
    <div class="tiers">${T.map(([n, ic], i) => `<span class="${i === t ? 'on' : i < t ? 'past' : ''}" title="${n}">${ic}</span>`).join('')}</div>
    <div class="lb">${b.map((x, i) => `<div class="lbr ${x.me ? 'me' : ''} ${i < 3 ? 'up' : i >= 8 ? 'down' : ''}"><span class="lbn">${i + 1}</span><span class="lbname">${x.me ? G().cat(30) : ''}${esc(x.name)}</span><b>${P.fmt(x.xp)}</b></div>${i === 2 ? '<div class="lbz up">▲ vùng lên hạng</div>' : i === 7 ? '<div class="lbz down">▼ vùng xuống hạng</div>' : ''}`).join('')}</div>
    <p class="small faint">🤖 = đối thủ máy, mô phỏng người chơi cùng hạng (web chưa có máy chủ để đấu người thật). Muốn đấu người thật: dùng ⚔️ Đấu với bạn.</p>
    <a class="btn pri wide big" href="#/tok">▶ Kiếm điểm tuần</a></div>`;
});

/* ================= Cửa hàng + tủ đồ ================= */
P.route(/^\/shop(?:\/(\w+))?$/, (view, tab = 'do') => {
  const s = S(), tabs = [['do', '🎩 Đồ'], ['long', '🐱 Màu lông'], ['khac', '🐟 Vật phẩm']];
  let prev = { ...s.equip }, prevSkin = s.skin;
  const head = () => `<div class="closet">${G().cat(150, prev, 'happy', prevSkin)}</div>`;
  let body = '';
  if (tab === 'do') body = `<div class="items">${G().ITEMS.map(it => { const own = s.items.includes(it.id), on = s.equip[it.slot] === it.id;
    return `<button class="item ${on ? 'on' : ''} ${own ? 'own' : ''}" data-it="${it.id}"><div>${G().cat(54, { [it.slot]: it.id })}</div><small>${esc(it.name)}</small><em>${on ? 'Đang mặc' : own ? 'Của bạn' : `${it.price} 🪙`}</em></button>`; }).join('')}</div><p class="small muted">Chạm để thử, chạm lần nữa để mua hoặc mặc. Lên cấp 5, 10, 15... và rương cũng tặng đồ.</p>`;
  if (tab === 'long') body = `<div class="items skins">${G().SKINS.map(k => { const own = s.skins.includes(k.id), on = s.skin === k.id;
    return `<button class="item ${on ? 'on' : ''} ${own ? 'own' : ''}" data-sk="${k.id}"><div>${G().cat(54, {}, 'happy', k.id)}</div><small>${esc(k.name)}</small><em>${on ? 'Đang dùng' : own ? 'Của bạn' : `${k.price} 🪙`}</em></button>`; }).join('')}</div>`;
  if (tab === 'khac') body = `<div class="shoplist">
    <div class="card srow"><span>🐟</span><div><b>Cá cho Tooez</b><small>+30 no bụng. No thì x2 xu mỗi câu đúng. Bạn có ${s.fish}.</small></div><button class="btn pri" data-buy="fish">10 🪙</button></div>
    <div class="card srow"><span>🛡️</span><div><b>Khiên giữ chuỗi</b><small>Lỡ 1 ngày, chuỗi vẫn còn. Tối đa 5. Bạn có ${s.streak.shields}.</small></div><button class="btn pri" data-buy="shield">60 🪙</button></div>
    <div class="card srow"><span>⚡</span><div><b>Bùa x2 điểm 15 phút</b><small>Điểm kinh nghiệm và điểm giải đấu x2.</small></div><button class="btn pri" data-buy="boost">80 🪙</button></div>
    <div class="card srow"><span>🎁</span><div><b>Rương bí ẩn</b><small>${M().CHEST_RATES.map(([n, w]) => `${n} ${w}%`).join(' · ')}</small></div><button class="btn pri" data-buy="chest">120 🪙</button></div></div>
    <p class="small faint">Xu chỉ kiếm được bằng cách học và chơi. Không nạp tiền thật, không quảng cáo.</p>`;
  view.innerHTML = `<div class="page">${M().topbar()}<h1>🛍️ Cửa hàng</h1><div class="tabs">${tabs.map(([k, n]) => `<a class="${k === tab ? 'on' : ''}" href="#/shop/${k}">${n}</a>`).join('')}</div>${tab !== 'khac' ? head() : ''}${body}</div>`;
  const redraw = () => { const c = $('.closet', view); if (c) c.innerHTML = G().cat(150, prev, 'happy', prevSkin); };
  $$('[data-it]', view).forEach(b => b.onclick = () => {
    const it = G().ITEMS.find(x => x.id === b.dataset.it), own = s.items.includes(it.id);
    if (prev[it.slot] !== it.id) { prev = { ...s.equip, [it.slot]: it.id }; redraw(); $$('[data-it]', view).forEach(x => x.classList.remove('try')); b.classList.add('try'); if (!own) b.querySelector('em').textContent = `Mua ${it.price} 🪙?`; return; }
    if (!own) { if (!M().spend(it.price)) return; s.items.push(it.id); P.sfx('chest'); P.toast(`🎉 ${esc(it.name)} là của bạn!`); M().ev('check'); }
    if (s.equip[it.slot] === it.id) delete s.equip[it.slot]; else s.equip[it.slot] = it.id; P.save(); P.render();
  });
  $$('[data-sk]', view).forEach(b => b.onclick = () => {
    const k = G().SKINS.find(x => x.id === b.dataset.sk), own = s.skins.includes(k.id);
    if (prevSkin !== k.id) { prevSkin = k.id; redraw(); if (!own) b.querySelector('em').textContent = `Mua ${k.price} 🪙?`; return; }
    if (!own) { if (!M().spend(k.price)) return; s.skins.push(k.id); P.sfx('chest'); }
    s.skin = k.id; P.save(); P.render();
  });
  $$('[data-buy]', view).forEach(b => b.onclick = () => {
    const k = b.dataset.buy, cost = { fish: 10, shield: 60, boost: 80, chest: 120 }[k];
    if (k === 'shield' && s.streak.shields >= 5) return P.toast('Đủ 5 khiên rồi');
    if (!M().spend(cost)) return;
    if (k === 'fish') s.fish++; if (k === 'shield') s.streak.shields++; if (k === 'boost') M().give({ boost: 15 });
    P.save(); P.sfx('ok'); if (k === 'chest') M().chestSheet('Rương bí ẩn'); else { P.toast('✅ Đã mua'); P.render(); }
  });
});
P.route(/^\/tu-do$/, () => P.go('#/shop'));

/* ================= Thành tựu (tab trong Bộ sưu tập) ================= */
P.achHtml = () => { const s = S(), got = M().ACH.filter(a => s.ach[a[0]]).length;
  return `<p class="small muted">Đã mở ${got}/${M().ACH.length}. Mỗi thành tựu tặng xu.</p><div class="achs">${M().ACH.map(([id, ic, n, d, , c]) => `<div class="ach ${s.ach[id] ? 'got' : ''}"><span>${s.ach[id] ? ic : '🔒'}</span><b>${esc(n)}</b><small>${esc(d)}</small><em>${s.ach[id] ? '✓ ' + s.ach[id].split('-').reverse().slice(0, 2).join('/') : `+${c} 🪙`}</em></div>`).join('')}</div>`; };
})();
// chấm đỏ ở tab Nhiệm vụ khi có quà chờ nhận
(() => { const nav0 = P.nav; P.nav = h => { nav0(h); const d = P.$('.bn .dot'); if (d) d.hidden = !(P.meta.questsLeft() || P.meta.spins() || P.meta.checkinReady() || P.meta.pigReady() || (P.saga && P.saga.pending())); }; })();
