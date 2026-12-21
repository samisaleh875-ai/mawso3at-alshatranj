/* /api/admin/db — read-only look at the D1 database: tables and row counts.
   Used to decide what can be migrated; it never writes. */
import { json } from '../../_lib/util.js';
import { guard } from '../../_lib/admin.js';

export const onRequest = guard(async function (ctx) {
  const db = ctx.env.DB;
  if (!db || typeof db.prepare !== 'function') {
    return json({ ok: false, error: 'no_db', message: 'مفيش ربط قاعدة بيانات.' }, 500);
  }
  const tables = [];
  try {
    const res = await db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all();
    const rows = (res && res.results) || [];
    for (let i = 0; i < rows.length; i++) {
      const name = rows[i].name;
      if (!/^[A-Za-z0-9_]+$/.test(name)) continue;
      let count = null;
      let cols = [];
      try {
        const c = await db.prepare('SELECT COUNT(*) AS n FROM "' + name + '"').first();
        count = c ? Number(c.n) : null;
      } catch (e) { count = null; }
      try {
        const info = await db.prepare('PRAGMA table_info("' + name + '")').all();
        cols = ((info && info.results) || []).map(function (r) { return r.name; });
      } catch (e) { cols = []; }
      tables.push({ name: name, rows: count, columns: cols });
    }
  } catch (e) {
    return json({ ok: false, error: 'query', message: 'مش قادر أقرأ قاعدة البيانات: ' + String(e && e.message || e) }, 500);
  }
  let userSample = [];
  try {
    const u = await db.prepare('SELECT username, pass_iter, length(pass_hash) AS hash_len, rating, created_at FROM users LIMIT 5').all();
    userSample = (u && u.results) || [];
  } catch (e) { userSample = []; }
  return json({ ok: true, tables: tables, userSample: userSample });
});
