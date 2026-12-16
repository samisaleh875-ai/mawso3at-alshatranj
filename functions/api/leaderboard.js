import { json } from '../_lib/util.js';
import { getJson, getJsonMany, putJson } from '../_lib/store.js';

/* Build the board from the accounts themselves when the snapshot is empty.
   Migrated accounts (and any account that never played a rated game through
   lbUpsert) are only in `u:<name>`, so without this the board stays empty
   even though players with a rating exist. */
async function seedFromAccounts(env) {
  const db = env && env.DB;
  if (!db || typeof db.prepare !== 'function') return [];
  let rows = [];
  try {
    const res = await db.prepare("SELECT v FROM kv WHERE k LIKE 'u:%' LIMIT 500").all();
    rows = (res && res.results) || [];
  } catch (e) {
    return [];
  }
  const out = [];
  for (let i = 0; i < rows.length; i++) {
    let u = null;
    try { u = JSON.parse(rows[i].v); } catch (e) { u = null; }
    if (!u || !u.username) continue;
    out.push({
      username: u.username,
      rating: u.rating || 1200,
      avatar: u.avatar || 0,
      country: u.country || '',
      games_played: u.games || 0,
      puzzles_solved: u.puzzles || 0
    });
  }
  out.sort(function (a, b) { return (b.rating || 0) - (a.rating || 0); });
  return out.slice(0, 50);
}

export const onRequest = async function (ctx) {
  const env = ctx.env;
  const list = await getJson(env, 'lb:list', []);
  let rows = Array.isArray(list) ? list : [];
  if (!rows.length) {
    const seeded = await seedFromAccounts(env);
    if (seeded.length) {
      await putJson(env, 'lb:list', seeded);
      rows = seeded;
    }
  }
  if (!rows.length) return json({ ok: true, players: [] });
  /* drop rows for accounts that were deleted after they reached the board */
  const keys = rows.map(function (r) { return 'u:' + String(r.username).toLowerCase(); });
  const found = await getJsonMany(env, keys);
  const players = rows.filter(function (r) { return !!found['u:' + String(r.username).toLowerCase()]; });
  return json({ ok: true, players: players });
};
