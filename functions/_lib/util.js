/* util.js — helpers shared by every /api endpoint (JSON, cookies, hashing, dates). */

const enc = new TextEncoder();

export function json(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: Object.assign({
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store'
    }, headers || {})
  });
}

export function fail(error, message, status) {
  return json({ ok: false, error: error, message: message || 'حصلت مشكلة عندنا. جرّب تاني بعد شوية.' }, status || 400);
}

export async function readJson(req) {
  try {
    const t = await req.text();
    if (!t) return {};
    const v = JSON.parse(t);
    return (v && typeof v === 'object') ? v : {};
  } catch (e) { return {}; }
}

export function hexOf(buf) {
  const b = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < b.length; i++) s += b[i].toString(16).padStart(2, '0');
  return s;
}

export function randHex(bytes) {
  const b = new Uint8Array(bytes || 16);
  crypto.getRandomValues(b);
  return hexOf(b);
}

export function randCode(len) {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  const b = new Uint8Array(len);
  crypto.getRandomValues(b);
  for (let i = 0; i < len; i++) s += A[b[i] % A.length];
  return s;
}

export async function sha256hex(str) {
  const d = await crypto.subtle.digest('SHA-256', enc.encode(String(str)));
  return hexOf(d);
}

export async function pbkdf2(password, saltHex, iterations) {
  const salt = new Uint8Array(String(saltHex).match(/.{2}/g).map(function (h) { return parseInt(h, 16); }));
  const key = await crypto.subtle.importKey('raw', enc.encode(String(password)), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({
    name: 'PBKDF2', salt: salt, iterations: iterations || 10000, hash: 'SHA-256'
  }, key, 256);
  return hexOf(bits);
}

export function eqHex(a, b) {
  a = String(a || '');
  b = String(b || '');
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export function cookie(req, name) {
  const h = req.headers.get('cookie') || '';
  const parts = h.split(';');
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i].trim();
    if (p.slice(0, name.length + 1) === name + '=') return decodeURIComponent(p.slice(name.length + 1));
  }
  return '';
}

export function setCookie(name, value, maxAge) {
  return name + '=' + encodeURIComponent(value) + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=' + maxAge;
}

export function clearCookie(name) {
  return name + '=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0';
}

export function cairoDay(ts) {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit'
    }).format(new Date(ts || Date.now()));
  } catch (e) {
    return new Date((ts || Date.now()) + 7200000).toISOString().slice(0, 10);
  }
}

export function dayShift(dayStr, deltaDays) {
  const t = Date.parse(dayStr + 'T00:00:00Z') + deltaDays * 86400000;
  return new Date(t).toISOString().slice(0, 10);
}

export function int(v, lo, hi, def) {
  const n = parseInt(v, 10);
  if (!isFinite(n)) return def;
  return Math.min(hi, Math.max(lo, n));
}

export function clean(s, max) {
  return String(s == null ? '' : s)
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max || 200);
}

export function ipHash(req) {
  return sha256hex((req.headers.get('cf-connecting-ip') || '') + '|shatranj');
}

export function eloDelta(playerRating, oppRating, score, k) {
  const exp = 1 / (1 + Math.pow(10, (oppRating - playerRating) / 400));
  return Math.round((k || 24) * (score - exp));
}
