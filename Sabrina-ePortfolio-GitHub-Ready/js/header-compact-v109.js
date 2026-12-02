/* V109 — compact brand-on-scroll behavior only. Existing interaction files are unchanged. */
(function(){
  'use strict';
  function init(){
    var header=document.querySelector('.site-header');
    if(!header) return;
    var ticking=false;
    function update(){
      header.classList.toggle('is-compact', window.scrollY > 78);
      ticking=false;
    }
    function onScroll(){
      if(ticking) return;
      ticking=true;
      window.requestAnimationFrame(update);
    }
    update();
    window.addEventListener('scroll', onScroll, {passive:true});
    window.addEventListener('pageshow', update);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
