import { json } from './_lib/util.js';
import { readExternalStats } from './_lib/external-stats.js';
/* Dynamic replacement for the old deploy-time counts.json snapshot. */
export const onRequest = async function (ctx) {
  const s = await readExternalStats(ctx.env);
  const total = Number(s.views && s.views.total) || 0;
  const today = Number(s.views && s.views.today) || 0;
  const downloads = Number(s.downloads && s.downloads.total) || 0;
  return json({ total: total, today: today, views: total, dl: downloads, dlTotal: downloads, countries: s.countries, updated: new Date(s.updated).toISOString(), source: 'live-counter' }, 200, { 'cache-control': 'no-store, max-age=0' });
};
