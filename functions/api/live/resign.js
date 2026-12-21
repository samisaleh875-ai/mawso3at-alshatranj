import { json, fail, readJson } from '../../_lib/util.js';
import { loadRoom, saveRoom, stateOf, sideOf, finish, indexUpdate } from '../../_lib/live.js';
import { settleLive } from '../../_lib/liveRate.js';

export const onRequest = async function (ctx) {
  const { request, env } = ctx;
  if (request.method !== 'POST') return fail('method', 'POST only', 405);
  const b = await readJson(request);
  const code = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const room = await loadRoom(env, code);
  if (!room) return json({ ok: false, error: 'no_room', message: 'الغرفة دي مش موجودة.' }, 404);
  const side = sideOf(room, String(b.token || ''));
  if (!side) return json({ ok: false, error: 'auth', message: 'مش مسموح.' }, 403);
  if (room.status === 'playing') {
    finish(room, side === 'w' ? 'b' : 'w', 'resign');
    await settleLive(env, room);
    await saveRoom(env, room);
    await indexUpdate(env, room);
  }
  return json(stateOf(room));
};
