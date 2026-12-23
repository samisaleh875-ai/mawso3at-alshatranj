/* tablebase.js — حكم النهاية من قاعدة lichess للأدوار الكاملة (≤٧ قطع) + أفضل نقلة. */
(function () {
  'use strict';
  var API = 'https://tablebase.lichess.ovh/standard';
  var EN = (document.documentElement.lang === 'en') || /^\/en(\/|$)/.test(location.pathname);
  function T(ar, en) { return EN ? ar === null ? en : en : ar; }
  var cache = {};

  function countPieces(fen) {
    var b = (fen || '').split(' ')[0] || '', n = 0;
    for (var i = 0; i < b.length; i++) { var c = b.charAt(i); if (/[a-zA-Z]/.test(c)) n++; }
    return n;
  }
  function turnName(fen) {
    var t = (fen || '').split(' ')[1] === 'b' ? 'black' : 'white';
    return t;
  }
  function ar(side) { return side === 'white' ? 'الأبيض' : 'الأسود'; }

  function render(el, d, fen) {
    var who = ar(turnName(fen));
    var other = turnName(fen) === 'white' ? 'الأسود' : 'الأبيض';
    var verdict, cls;
    if (d.checkmate) { verdict = 'كش مات — ' + who + ' كسب'; cls = 'win'; }
    else if (d.stalemate) { verdict = 'تعادل بالجمود (الملك مش بيتحرك ومش في كش)'; cls = 'draw'; }
    else if (d.insufficient_material) { verdict = 'تعادل — قطع مش كفاية للمات'; cls = 'draw'; }
    else if (d.category === 'win') { verdict = 'فوز لـ' + who + (d.dtm > 0 ? ' — مات في ' + d.dtm + ' نقلة' : ''); cls = 'win'; }
    else if (d.category === 'loss') { verdict = 'خسارة لـ' + who + ' — ' + other + ' بيكسب' + (d.dtm > 0 ? ' ومات في ' + d.dtm + ' نقلة' : ''); cls = 'loss'; }
    else { verdict = 'تعادل — مفيش طريق للفوز لو الطرف التاني لعب صح'; cls = 'draw'; }
    var best = d.moves && d.moves[0];
    var html = '<b>' + T('الحكم:', 'Verdict:') + '</b> <span class="tb-verdict">' + verdict + '</span>';
    if (best) {
      html += ' · <b>' + T('أفضل نقلة:', 'Best move:') + '</b> <span class="latin-num" dir="ltr">' + best.san + '</span>';
    }
    html += ' · <span class="tb-src">' + T('المصدر: قاعدة نهايات lichess (Syzygy)', 'Source: lichess tablebase (Syzygy)') + '</span>';
    el.innerHTML = html;
    el.className = 'eg-tb tb-' + cls;
  }

  function load(el) {
    var fen = el.getAttribute('data-tb-fen');
    if (!fen) return;
    if (countPieces(fen) > 7) {
      el.textContent = T('الحكم: القاعدة بتغطي لحد ٧ قطع بس.', 'Verdict: the tablebase covers up to 7 pieces.');
      el.className = 'eg-tb tb-na';
      return;
    }
    el.textContent = T('بنحسب الحكم من قاعدة النهايات…', 'Checking the tablebase…');
    el.className = 'eg-tb tb-load';
    if (cache[fen]) { render(el, cache[fen], fen); return; }
    fetch(API + '?fen=' + encodeURIComponent(fen), { cache: 'force-cache' })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function (d) { cache[fen] = d; render(el, d, fen); })
      .catch(function () {
        el.textContent = T('الحكم: تعذّر الوصول لقاعدة النهايات دلوقتي.', 'Verdict: the tablebase is unreachable right now.');
        el.className = 'eg-tb tb-na';
      });
  }

  window.Tablebase = { load: load, loadAll: function (root) {
    Array.prototype.forEach.call((root || document).querySelectorAll('.eg-tb[data-tb-fen]'), load);
  } };
  if (document.readyState !== 'loading') window.Tablebase.loadAll();
  else document.addEventListener('DOMContentLoaded', function () { window.Tablebase.loadAll(); });
})();
