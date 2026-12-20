/* /api/puzzle/hint — تصريح تلميح واحد (٣ في اليوم مجانًا، وبلا حد مع VIP).
   نفس منطق الألغاز: العدّ في السيرفر، والصفحة بتعرض بس. */
import { json, fail } from '../../_lib/util.js';
import { take, deviceCookie, FREE } from '../../_lib/gate.js';

export const onRequest = async function (ctx) {
  if (ctx.request.method !== 'POST') return fail('method', 'POST only', 405);
  const r = await take(ctx, 'hint');
  const headers = r.fresh && r.device ? { 'set-cookie': deviceCookie(r.device) } : undefined;
  return json({
    ok: true,
    allowed: r.allowed,
    vip: r.vip,
    used: r.used,
    limit: r.limit,
    free_limit: FREE.hint,
    day: r.day
  }, 200, headers);
};
