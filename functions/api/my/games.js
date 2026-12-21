import { json, fail } from '../../_lib/util.js';
import { session } from '../../_lib/auth.js';
import { getJson } from '../../_lib/store.js';

export const onRequest = async function (ctx) {
  const s = await session(ctx.request, ctx.env);
  if (!s) return fail('auth', 'لازم تدخل بحسابك الأول.', 401);
  const list = await getJson(ctx.env, 'glist:' + s.key, []);
  const games = (Array.isArray(list) ? list : []).map(function (g) {
    return {
      outcome: g.outcome,
      opp_label: g.opp_label,
      mode: g.opp_label,
      rating_after: g.rating_after,
      plies: g.plies,
      created_at: new Date((g.created_at || 0) * 1000).toISOString()
    };
  });
  return json({ ok: true, games: games });
};
