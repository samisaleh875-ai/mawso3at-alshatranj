import { json, fail, readJson, clean, int, cairoDay, dayShift, eloDelta } from '../../_lib/util.js';
import { session } from '../../_lib/auth.js';
import { getJson, putJson } from '../../_lib/store.js';

function blank() {
  return { rating: 1200, total: 0, correct: 0, streak: 0, best: 0, last: '', days: {} };
}

export async function recordAttempt(env, key, u, opts) {
  const st = Object.assign(blank(), await getJson(env, 'pzstats:' + key, blank()));
  const id = String(opts.id || '').slice(0, 40);
  const solved = await getJson(env, 'pzsolved:' + key, []);
  const seen = Array.isArray(solved) ? solved : [];
  if (id && seen.indexOf(id) >= 0) {
    return { counted: false, rating: st.rating, streak: st.streak, best: st.best, total: st.total, correct: st.correct };
  }
  const ok = !!opts.ok;
  const prating = int(opts.prating, 400, 3200, 1500);
  const k = st.total < 30 ? 32 : 24;
  const delta = opts.noRate ? 0 : eloDelta(st.rating || 1200, prating, ok ? 1 : 0, k);
  st.rating = Math.max(400, (st.rating || 1200) + delta);
  st.total = (st.total || 0) + 1;
  if (ok) st.correct = (st.correct || 0) + 1;

  const day = cairoDay();
  if (!st.days || typeof st.days !== 'object') st.days = {};
  const d = st.days[day] || { n: 0, ok: 0 };
  d.n += 1;
  if (ok) d.ok += 1;
  st.days[day] = d;
  const keep = Object.keys(st.days).sort().slice(-30);
  const trimmed = {};
  keep.forEach(function (k2) { trimmed[k2] = st.days[k2]; });
  st.days = trimmed;

  if (ok) {
    if (st.last === day) { /* already counted today */ }
    else if (st.last === dayShift(day, -1)) st.streak = (st.streak || 0) + 1;
    else st.streak = 1;
    st.last = day;
  } else {
    st.streak = 0;
  }
  if ((st.streak || 0) > (st.best || 0)) st.best = st.streak;

  await putJson(env, 'pzstats:' + key, st);
  if (id) {
    seen.unshift(id);
    await putJson(env, 'pzsolved:' + key, seen.slice(0, 300));
  }
  if (ok) {
    u.puzzles = (u.puzzles || 0) + 1;
    await putJson(env, 'u:' + key, u);
    const plist = await getJson(env, 'plist:' + key, []);
    const arr = Array.isArray(plist) ? plist : [];
    arr.unshift({ puzzle_id: id, rating_gain: delta, solved_at: Math.floor(Date.now() / 1000) });
    await putJson(env, 'plist:' + key, arr.slice(0, 40));
  }
  return { counted: true, rating: st.rating, streak: st.streak, best: st.best, delta: delta, total: st.total, correct: st.correct };
}

export const onRequest = async function (ctx) {
  const { request, env } = ctx;
  if (request.method !== 'POST') return fail('method', 'POST only', 405);
  const s = await session(request, env);
  if (!s) return json({ ok: false, counted: false });
  const b = await readJson(request);
  const id = clean(b.id, 40);
  if (!id) return fail('missing', 'مفيش رقم لغز.');
  const res = await recordAttempt(env, s.key, s.user, {
    id: id, ok: !!b.ok, prating: b.prating, noRate: false
  });
  return json(Object.assign({ ok: true }, res));
};
