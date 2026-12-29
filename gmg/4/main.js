(function () {
  var d = document, root = d.documentElement, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var all = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };

  /* phone menu */
  var burger = d.querySelector(".burger"), sheet = d.querySelector(".sheet");
  function menu(open) {
    sheet.hidden = !open; burger.setAttribute("aria-expanded", open); d.body.style.overflow = open ? "hidden" : "";
    d.querySelector("main").inert = d.querySelector("footer").inert = open;
    burger.dataset.i18nAria = open ? "close" : "menu"; burger.setAttribute("aria-label", gmgT(burger.dataset.i18nAria));
  }
  burger.addEventListener("click", function () { menu(sheet.hidden); });
  sheet.addEventListener("click", function (e) { if (e.target.closest('a[href^="#"]')) menu(false); });
  d.addEventListener("keydown", function (e) { if (e.key === "Escape" && !sheet.hidden) { menu(false); burger.focus(); } });
  matchMedia("(min-width: 1101px)").addEventListener("change", function (m) { if (m.matches) menu(false); });

  /* services: one row open at a time */
  var rows = all(".row");
  function set(row, open) { row.querySelector(".row-b").setAttribute("aria-expanded", open); row.querySelector(".panel").classList.toggle("shut", !open); }
  rows.forEach(function (r, i) {
    set(r, i === 0);
    r.querySelector(".row-b").addEventListener("click", function () {
      var was = this.getAttribute("aria-expanded") === "true", y = this.getBoundingClientRect().top;
      rows.forEach(function (o) { var p = o.querySelector(".panel"); p.style.transition = o !== r ? "none" : ""; set(o, o === r && !was); });
      /* the clicked row stays under the pointer when a row above it closes */
      var dy = this.getBoundingClientRect().top - y;
      if (Math.abs(dy) > 1) window.scrollBy({ top: dy, behavior: "instant" });
      hidePhoto();
    });
  });

  /* photo that follows the cursor over closed rows */
  var ph = d.querySelector(".cursor-ph"), im = ph.querySelector("img"), tx = 0, ty = 0, x = 0, y = 0, on = false, raf = 0;
  function hidePhoto() { on = false; ph.classList.remove("on"); }
  function move() { x += (tx - x) * .22; y += (ty - y) * .22; ph.style.transform = "translate(" + x + "px," + y + "px)"; raf = on ? requestAnimationFrame(move) : 0; }
  if (matchMedia("(hover: hover) and (min-width: 1101px)").matches && !calm) {
    rows.forEach(function (r) {
      var b = r.querySelector(".row-b");
      b.addEventListener("pointermove", function (e) {
        if (b.getAttribute("aria-expanded") === "true") return hidePhoto();
        /* stays right of the titles and below the row being read (above it near the bottom edge) */
        var rb = b.getBoundingClientRect();
        tx = Math.min(Math.max(e.clientX + 28, innerWidth * .64), innerWidth - 360);
        ty = rb.bottom + 270 < innerHeight ? rb.bottom + 8 + (e.clientY - rb.top) * .2 : rb.top - 263 - (rb.bottom - e.clientY) * .2;
        if (!on) { x = tx; y = ty; im.src = r.dataset.img; on = true; ph.classList.add("on"); if (!raf) raf = requestAnimationFrame(move); }
      });
      b.addEventListener("pointerleave", hidePhoto);
    });
    addEventListener("scroll", hidePhoto, { passive: true });
  }

  /* current section in the header */
  var links = all(".nav a"), spots = links.map(function (a) { return d.querySelector(a.getAttribute("href")); });
  var rings = all(".ring"), plate = d.querySelector(".plate-ph"), pimg = plate.querySelector("img"), step = -1, ticking = false;
  function onScroll() {
    ticking = false;
    var cur = -1; spots.forEach(function (s, i) { if (s.getBoundingClientRect().top < innerHeight * .4) cur = i; });
    links.forEach(function (a, i) { if (i === cur) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    if (calm) return;
    /* arcs turn in clicks of 11.25 degrees, like a selector switch */
    var n = Math.min(8, Math.round(scrollY / 90));
    if (n !== step) { step = n; turn(); }
    var b = plate.getBoundingClientRect(), k = Math.max(0, Math.min(1, (innerHeight - b.top) / (innerHeight + b.height)));
    pimg.style.transform = "translateY(" + (-16.6 * k) + "%)";
  }
  function turn() { rings.forEach(function (r) { r.style.transform = "rotate(" + (r.dataset.k * step * 11.25) + "deg)"; }); }
  addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", onScroll);

  if (!calm && "IntersectionObserver" in window) {
    all(".cols i").forEach(function (c, i) { c.style.setProperty("--i", i); });
    rings.forEach(function (r) { r.style.transition = "none"; r.style.transform = "rotate(" + (r.dataset.k * -8 * 11.25) + "deg)"; });
    root.classList.add("anim");
    /* clip-path would hide an element from the observer, so the parent block is watched */
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { all(".rv", e.target).forEach(function (n) { n.classList.add("in"); }); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -12% 0px" });
    all(".about,.fact,.sh,.steps li").forEach(function (n) { io.observe(n); });
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      root.classList.add("go"); rings.forEach(function (r) { r.style.transition = ""; }); onScroll();
    }); });
  } else onScroll();
  all(".steps li").forEach(function (l, i) { l.style.setProperty("--s", i + 1); });
})();
