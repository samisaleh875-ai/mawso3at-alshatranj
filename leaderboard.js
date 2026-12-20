/* leaderboard.js: لوحة الصدارة (أعلى 50 تقييم) */
(function () {
  'use strict';
  var SC = window.SCAuth, root = document.getElementById('lbRoot');
  if (!SC || !root) return;
  (window.cachedJson ? window.cachedJson('/api/leaderboard', 60000) : SC.api('/api/leaderboard')).then(function (r) {
    root.innerHTML = '';
    if (!r.players) { root.textContent = r.message || 'مش قادر أحمّل اللوحة دلوقتي.'; return; }
    if (!r.players.length) {
      var p = document.createElement('p'); p.className = 'muted'; p.textContent = 'اللوحة فاضية لحد دلوقتي. اعمل حساب، العب مباراة أو حل لغز، وكن أول واحد فيها.';
      root.appendChild(p); return;
    }
    var ol = document.createElement('ol'); ol.className = 'lb-list';
    r.players.forEach(function (pl, i) {
      var li = document.createElement('li');
      var a = document.createElement('a'); a.href = '/player?u=' + encodeURIComponent(pl.username); a.className = 'lb-row';
      var n = document.createElement('span'); n.className = 'lb-n'; n.textContent = String(i + 1);
      a.appendChild(n); a.appendChild(SC.avatarEl(pl.avatar, 38));
      var nm = document.createElement('span'); nm.className = 'lb-name'; nm.textContent = (pl.country ? SC.flag(pl.country) + ' ' : '') + pl.username;
      var sub = document.createElement('span'); sub.className = 'small muted'; sub.textContent = pl.games_played + ' مباراة · ' + pl.puzzles_solved + ' لغز';
      var nb = document.createElement('span'); nb.className = 'lb-nm'; nb.appendChild(nm); nb.appendChild(sub);
      var rt = document.createElement('b'); rt.className = 'lb-rt'; rt.textContent = String(pl.rating);
      a.appendChild(nb); a.appendChild(rt); li.appendChild(a); ol.appendChild(li);
    });
    root.appendChild(ol);
  });
})();
