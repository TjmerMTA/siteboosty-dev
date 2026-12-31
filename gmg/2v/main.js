/* One script for the five versions of demo 2. The theme is a class on <html>; data-fx picks the first screen's ambient drawing. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); }, ease = function (t) { return t * t * (3 - 2 * t); };
  var root = document.documentElement, NS = 'http://www.w3.org/2000/svg';

  /* engraved rosettes */
  $$('[data-rosette]').forEach(function (svg) {
    var h = '';
    [[150, 38, 12], [118, 30, 18], [84, 24, 9], [52, 20, 6]].forEach(function (c) {
      for (var k = 0; k < 6; k++) {
        var d = '', p = k * Math.PI / 6;
        for (var i = 0; i <= 540; i++) {
          var a = i / 540 * Math.PI * 2, r = c[0] + c[1] * Math.sin(c[2] * a + p) * Math.cos(k * .22);
          d += (i ? 'L' : 'M') + (r * Math.cos(a)).toFixed(1) + ' ' + (r * Math.sin(a)).toFixed(1);
        }
        h += '<path pathLength="1" d="' + d + 'Z"/>';
      }
    });
    svg.innerHTML = h;
  });

  /* emblem: drawn once, then a light keeps running along its lines */
  $$('.emblem path').forEach(function (p, i) {
    p.style.setProperty('--k', i);
    if (calm) return;
    var r = p.cloneNode(); p.classList.add('draw'); r.classList.add('run');
    ['g2', 'g1', ''].forEach(function (g) { var c = r.cloneNode(); if (g) c.classList.add(g); p.parentNode.appendChild(c); });
  });
  $$('.plates .pl1').forEach(function (p) {
    var s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 100 100'); s.setAttribute('class', 'halo');
    s.innerHTML = '<circle pathLength="1" cx="50" cy="50" r="49"/><circle pathLength="1" cx="50" cy="50" r="45"/>'; p.parentNode.appendChild(s);
  });
  $$('.copy ul,.clients>ul,.contacts dl,.form').forEach(function (u) { [].forEach.call(u.children, function (c, i) { c.style.setProperty('--i', i); }); });

  /* headlines split into words; app.js rewrites the text on a language change, so split again then */
  var heads = $$('.h-a,.h-b,main h2,.panel h3'), scrub = $$('.back h2,.story .big');
  scrub.forEach(function (e) { e.classList.add('scrub'); e.classList.remove('rv'); if (heads.indexOf(e) < 0) heads.push(e); });
  function split() {
    if (calm) return;
    heads.forEach(function (el) {
      var words = el.textContent.trim().split(/\s+/); el.textContent = '';
      words.forEach(function (t, i) {
        var w = document.createElement('span'), n = document.createElement('i'); w.className = 'w'; n.textContent = t; n.style.setProperty('--n', i);
        w.appendChild(n); if (i) el.appendChild(document.createTextNode(' ')); el.appendChild(w);
      });
    });
  }
  split();
  $$('.clients h2').forEach(function (h) { h.classList.remove('rv'); });
  var booklet = root.classList.contains('t-booklet'), lead = booklet ? 1500 : 600;
  $('.h-a').style.setProperty('--dl', lead + 'ms'); $('.h-b').style.setProperty('--dl', lead + 450 + 'ms');
  requestAnimationFrame(function () { requestAnimationFrame(function () { $('.h-a').classList.add('in'); $('.h-b').classList.add('in'); }); });

  /* menu */
  var burger = $('.burger'), menu = $('#menu'), main = $('main'), foot = $('footer');
  function toggle(open) {
    burger.setAttribute('aria-expanded', open); menu.classList.toggle('open', open);
    menu.inert = !open; main.inert = foot.inert = open; document.body.style.overflow = open ? 'hidden' : '';
    var l = $('span', burger); l.dataset.i18n = open ? 'close' : 'menu'; l.textContent = gmgT(l.dataset.i18n);
  }
  burger.addEventListener('click', function () { toggle(!menu.classList.contains('open')); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) toggle(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) { toggle(false); burger.focus(); } });
  matchMedia('(min-width:1220px)').addEventListener('change', function () { toggle(false); });

  /* numbers count up */
  function count(el) {
    var full = gmgT(el.dataset.i18n), m = /^\d+/.exec(full), t0; if (!m || +m[0] < 5) return;
    var to = +m[0], tail = full.slice(m[0].length);
    (function tick(t) {
      t0 = t0 || t; var k = clamp((t - t0) / 2200, 0, 1), e = 1 - Math.pow(1 - k, 4);
      el.textContent = k < 1 ? Math.round(to * e) + tail : gmgT(el.dataset.i18n); if (k < 1) requestAnimationFrame(tick);
    })(performance.now());
  }

  /* reveal */
  var shown = $$('.rv,.rosette,.foot-g,.contacts dl,.form').concat(heads.filter(function (h) { return h.tagName === 'H2' && scrub.indexOf(h) < 0; })), panels = $$('.panel');
  function show(e) {
    if (e.matches('.contacts dl,.form')) e.classList.add('go'); else e.classList.add('in');
    if (e.classList.contains('panel')) { $('h3', e).classList.add('in'); setTimeout(function () { e.classList.add('open'); }, 2700); }
    var n = $('.facts dt', e.parentNode) && $('dt', e); if (n && !calm && e.closest('.facts')) count(n);
  }
  if (!calm && 'IntersectionObserver' in window) {
    var watch = function (list, o) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }); }, o); list.forEach(function (e) { io.observe(e); }); };
    watch(shown, { rootMargin: '0px 0px -8% 0px' }); watch(panels, { threshold: .22 });
  } else shown.concat(panels).forEach(show);

  /* pointer: light, magnetic buttons, tilting photographs, lit client tiles */
  var mx = 0, my = 0, px = 0, py = 0, gx = -999, gy = -999, tx = -999, ty = -999, glow = $('.glow');
  if (fine && !calm) {
    addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; if (tx < -900) { gx = e.clientX; gy = e.clientY; } tx = e.clientX; ty = e.clientY; }, { passive: true });
    $$('.btn,.cta-s').forEach(function (b) {
      b.style.transition = 'background-position 1.2s,background .6s,color .6s,transform .5s cubic-bezier(.16,.7,.1,1)';
      b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + (e.clientX - r.left - r.width / 2) * .18 + 'px,' + (e.clientY - r.top - r.height / 2) * .28 + 'px)'; });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
    $$('.plates').forEach(function (p) {
      p.classList.add('tilt');
      p.addEventListener('pointermove', function (e) { var r = p.getBoundingClientRect(); p.style.transform = 'perspective(1300px) rotateY(' + ((e.clientX - r.left) / r.width - .5) * 7 + 'deg) rotateX(' + ((e.clientY - r.top) / r.height - .5) * -6 + 'deg)'; });
      p.addEventListener('pointerleave', function () { p.style.transform = ''; });
    });
    $$('.clients li').forEach(function (l) { l.addEventListener('pointermove', function (e) { var r = l.getBoundingClientRect(); l.style.setProperty('--mx', e.clientX - r.left + 'px'); l.style.setProperty('--my', e.clientY - r.top + 'px'); }); });
  } else glow.remove();

  /* ambient drawing of the first screen */
  var hero = $('.hero'), cv = $('.fx'), cx = cv.getContext('2d'), W = 0, H = 0, bits = [], kind = root.dataset.fx;
  function rgba(n, a) { return 'rgba(' + css[n] + ',' + a + ')'; }
  var cs = getComputedStyle(root), css = { g: cs.getPropertyValue('--g').trim(), g2: cs.getPropertyValue('--g2').trim() };
  function size() {
    var q = Math.min(devicePixelRatio || 1, 1.5); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * q; cv.height = H * q; cx.setTransform(q, 0, 0, q, 0, 0);
    var n = kind === 'net' ? clamp(W / 22, 22, 64) : clamp(W / 18, 26, 80); bits = [];
    for (var i = 0; i < n; i++) bits.push({ x: Math.random() * W, y: Math.random() * H, r: .5 + Math.random() * 1.8, v: .12 + Math.random() * .5, s: Math.random() * 6.3 });
  }
  function ambient(t) {
    cx.clearRect(0, 0, W, H);
    if (kind === 'waves') {
      for (var l = 0; l < 26; l++) {
        cx.beginPath(); cx.strokeStyle = rgba('g2', .05 + .2 * Math.sin(l / 25 * Math.PI)); cx.lineWidth = 1;
        for (var x = -20; x <= W + 20; x += 18) {
          var u = x / W, y = H * .8 + Math.sin(u * 4.2 + t * .00022 + l * .035) * H * .1 + Math.sin(u * 9 - t * .00031 + l * .09) * H * .028 + (l - 13) * (3 + 7 * Math.sin(u * 3.1 + t * .00013));
          if (x < 0) cx.moveTo(x, y); else cx.lineTo(x, y);
        }
        cx.stroke();
      }
      return;
    }
    bits.forEach(function (b, i) {
      if (kind === 'net') {
        b.x += Math.cos(b.s) * b.v * .5; b.y += Math.sin(b.s) * b.v * .5;
        if (b.x < 0 || b.x > W) b.s = Math.PI - b.s; if (b.y < 0 || b.y > H) b.s = -b.s;
        for (var j = i + 1; j < bits.length; j++) {
          var c = bits[j], d = Math.hypot(b.x - c.x, b.y - c.y);
          if (d < 170) {
            cx.strokeStyle = rgba('g', .3 * (1 - d / 170)); cx.lineWidth = .8; cx.beginPath(); cx.moveTo(b.x, b.y); cx.lineTo(c.x, c.y); cx.stroke();
            if ((i + j) % 5 === 0) { var f = (t * .0004 + i * .13) % 1; cx.fillStyle = rgba('g2', .9); cx.beginPath(); cx.arc(b.x + (c.x - b.x) * f, b.y + (c.y - b.y) * f, 1.5, 0, 7); cx.fill(); }
          }
        }
        cx.fillStyle = rgba('g2', .6);
      } else {
        b.y -= b.v; b.x += Math.sin(t * .0006 + b.s) * .3; if (b.y < -10) { b.y = H + 10; b.x = Math.random() * W; }
        var al = (.35 + .45 * Math.sin(t * .0016 + b.s)) * clamp(b.y / (H * .3), 0, 1); if (al <= 0) return;
        cx.fillStyle = rgba('g', al * .22); cx.beginPath(); cx.arc(b.x, b.y, b.r * 4, 0, 7); cx.fill(); cx.fillStyle = rgba('g2', al);
      }
      cx.beginPath(); cx.arc(b.x, b.y, b.r, 0, 7); cx.fill();
    });
  }

  /* scroll scenes */
  var stage = $('.stage'), iris = $('.iris'), irisImg = $('.iris img'), emblem = $('.emblem'), front = $('.front'), back = $('.back');
  var serv = $('.services'), pin = $('.pin'), track = $('.track'), rail = $('.rail'), marks = $$('.rail span'), big = $$('.pl1 img');
  var inter = $('.inter'), ph2 = $('.in-ph'), ph2i = $('.in-ph img'), ring = $('.ring'), lines = $$('.ln');
  var proc = $('.process'), steps = $$('.steps li'), hand = $('.hand'), num = $('.dialbox b'), arc = $('.arc'), dps = $$('.dp'), top = $('.top'), cont = $('.contacts');
  var wide = matchMedia('(min-width:1100px) and (min-height:680px)');
  var hz = false, travel = 0, vw = 0, R0 = 0, R1 = 0, SH = 0, VH = 0, last = 0, ph = 0, ps = 0, pi = 0, step = -1, lastY = 0, rosettes = $$('.rosette');
  if (!calm) { hero.classList.add('pinned'); proc.classList.add('live'); }

  function measure() {
    hz = wide.matches && !calm; serv.classList.toggle('hz', hz); vw = pin.clientWidth;
    if (hz) { travel = track.scrollWidth - vw; serv.style.height = travel + innerHeight + 'px'; }
    else { serv.style.height = ''; track.style.transform = ''; }
    /* heights that stay put when a phone hides its address bar */
    VH = $('.svh').offsetHeight; SH = calm ? innerHeight : stage.offsetHeight;
    var phone = innerWidth <= 820, R = phone ? Math.min(VH * .27, innerWidth * .54) : Math.min(VH * .47, innerWidth * .33);
    R0 = R * .738; R1 = Math.hypot(innerWidth, SH) * .82;
    if (!calm && (cv.clientWidth !== W || Math.abs(cv.clientHeight - H) > 120)) size();
  }
  function words(el, v) { var w = $$('.w>i', el); w.forEach(function (i, n) { var o = (.16 + .84 * clamp(v * (w.length + 3) - n, 0, 3) / 3).toFixed(2); if (i._o !== o) { i._o = o; i.style.setProperty('--o', o); } }); }

  function frame(t) {
    var y = scrollY, h = innerHeight, dt = Math.min(t - last, 100), k = 1 - Math.exp(-dt / 110); last = t; /* same speed at any frame rate */
    top.classList.toggle('solid', y > h * .5);
    var pinned = hz && y > serv.offsetTop - 10 && y < serv.offsetTop + serv.offsetHeight - h || y > inter.offsetTop - 10 && y < inter.offsetTop + inter.offsetHeight - h;
    if (Math.abs(y - lastY) > 6) { top.classList.toggle('away', !menu.classList.contains('open') && y > h * .4 && y > lastY || pinned); lastY = y; }

    px += (mx - px) * .06; py += (my - py) * .06;
    if (glow.isConnected) { gx += (tx - gx) * .12; gy += (ty - gy) * .12; glow.style.transform = 'translate3d(' + gx + 'px,' + gy + 'px,0)'; }

    var th = clamp(y / (hero.offsetHeight - SH), 0, 1); ph += (th - ph) * k; if (Math.abs(th - ph) < .0004) ph = th;
    if (y < hero.offsetHeight) {
      var e = ease(clamp(ph / .5, 0, 1)), es = 1 + e * 1.9, vis = 1 - clamp((ph - .12) / .3, 0, 1);
      /* lines and sparks belong to the first screen: gone before the second one's text appears */
      emblem.classList.toggle('off', !vis); cv.classList.toggle('off', !vis); if (vis) { ambient(t); cv.style.opacity = vis; }
      if (ph > 0) stage.style.setProperty('--r', R0 + (R1 - R0) * e + 'px'); else stage.style.removeProperty('--r');
      iris.style.clipPath = e >= 1 ? 'none' : '';
      irisImg.style.transform = 'translate(' + px * -26 + 'px,' + py * -20 + 'px) scale(' + (1.16 - .1 * e + Math.sin(t * .00025) * .018) + ')';
      iris.style.setProperty('--d', clamp((ph - .26) / .22, 0, 1));
      if (vis) emblem.style.setProperty('--es', es); emblem.style.transform = 'translate(' + px * 30 + 'px,' + py * 24 + 'px) scale(' + es + ') rotate(' + e * 22 + 'deg)'; emblem.style.opacity = vis;
      front.style.opacity = 1 - clamp(ph / .26, 0, 1); front.style.transform = 'translateY(' + -ph * 170 + 'px)'; front.style.visibility = ph > .28 ? 'hidden' : '';
      back.style.opacity = clamp((ph - .4) / .08, 0, 1); words(scrub[0], clamp((ph - .42) / .28, 0, 1));
    }
    var bt = scrub[1].getBoundingClientRect(); if (bt.top < h && bt.bottom > -h) words(scrub[1], clamp((h * .88 - bt.top) / (h * .5), 0, 1));

    if (hz) {
      var ts = clamp((y - serv.offsetTop) / travel, 0, 1); ps += (ts - ps) * k; if (Math.abs(ts - ps) < .00005) ps = ts;
      track.style.transform = 'translate3d(' + -ps * travel + 'px,0,0)'; rail.style.setProperty('--p', ps);
      var mid = ps * travel + vw * .55;
      panels.forEach(function (p, i) {
        marks[i].classList.toggle('on', mid >= p.offsetLeft && mid < p.offsetLeft + p.offsetWidth);
        big[i].style.setProperty('--px', clamp((p.offsetLeft - ps * travel) / vw, -1, 1) * 7.5 - 7.6 + '%');
      });
    }

    var qi = clamp((y - inter.offsetTop + SH * .35) / (inter.offsetHeight - SH * .65), 0, 1); pi += (qi - pi) * k; if (Math.abs(qi - pi) < .0003) pi = qi;
    if (y > inter.offsetTop - h * 1.2 && y < inter.offsetTop + inter.offsetHeight + h) {
      var o = ease(clamp(pi / .42, 0, 1)), c = ease(clamp((pi - .74) / .24, 0, 1)), small = innerWidth > 820 ? innerWidth * .126 : innerWidth * .2;
      ph2.style.setProperty('--ir', (R1 * o) * (1 - c) + (innerWidth > 820 ? small * c : 0) + 'px'); ph2.style.clipPath = o >= 1 && c <= 0 ? 'none' : ''; ph2.style.setProperty('--ix', 50 - (innerWidth > 820 ? (booklet ? 26 : 33.5) : 0) * c + '%');
      ph2i.style.transform = 'scale(' + (1.3 - pi * .28) + ')';
      ring.style.transform = 'rotate(' + (pi * 120 - 60) + 'deg) scale(' + (.55 + pi * 1.1) + ')'; ring.style.opacity = clamp(pi * 5, 0, .8) * (1 - c);
      lines.forEach(function (l, i) { l.style.transform = 'translateX(calc(-50% + ' + (i % 2 ? -1 : 1) * (.52 - pi) * innerWidth * (innerWidth > 820 ? 1.15 : 1.5) + 'px))'; l.style.opacity = clamp((pi - .12) / .16, 0, 1) * (1 - clamp((pi - .72) / .14, 0, 1)); });
    }
    rosettes.forEach(function (r) { var q = r.parentNode.getBoundingClientRect(); if (q.top < h && q.bottom > 0 && q.right > 0) r.style.rotate = y * .012 + t * .0012 + 'deg'; });

    var pr = proc.getBoundingClientRect(); if (pr.top < h && pr.bottom > 0 || step < 0) {
    var cur = 0; steps.forEach(function (s, i) { if (s.getBoundingClientRect().top < h * .6) cur = i; });
    var f = steps[0].getBoundingClientRect().top, z = steps[steps.length - 1].getBoundingClientRect().bottom; arc.style.setProperty('--q', clamp((h * .6 - f) / (z - f), 0, 1));
    if (cur !== step) {
      dps.forEach(function (d, i) { d.classList.toggle('was', i === step); d.classList.toggle('on', i === cur); });
      step = cur; steps.forEach(function (s, i) { s.classList.toggle('on', i === cur); });
      hand.style.transform = 'rotate(' + cur * 72 + 'deg)'; num.style.opacity = 0; setTimeout(function () { num.textContent = step + 1; num.style.opacity = 1; }, 420);
    }
    }

    var cr = cont.getBoundingClientRect();
    if (cr.top < h && cr.bottom > 0) { var g = clamp((h - cr.top) / (h * .8), 0, 1); cont.style.clipPath = g >= 1 ? '' : 'circle(' + (g * g * Math.hypot(innerWidth, h) + 40) + 'px at 50% ' + h * .22 + 'px)'; }
    requestAnimationFrame(frame);
  }
  measure(); addEventListener('resize', measure);
  document.addEventListener('gmg:lang', function () { split(); setTimeout(measure, 0); });
  if (document.fonts) document.fonts.ready.then(measure); addEventListener('load', measure);
  if (!calm) requestAnimationFrame(frame); else { addEventListener('scroll', function () { top.classList.toggle('solid', scrollY > innerHeight * .5); }, { passive: true }); dps[0].classList.add('on'); }

  /* current section in the navigation */
  var links = $$('.top nav a');
  if ('IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var id = e.target.className.indexOf('about') === 0 ? 'about' : e.target.id; links.forEach(function (a) { a.classList.toggle('on', a.hash === '#' + id); }); } }); }, { rootMargin: '-45% 0px -50% 0px' });
    $$('.about,.services,.process,.clients,.contacts,.hero').forEach(function (s) { so.observe(s); });
  }
  window.gmgReady = true;
})();
