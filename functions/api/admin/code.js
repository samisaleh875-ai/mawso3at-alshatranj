import { json, fail, readJson, clean, randCode } from '../../_lib/util.js';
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

  let code = randCode(8);
  for (let i = 0; i < 5; i++) {
    if (!(await getJson(env, 'vipcode:' + code, null))) break;
    code = randCode(8);
  }
  await putJson(env, 'vipcode:' + code, { plan: plan, at: Date.now(), for: req.phone, used: false });
  const codes = await getJson(env, 'vipcode:list', []);
  const arr = Array.isArray(codes) ? codes : [];
  arr.unshift({ code: code, plan: plan, at: Date.now(), for: req.phone });
  await putJson(env, 'vipcode:list', arr.slice(0, 300));

  req.status = 'code';
  req.code = code;
  req.code_at = Date.now();
  await putJson(env, 'vipreq:list', list);
  await audit(env, ctx.request, 'code', 'كود ' + code + ' للرقم ' + req.phone + ' (' + plan + ')');
  return json({ ok: true, code: code, plan: plan, request_id: req.id });
});
