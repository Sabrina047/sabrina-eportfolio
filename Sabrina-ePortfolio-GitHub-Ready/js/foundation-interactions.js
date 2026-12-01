/* Sabrina ePortfolio V43 — Foundation image hover/touch preview. */
(function () {
  'use strict';
  function init() {
    var images = Array.prototype.slice.call(document.querySelectorAll('.page-foundation main img')).filter(function (img) { return !img.closest('.video-poster') && !img.closest('.perspective-figure'); });
    if (!images.length) return;

    var pop = document.createElement('div');
    pop.className = 'foundation-image-popover';
    pop.setAttribute('aria-hidden','true');
    pop.innerHTML = '<div class="foundation-image-popover-inner"><img alt="Expanded preview"/></div>';
    document.body.appendChild(pop);
    var popImg = pop.querySelector('img');
    var hideTimer = null;

    function show(link) {
      var img = link.querySelector('img');
      if (!img) return;
      if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
      popImg.src = img.currentSrc || img.src;
      popImg.alt = img.alt || 'Expanded preview';
      pop.classList.add('is-visible');
      pop.setAttribute('aria-hidden','false');
    }
    function hide() {
      pop.classList.remove('is-visible');
      pop.setAttribute('aria-hidden','true');
    }
    function hideLater() {
      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(hide, 2200);
    }

    images.forEach(function (img) {
      var link = img.closest('.image-open-link');
      var target = link || img;
      if (link) {
        link.removeAttribute('target');
        link.removeAttribute('title');
        link.setAttribute('role','button');
        link.setAttribute('aria-label','Preview image');
      } else {
        img.setAttribute('tabindex','0');
        img.setAttribute('role','button');
        img.setAttribute('aria-label',(img.alt || 'Image') + ' — preview larger');
      }
      function showImage() {
        if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
        popImg.src = img.currentSrc || img.src;
        popImg.alt = img.alt || 'Expanded preview';
        pop.classList.add('is-visible');
        pop.setAttribute('aria-hidden','false');
      }
      target.addEventListener('click', function (event) {
        if (link) event.preventDefault();
        event.stopPropagation();
        showImage();
        hideLater();
      });
      target.addEventListener('pointerenter', function (event) {
        if (event.pointerType === 'mouse') showImage();
      });
      target.addEventListener('pointerleave', function (event) {
        if (event.pointerType === 'mouse') hide();
      });
      target.addEventListener('focus', showImage);
      target.addEventListener('blur', hide);
    });

    pop.addEventListener('click', hide);
    window.addEventListener('scroll', hide, {passive:true});
    document.addEventListener('keydown', function (event) { if (event.key === 'Escape') hide(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();
