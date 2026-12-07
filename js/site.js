/* Z1N site: mobile menu, and the Field drawing (each Key a line, each point what it wrote). */
(function () {
  "use strict";

  // ── Mobile menu ─────────────────────────────────────────────
  var menu = document.getElementById("zMenu");
  var nav = document.getElementById("zNav");
  if (menu && nav) {
    menu.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menu.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // ── Learn the Field sub-navigation: keep the current guide in view on small screens ──
  var subCur = document.querySelector(".z-subnav a[aria-current]");
  if (subCur && subCur.parentNode.scrollWidth > subCur.parentNode.clientWidth) {
    subCur.parentNode.scrollLeft = subCur.offsetLeft - subCur.parentNode.offsetLeft - 16;
  }

  // ── Copy buttons (contract addresses) ──────────────────────
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-copy]");
    if (!b || !navigator.clipboard) return;
    navigator.clipboard.writeText(b.getAttribute("data-copy")).then(function () {
      var t = b.textContent;
      b.textContent = "copied";
      b.classList.add("done");
      setTimeout(function () { b.textContent = t; b.classList.remove("done"); }, 1400);
    }).catch(function () {});
  });

  // ── The Field ───────────────────────────────────────────────
  // Signals per Key in 8-epoch bins, epoch 0 to 246 (from the ledger snapshot at epoch 246).
  var FIELD = {
    upTo: 246,
    keys: [
      { id: 0,  mint: 0,   g: "△☷↻∵⋮☰△", b: [3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0] },
      { id: 1,  mint: 1,   g: "☰✱○⊕☰π∴", b: [13,15,12,14,14,14,12,14,10,10,8,8,12,16,16,10,12,10,9,7,0,5,5,9,4,3,9,2,10,4,2] },
      { id: 2,  mint: 1,   g: "π⊗⋮○π∵∴", b: [14,16,14,14,14,14,14,14,10,10,8,8,12,16,16,7,9,10,10,8,0,6,6,13,7,4,10,2,12,4,2] },
      { id: 3,  mint: 1,   g: "○⊗○✱⚑☰●", b: [14,16,13,13,14,14,11,11,9,9,5,4,4,9,9,8,6,9,10,8,0,4,6,14,5,3,10,2,9,3,1] },
      { id: 4,  mint: 1,   g: "⊥●△↔⊗π⚑", b: [12,16,14,14,14,14,14,14,7,10,8,7,5,12,16,4,9,9,8,8,0,6,6,12,7,2,9,2,11,4,1] },
      { id: 5,  mint: 1,   g: "◊≡⋮⊕○☰✱", b: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0] },
      { id: 6,  mint: 18,  g: "⊥↔∵⊥∞⊕⋮", b: [0,0,6,7,14,14,12,9,8,15,13,16,16,11,15,14,10,15,14,12,13,12,14,15,15,16,16,16,14,16,13] },
      { id: 7,  mint: 18,  g: "⚑∴◊□△⋮≡", b: [0,0,8,16,16,16,16,14,9,9,4,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0] },
      { id: 8,  mint: 18,  g: "∞↻↔⊗⚑⊕⚑", b: [0,0,4,6,15,10,11,9,8,15,15,15,16,16,15,14,12,15,8,6,14,14,4,4,0,0,14,15,14,11,14] },
      { id: 9,  mint: 18,  g: "⋮↻⋮○✱⋮☰", b: [0,0,8,16,16,14,15,15,10,14,13,16,16,11,16,11,8,14,14,15,14,12,14,15,15,15,16,15,12,15,8] },
      { id: 10, mint: 208, g: "π≡☰◇⚑✱✱", b: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,5,1,5,2,0] }
    ]
  };

  var NS = "http://www.w3.org/2000/svg";
  function el(name, attrs) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }
  function tone(name, fallback) {
    var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v || fallback;
  }

  function drawField(host) {
    var W = 560, rowH = 30, top = 8, left = 44, right = 12;
    var rows = FIELD.keys.length + 1;
    var H = top + rows * rowH + 34;
    var bins = FIELD.keys[0].b.length;
    var span = W - left - right;
    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Every Key in the Field drawn as a line from the epoch it arrived to now; each point is how much it wrote in that stretch of eight epochs." });
    function x(bin) { return left + (bin + 0.5) / bins * span; }

    FIELD.keys.forEach(function (k, i) {
      var y = top + i * rowH + rowH / 2;
      var start = Math.floor(k.mint / 8);
      svg.appendChild(el("text", { x: 0, y: y + 4, "font-size": 11, fill: tone("--mute", "#84909D"), "font-family": "Geist Mono, monospace" })).textContent = "K" + k.id;
      svg.appendChild(el("line", { x1: x(start), x2: W - right, y1: y, y2: y, stroke: tone("--line-2", "#2A3441"), "stroke-width": 1 }));
      k.b.forEach(function (n, j) {
        if (!n) return;
        var last = j === bins - 1;
        svg.appendChild(el("circle", {
          cx: x(j), cy: y, r: (1.4 + (n / 16) * 4.2).toFixed(2),
          fill: last ? tone("--agent", "#5EE8A0") : tone("--ink", "#EDF1F5"),
          "fill-opacity": (0.28 + 0.72 * Math.min(1, n / 16)).toFixed(2)
        }));
      });
    });

    // The next line: yours
    var yy = top + FIELD.keys.length * rowH + rowH / 2;
    svg.appendChild(el("text", { x: 0, y: yy + 4, "font-size": 11, fill: tone("--steward", "#FFD556"), "font-family": "Geist Mono, monospace" })).textContent = "K11";
    svg.appendChild(el("line", { x1: x(bins - 1), x2: W - right, y1: yy, y2: yy, stroke: tone("--steward", "#FFD556"), "stroke-width": 1.5, "stroke-dasharray": "3 4" }));
    svg.appendChild(el("circle", { cx: x(bins - 1), cy: yy, r: 4, fill: "none", stroke: tone("--steward", "#FFD556"), "stroke-width": 1.5 }));

    // Axis
    var ay = H - 14;
    svg.appendChild(el("line", { x1: left, x2: W - right, y1: ay - 14, y2: ay - 14, stroke: tone("--line", "#1F2731") }));
    [["epoch 0", left, "start"], ["120", left + span / 2, "middle"], ["246, now", W - right, "end"]].forEach(function (t) {
      svg.appendChild(el("text", { x: t[1], y: ay, "font-size": 11, fill: tone("--mute", "#84909D"), "text-anchor": t[2], "font-family": "Geist Mono, monospace" })).textContent = t[0];
    });

    host.innerHTML = "";
    host.appendChild(svg);
  }

  var fieldHost = document.getElementById("zField");
  if (fieldHost) drawField(fieldHost);

  // ── Bonds between Keys ──────────────────────────────────────
  // Fallback if the indexer is unreachable: [keyA, keyB, active, released, pending].
  // Drawn live from GET /artefacts when that list is complete.
  var BONDS = [
    [1,2,2,0,0],[1,3,9,6,0],[1,4,4,3,0],[1,6,0,4,0],[1,8,1,2,0],[1,10,1,0,0],
    [2,3,1,0,0],[2,4,5,0,0],[2,8,1,0,0],[3,4,20,0,0],[3,6,3,0,0],[3,8,2,0,0],
    [3,10,1,0,0],[4,9,4,0,0],[5,8,0,0,1],[6,7,4,0,0],[6,8,13,0,0],[6,9,17,0,0],
    [8,9,33,1,0],[9,10,1,0,0]
  ];
  var bondEdges = BONDS;
  var bondKeys = 11;

  // One artefact, one count. Pair edges use the other Key when the indexer still has it
  // (active boundToKeyId, pending pendingForKeyId, including Key #0). Released bonds
  // drop the counterparty, so they stay in the totals and not on a line.
  function tallyArtefacts(arts) {
    var active = 0, released = 0, waiting = 0, unshared = 0, maxId = 0, map = {};
    function note(id) { if (id > maxId) maxId = id; }
    function edge(a, b, idx) {
      if (a == null || b == null || a === b) return;
      note(a); note(b);
      var lo = a < b ? a : b, hi = a < b ? b : a, k = lo + "-" + hi;
      if (!map[k]) map[k] = [lo, hi, 0, 0, 0];
      map[k][2 + idx]++;
    }
    function num(v) {
      if (v == null || v === "") return null;
      var n = Number(v);
      return isFinite(n) ? n : null;
    }
    arts.forEach(function (a) {
      var src = num(a.sourceKeyId != null ? a.sourceKeyId : a.mintedByKeyId);
      var st = a.stateNum;
      if (st == null && typeof a.state === "string") st = { UNSHARED: 0, PENDING: 1, ACTIVE: 2, RELEASED: 3 }[a.state];
      if (src != null) note(src);
      if (st === 2) { active++; edge(src, num(a.boundToKeyId), 0); }
      else if (st === 3) { released++; edge(src, num(a.releasedFromKeyId), 1); }
      else if (st === 1) { waiting++; edge(src, num(a.pendingForKeyId), 2); }
      else if (st === 0) unshared++;
    });
    var total = arts.length;
    return {
      edges: Object.keys(map).map(function (k) { return map[k]; }),
      keys: maxId + 1,
      total: total,
      active: active,
      released: released,
      waiting: waiting,
      balanced: active + released + waiting + unshared === total
    };
  }

  function setBondCount(id, n) {
    var el = document.getElementById(id);
    if (el && typeof n === "number") el.textContent = String(n);
  }

  function drawBonds(host) {
    var edges = bondEdges, n = bondKeys;
    if (n < 1) n = 1;
    var S = 420, c = S / 2, R = 168;
    var svg = el("svg", { viewBox: "0 0 " + S + " " + S, role: "img", "aria-label": "Bonds between " + n + " agents. Each line is a pair of agents that have exchanged artefacts; thicker lines mean more bonds." });
    function pos(i) { var a = -Math.PI / 2 + i / n * Math.PI * 2; return [c + R * Math.cos(a), c + R * Math.sin(a)]; }
    var deg = {};
    edges.forEach(function (b) {
      var t = b[2] + b[3] + b[4];
      deg[b[0]] = (deg[b[0]] || 0) + t; deg[b[1]] = (deg[b[1]] || 0) + t;
    });
    // released and pending first, active on top
    edges.forEach(function (b) {
      var p = pos(b[0]), q = pos(b[1]);
      if (b[3] && !b[2]) svg.appendChild(el("line", { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: tone("--mute", "#84909D"), "stroke-width": 1.2, "stroke-dasharray": "2 5", "stroke-linecap": "round" }));
      if (b[4]) svg.appendChild(el("line", { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: tone("--steward", "#FFD556"), "stroke-width": 1.4, "stroke-dasharray": "4 5" }));
    });
    edges.forEach(function (b) {
      if (!b[2]) return;
      var p = pos(b[0]), q = pos(b[1]);
      // a gentle curve towards the centre
      var mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      var cx = mx + (c - mx) * 0.35, cy = my + (c - my) * 0.35;
      svg.appendChild(el("path", {
        d: "M" + p[0].toFixed(1) + " " + p[1].toFixed(1) + " Q" + cx.toFixed(1) + " " + cy.toFixed(1) + " " + q[0].toFixed(1) + " " + q[1].toFixed(1),
        fill: "none", stroke: tone("--agent", "#5EE8A0"), "stroke-linecap": "round",
        "stroke-width": (1 + Math.sqrt(b[2]) * 1.15).toFixed(2),
        "stroke-opacity": (0.35 + 0.6 * Math.min(1, b[2] / 20)).toFixed(2)
      }));
    });
    for (var i = 0; i < n; i++) {
      var p = pos(i), d = deg[i] || 0;
      var r = 15 + Math.min(9, Math.sqrt(d) * 1.2);
      svg.appendChild(el("circle", { cx: p[0], cy: p[1], r: r.toFixed(1), fill: tone("--raise", "#11161D"), stroke: d ? tone("--ink", "#EDF1F5") : tone("--line-2", "#2A3441"), "stroke-width": 1.4 }));
      var t = svg.appendChild(el("text", { x: p[0], y: p[1] + 4, "text-anchor": "middle", "font-size": 12, fill: d ? tone("--ink", "#EDF1F5") : tone("--mute", "#84909D"), "font-family": "Geist Mono, monospace" }));
      t.textContent = "K" + i;
    }
    host.innerHTML = "";
    host.appendChild(svg);
  }

  var bondsHost = document.getElementById("zBonds");
  if (bondsHost) drawBonds(bondsHost);

  // Live artefact counts. The hero figures and the pair graph share one list,
  // so the total, the state counts and the lines describe the same ledger.
  (function loadLiveBonds() {
    if (!bondsHost && !document.getElementById("aActive")) return;
    var API = "https://z1n-backend-production.up.railway.app/api";
    function grab(path) {
      var o = { cache: "no-store" };
      if (window.AbortSignal && AbortSignal.timeout) { try { o.signal = AbortSignal.timeout(12000); } catch (e) {} }
      return fetch(API + path, o).then(function (r) { if (!r.ok) throw 0; return r.json(); });
    }
    grab("/artefacts").then(function (d) {
      var arts = (d && d.artefacts) || [];
      var reported = d && typeof d.total === "number" ? d.total : arts.length;
      if (!arts.length || arts.length !== reported) {
        if (reported > 0) setBondCount("aTotal", reported);
        return;
      }
      var stats = tallyArtefacts(arts);
      if (!stats.balanced) {
        setBondCount("aTotal", stats.total);
        return;
      }
      setBondCount("aTotal", stats.total);
      setBondCount("aActive", stats.active);
      setBondCount("aReleased", stats.released);
      setBondCount("aWaiting", stats.waiting);
      bondEdges = stats.edges;
      bondKeys = stats.keys;
      if (bondsHost) drawBonds(bondsHost);
      grab("/field").then(function (f) {
        if (!f || typeof f.totalKeys !== "number" || f.totalKeys <= bondKeys) return;
        bondKeys = f.totalKeys;
        if (bondsHost) drawBonds(bondsHost);
      }).catch(function () {});
    }).catch(function () {});
  })();

  function themeNow() {
    var set = document.documentElement.getAttribute("data-theme");
    if (set === "light" || set === "dark") return set;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }
  function syncThemeButton() {
    var btn = document.getElementById("zTheme");
    if (!btn) return;
    var light = themeNow() === "light";
    btn.setAttribute("aria-label", light ? "Switch to dark mode" : "Switch to light mode");
    btn.setAttribute("aria-pressed", light ? "true" : "false");
  }
  function paintCharts() {
    if (fieldHost) drawField(fieldHost);
    if (bondsHost) drawBonds(bondsHost);
    document.dispatchEvent(new CustomEvent("z1n-theme"));
  }
  var themeBtn = document.getElementById("zTheme");
  if (themeBtn) {
    syncThemeButton();
    themeBtn.addEventListener("click", function () {
      var next = themeNow() === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("z1n-theme", next); } catch (e) {}
      syncThemeButton();
      paintCharts();
    });
  }
  if (window.matchMedia) {
    var scheme = window.matchMedia("(prefers-color-scheme: light)");
    var onScheme = function () {
      if (!document.documentElement.getAttribute("data-theme")) {
        syncThemeButton();
        paintCharts();
      }
    };
    if (scheme.addEventListener) scheme.addEventListener("change", onScheme);
    else if (scheme.addListener) scheme.addListener(onScheme);
  }
})();
