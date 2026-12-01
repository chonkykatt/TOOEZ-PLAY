/* TOOEZ Play - giải đấu với người thật + bảng xếp hạng + câu khó nhất tuần (cần máy chủ, xem js/cloud.js). */
'use strict';
(() => {
const { $, $$, esc } = P;
const S = () => P.S(), M = () => P.meta, G = () => P.game, CL = () => P.cloud;
const SO = (P.social = {});
const cat = (look, size = 34) => { const l = look || {}; try { return G().cat(size, l.equip || {}, 'happy', l.skin || 'cam'); } catch (e) { return G().cat(size, {}, 'happy'); } };
const COINS = r => [200, 140, 100, 70, 50][r - 1] || (r <= 10 ? 30 : 10);
const row = (x, i, cls = '') => `<div class="lbr ${x.me ? 'me' : ''} ${cls}"><span class="lbn">${i <= 3 ? ['🥇', '🥈', '🥉'][i - 1] : i}</span><span class="lbname">${cat(x.look)}<span>${esc(x.name)}${x.me ? ' <em>(bạn)</em>' : ''}</span></span><b>${P.fmt(x.xp)} ⭐</b></div>`;
const loading = (view, title) => { view.innerHTML = `<div class="page">${M().topbar()}<h1>${title}</h1><div class="card center muted">Đang tải bảng...</div></div>`; };

/* ---------- giải đấu tuần (nhóm 20 người cùng hạng) ---------- */
SO.giai = async view => {
  const T = M().TIERS; loading(view, '🏆 Giải đấu tuần');
  const d = await CL().myLeague(); if (!view.isConnected || location.hash !== '#/giai') return;
  const s = S();
  if (d && d.last && s.league.cloudSeen !== d.last.wk) {   // phát thưởng tuần trước một lần
    s.league.cloudSeen = d.last.wk; const coins = COINS(d.last.rank); s.coins += coins; s.league.tier = Math.max(0, Math.min(5, d.last.tier + d.last.move)); P.save();
    P.hub.leagueResult({ ...d.last, coins });
  }
  const t = d ? d.tier : s.league.tier, rows = d ? d.rows : [], n = rows.length;
  if (d) { s.league.tier = t; P.save(); }
  const upTo = t < 5 && n >= 5 ? 5 : 0, downFrom = t > 0 && n >= 10 ? n - 5 : n + 1;
  view.innerHTML = `<div class="page">${M().topbar()}<h1>${T[t][1]} Giải ${T[t][0]}</h1>
    <p class="small muted">Bảng 20 người thật cùng hạng. Hết tuần sau ${M().weekLeft()}. Top 5 lên hạng${t > 0 ? ', 5 người cuối xuống hạng' : ''}. ⭐ kiếm ở mọi trò đều tính.</p>
    <div class="tiers">${T.map(([nm, ic], i) => `<span class="${i === t ? 'on' : i < t ? 'past' : ''}" title="${nm}">${ic}</span>`).join('')}</div>
    ${!d ? `<div class="card center"><p>Chưa kết nối được máy chủ. Kiểm tra mạng rồi thử lại.</p><button class="btn wide" data-re>Thử lại</button></div>`
      : !d.joined ? `<div class="card center"><p><b>Bạn chưa vào bảng tuần này.</b></p><p class="small muted">Kiếm ⭐ đầu tiên là được xếp vào bảng 20 người cùng hạng${S().cnt.ans < 5 ? ' (sau 5 câu trả lời)' : ''}.</p></div>`
      : `<div class="lb">${rows.map((x, j) => { const i = j + 1; return row(x, i, i <= upTo ? 'up' : i >= downFrom ? 'down' : '') + (i === upTo && n > upTo ? '<div class="lbz up">▲ vùng lên hạng</div>' : '') + (downFrom <= n && i === downFrom - 1 ? '<div class="lbz down">▼ vùng xuống hạng</div>' : ''); }).join('')}</div>
         ${n < 20 ? `<p class="small faint center">Bảng còn ${20 - n} chỗ. Người mới vào tuần này sẽ được xếp thêm vào đây.</p>` : ''}`}
    <div class="btnrow"><a class="btn wide" href="#/bxh">📊 Xếp hạng</a><a class="btn pri wide" href="#/tok">▶ Kiếm ⭐</a></div></div>`;
  const re = $('[data-re]', view); if (re) re.onclick = () => SO.giai(view);
};

/* ---------- bảng xếp hạng chung + theo trò ---------- */
const TABS = [['', '⭐ Tuần'], ['tok', '📱 Lướt'], ['ghep', '💘 Ghép đôi'], ['an', '🕵️ Phá án'], ['sua', '✉️ Email'], ['drama', '🍵 Drama']];
const TITLE = { '': 'Chăm nhất tuần', tok: 'Vua lướt', ghep: 'Thánh ghép đôi', an: 'Thám tử số 1', sua: 'Thư ký giỏi nhất', drama: 'Thánh hóng' };
P.route(/^\/bxh(?:\/(\w+))?$/, async (view, tab = '') => {
  if (!TABS.some(x => x[0] === tab)) tab = '';
  const head = `<div class="page">${M().topbar()}<h1>📊 Bảng xếp hạng</h1><div class="tabs">${TABS.map(([k, n]) => `<a class="${k === tab ? 'on' : ''}" href="#/bxh${k ? '/' + k : ''}">${n}</a>`).join('')}</div>`;
  if (!CL() || !CL().on) { view.innerHTML = `${head}<div class="card center"><p><b>Bảng xếp hạng cần máy chủ.</b></p><p class="small muted">Web đang chạy chế độ một người. Chủ web bật Supabase (xem README) là có bảng xếp hạng với người thật.</p></div></div>`; return; }
  view.innerHTML = `${head}<div class="card center muted">Đang tải...</div></div>`;
  const [d, hard] = await Promise.all([CL().top(tab), tab ? Promise.resolve([]) : CL().hardest()]);
  if (hard && hard.length && P.loadBank && !P.hasBank()) await P.loadBank();
  if (!view.isConnected || !location.hash.startsWith('#/bxh')) return;
  const rows = d ? d.rows : [], meIn = rows.some(x => x.me), me = d && d.me;
  const hq = (hard || []).map(h => { const q = P.tok && P.tok.build(h.qkey); if (!q) return ''; const txt = q.ask && q.ask.length > 12 ? q.ask : (q.sub || q.w || q.said || q.q || q.ask || '');
    return `<a class="hq" href="#/v/${encodeURIComponent(h.qkey)}"><b>${Math.round((h.n - h.ok) / h.n * 100)}%</b><span>${esc(String(txt).slice(0, 80))}</span><em>Thử ▶</em></a>`; }).join('');
  view.innerHTML = `${head}<p class="small muted">🏅 ${TITLE[tab]} - tuần này - đổi mới sáng thứ Hai</p>
    ${!d ? '<div class="card center">Chưa tải được. Kiểm tra mạng rồi thử lại.</div>' : !rows.length ? '<div class="card center"><p>Tuần này chưa ai có ⭐ ở đây. Vào làm người đầu tiên!</p></div>'
      : `<div class="lb">${rows.map((x, j) => row(x, j + 1)).join('')}</div>${!meIn && me ? `<div class="lb mine">${row({ name: 'Bạn', xp: me.xp, me: 1, look: { skin: S().skin, equip: S().equip } }, me.rank)}</div>` : ''}`}
    ${hq ? `<h2 class="sec">🔥 Câu khó nhất tuần</h2><p class="small muted">Nhiều người sai nhất tuần này. Bạn né được không?</p><div class="hqs">${hq}</div>` : ''}
    <a class="btn pri wide big" href="#/tok">▶ Kiếm ⭐ leo hạng</a></div>`;
});
})();
