/* V106 — cohesive portfolio UI/UX enhancements. */
(function () {
  'use strict';
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initHomeFlipParity() {
    /* Fallback for card 04 (and all cards): mouse hover must mirror the existing flip behavior. */
    document.querySelectorAll('.page-home #explore-learning .flip-control').forEach(function (button) {
      function on() { if (!button.getAttribute('aria-pressed') || button.getAttribute('aria-pressed') === 'false') button.classList.add('is-flipped'); }
      function off() { if (button.getAttribute('aria-pressed') !== 'true') button.classList.remove('is-flipped'); }
      button.addEventListener('mouseenter', on);
      button.addEventListener('mouseleave', off);
      button.addEventListener('focusin', on);
      button.addEventListener('focusout', off);
    });
  }

  function initFoundationProgress() {
    var nav = document.querySelector('[data-foundation-quicknav]');
    if (!nav) return;
    var links = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
    var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
    var fill = nav.querySelector('.foundation-quicknav-progress em');
    if (!sections.length) return;

    function update() {
      var header = document.querySelector('.site-header');
      var offset = (header ? header.getBoundingClientRect().height : 0) + 110;
      var y = window.scrollY + offset;
      var active = 0;
      sections.forEach(function (section, i) {
        var top = section.getBoundingClientRect().top + window.scrollY;
        if (y >= top) active = i;
      });
      links.forEach(function (a, i) {
        var current = i === active;
        a.classList.toggle('is-current', current);
        if (current) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
      if (fill) fill.style.setProperty('--progress', ((active / Math.max(1, links.length - 1)) * 100).toFixed(1) + '%');
    }
    update();
    window.addEventListener('scroll', update, {passive:true});
    window.addEventListener('resize', update, {passive:true});
  }

  function initOutlineActiveAnimation() {
    document.querySelectorAll('.outline-explorer').forEach(function (explorer) {
      var rail = explorer.querySelector('.outline-rail');
      var nodes = Array.prototype.slice.call(explorer.querySelectorAll('.outline-node'));
      if (!rail || !nodes.length) return;
      function sync() {
        var index = Math.max(0, nodes.findIndex(function (n) { return n.classList.contains('is-active'); }));
        rail.style.setProperty('--outline-progress', ((index / Math.max(1, nodes.length - 1)) * 88).toFixed(1) + '%');
        nodes.forEach(function (node, i) { node.classList.toggle('is-past', i < index); });
      }
      nodes.forEach(function (node) { node.addEventListener('click', function () { window.requestAnimationFrame(sync); }); });
      var observer = new MutationObserver(sync);
      nodes.forEach(function (node) { observer.observe(node, {attributes:true, attributeFilter:['class']}); });
      sync();
    });
  }

  function initBeforeAfter() {
    document.querySelectorAll('[data-before-after]').forEach(function (wrap) {
      var stage = wrap.querySelector('.before-after-stage');
      var handle = wrap.querySelector('.before-after-handle');
      if (!stage || !handle) return;
      var dragging = false;
      function setPct(pct) {
        pct = Math.max(10, Math.min(90, pct));
        stage.style.setProperty('--split', pct + '%');
        handle.setAttribute('aria-valuenow', Math.round(pct));
      }
      function fromClientX(x) {
        var r = stage.getBoundingClientRect();
        setPct(((x - r.left) / r.width) * 100);
      }
      handle.addEventListener('pointerdown', function (e) { dragging = true; handle.setPointerCapture(e.pointerId); e.preventDefault(); });
      handle.addEventListener('pointermove', function (e) { if (dragging) fromClientX(e.clientX); });
      handle.addEventListener('pointerup', function () { dragging = false; });
      stage.addEventListener('pointerdown', function (e) { if (e.target.closest('.before-after-handle')) return; fromClientX(e.clientX); });
      handle.addEventListener('keydown', function (e) {
        var n = Number(handle.getAttribute('aria-valuenow')) || 50;
        if (e.key === 'ArrowLeft') { e.preventDefault(); setPct(n - 5); }
        if (e.key === 'ArrowRight') { e.preventDefault(); setPct(n + 5); }
        if (e.key === 'Home') { e.preventDefault(); setPct(10); }
        if (e.key === 'End') { e.preventDefault(); setPct(90); }
      });
    });
  }

  function initCaseTransitions() {
    /* Shared-card page transition for portfolio navigation; content/layout remains unchanged. */
    var selectors = '.portfolio-link[href$=".html"], .page-home .home-foundation-link[href*="foundation.html"], .page-foundation .next-page-direct-link[href*=".html"], .page-design .next-page-direct-link[href*=".html"], .page-research .next-page-direct-link[href*=".html"], .page-technology .next-page-direct-link[href*=".html"]';
    document.querySelectorAll(selectors).forEach(function (link) {
      link.addEventListener('click', function (e) {
        if (reduceMotion || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target === '_blank') return;
        var href = link.getAttribute('href');
        if (!href || href.charAt(0) === '#') return;
        e.preventDefault();
        var source = link.closest('.portfolio-item, .next-page, .home-next-page') || link;
        var r = source.getBoundingClientRect();
        var ghost = document.createElement('div');
        ghost.className = 'case-transition-ghost';
        ghost.style.left = r.left + 'px'; ghost.style.top = r.top + 'px'; ghost.style.width = r.width + 'px'; ghost.style.height = r.height + 'px';
        document.body.appendChild(ghost);
        document.body.classList.add('case-transitioning');
        window.requestAnimationFrame(function () { ghost.classList.add('is-expanding'); });
        window.setTimeout(function () { window.location.href = href; }, 360);
      });
    });
  }

  function initCardMicroInteractions() {
    var selector = '.theory-card,.definition-square,.trend-card-v77,.artifact-showcase-card,.principle,.portfolio-item,.page-progress-card';
    document.querySelectorAll(selector).forEach(function (card) {
      card.classList.add('uiux-card');
      card.addEventListener('pointermove', function (e) {
        if (reduceMotion || (e.pointerType && e.pointerType !== 'mouse')) return;
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (((e.clientX - r.left) / r.width) * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (((e.clientY - r.top) / r.height) * 100).toFixed(1) + '%');
      });
    });
  }

  function init() {
    /* Main flip controller handles mouse, touch and keyboard on all five pages. */
    initFoundationProgress();
    initOutlineActiveAnimation();
    initBeforeAfter();
    // Native page links prevent transition overlays from intercepting navigation.
    initCardMicroInteractions();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true}); else init();
})();
