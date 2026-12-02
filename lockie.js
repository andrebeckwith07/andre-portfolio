// Lockie: a little padlock robot that follows you down the page.
// His eyes follow your mouse (or your finger on a phone), he holds a
// different prop in each section, and his lock pops open at Contact.
(function () {
  "use strict";
  var LINES = (window.SITE && window.SITE.lockie) || {};
  var root = document.getElementById("lockie");
  var bot = document.getElementById("lockie-bot");
  var bubble = document.getElementById("lockie-bubble");
  var toggle = document.getElementById("lockie-toggle");
  if (!root) return;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) root.classList.add("still");

  var NAVY = "#0b1830", GOLD = "#FFC72C", BLUE = "#7BAFD4", LIGHT = "#edf2f9", STEEL = "#b8c7d9";

  // ---- Props he holds in his left hand, one per section ----
  var PROPS = {
    resume:
      '<rect x="-17" y="40" width="15" height="19" rx="2" fill="' + LIGHT + '"/>' +
      '<path d="M-14 45h9M-14 49h9M-14 53h6" stroke="' + BLUE + '" stroke-width="1.6" stroke-linecap="round"/>',
    about:
      '<rect x="-18" y="41" width="17" height="13" rx="2.5" fill="' + LIGHT + '"/>' +
      '<circle cx="-13" cy="47" r="2.6" fill="' + BLUE + '"/>' +
      '<path d="M-8 45.5h5M-8 49h4" stroke="' + NAVY + '" stroke-width="1.4" stroke-linecap="round"/>',
    projects:
      '<path d="M-6 57 L-14 46" stroke="' + STEEL + '" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M-17.5 41.5a5 5 0 1 0 6.5 6.5l-2.6-.6-1.6-2.4.6-2.6z" fill="' + STEEL + '"/>',
    certifications:
      '<path d="M-14 38l3 8 3-8" fill="' + BLUE + '"/>' +
      '<circle cx="-11" cy="50" r="6" fill="' + GOLD + '" stroke="#c99a12" stroke-width="1.4"/>' +
      '<path d="M-13.4 50l1.7 1.7 3.2-3.4" stroke="' + NAVY + '" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    experience:
      '<rect x="-19" y="45" width="18" height="13" rx="2.5" fill="#8a5a3b"/>' +
      '<path d="M-13 45v-2.5h6V45" stroke="#8a5a3b" stroke-width="1.8" fill="none"/>' +
      '<path d="M-19 50h18" stroke="#6b4329" stroke-width="1.4"/>',
    leadership:
      '<path d="M-6 60V36" stroke="' + STEEL + '" stroke-width="1.8" stroke-linecap="round"/>' +
      '<path d="M-6 37h-13l3 4.5-3 4.5h13z" fill="' + GOLD + '"/>',
    galleries:
      '<rect x="-20" y="43" width="19" height="13" rx="3" fill="' + STEEL + '"/>' +
      '<rect x="-16" y="40.5" width="6" height="3" rx="1" fill="' + STEEL + '"/>' +
      '<circle cx="-10.5" cy="49.5" r="4" fill="' + NAVY + '"/><circle cx="-10.5" cy="49.5" r="1.8" fill="' + BLUE + '"/>',
    contact:
      '<rect x="-20" y="42" width="19" height="14" rx="2" fill="' + LIGHT + '"/>' +
      '<path d="M-20 43l9.5 7 9.5-7" stroke="' + BLUE + '" stroke-width="1.6" fill="none" stroke-linejoin="round"/>'
  };
  var propsSvg = "";
  Object.keys(PROPS).forEach(function (k) { propsSvg += '<g class="prop" data-prop="' + k + '">' + PROPS[k] + "</g>"; });

  bot.innerHTML =
    '<svg viewBox="-22 0 86 86" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Lockie, a padlock robot">' +
      '<ellipse class="shadow" cx="32" cy="83" rx="18" ry="2" fill="rgba(0,0,0,.35)"/>' +
      '<g class="bob">' +
        // shackle (the top of the lock); it swings open at Contact
        '<path class="shackle" d="M20 34V22a12 12 0 0 1 24 0v12" stroke="' + STEEL + '" stroke-width="6" fill="none" stroke-linecap="round"/>' +
        // feet
        '<rect x="17" y="72" width="9" height="6" rx="2" fill="' + NAVY + '" stroke="' + BLUE + '" stroke-width="1.2"/>' +
        '<rect x="38" y="72" width="9" height="6" rx="2" fill="' + NAVY + '" stroke="' + BLUE + '" stroke-width="1.2"/>' +
        // arms: the left one holds the prop
        '<path class="arm-left" d="M9 52 Q2 52 -3 50" stroke="' + GOLD + '" stroke-width="4" fill="none" stroke-linecap="round"/>' +
        '<path d="M55 50 Q62 54 61 60" stroke="' + GOLD + '" stroke-width="4" fill="none" stroke-linecap="round"/>' +
        '<g class="props">' + propsSvg + "</g>" +
        // body
        '<rect x="8" y="30" width="48" height="44" rx="11" fill="' + GOLD + '"/>' +
        '<rect x="8" y="64" width="48" height="10" rx="5" fill="#e0ae1f"/>' +
        // face screen
        '<rect x="14" y="36" width="36" height="22" rx="7" fill="' + NAVY + '"/>' +
        '<g class="eyes">' +
          '<circle cx="24" cy="46" r="5.2" fill="' + LIGHT + '"/><circle cx="40" cy="46" r="5.2" fill="' + LIGHT + '"/>' +
          '<g class="pupils"><circle cx="24" cy="46" r="2.5" fill="' + NAVY + '"/><circle cx="40" cy="46" r="2.5" fill="' + NAVY + '"/></g>' +
        "</g>" +
        '<path class="mouth" d="M28.5 53.5q3.5 2.6 7 0" stroke="' + BLUE + '" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
        // keyhole
        '<circle cx="32" cy="64" r="2.6" fill="' + NAVY + '"/><path d="M30.8 65h2.4l.8 5h-4z" fill="' + NAVY + '"/>' +
      "</g>" +
    "</svg>";

  var svg = bot.querySelector("svg");
  var pupils = bot.querySelector(".pupils");
  var props = Array.prototype.slice.call(bot.querySelectorAll(".prop"));

  // ---- Show / hide button (remembered in this browser) ----
  var hidden = false;
  try { hidden = localStorage.getItem("lockieHidden") === "1"; } catch (e) {}
  function applyHidden() {
    root.classList.toggle("hidden", hidden);
    toggle.textContent = hidden ? "Show Lockie" : "Hide Lockie";
  }
  applyHidden();
  toggle.addEventListener("click", function () {
    hidden = !hidden;
    try { localStorage.setItem("lockieHidden", hidden ? "1" : "0"); } catch (e) {}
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

  // ---- Eyes follow the mouse or your finger ----
  function lookAt(x, y) {
    var r = svg.getBoundingClientRect();
    if (!r.width) return;
    // middle of the face, in screen pixels
    var cx = r.left + r.width * ((32 + 22) / 86), cy = r.top + r.height * (46 / 86);
    var dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy) || 1;
    var reach = Math.min(1, d / 120) * 2.4;
    pupils.setAttribute("transform", "translate(" + (dx / d * reach).toFixed(2) + " " + (dy / d * reach).toFixed(2) + ")");
  }
  window.addEventListener("mousemove", function (e) { lookAt(e.clientX, e.clientY); }, { passive: true });
  window.addEventListener("touchstart", function (e) {
    var t = e.touches[0]; if (t) lookAt(t.clientX, t.clientY);
  }, { passive: true });

  // ---- Blink every few seconds ----
  if (!reduceMotion) {
    (function blink() {
      setTimeout(function () {
        root.classList.add("blink");
        setTimeout(function () { root.classList.remove("blink"); blink(); }, 140);
      }, 2800 + Math.random() * 3200);
    })();
  }

  // ---- Click him for a security tip ----
  bot.addEventListener("click", function () {
    var c = LINES.clicks || [];
    if (!reduceMotion) {
      root.classList.remove("wiggle"); void root.offsetWidth; root.classList.add("wiggle");
    }
    if (c.length) say(c[Math.floor(Math.random() * c.length)], 2400);
  });

  // ---- Follow the scroll and swap props ----
  var sections = Array.prototype.slice.call(document.querySelectorAll("[data-section]"));
  var current = null, lastY = window.scrollY, moveTimer;

  function setProp(name) {
    props.forEach(function (p) { p.classList.toggle("on", p.getAttribute("data-prop") === name); });
  }

  function update() {
    var doc = document.documentElement;
    var max = Math.max(1, doc.scrollHeight - window.innerHeight);
    var progress = Math.min(1, Math.max(0, window.scrollY / max));
    var topMin = 92, topMax = window.innerHeight - 160;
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
      setProp(name);
      root.classList.toggle("unlocked", name === "contact");
      if (!first) say(LINES[name]);
    }
  }

  window.addEventListener("scroll", function () {
    // on phones there's no mouse, so he looks the way you scroll
    var dy = window.scrollY - lastY; lastY = window.scrollY;
    if (!window.matchMedia("(hover: hover)").matches) {
      pupils.setAttribute("transform", "translate(0 " + (dy > 0 ? 2 : dy < 0 ? -2 : 0) + ")");
    }
    root.classList.add("moving");
    clearTimeout(moveTimer);
    moveTimer = setTimeout(function () { root.classList.remove("moving"); }, 220);
    update();
  }, { passive: true });
  window.addEventListener("resize", update);

  update();
  setTimeout(function () { if (current === "top") say(LINES.top, 3600); }, 1200);
})();
