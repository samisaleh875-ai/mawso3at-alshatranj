import { json } from '../../_lib/util.js';
import { getJson } from '../../_lib/store.js';

export const onRequest = async function (ctx) {
  const url = new URL(ctx.request.url);
  const phone = String(url.searchParams.get('phone') || '').replace(/[^\d]/g, '');
  if (!/^01[0125]\d{8}$/.test(phone)) return json({ ok: true, active: false, until: null });
  const rec = await getJson(ctx.env, 'vip:' + phone, null);
  if (!rec) return json({ ok: true, active: false, until: null });
  const active = Date.parse(rec.until) > Date.now();
  return json({ ok: true, active: active, until: rec.until, plan: rec.plan });
};
