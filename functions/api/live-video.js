/* /api/live-video — we never embed a channel that is not the official one.
   The page shows the official FIDE channel link; this endpoint only reports
   whether a stream id is configured (none is pinned today). */
import { json } from '../_lib/util.js';
import { getJson } from '../_lib/store.js';

export const onRequest = async function (ctx) {
  const pinned = await getJson(ctx.env, 'livevideo', null);
  if (pinned && pinned.id) {
    return json({ ok: true, id: String(pinned.id), provisional: false, official: true });
  }
  return json({ ok: true, id: '', provisional: true, official: true, channel: 'https://www.youtube.com/@FIDE_chess/live' });
};
