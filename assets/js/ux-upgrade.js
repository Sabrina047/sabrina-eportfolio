/* Sabrina UX enhancements. Existing navigation, flip, loader and media controllers are untouched. */
(function(){'use strict';
 const root=document.documentElement;
 const systemMotion=matchMedia('(prefers-reduced-motion: reduce)');
 let prefs={motion:false,large:false,contrast:false};
 try{Object.assign(prefs,JSON.parse(localStorage.getItem('sabrinaUXPreferences')||'{}'))}catch(e){}
 const reduced=()=>prefs.motion||systemMotion.matches;
 const scaled=new Map();
 const readingSelector='main :is(p,li,h1,h2,h3,h4,h5,h6,figcaption,summary,dt,dd,label,button,a,span,strong,small,legend,output,blockquote,td,th)';
 function restoreText(){for(const [el,original] of scaled){if(original.value)el.style.setProperty('font-size',original.value,original.priority);else el.style.removeProperty('font-size');}scaled.clear();}
 function scaleText(){restoreText();if(!prefs.large||!document.body)return;const nodes=[...document.querySelectorAll(readingSelector)].filter(el=>!el.closest('.hero-name,.site-loader,.portfolio-rotate-cue,.portfolio-link,.flip-icon,.outline-thumb,.outline-rail,.philosophy-pathway')&&!(el instanceof SVGElement));const baseline=nodes.map(el=>[el,parseFloat(getComputedStyle(el).fontSize)]);for(const [el,size] of baseline){if(!Number.isFinite(size))continue;scaled.set(el,{value:el.style.getPropertyValue('font-size'),priority:el.style.getPropertyPriority('font-size')});el.style.setProperty('font-size',(size*1.32).toFixed(2)+'px','important');}}
 function apply(){root.classList.toggle('ux-reduced',reduced());root.classList.toggle('ux-large',!!prefs.large);root.classList.toggle('ux-contrast',!!prefs.contrast);if(reduced())document.querySelectorAll('.reveal-item').forEach(x=>x.classList.add('is-visible'));scaleText();}
 apply();systemMotion.addEventListener?.('change',apply);
 function init(){
 // A remote thumbnail is never required for a readable card. Keep originals whenever available.
 document.querySelectorAll('img[data-local-fallback]').forEach(img=>{
   const fallback=()=>{if(img.dataset.localFallbackActive)return;img.dataset.localFallbackActive='true';img.alt=img.dataset.fallbackAlt||img.alt;img.src=img.dataset.localFallback;};
   img.addEventListener('error',fallback,{once:true});if(img.complete&&img.naturalWidth===0)fallback();
 });
 apply();let resizeTimer;addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(prefs.large)scaleText()},180)},{passive:true});document.fonts?.ready.then(()=>{if(prefs.large)scaleText()});
 const header=document.querySelector('.site-header');const bar=document.createElement('div');bar.className='ux-reading-progress';bar.setAttribute('aria-hidden','true');bar.innerHTML='<span></span>';header?.append(bar);
 const back=document.createElement('button');back.type='button';back.className='ux-back-top';back.textContent='↑';back.setAttribute('aria-label','Back to top');back.title='Back to top';back.hidden=true;document.body.append(back);back.addEventListener('click',()=>window.scrollTo({top:0,behavior:reduced()?'instant':'smooth'}));
 let ticking=false;function update(){const max=document.documentElement.scrollHeight-innerHeight;bar.firstElementChild.style.transform='scaleX('+(max>0?Math.min(1,Math.max(0,scrollY/max)):0)+')';back.hidden=scrollY<650;ticking=false;}function queue(){if(!ticking){ticking=true;requestAnimationFrame(update)}}addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});update();
 // Opt-in magnetic motion only on newly authored CTA elements; never move existing flip arrows or controls.
 document.querySelectorAll('.ux-bento .ux-action').forEach(el=>{el.classList.add('ux-magnetic');el.addEventListener('pointermove',e=>{if(reduced()||e.pointerType!=='mouse')return;const r=el.getBoundingClientRect();el.style.setProperty('--ux-x',Math.max(-5,Math.min(5,(e.clientX-r.left-r.width/2)*.07))+'px');el.style.setProperty('--ux-y',Math.max(-3,Math.min(3,(e.clientY-r.top-r.height/2)*.10))+'px')});el.addEventListener('pointerleave',()=>{el.style.removeProperty('--ux-x');el.style.removeProperty('--ux-y')});});
 document.querySelectorAll('.ux-tilt').forEach(el=>{el.addEventListener('pointermove',e=>{if(reduced()||e.pointerType!=='mouse')return;const r=el.getBoundingClientRect();el.style.setProperty('--ux-rx',(-4*(e.clientY-r.top-r.height/2)/r.height)+'deg');el.style.setProperty('--ux-ry',(4*(e.clientX-r.left-r.width/2)/r.width)+'deg')});el.addEventListener('pointerleave',()=>{el.style.removeProperty('--ux-rx');el.style.removeProperty('--ux-ry')});});
 // Native dialog, Escape, and focus return.
 function dialog(cls,title){const d=document.createElement('dialog');d.className='ux-dialog '+cls;const id=cls+'-title';d.setAttribute('aria-labelledby',id);d.innerHTML='<button class="ux-close" type="button" aria-label="Close">×</button><h2 id="'+id+'"></h2>';d.querySelector('h2').textContent=title;document.body.append(d);let trigger;d.openFrom=function(el){trigger=el;if(!d.open)d.showModal();d.querySelector('.ux-close').focus()};d.querySelector('.ux-close').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});d.addEventListener('close',()=>trigger?.focus());return d;}
 const access=dialog('ux-access-dialog','Reading preferences');access.insertAdjacentHTML('beforeend','<p>Choose a comfortable reading experience. Settings stay in this browser.</p><label><input type="checkbox" data-pref="motion"> Reduce motion</label><label><input type="checkbox" data-pref="large"> Larger reading text (+32%)</label><label><input type="checkbox" data-pref="contrast"> Higher text contrast</label><div class="ux-reading-sample"><strong>Reading preview</strong><p>Learning can be meaningful and fun.</p><small>Sample text changes as you adjust your preferences.</small></div><button type="button" class="ux-action ux-reset-prefs">Reset preferences</button><p class="ux-access-note" aria-live="polite"></p>');
 function sync(){access.querySelectorAll('input').forEach(i=>i.checked=!!prefs[i.dataset.pref]);access.querySelector('.ux-access-note').textContent=systemMotion.matches?'Your system also requests reduced motion.':'';access.querySelector('.ux-reading-sample').classList.toggle('sample-large',!!prefs.large);access.querySelector('.ux-reading-sample').classList.toggle('sample-contrast',!!prefs.contrast);}
 access.querySelectorAll('input').forEach(i=>i.addEventListener('change',()=>{prefs[i.dataset.pref]=i.checked;apply();try{localStorage.setItem('sabrinaUXPreferences',JSON.stringify(prefs))}catch(e){}sync()}));document.querySelectorAll('.ux-preferences-trigger').forEach(el=>el.addEventListener('click',()=>{sync();access.openFrom(el)}));
 access.querySelector('.ux-reset-prefs').addEventListener('click',()=>{prefs={motion:false,large:false,contrast:false};apply();try{localStorage.setItem('sabrinaUXPreferences',JSON.stringify(prefs))}catch(e){}sync()});
 const light=dialog('ux-lightbox','Image preview');light.insertAdjacentHTML('beforeend','<img alt=""><p></p>');const full=light.querySelector('img');const desc=light.querySelector('p');function openImage(trigger,url,alt){full.src=url;full.alt=alt||'Expanded portfolio image';desc.textContent=full.alt;light.openFrom(trigger)}
 document.querySelectorAll('[data-ux-image]').forEach(el=>el.addEventListener('click',()=>openImage(el,el.dataset.uxImage,el.dataset.uxAlt)));
 document.querySelectorAll('body:not(.page-foundation) main .perspective-figure,body:not(.page-foundation) main .outline-detail-image').forEach(w=>{if(!w.querySelector('img'))return;const b=document.createElement('button');b.type='button';b.className='ux-action ux-image-control';b.textContent='Enlarge image +';w.insertAdjacentElement('afterend',b);b.addEventListener('click',()=>{const im=w.querySelector('img');openImage(b,im.currentSrc||im.src,im.alt)})});
 const theory={Behaviorism:'Observable performance, practice, repetition, and feedback support foundational practice.',Cognitivism:'Attention, prior knowledge, organization, memory, and cognitive load shape learning. Clear examples can provide a starting point.',Constructivism:'Authentic tasks, exploration, reflection, and experience help learners build meaning, with guidance when needed.',Connectivism:'Learning develops through connections among people, information sources, and digital networks. Learners practice finding, evaluating, sharing, and updating knowledge as information changes.'};
 document.querySelectorAll('.ux-mindmap').forEach(section=>{
   const buttons=[...section.querySelectorAll('[data-ux-theory]')];
   const detail=section.querySelector('.ux-map-detail');
   if(!detail||!buttons.length)return;
   const heading=detail.querySelector('h3'),description=detail.querySelector('p');
   if(!heading||!description)return;
   const visible=document.createElement('div');visible.className='ux-map-content';
   visible.append(heading,description);detail.append(visible);
   // Overlay hidden copies to reserve the height of the longest explanation at the actual screen width and font size.
   buttons.forEach(b=>{
     const sizing=document.createElement('div');sizing.className='ux-map-content ux-map-sizing';
     sizing.setAttribute('aria-hidden','true');sizing.setAttribute('inert','');
     const h=heading.cloneNode(false),p=description.cloneNode(false);
     h.textContent=b.dataset.uxTheory;p.textContent=theory[b.dataset.uxTheory];sizing.append(h,p);detail.append(sizing);
   });
   let selected=buttons.find(b=>b.getAttribute('aria-pressed')==='true');
   buttons.forEach(b=>{
     const activate=()=>{
       if(selected===b)return;
       selected=b;buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
       heading.textContent=b.dataset.uxTheory;description.textContent=theory[b.dataset.uxTheory];
     };
     b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'||e.pointerType==='pen')activate()});
     b.addEventListener('focus',activate);b.addEventListener('click',activate);
   });
 });
 if(prefs.large)scaleText();
 document.querySelectorAll('.ux-quiz').forEach(form=>{const fields=[...form.querySelectorAll('fieldset')];function feedback(f){const a=f.querySelector('input:checked');if(!a)return false;const ok=a.value===f.dataset.answer;f.querySelector('.ux-feedback').textContent=(ok?'Correct. ':'Not quite. ')+f.dataset.feedback;return ok}fields.forEach(f=>f.addEventListener('change',()=>{feedback(f);form.querySelector('output').textContent=''}));form.addEventListener('submit',e=>{e.preventDefault();const score=fields.filter(feedback).length;form.querySelector('output').textContent=score+' / '+fields.length+' correct. '+(score===fields.length?'Great work!':'Review the feedback and try again.')});form.addEventListener('reset',()=>{fields.forEach(f=>f.querySelector('.ux-feedback').textContent='');form.querySelector('output').textContent=''})});
 // Open Design/Research case steps and reflection questions on hover. Native click and keyboard toggling remain available.
 document.querySelectorAll('body:is(.page-design,.page-research) :is(.ux-case-steps,.folds) details').forEach(detail=>{
   detail.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse'||event.pointerType==='pen')detail.open=true;});
 });
 // Supplement existing controls with descriptions without changing click areas.
 document.querySelectorAll('.portfolio-rotate-cue').forEach(el=>{el.title='Flip card to discover its focus'});document.querySelectorAll('.portfolio-link').forEach(el=>{el.title=el.getAttribute('aria-label')||'Open learning area'});
 // An accessible tooltip on a non-navigation term, separate from existing interactive cards.
 document.querySelectorAll('.ux-serif-sample').forEach((el,i)=>{el.classList.add('ux-tooltip');el.tabIndex=0;const tip=document.createElement('span');tip.id='ux-type-tip-'+i;tip.className='ux-tip-text';tip.setAttribute('role','tooltip');tip.textContent='Serif headings create a consistent editorial hierarchy.';el.setAttribute('aria-describedby',tip.id);el.append(tip);el.addEventListener('keydown',e=>{if(e.key==='Escape')el.blur()})});
 // Native transitions are opt-in CSS; no JS navigation interception. Respect reduced motion for explicit scrolls made by our own controls.
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
