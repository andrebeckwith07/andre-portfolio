// Mini Monarch: a little pixel boxer who follows you down the page.
// He moves down the right side as you scroll, throws a jab-cross when
// you reach a new section, and says the lines from content.js.
(function () {
  "use strict";
  var LINES = (window.SITE && window.SITE.monarch) || {};
  var root = document.getElementById("monarch");
  var body = document.getElementById("monarch-body");
  var bubble = document.getElementById("monarch-bubble");
  var toggle = document.getElementById("monarch-toggle");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- Pixel art (16 x 20 grid). He faces left, toward the page. ----
  // Each letter is a color. "." is empty.
  var COLORS = {
    h: "#15110e", // hair
    y: "#FFC72C", // gold headband and waistband
    s: "#8a5a3b", // skin
    d: "#6b4329", // skin shadow
    e: "#0b0b0b", // eye
    w: "#ffffff", // white (shoe, glove cuff)
    b: "#7BAFD4", // light blue trunks
    n: "#003057", // navy trunk stripe
    k: "#1d1d1d", // shoes
    r: "#e5484d", // gloves
    R: "#b8343a"  // glove shadow
  };
  var BODY = [
    "......hhhhh.....",
    ".....hhhhhhh....",
    ".....yyyyyyy....",
    ".....sesssss....",
    ".....sssssss....",
    "......sssssd....",
    ".......sss......",
    ".....ssssssss...",
    "....sssssssssd..",
    ".....ssssssss...",
    ".....sssssssd...",
    ".....yyyyyyyy...",
    ".....bbbnbbbb...",
    ".....bbbnbbbb...",
    ".....bbb..bbb...",
    ".....ss....ss...",
    ".....ss....ss...",
    ".....ss....ss...",
    "....kkk...kkk...",
    "...wkkk..wkkk..."
  ];
  // Lead (front) glove, held up near the face
  var LEAD = [
    { x: 1, y: 4, rows: ["rrr", "rrrR", "rrrR", ".ww"] },
  ];
  var LEAD_ARM = { x: 4, y: 7, w: 2, h: 1 };
  // Rear glove, a bit lower and behind
  var REAR = [
    { x: 3, y: 7, rows: ["rrr", "rrrR", "rrrR", ".ww"] },
  ];
  var REAR_ARM = { x: 6, y: 9, w: 2, h: 1 };

  function rects(map, ox, oy) {
    var out = "";
    for (var y = 0; y < map.length; y++) {
      for (var x = 0; x < map[y].length; x++) {
        var c = map[y][x];
        if (c !== "." && COLORS[c]) out += '<rect x="' + (x + ox) + '" y="' + (y + oy) + '" width="1" height="1" fill="' + COLORS[c] + '"/>';
      }
    }
    return out;
  }
  function glove(parts, arm) {
    var g = '<rect x="' + arm.x + '" y="' + arm.y + '" width="' + arm.w + '" height="' + arm.h + '" fill="' + COLORS.s + '"/>';
    parts.forEach(function (p) { g += rects(p.rows, p.x, p.y); });
    return g;
  }

  body.innerHTML =
    '<svg viewBox="-2 0 18 21" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Mini Monarch, a pixel boxer">' +
      '<ellipse class="shadow" cx="8" cy="20.4" rx="5" ry=".6" fill="rgba(0,0,0,.35)"/>' +
      '<g class="bob">' +
        '<g class="rear">' + glove(REAR, REAR_ARM) + "</g>" +
        rects(BODY, 0, 0) +
        '<g class="lead">' + glove(LEAD, LEAD_ARM) + "</g>" +
      "</g>" +
    "</svg>";

  // ---- Show / hide button (remembered in this browser) ----
  var hidden = false;
  try { hidden = localStorage.getItem("monarchHidden") === "1"; } catch (e) {}
  function applyHidden() {
    root.classList.toggle("hidden", hidden);
    toggle.textContent = hidden ? "Show boxer" : "Hide boxer";
  }
  applyHidden();
  toggle.addEventListener("click", function () {
    hidden = !hidden;
    try { localStorage.setItem("monarchHidden", hidden ? "1" : "0"); } catch (e) {}
    applyHidden();
    if (!hidden) say(LINES.top);
  });

  // ---- Talking ----
  var bubbleTimer;
  function say(text, ms) {
    if (!text || hidden) return;
    bubble.textContent = text;
    bubble.classList.add("show");
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(function () { bubble.classList.remove("show"); }, ms || 3200);
  }

  // ---- Punching ----
  var punching = false;
  function combo(then) {
    if (reduceMotion || punching) { if (then) then(); return; }
    punching = true;
    root.classList.add("jab");
    setTimeout(function () { root.classList.remove("jab"); root.classList.add("cross"); }, 160);
    setTimeout(function () { root.classList.remove("cross"); punching = false; if (then) then(); }, 340);
  }

  body.addEventListener("click", function () {
    var c = LINES.clicks || [];
    combo();
    if (c.length) say(c[Math.floor(Math.random() * c.length)], 2200);
  });

  // ---- Follow the scroll ----
  var sections = Array.prototype.slice.call(document.querySelectorAll("[data-section]"));
  var current = null;
  var moveTimer;

  function update() {
    var doc = document.documentElement;
    var max = Math.max(1, doc.scrollHeight - window.innerHeight);
    var progress = Math.min(1, Math.max(0, window.scrollY / max));
    var topMin = 84, topMax = window.innerHeight - 140;
    root.style.top = Math.round(topMin + progress * (topMax - topMin)) + "px";

    // which section is in the middle of the screen?
    var found = sections[0];
    sections.forEach(function (s) {
      if (s.getBoundingClientRect().top < window.innerHeight * 0.5) found = s;
    });
    // at the very bottom, always count it as contact
    if (progress > 0.985) found = sections[sections.length - 1];
    var name = found && found.getAttribute("data-section");
    if (name !== current) {
      var first = current === null;
      current = name;
      root.classList.toggle("point", name === "contact");
      if (!first) combo(function () { if (current === name) say(LINES[name]); });
    }
  }

  window.addEventListener("scroll", function () {
    root.classList.add("moving");
    clearTimeout(moveTimer);
    moveTimer = setTimeout(function () { root.classList.remove("moving"); }, 200);
    update();
  }, { passive: true });
  window.addEventListener("resize", update);

  update();
  setTimeout(function () { say(LINES.top, 3600); }, 1200);
})();
