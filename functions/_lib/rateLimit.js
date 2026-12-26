/* rateLimit.js — حد طلبات حسب IP، بنفس أسلوب فرع fix/auth-and-vip-ip-rate-limits.
   المفتاح فيه رقم النافذة الزمنية عشان العدّاد يرجع صفر حتى لو D1 ما مسحش الصف المنتهي. */
import { bump } from './store.js';
import { ipHash, json } from './util.js';

export async function rateLimit(ctx, bucket, max, windowSeconds) {
  const digest = await ipHash(ctx.request);
  const win = Math.max(60, Number(windowSeconds) || 3600);
  const windowId = Math.floor(Date.now() / (win * 1000));
  const count = await bump(ctx.env, 'rl:' + bucket + ':' + digest.slice(0, 24) + ':' + windowId, 1, win + 60);
  return {
    allowed: count <= max,
    count: count,
    limit: max,
    retryAfter: win
  };
}

export function rateLimitResponse(result, message) {
  return json({
    ok: false,
    error: 'rate_limited',
    message: message || 'محاولات كثيرة في وقت قصير. انتظر قليلًا ثم حاول مرة أخرى. / Too many attempts. Wait a while and try again.'
  }, 429, { 'retry-after': String((result && result.retryAfter) || 3600) });
}
