/* أيقونة الألوان الموحّدة — سامي. عجلة ألوان + ١٦ سمة + حجم الخط. */
(function(){
  var THEMES = [{"k": "night", "n": "أزرق ليلي", "bg": "#070d15", "a": "#4ec3ff", "g": "غامق"}, {"k": "graphite", "n": "رصاصي غامق", "bg": "#14181c", "a": "#7dc8ff", "g": "غامق"}, {"k": "plum", "n": "بنفسجي غامق", "bg": "#120d1f", "a": "#b89cff", "g": "غامق"}, {"k": "forest", "n": "أخضر غامق", "bg": "#08150f", "a": "#61d6a1", "g": "غامق"}, {"k": "sky", "n": "سماوي", "bg": "#eaf4fb", "a": "#0b5d89", "g": "فاتح"}, {"k": "cream", "n": "كريمي", "bg": "#f7f5f0", "a": "#1d5e89", "g": "فاتح"}, {"k": "mint", "n": "نعناعي", "bg": "#e9f7f1", "a": "#0e7955", "g": "فاتح"}, {"k": "rose", "n": "وردي فاتح", "bg": "#fdf0f2", "a": "#9a2a4c", "g": "فاتح"}, {"k": "ocean", "n": "محيطي", "bg": "#0b3a53", "a": "#80e3ff", "g": "ملوّن"}, {"k": "sand", "n": "رملي", "bg": "#fdf3e0", "a": "#895900", "g": "ملوّن"}, {"k": "lavender", "n": "لافندر", "bg": "#f3f0ff", "a": "#5a3eb6", "g": "ملوّن"}, {"k": "peach", "n": "خوخي", "bg": "#fff1e8", "a": "#a64912", "g": "ملوّن"}, {"k": "slate", "n": "أردوازي", "bg": "#eef1f4", "a": "#2a5a79", "g": "محايد"}, {"k": "warmgray", "n": "رمادي دافئ", "bg": "#f2f0ec", "a": "#395e79", "g": "محايد"}, {"k": "coolgray", "n": "رمادي بارد", "bg": "#eceff2", "a": "#26556e", "g": "محايد"}, {"k": "paper", "n": "ورقي", "bg": "#fbfaf7", "a": "#2f5e6a", "g": "محايد"}];
  var TICK = '<span class="sc-tick"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.6l3.1 3.1L13 4.9"/></svg></span>';

  function get(){ try{ return localStorage.getItem("sami:theme") || "ocean"; }catch(e){ return "ocean"; } }
  function set(t){ try{ localStorage.setItem("sami:theme", t); }catch(e){} }

  function build(wrap){
    var btn = wrap.querySelector(".sc-btn");
    btn.setAttribute("title", "لوحة الألوان والسمات");
    btn.setAttribute("aria-label", "فتح منظومة الألوان الرقمية");
    btn.setAttribute("aria-haspopup", "dialog");
    btn.setAttribute("aria-expanded", "false");
    if (btn.dataset.built) { sync(wrap); return; }
    var _lk = document.querySelector('link[rel="apple-touch-icon"]');
    var ICON = wrap.getAttribute("data-icon") || (_lk && _lk.getAttribute("href")) || "";
    var colors = ["#f04467","#f47a36","#f5c542","#a9c83c","#36b77b","#22a9a7","#319bd5","#536bd5","#805bd0","#b34db9","#d94e91","#e65a68"];
    var slices = colors.map(function(color, i){
      var a1 = (i * 30 - 90) * Math.PI / 180, a2 = ((i + 1) * 30 - 90) * Math.PI / 180;
      var x1 = 20 + 17 * Math.cos(a1), y1 = 20 + 17 * Math.sin(a1);
      var x2 = 20 + 17 * Math.cos(a2), y2 = 20 + 17 * Math.sin(a2);
      return '<path fill="' + color + '" d="M20 20L' + x1.toFixed(3) + ' ' + y1.toFixed(3) + 'A17 17 0 0 1 ' + x2.toFixed(3) + ' ' + y2.toFixed(3) + 'Z"/>';
    }).join("");
    btn.innerHTML = '<svg class="sc-wheel-icon" viewBox="0 0 40 40" fill="none" aria-hidden="true"><rect x="4" y="5" width="32" height="30" rx="9" fill="#102b3d" stroke="#35c8f4" stroke-width="1.5"/><path d="M11 14h18M11 20h18M11 26h18" stroke="#d8eff8" stroke-width="2" stroke-linecap="round"/><circle cx="17" cy="14" r="3.2" fill="#f4c95d" stroke="#102b3d" stroke-width="1.2"/><circle cx="25" cy="20" r="3.2" fill="#54dfd2" stroke="#102b3d" stroke-width="1.2"/><circle cx="15" cy="26" r="3.2" fill="#59bdf4" stroke="#102b3d" stroke-width="1.2"/><path d="M29 8.5l.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8z" fill="#f4c65d"/></svg>';
    var menu = document.createElement("div");
    menu.className = "sc-menu"; menu.hidden = true;
    menu.setAttribute("role","dialog"); menu.setAttribute("aria-label","منظومة ألوان الموقع");
    menu.innerHTML = '<div class="sc-menu-head"><span class="sc-menu-mark" aria-hidden="true">◈</span><span><b>منظومة ألوان الموقع</b><small>سمات رقمية متناسقة — ١٦ اختيارًا</small></span></div>';
    wrap._scMenu = menu;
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
      if (wrap.dataset.open === "1" && !wrap.contains(e.target) && !(wrap._scMenu && wrap._scMenu.contains(e.target))) close(wrap);
    });
    document.addEventListener("keydown", function(e){ if (e.key === "Escape") close(wrap); });
    window.addEventListener("scroll",function(){if(wrap.dataset.open==="1")close(wrap);},true);
    window.addEventListener("resize",function(){if(wrap.dataset.open==="1")close(wrap);});
    sync(wrap);
  }
  function open(w){
    var m=w._scMenu||w.querySelector(".sc-menu"),btn=w.querySelector(".sc-btn");
    if(!m)return;
    w.dataset.open="1";m.hidden=false;
    if(m.parentNode!==document.body)document.body.appendChild(m);
    var r=btn.getBoundingClientRect(),vw=document.documentElement.clientWidth||window.innerWidth,vh=window.innerHeight;
    var width=Math.min(286,Math.max(236,vw-20));
    var left=Math.max(10,Math.min(vw-width-10,r.right-width));
    m.style.position="fixed";m.style.width=width+"px";m.style.left=left+"px";m.style.right="auto";m.style.bottom="auto";
    m.style.maxHeight=Math.floor(vh*.62)+"px";m.style.overflowY="auto";
    var height=Math.min(m.scrollHeight,Math.floor(vh*.62));
    var below=vh-r.bottom-12,above=r.top-12;
    var top=(below>=Math.min(height,220)||below>=above)?r.bottom+8:Math.max(10,r.top-height-8);
    top=Math.max(10,Math.min(top,vh-height-10));
    m.style.top=top+"px";
    btn.setAttribute("aria-expanded","true");
  }
  function close(w){
    var m=w._scMenu||w.querySelector(".sc-menu");
    w.dataset.open="0";
    if(m){m.hidden=true;m.style.position="";m.style.left="";m.style.right="";m.style.top="";m.style.bottom="";m.style.width="";m.style.maxHeight="";m.style.overflowY="";if(m.parentNode!==w)w.appendChild(m);}
    w.querySelector(".sc-btn").setAttribute("aria-expanded","false");
  }
  function sync(w){
    var cur=get(),m=w._scMenu||w.querySelector(".sc-menu");
    if(!m)return;
    m.querySelectorAll(".sc-sw").forEach(function(b){b.setAttribute("aria-checked",b.dataset.k===cur?"true":"false");});
  }
  function init(){
    document.querySelectorAll(".sc-wrap").forEach(build);
    var saved=null,current=document.documentElement.getAttribute("data-jqt")||"";
    try{saved=localStorage.getItem("sami:theme");}catch(e){}
    if(!saved){
      var reverse={navy:"ocean",violet:"lavender",charcoal:"graphite",emerald:"forest",gold:"cream",turquoise:"mint",amber:"peach",sky:"sky",rose:"rose",sand:"sand",bronze:"cream",olive:"forest",night:"night"};
      var initial=reverse[current]||"ocean";
      set(initial);
      if(!current)document.dispatchEvent(new CustomEvent("sami:theme",{detail:{theme:initial,name:"محيطي"}}));
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  window.SamiColors = {
    themes: THEMES,
    current: get,
    set: function(t){ set(t); document.querySelectorAll(".sc-wrap").forEach(sync);
      document.dispatchEvent(new CustomEvent("sami:theme",{detail:{theme:t}})); }
  };
})();
