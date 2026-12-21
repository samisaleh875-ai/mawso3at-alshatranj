import { json, fail, readJson, clean } from '../_lib/util.js';
import { session } from '../_lib/auth.js';
import { getJson } from '../_lib/store.js';
import { recordAttempt } from './puzzle/attempt.js';

export const onRequest = async function (ctx) {
  const { request, env } = ctx;
  if (request.method !== 'POST') return fail('method', 'POST only', 405);
  const s = await session(request, env);
  if (!s) return json({ ok: false, counted: false });
  const b = await readJson(request);
  const id = clean(b.id, 40);
  if (!id) return fail('missing', 'مفيش رقم لغز.');
  const st = await getJson(env, 'pzstats:' + s.key, null);
  const res = await recordAttempt(env, s.key, s.user, {
    id: id, ok: true, prating: st && st.rating ? st.rating : 1200, noRate: true
  });
  return json({ ok: true, counted: res.counted, rating: res.rating, delta: res.delta || 0, streak: res.streak, best: res.best });
};
