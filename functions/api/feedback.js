import { json, fail, readJson, clean, ipHash, randCode } from '../_lib/util.js';
import { getJson, putJson, getNum, bump } from '../_lib/store.js';

const KINDS = ['suggestion', 'bug', 'content', 'other'];

export const onRequest = async function (ctx) {
  const { request, env } = ctx;
  if (request.method !== 'POST') return fail('method', 'POST only', 405);
  const b = await readJson(request);
  const msg = clean(b.msg, 2000);
  if (msg.length < 5) return fail('msg', 'اكتب رسالة أطول شوية.');
  const ip = await ipHash(request);
  const rlKey = 'fbrl:' + ip.slice(0, 24);
  const hits = await getNum(env, rlKey);
  if (hits >= 6) return fail('rate', 'بعته كتير دلوقتي. جرّب تاني بعد ساعة.');
  await bump(env, rlKey, 1, 3600);

  const item = {
    id: 'F' + randCode(6),
    kind: KINDS.indexOf(String(b.kind)) >= 0 ? String(b.kind) : 'other',
    msg: msg,
    name: clean(b.name, 60),
    contact: clean(b.contact, 80),
    page: clean(b.page, 200),
    at: Date.now(),
    ip: ip.slice(0, 10)
  };
  const list = await getJson(env, 'fb:list', []);
  const arr = Array.isArray(list) ? list : [];
  arr.unshift(item);
  await putJson(env, 'fb:list', arr.slice(0, 300));
  return json({ ok: true, id: item.id });
};
