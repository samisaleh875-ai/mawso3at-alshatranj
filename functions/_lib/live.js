/* live.js — rooms for «العب مع لاعب حقيقي»: create/join/move/state over KV.
   Every room is one KV key. Moves are validated here with the site's own rules
   engine, so the server never trusts a position the client sent. */
import { getJson, putJson } from './store.js';
import { randCode, randHex } from './util.js';
import { C, START, fenOf, findMove, gameOver, uci } from './chessx.js';

const ROOM_TTL = 60 * 60 * 6;
const INDEX_KEY = 'lobby:index';
const INDEX_TTL = 60 * 60 * 4;
const MAX_CHAT = 60;

export function roomKey(code) { return 'room:' + code; }

export function newRoom(opts) {
  const minutes = opts.minutes;
  return {
    code: opts.code,
    status: 'waiting',
    minutes: minutes,
    inc: opts.inc,
    white: opts.white || '',
    black: '',
    wu: opts.wu || '',
    bu: opts.bu || '',
    times: [],
    wt: opts.wt,
    bt: '',
    fen: START,
    turn: 'w',
    moves: [],
    wl: minutes * 60000,
    bl: minutes * 60000,
    last: Date.now(),
    result: null,
    reason: null,
    rated: false,
    chat: [],
    created: Date.now()
  };
}

export async function loadRoom(env, code) {
  if (!/^[A-Z0-9]{4,10}$/.test(String(code || ''))) return null;
  return await getJson(env, roomKey(code), null);
}

export async function saveRoom(env, room) {
  await putJson(env, roomKey(room.code), room, { ttl: ROOM_TTL });
}

export function stateOf(room) {
  const now = Date.now();
  let wl = room.wl || 0;
  let bl = room.bl || 0;
  if (room.status === 'playing' && room.last) {
    const el = Math.max(0, now - room.last);
    if (room.turn === 'w') wl = Math.max(0, wl - el);
    else bl = Math.max(0, bl - el);
  }
  return {
    ok: true,
    code: room.code,
    fen: room.fen,
    moves: room.moves || [],
    status: room.status,
    white: room.white || '',
    black: room.black || '',
    wLeft: Math.round(wl),
    bLeft: Math.round(bl),
    result: room.result || null,
    reason: room.reason || null,
    minutes: room.minutes || 0,
    inc: room.inc || 0,
    plies: (room.moves || []).length,
    rated: !!room.rated,
    rating_note: room.rating_note || null,
    rating: room.rating || null,
    chat: (room.chat || []).slice(-20)
  };
}

export function sideOf(room, token) {
  if (!token) return null;
  if (room.wt && room.wt === token) return 'w';
  if (room.bt && room.bt === token) return 'b';
  return null;
}

export function finish(room, result, reason) {
  room.status = 'over';
  room.result = result;
  room.reason = reason;
  room.last = Date.now();
  return room;
}

/* apply a move; returns { error } or the updated room */
export function applyMove(room, side, fromName, toName, promo) {
  const now = Date.now();
  if (room.status !== 'playing') return { error: 'state' };
  const pos = C.parseFEN(room.fen);
  if (pos.turn !== side) return { error: 'turn' };

  const elapsed = Math.max(0, now - (room.last || now));
  const left = (side === 'w' ? room.wl : room.bl) - elapsed;
  if (left <= 0) {
    finish(room, side === 'w' ? 'b' : 'w', 'timeout');
    return { error: 'timeout' };
  }

  const mv = findMove(pos, fromName, toName, promo);
  if (!mv) return { error: 'illegal' };

  const after = C.makeMove(pos, mv);
  room.times = (room.times || []).concat([Math.round(elapsed)]);
  room.moves = (room.moves || []).concat([uci(mv)]);
  room.fen = fenOf(after);
  room.turn = after.turn;
  if (side === 'w') room.wl = left + room.inc * 1000;
  else room.bl = left + room.inc * 1000;
  room.last = now;

  const end = gameOver(after);
  if (end.over) {
    if (end.reason === 'mate') finish(room, side, 'mate');
    else finish(room, null, 'stalemate');
  }
  return { room: room };
}

/* a clock that ran out while nobody was looking */
export function checkTimeout(room) {
  if (room.status !== 'playing' || !room.last) return false;
  const el = Math.max(0, Date.now() - room.last);
  if (room.turn === 'w' && room.wl - el <= 0) { finish(room, 'b', 'timeout'); return true; }
  if (room.turn === 'b' && room.bl - el <= 0) { finish(room, 'w', 'timeout'); return true; }
  return false;
}

export function addChat(room, side, text) {
  room.chat = (room.chat || []).concat([{ s: side, t: String(text).slice(0, 200), at: Date.now() }]).slice(-MAX_CHAT);
  return room;
}

/* ---------- lobby index (one key, so the lobby page needs no KV list calls) ---------- */
export async function indexRead(env) {
  const list = await getJson(env, INDEX_KEY, []);
  const now = Date.now();
  return (Array.isArray(list) ? list : []).filter(function (r) {
    return r && r.code && (now - (r.at || 0)) < 3 * 60 * 60 * 1000;
  });
}

/* يشيل من الفهرس الغرف اللي خلصت أو اللي مبقى فيهاش نشاط، عشان الأرقام تفضل صادقة */
export async function indexClean(env, keepFn) {
  const list = await indexRead(env);
  const keep = list.filter(keepFn);
  if (keep.length !== list.length) await putJson(env, INDEX_KEY, keep, { ttl: INDEX_TTL });
  return keep;
}

export async function indexUpdate(env, room) {
  const list = await indexRead(env);
  const item = {
    code: room.code,
    name: room.white || '',
    minutes: room.minutes,
    inc: room.inc,
    status: room.status,
    at: room.created || Date.now(),
    last: room.last || Date.now()
  };
  const i = list.findIndex(function (r) { return r.code === room.code; });
  if (i >= 0) list[i] = item; else list.unshift(item);
  await putJson(env, INDEX_KEY, list.slice(0, 120), { ttl: INDEX_TTL });
}

export function newCode() {
  return randCode(6);
}

export function newToken() {
  return randHex(16);
}
