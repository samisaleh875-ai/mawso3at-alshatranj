/* Sami Chess Design System v1 — unified palette + appearance controller */
(function () {
  'use strict';
  var root = document.documentElement;
  var KEY = 'shatranj.design.v1';
  var palettes = [
    {id:'electric',ar:'أزرق كهربائي',en:'Electric Blue',accent:'#27c7ff',accent2:'#087fd8',light:['#f3f8ff','#e7f0fc','#ffffff','#18283d','#60738d','#d6e4f5','#b8cbe1'],dark:['#06101f','#0b1b31','#142b49','#f4f8ff','#c1d3e8','#35577e','#4a739e'],sqL:'#eaf3ff',sqD:'#416f9e'},
    {id:'cyan',ar:'سيان',en:'Cyan',accent:'#00e5ff',accent2:'#008eaa',light:['#effbfc','#e2f5f7','#ffffff','#17343a','#5c7b80','#d0e9eb','#b8dce0'],dark:['#061923','#0b2b36','#104453','#f0fdff','#b6eaf0','#287080','#3294a5'],sqL:'#e3f6f6',sqD:'#4e929b'},
    {id:'violet',ar:'بنفسجي',en:'Violet',accent:'#b18cff',accent2:'#7955ed',light:['#f7f5ff','#eeeafd','#ffffff','#2a2444','#716a91','#ddd7f5','#c8bff0'],dark:['#100b25','#21143d','#302052','#f7f2ff','#d0c4f4','#57417d','#7357a4'],sqL:'#eee9fb',sqD:'#8273ad'},
    {id:'teal',ar:'فيروزي',en:'Teal',accent:'#22e6c3',accent2:'#009b87',light:['#f0fbf9','#e2f5f1','#ffffff','#173b37','#5c817b','#d0e9e3','#b8ddd5'],dark:['#061b1b','#0b302d','#12463e','#effffb','#b8eee2','#287c6c','#37a28c'],sqL:'#e5f4ed',sqD:'#5c9586'},
    {id:'emerald',ar:'زمردي',en:'Emerald',accent:'#39ed9b',accent2:'#078d5d',light:['#f1faf5','#e3f4eb','#ffffff','#193b2d','#638272','#d0e8d9','#b9d9c7'],dark:['#071b13','#0d3020','#12472d','#f1fff6','#b9efca','#26784b','#35a565'],sqL:'#e5f2e5',sqD:'#659578'},
    {id:'graphite',ar:'جرافيت',en:'Graphite',accent:'#b9d5ec',accent2:'#527da0',light:['#f5f7f9','#e9eef2','#ffffff','#26333d','#697b87','#d7e0e7','#c3d0da'],dark:['#101923','#1c2b38','#2a3d4b','#f4f8fb','#c7d5df','#526b7b','#6d899d'],sqL:'#dce4e9',sqD:'#778d9c'}
  ];
  var mode = 'dark', palette = 'electric';
  function read() {
    try { var x=JSON.parse(localStorage.getItem(KEY)||'{}'); if(x&&typeof x==='object'){if(x.mode==='light'||x.mode==='dark')mode=x.mode;if(palettes.some(function(p){return p.id===x.palette;}))palette=x.palette;} } catch(e) {}
  }
  function persist(){try{localStorage.setItem(KEY,JSON.stringify({mode:mode,palette:palette}));}catch(e){}}
  function apply(){
    var p=palettes.find(function(x){return x.id===palette;})||palettes[0], v=mode==='dark'?p.dark:p.light;
    root.setAttribute('data-mode',mode);root.setAttribute('data-palette',p.id);
    root.style.colorScheme=mode;
    var vars=['--bg','--bg2','--panel','--panel2','--ink','--muted','--line'];
    vars.forEach(function(k,i){root.style.setProperty(k,v[i]);});
    root.style.setProperty('--accent',p.accent);root.style.setProperty('--accent-2',p.accent2);root.style.setProperty('--green',p.accent2);root.style.setProperty('--green2',p.accent);root.style.setProperty('--gold',p.accent);root.style.setProperty('--gold2',p.accent2);var meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.setAttribute('content',mode==='dark'?p.dark[0]:p.light[0]);
    root.style.setProperty('--board-light',mode==='dark'?p.sqL:p.sqL);
    root.style.setProperty('--board-dark',p.sqD);
    persist();render();
    document.dispatchEvent(new CustomEvent('shatranj:themechange',{detail:{mode:mode,palette:palette}}));
  }
  function icon(){return '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="shWheel" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#48c7ff"/><stop offset=".52" stop-color="#9b83ff"/><stop offset="1" stop-color="#35d6b0"/></linearGradient></defs><circle cx="12" cy="12" r="10" fill="none" stroke="url(#shWheel)" stroke-width="3"/><path d="M12 2a10 10 0 0 1 10 10h-10z" fill="#48c7ff" opacity=".9"/><path d="M12 12v10A10 10 0 0 1 2 12z" fill="#35d6b0" opacity=".9"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>';}
  var wrap,button,panel;
  function render(){
    if(!panel)return;
    var lang=(root.lang||'ar').slice(0,2), ar=lang==='ar';
    panel.querySelector('[data-label="mode"]').textContent=ar?'المظهر':'Appearance';
    panel.querySelector('[data-mode]').textContent=mode==='dark'?(ar?'التبديل إلى النهاري':'Switch to light'):(ar?'التبديل إلى الليلي':'Switch to dark');
    panel.querySelector('[data-label="palette"]').textContent=ar?'لون الواجهة':'Interface palette';
    panel.querySelector('[data-label="board"]').textContent=ar?'معاينة الرقعة':'Board preview';
    panel.querySelectorAll('[data-pick]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.pick===palette));b.querySelector('span').textContent=ar?b.dataset.ar:b.dataset.en;});
    button.setAttribute('aria-label',ar?'إعدادات الألوان والمظهر':'Color and appearance settings');
  }
  function mount(){
    wrap=document.querySelector('.sc-wrap')||document.querySelector('.langwrap')||document.querySelector('header.site .bar');
    if(!wrap)return;
    var existing=wrap.querySelector('.sc-btn');if(existing){button=existing;button.innerHTML=icon();}else{button=document.createElement('button');button.type='button';button.className='sc-btn';button.innerHTML=icon();wrap.appendChild(button);}
    button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-expanded','false');
    panel=document.createElement('section');panel.className='sh-theme-panel';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Theme settings');
    panel.innerHTML='<div class="sh-theme-head"><div><strong data-label="mode">المظهر</strong><small>SHATRANJ DESIGN SYSTEM</small></div><button type="button" class="sh-theme-close" aria-label="Close">×</button></div><button type="button" class="sh-mode" data-mode></button><div class="sh-theme-label" data-label="palette">لون الواجهة</div><div class="sh-palette-grid">'+palettes.map(function(p){return '<button type="button" data-pick="'+p.id+'" data-ar="'+p.ar+'" data-en="'+p.en+'" aria-pressed="false"><i style="--sw:'+p.accent+'"></i><span>'+p.ar+'</span></button>';}).join('')+'</div><div class="sh-theme-label" data-label="board">معاينة الرقعة</div><div class="sh-board-preview" aria-hidden="true">'+Array.from({length:16},function(_,i){return '<i class="'+(((Math.floor(i/4)+i%4)%2)?'d':'l')+'"></i>';}).join('')+'</div>';
    wrap.appendChild(panel);
    button.addEventListener('click',function(e){e.stopPropagation();panel.hidden=!panel.hidden;button.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)render();});
    panel.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-mode')){mode=mode==='dark'?'light':'dark';apply();}else if(b.hasAttribute('data-pick')){palette=b.dataset.pick;apply();}else if(b.classList.contains('sh-theme-close')){panel.hidden=true;button.setAttribute('aria-expanded','false');button.focus();}});
    document.addEventListener('pointerdown',function(e){if(!panel.hidden&&!panel.contains(e.target)&&!button.contains(e.target)){panel.hidden=true;button.setAttribute('aria-expanded','false');}});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!panel.hidden){panel.hidden=true;button.setAttribute('aria-expanded','false');button.focus();}});
    render();
  }
  read();apply();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
  window.SamiColors={themes:palettes,current:function(){return {mode:mode,palette:palette};},set:function(p){if(palettes.some(function(x){return x.id===p;})){palette=p;apply();}},setMode:function(m){if(m==='light'||m==='dark'){mode=m;apply();}}};
})();
