/* TOOEZ Play - Truyện "THỬ VIỆC 30 NGÀY" (mèo Hukuma & thỏ Bun Bun). Dùng chung trình chiếu với Mùa 1 (js/story.js),
   chỉ khác: dàn nhân vật, thanh 💼 Tiếng Anh công sở 0-100 (cần 80), thanh 💗 Bun Bun, 5 kết thúc, chơi lại để tìm kết khác.
   Trang truyện: #/tv - từng tập: #/tv/1 ... #/tv/12. Truyện chỉ bắt đầu nhận ⭐ sau khi người chơi mở lần đầu. */
'use strict';
(() => {
const { $, esc } = P;
const S = () => P.S(), M = () => P.meta, SC = () => P.scene, SG = P.saga, D = () => window.STORY_TV;
const ENDS = ['both', 'hk', 'lost', 'bb', 'none'];
const title = (k, f) => D().endTitles[k === 'hk' && !(f && f.love50) ? 'hk0' : k];
const TV = (P.tv = SG.mk({ id: 'tv', key: 'sagaTV', base: '#/tv/', home: '#/tv', short: 'Thử Việc 30 Ngày', data: D, lead: 'hk', leadName: 'Hukuma', oops: '😿 Ối!',
  init: () => ({ done: {}, unlocked: 1, key: 0, score: D().start, conf: 30, stats: { love: D().love0 }, flags: {}, popped: 1, ending: null, endings: {} }),
  cost: n => n <= 2 ? 0 : Math.min(90, 40 + (n - 3) * 5),
  meter: { min: 0, max: 100, label: 'TIẾNG ANH', long: 'Tiếng Anh của Hukuma', unit: 'Tiếng Anh', reveal: 'TIẾNG ANH CÔNG SỞ CỦA HUKUMA' },
  stats: { love: { ic: '💗', name: 'Bun Bun', fx: '💗' } },
  per: () => 2,
  hud: (n, ep) => `<div class="hud-day"><small>NGÀY</small><b>${ep.d}</b><small>/30</small></div>`,
  epLabel: (n, ep) => 'Ngày ' + ep.d,
  art: (n, mood, size) => SC().char('hk', mood, size, undefined, D().cast),
  // tiếng Anh chưa tới 80 thì không được lên chính thức, dù Bun Bun thương cỡ nào
  endKey: (st, f) => { const eng = st.score >= D().goal, love = (st.stats || {}).love || 0;
    if (love >= 50) f.love50 = 1; else delete f.love50;
    if (eng) return f.trust && love >= 70 ? 'both' : f.betray ? 'lost' : 'hk';
    return love >= 40 && !f.betray ? 'bb' : 'none'; },
  tone: k => ({ both: 'win', hk: 'win', lost: 'near', bb: 'near', none: 'low' })[k] || 'near',
  kicker: 'HẾT TRUYỆN', endTitle: (k, f) => title(k, f),
  summary: (g, st) => `💼 Tiếng Anh ${D().start} → <b>${st.score}</b> (cần ${D().goal}) - 💗 Bun Bun <b>${(st.stats || {}).love || 0}</b> - Đã mở <b>${Object.keys(g.endings || {}).length}/${ENDS.length}</b> kết thúc`,
  endExtra: () => '<button class="btn wide" data-tvreset>↺ Chơi lại từ đầu, tìm kết khác</button>',
  endWire: el => { const b = $('[data-tvreset]', el); if (b) b.onclick = () => reset(); },
}));
/* chơi lại từ đầu: giữ các kết đã mở, giữ ⭐ và các tập đã mở khóa (khỏi phải kiếm lại) */
const reset = () => {
  const sh = P.sheet(`<h2>↺ Chơi lại "Thử Việc 30 Ngày"?</h2><p class="muted">Điểm tiếng Anh, 💗 Bun Bun và các lựa chọn quay về như ngày đầu. Các tập đã mở vẫn mở sẵn, các kết thúc đã tìm được vẫn giữ.</p>
    <button class="btn pri wide big" data-y>Chơi lại</button><button class="btn wide" data-n>Thôi</button>`, { cls: 'center' });
  $('[data-n]', sh.el).onclick = () => sh.close();
  $('[data-y]', sh.el).onclick = () => { const o = TV.st(), s = S(); s.sagaTV = Object.assign(TV.init(), { key: o.key, unlocked: o.unlocked, popped: o.popped, endings: o.endings || {} }); P.save(); sh.close(); P.go('#/tv'); P.render(); };
};

/* poster truyện mới, đặt ở trang Truyện của Tooez và menu Thêm */
P.tvShelf = () => {
  const has = TV.has(), g = has ? TV.st() : null, pe = has ? TV.pending() : 1, d = D();
  const sub = !has ? 'Hai thực tập sinh. Chỉ một suất chính thức.' : g.ending ? `Đã mở ${Object.keys(g.endings || {}).length}/${ENDS.length} kết thúc - chơi lại tìm kết khác` : pe ? `▶ Tập ${pe} đã mở: ${d.eps[pe - 1].t}` : `${TV.doneCount()}/${TV.total()} tập - còn ${TV.prog().need - TV.prog().have}⭐ mở tập sau`;
  return `<a class="tvshelf" href="#/tv"><div class="tvs-art">${SC().bg('agency', 'day')}<div class="tvs-duo">${SC().char('hk', 'happy', 64, undefined, d.cast)}${SC().char('bb', 'love', 64, undefined, d.cast)}</div></div>
    <div class="tvs-t"><span class="tvs-new">${has ? 'ĐANG XEM' : 'TRUYỆN MỚI'}</span><b>💼 ${esc(d.title)}</b><small>${esc(sub)}</small></div><em>▶</em></a>`;
};

/* ================= TRANG TRUYỆN ================= */
P.route(/^\/tv$/, view => {
  const g = TV.st(), d = D(); TV.tryUnlock(true); P.save();
  const pe = TV.pending(), p = TV.prog(), love = (g.stats || {}).love || 0, nEnd = Object.keys(g.endings || {}).length;
  const nodes = [];
  d.eps.forEach((ep, i) => { const n = i + 1, arc = d.arcs.find(a => a[0] === n), side = i % 2 ? 'r' : 'l'; if (arc) nodes.push(`<div class="arc-h"><span>${esc(arc[1])}</span></div>`);
    if (g.done[n]) nodes.push(`<a class="node done ${side}" href="#/tv/${n}"><div class="polaroid" style="--rot:${(i % 3 - 1) * 3}deg">${SG.thumb(ep, n, 'happy', TV)}<b>${n}. ${esc(ep.t)}</b><small>Ngày ${ep.d}${g.done[n].c ? ' - đã chọn ' + g.done[n].c : ''}</small></div></a>`);
    else if (n === pe) nodes.push(`<a class="node now ${side}" href="#/tv/${n}" id="tv-now"><div class="polaroid big">${SG.thumb(ep, n, 'wow', TV)}<span class="newrib">MỚI</span><b>${n}. ${esc(ep.t)}</b><em>▶ XEM NGAY</em></div></a>`);
    else if (n === p.n && !pe) nodes.push(`<a class="node next ${side}" href="#/tok" id="tv-now"><div class="polaroid locked">${SG.thumb(ep, n, 'idle', TV)}<div class="lockov">🔒<div class="ring" style="--p:${p.need ? p.have / p.need * 100 : 0}"><span>${p.have}/${p.need}⭐</span></div></div><b>${n}. ${esc(ep.t.split(' ')[0])} ${'█'.repeat(Math.min(6, ep.t.split(' ').length + 1))}</b><small>Còn ${p.need - p.have}⭐ để mở</small></div></a>`);
    else nodes.push(`<div class="node far ${side}"><div class="qdot">${ep.final ? '🏁' : '?'}</div><small>Tập ${n}</small></div>`); });
  const cta = g.ending ? `<div class="tv-endbox"><small>KẾT THÚC CỦA BẠN</small><b>${esc(title(g.ending, g.flags))}</b><p>Đã mở ${nEnd}/${ENDS.length} kết thúc. Còn ${ENDS.length - nEnd} kết đang chờ, có cả kết ẩn 👀</p><button class="btn pri big wide" data-reset>↺ Chơi lại, tìm kết khác</button></div>`
    : pe ? `<a class="playbtn" href="#/tv/${pe}"><span class="pb-ic">▶</span><span><b>XEM TẬP ${pe}</b><small>${esc(d.eps[pe - 1].t)}</small></span></a>`
    : `<a class="playbtn" href="#/tok"><span class="pb-ic">▶</span><span><b>LƯỚT KIẾM ⭐</b><small>Còn ${p.need - p.have}⭐ là mở Tập ${p.n}</small></span><span class="pb-prog"><i style="width:${p.need ? p.have / p.need * 100 : 0}%"></i></span></a>`;
  view.innerHTML = `<div class="saga tvpage">${M().topbar()}
    <a class="tv-back" href="#/">← Truyện của Tooez</a>
    <div class="tv-hero">${SC().bg('agency', 'day')}<div class="tv-duo">${SC().char('hk', love >= 60 ? 'love' : 'happy', 120, undefined, d.cast)}${SC().char('bb', love >= 60 ? 'love' : 'happy', 120, undefined, d.cast)}</div>
      <div class="tv-title"><small>TRUYỆN MỚI - 12 TẬP</small><h1>${esc(d.title)}</h1><p>Mèo Hukuma và thỏ Bun Bun: hai thực tập sinh, chỉ <b>một</b> suất chính thức. Tiếng Anh công sở không đủ 80 thì không được nhận.</p></div></div>
    <div class="tv-stats"><div class="tvst-eng"><small>💼 TIẾNG ANH CÔNG SỞ</small><b>${g.score}<span>/100</span></b><div class="meter"><i style="width:${g.score}%"></i><span class="goalflag" style="left:${d.goal}%">🚩${d.goal}</span></div></div>
      <div><small>💗 BUN BUN</small><b>${love}</b></div><div><small>🎬 KẾT</small><b>${nEnd}/${ENDS.length}</b></div></div>
    ${cta}<p class="sg-explain">Câu đúng trong truyện cộng điểm Tiếng Anh. ⭐ kiếm ở Lướt, Ghép Đôi, Phá Án... mở tập mới cho cả hai truyện.</p>
    <div class="path">${nodes.join('')}</div></div>`;
  const rb = $('[data-reset]', view); if (rb) rb.onclick = reset;
  const now = $('#tv-now', view); if (now && TV.doneCount() > 1) setTimeout(() => now.scrollIntoView({ block: 'center', behavior: 'smooth' }), 250);
});
P.route(/^\/tv\/(\d+)$/, (view, n) => SG.player(view, +n, TV));
})();
