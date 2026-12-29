(function () {
  var d = document, root = d.documentElement, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var all = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var HOLD = .34; /* share of each step when the spread lies still */

  /* ---------- books: leaves turn with scroll ---------- */
  var books = all(".book").map(function (el) {
    return { el: el, spread: el.querySelector(".spread"), leaves: all(".leaf", el), live: false };
  });
  function fit() {
    var y = scrollY, wide = innerWidth >= 1100 && innerHeight >= 620 && !calm;
    books.forEach(function (b) {
      b.el.style.setProperty("--n", b.leaves.length);
      b.leaves.forEach(function (l) { l.style.transform = ""; });
      b.live = wide; b.el.classList.toggle("live", wide);
      /* a text that does not fit its page (long language, low window) sends the book back to plain spreads */
      if (wide && all(".text,.title,.contents", b.el).some(function (p) { return p.scrollHeight > p.clientHeight + 1; })) {
        b.live = false; b.el.classList.remove("live");
      }
    });
    draw();
  }
  function step(b) { return (b.el.offsetHeight - b.spread.offsetHeight) / b.leaves.length; }
  function topOf(b) { return b.el.getBoundingClientRect().top + scrollY - 64; }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function turn(b) {
    var p = (scrollY - topOf(b)) / step(b);
    b.leaves.forEach(function (l, i) {
      var t = Math.max(0, Math.min(1, (p - i - HOLD) / (1 - HOLD))), a = ease(t) * 180;
      l.style.transform = "perspective(2600px) rotateY(" + -a + "deg)";
      l.style.setProperty("--z", a < 90 ? 40 - i : 40 + i);
      l.style.setProperty("--sh", (Math.sin(a * Math.PI / 180) * .34).toFixed(3));
      l.classList.toggle("over", a >= 90);
    });
  }
  /* which spread shows this page: a leaf's front is spread i, its back is spread i + 1 */
  function goto(node, smooth) {
    var b = books.filter(function (k) { return k.live && k.el.contains(node); })[0];
    if (!b) return false;
    var pg = node.closest(".pg"), leaf = pg.closest(".leaf"), i;
    if (leaf) i = b.leaves.indexOf(leaf) + (pg === leaf.lastElementChild ? 1 : 0);
    else i = pg === b.spread.firstElementChild ? 0 : b.leaves.length;
    window.scrollTo({ top: topOf(b) + step(b) * (i + (i < b.leaves.length ? HOLD * .4 : 0)), behavior: smooth ? "smooth" : "instant" });
    return true;
  }
  d.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#s"]'); if (!a) return;
    var t = d.querySelector(a.getAttribute("href"));
    if (t && t.classList.contains("text")) { menu(false); if (goto(t, false)) e.preventDefault(); }
  });
  d.addEventListener("focusin", function (e) {
    var pg = e.target.closest && e.target.closest(".live .pg");
    if (pg && e.target.matches(":focus-visible")) goto(e.target, false);
  });

  /* ---------- phone contents ---------- */
  var burger = d.querySelector(".burger"), sheet = d.querySelector(".sheet");
  function menu(open) {
    if (sheet.hidden === !open) return;
    sheet.hidden = !open; burger.setAttribute("aria-expanded", open); d.body.style.overflow = open ? "hidden" : "";
    d.querySelector("main").inert = d.querySelector("footer").inert = open;
    burger.dataset.i18n = open ? "close" : "menu"; burger.textContent = gmgT(burger.dataset.i18n);
  }
  burger.addEventListener("click", function () { menu(sheet.hidden); });
  sheet.addEventListener("click", function (e) { if (e.target.closest('a[href^="#"]')) menu(false); });
  d.addEventListener("keydown", function (e) { if (e.key === "Escape" && !sheet.hidden) { menu(false); burger.focus(); } });

  /* ---------- scroll ---------- */
  var tabs = all(".thumbs a"), spots = tabs.map(function (a) { return d.querySelector(a.getAttribute("href")); });
  var plates = all(".wide .im"), steps = d.querySelector(".steps"), queued = false;
  function draw() {
    queued = false;
    var cur = -1; spots.forEach(function (s, i) { if (s.getBoundingClientRect().top < innerHeight * .45) cur = i; });
    tabs.forEach(function (a, i) { if (i === cur) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    books.forEach(function (b) { if (b.live) turn(b); });
    if (calm) return;
    plates.forEach(function (p) {
      var r = p.getBoundingClientRect(), k = Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight + r.height)));
      p.firstElementChild.style.transform = "translateY(" + (-13.7 * k) + "%)";
    });
    var s = steps.getBoundingClientRect();
    steps.style.setProperty("--p", Math.max(0, Math.min(1, (innerHeight * .75 - s.top) / s.height)));
  }
  addEventListener("scroll", function () { if (!queued) { queued = true; requestAnimationFrame(draw); } }, { passive: true });
  addEventListener("resize", function () { if (innerWidth >= 1100) menu(false); fit(); });
  d.addEventListener("gmg:lang", fit);

  fit();
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(fit);

  if (!calm && "IntersectionObserver" in window) {
    root.classList.add("anim");
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    all(".rv,.garc,.folio .pg").forEach(function (n) { if (!n.closest(".board")) io.observe(n); });
    var cover = books[0];
    if (cover.live && scrollY < 10 && !location.hash) {
      cover.el.classList.add("opening");
      cover.el.querySelector(".frontis").addEventListener("animationend", function () { cover.el.classList.remove("opening"); });
    }
  }
})();
