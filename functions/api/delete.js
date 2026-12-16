import { json, fail, readJson } from '../_lib/util.js';
import { session, checkPassword, killCookie, endSession } from '../_lib/auth.js';
import { del, bump, getJson, putJson } from '../_lib/store.js';

export const onRequest = async function (ctx) {
  const { request, env } = ctx;
  if (request.method !== 'POST') return fail('method', 'POST only', 405);
  const s = await session(request, env);
  if (!s) return fail('auth', 'لازم تدخل بحسابك الأول.', 401);
  const b = await readJson(request);
  const ok = await checkPassword(s.user, String(b.password || ''));
  if (!ok) return fail('bad', 'كلمة السر غلط.');
  await del(env, 'u:' + s.key);
  await del(env, 'glist:' + s.key);
  await del(env, 'plist:' + s.key);
  await del(env, 'pzstats:' + s.key);
  await del(env, 'pzsolved:' + s.key);
  const lb = await getJson(env, 'lb:list', []);
  const keep = (Array.isArray(lb) ? lb : []).filter(function (r) {
    return String(r.username).toLowerCase() !== String(s.user.username).toLowerCase();
  });
  await putJson(env, 'lb:list', keep);
  await endSession(request, env);
  await bump(env, 'c:accounts:total', -1);
  return json({ ok: true }, 200, { 'set-cookie': killCookie() });
};
