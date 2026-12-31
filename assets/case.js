(function () {
  var root = document.querySelector('.cs'); if (!root) return;
  root.classList.add('js');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return Array.prototype.slice.call((c || root).querySelectorAll(s)); };
  function seen(el, fn, m) { if (!('IntersectionObserver' in window)) return fn(true); new IntersectionObserver(function (e) { fn(e[0].isIntersecting); }, { threshold: m || .35 }).observe(el); }

  // Strips: arrow buttons
  $('.st').forEach(function (st) {
    var row = st.querySelector('.st-row'), b = $('.st-nav button', st); if (b.length < 2) return;
    function upd() { b[0].disabled = row.scrollLeft < 8; b[1].disabled = row.scrollLeft + row.clientWidth > row.scrollWidth - 8; }
    b.forEach(function (x, i) { x.addEventListener('click', function () { row.scrollBy({ left: (i ? 1 : -1) * 568, behavior: reduce ? 'auto' : 'smooth' }); }); });
    row.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  });

  // Flow players
  $('.fl').forEach(function (fl) {
    var btn = $('.fl-list button', fl), scr = $('.scr', fl), stage = fl.querySelector('.fl-stage'), n = 0, auto = !reduce, vis = false, T = 4200, left = T, t0 = 0, tm;
    function show(i) { n = (i + btn.length) % btn.length; btn.forEach(function (b, k) { b.setAttribute('aria-current', k === n ? 'true' : 'false'); }); scr.forEach(function (s, k) { s.classList.toggle('on', k === n); if (k === n || k === n + 1) s.loading = 'eager'; }); }
    function run() { clearTimeout(tm); if (!auto || !vis) return; t0 = Date.now(); tm = setTimeout(function () { left = T; if (n === btn.length - 1) { stop(); return; } show(n + 1); run(); }, left); }
    function stop() { auto = false; clearTimeout(tm); fl.classList.remove('auto'); }
    btn.forEach(function (b, i) { b.addEventListener('click', function () { stop(); show(i); }); });
    stage.addEventListener('click', function () { stop(); show(n + 1); });
    show(0);
    if (auto) { fl.classList.add('auto'); fl.classList.add('hold'); seen(fl, function (v) { if (v === vis) return; vis = v; fl.classList.toggle('hold', !v); if (v) run(); else { clearTimeout(tm); if (t0) left = Math.max(400, left - (Date.now() - t0)); } }, .3); }
  });

  // Documentation window scrolls itself while on screen
  $('.docw').forEach(function (d) { seen(d, function (v) { d.classList.toggle('in', v); }, .2); });

  function group(list, cb) { list.forEach(function (b, i) { b.addEventListener('click', function () { list.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); }); cb(i, b); }); }); }

  // Follow a colour through the three token layers
  var tk = root.querySelector('.tk');
  if (tk) {
    var S = { 20: ['c4f2f2', 'cfe0fb', 'f6dcee'], 40: ['45d6d6', '6ea4f4', 'e58cc6'], 60: ['01818f', '1f5fc4', 'a83284'], 70: ['004a53', '123f86', '6f1f58'], 90: ['002428', '08203f', '33091f'] };
    var B = [['Flagstone', 'flagstone/turquoise'], ['Harbour', 'harbour/blue'], ['Orchard', 'orchard/plum']];
    var P = [
      { c: 'background/color/default/button/filled/primary/enabled', l: 40, d: 40, k: 'fill', txt: 'Add funds' },
      { c: 'background/color/default/button/filled/info/enabled', l: 70, d: 40, k: 'fill', txt: 'Explore rates', th: ['color/surface/on surface light/status/info/40', 'color/surface/on surface dark/status/info/40'] },
      { c: 'border/color/default/button/outlined/primary/enabled', l: 60, d: 40, k: 'line', txt: 'Withdraw' },
      { c: 'border/color/default/input/error', l: '9c3b26', d: 'd67f78', k: 'err', th: ['color/surface/on surface light/status/negative/40', 'color/surface/on surface dark/status/negative/40'], g: ['color/red/60', 'color/red/40'] }
    ];
    var it = 0, md = 0, br = 0, runEl = tk.querySelector('.tk-run'), code = $('code', tk), out = tk.querySelector('.tk-out'), picks = $('.tk-pick button', tk);
    var hex = function (p) { return '#' + (p.k === 'err' ? (md ? p.d : p.l) : S[md ? p.d : p.l][br]); };
    var draw = function (anim) {
      var p = P[it], step = md ? p.d : p.l, h = hex(p);
      code[0].textContent = p.c;
      code[1].textContent = p.th ? p.th[md] : 'color/surface/brand/primary-' + step;
      code[2].textContent = (p.g ? p.g[md] : 'color/brand/' + B[br][1] + '/' + step) + '  ' + h;
      out.style.background = md ? '#' + S[90][br] : '#fff'; out.style.color = md ? '#fff' : '#171717';
      out.innerHTML = p.k === 'err'
        ? '<div class="fld"><b>Amount</b><span style="border-color:' + h + ';background:' + (md ? '#' + S[90][br] : '#fff') + '">£ 0.50</span><em style="color:' + h + '">Enter an amount of £1 or more</em></div>'
        : '<span class="b" style="' + (p.k === 'fill' ? 'background:' + h + ';color:' + (step >= 60 ? '#fff' : '#000') : 'border-color:' + h + ';color:' + h) + '">' + p.txt + '</span>';
      picks.forEach(function (b, i) { var q = P[i], s = b.querySelector('.sw'), c = hex(q); s.style.background = q.k === 'fill' ? c : 'transparent'; s.style.border = '3px solid ' + c; });
      if (anim && !reduce) { runEl.classList.remove('go'); void runEl.offsetWidth; runEl.classList.add('go'); }
    };
    group(picks, function (i) { it = i; draw(1); });
    group($('[data-seg=mode] button', tk), function (i) { md = i; draw(1); });
    group($('[data-seg=brand] button', tk), function (i) { br = i; draw(1); });
    draw(0); seen(tk, function (v) { if (v && !tk.dataset.s) { tk.dataset.s = 1; draw(1); } }, .3);
  }

  // Colour scale with live contrast
  var rp = root.querySelector('.ramp');
  if (rp) {
    var lum = function (h) { var c = [1, 3, 5].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
    var con = function (a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
    var cells = $('.ramp-out div'), bs = $('.ramp button');
    var set = function (b) {
      var h = b.dataset.h; [['#ffffff'], ['#eefbfb'], ['#002428']].forEach(function (x, i) {
        var r = con(h, x[0]), r2 = Math.floor(r * 100) / 100, c = cells[i];
        c.querySelector('b').style.color = h; c.querySelector('em').textContent = r2.toFixed(2) + ' : 1, ' + (r >= 4.5 ? 'fine for any text' : r >= 3 ? 'large text and icons only' : 'decoration only');
      });
    };
    group(bs, function (i, b) { set(b); }); set(bs[5]);
  }

  // Surface contexts
  var sf = root.querySelector('.sf');
  if (sf) group($('[data-seg=surface] button'), function (i) {
    sf.classList.toggle('dark', i === 1); var c = sf.querySelector('[data-auto]'); c.classList.toggle('li', !i); c.classList.toggle('da', !!i);
    var b = c.querySelector('.b'); b.style.borderColor = b.style.color = i ? '#45d6d6' : '#01818f';
  });

  // Component levels on a real screen
  var hot = root.querySelector('.hot');
  if (hot) { var lb = $('.lv .fl-list button'); var go = function (i) { lb.forEach(function (o, k) { o.setAttribute('aria-current', k === i ? 'true' : 'false'); }); var r = lb[i].dataset.r.split(','); hot.style.left = r[0] + '%'; hot.style.top = r[1] + '%'; hot.style.width = r[2] + '%'; hot.style.height = r[3] + '%'; }; lb.forEach(function (b, i) { b.addEventListener('click', function () { go(i); }); }); go(0); }

  // What happens when something changes
  var ch = root.querySelector('.chg');
  if (ch) { var tp = $('template', ch), o = ch.querySelector('.chg-out'); group($('.chg-list button', ch), function (i) { o.innerHTML = tp[i].innerHTML; }); }

  // Source of funds branches
  var tr = root.querySelector('.tree');
  if (tr) { var ans = tr.querySelector('.tree-a'); group($('.tree-q button', tr), function (i, b) { var a = b.dataset.a.split('|'), f = b.dataset.f.split('|'); ans.querySelector('.o').innerHTML = a.map(function (x) { return '<li>' + x + '</li>'; }).join(''); ans.querySelector('.g').innerHTML = f.map(function (x) { return '<li class="f">' + x + '</li>'; }).join(''); }); }
})();
