/* _middleware.js — أول حاجة بتشتغل على أي طلب للـAPI.
   بتشغّل الترحيل التلقائي مرة واحدة في الخلفية (waitUntil) من غير ما تعطّل الطلب. */
import { ensureMigrated } from './_lib/automigrate.js';

let started = false;

export async function onRequest(ctx) {
  try {
    const env = ctx.env || {};
    const db = env.DB;
    const url = new URL(ctx.request.url);
    const isApi = url.pathname.indexOf('/api/') === 0;
    if (db && isApi && !started) {
      started = true;
      const p = ensureMigrated(db, env).catch(function () { return null; });
      if (ctx.waitUntil) ctx.waitUntil(p);
    }
  } catch (e) {}
  return ctx.next();
}
