import { json, fail, readJson, clean } from '../../_lib/util.js';
import { guard, audit } from '../../_lib/admin.js';
import { getJson, putJson } from '../../_lib/store.js';

export const onRequest = guard(async function (ctx) {
  if (ctx.request.method !== 'POST') return fail('method', 'POST only', 405);
  const env = ctx.env;
  const b = await readJson(ctx.request);
  /* مسار تاني: تفعيل على حساب بالاسم (من غير طلب) — بيحط vipUntil على الحساب
     نفسه، لأن الحاجز بيقرا الـVIP من الحساب. */
  const uname = clean(b.username, 20).toLowerCase();
  if (uname) {
    const u = await getJson(env, 'u:' + uname, null);
    if (!u) return json({ ok: false, error: 'no_user', message: 'مفيش حساب بالاسم ده.' }, 404);
    const plan2 = b.plan === 'year' ? 'year' : 'month';
    const days2 = plan2 === 'year' ? 365 : 30;
    const until2 = new Date(Date.now() + days2 * 86400000).toISOString();
    u.vipUntil = until2;
    await putJson(env, 'u:' + uname, u);
    await audit(env, ctx.request, 'activate_user', 'تفعيل ' + plan2 + ' للحساب ' + uname + ' لحد ' + until2.slice(0, 10));
    return json({ ok: true, username: uname, until: until2, plan: plan2 });
  }
  const id = clean(b.request_id, 20);
  const requests = await getJson(env, 'vipreq:list', []);
  const list = Array.isArray(requests) ? requests : [];
  const req = list.find(function (r) { return r.id === id; });
  if (!req) return json({ ok: false, error: 'no_request', message: 'الطلب ده مش موجود.' }, 404);
  const plan = req.plan === 'year' ? 'year' : 'month';
  const days = plan === 'year' ? 365 : 30;
  const until = new Date(Date.now() + days * 86400000).toISOString();
  await putJson(env, 'vip:' + req.phone, { until: until, plan: plan, by: 'admin', at: Date.now() });
  req.status = 'active';
  req.active_at = Date.now();
  await putJson(env, 'vipreq:list', list);
  await audit(env, ctx.request, 'activate', 'تفعيل ' + plan + ' للرقم ' + req.phone + ' لحد ' + until.slice(0, 10));
  return json({ ok: true, until: until, phone: req.phone, plan: plan });
});
