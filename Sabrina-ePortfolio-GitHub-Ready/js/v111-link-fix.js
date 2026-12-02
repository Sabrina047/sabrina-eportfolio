/* V111: keep portfolio arrow links reliably clickable above 3D flip cards. */
'use strict';
window.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.portfolio-link[href]').forEach(function (link) {
    link.addEventListener('pointerdown', function (event) {
      event.stopPropagation();
    }, true);
    link.addEventListener('click', function (event) {
      event.stopPropagation();
      var href = link.getAttribute('href');
      if (!href) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank') return;
      event.preventDefault();
      window.location.assign(href);
    }, true);
  });
});
