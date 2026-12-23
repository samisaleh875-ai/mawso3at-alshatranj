/* /api/admin/migration-status — read-only migration diagnostics.
   Reports legacy D1 source counts beside target KV key counts. It never
   changes migration flags, source tables, or destination records. */
import { json } from '../../_lib/util.js';
import { guard } from '../../_lib/admin.js';
import { getJson } from '../../_lib/store.js';

async function tableCount(db, table) {
  try {
    const row = await db.prepare('SELECT COUNT(*) AS n FROM "' + table + '"').first();
    return row ? Number(row.n) || 0 : null;
  } catch (e) { return null; }
}

async function keyCount(db, prefix) {
  try {
    const row = await db.prepare('SELECT COUNT(*) AS n FROM kv WHERE k LIKE ?1')
      .bind(prefix.replace(/[\\%_]/g, '\\$&') + '%').first();
    return row ? Number(row.n) || 0 : null;
  } catch (e) { return null; }
}

export const onRequest = guard(async function (ctx) {
  if (ctx.request.method !== 'GET') {
    return json({ ok: false, error: 'method', message: 'GET only' }, 405);
  }
  const db = ctx.env.DB;
  if (!db || typeof db.prepare !== 'function') {
    return json({ ok: false, error: 'no_db' }, 500);
  }
  const branch = String(ctx.env.CF_PAGES_BRANCH || '');
  const ns = branch && branch !== 'main' ? 'pv:' + branch.slice(0, 32) + ':' : '';
  const names = ['users', 'codes', 'vip', 'feedback', 'games', 'counts'];
  const source = {};
  for (let i = 0; i < names.length; i++) {
    source[names[i]] = await tableCount(db, names[i]);
  }
  const targets = {};
  const prefixes = ['u:', 'vipcode:', 'vip:', 'glist:'];
  const labels = ['users', 'codes', 'vip', 'game_lists'];
  for (let i = 0; i < prefixes.length; i++) {
    targets[labels[i]] = await keyCount(db, ns + prefixes[i]);
  }
  targets.feedback_list_present = (await getJson(ctx.env, 'fb:list', null)) !== null;
  targets.storage_rows = await tableCount(db, 'kv');
  const migration = {
    done: await getJson(ctx.env, 'sys:migrated', null),
    lock: await getJson(ctx.env, 'sys:migrating', null)
  };
  return json({
    ok: true,
    read_only: true,
    branch: branch || 'production',
    source_tables: source,
    target_storage: targets,
    migration: migration
  });
});
