/* Sahasrabuddhe Classes — vanilla JS */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* scroll progress + to-top */
  var bar = $('#topBar'), toTop = $('#toTop'), tick = false;
  function onScroll() {
    var y = window.scrollY || 0, max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.width = (max > 0 ? y / max * 100 : 0) + '%';
    if (toTop) toTop.classList.toggle('is-visible', y > 700);
    tick = false;
  }
  window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* reveal */
  var rev = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } }); }, { threshold: .1, rootMargin: '0px 0px -40px 0px' });
    rev.forEach(function (el) { io.observe(el); });
  } else { rev.forEach(function (el) { el.classList.add('is-visible'); }); }

  /* counters */
  var counters = $$('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; cio.unobserve(e.target);
        var el = e.target, end = parseInt(el.getAttribute('data-count'), 10), t0 = null;
        if (reduce) { el.textContent = end; return; }
        (function step(ts) { if (!t0) t0 = ts; var p = Math.min((ts - t0) / 1500, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); })(performance.now());
      });
    }, { threshold: .4 });
    counters.forEach(function (c) { cio.observe(c); });
  }

  /* lightbox */
  var lb = $('#lightbox'), host = $('#lightboxBody');
  if (lb) {
    lb.addEventListener('close', function () { host.innerHTML = ''; });
    document.addEventListener('click', function (e) {
      var img = e.target.closest('img[data-zoom]');
      if (img) { host.innerHTML = '<img src="' + (img.currentSrc || img.src) + '" alt="">'; if (lb.showModal) lb.showModal(); return; }
      if (e.target === lb || e.target.closest('[data-close]')) lb.close();
    });
  }

  /* typewriter */
  var tw = $('#type');
  if (tw) {
    var ph = JSON.parse(tw.getAttribute('data-p')), pi = 0, ci = 0, del = false;
    if (reduce) { tw.textContent = ph[0]; }
    else (function loop() {
      var cur = ph[pi];
      tw.textContent = cur.slice(0, ci);
      if (!del && ci < cur.length) { ci++; setTimeout(loop, 55); }
      else if (!del) { del = true; setTimeout(loop, 1900); }
      else if (ci > 0) { ci -= 2; if (ci < 0) ci = 0; setTimeout(loop, 22); }
      else { del = false; pi = (pi + 1) % ph.length; setTimeout(loop, 300); }
    })();
  }

  /* testimonial carousel */
  var car = $('.tcar');
  if (car) {
    var slides = $$('.tslide', car), dotsEl = $('.dots'), n = 0, timer;
    var dots = slides.map(function (_, i) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Review ' + (i + 1)); b.addEventListener('click', function () { go(i, true); }); dotsEl.appendChild(b); return b; });
    var go = function (i, user) {
      n = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-on', k === n); });
      dots.forEach(function (d, k) { d.classList.toggle('is-on', k === n); });
      clearTimeout(timer); if (!reduce && !user) timer = setTimeout(function () { go(n + 1); }, 7000);
    };
    $('#tPrev').addEventListener('click', function () { go(n - 1, true); });
    $('#tNext').addEventListener('click', function () { go(n + 1, true); });
    go(0);
  }

  /* faculty filter */
  var fg = $('#fgrid');
  if (fg) {
    var cards = $$('.fac', fg), q = $('#fq'), chips = $$('.chip[data-s]'), on = null, cnt = $('#fcnt'), none = $('#fnone');
    var apply = function () {
      var term = (q.value || '').toLowerCase().trim(), c = 0;
      cards.forEach(function (f) {
        var ok = (!term || f.getAttribute('data-k').indexOf(term) > -1) && (!on || (' ' + f.getAttribute('data-s') + ' ').indexOf(' ' + on + ' ') > -1);
        f.hidden = !ok; if (ok) c++;
      });
      cnt.textContent = c; none.style.display = c ? 'none' : 'block';
    };
    q.addEventListener('input', apply);
    chips.forEach(function (ch) { ch.addEventListener('click', function () { var k = ch.getAttribute('data-s'); on = (on === k) ? null : k; chips.forEach(function (x) { x.classList.toggle('is-on', x.getAttribute('data-s') === on); }); apply(); }); });
    apply();
  }

  /* contact form -> mailto */
  var form = $('#contactForm');
  if (form) {
    var st = $('#formStatus');
    form.addEventListener('submit', function (e) {
      e.preventDefault(); var ok = true;
      $$('.field', form).forEach(function (f) {
        var i = $('input,textarea', f), bad = i.hasAttribute('required') && !i.value.trim();
        if (!bad && i.type === 'email' && i.value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value)) bad = true;
        f.classList.toggle('has-error', bad); if (bad) ok = false;
      });
      if (!ok) { st.textContent = ''; return; }
      var v = function (k) { return form.elements[k] ? form.elements[k].value.trim() : ''; };
      var msg = 'Name: ' + v('name') + '\nContact: ' + v('phone') + '\nEmail: ' + v('email') + '\n\n' + v('comment');
      window.location.href = 'mailto:sbclasses09@gmail.com?subject=' + encodeURIComponent(v('subject') || 'Enquiry from website') + '&body=' + encodeURIComponent(msg);
      st.textContent = 'Opening your email app…';
    });
  }
})();
