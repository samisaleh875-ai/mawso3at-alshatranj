import { json, fail, readJson, clean, sha256hex } from '../_lib/util.js';
import { hashPassword, recoveryCode, startSession, sessionCookie, pubSelf } from '../_lib/auth.js';
import { getJson, putJson } from '../_lib/store.js';

export const onRequest = async function (ctx) {
  const { request, env } = ctx;
  if (request.method !== 'POST') return fail('method', 'POST only', 405);
  const b = await readJson(request);
  const username = clean(b.username, 20).toLowerCase();
  const code = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const password = String(b.password || '');
  if (!username || !code) return fail('missing', 'اكتب اسم المستخدم وكود الاسترجاع.');
  if (password.length < 8) return fail('password', 'كلمة السر الجديدة لازم 8 حروف على الأقل.');
  const u = await getJson(env, 'u:' + username, null);
  if (!u || !u.recovery) return fail('bad', 'اسم المستخدم أو الكود مش صح.');
  const want = await sha256hex(code + '|' + u.salt);
  if (want !== u.recovery) return fail('bad', 'اسم المستخدم أو الكود مش صح.');
  const h = await hashPassword(password);
  u.salt = h.salt; u.hash = h.hash; u.iter = h.iter;
  u.pv = (u.pv || 0) + 1;
  const rc = await recoveryCode(u);
  u.recovery = rc.hash;
  await putJson(env, 'u:' + username, u);
  const token = await startSession(env, username, u.pv);
  return json({ ok: true, user: await pubSelf(env, u), recovery_code: rc.code }, 200, { 'set-cookie': sessionCookie(token) });
};
