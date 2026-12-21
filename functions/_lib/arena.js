/* arena.js — بطولات أرينا: كل ساعتين، ٣+٢، ساعة واحدة.
   الفكرة: اللاعب بيدخل، والسيرفر بيزوّجه مع أقرب واحد في النقط أول ما يبقى فاضي.
   كل حاجة في مفتاح واحد لكل بطولة، والمفاتيح بتتقري من نفس store.js. */
import { getJson, putJson } from './store.js';
import { newRoom, saveRoom, indexUpdate, newCode, newToken, loadRoom } from './live.js';

const SLOT_HOURS = 2;
const DURATION_MS = 60 * 60 * 1000;
const JOIN_LEAD_MS = 15 * 60 * 1000;
const ROUND_GAP_MS = 3000;

function cairoOffsetMs(ts) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
  }).formatToParts(new Date(ts));
  const g = function (t) { return Number(parts.find(function (p) { return p.type === t; }).value); };
  const asUTC = Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute'), g('second'));
  return asUTC - ts;
}

export function slotStart(ts) {
  const off = cairoOffsetMs(ts);
  const local = ts + off;
  const step = SLOT_HOURS * 3600000;
  const localStart = Math.floor(local / step) * step;
  const off2 = cairoOffsetMs(localStart - off);
  return localStart - off2;
}

export function slotInfo(ts) {
  let start = slotStart(ts);
  const step = SLOT_HOURS * 3600000;
  while (ts >= start + DURATION_MS) start += step;
  const d = new Date(start + cairoOffsetMs(start));
  const pad = function (n) { return (n < 10 ? '0' : '') + n; };
  const id = 'A' + d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + pad(d.getUTCHours());
  return {
    id: id,
    start: start,
    end: start + DURATION_MS,
    joinOpens: start - JOIN_LEAD_MS,
    label: pad(d.getUTCHours()) + ':00',
    day: d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate())
  };
}

export function upcoming(ts, n) {
  const out = [];
  let cur = slotInfo(ts);
  out.push(cur);
  for (let i = 1; i < (n || 4); i++) { cur = slotInfo(cur.end + 1000); out.push(cur); }
  return out;
}

export function arenaKey(id) { return 'arena:' + id; }

export function newArena(slot) {
  return {
    id: slot.id, start: slot.start, end: slot.end, label: slot.label, day: slot.day,
    minutes: 3, inc: 2,
    status: 'open',
    players: {},
    created: Date.now()
  };
}

export async function loadArena(env, id) {
  return await getJson(env, arenaKey(id), null);
}

export async function saveArena(env, a) {
  await putJson(env, arenaKey(a.id), a, { ttl: 60 * 60 * 6 });
}

export function standings(a) {
  const list = Object.keys(a.players || {}).map(function (cid) {
    const p = a.players[cid];
    return { cid: cid, name: p.name || 'لاعب', score: p.score || 0, games: p.games || 0, wins: p.wins || 0, draws: p.draws || 0, losses: p.losses || 0 };
  });
  list.sort(function (x, y) {
    if (y.score !== x.score) return y.score - x.score;
    if (y.games !== x.games) return x.games - y.games;
    return String(x.name).localeCompare(String(y.name));
  });
  list.forEach(function (r, i) { r.rank = i + 1; });
  return list;
}

/* نتيجة المباراة اللي خلصت بتتحول لنقط، واللاعب بيرجع «فاضي» عشان يتزوّج تاني */
async function settle(env, a, cid) {
  const p = a.players[cid];
  if (!p || !p.room) return false;
  const room = await loadRoom(env, p.room);
  if (!room || room.status !== 'over') return false;
  const mine = p.color === 'w' ? 'w' : 'b';
  if (room.result === 'draw') { p.score = (p.score || 0) + 0.5; p.draws = (p.draws || 0) + 1; }
  else if (room.result === mine) { p.score = (p.score || 0) + 1; p.wins = (p.wins || 0) + 1; }
  else { p.losses = (p.losses || 0) + 1; }
  p.games = (p.games || 0) + 1;
  p.lastOpp = p.opp || '';
  p.room = '';
  p.token = '';
  p.color = '';
  p.opp = '';
  p.freeAt = Date.now();
  return true;
}

/* التزويج: الأقرب في النقط، ومن غير ما نكرر نفس الخصم لو فيه بديل */
async function pair(env, a) {
  const now = Date.now();
  const free = Object.keys(a.players).filter(function (cid) {
    const p = a.players[cid];
    return !p.room && (now - (p.freeAt || 0)) > ROUND_GAP_MS;
  });
  if (free.length < 2) return 0;
  free.sort(function (x, y) { return (a.players[y].score || 0) - (a.players[x].score || 0); });
  let made = 0;
  const used = {};
  for (let i = 0; i < free.length; i++) {
    const cid = free[i];
    if (used[cid]) continue;
    let best = null;
    for (let j = i + 1; j < free.length; j++) {
      const other = free[j];
      if (used[other]) continue;
      if (a.players[cid].lastOpp && a.players[cid].lastOpp === other && free.length > 2) continue;
      best = other;
      break;
    }
    if (!best) continue;
    const A = a.players[cid], B = a.players[best];
    let code = newCode();
    for (let k = 0; k < 4; k++) {
      if (!(await loadRoom(env, code))) break;
      code = newCode();
    }
    const room = newRoom({ code: code, minutes: a.minutes, inc: a.inc, white: A.name || 'لاعب', wt: newToken(), wu: '' });
    room.bt = newToken();
    room.black = B.name || 'لاعب';
    room.status = 'playing';
    room.last = Date.now();
    room.arena = a.id;
    await saveRoom(env, room);
    await indexUpdate(env, room);
    A.room = code; A.token = room.wt; A.color = 'w'; A.opp = best;
    B.room = code; B.token = room.bt; B.color = 'b'; B.opp = cid;
    used[cid] = 1; used[best] = 1;
    made++;
  }
  return made;
}

/* بيتنادى مع كل قراءة للحالة: بيقفل المباريات اللي خلصت، بيوزّع النقط، وبيزوّج الفاضيين */
export async function tick(env, id, cid) {
  const slot = slotInfo(Date.now());
  let a = await loadArena(env, id);
  if (!a) return null;
  const now = Date.now();
  let dirty = false;

  if (a.status === 'open' && now >= a.start) { a.status = 'running'; dirty = true; }
  if (a.status === 'running' && now >= a.end) { a.status = 'closed'; dirty = true; }

  const ids = Object.keys(a.players || {});
  for (let i = 0; i < ids.length; i++) {
    if (await settle(env, a, ids[i])) dirty = true;
  }
  if (a.status === 'running') {
    const made = await pair(env, a);
    if (made) dirty = true;
  }
  if (dirty) await saveArena(env, a);
  return a;
}

export { DURATION_MS, JOIN_LEAD_MS };
