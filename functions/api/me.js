import { json } from '../_lib/util.js';
import { session, pub } from '../_lib/auth.js';
import { isVip } from '../_lib/gate.js';

export const onRequest = async function (ctx) {
  const s = await session(ctx.request, ctx.env);
  if (!s) return json({ ok: true, user: null });
  const u = pub(s.user);
  u.vip = await isVip(ctx.env, s.user);
  u.vipUntil = s.user.vipUntil || '';
  return json({ ok: true, user: u });
};
