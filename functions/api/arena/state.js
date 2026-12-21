import { json, fail, clean } from '../../_lib/util.js';
import { session } from '../../_lib/auth.js';
import { slotInfo, upcoming, newArena, loadArena, saveArena, tick, standings } from '../../_lib/arena.js';

export const onRequest = async function (ctx) {
  const { request, env } = ctx;
  if (request.method !== 'GET') return fail('method', 'GET only', 405);
  const url = new URL(request.url);
  const cid = clean(url.searchParams.get('cid'), 40);
  const now = Date.now();
  const slot = slotInfo(now);

  let a = await loadArena(env, slot.id);
  if (!a) { a = newArena(slot); await saveArena(env, a); }
  a = await tick(env, slot.id, cid);

  const me = cid && a.players[cid] ? a.players[cid] : null;
  return json({
    ok: true,
    now: now,
    arena: {
      id: a.id, label: a.label, day: a.day, start: a.start, end: a.end,
      status: a.status, minutes: a.minutes, inc: a.inc,
      players: Object.keys(a.players || {}).length
    },
    joinOpen: a.status === 'open' && now >= (a.start - 15 * 60 * 1000),
    joined: !!me,
    me: me ? { score: me.score || 0, games: me.games || 0, room: me.room || '', token: me.token || '', color: me.color || '' } : null,
    standings: standings(a).slice(0, 50),
    upcoming: upcoming(now, 4).map(function (s) { return { id: s.id, label: s.label, day: s.day, start: s.start }; })
  });
};
