(function () {
  // Expertise accordion (Framer variants: closed = framer-v-lkert7, open = framer-v-1y0kb14)
  var OPEN = 'framer-v-1y0kb14', CLOSED = 'framer-v-lkert7';
  var ICON_OPEN = '#650073895', ICON_CLOSED = '#465907804';
  var items = Array.prototype.slice.call(document.querySelectorAll('.framer-PpfdX'));
  function setState(el, open) {
    el.classList.toggle(OPEN, open);
    el.classList.toggle(CLOSED, !open);
    el.setAttribute('aria-expanded', open ? 'true' : 'false');
    var ans = el.querySelector('[data-framer-name="answer"]');
    if (ans) ans.style.opacity = open ? '1' : '0';
    var uses = el.querySelectorAll('svg use');
    if (uses.length) uses[uses.length - 1].setAttribute('href', open ? ICON_OPEN : ICON_CLOSED);
  }
  items.forEach(function (el) {
    el.setAttribute('role', 'button');
    setState(el, el.classList.contains(OPEN));
    function toggle() {
      var willOpen = !el.classList.contains(OPEN);
      items.forEach(function (o) { if (o !== el) setState(o, false); });
      setState(el, willOpen);
    }
    el.addEventListener('click', toggle);
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
  });

  // Contact form -> FormSubmit (emails the message to Chris)
  document.querySelectorAll('form[data-contact-form]').forEach(function (form) {
    var status = document.createElement('p');
    status.className = 'form-status';
    status.setAttribute('role', 'status');
    form.appendChild(status);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('button');
      if (btn) btn.disabled = true;
      status.className = 'form-status'; status.textContent = 'Sending…';
      var data = new FormData(form);
      data.append('_subject', 'New message from balogunchris.com');
      data.append('_template', 'table');
      data.append('_captcha', 'false');
      fetch(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
        method: 'POST', body: data, headers: { Accept: 'application/json' }
      }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          if (res.ok && String(res.j.success) === 'true') {
            form.reset(); status.className = 'form-status ok';
            status.textContent = 'Thanks! Your message has been sent. I’ll get back to you within 24 hours.';
          } else { throw new Error(res.j && res.j.message || 'failed'); }
        })
        .catch(function () {
          status.className = 'form-status err';
          status.innerHTML = 'Sorry, something went wrong. Please email <a href="mailto:balogunkrixus@gmail.com">balogunkrixus@gmail.com</a>.';
        })
        .finally(function () { if (btn) btn.disabled = false; });
    });
  });

  // Make sure background videos play (some browsers need a nudge)
  document.querySelectorAll('video').forEach(function (v) { v.muted = true; var p = v.play && v.play(); if (p && p.catch) p.catch(function () {}); });
})();

// Scroll reveal (progressive enhancement: content is visible without JS)
(function () {
  var els = document.querySelectorAll('[data-reveal]');
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.style.opacity = '1';
      e.target.style.transform = 'none';
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  els.forEach(function (el) {
    var r = el.getBoundingClientRect();
    if (r.top < window.innerHeight) return; // already on screen: leave visible
    el.style.transition = 'opacity .7s ease, transform .7s cubic-bezier(.2,.7,.2,1)';
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    io.observe(el);
  });
})();

// Carousels -> continuous marquee
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('ul[data-marquee]').forEach(function (ul) {
    var items = Array.prototype.map.call(ul.querySelectorAll(':scope > li > *'), function (n) { return n; });
    if (items.length < 2) return;
    var firstSrc = (items[0].querySelector('img') || {}).src;
    var period = 0;
    function measure() {
      for (var i = 1; i < items.length; i++) {
        var img = items[i].querySelector('img');
        if (img && img.src === firstSrc) { period = items[i].offsetLeft - items[0].offsetLeft; break; }
      }
      if (!period) period = ul.scrollWidth / 2;
    }
    measure();
    window.addEventListener('resize', measure);
    if (reduce) return;
    var x = 0, last = null, speed = 40, paused = false; // px per second
    ul.addEventListener('mouseenter', function () { paused = true; });
    ul.addEventListener('mouseleave', function () { paused = false; });
    function step(t) {
      if (last !== null && !paused) { x -= speed * (t - last) / 1000; if (period && -x >= period) x += period; }
      last = t;
      ul.style.transform = 'translateX(' + x.toFixed(2) + 'px)';
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
})();

// Lazy videos: load + play only when near the screen, pause when off-screen
(function () {
  var vids = document.querySelectorAll('video[data-lazy-video]');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function load(v) { if (!v.src && v.dataset.src) { v.src = v.dataset.src; v.muted = true; } }
  function play(v) { load(v); if (reduce) return; var p = v.play && v.play(); if (p && p.catch) p.catch(function () {}); }
  if (!('IntersectionObserver' in window)) { vids.forEach(play); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) play(e.target); else if (!e.target.paused) e.target.pause(); });
  }, { rootMargin: '200px 0px' });
  vids.forEach(function (v) { v.muted = true; v.setAttribute('muted', ''); v.loop = true; io.observe(v); });
})();

// ID card swing: a fresh load swings by itself. Replay it as well when the page comes back
// through the Back button, or when a page opened in a background tab is first looked at.
(function () {
  function replay() {
    document.querySelectorAll('.framer-985iub, .framer-985iub>.framer-131vpds, [data-lanyard-page] main aside').forEach(function (el) {
      if (el.getAnimations) el.getAnimations().forEach(function (a) { a.cancel(); a.play(); });
    });
  }
  window.addEventListener('pageshow', function (e) { if (e.persisted) replay(); });
  if (document.hidden) document.addEventListener('visibilitychange', function f() {
    if (!document.hidden) { document.removeEventListener('visibilitychange', f); replay(); }
  });
})();

// Flagstone cover animations run only while they are on screen, and start from the beginning
(function () {
  if (!('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('off', !e.isIntersecting); }); }, { threshold: .25 });
  document.querySelectorAll('.fsd, .fsp, .mt-m, .mt-s').forEach(function (el) { el.classList.add('off'); io.observe(el); });
})();

// Testimonial: the key words are marked one by one when the quote comes into view
(function () {
  var w = document.getElementById('words'); if (!w || !('IntersectionObserver' in window)) return;
  w.classList.add('js-w');
  new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { w.classList.add('in'); o.disconnect(); } }, { threshold: .4 }).observe(w.querySelector('.tm-q'));
})();
