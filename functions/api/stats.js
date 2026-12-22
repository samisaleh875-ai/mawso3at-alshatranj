import { json } from '../_lib/util.js';
import { readExternalStats } from '../_lib/external-stats.js';
export const onRequest = async function (ctx) {
  const s = await readExternalStats(ctx.env);
  return json({ ok: true, views: s.views, downloads: s.downloads, accounts: s.accounts, games: s.games, countries: s.countries, updated: new Date(s.updated).toISOString() }, 200, { 'cache-control': 'public, max-age=60, s-maxage=300' });
};
