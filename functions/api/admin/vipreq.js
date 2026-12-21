/* /api/admin/vipreq — طلبات الاشتراك لغير المسؤول ممنوعة.
   GET  → كل الطلبات مع صورة الإثبات (لو موجودة) — للإدارة بس
   POST { id, action: 'activate' | 'reject', note? } → تفعيل أو رفض طلب واحد
   مفيش أي بيانات بتظهر هنا لغير المسؤول: الحماية من guard(). */
import { json, fail, readJson, clean } from '../../_lib/util.js';
import { guard, audit } from '../../_lib/admin.js';
import { getJson, putJson } from '../../_lib/store.js';

export const onRequest = guard(async function (ctx) {
  const env = ctx.env;
  if (ctx.request.method === 'GET') {
    const list = await getJson(env, 'vipreq:list', []);
    const arr = Array.isArray(list) ? list : [];
    const out = [];
    for (let i = 0; i < arr.length; i++) {
      const r = arr[i];
      const proof = r && r.has_proof ? await getJson(env, 'vipreq:proof:' + r.id, null) : null;
      out.push({
        id: r.id,
        phone: r.phone,
        plan: r.plan,
        ref: r.ref,
        at: r.at,
        status: r.status,
        active_at: r.active_at || null,
        proof: proof && proof.data ? { mime: proof.mime, data: proof.data } : null
      });
    }
    return json({ ok: true, count: out.length, requests: out });
  }

  if (ctx.request.method !== 'POST') return fail('method', 'GET أو POST بس.', 405);
  const b = await readJson(ctx.request);
  const id = clean(b.id, 20);
  const action = String(b.action || '');
  if (!id) return fail('id', 'رقم الطلب مطلوب.', 400);
  const list = await getJson(env, 'vipreq:list', []);
  const arr = Array.isArray(list) ? list : [];
  const req = arr.find(function (r) { return r.id === id; });
  if (!req) return json({ ok: false, error: 'no_request', message: 'الطلب ده مش موجود.' }, 404);

  if (action === 'reject') {
    req.status = 'rejected';
    req.rejected_at = Date.now();
    req.note = clean(b.note, 200);
    await putJson(env, 'vipreq:list', arr);
    await audit(env, ctx.request, 'vip_reject', 'رفض طلب ' + id + (req.note ? ' — ' + req.note : ''));
    return json({ ok: true, id: id, status: 'rejected' });
  }

  if (action !== 'activate') return fail('action', 'action لازم تكون activate أو reject.', 400);
  const plan = req.plan === 'year' ? 'year' : 'month';
  const days = plan === 'year' ? 365 : 30;
  const until = new Date(Date.now() + days * 86400000).toISOString();
  await putJson(env, 'vip:' + req.phone, { until: until, plan: plan, by: 'admin', at: Date.now() });
  req.status = 'active';
  req.active_at = Date.now();
  req.until = until;
  await putJson(env, 'vipreq:list', arr);
  await audit(env, ctx.request, 'vip_activate', 'تفعيل ' + plan + ' للرقم ' + req.phone + ' لحد ' + until.slice(0, 10) + ' (طلب ' + id + ')');
  return json({ ok: true, id: id, status: 'active', phone: req.phone, until: until, plan: plan });
});
