/* GMG demo 8: menu, wire navigation, scroll to camera stops. The 3D scene is loaded only when it can and should run. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement, calm = matchMedia("(prefers-reduced-motion: reduce)"), scene = null;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, ease = function (t) { return t * t * t * (t * (t * 6 - 15) + 10); };

  /* menu */
  var burger = $(".burger");
  function menu(open) {
    root.classList.toggle("open", open); burger.setAttribute("aria-expanded", String(open));
    burger.dataset.i18nAria = open ? "close" : "menu"; burger.setAttribute("aria-label", gmgT(burger.dataset.i18nAria)); awake();
  }
  burger.addEventListener("click", function () { menu(!root.classList.contains("open")); });
  $("#menu").addEventListener("click", function (e) { if (e.target.closest("a")) menu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && root.classList.contains("open")) { menu(false); burger.focus(); } });
  function awake() { if (scene) scene.run(!document.hidden && !root.classList.contains("open")); }
  document.addEventListener("visibilitychange", awake);

  /* the navigation is a power line too: masts at the links, a wire sagging between them */
  var wire = $(".wire"), links = $$(".wire a"), svg = $(".wire svg"), path = $(".w-base"), live = $(".w-live"), dot = $(".w-dot"), masts = $(".w-masts"), xs = [], L = 0;
  function hang() {
    if (!wire.offsetWidth) { L = 0; return; }
    var r = wire.getBoundingClientRect(), y = 20, d = "", m = "";
    xs = links.map(function (a) { return a.getBoundingClientRect().left - r.left + 7; });
    var all = [-60].concat(xs, [r.width + 60]);
    all.forEach(function (x, i) { if (!i) d = "M" + x + " " + y; else { var p = all[i - 1]; d += "Q" + (p + x) / 2 + " " + (y + 26) + " " + x + " " + y; } });
    xs.forEach(function (x) { m += "M" + (x - 5) + " 44L" + x + " 12L" + (x + 5) + " 44M" + (x - 8) + " 20H" + (x + 8) + "M" + (x - 2.500) + " 29L" + (x + 4) + " 37M" + (x + 2.500) + " 29L" + (x - 4) + " 37"; });
    svg.setAttribute("viewBox", "0 0 " + r.width + " 48"); path.setAttribute("d", d); live.setAttribute("d", d); masts.setAttribute("d", m); L = path.getTotalLength(); live.style.strokeDasharray = L + " " + L;
  }
  function lenAt(x) { var a = 0, b = L; for (var i = 0; i < 14; i++) { var m = (a + b) / 2; if (path.getPointAtLength(m).x < x) a = m; else b = m; } return a; }

  /* scroll: every section holds its camera stop, the flight happens between sections */
  var stops = $$("[data-stop]"), navSecs = links.map(function (a) { return $(a.getAttribute("href")); }), box = [], nb = [], seen = -1;
  function measure() {
    box = stops.map(function (s) { var r = s.getBoundingClientRect(); return { a: r.top + scrollY, b: r.bottom + scrollY }; });
    nb = navSecs.map(function (s) { return s.getBoundingClientRect().top + scrollY; }); hang(); update(false);
  }
  function update(jump) {
    var vh = innerHeight, c = scrollY + vh * .5, i = 0; while (i < box.length - 1 && c > box[i].b) i++;
    var gap = vh * .3, b = box[i], v = i;
    if (i < box.length - 1 && c > b.b - gap) v = i + ease(clamp((c - b.b + gap) / (gap * 2), 0, 1));
    else if (i > 0 && c < b.a + gap) v = i - 1 + ease(clamp((c - b.a + gap) / (gap * 2), 0, 1));
    if (scene) scene.go(v, jump === true);
    root.classList.toggle("moved", scrollY > 40);
    var k = -1; nb.forEach(function (y, j) { if (scrollY + vh * .45 >= y) k = j; });
    if (k !== seen) { seen = k; links.forEach(function (a, j) { a.classList.toggle("on", j === k); if (j === k) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }); }
    if (L) {
      var x = 0, p = scrollY + vh * .45;
      if (k < 0) x = xs[0] * clamp(p / nb[0], 0, 1); else { var n = k + 1 < nb.length ? nb[k + 1] : root.scrollHeight, xn = k + 1 < xs.length ? xs[k + 1] : wire.offsetWidth; x = xs[k] + (xn - xs[k]) * clamp((p - nb[k]) / (n - nb[k]), 0, 1); }
      var l = lenAt(x), q = path.getPointAtLength(l); live.style.strokeDashoffset = L - l; dot.setAttribute("cx", q.x); dot.setAttribute("cy", q.y);
    }
  }
  addEventListener("scroll", update, { passive: true });
  var tm; function later() { clearTimeout(tm); tm = setTimeout(measure, 60); }
  addEventListener("resize", later); document.addEventListener("gmg:lang", later); addEventListener("load", later);
  if (document.fonts) document.fonts.ready.then(later); if ("ResizeObserver" in window) new ResizeObserver(later).observe($("main"));
  measure();

  /* reveals */
  if (!calm.matches && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -7% 0px" });
    $$("[data-rv]").forEach(function (el) { io.observe(el); }); root.classList.add("js");
  }

  /* the scene; without WebGL, with reduced motion or if anything fails the photo stays */
  function webgl() { try { var c = document.createElement("canvas"); return !!(window.WebGL2RenderingContext && c.getContext("webgl2")); } catch (e) { return false; } }
  if (!calm.matches && webgl()) {
    import("./scene.js").then(function (m) {
      var cv = $("#gl"); scene = m.start(cv, innerWidth < 760); update(true); awake(); root.classList.add("gl");
      cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); root.classList.remove("gl"); scene.run(false); scene = null; });
      calm.addEventListener("change", function () { if (calm.matches && scene) { root.classList.remove("gl"); scene.run(false); scene = null; } });
    }).catch(function (e) { root.classList.remove("gl"); scene = null; console.warn("3D scene is off:", e && e.message); });
  }
})();
