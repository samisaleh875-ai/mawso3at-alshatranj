import { json, fail, readJson } from '../../_lib/util.js';
import { guard, audit } from '../../_lib/admin.js';
import { migrate } from '../../_lib/migrate.js';

export const onRequest = guard(async function (ctx) {
  if (ctx.request.method !== 'POST') return fail('method', 'POST only', 405);
  const b = await readJson(ctx.request);
  if (b.confirm !== true) return json({ ok: false, error: 'confirm', message: 'الترحيل محتاج تأكيد.' }, 400);
  const db = ctx.env.DB;
  if (!db) return json({ ok: false, error: 'no_db' }, 500);
  const report = await migrate(db, ctx.env);
  await audit(ctx.env, ctx.request, 'migrate', 'ترحيل: حسابات ' + report.users + ' · أكواد ' + report.codes + ' · VIP ' + report.vip + ' · ملاحظات ' + report.feedback + ' · مباريات ' + report.games);
  return json({ ok: true, report: report });
});
