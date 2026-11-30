/* TOOEZ Play - máy chủ (Supabase, không bắt buộc). Chỉ chạy khi js/config.js có SUPABASE_URL + SUPABASE_KEY (khóa publishable).
   Không cấu hình: web chạy chế độ một người như cũ (giải đấu với máy 🤖, tiến độ chỉ trên máy).
   Có cấu hình:
   - Tài khoản: tự tạo tài khoản ẩn danh sau 5 câu trả lời (không cần email). Thêm email (mã 6 số) để giữ tiến độ khi đổi máy.
   - Đồng bộ tiến độ lên mây, giải đấu tuần với người thật, bảng xếp hạng, "x% người chọn sai", báo câu sai, câu khó nhất tuần.
   Bảng + quyền: supabase/schema.sql. Thư viện supabase-js tự host ở js/vendor/ (chỉ tải khi bật máy chủ). */
'use strict';
(() => {
const cfg = window.PLAY_CONFIG || {}, ON = !!(cfg.SUPABASE_URL && cfg.SUPABASE_KEY);
const { $, $$, esc } = P;
const S = () => P.S(), M = () => P.meta, G = () => P.game;
const CL = (P.cloud = { on: ON, user: null });
let sb = null, loading = null;
const load = () => loading || (loading = new Promise((res, rej) => {
  if (window.supabase) return res(); const s = document.createElement('script'); s.src = 'js/vendor/supabase.js'; s.onload = res; s.onerror = () => { loading = null; rej(new Error('Không tải được thư viện')); }; document.head.appendChild(s);
}).then(() => (sb = sb || window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'tooezplay.auth', detectSessionInUrl: false } }))));
const quiet = async (fn, fb = null) => { try { return await fn(); } catch (e) { console.warn('[cloud]', e && e.message); return fb; } };
const hasSaved = () => { try { return !!localStorage.getItem('tooezplay.auth'); } catch (e) { return false; } };
CL.client = () => ON ? quiet(load) : Promise.resolve(null);
// chưa có phiên lưu trên máy thì không tải thư viện supabase.js (216KB) lúc mới vào trang
CL.session = async () => { if (!CL.user && !sb && !hasSaved()) return null; const c = await CL.client(); if (!c) return null; const { data } = await c.auth.getSession(); CL.user = data && data.session ? data.session.user : null; return CL.user; };
CL.isGuest = () => !!(CL.user && (CL.user.is_anonymous || !CL.user.email));
// tạo tài khoản ẩn danh khi cần (không hỏi gì)
CL.ensure = async () => { if (!ON) return null; const u = await CL.session(); if (u) return u;
  const c = await CL.client(); if (!c) return null;
  const { data, error } = await c.auth.signInAnonymously(); if (error) { console.warn('[cloud]', error.message); return null; } CL.user = data.user; await pushLook(); return data.user; };
const rpc = async (fn, args) => { const c = await CL.client(); if (!c) return null; const { data, error } = await c.rpc(fn, args); if (error) throw error; return data; };

/* ---------- ⭐ gửi lên theo lô ---------- */
const MODE = () => { const h = location.hash; return /^#\/tok/.test(h) ? 'tok' : /^#\/ghep/.test(h) ? 'ghep' : /^#\/an/.test(h) ? 'an' : /^#\/sua/.test(h) ? 'sua' : /^#\/drama/.test(h) ? 'drama' : /^#\/(tap|tv)/.test(h) ? 'tap' : 'tok'; };
const Q = () => { const s = S(); return s.cloudQ || (s.cloudQ = {}); };
if (ON) { const orig = G().addXp; G().addXp = n => { M().rollLeague(); const before = S().league.xp, up = orig(n), got = S().league.xp - before; if (got > 0) { const q = Q(), m = MODE(); q[m] = Math.min(4000, (q[m] || 0) + got); } return up; }; }
let flushing = false;
CL.flush = async () => {
  if (!ON || flushing) return; const q = Q(); if (!Object.values(q).some(v => v > 0)) return;
  if (!CL.user && S().cnt.ans < 5) return;
  flushing = true;
  try { if (!(await CL.ensure())) return;
    for (const m of Object.keys(q)) { const n = Math.min(150, q[m]); if (!n) { delete q[m]; continue; }
      const r = await rpc('add_stars', { n, mode: m }); if (!r) break; q[m] -= n; if (q[m] <= 0) delete q[m]; CL.league = r; if (r.added < n) break; }
    P.save();
  } catch (e) { console.warn('[cloud]', e.message); } finally { flushing = false; }
};

/* ---------- đồng bộ tiến độ ---------- */
let dirty = false, holdPush = false;
if (ON) { const os = P.save; P.save = () => { os(); dirty = true; }; }
const pushLook = () => CL.user ? quiet(async () => { const s = S(); await sb.from('profiles').update({ look: { skin: s.skin, equip: s.equip } }).eq('id', CL.user.id); }) : null;
CL.push = async () => {
  if (!ON || !dirty || holdPush || !CL.user) return; dirty = false;
  await quiet(async () => { const { error } = await sb.from('progress').upsert({ user_id: CL.user.id, data: { ...S(), cloudQ: {} }, updated_at: new Date().toISOString() }); if (error) { dirty = true; throw error; } });
};
CL.pull = () => quiet(async () => { const { data } = await sb.from('progress').select('data, updated_at').eq('user_id', CL.user.id).maybeSingle(); return data; });
const tick = async () => { await CL.flush(); await CL.push(); };
if (ON) {
  setInterval(tick, 20000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') tick(); });
  setTimeout(() => CL.session().then(u => { if (u) tick(); }), 1500);
}

/* ---------- đăng nhập bằng email (mã 6 số, không mật khẩu) ---------- */
const summary = d => d ? `${(d.cnt || {}).ans || 0} câu đã làm - ${Object.keys(d.cards || {}).length} thẻ - ${d.coins || 0}🪙` : '';
CL.loginSheet = (mode = 'login') => {   // mode: 'link' = thêm email cho tài khoản ẩn danh, 'login' = đăng nhập máy khác
  const sh = P.sheet(`<h2>${mode === 'link' ? '📧 Giữ tiến độ bằng email' : '🔑 Đăng nhập'}</h2>
    <p class="small muted">${mode === 'link' ? 'Thêm email để đổi máy không mất tiến độ. Không cần mật khẩu: mỗi lần đăng nhập web gửi mã 6 số.' : 'Nhập email đã dùng. Web gửi mã 6 số vào email, không cần mật khẩu.'}</p>
    <form class="otp" data-f1><input class="inp" type="email" name="e" required autocomplete="email" placeholder="email@gmail.com"><button class="btn pri wide">Gửi mã</button></form>
    <form class="otp" data-f2 hidden><input class="inp code" name="c" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="Mã 6 số trong email"><button class="btn pri wide">Xác nhận</button><button type="button" class="btn wide" data-back>Đổi email</button></form>
    <p class="small faint" data-msg></p>`);
  const f1 = $('[data-f1]', sh.el), f2 = $('[data-f2]', sh.el), msg = $('[data-msg]', sh.el); let email = '';
  const say = t => { msg.textContent = t; };
  f1.onsubmit = async e => { e.preventDefault(); email = f1.e.value.trim().toLowerCase(); if (!email) return; say('Đang gửi...');
    const c = await CL.client(); if (!c) return say('Chưa kết nối được máy chủ.');
    const { error } = mode === 'link' ? await c.auth.updateUser({ email }) : await c.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
    if (error) return say(/rate|seconds/i.test(error.message) ? 'Gửi nhiều quá, đợi 1 phút rồi thử lại.' : /already|registered|exists/i.test(error.message) ? 'Email này đã có tài khoản. Bấm Đăng nhập thay vì thêm email.' : /not found|signups/i.test(error.message) ? 'Email này chưa có tài khoản. Chơi vài câu rồi vào Tôi → Giữ tiến độ bằng email.' : 'Lỗi: ' + error.message);
    f1.hidden = true; f2.hidden = false; f2.c.focus(); say(`Đã gửi mã tới ${email}. Xem cả mục Spam nha.`); };
  $('[data-back]', sh.el).onclick = () => { f2.hidden = true; f1.hidden = false; say(''); };
  f2.onsubmit = async e => { e.preventDefault(); const token = f2.c.value.replace(/\D/g, ''); if (token.length < 6) return say('Mã có 6 số.'); say('Đang kiểm tra...');
    const { data, error } = await sb.auth.verifyOtp({ email, token, type: mode === 'link' ? 'email_change' : 'email' });
    if (error) return say('Mã sai hoặc hết hạn. Gửi lại mã mới nhé.');
    CL.user = data.user || (await CL.session()); sh.close();
    if (mode === 'link') { P.toast('✅ Đã gắn email. Đổi máy cứ đăng nhập là có tiến độ.'); dirty = true; await CL.push(); P.render(); return; }
    await afterLogin(); };
};
// đăng nhập ở máy khác: chọn giữ tiến độ trên mây hay trên máy này
const afterLogin = async () => {
  holdPush = true; const remote = await CL.pull(), local = S();
  const done = () => { holdPush = false; pushLook(); P.render(); };
  if (!remote || !remote.data) { dirty = true; holdPush = false; await CL.push(); P.toast('✅ Đã đăng nhập'); return done(); }
  const sh = P.sheet(`<h2>Dùng tiến độ nào?</h2><p class="small muted">Tài khoản này đã có tiến độ lưu trên mây.</p>
    <button class="btn pri wide" data-cloudr>☁️ Tiến độ đã lưu<br><small>${esc(summary(remote.data))}</small></button>
    <button class="btn wide" data-cloudl>📱 Tiến độ trên máy này (ghi đè lên mây)<br><small>${esc(summary(local))}</small></button>`, { sticky: true });
  $('[data-cloudr]', sh.el).onclick = () => { try { P.importCode(btoa(unescape(encodeURIComponent(JSON.stringify({ ...remote.data, cloudQ: {} }))))); } catch (e) { P.toast('Tiến độ trên mây bị lỗi, giữ tiến độ máy này'); } sh.close(); P.toast('✅ Đã tải tiến độ'); done(); };
  $('[data-cloudl]', sh.el).onclick = async () => { sh.close(); dirty = true; holdPush = false; await CL.push(); P.toast('✅ Đã lưu tiến độ máy này lên mây'); done(); };
};
CL.logout = async () => { if (!sb) return; await CL.push(); await sb.auth.signOut(); CL.user = null; P.toast('Đã đăng xuất. Tiến độ vẫn còn trên máy này.'); P.render(); };
CL.reset = async () => {
  if (!ON) return; dirty = false;
  await quiet(async () => {
    const u = await CL.session();
    if (u && sb) {
      await sb.from('progress').upsert({ user_id: u.id, data: { ...S(), cloudQ: {} }, updated_at: new Date().toISOString() });
      await sb.auth.signOut();
    }
    CL.user = null;
    try { localStorage.removeItem('tooezplay.auth'); } catch (e) {}
  });
};
CL.setName = async name => { if (!(await CL.ensure())) return false; const { error } = await sb.from('profiles').update({ name }).eq('id', CL.user.id); if (error) { P.toast('Tên này không dùng được. Chỉ chữ, số, khoảng trắng (2-20 ký tự).'); return false; } return true; };
CL.profile = () => CL.user ? quiet(async () => (await sb.from('profiles').select('name, look').eq('id', CL.user.id).maybeSingle()).data) : Promise.resolve(null);

/* ---------- thẻ tài khoản (dùng trong trang Tôi) ---------- */
CL.card = () => {
  if (!ON) return '';
  return `<div class="card acct" data-acct><div class="lbl">Tài khoản</div><p class="small muted">Đang kết nối...</p></div>`;
};
CL.mountCard = async view => {
  const box = $('[data-acct]', view); if (!box) return; const u = await CL.session(); if (!box.isConnected) return;
  if (!u) { box.innerHTML = `<div class="lbl">Tài khoản</div><p class="small muted">Có tài khoản để lên bảng xếp hạng, đấu giải với người thật và giữ tiến độ khi đổi máy.</p>
      <button class="btn pri wide" data-new>Bắt đầu (không cần email)</button><button class="btn wide" data-in>🔑 Đã có tài khoản? Đăng nhập</button>`;
    $('[data-new]', box).onclick = async () => { if (await CL.ensure()) { const nm = (S().name || '').trim(); if (nm.length >= 2) await CL.setName(nm); await tick(); P.render(); } else P.toast('Chưa kết nối được máy chủ'); };
    $('[data-in]', box).onclick = () => CL.loginSheet('login'); return; }
  const pf = await CL.profile();
  box.innerHTML = `<div class="lbl">Tài khoản</div><p><b>${esc((pf && pf.name) || '...')}</b> <span class="small muted">- tên trên bảng xếp hạng</span></p>
    ${CL.isGuest() ? `<p class="small warn">⚠️ Tài khoản tạm (chưa có email). Xóa dữ liệu trình duyệt là mất.</p><button class="btn pri wide" data-link>📧 Giữ tiến độ bằng email</button><button class="btn wide" data-in>🔑 Đăng nhập tài khoản khác</button>`
      : `<p class="small muted">Email: ${esc(String(u.email).replace(/^(.{2}).*(@.*)$/, '$1•••$2'))} - tiến độ tự lưu lên mây</p><button class="btn wide" data-out>Đăng xuất</button>`}`;
  const l = $('[data-link]', box); if (l) l.onclick = () => CL.loginSheet('link');
  const i = $('[data-in]', box); if (i) i.onclick = () => CL.loginSheet('login');
  const o = $('[data-out]', box); if (o) o.onclick = () => CL.logout();
};

/* ---------- giải đấu, bảng xếp hạng, thống kê câu, báo lỗi ---------- */
CL.myLeague = () => ON ? quiet(async () => { await CL.flush(); return (await CL.session()) ? rpc('my_league') : null; }) : Promise.resolve(null);
CL.top = mode => ON ? quiet(async () => { await CL.flush(); await CL.session(); return rpc('top_week', { mode: mode || null, lim: 50 }); }) : Promise.resolve(null);
CL.redeem = code => ON ? quiet(async () => (await CL.ensure()) ? rpc('redeem_code', { p_code: code }) : null) : Promise.resolve(null);
CL.hardest = () => ON ? quiet(() => rpc('hardest_week', { lim: 6 }), []) : Promise.resolve([]);
CL.logAnswer = (key, ok) => ON && CL.user ? quiet(() => rpc('log_answer', { qkey: key, ok: !!ok })) : Promise.resolve(null);
CL.report = (key, reason) => ON ? quiet(async () => (await CL.ensure()) ? rpc('report_question', { qkey: key, reason: reason || null }) : false, false) : Promise.resolve(false);
// câu sau khi trả lời: "68% người chọn sai câu này"
CL.statLine = st => { if (!st || st.n < 10) return ''; const bad = Math.round((st.n - st.ok) / st.n * 100);
  return `<div class="cstat">🌍 ${bad >= 50 ? `<b>${bad}%</b> người chọn sai câu này` : `<b>${100 - bad}%</b> người làm đúng`} - ${P.fmt(st.n)} lượt</div>`; };
})();
