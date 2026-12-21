/* /api/admin/dump — نسخة احتياطية كاملة تُسحب من برّه.
   السبب: /api/admin/backup بيرفض أي تفريغ أكبر من 900 كيلو، والبيانات عدّت
   الرقم ده، فبقى مستحيل آخد نسخة قبل أي تعديل. المسار ده بيقسّم القراءة
   جدول جدول وبصفحات، فالرد بيفضل صغير مهما كبرت القاعدة.

   الاستخدام:
     GET /api/admin/dump?meta=1                    → أسماء الجداول وعدد صفوفها
     GET /api/admin/dump?table=kv&limit=500&offset=0 → صفحة صفوف
   قراءة فقط. مفيش أي كتابة هنا. */
import { json, fail } from '../../_lib/util.js';
import { guard } from '../../_lib/admin.js';

const SKIP = ['_cf_KV', 'sqlite_sequence'];

export const onRequest = guard(async function (ctx) {
  const db = ctx.env.DB;
  if (!db || typeof db.prepare !== 'function') {
    return json({ ok: false, error: 'no_db', message: 'مفيش ربط قاعدة بيانات.' }, 500);
  }
  const url = new URL(ctx.request.url);
  const q = url.searchParams;

  if (q.get('meta') === '1') {
    const res = await db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all();
    const rows = (res && res.results) || [];
    const tables = [];
    for (let i = 0; i < rows.length; i++) {
      const name = rows[i].name;
      if (!/^[A-Za-z0-9_]+$/.test(name) || SKIP.indexOf(name) >= 0) continue;
      let n = null;
      try {
        const c = await db.prepare('SELECT COUNT(*) AS n FROM "' + name + '"').first();
        n = c ? Number(c.n) : null;
      } catch (e) { n = null; }
      tables.push({ name: name, rows: n });
    }
    return json({ ok: true, tables: tables });
  }

  const table = String(q.get('table') || '');
  if (!table || !/^[A-Za-z0-9_]+$/.test(table) || SKIP.indexOf(table) >= 0) {
    return fail('table', 'اسم الجدول مطلوب وصحيح.', 400);
  }
  const limit = Math.min(Math.max(Number(q.get('limit') || 500) || 500, 1), 500);
  const offset = Math.max(Number(q.get('offset') || 0) || 0, 0);
  try {
    const r = await db.prepare('SELECT * FROM "' + table + '" LIMIT ' + limit + ' OFFSET ' + offset).all();
    const rows = (r && r.results) || [];
    return json({ ok: true, table: table, offset: offset, limit: limit, rows: rows, next: rows.length === limit ? offset + limit : null });
  } catch (e) {
    return json({ ok: false, error: 'query', message: 'مش قادر أقرأ الجدول: ' + String(e && e.message || e) }, 500);
  }
});
