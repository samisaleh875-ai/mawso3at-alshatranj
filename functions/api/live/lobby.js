import { json } from '../../_lib/util.js';
import { indexRead } from '../../_lib/live.js';

export const onRequest = async function (ctx) {
  const list = await indexRead(ctx.env);
  const waiting = list.filter(function (r) { return r.status === 'waiting'; });
  const playing = list.filter(function (r) { return r.status === 'playing'; });
  return json({
    ok: true,
    online: playing.length * 2 + waiting.length,
    playing: playing.length,
    queued: waiting.length,
    challenges: waiting.slice(0, 30).map(function (r) {
      return { code: r.code, name: r.name, minutes: r.minutes, inc: r.inc };
    })
  });
};
