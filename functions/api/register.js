import { json, fail, readJson, clean, int, randHex } from '../_lib/util.js';
import { rateLimit, rateLimitResponse } from '../_lib/rateLimit.js';
import { hashPassword, recoveryCode, startSession, sessionCookie, pub } from '../_lib/auth.js';
import { getJson, putJson, bump } from '../_lib/store.js';
import { sha256hex } from '../_lib/util.js';

export const onRequest = async function (ctx) {
  const { request, env } = ctx;
  if (request.method !== 'POST') return fail('method', 'POST only', 405);
  const throttle = await rateLimit(ctx, 'register', 10, 3600);
  if (!throttle.allowed) return rateLimitResponse(throttle);
  const b = await readJson(request);
  const username = clean(b.username, 20);
  const password = String(b.password || '');
  if (!/^[\p{L}\p{N}_-]{3,20}$/u.test(username)) return fail('username', 'اسم المستخدم لازم من 3 لـ20 حرف: حروف وأرقام وشرطة.');
  if (password.length < 8) return fail('password', 'كلمة السر لازم 8 حروف على الأقل.');
  if (password.length > 128) return fail('password', 'كلمة السر طويلة أوي.');

  const key = username.toLowerCase();
  const existing = await getJson(env, 'u:' + key, null);
  if (existing) return fail('taken', 'الاسم ده محجوز. جرّب اسم تاني.');

  const country = /^[A-Za-z]{2}$/.test(String(b.country || '')) ? String(b.country).toUpperCase() : '';
  const email = clean(b.email, 100);
  const avatar = int(b.avatar, 0, 11, 0);
  const h = await hashPassword(password);
  const now = Math.floor(Date.now() / 1000);
  const u = {
    username: username,
    salt: h.salt,
    hash: h.hash,
    iter: h.iter,
    rating: 1200,
    games: 0, wins: 0, draws: 0, losses: 0, puzzles: 0, analyses: 0,
    country: country,
    email: email,
    avatar: avatar,
    created_at: now,
    updated_at: now,
    pv: 0
  };
  const rc = await recoveryCode(u);
  u.recovery = rc.hash;
  await putJson(env, 'u:' + key, u);
  await bump(env, 'c:accounts:total');
  if (country) {
    const set = await getJson(env, 'c:countries', []);
    const arr = Array.isArray(set) ? set : [];
    if (arr.indexOf(country) < 0) { arr.push(country); await putJson(env, 'c:countries', arr.slice(0, 200)); }
  }
  const token = await startSession(env, key, u.pv);
  return json({ ok: true, user: pub(u), recovery_code: rc.code }, 200, { 'set-cookie': sessionCookie(token) });
};
