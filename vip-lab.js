(function(){
'use strict';
var grid=document.getElementById('vlFeatures');
if(!grid)return;
var buttons=[].slice.call(document.querySelectorAll('[data-filter]'));
var cards=[].slice.call(grid.querySelectorAll('[data-kind]'));
buttons.forEach(function(button){
 button.addEventListener('click',function(){
  var filter=button.getAttribute('data-filter');
  buttons.forEach(function(b){b.setAttribute('aria-pressed',b===button?'true':'false');});
  cards.forEach(function(card){card.hidden=filter!=='all'&&card.getAttribute('data-kind')!==filter;});
 });
});
})();
