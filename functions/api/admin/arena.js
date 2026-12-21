/* /api/admin/arena — إدارة بطولات الأرينا: مسح لاعبين أو تصفير الترتيب.
   محمي بـ guard: لازم جلسة مسؤول أو x-admin-key. */
import { json, fail, readJson, clean } from '../../_lib/util.js';
import { guard, audit } from '../../_lib/admin.js';
import { loadArena, saveArena, arenaKey } from '../../_lib/arena.js';
import { delRaw } from '../../_lib/store.js';

export const onRequest = guard(async function (ctx) {
  const { request, env } = ctx;
  if (request.method !== 'POST') return fail('method', 'POST only', 405);
  const b = await readJson(request);
  const id = clean(b.id, 16).toUpperCase();
  if (!/^A[0-9]{10}$/.test(id)) return fail('id', 'مطلوب معرّف بطولة زي A2026121904.');
  const action = clean(b.action, 16) || 'remove';

  const a = await loadArena(env, id);
  if (!a) return json({ ok: false, error: 'no_arena', message: 'مفيش بطولة بالمعرّف ده.' }, 404);

  if (action === 'wipe') {
    await delRaw(env, arenaKey(id));
    await audit(env, ctx.request, 'arena_wipe', id);
    return json({ ok: true, id: id, action: 'wipe' });
  }

  const cids = Array.isArray(b.cids) ? b.cids.map(function (c) { return clean(c, 40); }).filter(Boolean) : [];
  if (!cids.length) return fail('cids', 'مطلوب قايمة cids.');
  const removed = [];
  cids.forEach(function (c) {
    if (a.players && a.players[c]) { delete a.players[c]; removed.push(c); }
  });
  await saveArena(env, a);
  await audit(env, ctx.request, 'arena_remove', id + ':' + removed.join(','));
  return json({ ok: true, id: id, removed: removed, left: Object.keys(a.players || {}).length });
});
