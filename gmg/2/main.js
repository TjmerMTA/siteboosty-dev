(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* guilloche: the engraved rosettes of banknotes and share certificates */
  $$('[data-rosette]').forEach(function (svg) {
    var h = '';
    [[150, 38, 12], [118, 30, 18], [84, 24, 9], [52, 20, 6]].forEach(function (c) {
      for (var k = 0; k < 6; k++) {
        var d = '', ph = k * Math.PI / 6 * 2 / 2;
        for (var i = 0; i <= 720; i++) {
          var a = i / 720 * Math.PI * 2, r = c[0] + c[1] * Math.sin(c[2] * a + ph) * Math.cos(k * .22);
          d += (i ? 'L' : 'M') + (r * Math.cos(a)).toFixed(1) + ' ' + (r * Math.sin(a)).toFixed(1);
        }
        h += '<path d="' + d + 'Z"/>';
      }
    });
    svg.innerHTML = h;
  });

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

  /* reveal */
  if (!calm && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -6% 0px' });
    $$('.rv').forEach(function (e) { io.observe(e); });
  } else $$('.rv').forEach(function (e) { e.classList.add('in'); });

  /* scroll scenes */
  var hero = $('.hero'), stage = $('.stage'), iris = $('.iris'), irisImg = $('.iris img'), emblem = $('.emblem'), front = $('.front'), back = $('.back');
  var serv = $('.services'), track = $('.track'), rail = $('.rail'), marks = $$('.rail span'), panels = $$('.panel'), big = $$('.pl1 img');
  var proc = $('.process'), steps = $$('.steps li'), hand = $('.hand'), num = $('.dialbox b'), top = $('.top');
  var wide = matchMedia('(min-width:1100px) and (min-height:680px)');
  var hz = false, travel = 0, R0 = 0, R1 = 0, ph = 0, ps = 0, step = -1, lastY = 0, rosettes = $$('.rosette');
  if (!calm) { hero.classList.add('pinned'); proc.classList.add('live'); }

  function measure() {
    hz = wide.matches && !calm; serv.classList.toggle('hz', hz);
    if (hz) { travel = track.scrollWidth - innerWidth; serv.style.height = travel + innerHeight + 'px'; }
    else { serv.style.height = ''; track.style.transform = ''; }
    var phone = innerWidth <= 820, R = phone ? Math.min(innerHeight * .27, innerWidth * .54) : Math.min(innerHeight * .47, innerWidth * .33);
    R0 = R * .738; R1 = Math.hypot(innerWidth, innerHeight) * .82;
  }
  function frame() {
    var y = scrollY, h = innerHeight, k = .085;
    top.classList.toggle('solid', y > h * .5);
    var inServ = hz && y > serv.offsetTop - 10 && y < serv.offsetTop + serv.offsetHeight - h;
    if (Math.abs(y - lastY) > 6) { top.classList.toggle('away', !menu.classList.contains('open') && y > h * .4 && y > lastY || inServ); lastY = y; }
    if (!calm) {
      var th = clamp(y / (hero.offsetHeight - h), 0, 1); ph += (th - ph) * k;
      if (Math.abs(th - ph) < .0004) ph = th;
      if (y < hero.offsetHeight) {
        var o = clamp(ph / .72, 0, 1), e = o * o * (3 - 2 * o);
        if (ph > 0) stage.style.setProperty('--r', R0 + (R1 - R0) * e + 'px'); else stage.style.removeProperty('--r');
        irisImg.style.transform = 'scale(' + (1.12 - .12 * e) + ')';
        iris.style.setProperty('--d', clamp((ph - .3) / .35, 0, 1)); emblem.style.transform = 'scale(' + (1 + e * 1.9) + ') rotate(' + e * 16 + 'deg)'; emblem.style.opacity = 1 - e * .82;
        front.style.opacity = 1 - clamp(ph / .3, 0, 1); front.style.transform = 'translateY(' + -ph * 130 + 'px)'; front.style.visibility = ph > .32 ? 'hidden' : '';
        var b = clamp((ph - .5) / .3, 0, 1); back.style.opacity = b; back.style.transform = 'translateY(' + (1 - b) * 50 + 'px)';
      }
      if (hz) {
        var ts = clamp((y - serv.offsetTop) / travel, 0, 1); ps += (ts - ps) * k; if (Math.abs(ts - ps) < .00005) ps = ts;
        track.style.transform = 'translate3d(' + -ps * travel + 'px,0,0)'; rail.style.setProperty('--p', ps);
        var mid = ps * travel + innerWidth * .55;
        panels.forEach(function (p, i) {
          marks[i].classList.toggle('on', mid >= p.offsetLeft && mid < p.offsetLeft + p.offsetWidth);
          big[i].style.setProperty('--px', clamp((p.offsetLeft - ps * travel) / innerWidth, -1, 1) * 7.5 - 7.6 + '%');
        });
      }
      rosettes.forEach(function (r) { r.style.rotate = y * .008 + 'deg'; });
      var cur = 0; steps.forEach(function (s, i) { if (s.getBoundingClientRect().top < h * .6) cur = i; });
      if (cur !== step) {
        step = cur; steps.forEach(function (s, i) { s.classList.toggle('on', i === cur); });
        hand.style.transform = 'rotate(' + cur * 72 + 'deg)'; num.style.opacity = 0; setTimeout(function () { num.textContent = step + 1; num.style.opacity = 1; }, 420);
      }
    }
    requestAnimationFrame(frame);
  }
  measure(); addEventListener('resize', measure); document.addEventListener('gmg:lang', function () { setTimeout(measure, 0); });
  if (document.fonts) document.fonts.ready.then(measure); addEventListener('load', measure);
  requestAnimationFrame(frame);

  /* current section in the navigation */
  var links = $$('.top nav a');
  if ('IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var id = e.target.className.indexOf('about') === 0 ? 'about' : e.target.id; links.forEach(function (a) { a.classList.toggle('on', a.hash === '#' + id); }); } }); }, { rootMargin: '-45% 0px -50% 0px' });
    $$('.about,.services,.process,.clients,.contacts,.hero').forEach(function (s) { so.observe(s); });
  }
})();
