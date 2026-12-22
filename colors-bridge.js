/* جسر الألوان — موسوعة الشطرنج
   زر ألوان الموقع (sami-colors.js) هو المصدر الوحيد للون.
   لوحة الوصولية (sami-a11y.js) بتعرف تفرض باليتها لو كانت محفوظة، فالجسر بيحوّل
   أي باليتة قديمة لـsami.color ويفضّيها من مخزن لوحة الوصولية قبل ما تركّب،
   وبيطبّق اللون بدري في <head> عشان الصفحة ما تومضش.
   مفيش أي طلب شبكة، ومفيش أي تغيير في شكل الصفحة. */
(function () {
  'use strict';
  var A = 'sami.a11y.v2', C = 'sami.color';
  function rd() {
    try { var o = JSON.parse(localStorage.getItem(A) || '{}'); return (o && typeof o === 'object') ? o : {}; }
    catch (e) { return {}; }
  }
  var color = null;
  try { color = localStorage.getItem(C); } catch (e) {}
  var o = rd(), dirty = false;
  /* ١) لو الاختيار محفوظ في لوحة الوصولية بس، انقله للمصدر الجديد */
  if (!color && o.palette) { color = o.palette; try { localStorage.setItem(C, color); } catch (e) {} }
  /* ٢) فضّي الباليتة من مخزن لوحة الوصولية عشان ما تفرضش لونها */
  if (o.palette) { o.palette = null; dirty = true; }
  if (dirty) { try { localStorage.setItem(A, JSON.stringify(o)); } catch (e) {} }
  /* ٣) طبّق اللون بدري قبل أول رسم */
  if (color) {
    try {
      document.documentElement.setAttribute('data-jqt', color);
      document.addEventListener('DOMContentLoaded', function () {
        try { if (document.body) document.body.setAttribute('data-jqt', color); } catch (e) {}
      });
    } catch (e) {}
  }

  /* ٥) زرار اللون ميطفّش فوق المحتوى: بيتحط في الهيدر جنب زرار الإتاحة */
  function place() {
    var btn = document.querySelector('.sc-colorbtn');
    if (!btn || btn.classList.contains('sc-inline')) return;
    var a11y = document.querySelector('sami-a11y');
    btn.classList.add('sc-inline');
    if (a11y && a11y.parentNode) { a11y.parentNode.insertBefore(btn, a11y); return; }
    var hd = document.querySelector('header') || document.querySelector('.site-header') || document.querySelector('.topbar');
    if (hd) hd.appendChild(btn);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', place);
  else place();
  setTimeout(place, 1200);
  /* ٤) أي اختيار جديد من الزر يتحفظ للمرة الجاية */
  try {
    var cur = color || '';
    new MutationObserver(function () {
      var id = document.documentElement.getAttribute('data-jqt');
      if (id && id !== cur) { cur = id; try { localStorage.setItem(C, id); } catch (e) {} }
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-jqt'] });
  } catch (e) {}
})();
