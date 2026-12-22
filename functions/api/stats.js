import { json, cairoDay } from '../_lib/util.js';
import { getJson, getNum } from '../_lib/store.js';

/* مصدر واحد للأرقام: نفس مفاتيح /api/count، بلا عدّاد خارجي أو snapshot متأخر. */
export const onRequest = async function (ctx) {
  const env = ctx.env;
  const views = {
    today: await getNum(env, 'c:view:' + cairoDay()),
    total: await getNum(env, 'c:view:total')
  };
  const downloads = {
    total: await getNum(env, 'c:download:total')
  };
  const countries = await getJson(env, 'c:countries', []);
  return json({
    ok: true,
    views: views,
    downloads: downloads,
    accounts: await getNum(env, 'c:accounts:total'),
    games: await getNum(env, 'c:games:total'),
    countries: Array.isArray(countries) ? countries.length : 0
  }, 200, { 'cache-control': 'no-store, max-age=0' });
};
