/* Runs inside the live-preview frame only (added by the admin preview route). Blocks navigation and reports clicks to the editor. */
(function () {
  'use strict';
  function post(m) { try { parent.postMessage(m, location.origin); } catch (e) { /* not framed */ } }
  var meta = document.querySelector('meta[name=eh-preview-warn]');
  post({ eh: 'ready', warn: meta ? meta.getAttribute('content') : '' });

  function pick(el) {
    for (var n = 0; el && el !== document.body && n < 6; n++, el = el.parentElement) {
      var t = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (t.length >= 3 && t.length <= 400) { return t; }
    }
    return '';
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a') : null;
    if (a && /^#/.test(a.getAttribute('href') || '')) { return; }
    e.preventDefault();
    e.stopPropagation();
    var t = pick(e.target);
    if (t) { post({ eh: 'click', text: t, lang: document.documentElement.lang || '' }); }
  }, true);
  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && (e.key === 's' || e.key === 'S')) { e.preventDefault(); post({ eh: 'save' }); }
  });
  document.addEventListener('submit', function (e) { e.preventDefault(); }, true);
})();
