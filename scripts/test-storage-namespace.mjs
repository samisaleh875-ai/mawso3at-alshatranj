import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../functions/_lib/store.js', import.meta.url), 'utf8');
const loadStore = () => import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));

function makeD1() {
  const rows = new Map();
  return {
    rows,
    prepare(sql) {
      let args = [];
      const statement = {
        bind(...values) { args = values; return statement; },
        async run() {
          if (sql.startsWith('CREATE TABLE')) return { success: true };
          if (sql.startsWith('INSERT INTO kv')) {
            const [key, value, exp] = args;
            const old = rows.get(key);
            if (sql.includes('ON CONFLICT(k) DO UPDATE SET v = CAST')) {
              const current = Number(old && old.v || 0);
              rows.set(key, {
                v: String(current + Number(value)),
                exp: exp !== null && exp !== undefined ? exp : (old ? old.exp : null)
              });
            } else {
              rows.set(key, { v: String(value), exp });
            }
            return { success: true };
          }
          if (sql.startsWith('DELETE FROM kv')) {
            const [key, cutoffOrExp, value] = args;
            const old = rows.get(key);
            if (args.length === 1) rows.delete(key);
            else if (sql.includes('exp IS NOT NULL AND exp <= ?2')) {
              if (old && old.exp !== null && old.exp !== undefined && old.exp <= cutoffOrExp) rows.delete(key);
            } else if (old && old.exp === cutoffOrExp && old.v === value) {
              rows.delete(key);
            }
            return { success: true };
          }
          throw new Error('Unexpected run SQL: ' + sql);
        },
        async first() {
          if (sql.startsWith('SELECT v, exp FROM kv')) {
            const row = rows.get(args[0]);
            return row ? { v: row.v, exp: row.exp } : null;
          }
          if (sql.includes('RETURNING v')) {
            const [key, value, exp] = args;
            const old = rows.get(key);
            const current = Number(old && old.v || 0);
            const next = String(current + Number(value));
            rows.set(key, {
              v: next,
              exp: exp !== null && exp !== undefined ? exp : (old ? old.exp : null)
            });
            return { v: next };
          }
          throw new Error('Unexpected first SQL: ' + sql);
        },
        async all() {
          if (sql.startsWith('SELECT k, v FROM kv')) {
            const selected = new Set(args.slice(0, -1));
            const now = args[args.length - 1];
            return { results: [...rows.entries()]
              .filter(([key, value]) => selected.has(key) && (value.exp === null || value.exp === undefined || value.exp > now))
              .map(([k, value]) => ({ k, v: value.v })) };
          }
          throw new Error('Unexpected all SQL: ' + sql);
        }
      };
      return statement;
    }
  };
}

{
  const store = await loadStore();
  const db = makeD1();
  const production = { DB: db, CF_PAGES_BRANCH: 'main' };
  const preview = { DB: db, CF_PAGES_BRANCH: 'fix/storage-preview-isolation-and-backups' };

  assert.equal(store.isPreview(production), false);
  assert.equal(store.isPreview(preview), true);
  assert.equal(store.previewNs(production), '');
  assert.equal(store.previewNs(preview), 'pv:fix/storage-preview-isolation-an:');

  await store.setRaw(production, 'counter', '10');
  await store.setRaw(preview, 'counter', '3');
  assert.equal(await store.getRaw(production, 'counter'), '10');
  assert.equal(await store.getRaw(preview, 'counter'), '3');

  assert.equal(await store.bump(preview, 'counter', 2), 5);
  assert.equal(await store.getNum(preview, 'counter'), 5);
  assert.equal(await store.getNum(production, 'counter'), 10);

  /* D1 TTLs must expire on read, not remain indefinitely in the table. */
  await store.setRaw(preview, 'expired-read', 'stale', 3600);
  const expiredReadKey = store.previewNs(preview) + 'expired-read';
  db.rows.get(expiredReadKey).exp = Date.now() - 1;
  assert.equal(await store.getRaw(preview, 'expired-read'), null);
  assert.equal(db.rows.has(expiredReadKey), false);

  /* An expired rate counter starts from zero on the next increment. */
  await store.setRaw(preview, 'rate-counter', '6', 3600);
  const rateKey = store.previewNs(preview) + 'rate-counter';
  db.rows.get(rateKey).exp = Date.now() - 1;
  assert.equal(await store.bump(preview, 'rate-counter', 1, 3600), 1);
  assert.ok(db.rows.get(rateKey).exp > Date.now());

  /* A TTL-bearing bump refreshes the expiry instead of preserving an old deadline. */
  await store.setRaw(preview, 'refresh-counter', '2', 3600);
  const refreshKey = store.previewNs(preview) + 'refresh-counter';
  const oldExpiry = Date.now() + 1000;
  db.rows.get(refreshKey).exp = oldExpiry;
  assert.equal(await store.bump(preview, 'refresh-counter', 1, 3600), 3);
  assert.ok(db.rows.get(refreshKey).exp > oldExpiry);

  await store.delRaw(preview, 'counter');
  assert.equal(await store.getRaw(preview, 'counter'), null);
  assert.equal(await store.getRaw(production, 'counter'), '10');

  await store.setRaw(preview, 'alpha', 'A');
  await store.setRaw(production, 'alpha', 'P');
  const previewMany = await store.getJsonMany(preview, ['alpha']);
  const productionMany = await store.getJsonMany(production, ['alpha']);
  assert.equal(previewMany.alpha, 'A');
  assert.equal(productionMany.alpha, 'P');

  await store.setRaw(preview, 'stale-many', 'old', 3600);
  const staleManyKey = store.previewNs(preview) + 'stale-many';
  db.rows.get(staleManyKey).exp = Date.now() - 1;
  const manyWithExpired = await store.getJsonMany(preview, ['stale-many']);
  assert.equal(manyWithExpired['stale-many'], undefined);
}

{
  const store = await loadStore();
  const values = new Map();
  const kv = {
    async get(key) { return values.has(key) ? values.get(key) : null; },
    async put(key, value) { values.set(key, value); },
    async delete(key) { values.delete(key); }
  };
  const production = { KV: kv, CF_PAGES_BRANCH: 'main' };
  const preview = { KV: kv, CF_PAGES_BRANCH: 'preview-ui' };
  await store.setRaw(production, 'session', 'prod');
  await store.setRaw(preview, 'session', 'test');
  await store.delRaw(preview, 'session');
  assert.equal(await store.getRaw(preview, 'session'), null);
  assert.equal(await store.getRaw(production, 'session'), 'prod');
}

console.log('Storage namespace and TTL tests passed: D1 read/write/bump/delete/getJsonMany, expiration, TTL refresh, KV delete isolation, and preview-write guard.');
