import { json, fail, readJson, clean } from '../_lib/util.js';
import { rateLimit, rateLimitResponse } from '../_lib/rateLimit.js';
import { hashPassword, checkPassword, startSession, sessionCookie, pub } from '../_lib/auth.js';
import { getJson } from '../_lib/store.js';

export const onRequest = async function (ctx) {
  const { request, env } = ctx;
  if (request.method !== 'POST') return fail('method', 'POST only', 405);
  const throttle = await rateLimit(ctx, 'login', 20, 900);
  if (!throttle.allowed) return rateLimitResponse(throttle);
  const b = await readJson(request);
  const username = clean(b.username, 20).toLowerCase();
  const password = String(b.password || '');
  if (!username || !password) return fail('missing', 'اكتب اسم المستخدم وكلمة السر.');
  const u = await getJson(env, 'u:' + username, null);
  if (!u) return fail('bad', 'اسم المستخدم أو كلمة السر غلط.');
  const ok = await checkPassword(u, password);
  if (!ok) return fail('bad', 'اسم المستخدم أو كلمة السر غلط.');
  const token = await startSession(env, username, u.pv || 0);
  return json({ ok: true, user: pub(u) }, 200, { 'set-cookie': sessionCookie(token) });
};
