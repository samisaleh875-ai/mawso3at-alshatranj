/* /api/live-board — «البطولة مباشر»: the board comes from the Lichess broadcast of
   the official FIDE event (the same PGN the official broadcast publishes), replayed
   with the site's own rules engine so the FEN is checked, not copied blindly. */
import { json } from '../_lib/util.js';
import { getJson } from '../_lib/store.js';
import { replay } from '../_lib/chessx.js';

const BASE = 'https://lichess.org';

function headersOf(block) {
  const out = {};
  const re = /\[(\w+)\s+"([^"]*)"\]/g;
  let m;
  while ((m = re.exec(block))) out[m[1]] = m[2];
  return out;
}

function movetextOf(block) {
  const i = block.lastIndexOf(']');
  return i >= 0 ? block.slice(i + 1) : '';
}

function games(pgn) {
  const out = [];
  const parts = String(pgn || '').split(/(?=\[Event\s)/);
  for (let i = 0; i < parts.length; i++) {
    const block = parts[i];
    if (block.indexOf('[Event') < 0) continue;
    out.push({ h: headersOf(block), text: movetextOf(block) });
  }
  return out;
}

async function pgn(roundId) {
  const r = await fetch(BASE + '/api/broadcast/round/' + roundId + '.pgn', { cf: { cacheTtl: 20 } });
  if (!r.ok) return '';
  return await r.text();
}

async function findRound(env) {
  const fixed = await getJson(env, 'liveboard:round', null);
  if (fixed && fixed.round) return fixed.round;
  try {
    const r = await fetch(BASE + '/api/broadcast?nb=30', {
      headers: { accept: 'application/x-ndjson' },
      cf: { cacheTtl: 60 }
    });
    if (!r.ok) return '';
    const text = await r.text();
    const now = Date.now();
    const cands = [];
    const lines = text.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      let d = null;
      try { d = JSON.parse(line); } catch (e) { continue; }
      const t = d && d.tour;
      if (!t) continue;
      const name = String(t.name || '');
      if (!/world championship|fide/i.test(name)) continue;
      const dates = t.dates || [];
      const running = dates.length === 2 && now >= dates[0] && now <= dates[1] + 86400000;
      cands.push({ running: running, start: dates[0] || 0, rounds: d.rounds || [] });
    }
    if (!cands.length) return '';
    cands.sort(function (a, b) {
      if (a.running !== b.running) return a.running ? -1 : 1;
      return b.start - a.start;
    });
    const rounds = cands[0].rounds || [];
    const last = rounds[rounds.length - 1];
    return last && last.id ? last.id : '';
  } catch (e) { return ''; }
}

/* ما يرميش ٥٠٠ أبدًا: لو فيتشر لـlichess وقع أو رمى استثناء، بنرجّع نفس شكل
   «مفيش بث» — الصفحة مش محتاجة تعرف إن ده خطأ سيرفر. */
export const onRequest = async function (ctx) {
  try {
    return await handle(ctx);
  } catch (e) {
    return new Response(JSON.stringify({
      ok: false, error: 'no_broadcast',
      message: 'مفيش بث شغال دلوقتي.', fetchedAt: new Date().toISOString()
    }), {
      status: 200,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=20' }
    });
  }
};

const handle = async function (ctx) {
  const { request, env } = ctx;
  const url = new URL(request.url);
  const asked = (url.searchParams.get('round') || '').replace(/[^A-Za-z0-9]/g, '');

  const cache = (typeof caches !== 'undefined' && caches.default) ? caches.default : null;
  const cacheKey = new Request('https://mawso3at-alshatranj.pages.dev/__cache/live-board?r=' + (asked || 'auto'), { method: 'GET' });
  if (cache) {
    const hit = await cache.match(cacheKey);
    if (hit) return hit;
  }

  const roundId = asked.length === 8 ? asked : await findRound(env);
  let body = { ok: false, error: 'no_broadcast', message: 'مفيش بث شغال دلوقتي.', fetchedAt: new Date().toISOString() };
  if (roundId) {
    const text = await pgn(roundId);
    const list = games(text);
    const g = list[list.length - 1];
    if (g) {
      const startFen = g.h.FEN || undefined;
      const res = replay(g.text, startFen);
      const m = /(\d+)/.exec(String(g.h.Round || ''));
      body = {
        ok: true,
        fen: res.fen,
        moves: res.moves,
        round: g.h.Round ? (/(\d+)/.test(g.h.Round) ? 'Game ' + /(\d+)/.exec(g.h.Round)[1] : g.h.Round) : '',
        white: g.h.White || '',
        black: g.h.Black || '',
        result: g.h.Result || '*',
        live: (g.h.Result || '*') === '*' && res.moves.length > 0,
        roundId: roundId,
        url: g.h.BroadcastURL || '',
        fetchedAt: new Date().toISOString()
      };
    }
  }
  const resp = new Response(JSON.stringify(body), {
    status: 200,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'public, max-age=20'
    }
  });
  if (cache) { try { ctx.waitUntil(cache.put(cacheKey, resp.clone())); } catch (e) {} }
  return resp;
};
