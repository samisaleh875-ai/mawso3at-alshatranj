import { json, fail, readJson, clean, int } from '../_lib/util.js';
import { session, pubSelf, pubPublic } from '../_lib/auth.js';
import { getJson, putJson } from '../_lib/store.js';

export const onRequest = async function (ctx) {
  const { request, env } = ctx;
  const url = new URL(request.url);
  if (request.method === 'GET') {
    const who = clean(url.searchParams.get('u'), 20).toLowerCase();
    const s = await session(request, env);
    if (!who || (s && s.key === who)) {
      if (!s) return json({ ok: false, user: null });
      return json({ ok: true, user: await pubSelf(env, s.user) });
    }
    const u = await getJson(env, 'u:' + who, null);
    return json({ ok: true, user: u ? pubPublic(u) : null });
  }
  if (request.method !== 'POST') return fail('method', 'GET or POST', 405);
  const s = await session(request, env);
  if (!s) return fail('auth', 'لازم تدخل بحسابك الأول.', 401);
  const b = await readJson(request);
  const u = s.user;
  if (b.country !== undefined) u.country = /^[A-Za-z]{2}$/.test(String(b.country)) ? String(b.country).toUpperCase() : '';
  if (b.email !== undefined) u.email = clean(b.email, 100);
  if (b.avatar !== undefined) u.avatar = int(b.avatar, 0, 11, 0);
  u.updated_at = Math.floor(Date.now() / 1000);
  await putJson(env, 'u:' + s.key, u);
  return json({ ok: true, user: await pubSelf(env, u) });
};
