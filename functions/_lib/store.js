/* store.js — key/value storage for the API.
   Primary backend is the D1 database already bound to this Pages project as `DB`
   (one table `kv`), because D1 is strongly consistent: a move written by one
   player is visible to the other on the next poll. If the binding is ever
   missing, it falls back to a KV namespace bound as `KV`. */

let ready = null;

function d1(env) {
  return (env && env.DB && typeof env.DB.prepare === 'function') ? env.DB : null;
}

/* كل نشرة معاينة بتكتب في مساحة أسماء خاصة بيها، عشان تجارب المعاينة
   ما تظهرش أبدا في أرقام الإنتاج (العدادات، اللوبي، الغرف). */
function ns(env) {
  try {
    const b = env && env.CF_PAGES_BRANCH;
    if (b && String(b) !== 'main') return 'pv:' + String(b).slice(0, 32) + ':';
  } catch (e) {}
  return '';
}

/* هل الطلب جاي من نشرة معاينة؟ أي كتابة على الجداول القديمة (جداول الإنتاج)
   ممنوعة تمامًا من المعاينة، عشان مفيش مسار يلمس بيانات الإنتاج. */
export function isPreview(env) {
  return ns(env) !== '';
}

export function previewNs(env) {
  return ns(env);
}

async function ensure(db) {
  if (!ready) {
    ready = db.prepare('CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER)').run()
      .catch(function (e) { ready = null; throw e; });
  }
  try { await ready; } catch (e) {}
}

function kv(env) {
  return (env && env.KV && typeof env.KV.get === 'function') ? env.KV : null;
}

export async function getRaw(env, key) {
  const db = d1(env);
  if (db) {
    await ensure(db);
    const fullKey = ns(env) + key;
    const row = await db.prepare('SELECT v, exp FROM kv WHERE k = ?1').bind(fullKey).first();
    if (!row) return null;
    if (row.exp !== null && row.exp !== undefined && Number(row.exp) <= Date.now()) {
      /* Conditional cleanup avoids deleting a value refreshed by a concurrent request. */
      await db.prepare('DELETE FROM kv WHERE k = ?1 AND exp = ?2 AND v = ?3')
        .bind(fullKey, row.exp, row.v).run();
      return null;
    }
    return row.v;
  }
  const k = kv(env);
  if (k) return await k.get(ns(env) + key);
  return null;
}

export async function setRaw(env, key, val, ttlSeconds) {
  const exp = ttlSeconds ? Date.now() + Math.max(60, ttlSeconds) * 1000 : null;
  const db = d1(env);
  if (db) {
    await ensure(db);
    await db.prepare('INSERT INTO kv (k, v, exp) VALUES (?1, ?2, ?3) ON CONFLICT(k) DO UPDATE SET v = ?2, exp = ?3')
      .bind(ns(env) + key, String(val), exp).run();
    return;
  }
  const k = kv(env);
  if (k) {
    const o = {};
    if (ttlSeconds) o.expirationTtl = Math.max(60, ttlSeconds);
    await k.put(ns(env) + key, String(val), o);
  }
}

export async function delRaw(env, key) {
  const db = d1(env);
  if (db) {
    await ensure(db);
    await db.prepare('DELETE FROM kv WHERE k = ?1').bind(ns(env) + key).run();
    return;
  }
  const k = kv(env);
  if (k) { try { await k.delete(ns(env) + key); } catch (e) {} }
}

export async function getJson(env, key, def) {
  try {
    const v = await getRaw(env, key);
    if (v === null || v === undefined) return def;
    const parsed = JSON.parse(v);
    return (parsed === null || parsed === undefined) ? def : parsed;
  } catch (e) { return def; }
}

export async function putJson(env, key, val, opts) {
  await setRaw(env, key, JSON.stringify(val), opts && opts.ttl ? opts.ttl : 0);
}

export async function getNum(env, key) {
  const v = await getRaw(env, key);
  const n = Number(v);
  return isFinite(n) ? n : 0;
}

export async function bump(env, key, by, ttlSeconds) {
  const step = by || 1;
  const exp = ttlSeconds ? Date.now() + Math.max(60, ttlSeconds) * 1000 : null;
  const db = d1(env);
  if (db) {
    await ensure(db);
    const fullKey = ns(env) + key;
    try {
      /* D1 does not expire rows automatically: remove an expired counter before incrementing it. */
      await db.prepare('DELETE FROM kv WHERE k = ?1 AND exp IS NOT NULL AND exp <= ?2')
        .bind(fullKey, Date.now()).run();
      const row = await db.prepare(
        'INSERT INTO kv (k, v, exp) VALUES (?1, ?2, ?3) ' +
        'ON CONFLICT(k) DO UPDATE SET ' +
        'v = CAST(CAST(kv.v AS INTEGER) + ?2 AS TEXT), ' +
        'exp = CASE WHEN excluded.exp IS NOT NULL THEN excluded.exp ELSE kv.exp END ' +
        'RETURNING v'
      ).bind(fullKey, String(step), exp).first();
      if (row && row.v !== undefined && row.v !== null) return Number(row.v) || 0;
    } catch (e) { /* fall through to read+write */ }
  }
  const n = await getNum(env, key);
  const v = n + step;
  await setRaw(env, key, String(v), ttlSeconds);
  return v;
}

export async function del(env, key) {
  await delRaw(env, key);
}

/* push into a capped array kept under one key (newest first) */
export async function pushCapped(env, key, item, cap, ttlSeconds) {
  const list = await getJson(env, key, []);
  const arr = Array.isArray(list) ? list : [];
  arr.unshift(item);
  const out = arr.slice(0, cap || 200);
  await putJson(env, key, out, ttlSeconds ? { ttl: ttlSeconds } : null);
  return out;
}

/* read several keys in one round trip (used by the leaderboard) */
export async function getJsonMany(env, keys) {
  const out = {};
  if (!keys || !keys.length) return out;
  const db = d1(env);
  if (db) {
    await ensure(db);
    const ph = keys.map(function (_, i) { return '?' + (i + 1); }).join(',');
    try {
      const pre = ns(env);
      const args = keys.map(function (k) { return pre + k; });
      args.push(Date.now());
      const res = await db.prepare(
        'SELECT k, v FROM kv WHERE k IN (' + ph + ') AND (exp IS NULL OR exp > ?' + (keys.length + 1) + ')'
      ).bind.apply(null, args).all();
      (res.results || []).forEach(function (r) { out[r.k.slice(pre.length)] = r.v; });
      return out;
    } catch (e) { /* fall back to one read at a time */ }
  }
  for (let i = 0; i < keys.length; i++) {
    const v = await getRaw(env, keys[i]);
    if (v !== null) out[keys[i]] = v;
  }
  return out;
}
