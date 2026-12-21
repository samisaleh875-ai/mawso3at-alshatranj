import { json, fail, readJson, clean } from '../../_lib/util.js';
import { loadRoom, saveRoom, indexUpdate, newToken } from '../../_lib/live.js';
import { session } from '../../_lib/auth.js';

export const onRequest = async function (ctx) {
  const { request, env } = ctx;
  if (request.method !== 'POST') return fail('method', 'POST only', 405);
  const b = await readJson(request);
  const code = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const name = clean(b.name, 24) || 'لاعب';
  if (code.length < 4) return fail('code', 'اكتب كود الغرفة.');
  const room = await loadRoom(env, code);
  if (!room) return json({ ok: false, error: 'no_room', message: 'مفيش غرفة بالكود ده.' }, 404);
  if (room.status !== 'waiting' || room.bt) {
    return json({ ok: false, error: 'full', message: 'الغرفة دي فيها لاعبين خلاص. اعمل غرفة جديدة.' }, 409);
  }
  const s = await session(request, env);
  const bu = s && s.user && s.user.username ? String(s.user.username).toLowerCase() : '';
  if (bu && bu === String(room.wu || '').toLowerCase()) {
    return json({ ok: false, error: 'self', message: 'مش ممكن تلعب ضد نفسك في نفس الغرفة.' }, 409);
  }
  room.bt = newToken();
  room.black = (s && s.user && s.user.username) || name;
  room.bu = bu;
  room.status = 'playing';
  room.last = Date.now();
  await saveRoom(env, room);
  await indexUpdate(env, room);
  return json({ ok: true, code: room.code, token: room.bt, minutes: room.minutes, inc: room.inc });
};
