/* Foundation interaction system — click-to-explore outlines + click-to-zoom detail images. */
(function () {
  'use strict';

  var imageLightbox = null;
  var imageLightboxImg = null;
  var lastImageTrigger = null;

  function ensureImageLightbox() {
    if (imageLightbox) return imageLightbox;
    imageLightbox = document.createElement('div');
    imageLightbox.className = 'foundation-image-lightbox';
    imageLightbox.setAttribute('aria-hidden', 'true');
    imageLightbox.innerHTML = '<div class="foundation-image-lightbox-panel" role="dialog" aria-modal="true" aria-label="Enlarged Foundation image"><button class="foundation-image-lightbox-close" type="button" aria-label="Close enlarged image">×</button><img alt=""></div>';
    document.body.appendChild(imageLightbox);
    imageLightboxImg = imageLightbox.querySelector('img');
    var close = imageLightbox.querySelector('.foundation-image-lightbox-close');

    function closeLightbox() {
      imageLightbox.classList.remove('is-open');
      imageLightbox.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('foundation-image-lightbox-open');
      if (lastImageTrigger && lastImageTrigger.focus) lastImageTrigger.focus({preventScroll:true});
    }

    close.addEventListener('click', closeLightbox);
    imageLightbox.addEventListener('click', function (event) {
      if (event.target === imageLightbox) closeLightbox();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && imageLightbox.classList.contains('is-open')) closeLightbox();
    });
    return imageLightbox;
  }

  function openImageLightbox(trigger, img) {
    if (!img || !img.src) return;
    ensureImageLightbox();
    lastImageTrigger = trigger;
    imageLightboxImg.src = img.src;
    imageLightboxImg.alt = img.alt || 'Enlarged Foundation image';
    imageLightbox.classList.add('is-open');
    imageLightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('foundation-image-lightbox-open');
    var close = imageLightbox.querySelector('.foundation-image-lightbox-close');
    window.setTimeout(function () { close.focus({preventScroll:true}); }, 20);
  }

  function setupExplorer(explorer) {
    var nodes = Array.prototype.slice.call(explorer.querySelectorAll('.outline-node'));
    var detail = explorer.querySelector('.outline-detail');
    if (!nodes.length || !detail) return;
    var detailImageWrap = detail.querySelector('.outline-detail-image');
    var detailImage = detailImageWrap ? detailImageWrap.querySelector('img') : null;
    var detailYear = detail.querySelector('.outline-detail-year');
    var detailTitle = detail.querySelector('h3');
    var detailText = detail.querySelector('.outline-detail-copy > p:last-child');
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (detailImageWrap && detailImage) {
      detailImageWrap.setAttribute('role', 'button');
      detailImageWrap.setAttribute('tabindex', '0');
      detailImageWrap.setAttribute('aria-label', 'Enlarge selected image');
      detailImageWrap.addEventListener('click', function () { openImageLightbox(detailImageWrap, detailImage); });
      detailImageWrap.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openImageLightbox(detailImageWrap, detailImage);
        }
      });
    }

    function activate(node, focusNode) {
      nodes.forEach(function (item) {
        var active = item === node;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-selected', active ? 'true' : 'false');
        item.setAttribute('tabindex', active ? '0' : '-1');
      });
      if (detailImage) {
        detailImage.src = node.getAttribute('data-image') || '';
        detailImage.alt = node.getAttribute('data-alt') || '';
      }
      if (detailYear) detailYear.textContent = node.getAttribute('data-year') || '';
      if (detailTitle) detailTitle.textContent = node.getAttribute('data-title') || '';
      if (detailText) detailText.textContent = node.getAttribute('data-text') || '';
      if (detailImageWrap) {
        var src = node.getAttribute('data-image') || '';
        detailImageWrap.classList.toggle('outline-detail-logo', /AECT|Dick_Carey|BloomsTaxonomy|instructional_theory/i.test(src));
      }
      detail.classList.remove('is-refreshing');
      void detail.offsetWidth;
      detail.classList.add('is-refreshing');
      window.setTimeout(function(){ detail.classList.remove('is-refreshing'); }, reduceMotion ? 0 : 260);
      if (focusNode) node.focus({preventScroll:true});
      if (window.innerWidth < 760) {
        node.scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth', inline:'center', block:'nearest'});
      }
    }

    nodes.forEach(function (node, index) {
      node.addEventListener('mouseenter', function () { activate(node, false); });
      node.addEventListener('focus', function () { activate(node, false); });
      node.addEventListener('click', function () { activate(node, false); });
      node.addEventListener('keydown', function (event) {
        if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
        event.preventDefault();
        var nextIndex = index;
        if (event.key === 'ArrowRight') nextIndex = (index + 1) % nodes.length;
        if (event.key === 'ArrowLeft') nextIndex = (index - 1 + nodes.length) % nodes.length;
        if (event.key === 'Home') nextIndex = 0;
        if (event.key === 'End') nextIndex = nodes.length - 1;
        activate(nodes[nextIndex], true);
      });
    });
  }

  function init() {
    document.querySelectorAll('[data-outline-explorer]').forEach(setupExplorer);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();
