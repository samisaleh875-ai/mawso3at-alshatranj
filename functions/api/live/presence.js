import { json, fail, readJson, clean } from '../../_lib/util.js';
import { session } from '../../_lib/auth.js';
import { touch } from '../../_lib/presence.js';

export const onRequest = async function (ctx) {
  const { request, env } = ctx;
  if (request.method !== 'POST') return fail('method', 'POST only', 405);
  const b = await readJson(request);
  const cid = clean(b.cid, 40);
  if (!cid) return fail('cid', 'مفيش تعريف للاعب.');
  const s = await session(request, env);
  const name = (s && s.user && s.user.username) || clean(b.name, 24) || 'لاعب';
  const online = await touch(env, cid, name);
  return json({ ok: true, online: online });
};
