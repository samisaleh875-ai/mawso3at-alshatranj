import { json, fail, readJson, clean } from '../../_lib/util.js';
import { guard, audit } from '../../_lib/admin.js';
import { getJson, putJson } from '../../_lib/store.js';

export const onRequest = guard(async function (ctx) {
  if (ctx.request.method !== 'POST') return fail('method', 'POST only', 405);
  const env = ctx.env;
  const b = await readJson(ctx.request);
  const code = clean(b.code, 12).toUpperCase();
  const rec = await getJson(env, 'vipcode:' + code, null);
  if (!rec) return json({ ok: false, error: 'no_code', message: 'الكود ده مش موجود.' }, 404);
  rec.revoked = true;
  await putJson(env, 'vipcode:' + code, rec);
  const codes = await getJson(env, 'vipcode:list', []);
  const arr = (Array.isArray(codes) ? codes : []).filter(function (c) { return c.code !== code; });
  await putJson(env, 'vipcode:list', arr);
  await audit(env, ctx.request, 'revoke', 'إلغاء الكود ' + code);
  return json({ ok: true });
});
