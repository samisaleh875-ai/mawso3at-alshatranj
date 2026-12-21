/* /api/admin/password-reset — كلمة سر جديدة لحساب قديم (المرحّل من الباك-إند القديم).
   الكلمة بتتعرض مرة واحدة للمسؤول اللي فاتح اللوحة، وبتتسجل العملية في السجل
   من غير الكلمة. المسار البديل: scripts/reset-old-password.mjs (الخزنة + copy_url). */
import { json, fail, readJson, clean, randHex } from '../../_lib/util.js';
import { guard, audit } from '../../_lib/admin.js';
import { getJson, putJson } from '../../_lib/store.js';
import { hashPassword } from '../../_lib/auth.js';

const WORDS = ['نمر', 'صقر', 'فهد', 'أسد', 'نسر', 'ذئب', 'حصان', 'تاج', 'سيف', 'قمر', 'نجم', 'بحر'];

function makePassword() {
  const n = parseInt(randHex(2), 16) % 9000 + 1000;
  const w = WORDS[parseInt(randHex(1), 16) % WORDS.length];
  return w + '-' + n + '-' + randHex(2);
}

export const onRequest = guard(async function (ctx) {
  if (ctx.request.method !== 'POST') return fail('method', 'POST only', 405);
  const env = ctx.env;
  const b = await readJson(ctx.request);
  const username = clean(b.username, 20).toLowerCase();
  if (!username) return fail('missing', 'اكتب اسم المستخدم.');
  const u = await getJson(env, 'u:' + username, null);
  if (!u) return json({ ok: false, error: 'no_user', message: 'الحساب ده مش موجود.' }, 404);
  const pw = makePassword();
  const h = await hashPassword(pw);
  u.salt = h.salt;
  u.hash = h.hash;
  u.iter = h.iter;
  u.pv = (u.pv || 0) + 1;
  u.updated_at = Math.floor(Date.now() / 1000);
  u.password_reset_at = Date.now();
  await putJson(env, 'u:' + username, u);
  await audit(env, ctx.request, 'password_reset', 'كلمة سر جديدة للحساب ' + u.username);
  return json({ ok: true, username: u.username, password: pw });
});
