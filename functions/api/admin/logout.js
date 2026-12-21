import { json } from '../../_lib/util.js';
import { endAdmin, adminKillCookie } from '../../_lib/admin.js';

export const onRequest = async function (ctx) {
  await endAdmin(ctx.request, ctx.env);
  return json({ ok: true }, 200, { 'set-cookie': adminKillCookie() });
};
