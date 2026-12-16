/* rating.js — Elo bookkeeping and the leaderboard snapshot kept in KV. */
import { getJson, putJson, bump } from './store.js';
import { eloDelta } from './util.js';

const LB_KEY = 'lb:list';

export async function lbUpsert(env, u) {
  const list = await getJson(env, LB_KEY, []);
  const arr = Array.isArray(list) ? list : [];
  const row = {
    username: u.username,
    rating: u.rating || 1200,
    avatar: u.avatar || 0,
    country: u.country || '',
    games_played: u.games || 0,
    puzzles_solved: u.puzzles || 0
  };
  const i = arr.findIndex(function (r) { return String(r.username).toLowerCase() === String(u.username).toLowerCase(); });
  if (i >= 0) arr[i] = row; else arr.push(row);
  arr.sort(function (a, b) { return (b.rating || 0) - (a.rating || 0); });
  await putJson(env, LB_KEY, arr.slice(0, 50));
}

export async function addGame(env, key, u, info) {
  const before = u.rating || 1200;
  const score = info.outcome === 'win' ? 1 : info.outcome === 'loss' ? 0 : 0.5;
  const delta = eloDelta(before, info.oppRating, score, info.k || 24);
  const after = Math.max(400, before + delta);

  u.rating = after;
  u.games = (u.games || 0) + 1;
  if (info.outcome === 'win') u.wins = (u.wins || 0) + 1;
  else if (info.outcome === 'loss') u.losses = (u.losses || 0) + 1;
  else u.draws = (u.draws || 0) + 1;
  u.updated_at = Math.floor(Date.now() / 1000);

  const entry = {
    outcome: info.outcome,
    opp_label: info.oppLabel,
    plies: info.plies || 0,
    time_control: info.timeControl || '',
    rating_before: before,
    rating_after: after,
    created_at: u.updated_at
  };
  const glist = await getJson(env, 'glist:' + key, []);
  const arr = Array.isArray(glist) ? glist : [];
  arr.unshift(entry);
  await putJson(env, 'glist:' + key, arr.slice(0, 40));
  await putJson(env, 'u:' + key, u);
  await lbUpsert(env, u);
  await bump(env, 'c:games:total');
  return { rating: after, delta: after - before, entry: entry };
}
