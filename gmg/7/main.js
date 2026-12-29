(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* the day: sun -> battery -> factory. The slider and the clock drive the same function */
  var day = $('#day'), hero = $('.hero'), sun = $('#sun'), arc = $('.arc'), cells = $$('.cell'), fs = $('.f-sun'), fb = $('.f-bat'), scene = $('.scene'), len = arc.getTotalLength();
  var SKY = [[0, [205, 224, 246], [255, 234, 214]], [.25, [190, 226, 250], [240, 250, 245]], [.7, [186, 224, 250], [238, 249, 246]], [.9, [196, 208, 242], [255, 219, 196]], [1, [178, 194, 236], [246, 208, 204]]];
  function mix(a, b, k) { return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * k); }).join() + ')'; }
  function setDay(t) {
    var p = arc.getPointAtLength(len * t); sun.setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ')');
    var i = 0; while (i < SKY.length - 2 && t > SKY[i + 1][0]) i++;
    var k = clamp((t - SKY[i][0]) / (SKY[i + 1][0] - SKY[i][0]), 0, 1);
    hero.style.setProperty('--s1', mix(SKY[i][1], SKY[i + 1][1], k)); hero.style.setProperty('--s2', mix(SKY[i][2], SKY[i + 1][2], k));
    var dusk = clamp((t - .74) / .14, 0, 1), dawn = clamp((.16 - t) / .16, 0, 1), lit = Math.max(dusk, dawn);
    hero.style.setProperty('--wn', mix([191, 226, 248], [255, 190, 60], lit));
    var charge = t < .1 ? 1 : t < .7 ? 1 + 4 * (t - .1) / .55 : 5 - 3.4 * (t - .7) / .3;
    cells.forEach(function (c, n) { c.classList.toggle('on', n < Math.round(charge)); });
    fs.style.opacity = t > .1 && t < .86 ? 1 : 0; fb.style.opacity = 1;
  }
  var t = .42, dir = 1, hold = 0, last = 0, seen = true;
  setDay(t);
  function touch() { hold = performance.now() + 6000; t = day.value / 1000; setDay(t); }
  day.addEventListener('input', touch);
  if (!calm) requestAnimationFrame(function loop(n) {
    var d = Math.min(60, n - last); last = n;
    if (seen && n > hold && !document.hidden) { t += dir * d / 26000; if (t > 1) { t = 1; dir = -1; } if (t < .04) { t = .04; dir = 1; } day.value = t * 1000; setDay(t); }
    requestAnimationFrame(loop);
  });
  var small = matchMedia('(max-width:700px)');
  function crop() { scene.setAttribute('viewBox', small.matches ? '545 150 895 680' : '0 0 1440 900'); scene.setAttribute('preserveAspectRatio', small.matches ? 'xMidYMax meet' : 'xMaxYMax slice'); }
  small.addEventListener('change', crop); crop();

  /* service tiles open in place */
  $$('.plus').forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') !== 'true', s = $('span', b);
      b.setAttribute('aria-expanded', open); b.closest('.s').classList.toggle('open', open);
      s.dataset.i18n = open ? 'close' : 'more'; s.textContent = gmgT(s.dataset.i18n);
    });
  });

  /* phone dock */
  var mb = $('.mb'), sheet = $('#menu');
  function menu(o) { mb.setAttribute('aria-expanded', o); sheet.classList.toggle('open', o); sheet.inert = !o; var s = $('span', mb); s.dataset.i18n = o ? 'close' : 'menu'; s.textContent = gmgT(s.dataset.i18n); }
  mb.addEventListener('click', function () { menu(!sheet.classList.contains('open')); });
  sheet.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  document.addEventListener('click', function (e) { if (sheet.classList.contains('open') && !e.target.closest('.dock')) menu(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheet.classList.contains('open')) { menu(false); mb.focus(); } });

  /* animate only what is on screen; tiles spring in once */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('live', e.isIntersecting); if (e.isIntersecting) e.target.classList.add('in'); if (e.target === hero) seen = e.isIntersecting; }); }, { rootMargin: '0px 0px -4% 0px' });
    $$('.t').forEach(function (x) { if (!calm && x !== hero && x.getBoundingClientRect().top > innerHeight) x.classList.add('pop'); io.observe(x); });
  } else $$('.t').forEach(function (x) { x.classList.add('live'); });

  /* pill highlight + process line */
  var nav = $('.pill nav'), links = $$('a', nav), secs = links.map(function (a) { return $(a.hash); }), way = $('.way'), lis = $$('.way li'), cur = null;
  function mark(a) { cur = a; nav.style.setProperty('--o', a ? 1 : 0); if (a) { nav.style.setProperty('--l', a.offsetLeft + 'px'); nav.style.setProperty('--w', a.offsetWidth + 'px'); } }
  links.forEach(function (a) { a.addEventListener('pointerenter', function () { mark(a); }); });
  nav.addEventListener('pointerleave', scroll);
  function scroll() {
    var h = innerHeight, on = null; secs.forEach(function (s, i) { if (s.getBoundingClientRect().top < h * .45) on = links[i]; }); mark(on);
    var r = way.getBoundingClientRect(), wide = innerWidth >= 1000, p = calm ? 1 : wide ? clamp((h * .82 - r.top) / (h * .5), 0, 1) : clamp((h * .7 - r.top) / r.height, 0, 1);
    way.style.setProperty('--p', p); lis.forEach(function (l, i) { l.classList.toggle('on', p > (wide ? .04 + i * .2 : i * .2)); });
  }
  addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', scroll);
  document.addEventListener('gmg:lang', scroll); if (document.fonts) document.fonts.ready.then(scroll); scroll();
})();
