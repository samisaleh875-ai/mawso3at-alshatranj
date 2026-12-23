import { json, fail, readJson, clean } from '../../_lib/util.js';
import { guard, audit } from '../../_lib/admin.js';
import { getJson, putJson, del, isPreview } from '../../_lib/store.js';

export const onRequest = guard(async function (ctx) {
  if (ctx.request.method !== 'POST') return fail('method', 'POST only', 405);
  const env = ctx.env;
  const b = await readJson(ctx.request);
  const id = clean(b.id, 24);
  const kind = b.kind === 'feedback' ? 'feedback' : (b.kind === 'vip' ? 'vip' : 'request');

  /* kind=vip removes an active VIP record for one phone number: the record the
     site reads (`vip:<phone>` in the store) and the same row in the legacy
     table, so a later migration cannot bring it back. Nothing else is touched. */
  if (kind === 'vip') {
    const phone = String(b.phone || '').replace(/[^\d]/g, '');
    if (!/^01[0125]\d{8}$/.test(phone)) return fail('phone', 'رقم الموبايل مش صح.');
    const before = await getJson(env, 'vip:' + phone, null);
    await del(env, 'vip:' + phone);
    let legacy = 0;
    const db = env.DB;
    /* ممنوع أي كتابة على جدول vip الحقيقي من نشرة معاينة: الجدول ده بيانات
       إنتاج، والحذف منه بيأثر على الموقع الحقيقي. المعاينة بتحذف من مساحتها
       المعزولة بس (del فوق بتعمل ببادئة الفرع). */
    if (db && typeof db.prepare === 'function' && !isPreview(env)) {
      try {
        const r = await db.prepare("DELETE FROM vip WHERE replace(replace(replace(phone,' ',''),'-',''),'+','') = ?1").bind(phone).run();
        legacy = (r && r.meta && Number(r.meta.changes)) || 0;
      } catch (e) { legacy = 0; }
    }
    const legacyNote = isPreview(env) ? 'متخطى (معاينة)' : String(legacy);
    await audit(env, ctx.request, 'delete_vip', 'حذف VIP للرقم ' + phone + ' (كان: ' + (before ? (before.plan || '') + ' ' + (before.until || '') : 'مفيش') + ')' + ' · صفوف الجدول القديم: ' + legacyNote);
    return json({ ok: true, phone: phone, had_record: !!before, legacy_rows: legacy });
  }

  if (!id) return fail('missing', 'مفيش رقم.');

  if (kind === 'request') {
    const list = await getJson(env, 'vipreq:list', []);
    const arr = Array.isArray(list) ? list : [];
    const row = arr.find(function (r) { return r.id === id; });
    if (!row) return json({ ok: false, error: 'no_request', message: 'الطلب مش موجود.' }, 404);
    if (row.code) {
      const rec = await getJson(env, 'vipcode:' + row.code, null);
      if (rec && !rec.used) {
        rec.revoked = true;
        await putJson(env, 'vipcode:' + row.code, rec);
      }
      const codes = await getJson(env, 'vipcode:list', []);
      await putJson(env, 'vipcode:list', (Array.isArray(codes) ? codes : []).filter(function (c) { return c.code !== row.code; }));
    }
    await putJson(env, 'vipreq:list', arr.filter(function (r) { return r.id !== id; }));
    await audit(env, ctx.request, 'delete_request', 'حذف طلب ' + row.phone + ' (' + row.id + ')');
    return json({ ok: true });
  }

  const fbs = await getJson(env, 'fb:list', []);
  const arr = Array.isArray(fbs) ? fbs : [];
  if (!arr.some(function (f) { return f.id === id; })) {
    return json({ ok: false, error: 'no_feedback', message: 'الملاحظة مش موجودة.' }, 404);
  }
  await putJson(env, 'fb:list', arr.filter(function (f) { return f.id !== id; }));
  await audit(env, ctx.request, 'delete_feedback', 'حذف ملاحظة ' + id);
  return json({ ok: true });
});
