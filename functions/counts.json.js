import { json, cairoDay } from './_lib/util.js';
import { getJson, getNum } from './_lib/store.js';

/* نفس بنية counts.json القديمة، لكن الأرقام تُقرأ لحظيًا من العدّاد الرسمي. */
export const onRequest = async function (ctx) {
  const env = ctx.env;
  const day = cairoDay();
  const total = await getNum(env, 'c:view:total');
  const today = await getNum(env, 'c:view:' + day);
  const dl = await getNum(env, 'c:download:total');
  const countries = await getJson(env, 'c:countries', []);
  return json({
    total: total,
    today: today,
    views: total,
    dl: dl,
    dlTotal: dl,
    countries: Array.isArray(countries) ? countries.length : 0,
    updated: new Date().toISOString(),
    source: 'live-api'
  }, 200, { 'cache-control': 'no-store, max-age=0' });
};
