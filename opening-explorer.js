/* openings.js — عارض الافتتاحيات: العب النقلات وشوف اسم الافتتاحية ورقم ECO وامتداداتها.
   بيعتمد على محرك الموقع نفسه (engine.js) وقاعدة أسماء الافتتاحيات المفتوحة (CC0). */
(function () {
  'use strict';
  var C = window.Chess, O = window.OPENINGS || [];
  if (!C || !O.length) return;

  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var AR = {
    "Sicilian Defense": "الدفاع الصقلي",
    "Ruy Lopez": "الافتتاحية الإسبانية",
    "French Defense": "الدفاع الفرنسي",
    "Queen's Gambit Declined": "غامبيت الوزير المرفوض",
    "Queen's Gambit Accepted": "غامبيت الوزير المقبول",
    "Queen's Gambit": "غامبيت الوزير",
    "Italian Game": "الافتتاحية الإيطالية",
    "English Opening": "الافتتاحية الإنجليزية",
    "King's Gambit Accepted": "غامبيت الملك المقبول",
    "King's Gambit Declined": "غامبيت الملك المرفوض",
    "King's Gambit": "غامبيت الملك",
    "King's Indian Defense": "الدفاع الهندي الملكي",
    "King's Indian Attack": "الهجوم الهندي الملكي",
    "Caro-Kann Defense": "الدفاع كارو-كان",
    "Nimzo-Indian Defense": "الدفاع نيمزوفيتش الهندي",
    "Queen's Pawn Game": "افتتاحية بيدق الوزير",
    "King's Pawn Game": "افتتاحية بيدق الملك",
    "King's Knight Opening": "افتتاحية فرس الملك",
    "Semi-Slav Defense": "الدفاع السلافي النصفي",
    "Slav Defense": "الدفاع السلافي",
    "Dutch Defense": "الدفاع الهولندي",
    "Benoni Defense": "الدفاع البنوني",
    "Grünfeld Defense": "دفاع جرونفيلد",
    "Neo-Grünfeld Defense": "دفاع جرونفيلد الجديد",
    "Queen's Indian Defense": "الدفاع الهندي الوزيري",
    "Indian Defense": "الدفاع الهندي",
    "Old Indian Defense": "الدفاع الهندي القديم",
    "Bogo-Indian Defense": "الدفاع بوغو الهندي",
    "Alekhine Defense": "دفاع أليخين",
    "Scotch Game": "الافتتاحية الإسكتلندية",
    "Petrov's Defense": "الدفاع الروسي",
    "Four Knights Game": "لعبة الفرسان الأربعة",
    "Two Knights Defense": "دفاع الفرسان",
    "Zukertort Opening": "افتتاحية زوكرتورت",
    "Scandinavian Defense": "الدفاع الإسكندنافي",
    "Philidor Defense": "دفاع فيليدور",
    "Nimzowitsch Defense": "دفاع نيمزوفيتش",
    "Nimzo-Larsen Attack": "هجوم نيمزوفيتش-لارسن",
    "Réti Opening": "افتتاحية ريتي",
    "Bishop's Opening": "افتتاحية الفيل",
    "Vienna Game": "افتتاحية فيينا",
    "Modern Defense": "الدفاع الحديث",
    "Van Geet Opening": "افتتاحية فان خيت",
    "Pterodactyl Defense": "دفاع التيروداكتيل",
    "Catalan Opening": "الافتتاحية الكاتالونية",
    "Bird Opening": "افتتاحية بيرد",
    "Pirc Defense": "دفاع بيرك",
    "Tarrasch Defense": "دفاع تاراش",
    "Semi-Tarrasch Defense": "دفاع تاراش النصفي",
    "Polish Opening": "الافتتاحية البولندية",
    "Blackmar-Diemer Gambit": "غامبيت بلاكمار-ديمر",
    "Blackmar-Diemer Gambit Accepted": "غامبيت بلاكمار-ديمر المقبول",
    "Grob Opening": "افتتاحية جروب",
    "Hungarian Opening": "الافتتاحية المجرية",
    "Center Game": "لعبة المركز",
    "Latvian Gambit": "الغامبيت اللاتفي",
    "Latvian Gambit Accepted": "الغامبيت اللاتفي المقبول",
    "Ponziani Opening": "افتتاحية بونزياتي",
    "Trompowsky Attack": "هجوم ترومبوفسكي",
    "Benko Gambit": "غامبيت بنكو",
    "Benko Gambit Accepted": "غامبيت بنكو المقبول",
    "Kádas Opening": "افتتاحية كاداس",
    "Englund Gambit": "غامبيت إنغلوند",
    "Amar Opening": "افتتاحية عمار",
    "Anderssen's Opening": "افتتاحية أندرسن",
    "Barnes Opening": "افتتاحية بارنز",
    "Clemenz Opening": "افتتاحية كليمنز",
    "Budapest Gambit": "غامبيت بودابست",
    "Albin Countergambit": "غامبيت ألبين المضاد",
    "Evans Gambit": "غامبيت إيفانز",
    "Danish Gambit": "الغامبيت الدنماركي",
    "Giuoco Piano": "جوكو بيانو",
    "Marshall Attack": "هجوم مارشال",
    "Colle System": "نظام كول",
    "London System": "نظام لندن",
    "Chigorin Defense": "دفاع تشيغورين",
    "Blumenfeld Gambit": "غامبيت بلومينفيلد",
    "Torre Attack": "هجوم توري",
    "Veresov Attack": "هجوم فيريسوف",
    "Owen Defense": "دفاع أوين",
    "St. George Defense": "دفاع القديس جورج",
    "Ware Opening": "افتتاحية وير",
    "Blumenfeld Countergambit": "غامبيت بلومينفيلد",
    "Elephant Gambit": "غامبيت الفيل",
    "Three Knights Opening": "افتتاحية الفرسان الثلاثة",
    "Danish Gambit Accepted": "الغامبيت الدنماركي المقبول",
    "Englund Gambit Declined": "غامبيت إنغلوند المرفوض",
    "Semi-Slav Defense Accepted": "الدفاع السلافي النصفي المقبول",
    "Richter-Veresov Attack": "هجوم ريختر-فيريسوف",
    "King's Pawn Opening": "افتتاحية بيدق الملك",
    "Polish Defense": "الدفاع البولندي",
    "Mikenas Defense": "دفاع ميكيناس",
    "Saragossa Opening": "افتتاحية ساراغوسا",
    "Portuguese Opening": "الافتتاحية البرتغالية",
    "Valencia Opening": "افتتاحية فالنسيا",
    "Mieses Opening": "افتتاحية ميزس",
  };
  /* الأسماء العربية: بنجرّب الاسم الكامل، وبعده الجزء الأخص (بعد آخر نقطتين)،
     وبعده الأساس قبل الفاصلة، وأخيرًا عائلة الافتتاحية قبل أول نقطتين.
     الباقي بيفضل إنجليزي زي ما هو — مفيش ترجمة حرفية لأي اسم. */
  function arName(en) {
    if (AR[en]) return AR[en];
    var ci = en.indexOf(',');
    if (ci > 0) {
      var base = en.slice(0, ci);
      if (AR[base]) return AR[base] + en.slice(ci);
    }
    var li = en.lastIndexOf(':');
    if (li > 0) {
      var seg = en.slice(li + 1).replace(/^\s+/, '');
      var c2 = seg.indexOf(',');
      var head = c2 > 0 ? seg.slice(0, c2) : seg;
      if (AR[head]) return AR[head] + seg.slice(head.length);
    }
    var fi = en.indexOf(':');
    if (fi > 0 && AR[en.slice(0, fi)]) return AR[en.slice(0, fi)] + en.slice(fi);
    return en;
  }

  var pos, line, board, sel, targets, last;

  function uciOf(m) { return C.sqName(m.from) + C.sqName(m.to) + (m.promo ? m.promo : ''); }

  function matches(prefix) {
    var out = [], i;
    for (i = 0; i < O.length; i++) {
      var u = O[i][2];
      if (u === prefix) out.push(O[i]);
      else if (u.indexOf(prefix + ' ') === 0 && prefix) out.push(O[i]);
    }
    return out;
  }

  function paint() {
    board.render(pos, {
      sel: sel, targets: targets || [],
      lastFrom: last ? last.from : null, lastTo: last ? last.to : null
    });
    var prefix = line.join(' ');
    var exact = null, deeper = [], i;
    for (i = 0; i < O.length; i++) {
      var u = O[i][2];
      if (prefix === '') { deeper.push(O[i]); continue; }
      if (u === prefix) exact = O[i];
      else if (u.indexOf(prefix + ' ') === 0) deeper.push(O[i]);
    }
    deeper.sort(function (a, b) { return a[2].length - b[2].length; });
    var now = document.getElementById('oNow'), eco = document.getElementById('oEco');
    if (now) now.textContent = prefix === '' ? 'الموقف الابتدائي'
      : (exact ? arName(exact[1]) : (deeper.length ? 'من ' + arName(deeper[0][1].split(':')[0]) : 'موقف مش معروف في القاعدة'));
    if (eco) eco.textContent = prefix === '' ? '—' : (exact ? exact[0] : (deeper.length ? deeper[0][0] : '—'));
    var nx = document.getElementById('oNext');
    if (nx) {
      if (!deeper.length) { nx.innerHTML = '<p class="small muted">مفيش امتدادات مسجّلة بعد كده في القاعدة.</p>'; }
      else {
        nx.innerHTML = '<p class="small muted" style="margin:0 0 6px">' + (prefix ? 'الامتدادات من الموضع ده:' : 'أشهر بدايات الافتتاحيات:') + '</p>'
          + deeper.slice(0, 8).map(function (o) {
            return '<a class="o-row" href="#" data-uci="' + esc(o[2]) + '"><b>' + esc(arName(o[1])) + '</b><span class="small muted latin-num" dir="ltr">' + esc(o[0]) + '</span></a>';
          }).join('');
      }
    }
    var mv = document.getElementById('oMoves');
    if (mv) mv.textContent = line.length ? line.join(' ') : '—';
  }

  function apply(uciLine) {
    pos = C.parseFEN(C.START); line = []; last = null; sel = null; targets = [];
    var ms = uciLine ? uciLine.split(' ') : [];
    for (var i = 0; i < ms.length; i++) {
      var u = ms[i], from = C.sqIndex(u.slice(0, 2)), to = C.sqIndex(u.slice(2, 4));
      var cand = C.movesFrom(pos, from).filter(function (m) { return m.to === to; });
      if (!cand.length) break;
      var m2 = cand[0];
      pos = C.makeMove(pos, m2);
      last = { from: from, to: to };
      line.push(u);
    }
    paint();
  }

  function onSquare(i) {
    if (sel !== null && targets && targets.indexOf(i) >= 0) {
      var cand = C.movesFrom(pos, sel).filter(function (m) { return m.to === i; });
      if (cand.length) {
        var mv = cand[0];
        for (var k = 0; k < cand.length; k++) if (cand[k].promo === 'q') mv = cand[k];
        var u = uciOf(mv);
        pos = C.makeMove(pos, mv);
        last = { from: mv.from, to: mv.to };
        line.push(u);
        sel = null; targets = [];
        paint();
        return;
      }
    }
    var piece = pos.b[i];
    if (piece && piece.c === pos.turn) {
      sel = i;
      targets = C.movesFrom(pos, i).map(function (m) { return m.to; });
    } else { sel = null; targets = []; }
    paint();
  }

  function boot() {
    var el = document.getElementById('board');
    if (!el) return;
    board = new C.Board(el);
    pos = C.parseFEN(C.START); line = []; sel = null; targets = []; last = null;
    el.addEventListener('click', function (e) {
      var d = e.target.closest ? e.target.closest('.sq') : null;
      if (d) onSquare(parseInt(d.dataset.sq, 10));
    });
    var undo = document.getElementById('oUndo');
    if (undo) undo.addEventListener('click', function () {
      if (!line.length) return;
      apply(line.slice(0, -1).join(' '));
    });
    var reset = document.getElementById('oReset');
    if (reset) reset.addEventListener('click', function () { apply(''); });
    var nx = document.getElementById('oNext');
    if (nx) nx.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-uci]') : null;
      if (!a) return;
      e.preventDefault();
      apply(a.getAttribute('data-uci'));
    });
    var q = document.getElementById('oSearch');
    var res = document.getElementById('oResults');
    if (q && res) q.addEventListener('input', function () {
      var v = q.value.trim().toLowerCase();
      if (v.length < 2) { res.innerHTML = ''; return; }
      var hits = [], i;
      for (i = 0; i < O.length && hits.length < 20; i++) {
        if (O[i][1].toLowerCase().indexOf(v) >= 0 || O[i][0].toLowerCase() === v) hits.push(O[i]);
      }
      res.innerHTML = hits.length
        ? hits.map(function (o) { return '<a class="o-row" href="#" data-uci="' + esc(o[2]) + '"><b>' + esc(arName(o[1])) + '</b><span class="small muted latin-num" dir="ltr">' + esc(o[0]) + '</span></a>'; }).join('')
        : '<p class="small muted">مفيش افتتاحية بالاسم ده.</p>';
    });
    if (res) res.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-uci]') : null;
      if (!a) return;
      e.preventDefault();
      apply(a.getAttribute('data-uci'));
      var w = document.getElementById('oNow');
      if (w && w.scrollIntoView) w.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
    paint();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
