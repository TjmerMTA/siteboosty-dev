/* GMG demo 3: the running single-line diagram, the drawing-to-photo section line, the title block. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement, main = $("#main");
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ---------- menu ---------- */
  var burger = $(".burger");
  function menu(open) {
    root.classList.toggle("open", open); burger.setAttribute("aria-expanded", String(open));
    burger.dataset.i18nAria = open ? "close" : "menu"; burger.setAttribute("aria-label", gmgT(burger.dataset.i18nAria));
  }
  burger.addEventListener("click", function () { menu(!root.classList.contains("open")); });
  $("#nav").addEventListener("click", function (e) { if (e.target.closest("a")) menu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && root.classList.contains("open")) { menu(false); burger.focus(); } });

  /* ---------- pylon elevation, built from its own geometry ---------- */
  (function tower() {
    var H = [[70, 14], [250, 26], [430, 38], [840, 104]], c = 210, d = "", thin = "";
    function half(y) { for (var i = 1; i < H.length; i++) if (y <= H[i][0]) { var a = H[i - 1], b = H[i]; return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]); } return 104; }
    var ys = [70, 106, 142, 178, 214, 250, 286, 322, 358, 394, 430, 486, 552, 632, 728, 840];
    d += "M" + (c - 14) + " 70L" + c + " 22L" + (c + 14) + " 70";
    H.forEach(function (p, i) { if (i) { var q = H[i - 1]; [-1, 1].forEach(function (s) { d += "M" + (c + s * q[1]) + " " + q[0] + "L" + (c + s * p[1]) + " " + p[0]; }); } });
    for (var i = 0; i < ys.length - 1; i++) {
      var a = half(ys[i]), b = half(ys[i + 1]);
      d += "M" + (c - a) + " " + ys[i] + "H" + (c + a) + "M" + (c - a) + " " + ys[i] + "L" + (c + b) + " " + ys[i + 1] + "M" + (c + a) + " " + ys[i] + "L" + (c - b) + " " + ys[i + 1];
    }
    [[142, 128], [250, 168], [358, 128]].forEach(function (r) {
      var y = r[0], w = r[1], h = half(y), h2 = half(y - 36);
      [-1, 1].forEach(function (s) {
        var tip = c + s * w; d += "M" + (c + s * h) + " " + y + "L" + tip + " " + y + "L" + (c + s * h2) + " " + (y - 36);
        for (var k = 1; k < 5; k++) { var x = c + s * (h + (w - h) * k / 5), yt = y - 36 * (1 - k / 5); d += "M" + x + " " + y + "V" + yt + "L" + (c + s * (h + (w - h) * (k + 1) / 5)) + " " + y; }
        for (var j = 0; j < 6; j++) d += "M" + (tip - 6) + " " + (y + 7 + j * 6) + "h12"; d += "M" + tip + " " + y + "v44";
        thin += "M" + tip + " " + (y + 44) + "Q" + (tip + s * 150) + " " + (y + 96) + " " + (tip + s * 420) + " " + (y + 70);
      });
    });
    d += "M60 840H360M84 840v14M336 840v14";
    /* extension and dimension lines, without numbers: none are given */
    thin += "M216 22H8M106 840H8M18 22V840M18 22l-5 16h10zM18 840l-5 -16h10zM106 846V884M314 846V884M106 874H314M106 874l16 -5v10zM314 874l-16 -5v10zM210 0V860";
    var el = $("#tower"); el.innerHTML = '<path class="thin" pathLength="1" d="' + thin + '"/><path pathLength="1" d="' + d + '"/>';
  })();

  /* ---------- drawing becomes the built thing ---------- */
  var hero = $("#heroCut"), range = $(".cut-range"), hCur = calm ? 47 : 100, hTo = 47, hRun = false;
  function heroStep() { hCur += (hTo - hCur) * (calm ? 1 : .075); hero.style.setProperty("--cut", hCur.toFixed(2) + "%"); if (Math.abs(hTo - hCur) > .05) requestAnimationFrame(heroStep); else hRun = false; }
  function heroGo(v) { hTo = clamp(v, 0, 100); range.value = hTo; if (!hRun) { hRun = true; requestAnimationFrame(heroStep); } }
  hero.style.setProperty("--cut", hCur + "%"); setTimeout(function () { heroGo(47); }, calm ? 0 : 350);
  range.addEventListener("input", function () { heroGo(+range.value); });
  if (matchMedia("(hover: hover)").matches) {
    hero.addEventListener("pointermove", function (e) { var r = hero.getBoundingClientRect(); heroGo((e.clientX - r.left) / r.width * 100); });
    hero.addEventListener("pointerleave", function () { heroGo(47); });
  }
  var cuts = $$("[data-cut] .cut-in");
  function cutsDraw(vh) {
    cuts.forEach(function (c) {
      var r = c.parentNode.parentNode.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
      var p = calm ? .5 : clamp((vh * .62 - r.top) / (vh * .62), 0, 1);
      c.style.setProperty("--cut", (100 - p * 108).toFixed(2) + "%");
    });
  }

  /* ---------- single-line diagram ---------- */
  var svg = $(".route"), base = $(".route-base"), live = $(".route-live"), head = $(".route-head"), grad = $("#rg");
  var nodes = $$("[data-node]"), pts = [], total = 0, cur = 0, goal = 0, running = false;
  function build() {
    var m = main.getBoundingClientRect(), P = nodes.map(function (n) { var r = n.getBoundingClientRect(); return { x: r.left - m.left + r.width / 2, y: r.top - m.top + r.height / 2, h: r.height / 2, el: n }; });
    var raw = [[P[0].x, P[0].y]]; P[0].i = 0;
    for (var i = 1; i < P.length; i++) {
      var a = P[i - 1], b = P[i];
      if (a.el.classList.contains("node-out") && Math.abs(P[i - 2].y - a.y) < 6) { /* leave the last step sideways, past its text */
        var rx = m.width - parseFloat(getComputedStyle($("#process")).paddingRight) / 2; raw.push([rx - 16, a.y], [rx, a.y + 16]); a = { x: rx, y: a.y, h: a.h };
      }
      if (Math.abs(a.y - b.y) > 6 && Math.abs(a.x - b.x) > 2) {
        var lane = Math.max(b.y - b.h - 48, a.y + a.h + 8), s = b.x > a.x ? 1 : -1, k = Math.min(16, Math.abs(a.x - b.x) / 2);
        raw.push([a.x, lane - k], [a.x + s * k, lane], [b.x - s * k, lane], [b.x, lane + k]);
      }
      raw.push([b.x, b.y]); b.i = raw.length - 1;
    }
    total = 0; pts = raw.map(function (p, i) { if (i) total += Math.hypot(p[0] - raw[i - 1][0], p[1] - raw[i - 1][1]); return { x: p[0], y: p[1], l: total }; });
    P.forEach(function (p) { p.el._l = pts[p.i].l; });
    var d = "M" + raw.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("L");
    base.setAttribute("d", d); live.setAttribute("d", d); live.style.strokeDasharray = total + " " + total;
    var H = main.offsetHeight, a1 = $("#process").offsetTop / H, a2 = $("#contacts").offsetTop / H;
    grad.setAttribute("y2", H);
    grad.innerHTML = [[0, "#fff"], [a1, "#fff"], [a1, "#0a2f86"], [a2, "#0a2f86"], [a2, "#fff"], [1, "#fff"]].map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"/>'; }).join("");
    aim(); draw();
  }
  function at(y) { /* length of the line reached when the drawing head is at height y */
    if (y <= pts[0].y) return 0;
    for (var i = pts.length - 1; i >= 0; i--) if (pts[i].y <= y) { var n = pts[i + 1]; return n ? pts[i].l + (n.l - pts[i].l) * clamp((y - pts[i].y) / Math.max(1, n.y - pts[i].y), 0, 1) : total; }
    return 0;
  }
  function aim() {
    var y = -main.getBoundingClientRect().top + innerHeight * .66;
    goal = calm ? total : at(y);
    if (calm) cur = goal;
    if (innerHeight + scrollY >= root.scrollHeight - 4) goal = total;
  }
  function draw() {
    live.style.strokeDashoffset = total - cur;
    var i = 1; while (i < pts.length - 1 && pts[i].l < cur) i++;
    var a = pts[i - 1], b = pts[i], k = clamp((cur - a.l) / Math.max(1, b.l - a.l), 0, 1);
    head.setAttribute("cx", a.x + (b.x - a.x) * k); head.setAttribute("cy", a.y + (b.y - a.y) * k);
    nodes.forEach(function (n) { n.classList.toggle("live", cur >= n._l - 24); });
  }
  function tick() { cur += (goal - cur) * .11; if (Math.abs(goal - cur) < .5) { cur = goal; running = false; } draw(); if (running) requestAnimationFrame(tick); }

  /* ---------- title block, active nav ---------- */
  var secs = $$("[data-sheet]"), links = $$("#nav > a"), bSec = $("#bSec"), bNo = $("#bNo"), now = 0;
  function sheet(i) {
    if (i === now) return; now = i;
    bSec.dataset.i18n = secs[i].dataset.sheet; bSec.textContent = gmgT(bSec.dataset.i18n); bNo.textContent = "0" + (i + 1);
    bSec.classList.remove("flip"); void bSec.offsetWidth; bSec.classList.add("flip");
    links.forEach(function (a) { var on = a.getAttribute("href") === "#" + secs[i].id; a.classList.toggle("on", on); if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
  }
  function onScroll() {
    var vh = innerHeight, k = 0; secs.forEach(function (s, i) { if (s.getBoundingClientRect().top < vh * .5) k = i; });
    sheet(k); cutsDraw(vh); aim(); root.style.setProperty("--sc", clamp(scrollY / Math.max(1, root.scrollHeight - vh), 0, 1).toFixed(4));
    if (!running && Math.abs(goal - cur) > .5) { running = true; requestAnimationFrame(tick); }
  }
  addEventListener("scroll", onScroll, { passive: true });

  /* ---------- quiet reveals ---------- */
  if (!calm && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    $$(".about h2, .about-p, .princ, .facts div, .svc-head h2, .svc-head .lead, .bus a, .svc-t > *, .steps h3, .steps p, .logos li, .con-l > *, .form").forEach(function (el) { el.classList.add("rv"); io.observe(el); });
    root.classList.add("js");
    var tw = $$("#tower path"); tw.forEach(function (p) { p.style.strokeDasharray = 1; p.style.strokeDashoffset = 1; });
    new IntersectionObserver(function (es, o) { if (!es[0].isIntersecting) return; o.disconnect(); tw.forEach(function (p, i) { p.style.transition = "stroke-dashoffset 3.2s " + (i ? 0 : .8) + "s cubic-bezier(.4,0,.2,1)"; p.style.strokeDashoffset = 0; }); }, { threshold: .15 }).observe($("#tower"));
  }

  var rt; function later() { clearTimeout(rt); rt = setTimeout(function () { build(); onScroll(); }, 80); }
  document.addEventListener("gmg:lang", later);
  if ("ResizeObserver" in window) new ResizeObserver(later).observe(main); else addEventListener("resize", later);
  build(); onScroll(); if (document.fonts) document.fonts.ready.then(later);
})();
