import { json } from '../_lib/util.js';
import { endSession, killCookie } from '../_lib/auth.js';

export const onRequest = async function (ctx) {
  await endSession(ctx.request, ctx.env);
  return json({ ok: true }, 200, { 'set-cookie': killCookie() });
};
