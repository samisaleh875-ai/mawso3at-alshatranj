import { json, fail, readJson } from '../_lib/util.js';
import { session, checkPassword, hashPassword, startSession, sessionCookie } from '../_lib/auth.js';
import { putJson } from '../_lib/store.js';

export const onRequest = async function (ctx) {
  const { request, env } = ctx;
  if (request.method !== 'POST') return fail('method', 'POST only', 405);
  const s = await session(request, env);
  if (!s) return fail('auth', 'لازم تدخل بحسابك الأول.', 401);
  const b = await readJson(request);
  const current = String(b.current || '');
  const next = String(b.password || '');
  if (next.length < 8) return fail('password', 'كلمة السر الجديدة لازم 8 حروف على الأقل.');
  const ok = await checkPassword(s.user, current);
  if (!ok) return fail('bad', 'كلمة السر الحالية غلط.');
  const h = await hashPassword(next);
  const u = s.user;
  u.salt = h.salt; u.hash = h.hash; u.iter = h.iter;
  u.pv = (u.pv || 0) + 1;
  await putJson(env, 'u:' + s.key, u);
  const token = await startSession(env, s.key, u.pv);
  return json({ ok: true, message: 'اتغيّرت كلمة السر ✓ وخرجنا الأجهزة التانية.' }, 200, { 'set-cookie': sessionCookie(token) });
};
