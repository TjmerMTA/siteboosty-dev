(function () {
  var d = document, R = d.documentElement, $ = function (s, c) { return (c || d).querySelector(s); }, $$ = function (s, c) { return [].slice.call((c || d).querySelectorAll(s)); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* reveal: content is hidden only while this script is alive */
  if ("IntersectionObserver" in window && !calm) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    $$(".rv").forEach(function (e) { io.observe(e); });
  } else $$(".rv").forEach(function (e) { e.classList.add("in"); });
  R.classList.add("js");

  /* mega menu */
  var mb = $(".nav__mega"), mega = $("#mega"), head = $(".head"), timer;
  function setMega(on) { clearTimeout(timer); R.classList.toggle("mega-on", on); mb.setAttribute("aria-expanded", String(on)); }
  mb.addEventListener("click", function () { setMega(mb.getAttribute("aria-expanded") !== "true"); });
  d.addEventListener("click", function (e) { if (!mega.contains(e.target) && !mb.contains(e.target)) setMega(false); });
  mega.addEventListener("focusout", function (e) { if (e.relatedTarget && !mega.contains(e.relatedTarget) && !head.contains(e.relatedTarget)) setMega(false); });
  $$("[data-open]").forEach(function (a) {
    function pic() { $$(".mega__pic img").forEach(function (i) { i.classList.toggle("on", i.dataset.m === a.dataset.open); }); }
    a.addEventListener("pointerenter", pic); a.addEventListener("focus", pic);
    a.addEventListener("click", function (e) { e.preventDefault(); setMega(false); R.classList.add("snap"); pick(+a.dataset.open); var row = $("#s" + a.dataset.open); row.getBoundingClientRect(); row.scrollIntoView({ behavior: calm ? "auto" : "smooth" }); $("button", row).focus({ preventScroll: true }); requestAnimationFrame(function () { R.classList.remove("snap"); }); });
  });
  $(".mega .link").addEventListener("click", function () { setMega(false); });

  /* phone menu */
  var bg = $(".burger");
  function setMenu(on) { R.classList.toggle("menu-on", on); bg.setAttribute("aria-expanded", String(on)); bg.dataset.i18nAria = on ? "close" : "menu"; bg.setAttribute("aria-label", gmgT(on ? "close" : "menu")); $("main").inert = on; $(".foot").inert = on; }
  bg.addEventListener("click", function () { setMenu(!R.classList.contains("menu-on")); });
  $$(".drawer a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  d.addEventListener("keydown", function (e) { if (e.key !== "Escape") return; if (R.classList.contains("mega-on")) { setMega(false); mb.focus(); } if (R.classList.contains("menu-on")) { setMenu(false); bg.focus(); } });
  matchMedia("(min-width:1181px)").addEventListener("change", function () { setMenu(false); setMega(false); });

  /* services: one open row, the big photo follows; hover previews the photo */
  var rows = $$(".s"), shots = $$(".shot"), no = $(".stage__no"), cur = 1, shown = 1;
  function show(n) {
    if (n === shown) return; shown = n;
    shots.forEach(function (s) { var was = s.classList.contains("on"); s.classList.toggle("was", was); s.classList.toggle("on", +s.dataset.n === n); });
    no.textContent = "0" + n;
  }
  function pick(n) { cur = n; rows.forEach(function (r) { var on = +r.dataset.n === n; r.classList.toggle("open", on); $("button", r).setAttribute("aria-expanded", String(on)); }); show(n || shown); }
  rows.forEach(function (r) {
    var n = +r.dataset.n, b = $("button", r), t;
    b.addEventListener("click", function () { var y = b.getBoundingClientRect().top, end = performance.now() + 750; pick(cur === n ? 0 : n); (function hold() { var dy = b.getBoundingClientRect().top - y; if (Math.abs(dy) > .5) scrollBy({ top: dy, behavior: "instant" }); if (performance.now() < end) requestAnimationFrame(hold); })(); });
    b.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") t = setTimeout(function () { show(n); }, 140); });
    b.addEventListener("pointerleave", function () { clearTimeout(t); if (cur) show(cur); });
  });

  /* scroll-linked light */
  var steps = $$(".line li"), line = $(".line"), par = $("[data-par]"), facts = $(".facts"), con = $(".con"), tick = 0;
  function clamp(x) { return Math.max(0, Math.min(1, x)); }
  function frame() {
    tick = 0; var vh = innerHeight; head.classList.toggle("solid", scrollY > 40);
    if (calm) return;
    var small = innerWidth <= 760, b = line.getBoundingClientRect();
    if (b.top < vh * 1.2 && b.bottom > -vh) {
      var p = small ? clamp((vh * .72 - b.top) / b.height) : clamp((vh * .82 - b.top) / (vh * .62));
      steps.forEach(function (s, i) { var q = clamp(p * 5.2 - i); s.style.setProperty("--p", q); s.classList.toggle("lit", p * 5.2 > i + .02); });
    }
    b = facts.getBoundingClientRect(); if (!small && b.top < vh && b.bottom > 0) par.style.transform = "translateY(" + ((b.top + b.height / 2 - vh / 2) / vh * -9).toFixed(2) + "%)";
    b = con.getBoundingClientRect(); con.style.setProperty("--sun", clamp(1 - (b.bottom - vh) / (vh * .55)));
  }
  function ask() { if (!tick) tick = requestAnimationFrame(frame); }
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask);
  if (calm) steps.forEach(function (s) { s.classList.add("lit"); });
  frame();
})();
