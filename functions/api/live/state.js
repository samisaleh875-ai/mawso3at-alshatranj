import { json, fail } from '../../_lib/util.js';
import { loadRoom, saveRoom, stateOf, checkTimeout, indexUpdate } from '../../_lib/live.js';

export const onRequest = async function (ctx) {
  const url = new URL(ctx.request.url);
  const code = String(url.searchParams.get('code') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const room = await loadRoom(ctx.env, code);
  if (!room) return json({ ok: false, error: 'no_room', message: 'الغرفة دي مش موجودة أو قفلت.' }, 404);
  if (checkTimeout(room)) {
    await saveRoom(ctx.env, room);
    await indexUpdate(ctx.env, room);
  }
  return json(stateOf(room));
};
