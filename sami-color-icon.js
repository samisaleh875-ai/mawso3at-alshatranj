/* أيقونة الألوان الموحّدة — سامي. عجلة ألوان + ١٦ سمة + حجم الخط. */
(function(){
  var THEMES = [{"k": "night", "n": "أزرق ليلي", "bg": "#070d15", "a": "#4ec3ff", "g": "غامق"}, {"k": "graphite", "n": "رصاصي غامق", "bg": "#14181c", "a": "#7dc8ff", "g": "غامق"}, {"k": "plum", "n": "بنفسجي غامق", "bg": "#120d1f", "a": "#b89cff", "g": "غامق"}, {"k": "forest", "n": "أخضر غامق", "bg": "#08150f", "a": "#61d6a1", "g": "غامق"}, {"k": "sky", "n": "سماوي", "bg": "#eaf4fb", "a": "#0b5d89", "g": "فاتح"}, {"k": "cream", "n": "كريمي", "bg": "#f7f5f0", "a": "#1d5e89", "g": "فاتح"}, {"k": "mint", "n": "نعناعي", "bg": "#e9f7f1", "a": "#0e7955", "g": "فاتح"}, {"k": "rose", "n": "وردي فاتح", "bg": "#fdf0f2", "a": "#9a2a4c", "g": "فاتح"}, {"k": "ocean", "n": "محيطي", "bg": "#0b3a53", "a": "#80e3ff", "g": "ملوّن"}, {"k": "sand", "n": "رملي", "bg": "#fdf3e0", "a": "#895900", "g": "ملوّن"}, {"k": "lavender", "n": "لافندر", "bg": "#f3f0ff", "a": "#5a3eb6", "g": "ملوّن"}, {"k": "peach", "n": "خوخي", "bg": "#fff1e8", "a": "#a64912", "g": "ملوّن"}, {"k": "slate", "n": "أردوازي", "bg": "#eef1f4", "a": "#2a5a79", "g": "محايد"}, {"k": "warmgray", "n": "رمادي دافئ", "bg": "#f2f0ec", "a": "#395e79", "g": "محايد"}, {"k": "coolgray", "n": "رمادي بارد", "bg": "#eceff2", "a": "#26556e", "g": "محايد"}, {"k": "paper", "n": "ورقي", "bg": "#fbfaf7", "a": "#2f5e6a", "g": "محايد"}];
  var TICK = '<span class="sc-tick"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.6l3.1 3.1L13 4.9"/></svg></span>';

  function get(){ try{ return localStorage.getItem("sami:theme") || "sky"; }catch(e){ return "sky"; } }
  function set(t){ try{ localStorage.setItem("sami:theme", t); }catch(e){} }

  function build(wrap){
    var btn = wrap.querySelector(".sc-btn");
    btn.setAttribute("title", "لوحة الألوان والسمات");
    btn.setAttribute("aria-label", "فتح لوحة الألوان والسمات");
    if (btn.dataset.built) { sync(wrap); return; }
    var _lk = document.querySelector('link[rel="apple-touch-icon"]');
    var ICON = wrap.getAttribute("data-icon") || (_lk && _lk.getAttribute("href")) || "";
    btn.innerHTML = '<svg class="sc-wheel-icon" viewBox="0 0 40 40" aria-hidden="true"><path fill="#e85d75" d="M20 3a17 17 0 0 1 12 5L20 20Z"/><path fill="#f5a623" d="M32 8a17 17 0 0 1 5 12H20Z"/><path fill="#f5d547" d="M37 20a17 17 0 0 1-5 12L20 20Z"/><path fill="#48b889" d="M32 32a17 17 0 0 1-12 5V20Z"/><path fill="#43a5d9" d="M20 37A17 17 0 0 1 8 32l12-12Z"/><path fill="#8b72c8" d="M8 32a17 17 0 0 1-5-12h17Z"/><path fill="#d66bb0" d="M3 20A17 17 0 0 1 8 8l12 12Z"/><path fill="#e85d75" d="M8 8A17 17 0 0 1 20 3v17Z"/><circle cx="20" cy="20" r="6.2" fill="#fff" stroke="#263746" stroke-width="1.4"/></svg>';
    var menu = document.createElement("div");
    menu.className = "sc-menu"; menu.hidden = true;
    var grid = document.createElement("div"); grid.className = "sc-grid";
    THEMES.forEach(function(t){
      var b = document.createElement("button");
      b.type = "button"; b.className = "sc-sw"; b.dataset.k = t.k;
      b.title = t.n; b.setAttribute("aria-label", t.n); b.setAttribute("role","menuitemradio");
      b.style.setProperty('background-color', t.bg, 'important');
      b.innerHTML = '<i></i>' + TICK;
      b.querySelector('i').style.setProperty('background-color', t.a, 'important');
      b.addEventListener("click", function(e){
        e.stopPropagation();
        set(t.k); sync(wrap); close(wrap);
        document.dispatchEvent(new CustomEvent("sami:theme", {detail:{theme:t.k, name:t.n}}));
      });
      grid.appendChild(b);
    });
    menu.appendChild(grid);

    var foot = document.createElement("div"); foot.className = "sc-foot";
    foot.innerHTML = '<button class="sc-fsbtn" data-fs="down" aria-label="تصغير الخط">أ−</button>' +
                     '<span class="sc-fsval" data-fsval>١٠٠٪</span>' +
                     '<button class="sc-fsbtn" data-fs="up" aria-label="تكبير الخط">أ+</button>';
    menu.appendChild(foot);
    wrap.appendChild(menu);
    btn.dataset.built = "1";

    var pct = 100;
    try{ var f = localStorage.getItem("sami.font"); if (f) pct = parseInt(f,10) || 100; }catch(e){}
    var AR = "٠١٢٣٤٥٦٧٨٩";
    var ar = function(n){ return String(n).replace(/[0-9]/g, function(d){ return AR[+d]; }); };
    var label = foot.querySelector("[data-fsval]");
    function applyPct(){
      pct = Math.max(85, Math.min(140, pct));
      document.documentElement.style.fontSize = pct + "%";
      label.textContent = ar(pct) + "٪";
      try{ localStorage.setItem("sami.font", String(pct)); }catch(e){}
    }
    applyPct();
    foot.addEventListener("click", function(e){
      var b = e.target.closest("[data-fs]"); if (!b) return;
      e.stopPropagation();
      pct += (b.dataset.fs === "up" ? 10 : -10);
      applyPct();
    });

    btn.addEventListener("click", function(e){
      e.stopPropagation();
      if (wrap.dataset.open === "1") close(wrap); else open(wrap);
    });
    document.addEventListener("click", function(e){
      if (wrap.dataset.open === "1" && !wrap.contains(e.target)) close(wrap);
    });
    document.addEventListener("keydown", function(e){ if (e.key === "Escape") close(wrap); });
    sync(wrap);
  }
  function open(w){
    w.dataset.open="1"; w.removeAttribute("data-up");
    var m=w.querySelector(".sc-menu"); m.hidden=false; m.style.maxHeight="";
    w.querySelector(".sc-btn").setAttribute("aria-expanded","true");
    /* ٢٣ ديسمبر: القايمة تفضل جوّه الشاشة — تحت الزر، ولو مفيش مساحة تحت تفتح فوق بحد أقصى */
    try{
      var r=w.getBoundingClientRect();
      var below=window.innerHeight-r.bottom-14, above=r.top-14, need=m.offsetHeight;
      if(below<need && above>below){ w.setAttribute("data-up","1"); m.style.maxHeight=Math.max(160,Math.min(420,above))+"px"; }
      else { m.style.maxHeight=Math.max(160,Math.min(420,below))+"px"; }
    }catch(e){}
  }
  function close(w){ w.dataset.open="0"; w.querySelector(".sc-menu").hidden=true; w.querySelector(".sc-btn").setAttribute("aria-expanded","false"); }
  function sync(w){
    var cur = get();
    w.querySelectorAll(".sc-sw").forEach(function(b){ b.setAttribute("aria-checked", b.dataset.k === cur ? "true":"false"); });
  }
  function init(){ document.querySelectorAll(".sc-wrap").forEach(build); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  window.SamiColors = {
    themes: THEMES,
    current: get,
    set: function(t){ set(t); document.querySelectorAll(".sc-wrap").forEach(sync);
      document.dispatchEvent(new CustomEvent("sami:theme",{detail:{theme:t}})); }
  };
})();
