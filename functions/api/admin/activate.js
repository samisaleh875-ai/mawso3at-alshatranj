import { json, fail, readJson, clean } from '../../_lib/util.js';
import { guard, audit } from '../../_lib/admin.js';
import { getJson, putJson } from '../../_lib/store.js';

export const onRequest = guard(async function (ctx) {
  if (ctx.request.method !== 'POST') return fail('method', 'POST only', 405);
  const env = ctx.env;
  const b = await readJson(ctx.request);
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
