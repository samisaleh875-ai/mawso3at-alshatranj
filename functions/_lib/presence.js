/* presence.js — مين فاتح الموقع دلوقتي فعلًا.
   كل متصفح بيبعت نبضة كل ٣٠ ثانية، واللاعب بيتحسب متصل لو نبضه في آخر دقيقة ونص.
   القايمة كلها في مفتاح واحد عشان العدّاد يتقري بقراءة واحدة. */
import { getJson, putJson } from './store.js';

const KEY = 'presence:list';
const TTL = 90 * 1000;
const CAP = 300;

function fresh(list, now) {
  return (Array.isArray(list) ? list : []).filter(function (r) {
    return r && r.cid && (now - (r.at || 0)) < TTL;
  });
}

export async function touch(env, cid, name) {
  if (!cid) return 0;
  const now = Date.now();
  const list = fresh(await getJson(env, KEY, []), now);
  const item = { cid: String(cid), n: String(name || '').slice(0, 24), at: now };
  const i = list.findIndex(function (r) { return r.cid === item.cid; });
  if (i >= 0) list[i] = item; else list.unshift(item);
  const out = list.slice(0, CAP);
  await putJson(env, KEY, out, { ttl: 3600 });
  return out.length;
}

export async function count(env) {
  const now = Date.now();
  return fresh(await getJson(env, KEY, []), now).length;
}
