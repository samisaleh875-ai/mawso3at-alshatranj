import { json, fail, readJson, clean, int } from '../../_lib/util.js';
import { getJson, putJson } from '../../_lib/store.js';
import { newRoom, saveRoom, indexUpdate, newCode, newToken, roomKey } from '../../_lib/live.js';
import { session } from '../../_lib/auth.js';
import { touch } from '../../_lib/presence.js';

const WAIT = 90 * 1000;

export const onRequest = async function (ctx) {
  const { request, env } = ctx;
  const url = new URL(request.url);
  if (request.method === 'GET') {
    const cid = clean(url.searchParams.get('cid'), 40);
    if (!cid) return json({ ok: true, matched: false });
    const m = await getJson(env, 'match:' + cid, null);
    if (m && Date.now() - (m.at || 0) < 10 * 60 * 1000) {
      return json({ ok: true, matched: true, code: m.code, color: m.color, token: m.token || '' });
    }
    return json({ ok: true, matched: false });
  }
  if (request.method !== 'POST') return fail('method', 'GET or POST', 405);
  const b = await readJson(request);
  const cid = clean(b.cid, 40);
  if (!cid) return fail('cid', 'مفيش تعريف للاعب.');
  const minutes = int(b.minutes, 1, 60, 5);
  const inc = int(b.inc, 0, 60, 0);
  const name = clean(b.name, 24) || 'لاعب';
  const s = await session(request, env);
  const meKey = s && s.user && s.user.username ? String(s.user.username).toLowerCase() : '';
  const meName = (s && s.user && s.user.username) || name;
  const key = 'q:' + minutes + '+' + inc;

  const already = await getJson(env, 'match:' + cid, null);
  if (already && Date.now() - (already.at || 0) < 10 * 60 * 1000) {
    return json({ ok: true, matched: true, code: already.code, color: already.color, token: already.token || '' });
  }

  const list = await getJson(env, key, []);
  const queue = (Array.isArray(list) ? list : []).filter(function (q) {
    return q && q.cid && (Date.now() - (q.at || 0)) < WAIT;
  });
  const other = queue.filter(function (q) { return q.cid !== cid; })[0];

  if (other) {
    const rest = queue.filter(function (q) { return q.cid !== other.cid && q.cid !== cid; });
    await putJson(env, key, rest, { ttl: 3600 });
    let code = newCode();
    for (let i = 0; i < 5; i++) {
      if (!(await getJson(env, roomKey(code), null))) break;
      code = newCode();
    }
    const same = meKey && String(other.k || '').toLowerCase() === meKey;
    const room = newRoom({ code: code, minutes: minutes, inc: inc, white: other.name || 'لاعب', wt: newToken(), wu: same ? '' : (other.k || '') });
    room.bt = newToken();
    room.black = meName;
    room.bu = same ? '' : meKey;
    room.status = 'playing';
    room.last = Date.now();
    await saveRoom(env, room);
    await indexUpdate(env, room);
    await touch(env, other.cid, other.name, { queued: false });
    await touch(env, cid, meName, { queued: false });
    await putJson(env, 'match:' + other.cid, { code: code, color: 'w', token: room.wt, at: Date.now() }, { ttl: 900 });
    await putJson(env, 'match:' + cid, { code: code, color: 'b', token: room.bt, at: Date.now() }, { ttl: 900 });
    return json({ ok: true, matched: true, code: code, color: 'b', token: room.bt });
  }

  await touch(env, cid, meName, { queued: true });
  queue.push({ cid: cid, name: meName, k: meKey, at: Date.now() });
  await putJson(env, key, queue.slice(-50), { ttl: 3600 });
  return json({ ok: true, matched: false, code: 'Q' + newCode() });
};
