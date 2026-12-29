/* 5 CONTROL ROOM */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- shell ---------- */
  var burger = $(".burger"), sheet = $("#sheet");
  function menu(open) {
    burger.setAttribute("aria-expanded", String(open));
    burger.dataset.i18nAria = open ? "close" : "menu";
    burger.setAttribute("aria-label", gmgT(open ? "close" : "menu"));
    sheet.classList.toggle("open", open);
    document.body.style.overflow = open ? "hidden" : "";
  }
  burger.addEventListener("click", function () { menu(burger.getAttribute("aria-expanded") !== "true"); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && sheet.classList.contains("open")) { menu(false); burger.focus(); } });
  document.addEventListener("click", function (e) { if (e.target.closest(".sheet a, .tabs a, .top-logo")) menu(false); });
  matchMedia("(min-width: 861px)").addEventListener("change", function () { menu(false); });

  var secs = $$("[data-sec]"), here = $("#here"), lamp = $(".lamp"), cur = "";
  function where() {
    var y = innerHeight * 0.4, s = secs[0];
    secs.forEach(function (x) { if (x.getBoundingClientRect().top <= y) s = x; });
    if (s.id === cur) return;
    cur = s.id;
    here.dataset.i18n = s.dataset.sec; here.textContent = gmgT(s.dataset.sec);
    $$("[data-nav]").forEach(function (a) { a.dataset.nav === cur ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); });
    var i = secs.indexOf(s) - 1;
    lamp.classList.toggle("on", i >= 0);
    if (i >= 0) lamp.style.setProperty("--at", i);
  }

  /* ---------- reveals ---------- */
  var seen = $$(".rv, .fact, .bigwall, .tableau");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.18 });
    seen.forEach(function (e) { io.observe(e); });
  } else seen.forEach(function (e) { e.classList.add("in"); });

  /* ---------- scroll: process signal, wall parallax ---------- */
  var steps = $$("#steps li"), wall = $(".bigwall"), tick = false;
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function onScroll() {
    tick = false; where();
    var box = $("#steps").getBoundingClientRect(), phone = innerWidth <= 860;
    var p = calm ? 1 : phone ? clamp((innerHeight * 0.62 - box.top) / box.height)
                             : clamp((innerHeight * 0.92 - box.top) / (innerHeight * 0.62));
    steps.forEach(function (li, i) {
      var q = p * 5 - i;
      li.style.setProperty("--y", clamp(q * 5));
      li.style.setProperty("--x", clamp(phone ? q : (q - (i ? 0.2 : 0)) / (i ? 0.8 : 1)));
      li.classList.toggle("lit", phone ? q > 0.02 || p === 1 : q > 0.9);
    });
    if (!calm) { var w = wall.getBoundingClientRect(); wall.style.setProperty("--py", clamp((innerHeight - w.top) / (innerHeight + w.height)).toFixed(3)); }
  }
  function ask() { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); onScroll();

  /* ---------- switchgear ---------- */
  var cells = $$(".cell"), knob = $("#knob"), range = $("input", knob), dot = $(".bus b"), now = 1;
  function pick(n, toggle) {
    var phone = innerWidth <= 860, was = cells[n - 1].classList.contains("on");
    var off = phone && toggle && was;
    if (was && !off) return;
    var btn = $("button", cells[n - 1]), before = btn.getBoundingClientRect().top;
    cells.forEach(function (c, i) {
      var on = i === n - 1 && !off;
      c.classList.toggle("on", on);
      $("button", c).setAttribute("aria-expanded", String(on));
      $(".wall", c).classList.toggle("go", on);
    });
    if (phone) scrollBy({ top: btn.getBoundingClientRect().top - before, behavior: "instant" });
    range.value = n; dial(n);
    if (!phone && !calm && dot.animate) {
      var bus = dot.parentNode.getBoundingClientRect(), at = function (k) { var r = $("button", cells[k - 1]).getBoundingClientRect(); return r.right - 60 - bus.left; };
      dot.animate([{ transform: "translateX(" + at(now) + "px)", opacity: 1 }, { transform: "translateX(" + at(n) + "px)", opacity: 1, offset: 0.8 }, { transform: "translateX(" + at(n) + "px)", opacity: 0 }], { duration: 480, easing: "ease-in-out" });
    }
    now = n;
  }
  function dial(n) {
    knob.style.setProperty("--a", (-100 + (n - 1) * 40) + "deg");
    $$("text", knob).forEach(function (t) { t.classList.toggle("on", +t.dataset.k === n); });
    $(".big-n").textContent = "0" + n;
    range.setAttribute("aria-valuetext", gmgT("s" + n + "_t"));
  }
  cells.forEach(function (c, i) { $("button", c).addEventListener("click", function () { pick(i + 1, true); }); });
  range.addEventListener("input", function () { pick(+range.value); });
  document.addEventListener("gmg:lang", function () { dial(now); });
  dial(1);
  $$("[data-go]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var n = +a.dataset.go; pick(n);
      if (innerWidth <= 860) { e.preventDefault(); cells[n - 1].scrollIntoView({ behavior: calm ? "auto" : "smooth" }); }
      else { e.preventDefault(); $("#gear").scrollIntoView({ behavior: calm ? "auto" : "smooth" }); }
    });
  });

  window.gmgReady = true;

  /* ---------- hero: the mimic board ----------
     A small working network: sources, two busbars, transformers, six feeders. Breakers can be
     clicked; the current then finds another way, or a branch goes dark. */
  var cv = $("#net"), g = cv.getContext("2d");
  if (!g) return;
  var CY = "#58d5e6", AM = "#ffb02e", W, H, U, cols, rows, dpr, base, nodes, edges, heat, pulses = [], mouse = null, raf = 0, last = 0, auto = 5, visible = true;
  var board = $("#board"), endY = 0, links = $$("[data-go]");

  function build() {
    var r = cv.getBoundingClientRect();
    if (!r.width) return;
    W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr;
    var k = W < 700 ? 3 : 5; if (W > 1700) k = 7;
    U = W / (6 * k); cols = 6 * k;
    var end = links[0].getBoundingClientRect().top - r.top + 22;          // centre of the terminals
    var off = ((end / U) % 1 + 1) % 1 - 0.5;                              // shift rows so terminals sit in tile centres
    endY = end; rows = Math.ceil(H / U) + 2;
    var T = Math.floor(end / U - off), Y = function (row) { return end - (T - row) * U; };
    var X = function (c) { return (c + 0.5) * U; }, mid = (k - 1) / 2;
    var small = k === 3, bB = T - (small ? 4 : 3), bA = bB - (small ? 4 : 3), top0 = Math.max(0, bA - (small ? 5 : 4));
    var f = function (i) { return i * k + mid; };                          // feeder column
    nodes = {}; edges = [];
    function N(id, c, row, type) { nodes[id] = { id: id, x: X(c), y: Y(row), type: type || "", on: false, live: false, glow: 0 }; }
    function E(a, b, col, o) {
      var A = nodes[a], B = nodes[b], dx = B.x - A.x, dy = B.y - A.y, pts = [[A.x, A.y]];
      if (dx && dy) { var s = Math.sign(dx) * Math.min(Math.abs(dy), Math.abs(dx)); o && o.late ? pts.push([A.x + s, B.y]) : pts.push([B.x - s, A.y]); }
      pts.push([B.x, B.y]);
      var len = 0, seg = []; for (var i = 1; i < pts.length; i++) { var l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); len += l; }
      edges.push(Object.assign({ a: A, b: B, pts: pts, seg: seg, len: len, col: col, pa: 0, pb: 0, brk: 0, open: false, rot: 0, w: small ? 3 : 4 }, o));
    }
    var C = cols - 1, r1 = top0, r2 = Math.min(top0 + 1, bA - 1), r3 = Math.max(bA - 2, r1);
    N("L", -2, r2, "src"); N("R", C + 2, r3, "src");
    N("a", Math.round(C * .1), r2, "bus"); N("b", Math.round(C * .3), r1, "bus"); N("c", Math.round(C * .42), r3, "bus");
    N("d", Math.round(C * .6), r1, "bus"); N("e", Math.round(C * .74), r3, "bus"); N("h", Math.round(C * .93), r2, "bus");
    E("L", "a", CY); E("a", "b", CY, { late: 1, brk: .55 }); E("a", "c", CY); E("b", "c", CY); E("b", "d", CY, { brk: .5 });
    E("c", "e", CY, { brk: .5 }); E("d", "e", CY); E("d", "h", CY); E("e", "h", CY, { late: 1 }); E("R", "h", CY);
    // upper busbar
    var tx = [f(0) + (small ? 1 : 2), f(2) + (small ? 1 : 3), f(5) - (small ? 1 : 2)], dn = ["a", "c", "h"];
    N("A0", nodes.a.x / U - .5, bA, "tap"); N("A1", nodes.c.x / U - .5, bA, "tap"); N("A2", nodes.h.x / U - .5, bA, "tap");
    dn.forEach(function (n, i) { E(n, "A" + i, CY, { brk: small ? .5 : .5 }); });
    tx.forEach(function (c, i) { N("t" + i, c, bA, "tap"); N("u" + i, c, bB, "tap"); });
    chain(["A0", "A1", "A2", "t0", "t1", "t2"], CY, { bar: 1, w: small ? 6 : 9 });
    tx.forEach(function (c, i) { E("t" + i, "u" + i, AM, { trafo: 1 }); });
    for (var i = 0; i < 6; i++) { N("f" + i, f(i), bB, "tap"); N("x" + i, f(i), T, "end"); }
    chain(["f0", "f1", "f2", "f3", "f4", "f5", "u0", "u1", "u2"], AM, { bar: 1, w: small ? 6 : 9 });
    for (i = 0; i < 6; i++) E("f" + i, "x" + i, AM, { brk: small ? .45 : .5, feeder: i });
    function chain(ids, col, o) {
      ids = ids.sort(function (p, q) { return nodes[p].x - nodes[q].x; });
      for (var j = 1; j < ids.length; j++) {
        if (nodes[ids[j]].x === nodes[ids[j - 1]].x) { edges.forEach(function (e) { if (e.a === nodes[ids[j]]) e.a = nodes[ids[j - 1]]; if (e.b === nodes[ids[j]]) e.b = nodes[ids[j - 1]]; }); nodes[ids[j]] = nodes[ids[j - 1]]; continue; }
        E(ids[j - 1], ids[j], col, Object.assign({}, o));
      }
    }
    edges.sort(function (p, q) { return (p.bar || 0) - (q.bar || 0); });     // busbars lie on top of the joints
    heat = new Float32Array(cols * rows); heat.y0 = Y(0) - U / 2 - U * Math.ceil(Y(0) / U);
    // tiles
    base = document.createElement("canvas"); base.width = cv.width; base.height = cv.height;
    var b = base.getContext("2d"); b.scale(dpr, dpr); b.fillStyle = "#111416"; b.fillRect(0, 0, W, H);
    for (var ry = 0; ry < rows; ry++) for (var cx = 0; cx < cols; cx++) {
      var n = Math.abs(Math.sin(cx * 91.7 + ry * 47.3) * 43758.5) % 1, v = 33 + n * 5 - ry * .25, y = heat.y0 + ry * U;
      b.fillStyle = "rgb(" + (v | 0) + "," + (v + 5 | 0) + "," + (v + 8 | 0) + ")"; b.fillRect(cx * U + .75, y + .75, U - 1.5, U - 1.5);
      b.fillStyle = "rgba(255,255,255,.045)"; b.fillRect(cx * U + .75, y + .75, U - 1.5, 1);
    }
    pulses = []; nodes.L.on = nodes.R.on = true; reach();
    if (calm) { edges.forEach(function (e) { e.pa = 1; e.a.on = e.b.on = true; }); }
  }
  function uniq() { var o = []; for (var k in nodes) if (o.indexOf(nodes[k]) < 0) o.push(nodes[k]); return o; }
  function reach() {
    var all = uniq(), q = [nodes.L, nodes.R]; all.forEach(function (n) { n.live = false; }); q.forEach(function (n) { n.live = true; });
    while (q.length) { var n = q.pop(); edges.forEach(function (e) { if (e.open) return; var m = e.a === n ? e.b : e.b === n ? e.a : null; if (m && !m.live) { m.live = true; q.push(m); } }); }
    all.forEach(function (n) { if (!n.live) n.on = false; });
    edges.forEach(function (e) {
      if (!e.a.live) e.pa = 0; if (!e.b.live) e.pb = 0;
      if (e.open) { e.pa = Math.min(e.pa, e.brk); e.pb = Math.min(e.pb, 1 - e.brk); }
    });
    pulses = pulses.filter(function (p) { return !p.e.open && p.e.a.live && p.e.b.live; });
  }
  function toggle(e) { e.open = !e.open; e.t = 0; reach(); if (calm) { edges.forEach(function (x) { x.pa = x.a.live ? (x.open ? x.brk : 1) : 0; x.pb = x.b.live ? (x.open ? 1 - x.brk : 1) : 0; x.rot = x.open ? 1 : 0; }); uniq().forEach(function (n) { n.on = n.live; }); draw(0); } }

  function at(e, p) { var d = p * e.len; for (var i = 0; i < e.seg.length; i++) { if (d <= e.seg[i] || i === e.seg.length - 1) { var t = e.seg[i] ? d / e.seg[i] : 0, A = e.pts[i], B = e.pts[i + 1]; return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, Math.atan2(B[1] - A[1], B[0] - A[0])]; } d -= e.seg[i]; } }
  function path(e, p, q) {
    g.beginPath(); var s = at(e, p); g.moveTo(s[0], s[1]); var d = 0;
    for (var i = 0; i < e.seg.length - 1; i++) { d += e.seg[i]; if (d / e.len > p && d / e.len < q) g.lineTo(e.pts[i + 1][0], e.pts[i + 1][1]); }
    s = at(e, q); g.lineTo(s[0], s[1]);
  }
  function warm(x, y, v) { var c = Math.floor(x / U), r = Math.floor((y - heat.y0) / U); if (c >= 0 && c < cols && r >= 0 && r < rows) heat[r * cols + c] = Math.max(heat[r * cols + c], v); }

  function send(n, e, big) { if (pulses.length < 70) pulses.push({ e: e, d: e.a === n ? 1 : -1, p: e.a === n ? 0 : 1, big: big, hop: 0 }); }
  function draw(dt) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(base, 0, 0); g.scale(dpr, dpr);
    // backlit tiles
    for (var i = 0; i < heat.length; i++) if (heat[i] > .01) {
      g.fillStyle = "rgba(255,176,46," + (heat[i] * .3).toFixed(3) + ")";
      g.fillRect((i % cols) * U + .75, heat.y0 + (i / cols | 0) * U + .75, U - 1.5, U - 1.5); heat[i] *= Math.pow(.06, dt);
    }
    if (mouse) for (var y = -2; y <= 2; y++) for (var x = -2; x <= 2; x++) warm(mouse.x + x * U, mouse.y + y * U, Math.max(0, .85 - Math.hypot(x, y) * .32));
    g.lineJoin = "round";
    edges.forEach(function (e) {
      g.lineCap = e.bar ? "square" : "butt";
      g.strokeStyle = "#4a555c"; g.lineWidth = e.w; path(e, 0, 1); g.stroke();
      var v = 900 * dt / e.len, ma = e.open ? e.brk : 1, mb = e.open ? 1 - e.brk : 1;
      if (e.a.on && e.pa < ma) { e.pa = Math.min(ma, e.pa + v); if (e.pa >= 1 && !e.b.on) { e.b.on = true; e.b.glow = 1; } }
      if (e.b.on && e.pb < mb) { e.pb = Math.min(mb, e.pb + v); if (e.pb >= 1 && !e.a.on) { e.a.on = true; e.a.glow = 1; } }
      var near = 0; if (mouse) { var m = at(e, .5); near = Math.max(0, 1 - Math.hypot(m[0] - mouse.x, m[1] - mouse.y) / (U * 6)); }
      [[0, e.pa], [1 - e.pb, 1]].forEach(function (s, j) {
        if (s[1] - s[0] <= 0 || (j && e.pa >= 1)) return;
        g.strokeStyle = e.col; path(e, s[0], s[1]);
        g.globalAlpha = .1 + near * .14; g.lineWidth = e.w + 14; g.stroke();
        g.globalAlpha = 1; g.lineWidth = e.w; g.stroke();
      });
    });
    // pulses
    g.lineCap = "round";
    pulses.forEach(function (p) {
      p.p += p.d * 330 * dt / p.e.len;
      var q = Math.max(0, Math.min(1, p.p)), tail = Math.max(0, Math.min(1, p.p - p.d * 30 / p.e.len));
      g.strokeStyle = "#fff"; g.lineWidth = p.e.w + 1; path(p.e, Math.min(q, tail), Math.max(q, tail)); g.stroke();
      var o = at(p.e, q); g.globalAlpha = .25; g.fillStyle = p.e.col; g.beginPath(); g.arc(o[0], o[1], 13, 0, 7); g.fill(); g.globalAlpha = 1; warm(o[0], o[1], .4);
      if (p.p < 0 || p.p > 1) {
        var n = p.d > 0 ? p.e.b : p.e.a; n.glow = 1; p.dead = true;
        if (n.type !== "end" && p.hop < 14) {
          var next = edges.filter(function (e) { return e !== p.e && !e.open && (e.a === n || e.b === n) && e.a.on && e.b.on; });
          var down = next.filter(function (e) { return e.a === n && e.b.y > n.y + 2; });
          var e = down.length && Math.random() < .55 ? down[Math.random() * down.length | 0] : next[Math.random() * next.length | 0];
          if (e) { p.dead = false; p.e = e; p.d = e.a === n ? 1 : -1; p.p = p.d > 0 ? 0 : 1; p.hop++; }
        }
      }
    });
    pulses = pulses.filter(function (p) { return !p.dead; });
    // devices
    edges.forEach(function (e) {
      var o, R = cols > 20 ? 13 : 8;
      if (e.trafo) {
        o = at(e, .5); var on = e.pa >= .5 || e.pb >= .5;
        [[-1, CY], [1, AM]].forEach(function (s) { g.fillStyle = "#1c2124"; g.strokeStyle = on ? s[1] : "#4a555c"; g.lineWidth = e.w; g.beginPath(); g.arc(o[0], o[1] + s[0] * R * .62, R * 1.1, 0, 7); g.globalAlpha = s[0] < 0 ? 1 : .0; g.fill(); g.globalAlpha = 1; g.stroke(); });
        g.strokeStyle = on ? CY : "#4a555c"; g.beginPath(); g.moveTo(e.a.x, e.a.y); g.lineTo(e.a.x, o[1] - R * 1.72); g.stroke();
      }
      if (e.brk) {
        o = at(e, e.brk); e.rot += ((e.open ? 1 : 0) - e.rot) * Math.min(1, dt * 12);
        var hot = mouse && Math.hypot(o[0] - mouse.x, o[1] - mouse.y) < 26, c = (e.pa >= e.brk || e.pb >= 1 - e.brk) ? e.col : "#7b878e";
        g.save(); g.translate(o[0], o[1]); g.fillStyle = "#14181a"; g.strokeStyle = hot ? "#fff" : c; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R + (hot ? 3 : 0), 0, 7); g.fill(); g.stroke();
        g.rotate(o[2] + e.rot * Math.PI / 2); g.lineCap = "butt"; g.strokeStyle = hot ? "#fff" : c; g.lineWidth = R * .5; g.beginPath(); g.moveTo(-R, 0); g.lineTo(R, 0); g.stroke(); g.restore();
      }
    });
    uniq().forEach(function (n) {
      n.glow *= Math.pow(.04, dt);
      if (n.type !== "bus") return;
      var s = cols > 20 ? 9 : 6; g.fillStyle = n.on ? CY : "#4a555c"; g.fillRect(n.x - s, n.y - s, s * 2, s * 2); g.fillStyle = "#14181a"; g.fillRect(n.x - s + 4, n.y - s + 4, s * 2 - 8, s * 2 - 8);
      if (n.glow > .02) { g.globalAlpha = n.glow * .6; g.strokeStyle = CY; g.lineWidth = 2; var z = s + (1 - n.glow) * 22; g.strokeRect(n.x - z, n.y - z, z * 2, z * 2); g.globalAlpha = 1; }
    });
  }
  var spawn = 0, idleBrk = null;
  function frame(t) {
    raf = 0; var dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
    draw(dt);
    spawn -= dt; if (spawn < 0) { spawn = .28; var s = Math.random() < .5 ? nodes.L : nodes.R, e = edges.filter(function (x) { return x.a === s && x.b.on; })[0]; if (e) send(s, e); }
    auto -= dt;
    if (auto < 0) { // by itself: one feeder ring is opened, current goes the other way, then it is closed again
      if (idleBrk) { if (idleBrk.open) toggle(idleBrk); idleBrk = null; auto = 5; }
      else if (edges.some(function (x) { return x.open; })) { toggle(edges.filter(function (x) { return x.open; })[0]); auto = 1.2; } // breakers left open reclose one by one
      else { var c = edges.filter(function (x) { return x.brk && x.feeder === undefined && !x.open; }); idleBrk = c[Math.random() * c.length | 0]; if (idleBrk) toggle(idleBrk); auto = 2.6; }
    }
    if (visible) raf = requestAnimationFrame(frame);
  }
  function go() { if (!raf && !calm) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  function pos(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  function hit(p) { var best = null, d = 30; edges.forEach(function (e) { if (!e.brk) return; var o = at(e, e.brk), k = Math.hypot(o[0] - p.x, o[1] - p.y); if (k < d) { d = k; best = e; } }); return best; }
  var walked = 0;
  $(".hero").addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch" || !nodes) return;
    var p = pos(e); if (mouse) walked += Math.hypot(p.x - mouse.x, p.y - mouse.y); mouse = p;
    cv.style.cursor = hit(p) ? "pointer" : "";
    if (walked > 90) { walked = 0; var n = uniq().filter(function (n) { return n.on; }).sort(function (a, b) { return Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y); })[0]; if (n) edges.forEach(function (x) { if (!x.open && x.a.on && x.b.on && (x.a === n || x.b === n)) send(n, x); }); }
  });
  $(".hero").addEventListener("pointerleave", function () { mouse = null; });
  cv.addEventListener("click", function (e) {
    var p = pos(e), b = hit(p); if (b) { if (b === idleBrk) idleBrk = null; auto = 8; toggle(b); }
    for (var y = -3; y <= 3; y++) for (var x = -3; x <= 3; x++) warm(p.x + x * U, p.y + y * U, Math.max(0, 1 - Math.hypot(x, y) * .28));
  });
  links.forEach(function (a, i) {
    var f = function () { var e = edges.filter(function (x) { return x.feeder === i; })[0]; if (e && !e.open && e.a.on) { send(e.a, e); setTimeout(function () { send(e.a, e); }, 130); } };
    a.addEventListener("pointerenter", f); a.addEventListener("focus", f);
  });
  var rt; function again() { clearTimeout(rt); rt = setTimeout(function () { var end = links[0].getBoundingClientRect().top - cv.getBoundingClientRect().top + 22; if (Math.abs(end - endY) > 1 || Math.abs(cv.getBoundingClientRect().width - W) > 1 || Math.abs(cv.getBoundingClientRect().height - H) > 1) { build(); if (calm) draw(0); } }, 120); }
  if ("ResizeObserver" in window) { var ro = new ResizeObserver(again); ro.observe($(".hero")); ro.observe(board); ro.observe($(".hero-in")); } else addEventListener("resize", again);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[es.length - 1].isIntersecting; if (visible) go(); }).observe(cv);
  build(); if (calm) draw(0); else go();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(again);
})();
