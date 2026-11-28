/* TOOEZ Play - PHÁ ÁN: Part 3/4 thành vụ án.
   Mỗi đoạn hội thoại hoặc bài nói là một băng ghi âm bí ẩn. Mỗi câu hỏi là một manh mối.
   Đáp án là các nghi phạm: quẹt trái để loại trừ, quẹt phải để buộc tội. Nghe lần đầu miễn phí, mỗi lần nghe lại mất 1⭐ thưởng.
   Phá xong mới được xem lời thoại (hồ sơ vụ án). */
'use strict';
(() => {
const { $, $$, esc } = P;
const S = () => P.S(), G = () => P.game, M = () => P.meta, C = () => window.CARDS;
const rec = () => S().cases || (S().cases = {});
const list = () => [...(window.CASES || []), ...C().SC].filter(x => x.qs && x.qs.length && x.lines && x.lines.length);
const kind = x => { const k = +x.part === 3 || x.lines.some((l, i, a) => i && l[0] !== a[0][0]) ? { ic: '📞', n: 'Cuộc gọi bị nghe lén' } : { ic: '📼', n: 'Băng ghi âm bí ẩn' }; if (x.t) k.n = x.t; if (x.g) k.ic = '📎'; return k; };
const graphic = g => g ? `<div class="evid"><div class="ev-h">📎 TANG VẬT · ${esc(g.title)}</div><table>${g.rows.map((r, i) => `<tr>${r.map(c => i ? `<td>${esc(c)}</td>` : `<th>${esc(c)}</th>`).join('')}</tr>`).join('')}</table></div>` : '';
const unlockedUpTo = () => { const L = list(); let n = 0; while (n < L.length && rec()[L[n].id]) n++; return n + 2; };
P.route(/^\/an$/, view => {
  const L = list(), up = unlockedUpTo(), solved = L.filter(x => rec()[x.id] && rec()[x.id].ok >= Math.ceil(x.qs.length * .6)).length;
  view.innerHTML = `<div class="page">${M().topbar()}<div class="dr-head"><h1>🕵️ Phá Án</h1><p class="small muted">Nghe băng, tìm manh mối, loại trừ nghi phạm. Đây là Part 3 và Part 4. Mỗi manh mối đúng 6⭐.</p></div>
    <div class="case-stat"><span>🗂️ Đã phá <b>${solved}</b>/${L.length}</span><span>🔎 Thám tử ${solved >= 30 ? 'huyền thoại' : solved >= 15 ? 'lão luyện' : solved >= 5 ? 'chính thức' : 'tập sự'}</span></div>
    <div class="cases">${L.map((x, i) => { const r = rec()[x.id], k = kind(x), open = i < up;
      return `<a class="folder ${r ? (r.ok >= Math.ceil(x.qs.length * .6) ? 'solved' : 'cold') : open ? 'open' : 'lock'}" href="${open ? '#/an/' + x.id : '#/an'}"><span class="fd-tab">VỤ #${String(i + 1).padStart(2, '0')}</span><span class="fd-ic">${open ? k.ic : '🔒'}</span><b>${open ? esc(k.n) : '???'}</b>
        <small>${open ? `${x.qs.length} manh mối` : 'Phá vụ trước để mở'}</small>${r ? `<i class="stampx">${r.ok >= Math.ceil(x.qs.length * .6) ? 'ĐÃ PHÁ' : 'ÁN TREO'}</i>` : ''}</a>`; }).join('')}</div></div>`;
  $$('.folder.lock', view).forEach(a => a.onclick = e => { e.preventDefault(); P.toast('🔒 Phá vụ trước để mở hồ sơ này'); });
  const nx = $('.folder.open', view); if (nx) setTimeout(() => nx.scrollIntoView({ block: 'center', behavior: 'smooth' }), 200);
});
P.route(/^\/an\/([\w.-]+)$/, (view, id) => {
  const L = list(), idx = L.findIndex(x => x.id === id), x = L[idx];
  if (!x || idx >= unlockedUpTo()) return P.go('#/an');
  const k = kind(x); let started = false, qi = 0, ok = 0, plays = 0, stars = 0, playing = false, busy = false, dead = false;
  document.body.classList.add('infeed');
  view.innerHTML = `<div class="cs"><div class="cs-top"><button class="x" data-x aria-label="Thoát">✕</button><div class="cs-ttl"><small>VỤ #${String(idx + 1).padStart(2, '0')}</small><b>${k.ic} ${esc(k.n)}</b></div><span class="cs-st">⭐ 0</span></div>
    <div class="tape"><div class="tp-reel"><i></i><i></i></div><div class="tp-wave">${Array.from({ length: 28 }, (_, j) => `<i style="--h:${20 + ((j * 37) % 70)}%"></i>`).join('')}</div><button class="tp-play" data-play>▶ Nghe băng</button></div>
    <div class="clue"></div></div>`;
  const tape = $('.tape', view), clue = $('.clue', view), pb = $('[data-play]', view);
  const play = async () => { if (playing) return; plays++; if (plays > 1) P.toast('🔁 Nghe lại: −1⭐ thưởng vụ này', 1200); playing = true; tape.classList.add('on'); pb.textContent = '⏸ Đang phát...';
    await P.audio.play(x.lines); playing = false; tape.classList.remove('on'); pb.textContent = '🔁 Nghe lại (−1⭐)'; if (!started) { started = true; showClue(); } };
  pb.onclick = play;
  const showClue = () => {
    if (dead) return; const q = x.qs[qi]; if (!q) return finish();
    const opts = q.o.map((o, j) => ({ tx: o, ok: j === q.a })); let order = P.shuffle(opts.slice()), n = 0; const t0 = Date.now();
    clue.innerHTML = `<div class="cl-h"><span>🔎 MANH MỐI ${qi + 1}/${x.qs.length}</span></div>${/graphic/i.test(q.q) ? graphic(x.g) : ''}<div class="cl-q">${esc(q.q)}</div><button class="cl-vi" data-vi>Dịch câu hỏi</button><div class="cl-viq" hidden>${esc(q.qv || '')}</div>
      <div class="suspects"></div><div class="cs-btns"><button class="mb no" data-a="l">✕<small>Loại</small></button><button class="mb yes" data-a="r">🚔<small>Bắt</small></button></div><p class="mt-hint">Trái: loại trừ · Phải: buộc tội</p>`;
    $('[data-vi]', clue).onclick = e => { $('.cl-viq', clue).hidden = false; e.currentTarget.remove(); };
    const sus = $('.suspects', clue);
    const draw = () => { sus.innerHTML = order.map((o, j) => j < n ? '' : `<div class="suspect ${j === n ? 'top' : 'peek'}" style="z-index:${50 - j}"><span class="sp-n">Nghi phạm ${j + 1}/${order.length}</span><b>${esc(o.tx)}</b><i class="stamp s-nope">LOẠI</i><i class="stamp s-like">BẮT!</i></div>`).reverse().join('');
      const top = $('.suspect.top', sus); if (top) P.swipe(top, { can: () => !busy, on: d => act(d) }); };
    const act = dir => {
      if (busy) return; const o = order[n], top = $('.suspect.top', sus); if (!o || !top) return; busy = true; P.flyOut(top, dir); P.sfx('whoosh');
      setTimeout(() => {
        busy = false; const good = (dir === 'r' && o.ok) || (dir === 'l' && !o.ok);
        if (dir === 'l' && !o.ok) { n++; const left = order.slice(n); if (left.length === 1 && left[0].ok) return resolve(true); P.sfx('tap'); return draw(); }
        resolve(good, o);
      }, 330);
    };
    const resolve = (good, o) => {
      const ms = Date.now() - t0; if (good) { ok++; const got = Math.max(0, G().star('case', true, Math.max(ms, 1300)) - Math.max(0, plays - 1)); stars += got; G().addXp(got); P.sfx('gold'); P.buzz([20, 30, 50]); }
      else { P.sfx('bad'); P.buzz(60); } G().log('sc', good, ms); M().ev(good ? 'ok' : 'ans'); $('.cs-st', view).textContent = `⭐ ${stars}`;
      const right = q.o[q.a];
      clue.innerHTML = `<div class="cl-res ${good ? 'ok' : 'bad'}"><div class="cr-stamp">${good ? 'BẮT ĐÚNG!' : o && o.ok ? 'ĐỂ XỔNG!' : 'BẮT NHẦM!'}</div><div class="cl-q">${esc(q.q)}</div><p><b>Thủ phạm:</b> ${esc(right)}</p><p class="small muted">${esc(q.ex || '')}</p><button class="btn pri wide" data-go>${qi + 1 < x.qs.length ? 'Manh mối tiếp ▶' : 'Kết luận vụ án ▶'}</button></div>`;
      $('[data-go]', clue).onclick = () => { qi++; showClue(); };
    };
    $$('[data-a]', clue).forEach(b => b.onclick = () => act(b.dataset.a));
    draw();
  };
  const finish = () => {
    const win = ok >= Math.ceil(x.qs.length * .6), r = rec(), prev = r[id]; r[id] = { ok: Math.max(ok, prev ? prev.ok : 0), of: x.qs.length, day: P.day() }; P.save(); if (!prev) { M().ev('case'); M().checkAch(); }
    const nx = L[idx + 1];
    clue.innerHTML = `<div class="verdict ${win ? 'win' : ''}"><div class="vd-stamp">${win ? 'ĐÃ PHÁ ÁN' : 'ÁN TREO'}</div><p>✓ ${ok}/${x.qs.length} manh mối · ⭐ +${stars}${plays > 1 ? ` · nghe ${plays} lần` : ''}</p>
      <details class="dossier" ${win ? 'open' : ''}><summary>📂 Hồ sơ: lời thoại đầy đủ</summary>${x.lines.map(([r2, t]) => `<p class="en">${/^(W|S|Q|K)$/.test(r2) ? '👩' : '👨'} ${esc(t)}</p>`).join('')}</details>
      ${nx ? `<a class="btn pri big wide" href="#/an/${nx.id}">🕵️ Vụ tiếp theo ▶</a>` : ''}${win ? '' : `<button class="btn wide" data-re>🔁 Điều tra lại</button>`}${P.saga ? `<div class="sagarow">${P.saga.chip()}</div>` : ''}<a class="btn wide" href="#/an">🗂️ Tủ hồ sơ</a>${P.ad ? P.ad('end') : ''}</div>`;
    const re = $('[data-re]', clue); if (re) re.onclick = () => P.render();
    P.sfx(win ? 'level' : 'chest');
  };
  $('[data-x]', view).onclick = () => P.go('#/an');
  const key = e => { if (e.key === 'ArrowRight') $('[data-a="r"]', clue) && $('[data-a="r"]', clue).click(); if (e.key === 'ArrowLeft') $('[data-a="l"]', clue) && $('[data-a="l"]', clue).click(); };
  document.addEventListener('keydown', key);
  P.leave = () => { dead = true; document.removeEventListener('keydown', key); document.body.classList.remove('infeed'); P.audio.stop(); };
  clue.innerHTML = `<div class="cl-intro"><p>${x.t ? `Hồ sơ “${esc(x.t)}” vừa được chuyển tới bạn.` : `Một ${k.n.toLowerCase()} vừa được gửi tới.`} Nghe kỹ: ${x.qs.length} manh mối nằm trong đó.</p><p class="small muted">Mẹo thám tử: liếc câu hỏi trước khi nghe. Nghe lần đầu miễn phí.</p>${graphic(x.g)}<div class="cl-pre">${x.qs.map((q, j) => `<span>${j + 1}. ${esc(q.q)}</span>`).join('')}</div></div>`;
});
})();
