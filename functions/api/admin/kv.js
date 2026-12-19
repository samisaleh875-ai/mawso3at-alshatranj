/* /api/admin/kv — أدوات المفاتيح في التخزين، للإدارة بس.
   GET  ?prefix=...        → المفاتيح اللي بتبدأ بالبادئة (بدون قيم) — معاينة قبل الحذف
   POST { keys: [...] }    → حذف مفاتيح محددة بالاسم، وبيسجل العملية في سجل الإدارة
   الغرض: مسح أثر أي حساب تجريبي فورًا بدل انتظار انتهاء صلاحية المفاتيح. */
import { json, fail, readJson } from '../../_lib/util.js';
import { guard, audit } from '../../_lib/admin.js';
import { del } from '../../_lib/store.js';

export const onRequest = guard(async function (ctx) {
  const env = ctx.env;
  const url = new URL(ctx.request.url);

  if (ctx.request.method === 'GET') {
    const prefix = String(url.searchParams.get('prefix') || '');
    if (prefix.length < 3) return fail('prefix', 'اكتب ٣ حروف على الأقل من أول المفتاح.', 400);
    const db = env.DB;
    if (!db || typeof db.prepare !== 'function') return json({ ok: false, error: 'no_db' }, 500);
    const r = await db.prepare('SELECT k FROM kv WHERE k LIKE ?1 ORDER BY k LIMIT 200').bind(prefix.replace(/[%_]/g, '') + '%').all();
    const rows = (r && r.results) || [];
    return json({ ok: true, prefix: prefix, count: rows.length, keys: rows.map(function (x) { return x.k; }) });
  }

  if (ctx.request.method !== 'POST') return fail('method', 'GET أو POST بس.', 405);
  const b = await readJson(ctx.request);
  const keys = Array.isArray(b.keys) ? b.keys.slice(0, 200) : [];
  if (!keys.length) return fail('keys', 'مفيش مفاتيح.', 400);
  let n = 0;
  const failed = [];
  for (let i = 0; i < keys.length; i++) {
    const k = String(keys[i] || '');
    if (!k || k.length > 200) { failed.push(k); continue; }
    try { await del(env, k); n++; } catch (e) { failed.push(k); }
  }
  await audit(env, ctx.request, 'kv_delete', 'حذف ' + n + ' مفتاح من التخزين (أولهم: ' + keys.slice(0, 3).join(', ') + ')');
  return json({ ok: true, deleted: n, failed: failed });
});
