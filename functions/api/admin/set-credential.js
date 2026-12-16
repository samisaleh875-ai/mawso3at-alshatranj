/* /api/admin/set-credential — بيحط كلمة سر جديدة لحساب من غير ما الباسورد الخام
   يعدّي على الشبكة: اللي بيتبعت هو الملح والهاش بس (نفس صيغة الدخول الجديدة).
   بيتستخدم مع الحسابات المرحّلة من الباك-إند القديم (تشفيرها مختلف). */
import { json, fail, readJson, clean } from '../../_lib/util.js';
import { guard, audit } from '../../_lib/admin.js';
import { getJson, putJson } from '../../_lib/store.js';

export const onRequest = guard(async function (ctx) {
  if (ctx.request.method !== 'POST') return fail('method', 'POST only', 405);
  const env = ctx.env;
  const b = await readJson(ctx.request);
  const username = clean(b.username, 20).toLowerCase();
  const salt = String(b.salt || '');
  const hash = String(b.hash || '');
  const iter = parseInt(b.iter, 10);
  if (!username) return fail('missing', 'اكتب اسم المستخدم.');
  if (!/^[0-9a-f]{32}$/.test(salt)) return fail('salt', 'الملح لازم يكون hex بطول 32.');
  if (!/^[0-9a-f]{64}$/.test(hash)) return fail('hash', 'الهاش لازم يكون hex بطول 64.');
  if (!(iter >= 10000 && iter <= 20000)) return fail('iter', 'عدد الدورات لازم بين 10000 و20000.');
  const u = await getJson(env, 'u:' + username, null);
  if (!u) return json({ ok: false, error: 'no_user', message: 'الحساب ده مش موجود.' }, 404);
  u.salt = salt;
  u.hash = hash;
  u.iter = iter;
  u.pv = (u.pv || 0) + 1;
  u.updated_at = Math.floor(Date.now() / 1000);
  u.password_reset_at = Date.now();
  await putJson(env, 'u:' + username, u);
  await audit(env, ctx.request, 'password_reset', 'كلمة سر جديدة للحساب ' + u.username);
  return json({ ok: true, username: u.username });
});
