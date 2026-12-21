import { json, fail, readJson, clean } from '../../../_lib/util.js';
import { getJson, putJson, del } from '../../../_lib/store.js';
import { touch } from '../../../_lib/presence.js';

export const onRequest = async function (ctx) {
  const { request, env } = ctx;
  if (request.method !== 'POST') return fail('method', 'POST only', 405);
  const b = await readJson(request);
  const cid = clean(b.cid, 40);
  if (!cid) return json({ ok: true });
  /* the queue key depends on the time control, so we clear the controls the site offers */
  const tries = ['q:1+0','q:2+0','q:3+0','q:3+2','q:5+0','q:5+3','q:10+0','q:10+5','q:15+10','q:30+0'];
  for (let i = 0; i < tries.length; i++) {
    const list = await getJson(env, tries[i], []);
    if (!Array.isArray(list) || !list.length) continue;
    const rest = list.filter(function (q) { return q.cid !== cid; });
    if (rest.length !== list.length) await putJson(env, tries[i], rest, { ttl: 3600 });
  }
  await touch(env, cid, '', { queued: false });
  await del(env, 'match:' + cid);
  return json({ ok: true });
};
