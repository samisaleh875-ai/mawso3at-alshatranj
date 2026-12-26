import { json, fail, readJson, clean, randCode } from '../../_lib/util.js';
import { getJson, putJson, bump } from '../../_lib/store.js';
import { session } from '../../_lib/auth.js';
import { rateLimit, rateLimitResponse } from '../../_lib/rateLimit.js';
import {
  validPhone, normUsername, normTx, findTxConflict, rememberTx, linkPhoneIfEmpty
} from '../../_lib/vip.js';

export const onRequest = async function (ctx) {
  const { request, env } = ctx;
  if (request.method !== 'POST') return fail('method', 'POST only', 405);

  const throttle = await rateLimit(ctx, 'vip-request', 5, 3600);
  if (!throttle.allowed) {
    return rateLimitResponse(throttle, 'طلبات كتير من نفس الجهاز. استنى ساعة وجرّب تاني. / Too many VIP requests from this device. Wait an hour and try again.');
  }

  const b = await readJson(request);
  const phone = validPhone(b.phone);
  if (!phone) return fail('phone', 'اكتب رقم موبايل مصري صحيح (11 رقم).');
  const plan = b.plan === 'year' ? 'year' : 'month';
  const ref = normTx(clean(b.ref, 40));
  if (ref.length < 3) return fail('ref', 'اكتب رقم عملية التحويل من فودافون كاش (3 أرقام على الأقل).');

  const dup = await findTxConflict(env, ref);
  if (dup) {
    return json({
      ok: false,
      error: 'duplicate_ref',
      message: 'رقم العملية ده اتسجل قبل كده. / This transaction number was already submitted.'
    }, 409);
  }

  const s = await session(request, env);
  let username = '';
  if (s && s.user && s.user.username) username = String(s.key || s.user.username).toLowerCase();
  else if (b.username != null && String(b.username).trim()) {
    username = normUsername(b.username);
    if (!username) return fail('username', 'اسم المستخدم لازم من 3 لـ20 حرف: حروف وأرقام وشرطة.');
  }

  /* صورة إثبات التحويل: اختيارية في الطلب، لكنها اللي بتخلي المراجعة أسرع.
     بنقبل صور صغيرة بس (٣٠٠ كيلو بعد الترميز) وبنخزّنها في مفتاح لوحدها. */
  const proof = String(b.proof || '');
  let proofOk = false, proofMime = '';
  if (proof) {
    const m = /^data:(image\/(png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(proof);
    if (!m) return fail('proof', 'الصورة لازم تكون PNG أو JPG.');
    proofMime = m[1];
    if (m[3].length > 400000) return fail('proof', 'الصورة كبيرة. صوّرها بجودة أقل وجرب تاني.');
    proofOk = true;
  }
  const item = {
    id: 'R' + randCode(6),
    phone: phone,
    plan: plan,
    ref: ref,
    at: Date.now(),
    status: 'pending',
    has_proof: proofOk
  };
  if (username) item.username = username;
  if (proofOk) {
    const m = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(proof);
    await putJson(env, 'vipreq:proof:' + item.id, { mime: proofMime, data: m[2], at: Date.now() });
  }
  const list = await getJson(env, 'vipreq:list', []);
  const arr = Array.isArray(list) ? list : [];
  arr.unshift(item);
  await putJson(env, 'vipreq:list', arr.slice(0, 300));
  await rememberTx(env, ref, item);
  await bump(env, 'c:vipreq:total');

  if (s && s.user && s.key) {
    try { await linkPhoneIfEmpty(env, s.key, s.user, phone); } catch (e) {}
  }

  return json({ ok: true, id: item.id });
};
