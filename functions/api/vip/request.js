import { json, fail, readJson, clean, randCode } from '../../_lib/util.js';
import { getJson, putJson, bump } from '../../_lib/store.js';

export const onRequest = async function (ctx) {
  const { request, env } = ctx;
  if (request.method !== 'POST') return fail('method', 'POST only', 405);
  /* مقفول بقرار ٢٠ ديسمبر: مفيش دفع ولا طلب تفعيل لحد ما الميزات المدفوعة تتبني وتتجرّب.
     الرد مقفول من السيرفر كمان، مش من الصفحة بس، عشان محدش يبعت طلب مباشرة. */
  return json({ ok: false, error: 'closed', message: 'الاشتراك مش مفتوح دلوقتي. الموقع كله مجاني لحد ما ميزات VIP تخلص.' }, 503);
  const b = await readJson(request);
  const phone = String(b.phone || '').replace(/[^\d]/g, '');
  if (!/^01[0125]\d{8}$/.test(phone)) return fail('phone', 'اكتب رقم موبايل مصري صحيح (11 رقم).');
  const plan = b.plan === 'year' ? 'year' : 'month';
  const ref = clean(b.ref, 40).replace(/[^0-9A-Za-z]/g, '');
  if (ref.length < 3) return fail('ref', 'اكتب رقم عملية التحويل من فودافون كاش (3 أرقام على الأقل).');
  const item = {
    id: 'R' + randCode(6),
    phone: phone,
    plan: plan,
    ref: ref,
    at: Date.now(),
    status: 'pending'
  };
  const list = await getJson(env, 'vipreq:list', []);
  const arr = Array.isArray(list) ? list : [];
  arr.unshift(item);
  await putJson(env, 'vipreq:list', arr.slice(0, 300));
  await bump(env, 'c:vipreq:total');
  return json({ ok: true, id: item.id });
};
