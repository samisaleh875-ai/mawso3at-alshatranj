import { json, fail } from '../../_lib/util.js';
import { getJson } from '../../_lib/store.js';
import { session } from '../../_lib/auth.js';
import { isAdmin } from '../../_lib/admin.js';
import { validPhone, vipState, pendingVipRequest, parseUntil } from '../../_lib/vip.js';

function phoneRecord(rec) {
  if (!rec) return { ok: true, active: false, until: null, vip: false, vipUntil: null };
  const active = parseUntil(rec.until) > Date.now();
  return {
    ok: true,
    active: active,
    until: rec.until || null,
    plan: rec.plan,
    vip: active,
    vipUntil: active ? rec.until : null
  };
}

export const onRequest = async function (ctx) {
  const { request, env } = ctx;
  if (request.method !== 'GET') return fail('method', 'GET only', 405);

  const url = new URL(request.url);
  const asked = validPhone(url.searchParams.get('phone'));
  const admin = await isAdmin(request, env);
  const s = await session(request, env);

  if (admin && asked) {
    const rec = await getJson(env, 'vip:' + asked, null);
    return json(phoneRecord(rec));
  }

  if (!s) {
    if (admin) return fail('phone', 'اكتب رقم الموبايل للاستعلام الإداري.', 400);
    return json({
      ok: false,
      error: 'auth',
      message: 'لازم تدخل بحسابك الأول. / Sign in to check your VIP status.'
    }, 401);
  }

  const st = await vipState(env, s.user);
  const pending = await pendingVipRequest(env, s.user);
  return json({
    ok: true,
    vip: st.vip,
    vipUntil: st.vipUntil,
    phone: st.phone,
    pendingRequest: pending,
    active: st.vip,
    until: st.vipUntil
  });
};
