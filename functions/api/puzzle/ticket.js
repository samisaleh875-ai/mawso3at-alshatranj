/* /api/puzzle/ticket — تصريح لغز واحد. العدّ هنا في السيرفر، والصفحة بتعرض بس.
   بيرجع {allowed:false, limit, used} لما الحد اليومي يخلص — والزائر بيشوف
   رسالة واضحة مع خيار الترقية، مش خطأ. */
import { json, fail } from '../../_lib/util.js';
import { take, deviceCookie, FREE } from '../../_lib/gate.js';

export const onRequest = async function (ctx) {
  if (ctx.request.method !== 'POST') return fail('method', 'POST only', 405);
  const r = await take(ctx, 'puzzle');
  const headers = r.fresh && r.device ? { 'set-cookie': deviceCookie(r.device) } : undefined;
  return json({
    ok: true,
    allowed: r.allowed,
    vip: r.vip,
    used: r.used,
    limit: r.limit,
    free_limit: FREE.puzzle,
    day: r.day
  }, 200, headers);
};
