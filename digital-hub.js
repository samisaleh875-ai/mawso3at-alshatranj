(function(){
'use strict';
var root=document.getElementById('digitalHub');
if(!root)return;
var clock=root.querySelector('[data-dh-clock]'),date=root.querySelector('[data-dh-date]');
var tabs=[].slice.call(root.querySelectorAll('[data-dh-tab]'));
var panels=[].slice.call(root.querySelectorAll('[data-dh-panel]'));
function tick(){
 var now=new Date();
 if(clock)clock.textContent=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(now);
 if(date)date.textContent=new Intl.DateTimeFormat((window.getLang&&window.getLang())||document.documentElement.lang||'ar',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(now);
}
tick();window.setInterval(tick,1000);
function activate(key){
 tabs.forEach(function(b){var on=b.getAttribute('data-dh-tab')===key;b.setAttribute('aria-pressed',on?'true':'false');});
 panels.forEach(function(p){p.hidden=p.getAttribute('data-dh-panel')!==key;});
}
tabs.forEach(function(b){b.addEventListener('click',function(){activate(b.getAttribute('data-dh-tab'));});});
activate('play');
})();
