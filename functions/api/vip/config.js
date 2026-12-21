import { json } from '../../_lib/util.js';

export const onRequest = async function () {
  return json({
    ok: true,
    wallet: '01015484014',
    whatsapp: '201015484014',
    prices: { month: 50, year: 399 }
  }, 200, { 'cache-control': 'public, max-age=3600, s-maxage=86400' });
};
