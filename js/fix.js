/* TOOEZ Play - SỬA EMAIL CHO SẾP KIM (Part 6).
   Email nháp còn 4 chỗ trống gạch đỏ. Đồng hồ đếm ngược "sếp Kim sắp bấm Gửi". Chạm vào chỗ trống, chọn từ hoặc câu đúng.
   Sai thì mất 1 "uy tín" và hiện lời giải. Gửi xong sếp Kim phản ứng theo số lỗi. Mỗi chỗ đúng 4⭐, xong sớm thêm 2⭐. */
'use strict';
(() => {
const { $, $$, esc } = P;
const S = () => P.S(), G = () => P.game, M = () => P.meta, L = () => L._ || (L._ = [...window.PART6, ...((window.CARDS || {}).P6 || [])]);
const rec = () => S().fix || (S().fix = {});
const open = i => i === 0 || !!rec()[L()[i - 1].id];
const KIND = { grammar: 'Ngữ pháp', vocab: 'Từ vựng', connector: 'Từ nối', sentence: 'Chèn cả câu' };
P.route(/^\/sua$/, view => {
  view.innerHTML = `<div class="page">${M().topbar()}<div class="dr-head"><h1>✉️ Sửa email cho sếp Kim</h1><p class="small muted">Sếp Kim viết vội, email nào cũng còn 4 chỗ trống. Sửa trước khi sếp bấm Gửi! Đây là Part 6.</p></div>
    <div class="inbox">${L().map((e, i) => { const r = rec()[e.id], ok = open(i);
      return `<a class="ib ${ok ? '' : 'lock'} ${r ? 'done' : ok ? 'new' : ''}" href="${ok ? '#/sua/' + e.id : '#/sua'}"><span class="ib-ic">${ok ? '✉️' : '🔒'}</span><div class="ib-m"><b>${esc(ok ? e.t : 'Email #' + (i + 1))}</b><small>Gửi: ${esc(e.to)}</small><p class="${ok ? '' : 'blur'}">${esc(e.subj)}</p></div>${r ? `<em class="ib-ok">✓ ${r.ok}/4</em>` : ok ? '<em class="ib-new">NHÁP</em>' : ''}</a>`; }).join('')}</div>
    <p class="small faint center">Mỗi chỗ đúng 4⭐ - sửa xong khi còn hơn 1 phút: +2⭐</p></div>`;
  $$('.ib.lock', view).forEach(a => a.onclick = e => { e.preventDefault(); P.toast('🔒 Sửa xong email trước đã'); });
});
P.route(/^\/sua\/(\w+)$/, (view, id) => {
  const idx = L().findIndex(e => e.id === id), e = L()[idx];
  if (!e || !open(idx)) return P.go('#/sua');
  const SEC = 180, t0 = Date.now(); let filled = {}, ok = 0, hearts = 3, stars = 0, done = false, tmr = 0;
  document.body.classList.add('infeed');
  const bodyHtml = () => esc(e.body).replace(/\{(\d)\}/g, (_, n) => { const k = +n - 1, f = filled[k];
    return f ? `<span class="blank ${f.ok ? 'good' : 'fixed'}">${esc(e.blanks[k].o[e.blanks[k].a])}</span>` : `<button class="blank todo" data-b="${k}">(${n}) ____</button>`; }).replace(/\n/g, '<br>');
  view.innerHTML = `<div class="fx6"><div class="fx-top"><button class="x" data-x aria-label="Thoát">✕</button><div class="fx-ttl"><small>BẢN NHÁP - ${esc(e.t)}</small><b>Sếp Kim bấm Gửi sau <span data-t>3:00</span></b></div><span class="fx-h">❤️❤️❤️</span></div>
    <div class="fx-bar"><i></i></div><div class="mail6"><div class="m6-h"><div><small>Từ</small><b>${esc(e.from)}</b></div><div><small>Tới</small><b>${esc(e.to)}</b></div><div><small>Tiêu đề</small><b>${esc(e.subj)}</b></div></div><div class="m6-b"></div></div>
    <div class="fx-tip">👆 Chạm vào chỗ gạch đỏ để sửa</div><div class="fx-kim">${P.game.cat(56, { neck: 'tie' }, 'think', 'mun')}<span>“Nhanh lên nha, 3 phút nữa chị gửi đó!”</span></div></div>`;
  const mb = $('.m6-b', view), bar = $('.fx-bar i', view), tEl = $('[data-t]', view), kim = $('.fx-kim span', view);
  const draw = () => { mb.innerHTML = bodyHtml(); $$('[data-b]', mb).forEach(b => b.onclick = () => pick(+b.dataset.b)); };
  const pick = k => {
    if (done || filled[k]) return; const bl = e.blanks[k], ts = Date.now();
    const sh = P.sheet(`<div class="pick6"><div class="p6-h">Chỗ trống (${k + 1}) - ${KIND[bl.k]}</div><div class="ar-opts">${bl.o.map((o, j) => `<button data-o="${j}"><b>${'ABCD'[j]}</b><span>${esc(o)}</span></button>`).join('')}</div><div class="ar-res"></div></div>`);
    $$('[data-o]', sh.el).forEach(btn => btn.onclick = () => {
      if (sh.el.dataset.lock) return; sh.el.dataset.lock = 1; const j = +btn.dataset.o, good = j === bl.a;
      $$('[data-o]', sh.el).forEach(x => { x.disabled = true; if (+x.dataset.o === bl.a) x.classList.add('right'); else if (+x.dataset.o === j) x.classList.add('wrong'); });
      filled[k] = { ok: good }; G().log('p6', good, Date.now() - ts);
      if (good) { ok++; const got = G().star('p6', true, Date.now() - ts); stars += got; G().addXp(got); P.sfx('ok'); P.buzz(15); kim.textContent = P.pick(['“Chuẩn rồi!”', '“Ờ đúng, chị viết vội quá 😅”', '“Giỏi ghê!”']); setTimeout(() => { sh.close(); draw(); check(); }, 650); }
      else { hearts--; $('.fx-h', view).textContent = '❤️'.repeat(Math.max(0, hearts)) + '🖤'.repeat(3 - Math.max(0, hearts)); P.sfx('bad'); P.buzz(50); kim.textContent = '“Ơ... chắc không đó? 🤨”';
        $('.ar-res', sh.el).innerHTML = `<div class="badline">✗ Chưa đúng</div><div class="exl">${esc(bl.ex)}</div><button class="btn pri wide" data-go>Hiểu rồi ▶</button>`;
        $('[data-go]', sh.el).onclick = () => { sh.close(); draw(); check(); }; }
      if (good) $('.ar-res', sh.el).innerHTML = `<div class="okline">✓ ${esc(bl.ex)}</div>`;
    });
  };
  const check = () => { if (Object.keys(filled).length >= e.blanks.length) send(false); };
  const send = timeout => {
    if (done) return; done = true; clearInterval(tmr); const left = SEC - (Date.now() - t0) / 1000;
    if (!timeout && left > 60 && ok >= 3) { stars += 2; G().addXp(2); }
    e.blanks.forEach((b, k) => { if (!filled[k]) filled[k] = { ok: false }; }); draw();
    const r = rec(), prev = r[id]; r[id] = { ok: Math.max(ok, prev ? prev.ok : 0), day: P.day() }; P.save(); if (!prev) { M().ev('fix'); M().checkAch(); }
    const react = ok === 4 ? ['😎', 'Hoàn hảo! Khách hàng khen email chuyên nghiệp.'] : ok >= 3 ? ['🙂', 'Ổn rồi. Một lỗi nhỏ, chắc không ai để ý đâu.'] : ok >= 2 ? ['😅', 'Khách gọi điện hỏi lại 2 chỗ. Lần sau cẩn thận hơn nha.'] : ['😱', 'Khách tưởng mình bị hack email luôn đó!'];
    P.sfx(ok >= 3 ? 'level' : 'chest'); const nx = L()[idx + 1];
    $('.fx-tip', view).outerHTML = `<div class="sent6"><div class="s6-h">${timeout ? '⏰ Hết giờ! Sếp đã bấm Gửi' : '✉️ ĐÃ GỬI'}</div><div class="s6-r"><span>${react[0]}</span><p><b>Sếp Kim:</b> ${react[1]}</p></div><p>✓ ${ok}/4 chỗ đúng - ⭐ +${stars}</p>
      ${nx ? `<a class="btn pri big wide" href="#/sua/${nx.id}">✉️ Email tiếp: ${esc(nx.t)} ▶</a>` : '<p class="small muted">Hết email nháp. Sếp Kim sẽ viết thêm sớm!</p>'}${P.saga ? `<div class="sagarow">${P.saga.chip()}</div>` : ''}<a class="btn wide" href="#/sua">📥 Hộp nháp</a>${P.ad ? P.ad('end') : ''}</div>`;
    $('.fx-kim', view).remove();
  };
  tmr = setInterval(() => { const l = Math.max(0, SEC - (Date.now() - t0) / 1000); tEl.textContent = `${Math.floor(l / 60)}:${String(Math.floor(l % 60)).padStart(2, '0')}`; bar.style.width = (l / SEC * 100) + '%'; bar.parentNode.classList.toggle('hot', l < 40); if (l <= 0) send(true); }, 250);
  $('[data-x]', view).onclick = () => P.go('#/sua');
  P.leave = () => { clearInterval(tmr); document.body.classList.remove('infeed'); };
  draw();
});
})();
