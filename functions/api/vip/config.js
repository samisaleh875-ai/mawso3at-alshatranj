import { json } from '../../_lib/util.js';

export const onRequest = async function () {
  return json({
    ok: true,
    wallet: '01015484014',
    whatsapp: '201015484014',
    prices: { month: 50, year: 399 }
  });
};
