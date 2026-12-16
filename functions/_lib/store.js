/* store.js — thin JSON layer over the KV namespace bound as env.KV. */

export async function getJson(env, key, def) {
  try {
    const v = await env.KV.get(key, 'json');
    return (v === null || v === undefined) ? def : v;
  } catch (e) { return def; }
}

export async function putJson(env, key, val, opts) {
  const o = {};
  if (opts && opts.ttl) o.expirationTtl = Math.max(60, opts.ttl);
  await env.KV.put(key, JSON.stringify(val), o);
}

export async function getNum(env, key) {
  const v = await env.KV.get(key);
  const n = Number(v);
  return isFinite(n) ? n : 0;
}

export async function bump(env, key, by, ttl) {
  const n = await getNum(env, key);
  const v = n + (by || 1);
  const o = {};
  if (ttl) o.expirationTtl = Math.max(60, ttl);
  await env.KV.put(key, String(v), o);
  return v;
}

export async function del(env, key) {
  try { await env.KV.delete(key); } catch (e) {}
}

/* push into a capped array kept under one key (newest first) */
export async function pushCapped(env, key, item, cap, ttl) {
  const list = await getJson(env, key, []);
  const arr = Array.isArray(list) ? list : [];
  arr.unshift(item);
  await putJson(env, key, arr.slice(0, cap || 200), ttl ? { ttl: ttl } : null);
  return arr.slice(0, cap || 200);
}
