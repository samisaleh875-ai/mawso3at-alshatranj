/* vip.js — مصدر واحد لحالة الاشتراك: الحساب (vipUntil) أو رقم الموبايل المربوط (vip:<phone>).
   الحاجز و/api/me و/api/vip لازم يتفقوا على نفس النتيجة. */
import { getJson, putJson, previewNs } from './store.js';

export const EG_PHONE = /^01[0125]\d{8}$/;
export const USERNAME_RE = /^[\p{L}\p{N}_-]{3,20}$/u;

export function normPhone(v) {
  return String(v || '').replace(/[^\d]/g, '');
}

export function validPhone(v) {
  const p = normPhone(v);
  return EG_PHONE.test(p) ? p : '';
}

export function normUsername(v) {
  const s = String(v || '').trim();
  if (!USERNAME_RE.test(s)) return '';
  return s.toLowerCase();
}

export function normTx(v) {
  return String(v || '').replace(/[^0-9A-Za-z]/g, '').toUpperCase();
}

export function parseUntil(v) {
  if (v == null || v === '') return 0;
  if (typeof v === 'number' && isFinite(v)) return v > 1e12 ? v : v * 1000;
  const t = Date.parse(v);
  return isFinite(t) ? t : 0;
}

function laterUntil(a, b) {
  return parseUntil(a) >= parseUntil(b) ? a : b;
}

function untilIso(v) {
  const ms = parseUntil(v);
  if (!ms) return null;
  if (typeof v === 'string' && /[-:T]/.test(v)) return v;
  return new Date(ms).toISOString();
}

/* حالة VIP للمستخدم: الحساب أو vip:<phone> — الأبعد انتهاءً هو المعتمد. */
export async function vipState(env, user) {
  const phone = validPhone(user && user.phone) || null;
  let until = user && user.vipUntil ? user.vipUntil : null;
  if (phone) {
    const rec = await getJson(env, 'vip:' + phone, null);
    if (rec && rec.until) until = until ? laterUntil(until, rec.until) : rec.until;
  }
  const vip = parseUntil(until) > Date.now();
  return {
    vip: vip,
    vipUntil: vip ? untilIso(until) : null,
    phone: phone
  };
}

export async function isVip(env, user) {
  const st = await vipState(env, user);
  return !!st.vip;
}

export async function findUserByPhone(env, phone) {
  const ph = validPhone(phone);
  if (!ph) return null;
  const mapped = await getJson(env, 'uphone:' + ph, null);
  if (mapped) {
    const key = String(mapped).toLowerCase();
    const u = await getJson(env, 'u:' + key, null);
    if (u) return { key: key, user: u };
  }
  const db = env && env.DB;
  if (!db || typeof db.prepare !== 'function') return null;
  try {
    const pre = previewNs(env);
    const res = await db.prepare("SELECT k, v FROM kv WHERE k LIKE ?1 LIMIT 500").bind(pre + 'u:%').all();
    const rows = (res && res.results) || [];
    for (let i = 0; i < rows.length; i++) {
      let u = null;
      try { u = JSON.parse(rows[i].v); } catch (e) { u = null; }
      if (!u || validPhone(u.phone) !== ph) continue;
      const rawKey = String(rows[i].k || '');
      const key = rawKey.slice(pre.length + 2).toLowerCase();
      if (!key) continue;
      return { key: key, user: u };
    }
  } catch (e) { /* التفعيل على الرقم يفضل شغال حتى لو المسح فشل */ }
  return null;
}

export async function findUserForVip(env, username, phone) {
  const uname = normUsername(username) || String(username || '').toLowerCase();
  if (uname) {
    const u = await getJson(env, 'u:' + uname, null);
    if (u) return { key: uname, user: u };
  }
  return findUserByPhone(env, phone);
}

export async function grantUserVip(env, username, phone, until) {
  const found = await findUserForVip(env, username, phone);
  if (!found) return null;
  const u = found.user;
  const next = untilIso(until);
  if (next && parseUntil(next) >= parseUntil(u.vipUntil)) u.vipUntil = next;
  const ph = validPhone(phone);
  if (ph && !validPhone(u.phone)) {
    u.phone = ph;
    await putJson(env, 'uphone:' + ph, found.key);
  }
  await putJson(env, 'u:' + found.key, u);
  return { key: found.key, user: u };
}

export async function linkPhoneIfEmpty(env, key, user, phone) {
  const ph = validPhone(phone);
  if (!key || !user || !ph) return user;
  if (validPhone(user.phone)) return user;
  user.phone = ph;
  await putJson(env, 'u:' + key, user);
  await putJson(env, 'uphone:' + ph, key);
  return user;
}

function slimRequest(r) {
  if (!r) return null;
  return {
    id: r.id,
    status: r.status || 'pending',
    plan: r.plan === 'year' ? 'year' : 'month',
    at: r.at || null
  };
}

export async function pendingVipRequest(env, user) {
  const list = await getJson(env, 'vipreq:list', []);
  const arr = Array.isArray(list) ? list : [];
  const uname = String((user && user.username) || '').toLowerCase();
  const phone = validPhone(user && user.phone);
  for (let i = 0; i < arr.length; i++) {
    const r = arr[i];
    if (!r || (r.status && r.status !== 'pending')) continue;
    if (uname && String(r.username || '').toLowerCase() === uname) return slimRequest(r);
    if (phone && r.phone === phone) return slimRequest(r);
  }
  return null;
}

export async function findTxConflict(env, ref) {
  const tx = normTx(ref);
  if (!tx) return null;
  const indexed = await getJson(env, 'vipreq:ref:' + tx, null);
  if (indexed && (indexed.status === 'pending' || indexed.status === 'active')) return indexed;
  const list = await getJson(env, 'vipreq:list', []);
  const arr = Array.isArray(list) ? list : [];
  for (let i = 0; i < arr.length; i++) {
    const r = arr[i];
    if (!r) continue;
    if (normTx(r.ref) !== tx) continue;
    const st = r.status || 'pending';
    if (st === 'pending' || st === 'active') return r;
  }
  return null;
}

export async function rememberTx(env, ref, item) {
  const tx = normTx(ref);
  if (!tx || !item) return;
  await putJson(env, 'vipreq:ref:' + tx, {
    id: item.id,
    status: item.status || 'pending',
    at: item.at || Date.now()
  });
}
