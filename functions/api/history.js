import { json, clean } from '../_lib/util.js';
import { session } from '../_lib/auth.js';
import { getJson } from '../_lib/store.js';

export const onRequest = async function (ctx) {
  const { request, env } = ctx;
  const url = new URL(request.url);
  const s = await session(request, env);
  const who = clean(url.searchParams.get('u'), 20).toLowerCase() || (s ? s.key : '');
  if (!who) return json({ ok: true, games: [], puzzles: [] });
  const games = await getJson(env, 'glist:' + who, []);
  const puzzles = await getJson(env, 'plist:' + who, []);
  return json({
    ok: true,
    games: Array.isArray(games) ? games : [],
    puzzles: Array.isArray(puzzles) ? puzzles : []
  });
};
