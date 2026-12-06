(function(){
 function init(){
  const hero=document.querySelector('.home-hero-upgraded'),cta=hero?.querySelector('.hero-cta-row');
  if(hero&&cta){const resize=()=>{const v=hero.querySelector('.hero-visual-column').getBoundingClientRect(),c=cta.getBoundingClientRect();hero.style.setProperty('--v118-photo-height',Math.max(0,Math.round(c.bottom-v.top))+'px')};resize();new ResizeObserver(resize).observe(hero.querySelector('.hero-copy-upgraded'));window.addEventListener('resize',resize);document.fonts?.ready.then(resize);}
  document.querySelectorAll('.reference-details').forEach(d=>{const hint=d.querySelector('.reference-hint');if(!hint)return;const sync=()=>{hint.textContent=d.open?'Click to collapse references & credits.':'Click to expand and view references & credits.'};d.addEventListener('toggle',sync);sync();});
  const footer=document.querySelector('.footer-inner'),header=document.querySelector('.site-header'),logo=header?.querySelector('.site-logo'),research=header?.querySelector('.main-nav a[href="research.html"]');
  function align(){
   if(footer&&logo&&research){const l=logo.getBoundingClientRect(),r=research.getBoundingClientRect();if(window.innerWidth>900&&r.right>l.left+400){footer.style.setProperty('--footer-start',Math.round(l.left)+'px');footer.style.setProperty('--footer-span',Math.round(r.right-l.left)+'px');}}
   document.querySelector('.music-disc-dock')?.classList.remove('cards-in-view');
  }
  align();window.addEventListener('resize',align);document.fonts?.ready.then(align);
  if(header)new ResizeObserver(align).observe(header);
  if(!document.querySelector('.music-disc-dock')){const observer=new MutationObserver(()=>{if(document.querySelector('.music-disc-dock')){align();observer.disconnect();}});observer.observe(document.body,{childList:true,subtree:true});}

 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
