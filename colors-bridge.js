/* جسر الألوان — موسوعة الشطرنج
   لوحة الوصولية (sami-a11y) وزر ألوان الموقع (sami-colors) بيحفظوا الاختيار في مكانين مختلفين.
   الملف ده بيخلّيهم اختيار واحد: اللي بيتغيّر في أي واحد بيتكتب في التاني،
   وقبل ما لوحة الوصولية تشتغل بياخد اللون من sami.color.
   مفيش أي طلب شبكة، ومفيش أي تغيير في شكل الصفحة. */
(function () {
  'use strict';
  var A = 'sami.a11y.v2', C = 'sami.color';
  function rd() {
    try { var o = JSON.parse(localStorage.getItem(A) || '{}'); return (o && typeof o === 'object') ? o : {}; }
    catch (e) { return {}; }
  }
  function wr(o) { try { localStorage.setItem(A, JSON.stringify(o)); } catch (e) {} }
  /* ١) قبل ما لوحة الوصولية تركّب: خلي باليتها = لون الموقع */
  try {
    var c = localStorage.getItem(C);
    if (c) { var o = rd(); if (o.palette !== c) { o.palette = c; wr(o); } }
  } catch (e) {}
  /* ٢) بعد كده: أي تغيير في data-jqt يتكتب في المخزنين */
  function sync(id) {
    if (!id) return;
    try {
      var o = rd();
      if (o.palette !== id) { o.palette = id; wr(o); }
      localStorage.setItem(C, id);
    } catch (e) {}
  }
  try {
    var cur = document.documentElement.getAttribute('data-jqt');
    new MutationObserver(function () {
      var id = document.documentElement.getAttribute('data-jqt');
      if (id && id !== cur) { cur = id; sync(id); }
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-jqt'] });
  } catch (e) {}
})();
