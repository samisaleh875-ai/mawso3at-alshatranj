import { json } from '../_lib/util.js';
import { session, pubSelf } from '../_lib/auth.js';

export const onRequest = async function (ctx) {
  const s = await session(ctx.request, ctx.env);
  return json({ ok: true, user: s ? await pubSelf(ctx.env, s.user) : null });
};
