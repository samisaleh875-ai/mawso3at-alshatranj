/* migrate.js — نسخة احتياطية كاملة + ترحيل بيانات الباك-إند القديم من جداول D1
   القديمة إلى التخزين الجديد. الجداول القديمة بتتقرأ بس، مش بتتعدل. */
import { putJson, getJson, delRaw } from './store.js';
import { sha256hex } from './util.js';

const SKIP = ['_cf_KV', 'sqlite_sequence'];
const CAP = 5000;

export async function dumpAll(db) {
  const out = {};
  const names = [];
  const res = await db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all();
  const rows = (res && res.results) || [];
  for (let i = 0; i < rows.length; i++) {
    const name = rows[i].name;
    if (!/^[A-Za-z0-9_]+$/.test(name) || SKIP.indexOf(name) >= 0) continue;
    try {
      const r = await db.prepare('SELECT * FROM "' + name + '" LIMIT ' + CAP).all();
      out[name] = (r && r.results) || [];
      names.push({ name: name, rows: out[name].length });
    } catch (e) {
      out[name] = [];
      names.push({ name: name, rows: -1 });
    }
  }
  return { data: out, tables: names };
}

export async function backup(db, env) {
  const d = await dumpAll(db);
  const json = JSON.stringify(d.data);
  const sha = await sha256hex(json);
  const key = 'backup:' + new Date().toISOString().replace(/[:.]/g, '-');
  const bytes = new TextEncoder().encode(json).length;
  /* D1/KV row values have practical per-value limits. Store the serialized dump
     in small independently verifiable chunks, then keep a compact manifest. */
  const CHUNK_CHARS = 150000;
  const chunks = Math.ceil(json.length / CHUNK_CHARS);
  const written = [];
  const at = Date.now();
  try {
    for (let i = 0; i < chunks; i++) {
      const partKey = key + ':part:' + String(i).padStart(4, '0');
      await putJson(env, partKey, json.slice(i * CHUNK_CHARS, (i + 1) * CHUNK_CHARS));
      written.push(partKey);
    }
    await putJson(env, key, { at: at, sha: sha, bytes: bytes, format: 'chunked-json-v1', chunks: chunks, tables: d.tables });
    const idx = await getJson(env, 'backup:list', []);
    const arr = Array.isArray(idx) ? idx : [];
    arr.unshift({ key: key, at: at, sha: sha, bytes: bytes, chunks: chunks, format: 'chunked-json-v1' });
    await putJson(env, 'backup:list', arr.slice(0, 20));
    const removed = arr.slice(20);
    for (let i = 0; i < removed.length; i++) {
      const old = removed[i], oldChunks = Number(old.chunks) || 0;
      for (let j = 0; j < oldChunks; j++) await delRaw(env, old.key + ':part:' + String(j).padStart(4, '0'));
      await delRaw(env, old.key);
    }
    return { ok: true, key: key, bytes: bytes, sha: sha, chunks: chunks, tables: d.tables };
  } catch (e) {
    for (let i = 0; i < written.length; i++) { try { await delRaw(env, written[i]); } catch (ignored) {} }
    try { await delRaw(env, key); } catch (ignored) {}
    return { ok: false, error: 'storage', bytes: bytes, sha: sha, message: String(e && e.message || e) };
  }
}

export async function readBackup(env, key) {
  const meta = await getJson(env, key, null);
  if (!meta) return null;
  if (meta.format !== 'chunked-json-v1') return { meta: meta, data: meta.data || null };
  const parts = [];
  for (let i = 0; i < Number(meta.chunks || 0); i++) {
    const part = await getJson(env, key + ':part:' + String(i).padStart(4, '0'), null);
    if (typeof part !== 'string') throw new Error('missing_backup_part_' + i);
    parts.push(part);
  }
  const json = parts.join('');
  if (await sha256hex(json) !== meta.sha) throw new Error('backup_checksum_mismatch');
  return { meta: meta, data: JSON.parse(json) };
}

function num(v, def) { const n = Number(v); return isFinite(n) ? n : (def || 0); }
function secs(v) { const n = Number(v); if (!isFinite(n) || n <= 0) return Math.floor(Date.now() / 1000); return n > 1e12 ? Math.floor(n / 1000) : n; }

export async function migrate(db, env) {
  const report = { users: 0, codes: 0, vip: 0, feedback: 0, games: 0, counts: 0, skipped: 0 };

  const users = (await db.prepare('SELECT * FROM users LIMIT 1000').all()).results || [];
  for (let i = 0; i < users.length; i++) {
    const r = users[i];
    const name = String(r.username || '').trim();
    if (!name) { report.skipped++; continue; }
    const key = name.toLowerCase();
    const exists = await getJson(env, 'u:' + key, null);
    if (exists) { report.skipped++; continue; }
    const u = {
      username: name,
      salt: String(r.pass_salt || ''),
      hash: String(r.pass_hash || ''),
      iter: num(r.pass_iter, 10000),
      recovery: '',
      recovery_old: String(r.rec_hash || ''),
      recovery_old_salt: String(r.rec_salt || ''),
      rating: num(r.rating, 1200),
      games: num(r.games_played), wins: num(r.wins), losses: num(r.losses), draws: num(r.draws),
      puzzles: num(r.puzzles_solved), analyses: num(r.analyses),
      country: String(r.country || '').toUpperCase().slice(0, 2),
      email: String(r.email || ''),
      avatar: num(r.avatar, 0),
      created_at: secs(r.created_at),
      updated_at: Math.floor(Date.now() / 1000),
      migrated_from: 'old',
      pv: 0
    };
    await putJson(env, 'u:' + key, u);
    await putJson(env, 'pzstats:' + key, {
      rating: num(r.puzzle_rating, 1200), total: 0, correct: 0,
      streak: num(r.pz_streak), best: num(r.pz_best), last: String(r.pz_last_day || ''), days: {}
    });
    report.users++;
  }

  let codes = [];
  try { codes = (await db.prepare('SELECT * FROM codes LIMIT 1000').all()).results || []; } catch (e) { codes = []; }
  const list = await getJson(env, 'vipcode:list', []);
  const arr = Array.isArray(list) ? list : [];
  for (let i = 0; i < codes.length; i++) {
    const c = codes[i];
    const code = String(c.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!code) { report.skipped++; continue; }
    const exists = await getJson(env, 'vipcode:' + code, null);
    if (exists) { report.skipped++; continue; }
    const used = !!c.used_at;
    const revoked = !!c.revoked;
    const plan = c.plan === 'year' ? 'year' : 'month';
    await putJson(env, 'vipcode:' + code, {
      plan: plan, at: secs(c.created_at), for: String(c.used_by || ''), used: used, revoked: revoked,
      migrated_from: 'old'
    });
    if (!used && !revoked) arr.unshift({ code: code, plan: plan, at: secs(c.created_at), for: '' });
    report.codes++;
  }
  await putJson(env, 'vipcode:list', arr.slice(0, 300));

  let vips = [];
  try { vips = (await db.prepare('SELECT * FROM vip LIMIT 1000').all()).results || []; } catch (e) { vips = []; }
  for (let i = 0; i < vips.length; i++) {
    const v = vips[i];
    const phone = String(v.phone || '').replace(/[^\d]/g, '');
    if (!/^01[0125]\d{8}$/.test(phone)) { report.skipped++; continue; }
    const exists = await getJson(env, 'vip:' + phone, null);
    if (exists) { report.skipped++; continue; }
    let until = v.until;
    if (typeof until === 'number') until = new Date(until > 1e12 ? until : until * 1000).toISOString();
    await putJson(env, 'vip:' + phone, {
      until: String(until), plan: v.plan === 'year' ? 'year' : 'month', migrated_from: 'old', at: Date.now()
    });
    report.vip++;
  }

  let fbs = [];
  try { fbs = (await db.prepare('SELECT * FROM feedback LIMIT 1000').all()).results || []; } catch (e) { fbs = []; }
  if (fbs.length) {
    const cur = await getJson(env, 'fb:list', []);
    const out = Array.isArray(cur) ? cur : [];
    for (let i = 0; i < fbs.length; i++) {
      const f = fbs[i];
      const id = String(f.id || ('M' + i));
      if (out.some(function (x) { return x.id === id; })) { report.skipped++; continue; }
      out.push({
        id: id, kind: String(f.kind || 'other'), msg: String(f.msg || ''),
        name: String(f.name || ''), contact: String(f.contact || ''), page: String(f.page || ''),
        at: secs(f.ts) * 1000, migrated_from: 'old'
      });
      report.feedback++;
    }
    out.sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
    await putJson(env, 'fb:list', out.slice(0, 300));
  }

  let games = [];
  try { games = (await db.prepare('SELECT * FROM games LIMIT 1000').all()).results || []; } catch (e) { games = []; }
  if (games.length) {
    const byUser = {};
    for (let i = 0; i < games.length; i++) {
      const g = games[i];
      const uid = String(g.user_id || '');
      if (!uid) { report.skipped++; continue; }
      const u = await db.prepare('SELECT username_lc FROM users WHERE id = ?1').bind(uid).first();
      const key = u && u.username_lc ? String(u.username_lc).toLowerCase() : '';
      if (!key) { report.skipped++; continue; }
      (byUser[key] = byUser[key] || []).push({
        outcome: String(g.outcome || 'draw'),
        opp_label: String(g.opp_label || ''),
        plies: num(g.plies),
        time_control: String(g.time_control || ''),
        rating_before: num(g.rating_before, 1200),
        rating_after: num(g.rating_after, 1200),
        created_at: secs(g.created_at),
        migrated_from: 'old'
      });
    }
    const keys = Object.keys(byUser);
    for (let i = 0; i < keys.length; i++) {
      const cur = await getJson(env, 'glist:' + keys[i], []);
      const out = (Array.isArray(cur) ? cur : []).concat(byUser[keys[i]]);
      await putJson(env, 'glist:' + keys[i], out.slice(0, 40));
      report.games += byUser[keys[i]].length;
    }
  }

  try {
    const counts = (await db.prepare('SELECT type, SUM(n) AS total FROM counts GROUP BY type').all()).results || [];
    for (let i = 0; i < counts.length; i++) {
      const t = String(counts[i].type || '').toLowerCase();
      if (['view', 'daily', 'download', 'play', 'share'].indexOf(t) < 0) continue;
      const key = 'c:' + t + ':total';
      const have = num(await getJson(env, key, 0));
      const add = num(counts[i].total);
      if (add > have) { await putJson(env, key, add); report.counts++; }
    }
  } catch (e) {}

  return report;
}
