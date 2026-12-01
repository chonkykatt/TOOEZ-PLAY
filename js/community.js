/* TOOEZ Play - bình chọn chung (không bắt buộc). Chỉ chạy khi js/config.js có SUPABASE_URL + SUPABASE_KEY (khóa publishable/anon).
   Không cấu hình thì web chạy chế độ một người: mỗi người tự chọn cho Tooez của mình, KHÔNG hiện số liệu cộng đồng giả.
   Bảng và quyền xem supabase/schema.sql. */
'use strict';
(() => {
const cfg = window.PLAY_CONFIG || {};
const on = !!(cfg.SUPABASE_URL && cfg.SUPABASE_KEY);
const H = () => ({ apikey: cfg.SUPABASE_KEY, authorization: 'Bearer ' + cfg.SUPABASE_KEY, 'content-type': 'application/json', prefer: 'return=minimal' });
const C = (P.community = { on });
const post = (table, row) => on ? fetch(`${cfg.SUPABASE_URL}/rest/v1/${table}`, { method: 'POST', headers: H(), body: JSON.stringify(row) }).then(r => r.ok).catch(() => false) : Promise.resolve(false);
const rpc = (fn, args) => on ? fetch(`${cfg.SUPABASE_URL}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { ...H(), prefer: '' }, body: JSON.stringify(args) }).then(r => r.ok ? r.json() : null).catch(() => null) : Promise.resolve(null);
C.daily = (day, ok) => post('play_daily', { day, ok, anon: P.anon() });
C.dailyStats = async day => { const r = await rpc('daily_stats', { p_day: day }); return r && r[0] && +r[0].n ? { n: +r[0].n, ok: +r[0].ok } : null; };
})();
