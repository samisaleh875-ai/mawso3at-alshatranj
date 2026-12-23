/* vip-stats.js — إحصائيات متقدمة من ملخصات مراجعات المستخدم (محفوظة على جهازه). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]vip=1/.test(location.search)) window.SCVipOverride = true;

  function hist() {
    try { var a = JSON.parse(localStorage.getItem('sc_rev_hist') || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  function accOf(rec) {
    var ok = 0, n = 0;
    (rec.rows || []).forEach(function (r) { n++; if (r[3] < 50) ok++; });
    return n ? Math.round(100 * ok / n) : 0;
  }
  function arNum(x) { return String(x).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }

  function render() {
    var H = hist();
    var locked = !(window.SCVipOverride === true || (window.SCAuth && window.SCAuth.user && window.SCAuth.user.vip));
    var body = $('vsBody'), empty = $('vsEmpty'), lock = $('vsLock');
    if (!H.length) { empty.hidden = false; body.hidden = true; lock.hidden = true; return; }
    empty.hidden = true;
    if (locked) { lock.hidden = false; body.hidden = true; return; }
    lock.hidden = true; body.hidden = false;

    /* بطاقات الملخص */
    var accs = H.map(accOf).filter(function (x) { return x > 0; });
    var avgAcc = accs.length ? Math.round(accs.reduce(function (a, b) { return a + b; }, 0) / accs.length) : 0;
    var blunders = 0, mistakes = 0, inaccs = 0, games = H.length;
    H.forEach(function (rec) {
      (rec.rows || []).forEach(function (r) {
        if (r[2] === 'blunder') blunders++;
        else if (r[2] === 'mistake') mistakes++;
        else if (r[2] === 'inacc') inaccs++;
      });
    });
    $('vsCards').innerHTML =
      card('مباريات متراجعة', arNum(games)) +
      card('متوسط الدقة', arNum(avgAcc) + '٪') +
      card('أخطاء فادحة', arNum(blunders)) +
      card('أخطاء', arNum(mistakes)) +
      card('عدم دقة', arNum(inaccs));

    /* رسم تطور الدقة (من الأقدم للأحدث) */
    var pts = accs.slice().reverse();
    if (pts.length > 1) {
      var W = 320, Hh = 120, step = W / (pts.length - 1);
      var path = pts.map(function (v, i) { return (i * step).toFixed(1) + ',' + (Hh - (v / 100) * (Hh - 12) - 6).toFixed(1); }).join(' ');
      $('vsChart').innerHTML = '<svg viewBox="0 0 ' + W + ' ' + Hh + '" preserveAspectRatio="none" role="img" aria-label="تطور الدقة">' +
        '<line x1="0" y1="' + (Hh - 6) + '" x2="' + W + '" y2="' + (Hh - 6) + '" stroke="#23414c" stroke-width="1"/>' +
        '<polyline fill="none" stroke="#e0b552" stroke-width="2.5" points="' + path + '"/></svg>';
      $('vsChart').hidden = false;
    } else { $('vsChart').hidden = true; }

    /* أنواع الأخطاء: اللي ضيّع قطع مقابل غلط بدون خسارة قطعة */
    var tookPiece = 0, quiet = 0;
    H.forEach(function (rec) {
      (rec.rows || []).forEach(function (r) {
        if (r[2] === 'blunder' || r[2] === 'mistake') { if (r[4]) tookPiece++; else quiet++; }
      });
    });
    $('vsTypes').innerHTML = '<ul class="checks">' +
      '<li><b>' + arNum(tookPiece) + '</b> خطأ ضيّع قطعة أو سمح بتبادل خسران (الخصم عنده أخذ متاح).</li>' +
      '<li><b>' + arNum(quiet) + '</b> خطأ موضعي — مفيش قطعة اتاخدت في النقلة نفسها.</li>' +
      '</ul>';

    /* المراحل: افتتاح (١–٢٠) · وسط (٢١–٦٠) · نهاية (٦١+) */
    var ph = [0, 0, 0];
    H.forEach(function (rec) {
      (rec.rows || []).forEach(function (r) {
        if (r[2] !== 'blunder' && r[2] !== 'mistake' && r[2] !== 'inacc') return;
        var ply = r[0];
        if (ply <= 20) ph[0]++; else if (ply <= 60) ph[1]++; else ph[2]++;
      });
    });
    $('vsPhases').innerHTML = '<ul class="checks">' +
      '<li><b>' + arNum(ph[0]) + '</b> في الافتتاح (أول ٢٠ نقلة).</li>' +
      '<li><b>' + arNum(ph[1]) + '</b> في وسط المباراة (٢١–٦٠).</li>' +
      '<li><b>' + arNum(ph[2]) + '</b> في النهاية (بعد ٦٠).</li></ul>';
  }
  function card(t, v) {
    return '<div class="rev-accbox"><span class="small muted">' + t + '</span><b>' + v + '</b></div>';
  }

  var clr = $('vsClear');
  if (clr) clr.addEventListener('click', function () {
    try { localStorage.removeItem('sc_rev_hist'); } catch (e) {}
    render();
  });

  if (window.SCAuth && window.SCAuth.ready && window.SCAuth.ready.then) window.SCAuth.ready.then(render);
  else setTimeout(render, 400);
  render();
})();
