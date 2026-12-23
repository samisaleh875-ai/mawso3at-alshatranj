/* sf-review.js — تحليل المباريات بمحرك Stockfish داخل المتصفح.
   مفيش سيرفر ومفيش مفتاح: المحرك WASM بيتحمّل من /sf/ وبيشتغل في worker على جهاز الزائر.
   الرخصة GPL-3.0 — النص في /sf/COPYING.txt */
(function (global) {
  'use strict';

  var SFILE = '/sf/stockfish-18-lite-single.js';
  var MATE = 100000;

  /* ---------- أسماء القطع بالعربي ---------- */
  var PIECE_AR = { p: 'البيدق', n: 'الحصان', b: 'الفيل', r: 'القلعة', q: 'الوزير', k: 'الملك' };
  var PIECE_TAKEN = { p: 'بيدق', n: 'حصان', b: 'فيل', r: 'قلعة', q: 'وزير', k: 'ملك' };

  function sqName(i) {
    if (typeof i === 'string') return i;
    var f = 'abcdefgh'[i % 8], r = 8 - Math.floor(i / 8);
    return f + r;
  }

  /* ---------- محرك ---------- */
  function Engine() {
    var self = this;
    this.w = null;
    this.handlers = [];
    this.chain = Promise.resolve();
    this.ready = false;
    this.broken = false;
  }

  Engine.prototype.start = function () {
    var self = this;
    if (this.w || this.broken) return Promise.resolve(this.ready);
    try {
      this.w = new Worker(SFILE);
    } catch (e) {
      this.broken = true;
      return Promise.resolve(false);
    }
    this.w.onmessage = function (e) {
      var l = typeof e.data === 'string' ? e.data : (e.data && e.data.data) || '';
      if (!l) return;
      for (var i = self.handlers.length - 1; i >= 0; i--) {
        if (self.handlers[i](l)) self.handlers.splice(i, 1);
      }
    };
    this.w.onerror = function () { self.broken = true; self.ready = false; };
    return new Promise(function (res) {
      var t = setTimeout(function () { self.broken = true; res(false); }, 90000);
      self.handlers.push(function (l) {
        if (l.indexOf('uciok') === 0) { clearTimeout(t); self.ready = true; res(true); return true; }
        return false;
      });
      self.w.postMessage('uci');
    }).then(function (ok) {
      if (!ok) return false;
      self.w.postMessage('setoption name Threads value 1');
      self.w.postMessage('setoption name Hash value 32');
      return new Promise(function (res) {
        var t = setTimeout(function () { res(false); }, 20000);
        self.handlers.push(function (l) {
          if (l.indexOf('readyok') === 0) { clearTimeout(t); res(true); return true; }
          return false;
        });
        self.w.postMessage('isready');
      });
    });
  };

  Engine.prototype.stop = function () { try { this.w && this.w.postMessage('stop'); } catch (e) {} };

  /* analyze(fen, {movetime, depth, multipv}) -> Promise<{best, lines:[{cp,mate,depth,pv}], depth}> */
  Engine.prototype.analyze = function (fen, opts) {
    var self = this;
    opts = opts || {};
    var job = function () {
      return new Promise(function (res) {
        if (!self.w || self.broken) { res(null); return; }
        var lines = {}, bestDepth = 0, done = false;
        var h = function (l) {
          if (l.indexOf('info ') === 0 && l.indexOf(' score ') > 0 && l.indexOf('bound') < 0 && l.indexOf(' pv ') > 0) {
            var mp = /multipv (\d+)/.exec(l), cp = /score cp (-?\d+)/.exec(l), md = /score mate (-?\d+)/.exec(l),
              dp = /depth (\d+)/.exec(l);
            var n = mp ? +mp[1] : 1;
            lines[n] = { cp: cp ? +cp[1] : null, mate: md ? +md[1] : null, depth: dp ? +dp[1] : 0,
              pv: l.split(' pv ')[1].trim().split(/\s+/) };
            if (dp && +dp[1] > bestDepth) bestDepth = +dp[1];
            return false;
          }
          if (l.indexOf('bestmove') === 0) {
            done = true;
            var arr = [];
            Object.keys(lines).forEach(function (k) { arr.push(lines[k]); });
            arr.sort(function (a, b) { return (a.cp == null ? 0 : 1) - (b.cp == null ? 0 : 1); });
            res({ best: l.split(/\s+/)[1], lines: arr, depth: bestDepth });
            return true;
          }
          return false;
        };
        self.handlers.push(h);
        if (opts.skill != null) self.w.postMessage('setoption name Skill Level value ' + opts.skill);
        self.w.postMessage('setoption name MultiPV value ' + (opts.multipv || 1));
        self.w.postMessage('position fen ' + fen);
        if (opts.depth) self.w.postMessage('go depth ' + opts.depth);
        else self.w.postMessage('go movetime ' + (opts.movetime || 150));
        if (done) self.handlers.splice(self.handlers.indexOf(h), 1);
      });
    };
    var p = this.chain.then(job, job);
    this.chain = p.catch(function () {});
    return p;
  };

  /* ---------- تحويل نتيجة المحرك لعدد سنتيمتر بيدق ---------- */
  function cpOf(line) {
    if (!line) return 0;
    if (line.mate != null) return (line.mate > 0 ? 1 : -1) * (MATE - Math.min(99, Math.abs(line.mate)) * 100);
    return line.cp || 0;
  }

  function clampCp(x) { return Math.max(-1500, Math.min(1500, x)); }

  /* ---------- وصف النقلة بالعربي ---------- */
  /* pos: موقف قبل النقلة (شكل engine.js) — uci: "e2e4" أو "e7e8q" */
  function describeMove(C, pos, uci) {
    if (!uci || uci.length < 4) return '';
    var from = uci.slice(0, 2), to = uci.slice(2, 4);
    var fi = C.sqIndex(from), ti = C.sqIndex(to);
    var piece = pos.b[fi];
    if (!piece) return '';
    var name = PIECE_AR[piece.t] || 'القطعة';
    var taken = pos.b[ti];
    var castling = (piece.t === 'k' && Math.abs((fi % 8) - (ti % 8)) > 1);
    if (castling) return (ti % 8 === 6) ? 'التبييت القصير (القلعة جنب الملك)' : 'التبييت الطويل (القلعة في الناحية التانية)';
    var F = '<span class="latin-num">' + from + '</span>';
    var T = '<span class="latin-num">' + to + '</span>';
    var s = name + ' من ' + F + ' إلى ' + T;
    if (taken) s = name + ' بياخد ' + (PIECE_TAKEN[taken.t] || 'قطعة') + ' على ' + T;
    if (uci.length > 4) {
      var promo = { q: 'وزير', r: 'قلعة', b: 'فيل', n: 'حصان' }[uci[4]] || 'وزير';
      s += ' ويترقّى ' + promo;
    }
    return s;
  }

  /* ---------- تصنيف النقلة ---------- */
  function classify(lossCp, isBest) {
    if (lossCp >= 250) return 'blunder';
    if (lossCp >= 120) return 'mistake';
    if (lossCp >= 50) return 'inacc';
    return isBest ? 'best' : 'good';
  }

  /* ---------- جملة الشرح بالعربي ---------- */
  function pawns(cp) {
    var v = Math.abs(cp) / 100;
    if (v >= 9) return 'قطعة كاملة';
    return v.toFixed(1).replace('.0', '');
  }

  /* info = {cls, lossCp, playedDesc, bestDesc, replyDesc, mover, bestIsCapture} */
  function explain(info) {
    var loss = info.lossCp || 0;
    var head = '';
    if (info.cls === 'blunder') head = 'خطأ فادح. ';
    else if (info.cls === 'mistake') head = 'خطأ. ';
    else if (info.cls === 'inacc') head = 'عدم دقة. ';
    else return '';
    var body = '';
    if (loss >= 900) body = 'النقلة دي بتضيّع الأفضلية كلها. ';
    else body = 'النقلة دي ضيّعت حوالي ' + pawns(loss) + ' نقطة. ';
    if (info.replyDesc) body += 'الخصم بعده بيلعب ' + info.replyDesc + '. ';
    if (info.bestDesc) body += 'الأنسب كان ' + info.bestDesc + '.';
    return head + body;
  }


  /* ---------- تحويل الموقف لـFEN (شكل engine.js) ---------- */
  function posToFen(pos) {
    var rows = [], r, f, empty;
    for (r = 0; r < 8; r++) {
      var row = '', n = 0;
      for (f = 0; f < 8; f++) {
        var p = pos.b[r * 8 + f];
        if (!p) { n++; continue; }
        if (n) { row += n; n = 0; }
        row += (p.c === 'w') ? p.t.toUpperCase() : p.t;
      }
      if (n) row += n;
      rows.push(row);
    }
    var cast = (typeof pos.castling === 'string' && /[KQkq]/.test(pos.castling)) ? pos.castling : '-';
    var ep = (pos.ep == null) ? '-' : sqName(pos.ep);
    return rows.join('/') + ' ' + (pos.turn === 'b' ? 'b' : 'w') + ' ' + cast + ' ' + ep + ' ' + (pos.half || 0) + ' ' + (pos.full || 1);
  }

  /* uci -> {from,to,promo} بأرقام المربعات زي engine.js */
  function uciToMove(C, uci) {
    if (!uci || uci.length < 4) return null;
    return { from: C.sqIndex(uci.slice(0, 2)), to: C.sqIndex(uci.slice(2, 4)), promo: uci.length > 4 ? uci[4] : null };
  }

  global.SFReview = {
    Engine: Engine,
    create: function () { return new Engine(); },
    cpOf: cpOf,
    clampCp: clampCp,
    describeMove: describeMove,
    classify: classify,
    explain: explain,
    sqName: sqName,
    posToFen: posToFen,
    uciToMove: uciToMove,
    MATE: MATE
  };
})(typeof window !== 'undefined' ? window : globalThis);
