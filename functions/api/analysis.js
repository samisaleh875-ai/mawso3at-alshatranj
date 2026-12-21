import { json, fail, cairoDay } from '../_lib/util.js';
import { session } from '../_lib/auth.js';
import { getNum, bump, putJson } from '../_lib/store.js';

export const onRequest = async function (ctx) {
  const { request, env } = ctx;
  if (request.method !== 'POST') return fail('method', 'POST only', 405);
  const s = await session(request, env);
  if (!s) return json({ ok: true, counted: false });
  const day = cairoDay();
  const capKey = 'ac:' + s.key + ':' + day;
  const used = await getNum(env, capKey);
  if (used >= 300) return json({ ok: true, counted: false });
  await bump(env, capKey, 1, 86400 * 2);
  s.user.analyses = (s.user.analyses || 0) + 1;
  await putJson(env, 'u:' + s.key, s.user);
  return json({ ok: true, counted: true, analyses: s.user.analyses });
};
