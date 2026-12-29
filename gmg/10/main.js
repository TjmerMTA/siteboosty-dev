/* 10 HIGH VOLTAGE */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches, fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ---------- fitted headlines ----------
     Each letter has its own place on the font's width axis (25..151). The base width is solved
     so that the line always fills its box; the wave only moves width from letter to letter. */
  var STOPS = [25, 40, 60, 80, 100, 125, 151], adv = {}, fits = [], ready = false, vel = 0, mouse = null, still = 0;
  function measure(chars) {
    var miss = chars.filter(function (c) { return !adv[c]; }); if (!miss.length) return;
    var box = document.createElement("div"); box.style.cssText = "position:absolute;left:0;top:0;visibility:hidden;width:0;height:0;overflow:hidden;font:1000 100px 'Roboto Flex';white-space:pre;font-kerning:none";
    miss.forEach(function (c) { STOPS.forEach(function (w) { var s = document.createElement("span"); s.style.cssText = "display:inline-block;font-variation-settings:'wdth' " + w + ",'opsz' 144"; s.textContent = c; if (c === "–") s.style.padding = "0 .1em"; box.appendChild(s); }); });
    document.body.appendChild(box);
    var k = box.children; miss.forEach(function (c, i) { adv[c] = STOPS.map(function (w, j) { return k[i * STOPS.length + j].getBoundingClientRect().width / 100; }); });
    box.remove();
  }
  function width(c, w) { for (var i = 1; i < STOPS.length - 1 && w > STOPS[i]; i++); var a = adv[c]; return a[i - 1] + (a[i] - a[i - 1]) * (w - STOPS[i - 1]) / (STOPS[i] - STOPS[i - 1]); }
  function total(l, w) { return l.ch.reduce(function (s, c) { return s + width(c, w); }, 0); }
  function split(s) { // two balanced lines
    var w = s.split(" "), best = [s], m = 1e9;
    for (var i = 1; i < w.length; i++) { var a = w.slice(0, i).join(" "), b = w.slice(i).join(" "), n = Math.max(a.length, b.length); if (n < m) { m = n; best = [a, b]; } }
    return best;
  }
  function stack(s) { // phone: one word per line, only short neighbours share a line
    return s.split(" ").reduce(function (o, w) { var l = o.length - 1; if (l >= 0 && (o[l] + " " + w).length <= 8) o[l] += " " + w; else o.push(w); return o; }, []);
  }
  function make(el) {
    var f = { el: el, live: el.hasAttribute("data-live"), hero: el.classList.contains("even"), open: calm ? 1 : 0, seen: false, layers: [] };
    var boxes = [el]; if (f.hero) boxes.push($(".slash"));
    boxes.forEach(function (b) { var k = document.createElement("span"); k.className = "k"; k.setAttribute("aria-hidden", "true"); b.appendChild(k); f.layers.push(k); });
    f.src = $$("span:not(.k)", el).filter(function (s) { return s.parentNode === el; });
    fits.push(f); el.classList.add("ok"); return f;
  }
  function text(f) {
    f.caps = getComputedStyle(f.el).textTransform === "uppercase"; f.phone = innerWidth <= 860;
    var list = []; f.src.forEach(function (s) { var t = s.textContent; if (f.caps) t = t.toUpperCase(); list = list.concat(f.hero ? (f.phone ? stack(t) : split(t)) : [t]); });
    f.lines = list.map(function (t) { return { ch: Array.from(t) }; });
    f.lines.forEach(function (l) { measure(l.ch); l.el = f.layers.map(function (k, n) { if (l === f.lines[0]) k.textContent = ""; var s = document.createElement("span"); l.ch.forEach(function (c) { var i = document.createElement("i"); i.textContent = c; if (c === "–") i.style.padding = "0 .1em"; s.appendChild(i); }); k.appendChild(s); return s; }); l.last = []; });
  }
  function size(f) {
    f.W = f.el.clientWidth - parseFloat(getComputedStyle(f.el).paddingLeft) * 2 - 2; if (f.W < 10) return;
    var css = parseFloat(getComputedStyle(f.el).fontSize), phone = innerWidth <= 860, lo = 34;
    f.lines.forEach(function (l) { l.fs = Math.min(css, f.W / total(l, lo)); });
    if (f.hero) { // the block must end above the lead
      var room = $(".hero-foot").offsetTop - f.el.offsetTop - 18, top = css, sum = function (c) { return f.lines.reduce(function (s, l) { return s + Math.min(l.fs, c) * .87; }, 0); };
      while (top > 30 && sum(top) > room) top -= 1;
      f.lines.forEach(function (l) { l.fs = Math.min(l.fs, top); });
    }
    if (f.hero && !phone) { var m = Math.min.apply(null, f.lines.map(function (l) { return l.fs; })); f.lines.forEach(function (l) { l.fs = m; }); }
    f.lines.forEach(function (l) { l.el.forEach(function (e) { e.style.fontSize = l.fs.toFixed(2) + "px"; }); });
    if (f.hero) { var k = f.layers[0], c = f.layers[1]; c.style.left = f.el.offsetLeft + "px"; c.style.top = f.el.offsetTop + "px"; c.style.width = f.W + "px"; }
    f.box = null; paint(f, 0);
  }
  function paint(f, t) {
    if (!f.W || f.W < 10) return;
    var e = 1 - Math.pow(1 - f.open, 4), amp = calm ? 0 : (f.hero ? 13 : f.live ? 5 : 0) * (fine || t < 6 ? 1 : 0) + Math.min(f.hero ? 60 : 24, Math.abs(vel) * 1.1), r = f.live && mouse ? f.el.getBoundingClientRect() : null;
    f.lines.forEach(function (l, n) {
      var N = l.ch.length, W = f.W * (0.3 + 0.7 * e), o = [], near = 0;
      if (r) { var cy = r.top + (n + .5) * r.height / f.lines.length; near = clamp(1 - Math.abs(mouse.y - cy) / (r.height / f.lines.length * 1.3), 0, 1); }
      l.near = (l.near || 0) + (near - (l.near || 0)) * .14;
      if (mouse && r) l.mx = l.mx === undefined ? mouse.x : l.mx + (mouse.x - l.mx) * .16;
      for (var i = 0; i < N; i++) {
        var v = Math.sin(i * .75 - t * 1.6 + n * 1.7) * amp;
        if (l.near > .01 && l.mx !== undefined) { var x = (r ? r.left : 0) + (i + .5) / N * f.W, d = (x - l.mx) / (f.W * .13); v += l.near * (f.hero ? 105 : 60) * Math.exp(-d * d); }
        o.push(v);
      }
      var a = -160, b = 330, m, j, s;
      for (j = 0; j < 15; j++) { m = (a + b) / 2; s = 0; for (i = 0; i < N; i++) s += width(l.ch[i], clamp(m + o[i], 25, 151)); if (s * l.fs > W) b = m; else a = m; }
      for (i = 0; i < N; i++) { var w = Math.round(clamp(a + o[i], 25, 151) * 2) / 2; if (l.last[i] !== w) { l.last[i] = w; for (j = 0; j < l.el.length; j++) l.el[j].children[i].style.fontVariationSettings = "'wdth' " + w + ",'opsz' 144"; } }
    });
  }
  function layout() { if (ready) fits.forEach(function (f) { if (f.hero && f.phone !== innerWidth <= 860) text(f); size(f); }); }
  function texts() { if (ready) fits.forEach(function (f) { text(f); size(f); }); }

  /* ---------- hero slash, bands, scroll ---------- */
  var hero = $(".hero"), slash = $(".slash"), bands = $$(".mq-in").map(function (e, i) { return { el: e, x: 0, dir: i ? -1 : 1 }; }), cross = $(".cross"), cut = $(".cut");
  var cx = null, lastY = scrollY, secs = $$("[data-sec]"), arts = $$("[data-svc]"), shots = $$(".shots img"), svc = 1, rows = $$(".process li");
  function setSlash() {
    var phone = innerWidth <= 860, r = hero.getBoundingClientRect(), p = calm ? 0 : clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1), q = p * p * (3 - 2 * p);
    var c = cx === null ? (phone ? 62 : 64) : cx, h = phone ? 16 : 11, s = phone ? 24 : 9;
    slash.style.setProperty("--a", (c - h - q * (c + s + 12)) + "%");
    slash.style.setProperty("--b", (c + h + q * (100 - c + s + 12)) + "%");
  }
  function onScroll() {
    var y = innerHeight * .45, cur = "";
    secs.forEach(function (s) { if (s.getBoundingClientRect().top <= y) cur = s.dataset.sec; });
    $$(".nav a").forEach(function (a) { a.dataset.nav === cur ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); });
    var n = 1; arts.forEach(function (a) { if (a.getBoundingClientRect().top <= innerHeight * .55) n = +a.dataset.svc; });
    if (n !== svc) {
      shots.forEach(function (s, i) { s.classList.toggle("was", i === svc - 1); s.classList.toggle("on", i === n - 1); });
      svc = n; $("#cnt").textContent = n; ticks();
    }
    rows.forEach(function (r) { r.classList.toggle("on", r.getBoundingClientRect().top < innerHeight * .74); });
    if (!calm) { var c = cut.getBoundingClientRect(); cut.style.setProperty("--py", clamp((innerHeight - c.top) / (innerHeight + c.height), 0, 1).toFixed(3)); }
    setSlash(); wake();
  }
  function ticks() { $$("[data-tick]").forEach(function (a) { +a.dataset.tick === svc ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); }); }
  ticks();

  /* ---------- one loop, sleeps when nothing moves ---------- */
  var raf = 0, t0 = performance.now(), last = t0;
  function visible(e) { var r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0; }
  function loop(now) {
    raf = 0; var dt = Math.min(.05, (now - last) / 1000), t = (now - t0) / 1000, busy = false; last = now;
    var y = scrollY; vel += ((y - lastY) - vel) * .18; lastY = y; if (Math.abs(vel) < .05) vel = 0; else busy = true;
    fits.forEach(function (f) {
      if (!ready || !visible(f.el)) return;
      if (f.seen && f.open < 1) { f.open = Math.min(1, f.open + dt / 1.1); busy = true; }
      if (f.live && (fine || t < 6)) busy = true;
      paint(f, t);
    });
    if (visible(cross)) {
      busy = true;
      bands.forEach(function (b) { var w = b.el.firstElementChild.offsetWidth; b.x -= b.dir * (70 + Math.abs(vel) * 26) * dt; b.x = ((b.x % w) - w) % w; b.el.style.transform = "translateX(" + b.x.toFixed(1) + "px)"; });
      cross.style.setProperty("--mw", Math.round(151 - Math.min(95, Math.abs(vel) * 2.2)));
    }
    if (arc(now)) busy = true;
    if (busy && !document.hidden) wake();
  }
  function wake() { if (!raf && !calm) { raf = requestAnimationFrame(loop); if (performance.now() - last > 200) last = performance.now(); } }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", function () { clearTimeout(still); still = setTimeout(function () { layout(); onScroll(); }, 100); });
  document.addEventListener("visibilitychange", wake);

  /* ---------- lightning at the cursor ---------- */
  var cv = $("#arc"), g = cv.getContext("2d"), trail = [], target = null;
  if (fine && !calm && g) {
    cv.style.display = "block";
    var fitCv = function () { var d = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * d; cv.height = innerHeight * d; g.setTransform(d, 0, 0, d, 0, 0); };
    fitCv(); addEventListener("resize", fitCv);
    addEventListener("pointermove", function (e) {
      mouse = { x: e.clientX, y: e.clientY }; trail.push({ x: e.clientX, y: e.clientY, t: performance.now() }); if (trail.length > 24) trail.shift();
      target = e.target.closest ? e.target.closest(".btn, .top-cta, .ticks a, .soc a") : null;
      if (e.target.closest && e.target.closest(".pin")) { cx = (cx === null ? 64 : cx) + (e.clientX / innerWidth * 100 - (cx === null ? 64 : cx)) * .09; setSlash(); }
      wake();
    }, { passive: true });
    document.documentElement.addEventListener("pointerleave", function () { mouse = null; target = null; trail = []; });
  }
  function jag(x1, y1, x2, y2, amp) {
    var d = Math.hypot(x2 - x1, y2 - y1), n = Math.max(2, d / 13 | 0), nx = -(y2 - y1) / (d || 1), ny = (x2 - x1) / (d || 1);
    for (var i = 1; i <= n; i++) { var k = i === n ? 0 : (Math.random() - .5) * amp; g.lineTo(x1 + (x2 - x1) * i / n + nx * k, y1 + (y2 - y1) * i / n + ny * k); }
  }
  function arc(now) {
    if (cv.style.display !== "block") return false;
    g.clearRect(0, 0, innerWidth, innerHeight);
    trail = trail.filter(function (p) { return now - p.t < 170; });
    g.strokeStyle = "#ffd400"; g.lineJoin = "miter";
    if (trail.length > 2) for (var k = 0; k < 2; k++) {
      g.lineWidth = k ? 1.5 : 3.5; g.beginPath(); g.moveTo(trail[0].x, trail[0].y);
      for (var i = 2; i < trail.length; i += 2) jag(trail[i - 2].x, trail[i - 2].y, trail[i].x, trail[i].y, k ? 34 : 15);
      g.stroke();
    }
    if (target && mouse) {
      var r = target.getBoundingClientRect();
      [[r.left, r.top], [r.right, r.top], [r.left, r.bottom], [r.right, r.bottom]].sort(function (a, b) { return Math.hypot(a[0] - mouse.x, a[1] - mouse.y) - Math.hypot(b[0] - mouse.x, b[1] - mouse.y); }).slice(0, 2).forEach(function (c) { if (Math.random() < .55) { g.lineWidth = 1 + Math.random() * 2.5; g.beginPath(); g.moveTo(mouse.x, mouse.y); jag(mouse.x, mouse.y, c[0], c[1], 26); g.stroke(); } });
      return true;
    }
    return trail.length > 0;
  }

  /* ---------- menu, reveals ---------- */
  var burger = $(".burger"), sheet = $("#sheet");
  function menu(open) {
    burger.setAttribute("aria-expanded", String(open)); burger.dataset.i18nAria = open ? "close" : "menu"; burger.setAttribute("aria-label", gmgT(open ? "close" : "menu"));
    sheet.classList.toggle("open", open); document.body.style.overflow = open ? "hidden" : "";
    fits.forEach(function (f) { if (sheet.contains(f.el)) { f.seen = open; f.open = calm ? 1 : 0; if (open) size(f); } }); wake();
  }
  burger.addEventListener("click", function () { menu(burger.getAttribute("aria-expanded") !== "true"); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && sheet.classList.contains("open")) { menu(false); burger.focus(); } });
  sheet.addEventListener("click", function (e) { if (e.target.closest("a")) menu(false); });
  matchMedia("(min-width: 861px)").addEventListener("change", function () { if (sheet.classList.contains("open")) menu(false); });
  $$(".clients li").forEach(function (l, i) { l.style.setProperty("--i", i); });

  $$(".fit").forEach(make);
  var seen = $$(".wide, .about-in, .clients ul").concat(fits.map(function (f) { return f.el; }).filter(function (e) { return !sheet.contains(e); }));
  function show(e) { e.classList.add("in"); fits.forEach(function (f) { if (f.el === e) f.seen = true; }); wake(); }
  if ("IntersectionObserver" in window && !calm) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }); }, { threshold: .15 });
    seen.forEach(function (e) { io.observe(e); });
  } else { seen.forEach(show); fits.forEach(function (f) { f.open = 1; }); }

  // the stage photos wait clipped, so the browser would load them too late: fetch them in advance
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { shots.forEach(function (s) { s.loading = "eager"; if (innerWidth > 860 && s.decode) s.decode().catch(function () {}); }); o.disconnect(); } }, { rootMargin: "1500px" }).observe($(".services"));

  function start() { ready = true; texts(); onScroll(); }
  var fail = setTimeout(start, 2500);
  var probe = document.fonts && document.fonts.load ? Promise.all([document.fonts.load("1000 100px 'Roboto Flex'", "Ag+1"), document.fonts.load("1000 100px 'Roboto Flex'", "Щі"), document.fonts.load("1000 100px 'Roboto Flex'", "Ґ")]) : Promise.resolve();
  probe.catch(function () {}).then(function () { adv = {}; clearTimeout(fail); start(); });
  document.addEventListener("gmg:lang", texts);
  onScroll();
  window.gmgReady = true;
})();
