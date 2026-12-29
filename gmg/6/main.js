(function () {
  var d = document, R = d.documentElement, $ = function (s) { return d.querySelector(s); }, $$ = function (s) { return [].slice.call(d.querySelectorAll(s)); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches, slabs = $$(".slab"), small = matchMedia("(max-width:800px)");
  var geo = [], vh = 0, top = 72, busy = 0;

  /* reveal */
  if ("IntersectionObserver" in window && !calm) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -6% 0px", threshold: .05 });
    $$(".up").concat($$(".proc")).forEach(function (e) { io.observe(e); });
  } else $$(".up,.proc").forEach(function (e) { e.classList.add("in"); });
  R.classList.add("js");

  /* the headline is cast in two blocks: the last word gets its own */
  function cast() { var w = gmgT("hero_1").split(" "), last = w.pop(); $('[data-h="0"]').textContent = w.join(" "); $('[data-h="1"]').textContent = last; }
  d.addEventListener("gmg:lang", function () { cast(); layout(); }); cast();

  /* every slab sticks only once its last line has been seen: tall slabs get a negative top */
  function layout() {
    var css = getComputedStyle(R), edge = parseFloat(css.getPropertyValue("--edge")) || 0, base = parseFloat(css.getPropertyValue("--base")) || 0;
    top = parseFloat(css.getPropertyValue("--top")); vh = innerHeight - base;
    geo = slabs.map(function (s) {
      var t = top + (s.dataset.i ? s.dataset.i * edge : 0), h = s.offsetHeight, a = s.previousElementSibling;
      t = Math.min(t, vh - h); s.style.top = t + "px";
      return { el: s, y: a.getBoundingClientRect().top + scrollY, h: h, t: t, id: a.id };
    });
    frame();
  }
  var links = $$(".lintel nav a"), hang = $(".hang");
  function frame() {
    busy = 0; var y = scrollY, now = "";
    geo.forEach(function (g, i) {
      var n = geo[i + 1]; if (g.y - y < vh * .5 && links.some(function (l) { return l.hash === "#" + g.id; })) now = g.id;
      if (!n || calm) return;
      var c = Math.max(0, Math.min(1, (vh - (n.y - y)) / (vh - top)));
      if (c !== g.c) { g.c = c; g.el.style.setProperty("--cov", c.toFixed(3)); }
    });
    links.forEach(function (l) { l.classList.toggle("on", l.hash === "#" + now); });
    if (!calm && y < vh) hang.style.setProperty("--hs", Math.min(y * .3, small.matches ? 20 : 44));
  }
  function ask() { if (!busy) busy = requestAnimationFrame(frame); }
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", layout); addEventListener("load", layout);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(layout);
  if ("ResizeObserver" in window) { var ro = new ResizeObserver(layout); slabs.forEach(function (s) { ro.observe(s); }); }

  /* keyboard: a focused control under a later slab brings its own slab back */
  d.addEventListener("focusin", function (e) {
    var t = e.target, s = t.closest(".slab"); if (!s || !t.matches(":focus-visible")) return;
    requestAnimationFrame(function () {
      var i = slabs.indexOf(s), g = geo[i], n = geo[i + 1], r = t.getBoundingClientRect(), off = r.top - s.getBoundingClientRect().top;
      if (n && n.y - scrollY < r.bottom || r.top < top || r.bottom > vh) scrollTo({ top: Math.max(0, Math.min(g.y + off - vh / 2, g.y - g.t)), behavior: "instant" });
    });
  });

  /* phone menu */
  var mb = $(".base__menu"), label = mb.querySelector("span");
  function menu(on) { R.classList.toggle("menu-on", on); mb.setAttribute("aria-expanded", String(on)); label.dataset.i18n = on ? "close" : "menu"; label.textContent = gmgT(label.dataset.i18n); $("main").inert = on; }
  mb.addEventListener("click", function () { menu(!R.classList.contains("menu-on")); });
  $$(".menu a, .base a").forEach(function (a) { a.addEventListener("click", function () { menu(false); }); });
  d.addEventListener("keydown", function (e) { if (e.key === "Escape" && R.classList.contains("menu-on")) { menu(false); mb.focus(); } });
  small.addEventListener("change", function () { menu(false); });
  layout();
})();
