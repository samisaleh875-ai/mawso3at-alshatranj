import { json, fail } from '../../_lib/util.js';
import { tryLogin, adminCookie, audit } from '../../_lib/admin.js';

export const onRequest = async function (ctx) {
  if (ctx.request.method !== 'POST') return fail('method', 'POST only', 405);
  const res = await tryLogin(ctx.request, ctx.env);
  if (res.error === 'unset') return json({ ok: false, error: 'unset', message: 'كلمة سر الإدارة مش متظبطة في إعدادات المشروع.' }, 500);
  if (res.error === 'rate') return json({ ok: false, error: 'rate', message: 'محاولات كتير. استنى شوية وجرّب تاني.' }, 429);
  if (res.error) return json({ ok: false, error: 'bad', message: 'كلمة السر غلط.' }, 401);
  await audit(ctx.env, ctx.request, 'login', 'دخول للوحة الإدارة');
  return json({ ok: true }, 200, { 'set-cookie': adminCookie(res.token) });
};
