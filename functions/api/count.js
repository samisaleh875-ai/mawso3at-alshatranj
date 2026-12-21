import { json, clean, cairoDay } from '../_lib/util.js';
import { getNum, bump } from '../_lib/store.js';

const TYPES = ['view', 'daily', 'download', 'play', 'share'];

export const onRequest = async function (ctx) {
  const { request, env } = ctx;
  const url = new URL(request.url);
  let type = clean(url.searchParams.get('type'), 20).toLowerCase();
  if (TYPES.indexOf(type) < 0) type = 'view';
  const day = cairoDay();
  const dayKey = 'c:' + type + ':' + day;
  const totKey = 'c:' + type + ':total';
  if (request.method === 'POST') {
    const today = await bump(env, dayKey, 1, 86400 * 3);
    const total = await bump(env, totKey, 1);
    return json({ ok: true, type: type, today: today, total: total });
  }
  /* قراءة العدّاد: تتخزن على الـCDN ٥ دقايق — الزائر بيشوف الرقم من غير ما نستهلك Function. */
  return json({
    ok: true,
    type: type,
    today: await getNum(env, dayKey),
    total: await getNum(env, totKey)
  }, 200, { 'cache-control': 'public, max-age=60, s-maxage=300' });
};
