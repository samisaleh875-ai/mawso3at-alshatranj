import { json, fail } from '../../_lib/util.js';
import { loadRoom, saveRoom, stateOf, checkTimeout, indexUpdate } from '../../_lib/live.js';
import { settleLive } from '../../_lib/liveRate.js';

export const onRequest = async function (ctx) {
  const url = new URL(ctx.request.url);
  const code = String(url.searchParams.get('code') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const room = await loadRoom(ctx.env, code);
  if (!room) return json({ ok: false, error: 'no_room', message: 'الغرفة دي مش موجودة أو قفلت.' }, 404);
  var dirty = false;
  if (checkTimeout(room)) dirty = true;
  /* مباراة خلصت ولسه ما اتحسبتش (استسلام مثلًا) — نحسبها مرة واحدة بس */
  if (room.status === 'over' && !room.settled) { await settleLive(ctx.env, room); dirty = true; }
  if (dirty) {
    await saveRoom(ctx.env, room);
    await indexUpdate(ctx.env, room);
  }
  return json(stateOf(room));
};
