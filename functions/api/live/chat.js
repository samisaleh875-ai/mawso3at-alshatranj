import { json, fail, readJson, clean } from '../../_lib/util.js';
import { loadRoom, saveRoom, sideOf, addChat } from '../../_lib/live.js';

export const onRequest = async function (ctx) {
  const { request, env } = ctx;
  if (request.method !== 'POST') return fail('method', 'POST only', 405);
  const b = await readJson(request);
  const code = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const room = await loadRoom(env, code);
  if (!room) return json({ ok: false, error: 'no_room' }, 404);
  const side = sideOf(room, String(b.token || ''));
  if (!side) return json({ ok: false, error: 'auth' }, 403);
  const text = clean(b.text, 200);
  if (!text) return json({ ok: false, error: 'empty', message: 'اكتب رسالة.' }, 400);
  addChat(room, side, text);
  await saveRoom(env, room);
  return json({ ok: true, chat: (room.chat || []).slice(-20) });
};
