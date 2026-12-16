import { json, fail, readJson, clean } from '../../_lib/util.js';
import { guard, audit } from '../../_lib/admin.js';
import { getJson, putJson } from '../../_lib/store.js';

export const onRequest = guard(async function (ctx) {
  if (ctx.request.method !== 'POST') return fail('method', 'POST only', 405);
  const env = ctx.env;
  const b = await readJson(ctx.request);
  const id = clean(b.id, 24);
  const kind = b.kind === 'feedback' ? 'feedback' : 'request';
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
