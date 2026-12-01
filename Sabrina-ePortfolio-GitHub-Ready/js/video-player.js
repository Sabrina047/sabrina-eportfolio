/* Sabrina ePortfolio V47 — one-click in-site YouTube lightbox shared by Home + Foundation. */
(function () {
  'use strict';

  var PRODUCTION_ORIGIN = 'https://sabrina047.github.io';
  var PRODUCTION_PAGE = 'https://sabrina047.github.io/sabrina-eportfolio/';
  var overlay, panel, frame, loading, closeButton, opener = null, openedAt = 0, leaveTimer = null;

  function buildSrc(id) {
    var origin = (window.location.protocol === 'http:' || window.location.protocol === 'https:') && window.location.origin !== 'null'
      ? window.location.origin : PRODUCTION_ORIGIN;
    var params = new URLSearchParams({
      autoplay: '1', playsinline: '1', rel: '0', controls: '1', enablejsapi: '1',
      origin: origin, widget_referrer: PRODUCTION_PAGE
    });
    return 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?' + params.toString();
  }

  function ensureLightbox() {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.className = 'video-lightbox';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML = '' +
      '<div class="video-lightbox-panel" role="dialog" aria-modal="true" aria-label="Video player">' +
        '<button class="video-lightbox-close" type="button" aria-label="Close video">×</button>' +
        '<div class="video-lightbox-stage">' +
          '<div class="video-lightbox-loading" aria-hidden="true">Loading video…</div>' +
          '<iframe class="video-lightbox-frame" title="My Educational Philosophy and Technology video" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>' +
        '</div>' +
      '</div>';
    document.body.appendChild(overlay);
    panel = overlay.querySelector('.video-lightbox-panel');
    frame = overlay.querySelector('.video-lightbox-frame');
    loading = overlay.querySelector('.video-lightbox-loading');
    closeButton = overlay.querySelector('.video-lightbox-close');

    frame.addEventListener('load', function () {
      if (overlay.classList.contains('is-open')) loading.hidden = true;
    });
    closeButton.addEventListener('click', function (event) {
      event.preventDefault(); event.stopPropagation(); closeVideo(true);
    });
    overlay.addEventListener('click', function (event) {
      if (event.target === overlay) closeVideo(false);
    });
    panel.addEventListener('pointerenter', function () {
      if (leaveTimer) { clearTimeout(leaveTimer); leaveTimer = null; }
    });
    panel.addEventListener('pointerleave', function (event) {
      if (event.pointerType && event.pointerType !== 'mouse') return;
      if (!overlay.classList.contains('is-open')) return;
      leaveTimer = setTimeout(function () { closeVideo(false); }, 520);
    });
  }

  function openVideo(button) {
    ensureLightbox();
    if (overlay.classList.contains('is-open') && opener === button) return;
    var id = (button.getAttribute('data-youtube-id') || '').trim();
    if (!id) return;
    opener = button;
    openedAt = Date.now();
    if (leaveTimer) { clearTimeout(leaveTimer); leaveTimer = null; }
    loading.hidden = false;
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('video-lightbox-open');
    frame.src = buildSrc(id);
  }

  function closeVideo(restoreFocus) {
    if (!overlay || !overlay.classList.contains('is-open')) return;
    if (leaveTimer) { clearTimeout(leaveTimer); leaveTimer = null; }
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('video-lightbox-open');
    frame.src = 'about:blank';
    loading.hidden = false;
    var previous = opener;
    opener = null;
    if (restoreFocus !== false && previous && document.contains(previous)) {
      setTimeout(function () { try { previous.focus({preventScroll:true}); } catch (e) {} }, 40);
    }
  }

  /* V51: expose the same proven Home lightbox opener and bind each poster directly.
     pointerdown fires before legacy click handlers, so Foundation needs only one press. */
  var lastDirectOpenAt = 0;
  window.SabrinaOpenVideo = function (button) {
    if (!button) return;
    lastDirectOpenAt = Date.now();
    openVideo(button);
  };

  function bindDirectPosters() {
    document.querySelectorAll('#foundation-philosophy-video.video-poster[data-youtube-id]').forEach(function (button) {
      if (button.dataset.directVideoBound === 'true') return;
      button.dataset.directVideoBound = 'true';
      button.addEventListener('pointerdown', function (event) {
        if (typeof event.button === 'number' && event.button !== 0) return;
        event.preventDefault();
        event.stopPropagation();
        lastDirectOpenAt = Date.now();
        openVideo(button);
      }, true);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindDirectPosters, {once:true});
  else bindDirectPosters();

  /* Delegated capture: first click/tap on either poster always wins, even if legacy handlers exist. */
  document.addEventListener('click', function (event) {
    var button = event.target.closest && event.target.closest('.video-poster[data-youtube-id]');
    if (!button) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (Date.now() - lastDirectOpenAt < 650) return;
    openVideo(button);
  }, true);

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') { closeVideo(true); return; }
    if (event.key !== 'Enter' && event.key !== ' ') return;
    var button = event.target.closest && event.target.closest('.video-poster[data-youtube-id]');
    if (!button) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    openVideo(button);
  }, true);

  function closeOnReadingGesture() {
    if (!overlay || !overlay.classList.contains('is-open')) return;
    if (Date.now() - openedAt < 650) return;
    closeVideo(false);
  }
  window.addEventListener('wheel', closeOnReadingGesture, {passive:true});
  window.addEventListener('touchmove', closeOnReadingGesture, {passive:true});
  window.addEventListener('scroll', closeOnReadingGesture, {passive:true});
})();
