/* Shared live counters snapshot for /api/stats and /counts.json. */
import { getJson, putJson, getNum } from './store.js';
import { cairoDay } from './util.js';
const EXT = 'https://sami-counters.samisaleh875.workers.dev/api/count';
const SNAP = 'stats:ext';
const TTL = 30 * 60 * 1000;
async function ext(site) {
  try {
    const r = await fetch(EXT + '?site=' + encodeURIComponent(site), { cf: { cacheTtl: 60 } });
    if (!r.ok) return null;
    return await r.json();
  } catch (e) { return null; }
}
export async function readExternalStats(env) {
  let snap = await getJson(env, SNAP, null);
  if (!snap || !snap.at || (Date.now() - snap.at) > TTL) {
    const v = await ext('shatranj');
    const d = await ext('shatranj-dl');
    const views = (v && !v.error) ? { today: Number(v.today) || 0, total: Number(v.real || v.views) || 0 } : null;
    const downloads = (d && !d.error) ? { total: Number(d.downloads || d.total) || 0 } : null;
    snap = { at: Date.now(), views: views, downloads: downloads };
    try { await putJson(env, SNAP, snap); } catch (e) {}
  }
  const views = (snap && snap.views) || { today: await getNum(env, 'c:view:' + cairoDay()), total: await getNum(env, 'c:view:total') };
  const downloads = (snap && snap.downloads) || { total: await getNum(env, 'c:download:total') };
  const countries = await getJson(env, 'c:countries', []);
  return { views: views, downloads: downloads, accounts: await getNum(env, 'c:accounts:total'), games: await getNum(env, 'c:games:total'), countries: Array.isArray(countries) ? countries.length : 0, updated: snap && snap.at ? snap.at : Date.now() };
}
