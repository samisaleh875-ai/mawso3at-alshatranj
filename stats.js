/* stats.js — صفحة الإحصاءات: بترجّع أرقام مجمّعة من /api/stats (من غير أي بيانات شخصية). */
(function () {
  'use strict';
  var ar = (document.documentElement.lang || 'ar').slice(0, 2) === 'ar';
  function fmt(n) { try { return Number(n || 0).toLocaleString(ar ? 'ar-EG-u-nu-latn' : 'en'); } catch (e) { return String(n || 0); } }
  function put(id, v) { var el = document.getElementById(id); if (el) el.textContent = v; }
  (window.cachedJson ? window.cachedJson('/api/stats', 60000) : fetch('/api/stats', { cache: 'no-store' }).then(function (r) { return r.json(); }))
    .then(function (d) {
      if (!d || d.error) return;
      put('stVisToday', fmt(d.views && d.views.today));
      put('stVisTotal', fmt(d.views && d.views.total));
      put('stDlTotal', fmt(d.downloads && d.downloads.total));
      put('stAccounts', fmt(d.accounts));
      put('stGames', fmt(d.games));
      put('stCountries', fmt(d.countries));
      var w = document.getElementById('stWhen');
      if (w) {
        try { w.textContent = new Date().toLocaleString(ar ? 'ar-EG-u-nu-latn' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' }); }
        catch (e) { w.textContent = new Date().toISOString().slice(0, 16).replace('T', ' '); }
      }
    })
    .catch(function () {});
})();
