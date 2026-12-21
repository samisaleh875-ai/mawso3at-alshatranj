import { json, fail, readJson, clean } from '../../_lib/util.js';
import { session } from '../../_lib/auth.js';
import { slotInfo, newArena, loadArena, saveArena } from '../../_lib/arena.js';

export const onRequest = async function (ctx) {
  const { request, env } = ctx;
  if (request.method !== 'POST') return fail('method', 'POST only', 405);
  const b = await readJson(request);
  const cid = clean(b.cid, 40);
  if (!cid) return fail('cid', 'مفيش تعريف للاعب.');
  const now = Date.now();
  const slot = slotInfo(now);

  let a = await loadArena(env, slot.id);
  if (!a) { a = newArena(slot); }
  if (a.status === 'closed' || now >= a.end) {
    return json({ ok: false, error: 'closed', message: 'البطولة دي خلصت. اللي جاية بعد شوية.' }, 409);
  }
  if (now < a.start - 15 * 60 * 1000) {
    return json({ ok: false, error: 'too_early', message: 'الانضمام بيفتح قبل البداية بربع ساعة.' }, 409);
  }
  const s = await session(request, env);
  const name = (s && s.user && s.user.username) || clean(b.name, 24) || 'لاعب';
  if (!a.players[cid]) {
    a.players[cid] = { name: name, joined: now, score: 0, games: 0, wins: 0, draws: 0, losses: 0, room: '', freeAt: now };
  } else {
    a.players[cid].name = name;
  }
  await saveArena(env, a);
  return json({ ok: true, id: a.id, status: a.status, start: a.start, end: a.end, players: Object.keys(a.players).length });
};
