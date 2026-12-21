import { json } from '../_lib/util.js';
import { session, pub } from '../_lib/auth.js';

export const onRequest = async function (ctx) {
  const s = await session(ctx.request, ctx.env);
  return json({ ok: true, user: s ? pub(s.user) : null });
};
