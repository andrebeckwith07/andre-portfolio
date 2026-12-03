// The live "network map" behind the top of the page (and behind Contact).
// Dots are computers on a network, lines are the connections between them,
// and small squares are packets of data moving around. Every few seconds an
// orange "threat" packet heads for a firewall (the boxed nodes) and gets
// blocked with a green flash. Firewalls send out a ping ring now and then,
// and nodes near your mouse light up and link to it like a scan.
// It pauses when it's off screen and stands still for people who turn on
// "reduce motion" in their system settings.
// You normally don't need to edit this file.
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  var MINT = "68,240,176";
  var BLUE = "90,168,255";
  var THREAT = "255,170,72";

  function rand(a, b) { return a + Math.random() * (b - a); }

  document.querySelectorAll("canvas.signal").forEach(function (canvas) {
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var low = canvas.classList.contains("signal-low");
    var host = canvas.parentElement;
    var W = 0, H = 0, small = false;
    var nodes = [], edges = [], adj = [], packets = [], threats = [], rings = [];
    var visible = false, raf = 0, last = 0, startAt = 0;
    var nextThreat = 1.5, nextPing = 1;
    var mouse = { x: -9999, y: -9999, k: 0, target: 0 };
    var scrollP = 0;

    function build() {
      nodes = []; edges = []; adj = []; packets = []; threats = []; rings = [];
      // spread nodes on a jittered grid so they cover the whole area evenly
      var cell = small ? 78 : (low ? 120 : 104);
      var cols = Math.ceil(W / cell) + 1, rows = Math.ceil(H / cell) + 1;
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          if (Math.random() < 0.22) continue;
          var hub = Math.random() < 0.09;
          nodes.push({
            bx: c * cell + rand(-0.4, 0.4) * cell,
            by: r * cell + rand(-0.4, 0.4) * cell,
            x: 0, y: 0, ph: rand(0, 6.28), amp: rand(2, 6),
            hub: hub, lit: 0, flash: 0,
            label: hub ? "10.0." + ((Math.random() * 20) | 0) + "." + ((Math.random() * 250 + 2) | 0) : ""
          });
        }
      }
      // connect each node to its nearest neighbors
      for (var i = 0; i < nodes.length; i++) adj.push([]);
      var seen = {};
      nodes.forEach(function (n, i) {
        var near = [];
        nodes.forEach(function (m, j) {
          if (i === j) return;
          var dx = n.bx - m.bx, dy = n.by - m.by;
          near.push([dx * dx + dy * dy, j]);
        });
        near.sort(function (a, b) { return a[0] - b[0]; });
        var links = n.hub ? 4 : 2 + (Math.random() < 0.4 ? 1 : 0);
        for (var k = 0; k < links && k < near.length; k++) {
          var j = near[k][1], key = i < j ? i + "-" + j : j + "-" + i;
          if (seen[key]) continue;
          seen[key] = 1;
          edges.push([i, j]);
          adj[i].push(j); adj[j].push(i);
        }
      });
      var count = Math.round(nodes.length * (low ? 0.35 : 0.6));
      for (var p = 0; p < count; p++) packets.push(newPacket());
      place(0);
    }

    function newPacket(from) {
      var a = from !== undefined ? from : (Math.random() * nodes.length) | 0;
      var nb = adj[a];
      var b = nb.length ? nb[(Math.random() * nb.length) | 0] : a;
      return { a: a, b: b, t: Math.random(), speed: rand(0.25, 0.6), blue: Math.random() < 0.3 };
    }

    function place(t) {
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        n.x = n.bx + Math.sin(t * 0.4 + n.ph) * n.amp;
        n.y = n.by + Math.cos(t * 0.33 + n.ph) * n.amp;
      }
    }

    // find a short path (breadth first) to a firewall for a threat packet
    function routeToHub(start) {
      var prev = {}, queue = [start]; prev[start] = -1;
      while (queue.length) {
        var cur = queue.shift();
        if (nodes[cur].hub && cur !== start) {
          var path = [];
          while (cur !== -1) { path.unshift(cur); cur = prev[cur]; }
          return path;
        }
        adj[cur].forEach(function (nx) { if (!(nx in prev)) { prev[nx] = cur; queue.push(nx); } });
      }
      return null;
    }

    function spawnThreat() {
      for (var tries = 0; tries < 8; tries++) {
        var s = (Math.random() * nodes.length) | 0;
        var path = routeToHub(s);
        if (path && path.length > 2 && path.length < 9) { threats.push({ path: path, i: 0, t: 0, speed: 0.9 }); return; }
      }
    }

    function resize() {
      var r = canvas.getBoundingClientRect();
      W = r.width; H = r.height;
      if (!W || !H) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      small = W < 720;
      build();
      if (reduce) draw(6000, 0);
    }

    function step(dt, t) {
      place(t);
      packets.forEach(function (p, idx) {
        p.t += dt * p.speed;
        if (p.t >= 1) {
          nodes[p.b].lit = 1;
          packets[idx] = newPacket(p.b);
          packets[idx].t = 0;
        }
      });
      threats = threats.filter(function (th) {
        th.t += dt * th.speed;
        if (th.t >= 1) {
          th.i++; th.t = 0;
          if (th.i >= th.path.length - 1) {
            var hub = nodes[th.path[th.path.length - 1]];
            hub.flash = 1;
            if (!low) window.dispatchEvent(new CustomEvent("signal:block"));
            rings.push({ x: hub.x, y: hub.y, r: 4, life: 1, block: true });
            return false;
          }
        }
        return true;
      });
      nextThreat -= dt;
      if (nextThreat <= 0) { spawnThreat(); nextThreat = rand(2.2, 4); }
      nextPing -= dt;
      if (nextPing <= 0) {
        var hubs = nodes.filter(function (n) { return n.hub; });
        if (hubs.length) { var h = hubs[(Math.random() * hubs.length) | 0]; rings.push({ x: h.x, y: h.y, r: 4, life: 1, block: false }); }
        nextPing = rand(2.5, 4.5);
      }
      rings = rings.filter(function (g) { g.r += dt * (g.block ? 70 : 110); g.life -= dt * (g.block ? 0.9 : 0.55); return g.life > 0; });
      nodes.forEach(function (n) { n.lit *= 0.92; n.flash *= 0.96; });
      mouse.k += (mouse.target - mouse.k) * Math.min(1, dt * 6);
    }

    function draw(now) {
      var t = now / 1000;
      var intro = reduce ? 1 : Math.min(1, (now - startAt) / 1400);
      var dim = low ? 0.7 : 1;
      ctx.clearRect(0, 0, W, H);
      ctx.font = "10px 'Martian Mono', ui-monospace, monospace";

      // connections
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(" + MINT + "," + (0.17 * intro * dim) + ")";
      ctx.beginPath();
      for (var e = 0; e < edges.length; e++) {
        var A = nodes[edges[e][0]], B = nodes[edges[e][1]];
        ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y);
      }
      ctx.stroke();

      // threat routes glow while a threat is moving along them
      threats.forEach(function (th) {
        ctx.strokeStyle = "rgba(" + THREAT + "," + (0.35 * intro) + ")";
        ctx.beginPath();
        for (var i = th.i; i < th.path.length - 1; i++) {
          var a = nodes[th.path[i]], b = nodes[th.path[i + 1]];
          ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
        }
        ctx.stroke();
      });

      // mouse scan: nearby nodes link to the cursor
      if (mouse.k > 0.01) {
        ctx.strokeStyle = "rgba(" + MINT + "," + (0.35 * mouse.k) + ")";
        ctx.beginPath();
        nodes.forEach(function (n) {
          var dx = n.x - mouse.x, dy = n.y - mouse.y;
          if (dx * dx + dy * dy < 170 * 170) { ctx.moveTo(mouse.x, mouse.y); ctx.lineTo(n.x, n.y); n.lit = Math.max(n.lit, 0.8 * mouse.k); }
        });
        ctx.stroke();
      }

      // ping and block rings
      rings.forEach(function (g) {
        ctx.strokeStyle = "rgba(" + (g.block ? MINT : BLUE) + "," + (g.life * (g.block ? 0.9 : 0.4) * dim) + ")";
        ctx.lineWidth = g.block ? 1.5 : 1;
        ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, 6.2832); ctx.stroke();
      });
      ctx.lineWidth = 1;

      // nodes
      nodes.forEach(function (n) {
        var a = (0.5 + n.lit * 0.5) * intro * dim;
        if (n.hub) {
          var s = 7 + n.flash * 4;
          ctx.strokeStyle = "rgba(" + MINT + "," + Math.min(1, a + 0.25 + n.flash) + ")";
          ctx.strokeRect(n.x - s / 2, n.y - s / 2, s, s);
          ctx.fillStyle = "rgba(" + MINT + "," + Math.min(1, a + 0.3) + ")";
          ctx.fillRect(n.x - 1.5, n.y - 1.5, 3, 3);
          if (!small && n.label) {
            ctx.fillStyle = "rgba(" + MINT + "," + ((n.flash > 0.05 ? 0.85 : 0.3) * intro * dim) + ")";
            ctx.fillText(n.flash > 0.05 ? "BLOCKED" : n.label, n.x + 9, n.y - 7);
          }
        } else {
          ctx.fillStyle = "rgba(" + (n.lit > 0.3 ? MINT : BLUE) + "," + a + ")";
          var d = 2 + n.lit * 1.5;
          ctx.fillRect(n.x - d / 2, n.y - d / 2, d, d);
        }
      });

      // packets with a short trail
      packets.forEach(function (p) {
        var A = nodes[p.a], B = nodes[p.b];
        var x = A.x + (B.x - A.x) * p.t, y = A.y + (B.y - A.y) * p.t;
        var tt = Math.max(0, p.t - 0.18);
        var tx = A.x + (B.x - A.x) * tt, ty = A.y + (B.y - A.y) * tt;
        var col = p.blue ? BLUE : MINT;
        ctx.strokeStyle = "rgba(" + col + "," + (0.45 * intro * dim) + ")";
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(x, y); ctx.stroke();
        ctx.fillStyle = "rgba(" + col + "," + (0.95 * intro * dim) + ")";
        ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
      });
      threats.forEach(function (th) {
        var A = nodes[th.path[th.i]], B = nodes[th.path[th.i + 1]];
        var x = A.x + (B.x - A.x) * th.t, y = A.y + (B.y - A.y) * th.t;
        ctx.fillStyle = "rgba(" + THREAT + "," + intro + ")";
        ctx.fillRect(x - 2.5, y - 2.5, 5, 5);
      });
    }

    function loop(now) {
      raf = 0;
      if (!visible || document.hidden) { last = 0; return; }
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      step(dt, now / 1000);
      draw(now);
      raf = requestAnimationFrame(loop);
    }
    function play() { if (!raf && !reduce) raf = requestAnimationFrame(loop); }

    startAt = performance.now();
    resize();
    canvas.classList.add("on");
    if (reduce) return;

    var resizeTimer = 0;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        var r = canvas.getBoundingClientRect();
        if (Math.abs(r.width - W) > 40 || Math.abs(r.height - H) > 120) resize();
      }, 150);
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) {
        visible = e[0].isIntersecting;
        if (visible) play();
      }, { threshold: 0 }).observe(canvas);
    } else { visible = true; play(); }
    document.addEventListener("visibilitychange", function () { if (!document.hidden) play(); });

    if (finePointer) {
      window.addEventListener("pointermove", function (e) {
        var r = canvas.getBoundingClientRect();
        mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
        mouse.target = (mouse.y > 0 && mouse.y < r.height) ? 1 : 0;
      }, { passive: true });
      document.addEventListener("mouseleave", function () { mouse.target = 0; });
    }

    // The top map fades a bit as you scroll past it
    if (!low) {
      var onScroll = function () {
        var r = host.getBoundingClientRect();
        scrollP = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
        canvas.style.opacity = String(1 - scrollP * 0.7);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }
  });

  // ---------- Live network feed next to the photo (simulated) ----------
  // Shows made-up events that match the map: blocked threats, alerts, normal traffic.
  // The IPs come from ranges set aside for examples, so they aren't real people.
  var list = document.getElementById("feed-list");
  if (!list) return;
  var MAX = 4;
  function ip() { var r = ["203.0.113.", "198.51.100.", "192.0.2."]; return r[(Math.random() * 3) | 0] + ((Math.random() * 250 + 2) | 0); }
  function lan() { return "10.0." + ((Math.random() * 20) | 0) + "." + ((Math.random() * 250 + 2) | 0); }
  var BLOCKS = ["RDP brute force", "SSH login spray", "FTP:21 brute force", "port scan"];
  var ALERTS = ["4625 failed logon x", "4625 failed logon x", "geo watchlist hit", "new admin account"];
  var OKS = ["TLS 443 handshake", "DNS query", "Kerberos ticket", "Sentinel log sync"];
  function pick(a) { return a[(Math.random() * a.length) | 0]; }
  function stamp() { var d = new Date(); return d.toTimeString().slice(0, 8); }
  function line(kind, text, animate) {
    var li = document.createElement("li");
    if (animate) li.className = "new";
    var label = kind === "block" ? "BLOCK" : kind === "alert" ? "ALERT" : "OK";
    li.innerHTML = '<span class="t">' + stamp() + '</span><span class="k-' + kind + '">' + label + "</span><span></span>";
    li.lastChild.textContent = text;
    list.insertBefore(li, list.firstChild);
    while (list.children.length > MAX) list.removeChild(list.lastChild);
  }
  function block(animate) { line("block", pick(BLOCKS) + "  " + ip(), animate); }
  function alertLine(animate) { var a = pick(ALERTS); line("alert", (a.slice(-1) === "x" ? a + ((Math.random() * 30 + 5) | 0) : a) + "  " + ip(), animate); }
  function ok(animate) { line("ok", pick(OKS) + "  " + lan(), animate); }
  [ok, alertLine, block, ok, alertLine].forEach(function (f) { f(false); });
  if (reduce) return;
  window.addEventListener("signal:block", function () { block(true); });
  (function tick() {
    if (!document.hidden && window.scrollY < window.innerHeight) (Math.random() < 0.35 ? alertLine : ok)(true);
    setTimeout(tick, 1400 + Math.random() * 1600);
  })();
})();
