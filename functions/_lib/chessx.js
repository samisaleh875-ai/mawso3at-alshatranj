/* chessx.js — server-side chess helpers built on the site's own rules engine
   (functions/_lib/engine.js is a copy of the site's engine.js: same rules the
   browser plays by, so the server and the client never disagree). */
import './engine.js';

export const C = globalThis.Chess;
export const START = C.START;

export function fenOf(p) {
  const rows = [];
  for (let r = 0; r < 8; r++) {
    let s = '';
    let empty = 0;
    for (let f = 0; f < 8; f++) {
      const pc = p.b[r * 8 + f];
      if (!pc) { empty++; continue; }
      if (empty) { s += String(empty); empty = 0; }
      s += pc.c === 'w' ? pc.t.toUpperCase() : pc.t;
    }
    if (empty) s += String(empty);
    rows.push(s);
  }
  const cast = (p.castling && p.castling !== '') ? p.castling : '-';
  const ep = (p.ep === null || p.ep === undefined) ? '-' : C.sqName(p.ep);
  return rows.join('/') + ' ' + p.turn + ' ' + cast + ' ' + ep + ' ' + (p.half || 0) + ' ' + (p.full || 1);
}

export function uci(mv) {
  return C.sqName(mv.from) + C.sqName(mv.to) + (mv.promo || '');
}

/* find the legal move the client asked for */
export function findMove(pos, fromName, toName, promo) {
  const from = C.sqIndex(fromName);
  const to = C.sqIndex(toName);
  const cand = C.movesFrom(pos, from).filter(function (m) { return m.to === to; });
  if (!cand.length) return null;
  const plain = cand.filter(function (m) { return !m.promo; });
  if (plain.length) return plain[0];
  const want = String(promo || 'q').toLowerCase();
  return cand.filter(function (m) { return m.promo === want; })[0] || cand[0];
}

/* mate / stalemate detection after a move */
export function gameOver(pos) {
  const legal = C.legalMoves(pos);
  if (legal.length) return { over: false, moves: legal.length };
  if (C.inCheck(pos)) return { over: true, reason: 'mate', winner: pos.turn === 'w' ? 'b' : 'w' };
  return { over: true, reason: 'stalemate', winner: null };
}

/* --- standard algebraic notation, needed to replay PGN from the live source --- */
function sanCore(pos, mv, moves) {
  const piece = pos.b[mv.from];
  const to = C.sqName(mv.to);
  if (mv.castle) return mv.castle === 'k' ? 'O-O' : 'O-O-O';
  if (piece.t === 'p') {
    let s = '';
    if (pos.b[mv.to] || mv.ep) s += C.sqName(mv.from)[0] + 'x';
    s += to;
    if (mv.promo) s += '=' + mv.promo.toUpperCase();
    return s;
  }
  let s = piece.t.toUpperCase();
  const rivals = moves.filter(function (m) {
    if (m.from === mv.from || m.to !== mv.to) return false;
    const q = pos.b[m.from];
    return q && q.t === piece.t;
  });
  if (rivals.length) {
    const sameFile = rivals.some(function (m) { return m.from % 8 === mv.from % 8; });
    const sameRank = rivals.some(function (m) { return Math.floor(m.from / 8) === Math.floor(mv.from / 8); });
    if (!sameFile) s += C.sqName(mv.from)[0];
    else if (!sameRank) s += C.sqName(mv.from)[1];
    else s += C.sqName(mv.from);
  }
  if (pos.b[mv.to]) s += 'x';
  return s + to;
}

export function sanOf(pos, mv) {
  const moves = C.legalMoves(pos);
  let s = sanCore(pos, mv, moves);
  const after = C.makeMove(pos, mv);
  if (C.inCheck(after)) s += C.legalMoves(after).length ? '+' : '#';
  return s;
}

export function parseSan(pos, token) {
  const want = String(token).replace(/[+#!?]+/g, '');
  const moves = C.legalMoves(pos);
  for (let i = 0; i < moves.length; i++) {
    if (sanCore(pos, moves[i], moves) === want) return moves[i];
  }
  return null;
}

/* replay movetext (SAN, space separated, no numbers needed) from the start position */
export function replay(movesText, startFen) {
  let pos = C.parseFEN(startFen || START);
  const out = [];
  const tokens = String(movesText || '')
    .replace(/\{[^}]*\}/g, ' ')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\$\d+/g, ' ')
    .replace(/\d+\.(\.\.)?/g, ' ')
    .replace(/(1-0|0-1|1\/2-1\/2|\*)/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  for (let i = 0; i < tokens.length; i++) {
    const mv = parseSan(pos, tokens[i]);
    if (!mv) return { ok: false, fen: fenOf(pos), moves: out, failedAt: i };
    pos = C.makeMove(pos, mv);
    out.push(uci(mv));
  }
  return { ok: true, fen: fenOf(pos), moves: out };
}
