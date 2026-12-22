import { json, fail } from '../../_lib/util.js';
import { guard, audit } from '../../_lib/admin.js';
import { backup } from '../../_lib/migrate.js';

export const onRequest = guard(async function (ctx) {
  if (ctx.request.method !== 'POST') return fail('method', 'POST only', 405);
  const db = ctx.env.DB;
  if (!db) return json({ ok: false, error: 'no_db' }, 500);
  const res = await backup(db, ctx.env);
  if (!res.ok) return json({ ok: false, error: res.error, bytes: res.bytes, sha: res.sha }, 500);
  await audit(ctx.env, ctx.request, 'backup', 'نسخة احتياطية ' + res.key + ' (' + res.bytes + ' بايت)');
  return json({ ok: true, key: res.key, bytes: res.bytes, sha: res.sha, tables: res.tables, parts: res.parts || 1 });
});
