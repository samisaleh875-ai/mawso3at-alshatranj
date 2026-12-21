import { json, fail, readJson } from '../../_lib/util.js';
import { loadRoom, saveRoom, stateOf, sideOf, applyMove, indexUpdate } from '../../_lib/live.js';
import { settleLive } from '../../_lib/liveRate.js';

export const onRequest = async function (ctx) {
  const { request, env } = ctx;
  if (request.method !== 'POST') return fail('method', 'POST only', 405);
  const b = await readJson(request);
  const code = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const room = await loadRoom(env, code);
  if (!room) return json({ ok: false, error: 'no_room', message: 'الغرفة دي مش موجودة.' }, 404);
  const side = sideOf(room, String(b.token || ''));
  if (!side) return json({ ok: false, error: 'auth', message: 'مش مسموح تنقل في الغرفة دي.' }, 403);
  const from = String(b.from || '').toLowerCase();
  const to = String(b.to || '').toLowerCase();
  if (!/^[a-h][1-8]$/.test(from) || !/^[a-h][1-8]$/.test(to)) {
    return json({ ok: false, error: 'illegal', message: 'النقلة مش مفهومة.' }, 400);
  }
  const res = applyMove(room, side, from, to, b.promo);
  if (res.error) {
    if (res.error === 'illegal') return json({ ok: false, error: 'illegal', message: 'النقلة مش قانونية.' }, 400);
    if (res.error === 'turn') return json({ ok: false, error: 'turn', message: 'مش دورك.' }, 409);
    if (res.error === 'timeout') {
      await saveRoom(env, room);
      await indexUpdate(env, room);
      return json(Object.assign({ ok: false, error: 'timeout' }, stateOf(room)));
    }
    return json({ ok: false, error: res.error, message: 'اللعبة مش شغالة دلوقتي.' }, 409);
  }
  if (room.status === 'over') await settleLive(env, room);
  await saveRoom(env, room);
  if (room.status === 'over') await indexUpdate(env, room);
  return json(stateOf(room));
};
