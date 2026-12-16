/* lobby.js — اللوبي: تحديات مفتوحة + أعداد اللاعبين، تحديث كل 5 ثواني. */
(function () {
  'use strict';
  var list = document.getElementById('lbList');
  if (!list) return;
  var empty = document.getElementById('lbEmpty');
  var msgEl = document.getElementById('lbMsg');
  var timer = null;
  function setNum(id, v) { var el = document.getElementById(id); if (el) el.textContent = String(v == null ? 0 : v); }
  function msg(t, k) { if (msgEl) { msgEl.textContent = t || ''; msgEl.className = 'status ' + (k || 'info'); } }
  function row(c) {
    var d = document.createElement('div');
    d.style.cssText = 'display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:10px 14px';
    var info = document.createElement('div');
    info.style.cssText = 'flex:1;min-width:160px';
    info.innerHTML = '<b></b> <span class="small muted"></span>';
    info.querySelector('b').textContent = c.name || 'لاعب';
    info.querySelector('span').textContent = ' · ' + c.minutes + '+' + c.inc;
    var btn = document.createElement('button');
    btn.className = 'btn btn-primary';
    btn.type = 'button';
    btn.textContent = 'ادخل';
    btn.addEventListener('click', function () {
      btn.disabled = true; msg('بندخل الغرفة…', 'info');
      fetch('/api/live/join', { method: 'POST', headers: { 'content-type': 'application/json', 'x-requested-with': 'sc' }, body: JSON.stringify({ code: c.code, name: playerName() }) })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (d && d.ok) { location.href = '/encyclopedia/live?code=' + d.code + '&t=' + encodeURIComponent(d.token) + '&c=b'; return; }
          btn.disabled = false; msg((d && d.message) || 'مش قادرين ندخل الغرفة.', 'bad'); load();
        })
        .catch(function () { btn.disabled = false; msg('مش قادرين نوصل للسيرفر.', 'bad'); });
    });
    d.appendChild(info); d.appendChild(btn);
    return d;
  }
  function playerName() {
    try { if (window.SCAuth && SCAuth.user && SCAuth.user.username) return SCAuth.user.username; } catch (e) {}
    return 'لاعب';
  }
  function load() {
    fetch('/api/live/lobby?_=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d) return;
        setNum('lbOnline', d.online); setNum('lbPlaying', d.playing); setNum('lbQueued', d.queued);
        var ch = d.challenges || [];
        list.innerHTML = '';
        if (empty) empty.hidden = ch.length > 0;
        ch.forEach(function (c) { list.appendChild(row(c)); });
      })
      .catch(function () {});
  }
  load();
  timer = setInterval(load, 5000);
  document.addEventListener('visibilitychange', function () { if (document.hidden) { clearInterval(timer); timer = null; } else if (!timer) { load(); timer = setInterval(load, 5000); } });
})();
