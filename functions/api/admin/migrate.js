/* /api/admin/migrate — الترحيل الوحيد المسموح، وبأمر صريح بس.
   الترحيل التلقائي (اللي كان بيشتغل مع أول طلب /api/) اتشال بالكامل:
   أي نشرة معاينة كانت بتنسخ بيانات الإنتاج جوه مساحتها من غير طلب من حد.
   دلوقتي الترحيل بيحصل فقط لما الإدارة تطلبه من هنا بـ confirm:true،
   وبيتسجل في سجل الإدارة. الجداول القديمة بتتقرأ بس ومبتتعدلش.
   الترحيل محظور على المعاينات لأنها تشارك قاعدة D1 الإنتاجية. */
import { json, fail, readJson } from '../../_lib/util.js';
import { guard, audit } from '../../_lib/admin.js';
import { migrate } from '../../_lib/migrate.js';
import { isPreview } from '../../_lib/store.js';

export const onRequest = guard(async function (ctx) {
  if (ctx.request.method !== 'POST') return fail('method', 'POST only', 405);
  if (isPreview(ctx.env)) {
    return json({ ok: false, error: 'preview_forbidden', message: 'الترحيل متاح من نسخة الإنتاج فقط؛ المعاينة تشارك قاعدة بيانات الإنتاج.' }, 403);
  }
  const b = await readJson(ctx.request);
  if (b.confirm !== true) return json({ ok: false, error: 'confirm', message: 'الترحيل محتاج تأكيد.' }, 400);
  const db = ctx.env.DB;
  if (!db) return json({ ok: false, error: 'no_db' }, 500);
  const report = await migrate(db, ctx.env);
  await audit(ctx.env, ctx.request, 'migrate', 'ترحيل: حسابات ' + report.users + ' · أكواد ' + report.codes + ' · VIP ' + report.vip + ' · ملاحظات ' + report.feedback + ' · مباريات ' + report.games);
  return json({ ok: true, report: report });
});
