/* gate.js — الحاجز اليومي: الألغاز والتلميحات مجانية بلا حد للجميع (من ٢٣ ديسمبر ٢٠٢٦).
   العدّ في السيرفر لكل واحد لوحده:
     • زائر مسجّل  → على اسم الحساب.
     • زائر مجهول  → على معرّف جهاز في كوكي (sc_dev) بيتحط أول مرة، عشان نقدر
       نسمح له يلعب من غير تسجيل من غير ما الحد يبقى بلا معنى.
   التصفير نص الليل بتوقيت القاهرة (cairoDay). الـVIP بيتقرا من الحساب
   (u.vipUntil) أو من رقم موبايل مربوط بالاشتراك. */
import { getJson, getNum, setRaw } from './store.js';
import { session } from './auth.js';
import { randHex, cookie, setCookie, cairoDay } from './util.js';

const DEV = 'sc_dev';
const DAY_TTL = 2 * 86400;
/* ٢٣ ديسمبر ٢٠٢٦: سامي قرر إن الألغاز والتلميحات تبقى مجانية بلا حد للجميع.
   صفر = مفيش حد. الـVIP بقى على مراجعة المباريات ومستويات المحرك والإحصائيات. */
export const FREE = { puzzle: 0, hint: 0 };

export async function who(ctx) {
  const s = await session(ctx.request, ctx.env);
  if (s && s.user && s.key) return { kind: 'u', id: s.key, user: s.user };
  let d = cookie(ctx.request, DEV);
  let fresh = false;
  if (!d || !/^[a-f0-9]{24,64}$/i.test(d)) { d = randHex(16); fresh = true; }
  return { kind: 'd', id: d, device: d, fresh: fresh };
}

export function deviceCookie(id) { return setCookie(DEV, id, 400 * 86400); }

export async function isVip(env, user) {
  if (!user) return false;
  if (user.vipUntil && Date.parse(user.vipUntil) > Date.now()) return true;
  const phone = String(user.phone || '').replace(/[^\d]/g, '');
  if (phone) {
    const rec = await getJson(env, 'vip:' + phone, null);
    if (rec && Date.parse(rec.until) > Date.now()) return true;
  }
  return false;
}

/* take() بيحسب محاولة واحدة ويقول مسموحة ولا لأ. مفاتيح العدّ على اليوم،
   فبترجع لصفر لوحدها مع أول طلب بعد نص الليل. */
export async function take(ctx, kind) {
  const env = ctx.env;
  const w = await who(ctx);
  const day = cairoDay();
  const vip = w.kind === 'u' ? await isVip(env, w.user) : false;
  const limit = FREE[kind] || 0;
  const key = 'g:' + kind + ':' + w.kind + ':' + w.id + ':' + day;
  const used = await getNum(env, key);
  if (vip) {
    return { allowed: true, vip: true, used: used, limit: 0, day: day, who: w.kind, fresh: w.fresh, device: w.device };
  }
  if (limit > 0 && used >= limit) {
    return { allowed: false, vip: false, used: used, limit: limit, day: day, who: w.kind, fresh: w.fresh, device: w.device };
  }
  const n = used + 1;
  await setRaw(env, key, String(n), DAY_TTL);
  return { allowed: true, vip: false, used: n, limit: limit, day: day, who: w.kind, fresh: w.fresh, device: w.device };
}
