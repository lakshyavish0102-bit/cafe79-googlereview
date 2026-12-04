/* Café 79 – plain ES5, tiny, no libraries */
(function () {
  var d = document, h = d.documentElement, nav = navigator;
  function all(s) { return Array.prototype.slice.call(d.querySelectorAll(s)); }
  function showAll() { all('.rv').forEach(function (e) { if (e.className.indexOf(' in') < 0) e.className += ' in'; }); }
  function lite() { if (h.className.indexOf('lite') < 0) h.className += ' lite'; showAll(); }

  /* slow phone, data saver or reduced motion: switch animations off */
  var conn = nav.connection || {};
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var weak = (nav.deviceMemory && nav.deviceMemory <= 2) || (nav.hardwareConcurrency && nav.hardwareConcurrency <= 2) || conn.saveData;
  if (calm || weak) lite();

  /* reveal sections when they scroll into view */
  if (h.className.indexOf('lite') < 0) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        for (var i = 0; i < es.length; i++) {
          if (es[i].isIntersecting || es[i].intersectionRatio > 0) { es[i].target.className += ' in'; io.unobserve(es[i].target); }
        }
      }, { threshold: 0.1 });
      all('.rv').forEach(function (e) { io.observe(e); });
    } else { showAll(); }

    /* frame-rate check: if the first second runs under ~24 fps, go lite */
    if (window.requestAnimationFrame) {
      var n = 0, last = 0, sum = 0;
      var tick = function () {
        var t = Date.now();
        if (last) { n++; if (n > 3) sum += t - last; }
        last = t;
        if (n < 34) requestAnimationFrame(tick);
        else if (sum / (n - 3) > 42) lite();
      };
      requestAnimationFrame(tick);
    }
  }

  /* sticky "Review us on Google" button once the card has scrolled away */
  var card = d.getElementById('card'), dock = d.getElementById('dock');
  var limit = 0, shown = false, queued = false;
  function measure() { limit = card.getBoundingClientRect().bottom + (window.pageYOffset || h.scrollTop || 0) - 40; }
  function check() {
    queued = false;
    var on = (window.pageYOffset || h.scrollTop || 0) > limit;
    if (on !== shown) { shown = on; dock.className = on ? 'dock show' : 'dock'; }
  }
  function onScroll() {
    if (queued) return;
    queued = true;
    (window.requestAnimationFrame || setTimeout)(check, 16);
  }
  if (card && dock) {
    measure();
    window.addEventListener('scroll', onScroll, false);
    window.addEventListener('resize', function () { measure(); check(); }, false);
    window.addEventListener('load', measure, false);
  }
  d.addEventListener('touchstart', function () {}, { passive: true });
  window.__ok = 1;
})();
