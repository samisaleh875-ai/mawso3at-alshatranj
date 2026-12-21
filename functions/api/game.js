import { json, fail, readJson, int, clean, cairoDay } from '../_lib/util.js';
import { session } from '../_lib/auth.js';
import { getNum, bump } from '../_lib/store.js';
import { addGame } from '../_lib/rating.js';

export const onRequest = async function (ctx) {
  const { request, env } = ctx;
  if (request.method !== 'POST') return fail('method', 'POST only', 405);
  const s = await session(request, env);
  if (!s) return fail('auth', 'لازم تدخل بحسابك الأول.', 401);
  const b = await readJson(request);
  /* مسار الكمبيوتر بس. أي طلب جاي من غرفة لاعبين بيترفض تقييمه — الغرف بتتحسب
     على السيرفر في liveRate.js، ومباراة فيها ضيف غير مسجّل مش بتتحسب خالص. */
  if (b && (b.code || b.room || b.vs === 'human')) return json({ ok: true, counted: false });
  const outcome = b.outcome === 'win' ? 'win' : b.outcome === 'loss' ? 'loss' : 'draw';
  const plies = int(b.plies, 0, 600, 0);
  if (plies < 6) return json({ ok: true, counted: false });
  const level = int(b.level, 1, 20, 1);
  const day = cairoDay();
  const capKey = 'gc:' + s.key + ':' + day;
  const played = await getNum(env, capKey);
  if (played >= 60) return json({ ok: true, counted: false });
  await bump(env, capKey, 1, 86400 * 2);
  const res = await addGame(env, s.key, s.user, {
    outcome: outcome,
    oppRating: 600 + level * 100,
    oppLabel: 'الحاسب — مستوى ' + level,
    plies: plies,
    timeControl: clean(b.tc, 20),
    k: 24
  });
  return json({ ok: true, counted: true, rating: res.rating, delta: res.delta });
};
