/* busy.js — شريط واحد واضح لما الموقع يبقى مزحوم أو الفنكشنز تفشل.
   بيحرس أي نداء /api/ بيرجع ٥xx أو بيفشل في الشبكة، وبيعرض رسالة عربي بزرار «جرّب تاني».
   مش بيمنع أي حاجة ومش بيعدّل أي بيانات. */
(function () {
  'use strict';
  var LAST = 0;
  function show() {
    var now = Date.now();
    if (now - LAST < 45000) return;
    LAST = now;
    try {
      if (document.getElementById('busyBar')) return;
      var d = document.createElement('div');
      d.id = 'busyBar';
      d.setAttribute('role', 'status');
      d.style.cssText = 'position:fixed;inset-inline:0;bottom:0;z-index:9999;background:#7a1f1f;color:#fff;' +
        'font:600 15px/1.5 system-ui,sans-serif;text-align:center;padding:10px 14px;box-shadow:0 -2px 8px rgba(0,0,0,.25);border-radius:14px 14px 0 0';
      d.appendChild(document.createTextNode('الموقع مزحوم دلوقتي ومش قادر يرد. جرّب تحدّث الصفحة بعد شوية — مفيش حاجة ضاعت.'));
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'جرّب تاني';
      btn.style.cssText = 'margin-inline-start:12px;background:#fff;color:#7a1f1f;border:0;border-radius:8px;' +
        'padding:6px 14px;font:700 15px system-ui,sans-serif;cursor:pointer';
      btn.onclick = function () { location.reload(); };
      d.appendChild(btn);
      document.body.appendChild(d);
      setTimeout(function () { if (d.parentNode) d.remove(); }, 20000);
    } catch (e) {}
  }
  var f = window.fetch;
  if (!f) return;
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    var isApi = url.indexOf('/api/') >= 0;
    return f.apply(window, arguments).then(function (r) {
      if (isApi && r && r.status >= 500) show();
      return r;
    }, function (err) {
      if (isApi) show();
      throw err;
    });
  };
})();
