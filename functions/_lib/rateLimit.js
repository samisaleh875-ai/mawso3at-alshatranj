/* rateLimit.js — IP-scoped API throttling backed by expiring storage counters. */
import { bump } from './store.js';
import { ipHash } from './util.js';

/* Counts are isolated by the storage namespace (production/preview) and expire automatically. */
export async function rateLimit(ctx, bucket, max, windowSeconds) {
  const digest = await ipHash(ctx.request);
  const count = await bump(ctx.env, 'rl:' + bucket + ':' + digest, 1, windowSeconds);
  return {
    allowed: count <= max,
    count: count,
    limit: max,
    retryAfter: windowSeconds
  };
}

export function rateLimitResponse(result) {
  return new Response(JSON.stringify({
    ok: false,
    error: 'rate_limited',
    message: 'محاولات كثيرة في وقت قصير. انتظر قليلًا ثم حاول مرة أخرى.'
  }), {
    status: 429,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'retry-after': String(result.retryAfter)
    }
  });
}
