import { json } from '../_lib/util.js';
import { getJson, getJsonMany, putJson, previewNs } from '../_lib/store.js';

/* Build the board from accounts that belong to this deployment.
   Preview deployments must never read production account rows. */
async function seedFromAccounts(env) {
  const db = env && env.DB;
  if (!db || typeof db.prepare !== 'function') return [];
  const prefix = previewNs(env) + 'u:';
  try {
    /* Filter by the exact namespace prefix and let D1 rank all eligible
       accounts before applying the 50-player cap. LIMIT without ORDER BY
       selected an arbitrary subset and could hide stronger players. */
    const res = await db.prepare(
      "SELECT v FROM kv " +
      "WHERE substr(k, 1, ?1) = ?2 " +
      "AND json_valid(v) " +
      "AND json_extract(v, '$.username') IS NOT NULL " +
      "ORDER BY CAST(COALESCE(json_extract(v, '$.rating'), 1200) AS REAL) DESC " +
      "LIMIT 50"
    ).bind(prefix.length, prefix).all();
    const rows = (res && res.results) || [];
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
    return out;
  } catch (e) {
    return [];
  }
}

/* Drop rows for accounts that were deleted after they reached the board. */
async function liveRows(env, rows) {
  if (!rows.length) return [];
  const keys = rows.map(function (r) { return 'u:' + String(r.username).toLowerCase(); });
  const found = await getJsonMany(env, keys);
  return rows.filter(function (r) { return !!found['u:' + String(r.username).toLowerCase()]; });
}

export const onRequest = async function (ctx) {
  const env = ctx.env;
  const list = await getJson(env, 'lb:list', []);
  const rows = Array.isArray(list) ? list : [];

  let players = await liveRows(env, rows);
  if (!players.length) {
    /* Empty, or every row points at an account that no longer exists. */
    const seeded = await seedFromAccounts(env);
    if (seeded.length) {
      await putJson(env, 'lb:list', seeded);
      players = await liveRows(env, seeded);
    }
  }
  return json({ ok: true, players: players }, 200, { 'cache-control': 'public, max-age=300, s-maxage=3600' });
};
