// The moving "signal" wave behind the top of the page (and behind Contact).
// A grid of dots rolls like a 3D wave in green and blue. Bright "packets" run
// along it, a scan line sweeps through every few seconds, and the dots lift
// where your mouse is. It pauses when it's off screen, and it stands still for
// people who turn on "reduce motion" in their system settings.
// You normally don't need to edit this file.
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  // Colors: near dots are mint green, far dots fade to blue
  var NEAR = [68, 240, 176];
  var MID = [56, 196, 214];
  var FAR = [54, 132, 255];

  function mix(a, b, k) {
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  }
  function depthColor(z) {
    var c = z < 0.5 ? mix(NEAR, MID, z * 2) : mix(MID, FAR, (z - 0.5) * 2);
    return "rgb(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + ")";
  }
  function easeOut(x) { return 1 - Math.pow(1 - x, 3); }

  document.querySelectorAll("canvas.signal").forEach(function (canvas) {
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var low = canvas.classList.contains("signal-low");
    var host = canvas.parentElement;
    var W = 0, H = 0, cols = 0, rows = 0;
    var rowColor = [];
    var packets = [];
    var visible = false, raf = 0, startAt = 0;
    var mouse = { x: -9999, y: -9999, k: 0, target: 0 };
    var scrollP = 0;

    function resize() {
      var r = canvas.getBoundingClientRect();
      W = r.width; H = r.height;
      if (!W || !H) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var small = W < 720;
      cols = small ? 46 : (low ? 70 : 92);
      rows = small ? 30 : (low ? 24 : 38);
      rowColor = [];
      for (var j = 0; j < rows; j++) rowColor.push(depthColor(j / (rows - 1)));
      // about one row in four carries a packet that runs sideways
      packets = [];
      for (var k = 0; k < rows; k++) {
        if (k % 4 === 1) packets.push({ row: k, seed: Math.random(), speed: 0.05 + Math.random() * 0.07, dir: Math.random() < 0.5 ? -1 : 1 });
      }
      if (reduce) draw(4000);
    }

    function draw(now) {
      var t = now / 1000;
      var intro = reduce ? 1 : easeOut(Math.min(1, (now - startAt) / 1800));
      ctx.clearRect(0, 0, W, H);

      var horizon = H * (low ? 0.34 : 0.3);
      var fy = H * (low ? 0.62 : 0.74);
      var fx = W * 0.52;
      var amp = (low ? 0.26 : 0.32) * intro * (1 + scrollP * 0.9);
      var scanZ = 1.25 - ((t * 0.13) % 1.6);     // sweeps from far to near
      var lift = mouse.k * 0.5;

      for (var j = rows - 1; j >= 0; j--) {
        var z = j / (rows - 1);                 // 0 = near, 1 = far
        var d = 1 + z * 5;                      // depth
        var span = 1.25 + z * 2.6;              // world gets wider far away so the horizon stays full
        var size = (1 + 2.4 / d) * (W < 720 ? 0.95 : 1);
        var baseAlpha = (0.22 + 0.78 * Math.pow(1 - z, 1.25)) * intro;
        var scan = Math.max(0, 1 - Math.abs(z - scanZ) / 0.05);
        ctx.fillStyle = rowColor[j];

        var pk = null;
        for (var q = 0; q < packets.length; q++) if (packets[q].row === j) { pk = packets[q]; break; }
        var pkPos = pk ? ((pk.seed + t * pk.speed * pk.dir) % 1 + 1) % 1 : -1;

        for (var i = 0; i < cols; i++) {
          var u = i / (cols - 1);
          var x = (u * 2 - 1) * span;
          var y = Math.sin(x * 1.7 + t * 0.55) * 0.5 +
                  Math.sin(z * 8.5 - t * 0.85 + x * 0.9) * 0.38 +
                  Math.sin((x * 0.8 + z * 3) * 2.4 + t * 0.35) * 0.22;
          y *= amp;
          var sx = W / 2 + (x * fx) / d;
          if (sx < -10 || sx > W + 10) continue;
          var sy = horizon + ((0.95 - y) * fy) / d;   // camera sits 0.95 above the wave

          var a = baseAlpha * (0.75 + 0.45 * (amp > 0 ? y / amp : 0));  // peaks glow a bit more
          var s = size;

          if (lift > 0.001) {
            var dx = sx - mouse.x, dy = sy - mouse.y;
            var dist2 = dx * dx + dy * dy;
            if (dist2 < 90000) {
              var dist = Math.sqrt(dist2);
              var g = Math.exp(-dist2 / (2 * 110 * 110));
              var ring = 0.65 + 0.35 * Math.sin(dist * 0.06 - t * 5);
              var up = lift * g * ring;
              sy -= (up * fy * 0.5) / d;
              a += g * 0.5 * mouse.k;
              s += g * 1.4 * mouse.k;
            }
          }
          if (scan > 0) { a += scan * 0.55; s += scan * 0.9; }
          if (pk) {
            var pd = Math.abs(u - pkPos);
            if (pd < 0.035) { var pg = 1 - pd / 0.035; a += pg * 0.9; s += pg * 1.6; }
          }
          ctx.globalAlpha = a > 1 ? 1 : (a < 0 ? 0 : a);
          ctx.fillRect(sx - s / 2, sy - s / 2, s, s);
        }
      }
      ctx.globalAlpha = 1;
    }

    function loop(now) {
      raf = 0;
      if (!visible || document.hidden) return;
      mouse.k += (mouse.target - mouse.k) * 0.08;
      draw(now);
      raf = requestAnimationFrame(loop);
    }
    function play() { if (!raf && !reduce) raf = requestAnimationFrame(loop); }

    resize();
    startAt = performance.now();
    canvas.classList.add("on");

    if (reduce) return;

    window.addEventListener("resize", function () { resize(); });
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

    // The top wave swells a little and fades as you scroll past it
    if (!low) {
      var onScroll = function () {
        var r = host.getBoundingClientRect();
        scrollP = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
        canvas.style.opacity = String(1 - scrollP * 0.75);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }
  });
})();
