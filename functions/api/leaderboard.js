import { json } from '../_lib/util.js';
import { getJson, getJsonMany } from '../_lib/store.js';

export const onRequest = async function (ctx) {
  const env = ctx.env;
  const list = await getJson(env, 'lb:list', []);
  const rows = Array.isArray(list) ? list : [];
  if (!rows.length) return json({ ok: true, players: [] });
  /* drop rows for accounts that were deleted after they reached the board */
  const keys = rows.map(function (r) { return 'u:' + String(r.username).toLowerCase(); });
  const found = await getJsonMany(env, keys);
  const players = rows.filter(function (r) { return !!found['u:' + String(r.username).toLowerCase()]; });
  return json({ ok: true, players: players });
};
