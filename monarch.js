// Mini Monarch: a little boxer who follows you down the page.
// Comic-book style: bold outlines, he bounces on his toes like a real
// boxer, and throws snappy jab-cross combos with speed lines and a POW
// when you reach a new section. His lines come from content.js.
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

  // ---- On computers (wide screen + mouse) the AI robot from robot.js takes
  // his place. Phones and tablets keep the boxer. If the robot can't load,
  // the boxer shows up instead.
  var ROBOT_SCREEN = "(min-width: 981px) and (hover: hover) and (pointer: fine)";
  var robotMode = false, waiting = false;
  if (window.matchMedia(ROBOT_SCREEN).matches && "noModule" in HTMLScriptElement.prototype) {
    waiting = true;
    root.dataset.robot = "want";
    root.classList.add("robot-wait");
    window.addEventListener("robot:ready", function () { settle(true); }, { once: true });
    window.addEventListener("robot:fail", function () { settle(false); }, { once: true });
    setTimeout(function () { settle(false); }, 9000);
  }
  function settle(isRobot) {
    if (!waiting) return;
    waiting = false;
    root.dataset.robot = isRobot ? "on" : "off";
    root.classList.remove("robot-wait");
    if (isRobot) {
      robotMode = true;
      root.classList.add("is-robot");
      if (window.SITE && window.SITE.robot) LINES = window.SITE.robot;
    }
    applyHidden();
    update();
    say(LINES[current] || LINES.top, 3600);
  }

  var C = {
    ink: "#0d1424",                          // the comic outline color
    skin: "#b5753f", skinShade: "#965c2e",   // caramel
    hair: "#1d130e",
    navy: "#003057", blue: "#7BAFD4", gold: "#FFC72C",
    red: "#e0353b", redShade: "#b5262c", white: "#f7f9fc",
    shoe: "#f7f9fc"
  };
  var O = ' stroke="' + C.ink + '" stroke-width="1.8" stroke-linejoin="round"';

  // He faces left, toward the page. Shoulders stay put; gloves move.
  var SHOULDER = { lead: { x: 41, y: 57 }, rear: { x: 57, y: 57 } };
  var POSES = {
    guard: { lead: { x: 31, y: 45 }, rear: { x: 39, y: 52 } },
    jab:   { lead: { x: 3,  y: 45 }, rear: { x: 39, y: 52 } },
    cross: { lead: { x: 33, y: 50 }, rear: { x: 4,  y: 47 } },
    point: { lead: { x: 12, y: 66 }, rear: { x: 39, y: 52 } }
  };

  function glove(id, fill) {
    return '<g id="' + id + '">' +
      '<circle r="8.6" fill="' + fill + '"' + O + '/>' +
      '<path d="M-4.5 -4a5 5 0 0 1 4.5 -2.6" stroke="#ffb3b5" stroke-width="1.7" fill="none" stroke-linecap="round"/>' +
      // white cuff and a white stripe
      '<path d="M4.2 -7.4a8.6 8.6 0 0 1 0 14.8" stroke="' + C.ink + '" stroke-width="5.4" fill="none" stroke-linecap="round"/>' +
      '<path d="M4.2 -7.4a8.6 8.6 0 0 1 0 14.8" stroke="' + C.white + '" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
      '<path d="M-1 -8.2v16.4" stroke="' + C.white + '" stroke-width="1.6" stroke-linecap="round"/>' +
    "</g>";
  }
  function armPaths(side, color) {
    return '<path id="mm-' + side + '-arm-o" stroke="' + C.ink + '" stroke-width="10.6" fill="none" stroke-linecap="round"/>' +
           '<path id="mm-' + side + '-arm" stroke="' + color + '" stroke-width="7" fill="none" stroke-linecap="round"/>';
  }

  body.innerHTML =
    '<svg viewBox="-12 0 88 114" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Mini Monarch, a comic-style boxer">' +
      '<ellipse class="shadow" cx="48" cy="109" rx="17" ry="2.8" fill="rgba(0,0,0,.35)"/>' +
      '<g class="bob">' +
        // rear arm (behind the body)
        armPaths("rear", C.skinShade) + glove("mm-rear-glove", C.redShade) +
        // legs and boxing boots
        '<rect x="38" y="84" width="9" height="19" rx="4.5" fill="' + C.skinShade + '"' + O + '/>' +
        '<rect x="50" y="84" width="9" height="19" rx="4.5" fill="' + C.skin + '"' + O + '/>' +
        '<path d="M34 99h13v8h-15q0-6 2-8z" fill="' + C.shoe + '"' + O + '/>' +
        '<path d="M47 99h13v8h-15q0-6 2-8z" fill="' + C.shoe + '"' + O + '/>' +
        '<path d="M35 102h11M48 102h11" stroke="' + C.red + '" stroke-width="1.6"/>' +
        // torso
        '<rect x="35" y="47" width="28" height="34" rx="13" fill="' + C.skin + '"' + O + '/>' +
        '<path d="M41 61q8 4 16 0M49 64v8" stroke="' + C.skinShade + '" stroke-width="1.5" fill="none" stroke-linecap="round"/>' +
        // trunks
        '<path d="M34 74h30v10q0 8-7 8h-5l-3-6-3 6h-5q-7 0-7-8z" fill="' + C.navy + '"' + O + '/>' +
        '<rect x="34" y="72" width="30" height="5" rx="2.5" fill="' + C.gold + '"' + O + '/>' +
        '<path d="M58 78v12" stroke="' + C.blue + '" stroke-width="2.2" stroke-linecap="round"/>' +
        // neck and head
        '<rect x="44" y="39" width="10" height="11" rx="4" fill="' + C.skinShade + '"' + O + '/>' +
        '<circle cx="48" cy="30" r="15" fill="' + C.skin + '"' + O + '/>' +
        '<ellipse cx="57" cy="31" rx="2.3" ry="3.2" fill="' + C.skin + '"' + O + '/><path d="M57.4 29.6q-1 1.4 0 2.8" stroke="' + C.skinShade + '" stroke-width="1.2" fill="none"/>' +
        // hair: short curls on top
        '<g fill="' + C.hair + '"' + O + '>' +
          '<path d="M33.4 28.5Q33 14 48 13.6Q62.5 13.6 63.2 28.5Q61 22 55 21Q48 23.5 40 21.6Q35 23 33.4 28.5Z"/>' +
          '<circle cx="38" cy="18.5" r="3.4"/><circle cx="44" cy="15.2" r="3.6"/><circle cx="51" cy="14.6" r="3.6"/><circle cx="57.5" cy="17.4" r="3.4"/><circle cx="61.2" cy="22.5" r="2.8"/>' +
        "</g>" +
        // face (looking left), with a focused fighter brow
        '<path class="brow" d="M36 26.2l6.2 1.2" stroke="' + C.hair + '" stroke-width="2" fill="none" stroke-linecap="round"/>' +
        '<g class="eye"><ellipse cx="39.5" cy="30.6" rx="1.9" ry="2.3" fill="' + C.ink + '"/><circle cx="38.9" cy="29.9" r=".6" fill="#fff"/></g>' +
        '<path d="M33.2 32.5q-1.5 1.6.3 2.6" stroke="' + C.skinShade + '" stroke-width="1.5" fill="none" stroke-linecap="round"/>' +
        '<path class="mouth" d="M36 37.6q3 1.4 6-.2" stroke="#5a3019" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
        // lead arm (in front)
        armPaths("lead", C.skin) + glove("mm-lead-glove", C.red) +
        // speed lines and the POW burst
        '<g id="mm-speed" class="speed" stroke="' + C.white + '" stroke-width="1.6" stroke-linecap="round">' +
          '<path d="M10 -5h9"/><path d="M12 0h12"/><path d="M10 5h9"/></g>' +
        '<g id="mm-pow" class="pow"><path d="M0-11l3 6 7-3-3 7 7 2-7 3 3 7-7-3-3 6-3-6-7 3 3-7-7-3 7-2-3-7 7 3z" fill="' + C.gold + '" stroke="' + C.ink + '" stroke-width="1.6" stroke-linejoin="round"/>' +
          '<text y="2.6" text-anchor="middle" font-family="Schibsted Grotesk, Arial Black, sans-serif" font-weight="800" font-size="6.5" fill="' + C.red + '">POW</text></g>' +
      "</g>" +
    "</svg>";

  function $(id) { return document.getElementById(id); }
  var el = {
    leadArm: $("mm-lead-arm"), leadArmO: $("mm-lead-arm-o"), leadGlove: $("mm-lead-glove"),
    rearArm: $("mm-rear-arm"), rearArmO: $("mm-rear-arm-o"), rearGlove: $("mm-rear-glove"),
    speed: $("mm-speed"), pow: $("mm-pow")
  };

  // ---- Arm movement: quick and snappy out, quick back ----
  var pose = JSON.parse(JSON.stringify(POSES.guard));
  var from = null, to = POSES.guard, t0 = 0, dur = 1;
  function easeOutExpo(t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); }
  function easeOutQuad(t) { return 1 - (1 - t) * (1 - t); }
  var ease = easeOutExpo;

  function arm(path, outline, glove, s, g) {
    var mx = (s.x + g.x) / 2, my = (s.y + g.y) / 2 + 6;
    var d = "M" + s.x + " " + s.y + " Q" + mx.toFixed(1) + " " + my.toFixed(1) + " " + g.x.toFixed(1) + " " + g.y.toFixed(1);
    path.setAttribute("d", d); outline.setAttribute("d", d);
    glove.setAttribute("transform", "translate(" + g.x.toFixed(1) + " " + g.y.toFixed(1) + ")");
  }
  function draw(b) {
    b = b || 0;
    var lead = { x: pose.lead.x, y: pose.lead.y + b }, rear = { x: pose.rear.x, y: pose.rear.y + b };
    arm(el.rearArm, el.rearArmO, el.rearGlove, SHOULDER.rear, rear);
    arm(el.leadArm, el.leadArmO, el.leadGlove, SHOULDER.lead, lead);
    // speed lines trail behind whichever glove is out
    var out = lead.x < rear.x ? lead : rear;
    el.speed.setAttribute("transform", "translate(" + out.x.toFixed(1) + " " + out.y.toFixed(1) + ")");
    el.speed.style.opacity = out.x < 16 && from ? 1 : 0;
  }
  function moveTo(name, ms, easing) {
    from = JSON.parse(JSON.stringify(pose)); to = POSES[name]; t0 = performance.now(); dur = ms; ease = easing || easeOutExpo;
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
    // gloves move with his bounce
    draw(Math.max(0, Math.sin(now / 550 * Math.PI * 2)) * 1.4);
    requestAnimationFrame(frame);
  }
  draw(0);
  if (!reduceMotion) requestAnimationFrame(frame);

  function pow(where) {
    if (reduceMotion) return;
    el.pow.setAttribute("transform", "translate(" + (where.x - 6) + " " + where.y + ")");
    root.classList.remove("hit"); void root.offsetWidth; root.classList.add("hit");
  }

  // ---- Show / hide button (remembered in this browser) ----
  var hidden = false;
  try { hidden = localStorage.getItem("monarchHidden") === "1"; } catch (e) {}
  function applyHidden() {
    root.classList.toggle("hidden", hidden);
    var who = robotMode ? "robot" : "boxer";
    toggle.textContent = (hidden ? "Show " : "Hide ") + who;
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

  // ---- Punching: a snappy jab, then a cross, with a POW on the cross ----
  var punching = false, resting = "guard";
  function combo(then) {
    if (reduceMotion) { moveTo(resting, 1); if (then) then(); return; }
    if (punching) { if (then) then(); return; }
    punching = true;
    root.classList.add("punching");
    moveTo("jab", 110);
    setTimeout(function () { moveTo("guard", 150, easeOutQuad); }, 170);
    setTimeout(function () { moveTo("cross", 120); }, 330);
    setTimeout(function () { pow(POSES.cross.rear); }, 400);
    setTimeout(function () { moveTo(resting, 220, easeOutQuad); }, 520);
    setTimeout(function () {
      punching = false; root.classList.remove("punching");
      // if he reached a new section mid-combo, settle into the right pose
      if (to !== POSES[resting]) moveTo(resting, 240, easeOutQuad);
      if (then) then();
    }, 760);
  }

  body.addEventListener("click", function () {
    var c = LINES.clicks || [];
    combo();
    window.dispatchEvent(new CustomEvent("monarch:poke"));
    if (c.length) say(c[Math.floor(Math.random() * c.length)], 2200);
  });

  // ---- Follow the scroll ----
  var sections = Array.prototype.slice.call(document.querySelectorAll("[data-section]"));
  var current = null;

  function update() {
    var doc = document.documentElement;
    var max = Math.max(1, doc.scrollHeight - window.innerHeight);
    var progress = Math.min(1, Math.max(0, window.scrollY / max));
    if (robotMode) placeRobot(progress);
    else {
      var topMin = 90, topMax = window.innerHeight - 170;
      root.style.top = Math.round(topMin + progress * (topMax - topMin)) + "px";
    }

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
      else {
        window.dispatchEvent(new CustomEvent("monarch:combo"));
        combo(function () { if (current === name) say(LINES[name]); });
      }
    }
  }

  // The robot sits big in the empty space right of the photo at the top,
  // then shrinks into the corner and follows you down the page.
  var COMPACT = 104;
  function placeRobot(progress) {
    var frame = document.querySelector(".portrait-frame");
    var fr = frame ? frame.getBoundingClientRect() : null;
    var frameRight = fr ? fr.right : window.innerWidth - 180;
    var gutter = window.innerWidth - frameRight;
    var w = Math.round(Math.max(120, Math.min(230, gutter - 20)));
    root.style.setProperty("--rw", w + "px");
    var compact = window.scrollY > window.innerHeight * 0.45;
    root.classList.toggle("compact", compact);
    var scale = compact ? COMPACT / w : 1;
    root.style.setProperty("--rs", scale.toFixed(3));
    if (compact) {
      var h = COMPACT * 1.3;
      var topMin = 90, topMax = window.innerHeight - h - 64;
      root.style.top = Math.round(topMin + progress * (topMax - topMin)) + "px";
      root.style.right = "16px";
    } else {
      var heroTop = fr ? fr.top + window.scrollY : 140;
      root.style.top = Math.round(Math.max(90, heroTop)) + "px";
      root.style.right = Math.round(Math.max(8, (gutter - w) / 2)) + "px";
    }
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);

  update();
  setTimeout(function () { if (!waiting && current === "top") say(LINES.top, 3600); }, 1200);
})();
