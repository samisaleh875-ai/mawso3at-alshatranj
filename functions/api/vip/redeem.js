import { json, fail, readJson } from '../../_lib/util.js';
import { getJson, putJson } from '../../_lib/store.js';

const MSG = {
  code: 'الكود ده مش موجود. اتأكد من الحروف والأرقام.',
  code_used: 'الكود ده اتعمل به قبل كده.',
  code_revoked: 'الكود ده اتلغى. كلمنا على واتساب.',
  phone: 'اكتب رقم موبايل مصري صحيح (11 رقم).',
  json: 'الطلب مش مفهوم.'
};

export const onRequest = async function (ctx) {
  const { request, env } = ctx;
  if (request.method !== 'POST') return fail('method', 'POST only', 405);
  /* مقفول مع طلبات الاشتراك: مفيش تفعيل لحد ما الحاجز المدفوع يشتغل. */
  return json({ ok: false, error: 'closed', message: 'تفعيل الاشتراك مش مفتوح دلوقتي.' }, 503);
  const b = await readJson(request);
  const phone = String(b.phone || '').replace(/[^\d]/g, '');
  const code = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!/^01[0125]\d{8}$/.test(phone)) return json({ ok: false, error: 'phone', message: MSG.phone }, 400);
  if (code.length < 6) return json({ ok: false, error: 'code', message: MSG.code }, 400);
  const rec = await getJson(env, 'vipcode:' + code, null);
  if (!rec) return json({ ok: false, error: 'code', message: MSG.code }, 404);
  if (rec.revoked) return json({ ok: false, error: 'code_revoked', message: MSG.code_revoked }, 400);
  if (rec.used) return json({ ok: false, error: 'code_used', message: MSG.code_used }, 400);

  const days = rec.plan === 'year' ? 365 : 30;
  const until = new Date(Date.now() + days * 86400000).toISOString();
  rec.used = true;
  rec.used_by = phone;
  rec.used_at = Date.now();
  await putJson(env, 'vipcode:' + code, rec);
  await putJson(env, 'vip:' + phone, { until: until, plan: rec.plan, code: code, at: Date.now() });
  const list = await getJson(env, 'vipcode:list', []);
  await putJson(env, 'vipcode:list', (Array.isArray(list) ? list : []).filter(function (c) { return c.code !== code; }));
  return json({ ok: true, until: until, plan: rec.plan });
};
