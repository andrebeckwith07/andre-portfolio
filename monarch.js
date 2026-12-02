// Mini Monarch: a little boxer who follows you down the page.
// He floats down the right side as you scroll, throws a soft jab-cross
// when you reach a new section, and says the lines from content.js.
(function () {
  "use strict";
  var LINES = (window.SITE && window.SITE.monarch) || {};
  var root = document.getElementById("monarch");
  var body = document.getElementById("monarch-body");
  var bubble = document.getElementById("monarch-bubble");
  var toggle = document.getElementById("monarch-toggle");
  if (!root) return;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) root.classList.add("still");

  var C = {
    skin: "#d9a678", skinShade: "#c48d60", hair: "#241812",
    navy: "#003057", blue: "#7BAFD4", gold: "#FFC72C", goldShade: "#e3a91a",
    white: "#f4f7fb", shoe: "#dfe7f1"
  };

  // He faces left, toward the page. Shoulders stay put; gloves move.
  var SHOULDER = { lead: { x: 41, y: 57 }, rear: { x: 57, y: 57 } };
  var POSES = {
    guard: { lead: { x: 31, y: 45 }, rear: { x: 39, y: 52 } },
    jab:   { lead: { x: 5,  y: 45 }, rear: { x: 39, y: 52 } },
    cross: { lead: { x: 33, y: 50 }, rear: { x: 7,  y: 47 } },
    point: { lead: { x: 12, y: 66 }, rear: { x: 39, y: 52 } }
  };

  body.innerHTML =
    '<svg viewBox="-6 0 82 112" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Mini Monarch, a cartoon boxer">' +
      '<ellipse class="shadow" cx="48" cy="108" rx="17" ry="2.6" fill="rgba(0,0,0,.3)"/>' +
      '<g class="bob">' +
        // rear arm (behind the body)
        '<path id="mm-rear-arm" stroke="' + C.skinShade + '" stroke-width="7.5" fill="none" stroke-linecap="round"/>' +
        '<g id="mm-rear-glove"><circle r="8.2" fill="' + C.goldShade + '"/><path d="M3.5 -6.5a8 8 0 0 1 0 13" stroke="' + C.white + '" stroke-width="3" fill="none" stroke-linecap="round"/></g>' +
        // legs and shoes
        '<rect x="38" y="84" width="9" height="20" rx="4.5" fill="' + C.skinShade + '"/>' +
        '<rect x="50" y="84" width="9" height="20" rx="4.5" fill="' + C.skin + '"/>' +
        '<rect x="33" y="100" width="15" height="7" rx="3.5" fill="' + C.shoe + '"/>' +
        '<rect x="46" y="100" width="15" height="7" rx="3.5" fill="' + C.shoe + '"/>' +
        '<rect x="33" y="105" width="15" height="2.6" rx="1.3" fill="' + C.blue + '"/>' +
        '<rect x="46" y="105" width="15" height="2.6" rx="1.3" fill="' + C.blue + '"/>' +
        // torso
        '<rect x="35" y="47" width="28" height="34" rx="13" fill="' + C.skin + '"/>' +
        '<path d="M41 62q8 4 16 0" stroke="' + C.skinShade + '" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".7"/>' +
        // trunks
        '<path d="M34 74h30v10q0 8-7 8h-5l-3-6-3 6h-5q-7 0-7-8z" fill="' + C.navy + '"/>' +
        '<rect x="34" y="72" width="30" height="5" rx="2.5" fill="' + C.gold + '"/>' +
        '<path d="M58 77v13" stroke="' + C.blue + '" stroke-width="2.2" stroke-linecap="round"/>' +
        // neck and head
        '<rect x="44" y="40" width="10" height="10" rx="4" fill="' + C.skinShade + '"/>' +
        '<circle cx="48" cy="30" r="15" fill="' + C.skin + '"/>' +
        '<ellipse cx="57.5" cy="31" rx="3" ry="4" fill="' + C.skinShade + '"/>' +
        // hair: short and curly on top
        '<path d="M33.4 28.5Q33 14 48 13.6Q62.5 13.6 63.2 28.5Q61 22 55 21Q48 23.5 40 21.6Q35 23 33.4 28.5Z" fill="' + C.hair + '"/>' +
        '<g fill="' + C.hair + '"><circle cx="38" cy="18.5" r="3.4"/><circle cx="44" cy="15.2" r="3.6"/><circle cx="51" cy="14.6" r="3.6"/><circle cx="57.5" cy="17.4" r="3.4"/><circle cx="61.2" cy="22.5" r="2.8"/></g>' +
        // face (looking left)
        '<path d="M36.5 26.6q3-1.6 6 0" stroke="' + C.hair + '" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
        '<g class="eye"><ellipse cx="39.5" cy="30.5" rx="1.8" ry="2.2" fill="' + C.hair + '"/><circle cx="38.9" cy="29.8" r=".6" fill="#fff"/></g>' +
        '<path d="M33.3 32.5q-1.4 1.6.3 2.6" stroke="' + C.skinShade + '" stroke-width="1.4" fill="none" stroke-linecap="round"/>' +
        '<path class="mouth" d="M36 37.6q3 1.8 6 .2" stroke="#7a4a32" stroke-width="1.5" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="44" cy="35" rx="2.4" ry="1.4" fill="#e58f7a" opacity=".35"/>' +
        // lead arm (in front)
        '<path id="mm-lead-arm" stroke="' + C.skin + '" stroke-width="7.5" fill="none" stroke-linecap="round"/>' +
        '<g id="mm-lead-glove"><circle r="8.8" fill="' + C.gold + '"/><path d="M3.8 -7a8.6 8.6 0 0 1 0 14" stroke="' + C.white + '" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M-4 -3.5a4.5 4.5 0 0 1 4 -2.5" stroke="#fff3c4" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".8"/></g>' +
      "</g>" +
    "</svg>";

  var el = {
    leadArm: document.getElementById("mm-lead-arm"), leadGlove: document.getElementById("mm-lead-glove"),
    rearArm: document.getElementById("mm-rear-arm"), rearGlove: document.getElementById("mm-rear-glove")
  };

  // ---- Smooth arm movement ----
  var pose = JSON.parse(JSON.stringify(POSES.guard));
  var from = null, to = POSES.guard, t0 = 0, dur = 1;
  function easeOutBack(t) { var c = 1.4; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  function easeInOut(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  var ease = easeOutBack;

  function arm(path, glove, s, g, side) {
    // a soft bend at the elbow
    var mx = (s.x + g.x) / 2, my = (s.y + g.y) / 2 + (side === "lead" ? 7 : 6);
    path.setAttribute("d", "M" + s.x + " " + s.y + " Q" + mx.toFixed(1) + " " + my.toFixed(1) + " " + g.x.toFixed(1) + " " + g.y.toFixed(1));
    glove.setAttribute("transform", "translate(" + g.x.toFixed(1) + " " + g.y.toFixed(1) + ")");
  }
  function draw(breath) {
    var b = breath || 0;
    arm(el.leadArm, el.leadGlove, SHOULDER.lead, { x: pose.lead.x, y: pose.lead.y + b }, "lead");
    arm(el.rearArm, el.rearGlove, SHOULDER.rear, { x: pose.rear.x, y: pose.rear.y + b * 0.7 }, "rear");
  }
  function moveTo(name, ms, easing) {
    from = JSON.parse(JSON.stringify(pose)); to = POSES[name]; t0 = performance.now(); dur = ms; ease = easing || easeOutBack;
    if (reduceMotion) { pose = JSON.parse(JSON.stringify(to)); from = null; draw(0); }
  }
  function frame(now) {
    if (from) {
      var t = Math.min(1, (now - t0) / dur), k = ease(t);
      ["lead", "rear"].forEach(function (h) {
        pose[h].x = from[h].x + (to[h].x - from[h].x) * k;
        pose[h].y = from[h].y + (to[h].y - from[h].y) * k;
      });
      if (t >= 1) from = null;
    }
    // gentle "breathing" bob of the gloves while in guard
    draw(Math.sin(now / 420) * 1.2);
    requestAnimationFrame(frame);
  }
  draw(0);
  if (!reduceMotion) requestAnimationFrame(frame);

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

  // ---- Punching: a soft jab, then a cross ----
  var punching = false, resting = "guard";
  function combo(then) {
    if (reduceMotion) { moveTo(resting, 1); if (then) then(); return; }
    if (punching) { if (then) then(); return; }
    punching = true;
    root.classList.add("punching");
    moveTo("jab", 190);
    setTimeout(function () { moveTo("guard", 220, easeInOut); }, 210);
    setTimeout(function () { moveTo("cross", 210); }, 400);
    setTimeout(function () { moveTo(resting, 320, easeInOut); }, 630);
    setTimeout(function () { punching = false; root.classList.remove("punching"); if (then) then(); }, 900);
  }

  body.addEventListener("click", function () {
    var c = LINES.clicks || [];
    combo();
    if (c.length) say(c[Math.floor(Math.random() * c.length)], 2200);
  });

  // ---- Follow the scroll ----
  var sections = Array.prototype.slice.call(document.querySelectorAll("[data-section]"));
  var current = null, moveTimer;

  function update() {
    var doc = document.documentElement;
    var max = Math.max(1, doc.scrollHeight - window.innerHeight);
    var progress = Math.min(1, Math.max(0, window.scrollY / max));
    var topMin = 90, topMax = window.innerHeight - 170;
    root.style.top = Math.round(topMin + progress * (topMax - topMin)) + "px";

    var found = sections[0];
    sections.forEach(function (s) {
      if (s.getBoundingClientRect().top < window.innerHeight * 0.5) found = s;
    });
    if (progress > 0.985) found = sections[sections.length - 1];
    var name = found && found.getAttribute("data-section");
    if (name !== current) {
      var first = current === null;
      current = name;
      resting = name === "contact" ? "point" : "guard";
      root.classList.toggle("at-contact", name === "contact");
      if (first) { if (resting !== "guard") moveTo(resting, 1); }
      else combo(function () { if (current === name) say(LINES[name]); });
    }
  }

  window.addEventListener("scroll", function () {
    root.classList.add("moving");
    clearTimeout(moveTimer);
    moveTimer = setTimeout(function () { root.classList.remove("moving"); }, 250);
    update();
  }, { passive: true });
  window.addEventListener("resize", update);

  update();
  setTimeout(function () { if (current === "top") say(LINES.top, 3600); }, 1200);
})();
