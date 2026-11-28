/* TOOEZ Play - HÓNG DRAMA: Part 7 thành chuyện tin nhắn.
   Tin nhắn hiện từng dòng, có "đang soạn tin...", chạm để đọc tin tiếp theo (cơ chế what's next).
   Email, thông báo, lịch chen vào như tin chuyển tiếp: đúng dạng Part 7 nhiều đoạn.
   Câu hỏi: hoặc chạm vào tin làm bằng chứng (luyện dò tìm thông tin), hoặc chọn đáp án như đề.
   Cuối chuyện dừng ở một tin chưa đọc: chuyện sau mở khi xong chuyện trước. Bật dịch được, nhưng ⭐ còn một nửa. */
'use strict';
(() => {
const { $, $$, esc } = P;
const S = () => P.S(), G = () => P.game, M = () => P.meta, DR = () => window.DRAMA;
const rec = () => S().drama || (S().drama = {});
const open = i => i === 0 || !!rec()[DR().stories[i - 1].id];
const av = id => { const c = DR().cast[id] || { n: id, c: '#999' }; return id === 'tz' ? `<span class="dav cat">${P.game.cat(30)}</span>` : `<span class="dav" style="background:${c.c}">${esc(c.n[0])}</span>`; };
/* ---------- hộp thư ---------- */
P.route(/^\/drama$/, view => {
  const L = DR().stories;
  view.innerHTML = `<div class="page">${M().topbar()}<div class="dr-head"><h1>📱 Hóng Drama</h1><p class="small muted">Đọc trộm tin nhắn của nhân viên Mây Xanh. Đây là Part 7, mà bạn sẽ không nhận ra 🤫</p></div>
    <div class="inbox">${L.map((s, i) => { const r = rec()[s.id], ok = open(i), last = s.m.filter(x => x[0] !== 'q' && x[0] !== 'doc')[0];
      return `<a class="ib ${ok ? '' : 'lock'} ${r ? 'done' : ok ? 'new' : ''}" href="${ok ? '#/drama/' + s.id : '#/drama'}" data-i="${i}"><span class="ib-ic">${ok ? s.ic : '🔒'}</span><div class="ib-m"><b>${esc(ok ? s.t : 'Chuyện #' + (i + 1))}</b><small>${esc(s.group)}</small>
        <p class="${ok ? '' : 'blur'}">${esc(last ? DR().cast[last[0]].n + ': ' + last[1] : '')}</p></div>${r ? `<em class="ib-ok">✓ ${r.ok}/${r.of}</em>` : ok ? '<em class="ib-new">MỚI</em>' : ''}</a>`; }).join('')}</div>
    <p class="small faint center">Đọc xong chuyện này mới mở chuyện sau. Mỗi câu đúng 8⭐.</p></div>`;
  $$('.ib.lock', view).forEach(a => a.onclick = e => { e.preventDefault(); P.toast('🔒 Đọc xong chuyện trước để mở chuyện này'); });
});
/* ---------- đọc chuyện ---------- */
P.route(/^\/drama\/(\w+)$/, (view, id) => {
  const L = DR().stories, idx = L.findIndex(s => s.id === id), story = L[idx];
  if (!story || !open(idx)) return P.go('#/drama');
  const qs = story.m.filter(x => x[0] === 'q').length, again = !!rec()[id];
  let i = 0, ok = 0, of = 0, stars = 0, busy = false, dead = false, trans = false;
  document.body.classList.add('infeed');
  view.innerHTML = `<div class="dr"><div class="dr-top"><button class="x" data-x aria-label="Thoát">✕</button><div class="dr-ttl"><b>${esc(story.group)}</b><small>${esc(story.t)}</small></div><button class="dr-tr" data-tr>🇻🇳 Dịch</button></div>
    <div class="dr-qbar"><span>🤔 0/${qs}</span><span class="dr-st">⭐ 0</span></div><div class="dr-thread"></div><div class="dr-foot"><button class="dr-next" data-next>Tin tiếp theo ▼</button></div></div>`;
  const th = $('.dr-thread', view), foot = $('.dr-foot', view);
  const scroll = () => { th.scrollTop = th.scrollHeight; };
  const bar = () => { $('.dr-qbar span', view).textContent = `🤔 ${of}/${qs}`; $('.dr-st', view).textContent = `⭐ ${stars}`; };
  const typing = who => new Promise(r => { const t = document.createElement('div'); t.className = 'dmsg typing'; t.innerHTML = `${who === 'doc' ? '<span class="dav fw">↪</span>' : av(who)}<div class="bb"><i></i><i></i><i></i></div>`; th.appendChild(t); scroll(); setTimeout(() => { t.remove(); r(); }, who === 'doc' ? 500 : 380 + Math.random() * 380); });
  const showMsg = async it => {
    if (it[0] === 'doc') { const [, kind, title, body, vi, tag] = it; await typing('doc');
      th.insertAdjacentHTML('beforeend', `<div class="dmsg doc" ${tag ? `data-tag="${tag}"` : ''}><span class="dav fw">↪</span><div class="dcard k-${kind}"><div class="dc-h">${{ email: '✉️ Email chuyển tiếp', notice: '📌 Thông báo', memo: '📝 Bản ghi nhớ', schedule: '🗓️ Lịch' }[kind] || '📄'}</div><b>${esc(title)}</b><p>${esc(body).replace(/\n/g, '<br>')}</p><p class="tr" ${trans ? '' : 'hidden'}>${esc(vi).replace(/\n/g, '<br>')}</p></div></div>`); }
    else { const [who, en, vi, tag] = it, me = who === 'tz'; await typing(who);
      th.insertAdjacentHTML('beforeend', `<div class="dmsg ${me ? 'me' : ''}" ${tag ? `data-tag="${tag}"` : ''}>${av(who)}<div class="bb"><small>${esc(DR().cast[who].n)}</small><p>${esc(en)}</p><p class="tr" ${trans ? '' : 'hidden'}>${esc(vi)}</p></div></div>`); }
    P.sfx('pop'); P.buzz(6); scroll();
  };
  const ask = q => new Promise(resolve => {
    const t0 = Date.now(); foot.innerHTML = ''; let tries = 0;
    const done = good => { of++; if (good) { ok++; const n = G().star('drama', true, Date.now() - t0); const got = trans ? Math.ceil(n / 2) : n; stars += got; G().addXp(got); } G().log('drama', good, Date.now() - t0); M().ev(good ? 'ok' : 'ans'); bar();
      foot.insertAdjacentHTML('beforeend', `<div class="dq-res ${good ? 'ok' : 'bad'}"><b>${good ? '✓ Chuẩn!' : '✗ Chưa đúng'}</b><p>${esc(q.ex)}</p></div><button class="btn pri wide" data-go>Đọc tiếp ▶</button>`);
      $('[data-go]', foot).onclick = () => { $$('.dmsg.pickable', th).forEach(m => { m.classList.remove('pickable'); m.onclick = null; }); resolve(); }; };
    if (q.ev) {
      foot.innerHTML = `<div class="dq"><div class="dq-h">🔍 ĐI TÌM BẰNG CHỨNG</div><b>${esc(q.ask)}</b><small>Chạm vào tin nhắn hoặc tài liệu ở trên</small></div>`;
      th.classList.add('picking');
      $$('.dmsg:not(.typing)', th).forEach(m => { m.classList.add('pickable'); m.onclick = () => {
        if (busy) return; const tag = m.dataset.tag, good = q.ev.includes(tag);
        if (good) { busy = true; th.classList.remove('picking'); m.classList.add('evidence'); P.sfx('gold'); P.buzz([15, 25, 40]); q.ev.forEach(t => { const x = $(`.dmsg[data-tag="${t}"]`, th); x && x.classList.add('evidence'); }); foot.innerHTML = ''; done(tries === 0); busy = false; return; }
        tries++; m.classList.remove('nope'); void m.offsetWidth; m.classList.add('nope'); P.sfx('bad'); P.buzz(40);
        if (tries >= 2) { th.classList.remove('picking'); q.ev.forEach(t => { const x = $(`.dmsg[data-tag="${t}"]`, th); if (x) { x.classList.add('evidence', 'shown'); x.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }); foot.innerHTML = ''; done(false); }
        else P.toast('Không phải tin này. Thử lại 1 lần nữa!', 1300); }; });
    } else {
      foot.innerHTML = `<div class="dq"><div class="dq-h">🤔 ĐOÁN XEM</div><b>${esc(q.mc)}</b><small class="tr2">${esc(q.v)}</small><div class="ar-opts">${q.o.map((o, j) => `<button data-o="${j}"><b>${'ABCD'[j]}</b><span>${esc(o)}</span></button>`).join('')}</div></div>`;
      $$('[data-o]', foot).forEach(b => b.onclick = () => { if (busy) return; const j = +b.dataset.o, good = j === q.a;
        $$('[data-o]', foot).forEach(x => { x.disabled = true; if (+x.dataset.o === q.a) x.classList.add('right'); else if (+x.dataset.o === j) x.classList.add('wrong'); });
        P.sfx(good ? 'ok' : 'bad'); P.buzz(good ? 15 : 40); done(good); });
    }
    scroll();
  });
  const end = () => {
    const r = rec(); const prev = r[id]; r[id] = { ok: Math.max(ok, prev ? prev.ok : 0), of: qs, day: P.day() }; P.save(); if (!again) { M().ev('drama'); M().checkAch(); }
    th.insertAdjacentHTML('beforeend', `<div class="dmsg typing forever">${av(story.m.filter(x => x[0] !== 'q' && x[0] !== 'doc').slice(-1)[0][0])}<div class="bb"><i></i><i></i><i></i></div></div>`); scroll();
    const nx = L[idx + 1];
    foot.innerHTML = `<div class="dr-end"><div class="de-h">${ok >= Math.ceil(qs * .6) ? '🍵 Hóng thành công!' : '👀 Hóng được một nửa'}</div><p>✓ ${ok}/${qs} câu - ⭐ +${stars}</p><div class="vcliff"><span>Chuyện sau...</span><p>${esc(story.cliff)}</p></div>
      ${nx ? `<a class="btn pri big wide" href="#/drama/${nx.id}">📱 ${esc(nx.t)} ▶</a>` : '<p class="small muted">Hết drama mùa này. Chờ chuyện mới nhé!</p>'}${P.saga ? `<div class="sagarow">${P.saga.chip()}</div>` : ''}<a class="btn wide" href="#/drama">📥 Hộp thư</a>${P.ad ? P.ad('end') : ''}</div>`;
    P.sfx('level'); scroll();
  };
  const step = async () => {
    if (busy || dead) return; busy = true; $('[data-next]', foot) && ($('[data-next]', foot).disabled = true);
    while (i < story.m.length && !dead) {
      const it = story.m[i++];
      if (it[0] === 'q') { busy = false; await ask(it[1]); busy = true; foot.innerHTML = '<button class="dr-next" data-next>Tin tiếp theo ▼</button>'; $('[data-next]', foot).onclick = step; break; }
      await showMsg(it);
      const nxt = story.m[i]; if (!nxt || nxt[0] === 'q' || nxt[0] === 'doc') { if (!nxt) break; continue; } break;
    }
    busy = false; const nb = $('[data-next]', foot); if (nb) nb.disabled = false;
    if (i >= story.m.length && !dead && !$('.dr-end', foot)) end();
  };
  $('[data-next]', foot).onclick = step;
  th.addEventListener('click', e => { if (th.classList.contains('picking') || e.target.closest('button')) return; const nb = $('[data-next]', foot); if (nb && !nb.disabled) step(); });
  $('[data-tr]', view).onclick = e => { trans = !trans; e.currentTarget.classList.toggle('on', trans); $$('.tr', th).forEach(p => p.hidden = !trans); if (trans) P.toast('Bật dịch: mỗi câu đúng còn ½ ⭐', 1600); };
  $('[data-x]', view).onclick = () => P.go('#/drama');
  const key = e => { if (e.key === ' ' || e.key === 'ArrowDown' || e.key === 'Enter') { const nb = $('[data-next]', foot); if (nb && !nb.disabled) { e.preventDefault(); step(); } } };
  document.addEventListener('keydown', key);
  P.leave = () => { dead = true; document.removeEventListener('keydown', key); document.body.classList.remove('infeed'); };
  step();
});
})();
