import { json, fail, readJson } from '../_lib/util.js';
import { session, checkPassword, recoveryCode } from '../_lib/auth.js';
import { putJson } from '../_lib/store.js';

export const onRequest = async function (ctx) {
  const { request, env } = ctx;
  if (request.method !== 'POST') return fail('method', 'POST only', 405);
  const s = await session(request, env);
  if (!s) return fail('auth', 'لازم تدخل بحسابك الأول.', 401);
  const b = await readJson(request);
  const ok = await checkPassword(s.user, String(b.password || ''));
  if (!ok) return fail('bad', 'كلمة السر غلط.');
  const rc = await recoveryCode(s.user);
  s.user.recovery = rc.hash;
  await putJson(env, 'u:' + s.key, s.user);
  return json({ ok: true, recovery_code: rc.code });
};
