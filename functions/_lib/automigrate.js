/* automigrate.js — ترحيل تلقائي مرة واحدة عند أول تشغيل للنسخة الجديدة.
   الفكرة: النسخة الجديدة بتقرا الحسابات من مفاتيح kv (u:<الاسم> / vip:<الاسم>).
   لو الجدول kv لسه فاضي والجداول القديمة فيها مستخدمين، بنشغّل migrate() مرة واحدة
   وبنسجّل علامة sys:migrated — بعدها مفيش أي تشغيل تاني.
   آمن: مفيش تعديل على الجداول القديمة (migrate بتقراها بس)، ومفيش تكرار
   (migrate بتتخطى أي مفتاح موجود أصلاً)، وفيه قفل زمني يمنع تشغيلين مع بعض. */
import { migrate } from './migrate.js';
import { getJson, putJson } from './store.js';

const LOCK_KEY = 'sys:migrating';
const FLAG_KEY = 'sys:migrated';
const LOCK_MS = 10 * 60 * 1000; /* ١٠ دقايق — أطول من أي ترحيل معقول */

function now() { return Date.now(); }

async function tableCount(db, name) {
  try {
    const r = await db.prepare('SELECT COUNT(*) AS n FROM "' + name + '"').all();
    const rows = (r && r.results) || [];
    return rows.length ? Number(rows[0].n) || 0 : 0;
  } catch (e) { return -1; } /* الجدول مش موجود */
}

export async function ensureMigrated(db, env) {
  if (!db || typeof db.prepare !== 'function') return { ok: false, why: 'no_db' };

  const flag = await getJson(env, FLAG_KEY, null).catch(function () { return null; });
  if (flag && flag.done) return { ok: true, skipped: 'done', at: flag.at || 0 };

  const lock = await getJson(env, LOCK_KEY, null).catch(function () { return null; });
  if (lock && (now() - Number(lock.at || 0)) < LOCK_MS) return { ok: true, skipped: 'locked' };

  /* لو الجداول القديمة مش موجودة أصلاً، مفيش حاجة تترحّل — نسجّل العلامة ونخلص. */
  const users = await tableCount(db, 'users');
  if (users <= 0) {
    await putJson(env, FLAG_KEY, { done: true, at: now(), users: 0, reason: users === 0 ? 'empty' : 'no_table' }).catch(function () {});
    return { ok: true, skipped: 'no_legacy' };
  }

  await putJson(env, LOCK_KEY, { at: now() }).catch(function () {});
  try {
    const report = await migrate(db, env);
    await putJson(env, FLAG_KEY, { done: true, at: now(), users: users, report: report }).catch(function () {});
    return { ok: true, ran: true, users: users, report: report };
  } catch (e) {
    /* فشل الترحيل: بنفك القفل عشان حد يقدر يعيد المحاولة، ومفيش علامة done. */
    await putJson(env, LOCK_KEY, { at: 0 }).catch(function () {});
    return { ok: false, why: 'migrate_failed', error: String(e && e.message || e).slice(0, 200) };
  }
}
