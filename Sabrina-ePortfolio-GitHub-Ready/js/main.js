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

  /* Homepage learning cards. */
  document.querySelectorAll('.flip-control').forEach(function (button) {
    let pinned = false;
    let hovering = false;
    const front = button.querySelector('.flip-front');
    const back = button.querySelector('.flip-back');
    if (!front || !back) return;
    const subject = button.dataset.subject || 'Portfolio card';
    const frontLabel = button.getAttribute('aria-label') || ('Flip ' + subject + ' card');
    const backLabel = subject + ': ' + back.textContent.replace(/\s+/g, ' ').trim() + ' Activate to show the front.';
    function update() {
      const flipped = pinned || hovering;
      button.classList.toggle('is-flipped', flipped);
      button.setAttribute('aria-pressed', String(pinned));
      button.setAttribute('aria-label', flipped ? backLabel : frontLabel);
      front.setAttribute('aria-hidden', String(flipped));
      back.setAttribute('aria-hidden', String(!flipped));
    }
    button.addEventListener('pointerenter', function (event) {
      if (event.pointerType === 'mouse') { hovering = true; update(); }
    });
    button.addEventListener('pointerleave', function () { hovering = false; update(); });
    button.addEventListener('click', function () { pinned = !pinned; hovering = false; update(); });
    button.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') { pinned = false; hovering = false; update(); }
    });
    update();
  });

  /* Vertical YouTube poster: load the player only after the visitor clicks. */
  document.querySelectorAll('.video-poster[data-youtube-id]').forEach(function (button) {
    button.addEventListener('click', function () {
      const id = button.dataset.youtubeId;
      const iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0';
      iframe.title = 'My Educational Philosophy and Technology by Sabrina Lin';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.allowFullscreen = true;
      iframe.setAttribute('loading', 'eager');
      if (button.classList.contains('philosophy-video-inline-v17')) iframe.classList.add('philosophy-video-inline-v17-player');
      button.replaceWith(iframe);
    }, { once: true });
  });
});


/* V7 — dreamy Home loader + Foundation guide. */
/* Mobile Safari can restore a previously completed Home from the back/forward cache.
   Reload only that cached Home restoration so the branded loader runs again. */
window.addEventListener('pageshow', function (event) {
  if (event.persisted && document.body.classList.contains('page-home') && document.body.classList.contains('loader-complete')) {
    window.location.reload();
  }
});

window.addEventListener('DOMContentLoaded', function () {
  const loader = document.getElementById('site-loader');
  if (loader && document.body.classList.contains('page-home')) {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let finished = false;
    let typingTimer;
    const finishLoader = function (fast) {
      if (finished) return;
      finished = true;
      if (typingTimer) window.clearInterval(typingTimer);
      loader.classList.add('loader-show-name','loader-show-cross','loader-show-music');
      window.setTimeout(function () { loader.classList.add('loader-exit'); }, fast ? 20 : 260);
      window.setTimeout(function () {
        document.body.style.overflow = '';
        document.body.classList.add('loader-complete');
        try { window.dispatchEvent(new CustomEvent('sabrina:loadercomplete')); } catch (e) {}
      }, fast ? 520 : 900);
    };
    if (reduce) {
      /* Mobile parity: never remove the branded loader just because the device has
         Reduce Motion enabled. Keep the same sequence, but use gentler timing. */
      document.body.style.overflow = 'hidden';
      const welcome = loader.querySelector('.loader-welcome');
      if (welcome) welcome.textContent = 'Welcome to My ePortfolio';
      window.setTimeout(function () { loader.classList.add('loader-show-name'); }, 180);
      window.setTimeout(function () { loader.classList.add('loader-show-cross'); }, 560);
      window.setTimeout(function () { loader.classList.add('loader-show-music'); }, 920);
      window.setTimeout(function () { finishLoader(false); }, 1700);
    } else {
      document.body.style.overflow = 'hidden';
      const welcome = loader.querySelector('.loader-welcome');
      const text = 'Welcome to My ePortfolio';
      let index = 0;
      window.setTimeout(function () {
        typingTimer = window.setInterval(function () {
          index += 1;
          if (welcome) welcome.textContent = text.slice(0,index);
          if (index >= text.length) {
            window.clearInterval(typingTimer);
            window.setTimeout(function () { loader.classList.add('loader-show-name'); }, 180);
            window.setTimeout(function () { loader.classList.add('loader-show-cross'); }, 620);
            window.setTimeout(function () { loader.classList.add('loader-show-music'); }, 1080);
            window.setTimeout(function () { finishLoader(false); }, 1700);
          }
        }, 34);
      }, 360);
      /* On a first-ever visit, Chrome/Safari may block audible autoplay until a user gesture.
         If the visitor clicks the loader while audio is still blocked, start the chime first
         and give it a brief head start before the fast transition. */
      loader.addEventListener('click', function () {
        const needsSoundUnlock = typeof window.SabrinaIsMagicChimePlaying === 'function' && !window.SabrinaIsMagicChimePlaying();
        if (needsSoundUnlock && typeof window.SabrinaPlayMagicChime === 'function') {
          try { window.SabrinaPlayMagicChime(); } catch(e) {}
          window.setTimeout(function(){ finishLoader(true); }, 320);
        } else {
          finishLoader(true);
        }
      });
      loader.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          const needsSoundUnlock = typeof window.SabrinaIsMagicChimePlaying === 'function' && !window.SabrinaIsMagicChimePlaying();
          if (needsSoundUnlock && typeof window.SabrinaPlayMagicChime === 'function') {
            try { window.SabrinaPlayMagicChime(); } catch(e) {}
            window.setTimeout(function(){ finishLoader(true); }, 320);
          } else {
            finishLoader(true);
          }
        }
      });
    }
  }

  const quickNav = document.querySelector('[data-foundation-quicknav]');
  const firstSection = document.getElementById('definition-section');
  const lastSection = document.getElementById('trends-section');
  const foundationSections = ['definition-section','theories-section','history-section','scholars-section','trends-section']
    .map(function (id) { return document.getElementById(id); }).filter(Boolean);
  if (quickNav && firstSection && lastSection) {
    const updateQuickNav = function () {
      const y = window.scrollY + window.innerHeight * .36;
      const startY = firstSection.getBoundingClientRect().top + window.scrollY;
      const endY = lastSection.getBoundingClientRect().bottom + window.scrollY;
      quickNav.classList.toggle('is-active', y >= startY && y <= endY);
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

  function setLoaderMusicProxy(on) {
    const proxy = document.querySelector('.loader-music-proxy');
    if (!proxy) return;
    proxy.classList.toggle('is-playing', !!on);
    proxy.setAttribute('aria-pressed', String(!!on));
    const state = proxy.querySelector('.loader-music-state');
    if (state) state.textContent = on ? 'ON' : 'OFF';
  }

  function getLoaderMagicAudio() {
    if (loaderMagicAudio) return loaderMagicAudio;
    const audio = new Audio('Sabrina-ePortfolio-GitHub-Ready/audio/loader-magic-chime.wav');
    audio.preload = 'auto';
    audio.autoplay = true;
    audio.playsInline = true;
    audio.volume = 0.78;
    audio.addEventListener('playing', function(){ setLoaderMusicProxy(true); });
    audio.addEventListener('ended', function(){ setLoaderMusicProxy(false); });
    audio.addEventListener('pause', function(){ if (audio.ended || audio.currentTime === 0) setLoaderMusicProxy(false); });
    loaderMagicAudio = audio;
    return audio;
  }

  function stopMagicChime() {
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
      setLoaderMusicProxy(true);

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
    if (!document.body.classList.contains('page-home') || document.body.classList.contains('loader-complete')) return false;
    try {
      const audio = getLoaderMagicAudio();
      try { audio.currentTime = 0; } catch(e) {}
      const attempt = audio.play();
      if (attempt && typeof attempt.then === 'function') {
        attempt.then(function(){ setLoaderMusicProxy(true); }).catch(function(){
          /* Audible autoplay can be blocked by Chrome/Safari before a user gesture.
             Keep Web Audio as a fallback; the first pointer/key gesture will retry. */
          playSynthMagicChime();
        });
      }
      return true;
    } catch (e) {
      return playSynthMagicChime();
    }
  }

  /* Public hooks used by the loader's first-gesture audio unlock path. */
  window.SabrinaPlayMagicChime = playMagicChime;
  window.SabrinaIsMagicChimePlaying = isMagicChimePlaying;

  function loadSpotifyIframeApi() {
    if (window.SpotifyIframeApi) return Promise.resolve(window.SpotifyIframeApi);
    if (window.__sabrinaSpotifyApiPromise) return window.__sabrinaSpotifyApiPromise;
    window.__sabrinaSpotifyApiPromise = new Promise(function (resolve) {
      const previousReady = window.onSpotifyIframeApiReady;
      window.onSpotifyIframeApiReady = function (IFrameAPI) {
        window.SpotifyIframeApi = IFrameAPI;
        if (typeof previousReady === 'function') previousReady(IFrameAPI);
        resolve(IFrameAPI);
      };
      if (!document.querySelector('script[data-sabrina-spotify-api]')) {
        const script = document.createElement('script');
        script.src = 'https://open.spotify.com/embed/iframe-api/v1';
        script.async = true;
        script.dataset.sabrinaSpotifyApi = 'true';
        document.body.appendChild(script);
      }
    });
    return window.__sabrinaSpotifyApiPromise;
  }

  window.addEventListener('DOMContentLoaded', function () {
    /* Loading intro: best-effort automatic magic chime. Modern browsers may block audible autoplay;
       if that happens, the first pointer/key interaction during the loader immediately triggers it. */
    if (document.body.classList.contains('page-home') && !document.body.classList.contains('loader-complete')) {
      /* Try immediately and retry once shortly after. Browsers that allow audible autoplay
         will start the intro automatically; restricted browsers will still use the first gesture fallback. */
      try { playMagicChime(); } catch(e) {}
      window.setTimeout(function(){
        if (!isMagicChimePlaying()) {
          try { playMagicChime(); } catch(e) {}
        }
      }, 260);
      const fallbackMagic = function(event){
        if (event && event.target && event.target.closest && event.target.closest('.loader-music-proxy')) return;
        if (!document.body.classList.contains('loader-complete') && !isMagicChimePlaying()) { try { playMagicChime(); } catch(e) {} }
        document.removeEventListener('pointerdown', fallbackMagic, true);
        document.removeEventListener('keydown', fallbackMagic, true);
      };
      document.addEventListener('pointerdown', fallbackMagic, true);
      document.addEventListener('keydown', fallbackMagic, true);
    }

    if (document.body.classList.contains('page-home')) {
      window.addEventListener('load', function(){
        if (!document.body.classList.contains('loader-complete') && !isMagicChimePlaying()) {
          try { playMagicChime(); } catch(e) {}
        }
      }, { once:true });
      window.addEventListener('pageshow', function(){
        if (!document.body.classList.contains('loader-complete') && !isMagicChimePlaying()) {
          try { playMagicChime(); } catch(e) {}
        }
      }, { once:true });
    }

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
        '<span class="music-disc-state" aria-hidden="true">OFF</span>',
      '</button>'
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
    title.textContent = track.title || 'Background music';
    artist.textContent = track.artist || '';
    openLink.href = track.spotifyUrl || config.playlistInspiration || '#';

    let controller = null;
    let controllerPromise = null;
    let enabled = false;
    const MUSIC_PREF_KEY = 'sabrinaMusicEnabled';

    function readMusicPreference() {
      try { return window.localStorage.getItem(MUSIC_PREF_KEY) === 'true'; }
      catch (e) { return false; }
    }
    function writeMusicPreference(value) {
      try { window.localStorage.setItem(MUSIC_PREF_KEY, value ? 'true' : 'false'); } catch (e) {}
    }

    function syncUI() {
      dock.classList.toggle('is-playing', enabled);
      toggle.setAttribute('aria-pressed', String(enabled));
      if (state) state.textContent = enabled ? 'ON' : 'OFF';
      /* The loading record controls only the intro magic chime. Keep it independent
         from the content-page Spotify ON/OFF state. */
      if (loaderProxy && document.body.classList.contains('loader-complete')) {
        loaderProxy.classList.remove('is-playing');
        loaderProxy.setAttribute('aria-pressed','false');
        loaderProxy.setAttribute('aria-label','Turn loading music on');
        if (loaderProxyState) loaderProxyState.textContent='OFF';
      }
      toggle.setAttribute('aria-label', enabled ? 'Turn page music off' : 'Turn page music on');
    }

    function ensureController() {
      if (controller) return Promise.resolve(controller);
      if (controllerPromise) return controllerPromise;
      controllerPromise = loadSpotifyIframeApi().then(function (IFrameAPI) {
        return new Promise(function (resolve) {
          IFrameAPI.createController(host, {width:'100%', height:80, uri:track.spotifyUri, theme:'light'}, function (newController) {
            controller = newController;
            controller.addListener('playback_started', function () { dock.classList.add('is-playing'); });
            controller.addListener('playback_update', function (event) {
              if (event && event.data && event.data.isPaused && !enabled) dock.classList.remove('is-playing');
            });
            resolve(controller);
          });
        });
      });
      return controllerPromise;
    }

    function turnOn(fromUserGesture, persist) {
      enabled = true;
      if (persist !== false) writeMusicPreference(true);
      syncUI();
      if (fromUserGesture && document.body.classList.contains('page-home') && !document.body.classList.contains('loader-complete')) playMagicChime();
      ensureController().then(function(c){ try { c.play(); } catch(e) {} });
    }
    function turnOff(persist) {
      enabled = false;
      if (persist !== false) writeMusicPreference(false);
      if (controller) { try { controller.pause(); } catch(e) {} }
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

    let musicPanelHideTimer = null;
    function cancelMusicPanelHide() { if (musicPanelHideTimer) { window.clearTimeout(musicPanelHideTimer); musicPanelHideTimer = null; } }
    function showMusicPanel(autoHide) {
      cancelMusicPanelHide();
      dock.classList.add('is-hovering');
      if (autoHide) {
        musicPanelHideTimer = window.setTimeout(function(){
          dock.classList.remove('is-hovering');
          try { toggle.blur(); } catch(e) {}
        }, 2800);
      }
    }
    function hideMusicPanel() {
      cancelMusicPanelHide();
      dock.classList.remove('is-hovering');
      try { toggle.blur(); } catch(e) {}
    }

    toggle.addEventListener('click', function (event) {
      event.stopPropagation();
      if (enabled) turnOff(true); else turnOn(true, true);
      const touchLike = (window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches);
      if (touchLike) showMusicPanel(true);
    });
    dock.addEventListener('mouseenter', function(){ showMusicPanel(false); });
    dock.addEventListener('mouseleave', function(){ hideMusicPanel(); });
    dock.addEventListener('focusin', function(){
      const touchLike = (window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches);
      showMusicPanel(touchLike);
    });
    dock.addEventListener('focusout', function(event){ if (!dock.contains(event.relatedTarget)) hideMusicPanel(); });
    document.addEventListener('pointerdown', function(event){ if (!dock.contains(event.target)) hideMusicPanel(); }, { passive:true });

    /* Persist the visitor's choice across Home/Foundation/Design/Research/Technology.
       Browsers may still block audible autoplay after a full navigation, but the site
       keeps the intended ON state and automatically retries the Spotify controller. */
    const shouldResumeMusic = readMusicPreference();
    enabled = shouldResumeMusic;
    syncUI();
    function resumePersistedMusic() { if (shouldResumeMusic) turnOn(false, false); }
    if (shouldResumeMusic && document.body.classList.contains('page-home') && !document.body.classList.contains('loader-complete')) {
      window.addEventListener('sabrina:loadercomplete', resumePersistedMusic, { once:true });
    } else {
      resumePersistedMusic();
    }

    /* Some mobile browsers block audible autoplay after a full-page navigation even
       when the visitor previously chose ON. Keep the ON state, auto-attempt playback,
       and retry on the first gesture of the new page if the browser requires it. */
    if (shouldResumeMusic) {
      const retryPersistedPlayback = function () {
        if (enabled) ensureController().then(function(c){ try { c.play(); } catch(e) {} });
        document.removeEventListener('pointerdown', retryPersistedPlayback, true);
        document.removeEventListener('keydown', retryPersistedPlayback, true);
      };
      document.addEventListener('pointerdown', retryPersistedPlayback, true);
      document.addEventListener('keydown', retryPersistedPlayback, true);
    }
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
