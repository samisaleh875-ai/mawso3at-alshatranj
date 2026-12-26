/* auth.js — sessions, password hashing and the public user shape. */
import { cookie, setCookie, clearCookie, randHex, sha256hex, pbkdf2, eqHex } from './util.js';
import { getJson, putJson, delRaw } from './store.js';
import { vipState } from './vip.js';

export const SESS_COOKIE = 'sc_sess';
const SESS_TTL = 60 * 60 * 24 * 30;
export const ITER = 10000;

export function userKey(username) {
  return 'u:' + String(username || '').toLowerCase();
}

export async function hashPassword(password, saltHex) {
  const salt = saltHex || randHex(16);
  const hash = await pbkdf2(password, salt, ITER);
  return { salt: salt, hash: hash, iter: ITER };
}

export async function session(req, env) {
  const t = cookie(req, SESS_COOKIE);
  if (!t) return null;
  const s = await getJson(env, 'sess:' + t, null);
  if (!s || !s.u) return null;
  if (s.exp && s.exp < Date.now()) return null;
  const u = await getJson(env, 'u:' + s.u, null);
  if (!u) return null;
  if ((u.pv || 0) !== (s.pv || 0)) return null;
  return { key: s.u, user: u, token: t };
}

export async function startSession(env, key, pv) {
  const token = randHex(24);
  await putJson(env, 'sess:' + token, {
    u: key, pv: pv || 0, exp: Date.now() + SESS_TTL * 1000
  }, { ttl: SESS_TTL });
  return token;
}

export function sessionCookie(token) {
  return setCookie(SESS_COOKIE, token, SESS_TTL);
}

export function killCookie() {
  return clearCookie(SESS_COOKIE);
}

export async function endSession(req, env) {
  const t = cookie(req, SESS_COOKIE);
  if (t) { try { await delRaw(env, 'sess:' + t); } catch (e) {} }
}

export function pub(u) {
  const until = u && u.vipUntil ? u.vipUntil : null;
  const vip = !!(until && Date.parse(until) > Date.now());
  return {
    username: u.username,
    rating: u.rating,
    avatar: u.avatar || 0,
    country: u.country || '',
    created_at: u.created_at,
    games: u.games || 0,
    wins: u.wins || 0,
    draws: u.draws || 0,
    losses: u.losses || 0,
    puzzles: u.puzzles || 0,
    analyses: u.analyses || 0,
    email: u.email || '',
    vip: vip,
    vipUntil: vip ? until : null
  };
}

/* الشكل الخاص بصاحب الحساب: VIP من الحساب أو من vip:<phone>، والرقم المربوط. */
export async function pubSelf(env, u) {
  const p = pub(u);
  const st = await vipState(env, u);
  p.vip = st.vip;
  p.vipUntil = st.vipUntil;
  p.phone = st.phone;
  return p;
}

export function pubPublic(u) {
  const p = pub(u);
  delete p.email;
  delete p.phone;
  delete p.vip;
  delete p.vipUntil;
  return p;
}

export function checkPassword(u, password) {
  return pbkdf2(password, u.salt, u.iter || ITER).then(function (h) { return eqHex(h, u.hash); });
}

export async function recoveryCode(u) {
  const code = randHex(5).toUpperCase();
  const h = await sha256hex(code + '|' + u.salt);
  return { code: code, hash: h };
}
