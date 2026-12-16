import { json } from '../_lib/util.js';
import { getJson } from '../_lib/store.js';

export const onRequest = async function (ctx) {
  const list = await getJson(ctx.env, 'lb:list', []);
  return json({ ok: true, players: Array.isArray(list) ? list : [] });
};
