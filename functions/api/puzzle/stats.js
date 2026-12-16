import { json } from '../../_lib/util.js';
import { session } from '../../_lib/auth.js';
import { getJson } from '../../_lib/store.js';

export const onRequest = async function (ctx) {
  const s = await session(ctx.request, ctx.env);
  if (!s) return json({ ok: false });
  const st = await getJson(ctx.env, 'pzstats:' + s.key, null);
  if (!st) return json({ ok: true, rating: 1200, total: 0, correct: 0, streak: 0, best: 0, days: [] });
  const days = Object.keys(st.days || {}).sort().map(function (d) {
    return { d: d, n: st.days[d].n || 0, ok: st.days[d].ok || 0 };
  });
  return json({
    ok: true,
    rating: st.rating || 1200,
    total: st.total || 0,
    correct: st.correct || 0,
    streak: st.streak || 0,
    best: st.best || 0,
    days: days
  });
};
