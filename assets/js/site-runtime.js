/* Sabrina Lin ePortfolio — lightweight interaction layer */
'use strict';

document.documentElement.classList.add('js-ready');

window.addEventListener('DOMContentLoaded', function () {
  /* Header: preserve Sabrina’s original SL logo + name, then collapse to the SL logo on scroll and expand again on hover/focus. */
  function updateBrand() {
    document.body.classList.toggle('brand-compact', window.scrollY > 72);
  }
  updateBrand();
  window.addEventListener('scroll', updateBrand, { passive: true });

  /* Fast reveal that stays visible after entering the viewport. */
  const revealItems = document.querySelectorAll('.reveal-item');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    revealItems.forEach(function (item) { observer.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add('is-visible'); });
  }

  /* Home Explore CTA: reveal and align the full Selected learning section before scrolling. */
  document.querySelectorAll('a.explore-action[href="#explore-learning"]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      const target = document.getElementById('explore-learning');
      if (!target) return;
      event.preventDefault();
      target.classList.add('is-visible');
      target.querySelectorAll('.reveal-item').forEach(function (item) { item.classList.add('is-visible'); });
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      try { history.replaceState(null, '', '#explore-learning'); } catch (e) {}
    });
  });
  if (window.location.hash === '#explore-learning') {
    const target = document.getElementById('explore-learning');
    if (target) {
      target.classList.add('is-visible');
      window.setTimeout(function () { target.scrollIntoView({ block: 'start' }); }, 80);
    }
  }

  /* Homepage learning cards — V36 smooth 3D parity on mouse + touch. */
  document.querySelectorAll('.flip-control').forEach(function (button) {
    let pinned = false;
    let hovering = false;
    let hoverTimer = null;
    let leaveTimer = null;
    let lastTouchToggle = 0;
    const front = button.querySelector('.flip-front');
    const back = button.querySelector('.flip-back');
    if (!front || !back) return;
    const subject = button.dataset.subject || 'Portfolio card';
    const frontLabel = button.getAttribute('aria-label') || ('Flip ' + subject + ' card');
    const backLabel = subject + ': ' + back.textContent.replace(/\s+/g, ' ').trim() + ' Activate to show the front.';
    function clearTimers() {
      if (hoverTimer) { window.clearTimeout(hoverTimer); hoverTimer = null; }
      if (leaveTimer) { window.clearTimeout(leaveTimer); leaveTimer = null; }
    }
    function update() {
      const flipped = pinned || hovering;
      button.classList.toggle('is-flipped', flipped);
      button.setAttribute('aria-pressed', String(pinned));
      button.setAttribute('aria-label', flipped ? backLabel : frontLabel);
      front.setAttribute('aria-hidden', String(flipped));
      back.setAttribute('aria-hidden', String(!flipped));
    }
    function togglePinned() {
      clearTimers();
      pinned = !pinned;
      hovering = false;
      update();
    }
    const hoverSurface = button.closest('.portfolio-item') || button;
    hoverSurface.addEventListener('pointerenter', function (event) {
      if (event.pointerType !== 'mouse' || pinned) return;
      if (leaveTimer) { window.clearTimeout(leaveTimer); leaveTimer = null; }
      hoverTimer = window.setTimeout(function () { hovering = true; update(); }, 110);
    });
    hoverSurface.addEventListener('pointerleave', function (event) {
      if (event.pointerType && event.pointerType !== 'mouse') return;
      if (hoverTimer) { window.clearTimeout(hoverTimer); hoverTimer = null; }
      if (pinned) return;
      leaveTimer = window.setTimeout(function () { hovering = false; update(); }, 125);
    });
    button.addEventListener('pointerup', function (event) {
      if (event.pointerType && event.pointerType !== 'mouse') {
        event.preventDefault();
        lastTouchToggle = Date.now();
        togglePinned();
      }
    });
    button.addEventListener('click', function () {
      if (Date.now() - lastTouchToggle < 700) return;
      togglePinned();
    });
  });

  const quickNav = document.querySelector('[data-foundation-quicknav]');
  const firstSection = document.getElementById('definition-section');
  const lastSection = document.getElementById('trends-section');
  const foundationSections = ['definition-section','theories-section','history-section','scholars-section','trends-section']
    .map(function (id) { return document.getElementById(id); }).filter(Boolean);
  if (quickNav && firstSection && lastSection) {
    const updateQuickNav = function () {
      const header = document.querySelector('.site-header');
      const headerHeight = header ? header.getBoundingClientRect().height : 0;
      const readingLine = window.scrollY + headerHeight + 72;
      const startY = firstSection.getBoundingClientRect().top + window.scrollY;
      const endY = lastSection.getBoundingClientRect().bottom + window.scrollY;
      const insideFoundationCore = readingLine >= startY && readingLine <= endY;
      quickNav.classList.toggle('is-active', insideFoundationCore);
    };
    updateQuickNav();
    window.addEventListener('scroll', updateQuickNav, { passive:true });
    window.addEventListener('resize', updateQuickNav);
    if ('IntersectionObserver' in window) {
      const navObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const link = quickNav.querySelector('a[href="#' + entry.target.id + '"]');
          quickNav.querySelectorAll('a').forEach(function (a) { a.classList.toggle('is-current', a === link); });
        });
      }, { rootMargin:'-32% 0px -58% 0px', threshold:0 });
      foundationSections.forEach(function (section) { navObserver.observe(section); });
    }
  }

  document.querySelectorAll('.batch-slider-shell').forEach(function (shell) {
    const track = shell.querySelector('.foundation-batch-slider');
    const prev = shell.querySelector('.batch-arrow.prev');
    const next = shell.querySelector('.batch-arrow.next');
    if (!track) return;
    function step(direction) { track.scrollBy({ top: direction * track.clientHeight, behavior:'smooth' }); }
    if (prev) prev.addEventListener('click', function () { step(-1); });
    if (next) next.addEventListener('click', function () { step(1); });
    const cards = track.querySelectorAll('.compact-foundation-card');
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          entry.target.classList.toggle('is-card-visible', entry.isIntersecting && entry.intersectionRatio > .26);
        });
      }, { root:track, threshold:[.1,.26,.6] });
      cards.forEach(function (card) { obs.observe(card); });
    } else {
      cards.forEach(function (card) { card.classList.add('is-card-visible'); });
    }
  });

  document.querySelectorAll('.artifact-showcase-shell').forEach(function (shell) {
    const track = shell.querySelector('.artifact-showcase-track');
    const prev = shell.querySelector('.artifact-arrow.prev');
    const next = shell.querySelector('.artifact-arrow.next');
    if (!track) return;
    function step(direction) {
      const card = track.querySelector('.artifact-showcase-card');
      const amount = card ? card.getBoundingClientRect().width + 16 : track.clientWidth * .82;
      track.scrollBy({ left: direction * amount, behavior:'smooth' });
    }
    if (prev) prev.addEventListener('click', function () { step(-1); });
    if (next) next.addEventListener('click', function () { step(1); });
  });
});

/* =========================================================
   Branded Home loader: animation is independent of optional audio.
   ========================================================= */
// The original one-time-per-session opening policy, shared by all screen sizes.
function sabrinaIntroSeen() {
  try { return sessionStorage.getItem('sabrinaHomeIntroSeen') === 'true'; } catch(e) { return false; }
}
window.addEventListener('pageshow', function (event) {
  if (!event.persisted || !document.body.classList.contains('page-home') || !sabrinaIntroSeen()) return;
  const loader = document.getElementById('site-loader');
  if (loader) loader.style.display = 'none';
  document.body.style.overflow = '';
  document.body.classList.add('loader-complete');
});

window.addEventListener('DOMContentLoaded', function () {
  const loader = document.getElementById('site-loader');
  if (!loader || !document.body.classList.contains('page-home')) return;
  if (sabrinaIntroSeen()) {
    loader.style.display = 'none';
    document.body.style.overflow = '';
    document.body.classList.add('loader-complete');
    return;
  }
  const loaderButterfly = document.getElementById('loader-butterfly');
  const positionButterfly = function(x,y) {
    if (!loaderButterfly) return;
    const bounds=loader.getBoundingClientRect();
    const bw=loaderButterfly.offsetWidth || 46, bh=loaderButterfly.offsetHeight || 38;
    loaderButterfly.style.setProperty('left',Math.max(0,Math.min(loader.clientWidth-bw,x-bounds.left-bw*.5))+'px','important');
    loaderButterfly.style.setProperty('top',Math.max(0,Math.min(loader.clientHeight-bh,y-bounds.top-bh*.84))+'px','important');
    loaderButterfly.style.opacity='1';
  };
  function perchButterfly(){
    const target=loader.querySelector('.loader-mark-wrap');
    if(!loaderButterfly || !target) return;
    const t=target.getBoundingClientRect();
    positionButterfly(t.left+t.width*.222,t.top+t.height*.282);
    loaderButterfly.classList.remove('is-entering','is-at-sound-gate');
    loaderButterfly.classList.add('is-at-logo');
  }
  // Always require the original Enter with sound button before starting V67.
  const reduced = document.documentElement.classList.contains('ux-reduced') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  let finished=false, sequenceStarted=false, typingTimer=null, soundGate=null;
  document.body.style.overflow='hidden';
  if (loaderButterfly) loaderButterfly.style.opacity='1';

  function flyButterflyToLogo(done) {
    if (!loaderButterfly) { if (typeof done === 'function') done(); return; }
    if (loaderButterfly.classList.contains('is-at-logo')) { if (typeof done === 'function') done(); return; }
    const target = loader.querySelector('.loader-mark-wrap');
    if (!target || reduced) {
      perchButterfly();
      if (typeof done === 'function') window.setTimeout(done,120);
      return;
    }

    const b = loaderButterfly.getBoundingClientRect();
    const t = target.getBoundingClientRect();
    const bw = loaderButterfly.offsetWidth || b.width || 46;
    const bh = loaderButterfly.offsetHeight || b.height || 38;
    const bounds=loader.getBoundingClientRect();
    const vw = loader.clientWidth;
    const vh = loader.clientHeight;

    /* V60 — Sabrina's red/white annotation is a GUIDE only; no route line is rendered. Route unchanged; final body/feet line aligned to the marked diagonal.
       The butterfly begins low-center, follows the drawn S-shaped loop, climbs around
       the left side of the SL mark, and PERCHES diagonally on the upper curl of S.
       Positioning uses the butterfly's lower body/feet as the landing anchor. */
    const startX = Math.max(18, Math.min(vw - b.width - 18, vw * .43 - b.width * .5));
    const startY = Math.max(vh * .70, Math.min(vh - b.height - 22, vh * .82));
    /* V61: measured directly from Sabrina's final red guide. Use the stable
       loader-mark-wrap rather than the shimmering logo image, so browser zoom,
       resize and mobile layout cannot move the landing point. */
    const perchX = t.left - bounds.left + t.width * .222;
    const perchY = t.top - bounds.top + t.height * .282;
    const footX = bw * .50;
    const footY = bh * .84;
    const endX = perchX - footX;
    const endY = perchY - footY;

    loader.classList.add('butterfly-flying-to-logo');
    loader.classList.remove('loader-awaiting-sound');
    loaderButterfly.classList.remove('is-entering','is-at-sound-gate');
    loaderButterfly.style.position='absolute';
    loaderButterfly.style.left=startX+'px';
    loaderButterfly.style.top=startY+'px';
    loaderButterfly.style.bottom='auto';
    loaderButterfly.style.opacity='1';
    loaderButterfly.style.zIndex='80';

    const points = [
      /* V58: trace Sabrina's annotated loading route. The butterfly stays readable
         while flying, then leans into the same diagonal as the hand-drawn perch. */
      {x:startX,                 y:startY,                 r:-8,  s:.86, o:0},
      {x:vw*.49-bw*.5,      y:vh*.76,                 r:-5,  s:.94, o:.11},
      {x:vw*.535-bw*.5,     y:vh*.68,                 r:2,   s:1.00,o:.22},
      {x:vw*.555-bw*.5,     y:vh*.595,                r:8,   s:1.02,o:.32},
      {x:vw*.535-bw*.5,     y:vh*.535,                r:5,   s:1.01,o:.41},
      {x:vw*.495-bw*.5,     y:vh*.515,                r:-3,  s:1.00,o:.49},
      {x:vw*.475-bw*.5,     y:vh*.555,                r:-7,  s:.96, o:.56},
      {x:vw*.500-bw*.5,     y:vh*.585,                r:0,   s:1.00,o:.63},
      {x:vw*.535-bw*.5,     y:vh*.535,                r:8,   s:1.03,o:.70},
      {x:vw*.525-bw*.5,     y:vh*.440,                r:2,   s:1.01,o:.79},
      {x:vw*.485-bw*.5,     y:vh*.365,                r:-8,  s:.98, o:.87},
      {x:perchX-bw*.50-28,       y:perchY-bh*.84+34,       r:-18, s:.92, o:.95},
      {x:endX,                   y:endY,                   r:51.63,s:.84, o:1}
    ];

    // Use explicit frame positions for the original S-shaped route on both WebKit and Chromium.
    loaderButterfly.style.setProperty('animation','none','important');
    loaderButterfly.style.setProperty('transition','none','important');
    let began=null;
    function frame(now){
      if(finished) return;
      if(began===null) began=now;
      const progress=Math.min(1,(now-began)/1800);
      let i=0;while(i<points.length-2 && progress>points[i+1].o)i++;
      const a=points[i], b=points[i+1], k=(progress-a.o)/(b.o-a.o);
      const lerp=(x,y)=>x+(y-x)*k;
      loaderButterfly.style.setProperty('left',lerp(a.x,b.x)+'px','important');
      loaderButterfly.style.setProperty('top',lerp(a.y,b.y)+'px','important');
      loaderButterfly.style.setProperty('transform','rotate('+lerp(a.r,b.r)+'deg) scale('+lerp(a.s,b.s)+')','important');
      if(progress<1){requestAnimationFrame(frame);return;}
      loaderButterfly.classList.add('is-at-logo');
      loader.classList.add('butterfly-landed');
      if(typeof done==='function')setTimeout(done,100);
    }
    requestAnimationFrame(frame);
  }

  function finishLoader(fast) {
    if (finished) return;
    finished = true;
    if (typingTimer) window.clearInterval(typingTimer);
    if(soundGate) soundGate.remove();
    loader.classList.remove('loader-awaiting-sound');
    loader.classList.add('loader-show-name','loader-show-cross','loader-show-music');
    const welcome = loader.querySelector('.loader-welcome');
    if (welcome) welcome.textContent = 'Welcome to My ePortfolio';
    try { window.SabrinaStopMagicChime?.(); } catch(e) {}
    window.setTimeout(function () { loader.classList.add('loader-exit'); }, fast ? 20 : 260);
    window.setTimeout(function () {
      document.body.style.overflow = '';
      document.body.classList.add('loader-complete');
      try { sessionStorage.setItem('sabrinaHomeIntroSeen','true'); } catch(e) {}
      try { window.dispatchEvent(new CustomEvent('sabrina:loadercomplete')); } catch (e) {}
    }, fast ? 520 : 900);
  }

  function startSequence() {
    if (sequenceStarted || finished) return;
    sequenceStarted = true;
    if (soundGate) soundGate.remove();
    loader.classList.remove('loader-awaiting-sound');
    if (reduced) loader.classList.add('loader-static-intro');
    const welcome = loader.querySelector('.loader-welcome');
    const text = 'Welcome to My ePortfolio';
    let index = 0;
    /* V67: text begins together with the butterfly flight. Welcome types in while
       Sabrina Lin fades in almost immediately, so neither waits for landing. */
    window.setTimeout(function () { loader.classList.add('loader-show-name'); }, 150);
    window.setTimeout(function () {
      typingTimer = window.setInterval(function () {
        index += 1;
        if (welcome) welcome.textContent = text.slice(0,index);
        if (index >= text.length) {
          window.clearInterval(typingTimer);
          window.setTimeout(function () { loader.classList.add('loader-show-cross'); }, 620);
          window.setTimeout(function () { loader.classList.add('loader-show-music'); }, 1080);
          window.setTimeout(function () { finishLoader(false); }, 1850);
        }
      }, 34);
    }, 120);
  }

  function positionButterflyAtSoundGate(){
    if(!loaderButterfly || !soundGate || !soundGate.isConnected)return;
    const g=soundGate.getBoundingClientRect();
    positionButterfly(g.left-g.width*.0356,g.top+g.height*.516);
    loaderButterfly.style.bottom='auto';
    loaderButterfly.classList.add('is-at-sound-gate');
  }
  loader.classList.add('loader-awaiting-sound');
  soundGate=document.createElement('button');
  soundGate.type='button';soundGate.className='loader-sound-gate';
  soundGate.innerHTML='<span class="loader-sound-gate-star">✦</span><span>Enter with sound</span>';
  soundGate.setAttribute('aria-label','Enter Sabrina Lin ePortfolio with sound');
  loader.querySelector('.loader-inner').appendChild(soundGate);
  let arrivalActive = false;
  function flyButterflyToSoundGate() {
    if (!loaderButterfly || sequenceStarted || finished) return;
    if (reduced) { positionButterflyAtSoundGate(); return; }
    const g=soundGate.getBoundingClientRect();
    const bounds=loader.getBoundingClientRect();
    const endX=g.left-g.width*.0356, endY=g.top+g.height*.516;
    const bw=loaderButterfly.offsetWidth || 46;
    const mobile=loader.clientWidth<=760;
    // V54 entry sweep, scaled to the available space, with the V61 gate landing angle.
    const distance=Math.min(mobile?203:342,Math.max(16,endX-bounds.left-bw*.5));
    const points=[{o:0,x:-distance,y:30,r:26,s:.68},
      {o:.28,x:-distance*.66,y:-2,r:10,s:.96},
      {o:.63,x:-distance*.28,y:16,r:22,s:1.02},
      {o:1,x:0,y:0,r:44.91,s:.86}];
    arrivalActive=true;
    loaderButterfly.classList.remove('is-at-sound-gate');
    loaderButterfly.classList.add('is-entering');
    loaderButterfly.style.setProperty('animation','none','important');
    loaderButterfly.style.setProperty('transition','none','important');
    loaderButterfly.style.bottom='auto';
    let began=null;
    function arrivalFrame(now) {
      if(sequenceStarted || finished) {arrivalActive=false;return;}
      if(began===null) began=now;
      const progress=Math.min(1,(now-began)/1350);
      let i=0;while(i<points.length-2 && progress>points[i+1].o)i++;
      const a=points[i],b=points[i+1],k=(progress-a.o)/(b.o-a.o);
      const lerp=(x,y)=>x+(y-x)*k;
      positionButterfly(endX+lerp(a.x,b.x),endY+lerp(a.y,b.y));
      loaderButterfly.style.setProperty('transform','rotate('+lerp(a.r,b.r)+'deg) scale('+lerp(a.s,b.s)+')','important');
      if(progress<1){requestAnimationFrame(arrivalFrame);return;}
      arrivalActive=false;
      loaderButterfly.classList.remove('is-entering');
      positionButterflyAtSoundGate();
    }
    requestAnimationFrame(arrivalFrame);
  }
  requestAnimationFrame(flyButterflyToSoundGate);
  soundGate.addEventListener('click',function(e){
    e.preventDefault();e.stopPropagation();
    if(sequenceStarted || finished)return;
    try { if (typeof window.SabrinaPlayMagicChime === 'function') window.SabrinaPlayMagicChime(); } catch(e) {}
    startSequence();
    try { flyButterflyToLogo(); } catch(e) { perchButterfly(); }
  });

  function refreshLoaderButterflyAnchor() {
    if (!sequenceStarted) {if(!arrivalActive) positionButterflyAtSoundGate();return;}
    if (loaderButterfly && loaderButterfly.classList.contains('is-at-logo')) {
      const target = loader.querySelector('.loader-mark-wrap');
      if (!target) return;
      const t = target.getBoundingClientRect();
      const bw = loaderButterfly.offsetWidth || 46;
      const bh = loaderButterfly.offsetHeight || 38;
      const footX = t.left + t.width * .222;
      const footY = t.top + t.height * .282;
      loaderButterfly.style.position = 'absolute';
      positionButterfly(footX,footY);
      loaderButterfly.style.transform = 'rotate(51.63deg) scale(.84)';
      loaderButterfly.style.transformOrigin = '50% 84%';
    }
  }
  window.addEventListener('resize', refreshLoaderButterflyAnchor, {passive:true});
  window.addEventListener('orientationchange', function(){ window.setTimeout(refreshLoaderButterflyAnchor,80); }, {passive:true});

  // A tap elsewhere does not skip or restart the opening.

});

/* =========================================================
   V12 — dreamy vinyl page music + loader magic chime
   ========================================================= */
(function () {
  'use strict';

  function getPageKey() {
    const body = document.body;
    if (body.classList.contains('page-home')) return 'home';
    if (body.classList.contains('page-foundation')) return 'foundation';
    if (body.classList.contains('page-design')) return 'design';
    if (body.classList.contains('page-research')) return 'research';
    if (body.classList.contains('page-technology')) return 'technology';
    return null;
  }

  let activeMagicCtx = null;
  let loaderMagicAudio = null;
  let magicAttempt = null;
  let magicGeneration = 0;

  function setLoaderMusicProxy(on) {
    const proxy = document.querySelector('.loader-music-proxy');
    if (!proxy) return;
    proxy.classList.toggle('is-playing', !!on);
    proxy.setAttribute('aria-pressed', String(!!on));
    proxy.setAttribute('aria-label', on ? 'Turn loading music off' : 'Turn loading music on');
    const state = proxy.querySelector('.loader-music-state');
    if (state) state.textContent = on ? 'ON' : 'OFF';
  }

  function getLoaderMagicAudio() {
    if (loaderMagicAudio) return loaderMagicAudio;
    const audio = new Audio('assets/audio/loader-magic-chime.wav');
    audio.preload = 'auto';
    audio.autoplay = false;
    audio.playsInline = true;
    audio.volume = 0.78;
    audio.addEventListener('playing', function(){ if(document.body.classList.contains('loader-complete')) stopMagicChime(); else setLoaderMusicProxy(true); });
    audio.addEventListener('ended', function(){ setLoaderMusicProxy(false); });
    audio.addEventListener('pause', function(){ if (audio.ended || audio.currentTime === 0) setLoaderMusicProxy(false); });
    loaderMagicAudio = audio;
    return audio;
  }

  function stopMagicChime() {
    magicGeneration++; magicAttempt = null;
    if (loaderMagicAudio) {
      try { loaderMagicAudio.pause(); loaderMagicAudio.currentTime = 0; } catch (e) {}
    }
    if (activeMagicCtx) { try { activeMagicCtx.close(); } catch (e) {} activeMagicCtx = null; }
    setLoaderMusicProxy(false);
  }
  window.SabrinaStopMagicChime = stopMagicChime;

  function isMagicChimePlaying() {
    const nativePlaying = !!(loaderMagicAudio && !loaderMagicAudio.paused && !loaderMagicAudio.ended);
    const synthPlaying = !!(activeMagicCtx && activeMagicCtx.state !== 'closed' && activeMagicCtx.state !== 'suspended');
    return nativePlaying || synthPlaying;
  }

  function playSynthMagicChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      if (activeMagicCtx) { try { activeMagicCtx.close(); } catch(e) {} }
      const ctx = new AudioCtx();
      activeMagicCtx = ctx;
      try { if (ctx.state === 'suspended') ctx.resume(); } catch(e) {}
      const now = ctx.currentTime;
      if (ctx.state === 'running') setLoaderMusicProxy(true);
      ctx.onstatechange = function(){ if(activeMagicCtx===ctx && ctx.state==='running') setLoaderMusicProxy(true); };

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.exponentialRampToValueAtTime(0.16, now + 0.035);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 2.85);
      master.connect(ctx.destination);

      const shimmerBus = ctx.createGain();
      shimmerBus.gain.value = 0.52;
      shimmerBus.connect(master);

      const notes = [
        [523.25, 0.00, 1.00], [659.25, 0.13, .92], [783.99, 0.27, .86],
        [1046.50, 0.43, .80], [1318.51, 0.62, .62], [1567.98, 0.82, .48]
      ];
      notes.forEach(function(item, index) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        osc.type = index < 3 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(item[0], now + item[1]);
        filter.type='highshelf'; filter.frequency.value=1500; filter.gain.value=4.5;
        gain.gain.setValueAtTime(0.0001, now + item[1]);
        gain.gain.exponentialRampToValueAtTime(0.12 * item[2], now + item[1] + .025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + item[1] + 1.18);
        osc.connect(filter); filter.connect(gain); gain.connect(shimmerBus);
        osc.start(now + item[1]); osc.stop(now + item[1] + 1.25);
      });

      const sweep = ctx.createOscillator();
      const sweepGain = ctx.createGain();
      sweep.type='sine';
      sweep.frequency.setValueAtTime(360, now + .12);
      sweep.frequency.exponentialRampToValueAtTime(2100, now + 1.10);
      sweepGain.gain.setValueAtTime(.0001, now + .12);
      sweepGain.gain.exponentialRampToValueAtTime(.055, now + .55);
      sweepGain.gain.exponentialRampToValueAtTime(.0001, now + 1.35);
      sweep.connect(sweepGain); sweepGain.connect(master);
      sweep.start(now + .12); sweep.stop(now + 1.42);

      [0.34,0.56,0.79,1.02,1.28,1.48].forEach(function(offset, i){
        const osc=ctx.createOscillator(); const g=ctx.createGain();
        osc.type='sine';
        osc.frequency.value=[1760,2093,2349,2637,3136,3520][i];
        g.gain.setValueAtTime(.0001,now+offset);
        g.gain.exponentialRampToValueAtTime(.052,now+offset+.008);
        g.gain.exponentialRampToValueAtTime(.0001,now+offset+.24);
        osc.connect(g); g.connect(master); osc.start(now+offset); osc.stop(now+offset+.27);
      });

      window.setTimeout(function(){
        if (activeMagicCtx === ctx) {
          try { ctx.close(); } catch(e) {}
          activeMagicCtx = null;
          setLoaderMusicProxy(false);
        }
      }, 3000);
      return ctx.state !== 'suspended';
    } catch (e) { return false; }
  }

  function playMagicChime() {
    if (!document.body.classList.contains('page-home') || document.body.classList.contains('loader-complete') || document.getElementById('site-loader')?.classList.contains('loader-exit')) return false;
    if (isMagicChimePlaying()) return true;
    // A deliberate gesture may retry an autoplay attempt, but ordinary timers never restart a playing chime.
    const gesture = !!(navigator.userActivation && navigator.userActivation.isActive);
    if (magicAttempt && !gesture) return true;
    const generation = ++magicGeneration;
    try {
      const audio = getLoaderMagicAudio();
      if (activeMagicCtx) { try { activeMagicCtx.close(); } catch(e) {} activeMagicCtx=null; }
      try { audio.currentTime = 0; } catch(e) {}
      magicAttempt = Promise.resolve(audio.play()).then(function(){
        if (generation !== magicGeneration) return;
        magicAttempt=null;
        if (document.body.classList.contains('loader-complete')) {stopMagicChime();return;}
        setLoaderMusicProxy(true);
      }).catch(function(){
        if(generation !== magicGeneration) return;
        magicAttempt=null;
        if(gesture && !document.body.classList.contains('loader-complete')) playSynthMagicChime();
      });
      return true;
    } catch(e) { magicAttempt=null; return gesture ? playSynthMagicChime() : false; }
  }

  /* Public hooks used by the loader's first-gesture audio unlock path. */
  window.SabrinaPlayMagicChime = playMagicChime;
  window.SabrinaIsMagicChimePlaying = isMagicChimePlaying;

  function loadSpotifyIframeApi() {
    if (window.SpotifyIframeApi) return Promise.resolve(window.SpotifyIframeApi);
    if (window.__sabrinaSpotifyApiPromise) return window.__sabrinaSpotifyApiPromise;
    window.__sabrinaSpotifyApiPromise = new Promise(function (resolve, reject) {
      let loadTimeout;
      const fail = function () { window.clearTimeout(loadTimeout); const script = document.querySelector('script[data-sabrina-spotify-api]'); if (script) script.remove(); window.__sabrinaSpotifyApiPromise = null; reject(new Error('Spotify player unavailable')); };
      loadTimeout = window.setTimeout(fail, 15000);
      const previousReady = window.onSpotifyIframeApiReady;
      window.onSpotifyIframeApiReady = function (IFrameAPI) {
        window.clearTimeout(loadTimeout);
        window.SpotifyIframeApi = IFrameAPI;
        if (typeof previousReady === 'function') previousReady(IFrameAPI);
        resolve(IFrameAPI);
      };
      if (!document.querySelector('script[data-sabrina-spotify-api]')) {
        const script = document.createElement('script');
        script.src = 'https://open.spotify.com/embed/iframe-api/v1';
        script.async = true;
        script.dataset.sabrinaSpotifyApi = 'true';
        script.addEventListener('error', fail, {once:true});
        document.body.appendChild(script);
      }
    });
    return window.__sabrinaSpotifyApiPromise;
  }

  /* Start downloading the Spotify iframe API as soon as deferred main.js executes.
     On page-to-page navigation this removes an avoidable wait before a persisted ON state can resume. */
  // Load Spotify only after the visitor has opted in (or on a subsequent page with an active choice).

  window.addEventListener('DOMContentLoaded', function () {
    const config = window.SABRINA_MUSIC;
    const pageKey = getPageKey();
    if (!config || !pageKey || !config.pages || !config.pages[pageKey]) return;
    const track = config.pages[pageKey];

    const dock = document.createElement('div');
    dock.className = 'music-dock music-disc-dock';
    dock.setAttribute('data-page-music', pageKey);
    dock.innerHTML = [
      '<div class="music-panel dreamy-music-panel" aria-label="Page music details">',
        '<div class="music-meta">',
          '<div class="music-meta-copy">',
            '<p class="music-eyebrow">Page music</p>',
            '<p class="music-track-title"></p>',
            '<p class="music-artist"></p>',
          '</div>',
          '<a class="music-open" target="_blank" rel="noopener">Spotify ↗</a>',
        '</div>',
        '<div class="spotify-embed-host" aria-label="Spotify music player"></div>',
      '</div>',
      '<button class="music-toggle music-disc-toggle" type="button" aria-pressed="false" aria-label="Turn page music on">',
        '<span class="vinyl-disc" aria-hidden="true"><span class="vinyl-shine"></span><span class="vinyl-center"></span></span>',
        '<span class="music-disc-word" aria-hidden="true">MUSIC</span>',
        '<span class="music-disc-state music-center-state" aria-hidden="true">OFF</span>',
      '</button>',
      '<span class="music-note-float note-a" aria-hidden="true">♪</span>',
      '<span class="music-note-float note-b" aria-hidden="true">♫</span>',
      '<span class="music-note-float note-c" aria-hidden="true">♩</span>'
    ].join('');
    document.body.appendChild(dock);

    const toggle = dock.querySelector('.music-toggle');
    const state = dock.querySelector('.music-disc-state');
    const loaderProxy = document.querySelector('.loader-music-proxy');
    const loaderProxyState = loaderProxy ? loaderProxy.querySelector('.loader-music-state') : null;
    const title = dock.querySelector('.music-track-title');
    const artist = dock.querySelector('.music-artist');
    const openLink = dock.querySelector('.music-open');
    const host = dock.querySelector('.spotify-embed-host');
    const playerPanel = dock.querySelector('.dreamy-music-panel');
    playerPanel.classList.add('sabrina-player-fallback');
    playerPanel.setAttribute('role','region');
    playerPanel.setAttribute('aria-label','Music playback');
    playerPanel.setAttribute('aria-hidden','true');
    playerPanel.inert = true;
    const help = document.createElement('p');
    help.className = 'sabrina-player-help';
    help.setAttribute('role','status');
    help.textContent = 'If music does not start, tap Play in the Spotify player.';
    const closePlayer = document.createElement('button');
    closePlayer.type = 'button';
    closePlayer.className = 'sabrina-player-close';
    closePlayer.textContent = 'Cancel';
    playerPanel.append(help, closePlayer);
    document.body.appendChild(playerPanel);
    let panelTimer = null;
    function hidePlayer() {
      window.clearTimeout(panelTimer); panelTimer = null;
      playerPanel.classList.remove('is-playback-help');
      playerPanel.setAttribute('aria-hidden','true');
      playerPanel.inert = true;
    }
    function showPlayer() {
      if (!enabled || actualPlaying) return;
      playerPanel.classList.add('is-playback-help');
      playerPanel.setAttribute('aria-hidden','false');
      playerPanel.inert = false;
    }
    function schedulePlayerHelp() {
      window.clearTimeout(panelTimer);
      panelTimer = window.setTimeout(showPlayer, 2300);
    }
    closePlayer.addEventListener('click', function () { turnOff(true); toggle.focus(); });
    title.textContent = track.title || 'Background music';
    artist.textContent = track.artist || '';
    openLink.href = track.spotifyUrl || config.playlistInspiration || '#';

    let controller = null;
    let controllerPromise = null;
    let enabled = false;
    const MUSIC_PREF_KEY = 'sabrinaPageMusicOptInV2';

    // A new tab/session starts silent. Explicit ON is retained across pages in this session.
    function readMusicPreference() {
      try { return window.sessionStorage.getItem(MUSIC_PREF_KEY) === 'true'; }
      catch (e) { return enabled; }
    }
    function writeMusicPreference(value) {
      try { window.sessionStorage.setItem(MUSIC_PREF_KEY, value ? 'true' : 'false'); } catch (e) {}
    }

    let actualPlaying = false;
    let playbackHeartbeat = 0;
    let recoveryTimer = null;
    let lastSpotifyPaused = true;
    let lastSpotifyBuffering = false;
    let lastPlayRequestAt = 0;
    function setActualPlaying(value) {
      actualPlaying = !!value && enabled;
      dock.classList.toggle('is-playing', actualPlaying);
      if (actualPlaying) hidePlayer();
      updateMusicStatus();
    }
    function schedulePlaybackRecovery() {
      /* Let Spotify buffering settle. Repeated play() calls during buffering were causing
         the stop/start experience heard on Home and mobile. */
      if (!enabled || recoveryTimer || lastSpotifyBuffering) return;
      recoveryTimer = window.setTimeout(function () {
        recoveryTimer = null;
        if (enabled && !actualPlaying && lastSpotifyPaused && !lastSpotifyBuffering) requestPlayback(false);
      }, 3200);
    }
    function updateMusicStatus() {
      const pending = enabled && !actualPlaying;
      dock.classList.toggle('is-pending', pending);
      if (state) state.textContent = !enabled ? 'OFF' : pending ? 'WAIT' : 'ON';
      const description = !enabled ? 'Music off. Turn page music on' : pending ? 'Waiting for music playback. Open player or cancel' : 'Music playing. Turn page music off';
      toggle.setAttribute('aria-label', description);
      // Keep the accessible label without a floating tooltip.
      toggle.removeAttribute('title');
      if (state) state.removeAttribute('title');
    }

    function syncUI() {
      dock.classList.toggle('is-enabled', enabled);
      toggle.setAttribute('aria-pressed', String(enabled));
      updateMusicStatus();
      /* The loading record controls only the intro magic chime. Keep it independent
         from the content-page Spotify ON/OFF state. */
      if (loaderProxy && document.body.classList.contains('loader-complete')) {
        loaderProxy.classList.remove('is-playing');
        loaderProxy.setAttribute('aria-pressed','false');
        loaderProxy.setAttribute('aria-label','Turn loading music on');
        if (loaderProxyState) loaderProxyState.textContent='OFF';
      }
    }

    function ensureController() {
      if (controller) return Promise.resolve(controller);
      if (controllerPromise) return controllerPromise;
      controllerPromise = loadSpotifyIframeApi().then(function (IFrameAPI) {
        return new Promise(function (resolve, reject) {
          const createTimeout=window.setTimeout(function(){reject(new Error("Spotify controller timed out"));},12000);
          const mount = document.createElement('div');
          mount.className = 'spotify-controller-mount';
          host.replaceChildren(mount);
          IFrameAPI.createController(mount, {width:Math.max(240,Math.round(playerPanel.clientWidth-28)), height:152, uri:track.spotifyUri}, function (newController) {
            window.clearTimeout(createTimeout);
            if(controller && controller!==newController){try{newController.destroy();}catch(e){}return;}
            controller = newController;
            if(!enabled){try{controller.pause();}catch(e){}}
            const hardenSpotifyIframe = function () {
              const iframe = host.querySelector('iframe');
              if (iframe) {
                iframe.setAttribute('allow', 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture');
                iframe.setAttribute('allowfullscreen', '');
              }
            };
            hardenSpotifyIframe();
            window.setTimeout(hardenSpotifyIframe, 120);
            window.setTimeout(hardenSpotifyIframe, 480);
            controller.addListener('ready', function () {
              hardenSpotifyIframe();
              /* If the visitor already chose MUSIC ON on the previous page, start at the
                 very first controller-ready moment instead of waiting for a later retry. */
              if (enabled && (!document.body.classList.contains('page-home') || document.body.classList.contains('loader-complete'))) {
                try { controller.play(); lastPlayRequestAt = Date.now(); } catch (e) {}
              }
            });
            controller.addListener('playback_started', function () {
              if(!enabled){try{controller.pause();}catch(e){}return;}
              playbackHeartbeat = Date.now();
              lastSpotifyPaused = false;
              lastSpotifyBuffering = false;
              setActualPlaying(true);
            });
            controller.addListener('playback_update', function (event) {
              if (!event || !event.data) return;
              playbackHeartbeat = Date.now();
              const data = event.data;
              if(!enabled){if(data.isPaused===false){try{controller.pause();}catch(e){}}return;}
              lastSpotifyPaused = !!data.isPaused;
              lastSpotifyBuffering = !!data.isBuffering;
              const nowPlaying = data.isPaused === false && data.isBuffering === false;
              setActualPlaying(nowPlaying);
              /* Buffering is allowed to settle naturally. Only a confirmed pause before the
                 end of the track schedules one gentle resume attempt. */
              const duration = Number(data.duration || 0);
              const position = Number(data.position || 0);
              const ended = duration > 0 && position >= Math.max(0, duration - 1200);
              if (ended && lastSpotifyPaused) {turnOff(true);return;}
              if (enabled && lastSpotifyPaused && !lastSpotifyBuffering) {schedulePlaybackRecovery();schedulePlayerHelp();}
            });
            resolve(controller);
          });
        });
      });
      return controllerPromise;
    }

    function requestPlayback(force) {
      if (document.body.classList.contains('page-home') && !document.body.classList.contains('loader-complete')) return;
      if (!enabled) return;
      const now = Date.now();
      if (!force && now - lastPlayRequestAt < 2800) return;
      lastPlayRequestAt = now;
      if (controller) {
        try { controller.play(); } catch(e) {}
        return;
      }
      ensureController().then(function(c){ if (enabled) { try { c.play(); } catch(e) {} } }).catch(function(){controllerPromise=null; if(enabled){help.textContent='Spotify could not load. Open the Spotify link to listen, or cancel and try again.'; showPlayer();}});
    }
    function turnOn(fromUserGesture, persist) {
      enabled = true;
      if (persist !== false) writeMusicPreference(true);
      syncUI();
      if (document.body.classList.contains('page-home')) {
        if (fromUserGesture && !document.body.classList.contains('loader-complete')) {
          playMagicChime();
          return;
        }
        try { if (typeof window.SabrinaStopMagicChime === 'function') window.SabrinaStopMagicChime(); } catch(e) {}
      }
      requestPlayback(true);
      schedulePlayerHelp();
    }
    function turnOff(persist) {
      enabled = false;
      hidePlayer();
      if (persist !== false) writeMusicPreference(false);
      if (controller) { try { controller.pause(); } catch(e) {} }
      window.clearTimeout(recoveryTimer); recoveryTimer = null;
      setActualPlaying(false);
      syncUI();
    }

    if (loaderProxy) {
      loaderProxy.addEventListener('click', function (event) {
        event.preventDefault();
        event.stopPropagation();
        const isOn = loaderProxy.getAttribute('aria-pressed') === 'true';
        if (isOn) stopMagicChime(); else playMagicChime();
      });
    }

    // Quiet fixed corner control: brief feedback only on a deliberate ON tap.
    let noteFeedbackTimer = null;
    function clearNoteFeedback() {
      window.clearTimeout(noteFeedbackTimer);
      noteFeedbackTimer = null;
      dock.classList.remove('is-note-feedback');
    }
    function showNoteFeedback() {
      clearNoteFeedback();
      if (document.documentElement.classList.contains('ux-reduced') ||
          (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
      dock.classList.add('is-note-feedback');
      noteFeedbackTimer = window.setTimeout(clearNoteFeedback, 2000);
    }
    dock.classList.remove('is-scrolling', 'is-hovering');
    toggle.addEventListener('click', function(event) {
      event.stopPropagation();
      if (enabled) { clearNoteFeedback(); turnOff(true); }
      else { turnOn(true, true); showNoteFeedback(); }
    });

    // Do not construct an external iframe during the intro or while music is OFF.

    /* Persist the visitor's choice across all five pages. ON/OFF is an intent state;
       the rotating record/notes only begin after Spotify reports real playback. */
    const introActive = document.body.classList.contains('page-home') && !document.body.classList.contains('loader-complete');
    if (introActive) {
      writeMusicPreference(false);
      window.addEventListener('sabrina:loadercomplete', function () {
        stopMagicChime();
        clearNoteFeedback();
        turnOff(true);
      }, {once:true});
    }
    let shouldResumeMusic = !introActive && readMusicPreference();
    enabled = shouldResumeMusic;
    syncUI();
    function resumePersistedMusic() {
      if (!enabled) return;
      if (document.body.classList.contains('page-home')) {
        try { if (typeof window.SabrinaStopMagicChime === 'function') window.SabrinaStopMagicChime(); } catch(e) {}
      }
      ensureController().then(function(c){
        if (!enabled) return;
        try { c.play(); lastPlayRequestAt = Date.now(); } catch(e) { requestPlayback(true); }
      }).catch(function(){ requestPlayback(true); });
    }
    if (shouldResumeMusic && document.body.classList.contains('page-home') && !document.body.classList.contains('loader-complete')) {
      window.addEventListener('sabrina:loadercomplete', resumePersistedMusic, { once:true });
    } else if (shouldResumeMusic) {
      resumePersistedMusic();
      schedulePlayerHelp();
    }

    // Preserve the session choice on navigation. The fallback exposes Spotify's own Play control.
    window.addEventListener('pagehide', function(){
      if(controller){try{controller.pause();}catch(e){}}
      setActualPlaying(false);
    });
    window.addEventListener('pageshow', function(event){
      if(!event.persisted)return;
      enabled=!(document.body.classList.contains('page-home') && !document.body.classList.contains('loader-complete')) && readMusicPreference();
      syncUI();
      if(!enabled){hidePlayer();if(controller){try{controller.pause()}catch(e){}}setActualPlaying(false);return;}
      requestPlayback(true);schedulePlayerHelp();
    });
    window.addEventListener('storage',function(event){if(event.key===MUSIC_PREF_KEY){if(readMusicPreference())turnOn(false,false);else turnOff(false);}});

  });
})();


/* V34 — mobile/touch parity for desktop hover interactions. */
window.addEventListener('DOMContentLoaded', function () {
  const coarse = window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches;
  if (!coarse) return;

  const touchTargets = document.querySelectorAll([
    '.flip-face','.card','.principle','.quote-card','.featured-project',
    '.research-flow > div','.tech-art > div','.direction-track span','.experience-line span',
    '.highlight-upgraded span','.foundation-terms','.definition-layout','.philosophy-visual-card',
    '.philosophy-visual-copy','.pathway-step','.compact-foundation-card','.trend-card','.theory-card',
    '.artifact-showcase-card','.foundation-reflection .card','.page-progress-card','.callout',
    '.folds details','.home-philosophy-teaser','.philosophy-side-card-v18','.philosophy-video-right-v18'
  ].join(','));

  touchTargets.forEach(function (item) {
    let timer = null;
    item.addEventListener('pointerdown', function (event) {
      if (event.pointerType === 'mouse') return;
      item.classList.add('is-touch-active');
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(function () { item.classList.remove('is-touch-active'); }, 1100);
    }, { passive:true });
  });

  const heroName = document.querySelector('.page-home .hero-name');
  if (heroName) {
    let heroTimer = null;
    heroName.addEventListener('pointerdown', function (event) {
      if (event.pointerType === 'mouse') return;
      heroName.classList.add('is-touch-active');
      if (heroTimer) window.clearTimeout(heroTimer);
      heroTimer = window.setTimeout(function(){ heroName.classList.remove('is-touch-active'); }, 2200);
    }, { passive:true });
  }
});


/* =========================================================
   V71 — v70 baseline: Home butterfly is stationary at its calibrated Sabrina-S perch; Loading animation remains unchanged.
   Flight route is preserved. Landing uses the butterfly's lower body/feet as
   the anchor, then aligns its brown body axis to the measured red-line angle.
   The final anchor is recomputed from the target element after resize/zoom,
   orientation changes, font loading, and the name-entry animation.
   ========================================================= */
(function(){
  'use strict';
  let hasFlown=false;
  const HOME_ROTATION=59.05;
  const HOME_SCALE=.86;

  function homeGeometry(){
    const butterfly=document.getElementById('home-butterfly');
    const target=document.querySelector('.hero-name-sabrina');
    const stage=document.querySelector('.hero-name-stage');
    if(!butterfly || !target || !stage) return null;
    const t=target.getBoundingClientRect();
    const s=stage.getBoundingClientRect();
    const bw=butterfly.offsetWidth || 46;
    const bh=butterfly.offsetHeight || 38;
    /* Measured from Sabrina's final Home red guide: the feet sit on the
       upper-left S stroke at 8.6% across and 34.5% down the Sabrina word box. */
    const footViewportX=t.left + t.width*.120;
    const footViewportY=t.top + t.height*.215;
    return {butterfly,target,stage,t,s,bw,bh,footViewportX,footViewportY,
      left:footViewportX-s.left-bw*.50,
      top:footViewportY-s.top-bh*.84};
  }

  function placeHomeButterfly(){
    const g=homeGeometry();
    if(!g || !g.butterfly.classList.contains('is-landed')) return;
    const b=g.butterfly;
    b.style.position='absolute';
    b.style.left=g.left+'px';
    b.style.top=g.top+'px';
    b.style.opacity='1';
    b.style.transformOrigin='50% 84%';
    b.style.transform='rotate('+HOME_ROTATION+'deg) scale('+HOME_SCALE+')';
    b.style.zIndex='8';
  }

  function flyHomeButterfly(){
    if(hasFlown) return;
    const g=homeGeometry();
    if(!g) return;
    hasFlown=true;
    const butterfly=g.butterfly;

    /* V71: Home butterfly no longer travels across the page.
       It appears directly at the calibrated Sabrina-S perch while
       the wing animations continue independently on its child elements. */
    butterfly.style.animation='none';
    if(butterfly.getAnimations){
      butterfly.getAnimations().forEach(function(anim){ anim.cancel(); });
    }
    butterfly.classList.add('is-landed');
    placeHomeButterfly();
  }

  function refresh(){
    if(!hasFlown) return;
    window.requestAnimationFrame(placeHomeButterfly);
  }

  window.addEventListener('sabrina:loadercomplete',flyHomeButterfly,{once:true});
  if(document.body.classList.contains('loader-complete')) window.setTimeout(flyHomeButterfly,60);
  window.addEventListener('resize',refresh,{passive:true});
  window.addEventListener('orientationchange',function(){window.setTimeout(refresh,90);},{passive:true});
  document.querySelectorAll('.hero-name-part').forEach(function(el){el.addEventListener('animationend',refresh);});
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(refresh).catch(function(){});
  if(window.ResizeObserver){
    const ro=new ResizeObserver(refresh);
    const target=document.querySelector('.hero-name-sabrina');
    const stage=document.querySelector('.hero-name-stage');
    if(target) ro.observe(target);
    if(stage) ro.observe(stage);
  }
})();
