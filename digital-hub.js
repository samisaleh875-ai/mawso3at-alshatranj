(function(){
'use strict';
var root=document.getElementById('digitalHub');
if(!root)return;
var clock=root.querySelector('[data-dh-clock]'),date=root.querySelector('[data-dh-date]');
var lastDateKey='';
var tabs=[].slice.call(root.querySelectorAll('[data-dh-tab]'));
var panels=[].slice.call(root.querySelectorAll('[data-dh-panel]'));
function tick(){
 var now=new Date();
 if(clock)clock.textContent=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(now);
 var locale=(window.getLang&&window.getLang())||document.documentElement.lang||'ar';
 var dateKey=now.getFullYear()+'-'+now.getMonth()+'-'+now.getDate()+'|'+locale;
 if(date&&dateKey!==lastDateKey){date.textContent=new Intl.DateTimeFormat(locale,{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(now);lastDateKey=dateKey;}
}
tick();window.setInterval(tick,1000);localizeLinks();
function localizeLinks(){
 var code=(window.getLang&&window.getLang())||document.documentElement.lang||'ar';
 [].slice.call(root.querySelectorAll('[data-dh-route]')).forEach(function(link){
  var route=link.getAttribute('data-dh-route');
  if(!route)return;
  if(code==='ar'){link.href=route;return;}
  var fallback=route+(route.indexOf('?')===-1?'?':'&')+'lang='+encodeURIComponent(code);
  var target='/'+code+route;
  link.href=fallback;
  fetch(target,{method:'HEAD',cache:'no-store'}).then(function(response){
   if(response&&response.ok&&response.status!==404)link.href=target;
  }).catch(function(){});
 });
 [].slice.call(root.querySelectorAll('[data-dh-lab]')).forEach(function(link){
  link.href='/vip-lab.html'+(code==='ar'?'':'?lang='+encodeURIComponent(code));
 });
}
window.__dhRelang=localizeLinks;
function activate(key){
 tabs.forEach(function(b){var on=b.getAttribute('data-dh-tab')===key;b.setAttribute('aria-pressed',on?'true':'false');});
 panels.forEach(function(p){p.hidden=p.getAttribute('data-dh-panel')!==key;});
}
tabs.forEach(function(b){b.addEventListener('click',function(){activate(b.getAttribute('data-dh-tab'));});});
activate('play');
})();
