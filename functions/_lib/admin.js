/* admin.js — server-side lock for /vip-admin. The password lives in the project's
   VIP_ADMIN_PASSWORD secret; nothing here contains it. */
import { json, fail, readJson, cookie, setCookie, clearCookie, randHex, sha256hex, eqHex, ipHash } from './util.js';
import { getJson, putJson, delRaw, getNum, bump } from './store.js';

export const ADMIN_COOKIE = 'sc_admin';
const TTL = 12 * 60 * 60;

export function adminCookie(token) {
  return setCookie(ADMIN_COOKIE, token, TTL);
}
export function adminKillCookie() {
  return clearCookie(ADMIN_COOKIE);
}

export async function isAdmin(req, env) {
  /* مسار آلي: نفس كلمة السر في هيدر، للمهام اللي بتتنفذ من سطر أوامر */
  const hdr = String(req.headers.get('x-admin-key') || '');
  const secret = String(env.VIP_ADMIN_PASSWORD || '');
  if (hdr && secret) {
    const a = await sha256hex(hdr);
    const b = await sha256hex(secret);
    if (eqHex(a, b)) return true;
  }
  const t = cookie(req, ADMIN_COOKIE);
  if (!t) return false;
  const s = await getJson(env, 'asess:' + t, null);
  return !!(s && s.exp && s.exp > Date.now());
}

export async function tryLogin(req, env) {
  const ip = await ipHash(req);
  const rl = 'arl:' + ip.slice(0, 24);
  const tries = await getNum(env, rl);
  if (tries >= 12) return { error: 'rate' };
  const b = await readJson(req);
  const pw = String(b.password || '');
  const want = String(env.VIP_ADMIN_PASSWORD || '');
  if (!want) return { error: 'unset' };
  const a = await sha256hex(pw);
  const c = await sha256hex(want);
  if (!pw || !eqHex(a, c)) {
    await bump(env, rl, 1, 3600);
    return { error: 'bad' };
  }
  await delRaw(env, rl);
  const token = randHex(24);
  await putJson(env, 'asess:' + token, { exp: Date.now() + TTL * 1000 }, { ttl: TTL });
  return { token: token };
}

export async function endAdmin(req, env) {
  const t = cookie(req, ADMIN_COOKIE);
  if (t) await delRaw(env, 'asess:' + t);
}

/* سجل العمليات الإدارية: مين عمل إيه وامتى. */
export async function audit(env, req, action, detail) {
  try {
    const ip = await ipHash(req || new Request('https://x/'));
    const list = await getJson(env, 'audit:list', []);
    const arr = Array.isArray(list) ? list : [];
    arr.unshift({
      at: Date.now(),
      who: 'admin',
      ip: ip.slice(0, 8),
      action: String(action || ''),
      detail: String(detail || '').slice(0, 200)
    });
    await putJson(env, 'audit:list', arr.slice(0, 200));
  } catch (e) { /* السجل ما يوقفش العملية */ }
}

export function guard(handler) {
  return async function (ctx) {
    if (!(await isAdmin(ctx.request, ctx.env))) {
      return json({ ok: false, error: 'auth', message: 'الصفحة دي محتاجة كلمة سر الإدارة.' }, 401);
    }
    return handler(ctx);
  };
}
