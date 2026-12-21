import { json, fail } from '../../_lib/util.js';
import { guard } from '../../_lib/admin.js';
import { putJson } from '../../_lib/store.js';

export const onRequest = guard(async function (ctx) {
  if (ctx.request.method !== 'POST') return fail('method', 'POST only', 405);
  await putJson(ctx.env, 'admin:seen', { fb: Date.now(), vip: Date.now() });
  return json({ ok: true });
});
