import { json } from '../../_lib/util.js';
import { indexClean } from '../../_lib/live.js';
import { count, queuedCount } from '../../_lib/presence.js';

/* الغرفة بتتحسب «شغالة» لو فيه نشاط في آخر ١٥ دقيقة، مش لمجرد إنها لسه في الفهرس. */
const LIVE_WINDOW = 15 * 60 * 1000;

export const onRequest = async function (ctx) {
  const now = Date.now();
  const list = await indexClean(ctx.env, function (r) {
    if (!r || !r.code) return false;
    if (r.status === 'waiting') return true;
    return r.status === 'playing' && !!r.last && (now - r.last) < LIVE_WINDOW;
  });
  const waiting = list.filter(function (r) { return r.status === 'waiting'; });
  const playing = list.filter(function (r) { return r.status === 'playing'; });
  const present = await count(ctx.env);
  const inQueue = await queuedCount(ctx.env);
  const fromRooms = playing.length * 2 + waiting.length;
  return json({
    ok: true,
    online: Math.max(present, fromRooms),
    playing: playing.length,
    queued: Math.max(waiting.length, inQueue),
    challenges: waiting.slice(0, 30).map(function (r) {
      return { code: r.code, name: r.name, minutes: r.minutes, inc: r.inc };
    })
  });
};
