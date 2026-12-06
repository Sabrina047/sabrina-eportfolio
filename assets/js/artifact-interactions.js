/* Sabrina ePortfolio V45 — smooth hover/touch reveals without intrusive full-screen artifact popovers. */
(function () {
  'use strict';

  function initAutoDetails() {
    var details = Array.prototype.slice.call(document.querySelectorAll('.page-design .folds details, .page-research .folds details'));
    details.forEach(function (item) {
      var closeTimer = null;
      function open() {
        if (closeTimer) window.clearTimeout(closeTimer);
        item.open = true;
        item.classList.add('is-auto-open');
      }
      function close() {
        item.open = false;
        item.classList.remove('is-auto-open');
      }
      item.addEventListener('pointerenter', function (event) {
        if (!event.pointerType || event.pointerType === 'mouse') open();
      });
      item.addEventListener('pointerleave', function (event) {
        if (event.pointerType && event.pointerType !== 'mouse') return;
        closeTimer = window.setTimeout(close, 120);
      });
      item.addEventListener('focusin', function(event) {
        // Touch focus precedes the native summary click. Do not open and immediately toggle closed.
        if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && event.target.matches(':focus-visible')) open();
      });
      item.addEventListener('focusout', function () {
        if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
        window.setTimeout(function () { if (!item.contains(document.activeElement)) close(); }, 40);
      });
    });
  }

  function initArtifactPaperPreview() {
    var cards = Array.prototype.slice.call(document.querySelectorAll('.page-foundation .artifact-showcase-card'));
    cards.forEach(function (card) { card.classList.add('artifact-preview-unified'); });
    if (!cards.length) return;
    var touchTimer = null;

    function show(card) {
      cards.forEach(function (other) { if (other !== card) other.classList.remove('is-paper-preview'); });
      card.classList.add('is-paper-preview');
    }
    function hide(card) {
      card.classList.remove('is-paper-preview');
    }

    cards.forEach(function (card) {
      card.addEventListener('pointerenter', function (event) {
        if (!event.pointerType || event.pointerType === 'mouse') show(card);
      });
      card.addEventListener('pointerleave', function (event) {
        if (!event.pointerType || event.pointerType === 'mouse') hide(card);
      });
      card.addEventListener('pointerup', function (event) {
        if (event.pointerType === 'mouse') return;
        if (event.target.closest('a')) return;
        if (touchTimer) window.clearTimeout(touchTimer);
        show(card);
        touchTimer = window.setTimeout(function () { hide(card); }, 1700);
      });
    });
  }

  function init() {
    initAutoDetails();
    initArtifactPaperPreview();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();
