import { json, fail, readJson, clean, int } from '../../_lib/util.js';
import { getJson } from '../../_lib/store.js';
import { newRoom, saveRoom, indexUpdate, newCode, newToken, roomKey } from '../../_lib/live.js';
import { session } from '../../_lib/auth.js';

export const onRequest = async function (ctx) {
  const { request, env } = ctx;
  if (request.method !== 'POST') return fail('method', 'POST only', 405);
  const b = await readJson(request);
  const minutes = int(b.minutes, 1, 60, 3);
  const inc = int(b.inc, 0, 60, 0);
  const name = clean(b.name, 24) || 'لاعب';
  let code = newCode();
  for (let i = 0; i < 5; i++) {
    if (!(await getJson(env, roomKey(code), null))) break;
    code = newCode();
  }
  const s = await session(request, env);
  const wu = s && s.user && s.user.username ? String(s.user.username).toLowerCase() : '';
  const room = newRoom({ code: code, minutes: minutes, inc: inc, white: (s && s.user && s.user.username) || name, wt: newToken(), wu: wu });
  await saveRoom(env, room);
  await indexUpdate(env, room);
  return json({ ok: true, code: room.code, token: room.wt, minutes: minutes, inc: inc });
};
