/* liveRate.js — Elo for online games, plus the anti-cheat screen.
   Called once when a room finishes. It never trusts the client: the result,
   the players' keys and the think times all come from the room the server kept. */
import { getJson, putJson, bump } from './store.js';
import { saveRoom } from './live.js';
import { addGame } from './rating.js';

const FLAG_KEY = 'cheat:flags';
const PAIR_DAY = 3;          /* max rated games between the same two accounts in a day */
const FAST_MS = 1200;        /* a move played faster than this counts as a fast move */
const FAST_SHARE = 0.85;     /* share of fast moves that looks like a program */
const MIN_PLIES = 24;        /* short games say nothing about consistency */

function outcomeFor(room, side) {
  if (room.result === null || room.result === '') return 'draw';
  return room.result === side ? 'win' : 'loss';
}

/* the think time of every move belongs to the side that moved; white moves first */
function sideTimes(room, side) {
  const t = Array.isArray(room.times) ? room.times : [];
  const out = [];
  for (let i = 0; i < t.length; i++) {
    const mover = i % 2 === 0 ? 'w' : 'b';
    if (mover === side && Number(t[i]) > 0) out.push(Number(t[i]));
  }
  return out;
}

function screen(room, side) {
  const times = sideTimes(room, side);
  if (times.length < MIN_PLIES / 2) return null;
  const fast = times.filter(function (x) { return x < FAST_MS; }).length;
  const share = fast / times.length;
  const won = room.result === side;
  const score = Math.round(share * 100);
  if (share >= FAST_SHARE && won) {
    return {
      score: score,
      why: 'fast_win',
      note: 'كسب بمعدل ' + score + '% نقلات تحت ' + (FAST_MS / 1000) + ' ثانية'
    };
  }
  return null;
}

async function flag(env, room, key, user, f) {
  const list = await getJson(env, FLAG_KEY, []);
  const arr = Array.isArray(list) ? list : [];
  const at = Date.now();
  arr.unshift({
    code: room.code,
    user: key,
    name: (user && user.username) || '',
    score: f.score,
    why: f.why,
    note: f.note,
    plies: (room.moves || []).length,
    result: room.result,
    at: at
  });
  await putJson(env, FLAG_KEY, arr.slice(0, 200));
  await bump(env, 'c:cheat:flags');
}

export async function settleLive(env, room) {
  if (!room || room.status !== 'over' || room.settled || room.result === undefined) return null;
  const wKey = String(room.wu || '').toLowerCase();
  const bKey = String(room.bu || '').toLowerCase();
  room.rated = false;
  room.settled = true;
  if (!wKey || !bKey || wKey === bKey) { room.rating_note = 'guest'; try { await saveRoom(env, room); } catch (e) {} return null; }

  const w = await getJson(env, 'u:' + wKey, null);
  const b = await getJson(env, 'u:' + bKey, null);
  if (!w || !b) { room.rating_note = 'missing_user'; try { await saveRoom(env, room); } catch (e) {} return null; }

  /* two accounts farming each other */
  const pairId = [wKey, bKey].sort().join('|');
  const day = Math.floor(Date.now() / 86400000);
  const pair = await getJson(env, 'pair:' + pairId, null) || { day: day, n: 0 };
  const n = pair.day === day ? (Number(pair.n) || 0) + 1 : 1;
  await putJson(env, 'pair:' + pairId, { day: day, n: n }, { ttl: 7 * 86400 });
  if (n > PAIR_DAY) { room.rating_note = 'pair_limit'; try { await saveRoom(env, room); } catch (e) {} return null; }

  const wOut = outcomeFor(room, 'w');
  const bOut = outcomeFor(room, 'b');
  const wBefore = w.rating || 1200;
  const bBefore = b.rating || 1200;
  const plies = (room.moves || []).length;
  const tc = String(room.minutes || '') + '+' + String(room.inc || 0);

  const wRes = await addGame(env, wKey, w, {
    outcome: wOut, oppRating: bBefore, oppLabel: b.username || 'لاعب', plies: plies, timeControl: tc
  });
  const bRes = await addGame(env, bKey, b, {
    outcome: bOut, oppRating: wBefore, oppLabel: w.username || 'لاعب', plies: plies, timeControl: tc
  });

  room.rated = true;
  room.rating_note = 'rated';
  room.rating = {
    w: { user: wKey, before: wBefore, after: wRes.rating, delta: wRes.delta },
    b: { user: bKey, before: bBefore, after: bRes.rating, delta: bRes.delta }
  };

  const fw = screen(room, 'w');
  const fb = screen(room, 'b');
  if (fw) await flag(env, room, wKey, w, fw);
  if (fb) await flag(env, room, bKey, b, fb);

  return room.rating;
}
