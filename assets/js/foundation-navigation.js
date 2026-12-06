/* Sabrina ePortfolio V47 — precise Foundation quick-nav; bottom page links use native absolute anchors. */
(function () {
  'use strict';

  function getHeaderOffset() {
    var header = document.querySelector('.site-header');
    var h = header ? Math.ceil(header.getBoundingClientRect().height) : 0;
    return h + 16;
  }

  function scrollToSection(target, updateHash) {
    if (!target) return;
    target.classList.add('is-visible');
    var top = target.getBoundingClientRect().top + window.pageYOffset - getHeaderOffset();
    window.scrollTo({top: Math.max(0, top), behavior: document.documentElement.classList.contains('ux-reduced') ? 'instant' : 'smooth'});
    if (updateHash) {
      try { history.replaceState(null, '', '#' + target.id); } catch (e) {}
    }
  }

  function updateQuickNavSpace(nav) {
    var main = document.querySelector('.page-foundation main.container');
    if (!nav || !main) return;
    var mainLeft = main.getBoundingClientRect().left;
    var navWidth = Math.max(nav.scrollWidth, 126);
    var enoughLeftGutter = mainLeft >= navWidth + 28;
    var enoughViewport = window.innerWidth >= 1180;
    nav.classList.toggle('quicknav-space-ok', enoughLeftGutter && enoughViewport);
  }

  function initFoundationQuickNav() {
    var nav = document.querySelector('[data-foundation-quicknav]');
    if (!nav) return;

    nav.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (event) {
        var id = (link.getAttribute('href') || '').slice(1);
        var target = document.getElementById(id);
        if (!target) return;
        event.preventDefault();
        scrollToSection(target, true);
      });
    });

    function recalc() { updateQuickNavSpace(nav); }
    recalc();
    window.addEventListener('resize', recalc, {passive:true});
    window.addEventListener('orientationchange', recalc, {passive:true});

    if (window.location.hash) {
      var incoming = document.getElementById(window.location.hash.slice(1));
      if (incoming) {
        window.setTimeout(function () { scrollToSection(incoming, false); }, 140);
        window.setTimeout(function () { scrollToSection(incoming, false); }, 620);
      }
    }
  }


  function init() {
    initFoundationQuickNav();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();
