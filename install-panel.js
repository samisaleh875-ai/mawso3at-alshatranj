/* لوحة «ثبّت التطبيق» — نفس سلوك شيوخ: زرار يظهر لما المتصفح يعرض التثبيت، وبيستخدم نفس الحدث. */
(function () {
  var deferred = null;
  var btn = null;
  function build() {
    if (btn) return btn;
    btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'sami-install-btn';
    btn.setAttribute('aria-label', 'ثبّت التطبيق على جهازك');
    btn.textContent = 'ثبّت التطبيق';
    btn.style.cssText = 'position:fixed;inset-block-end:16px;inset-inline-start:16px;z-index:2147482000;display:none;' +
      'padding:10px 16px;border-radius:14px;border:1px solid rgba(0,0,0,.15);background:#0b5a46;color:#fff;' +
      'font:600 14px/1.2 system-ui,Tahoma,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.22)';
    btn.addEventListener('click', function () {
      if (!deferred) return;
      deferred.prompt();
      deferred.userChoice.then(function () { deferred = null; btn.style.display = 'none'; });
    });
    document.body.appendChild(btn);
    return btn;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    var b = build();
    b.style.display = 'inline-block';
  });
  window.addEventListener('appinstalled', function () {
    deferred = null;
    if (btn) btn.style.display = 'none';
  });
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    });
  }
})();
