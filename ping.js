// Ping: a glowing data packet that travels down a network line as you scroll.
// Each section is a node on the line. When the packet reaches the Contact
// node, it shows "connection established". Click a node to jump there.
(function () {
  "use strict";
  var LINES = (window.SITE && window.SITE.ping) || {};
  var root = document.getElementById("ping");
  var toggle = document.getElementById("ping-toggle");
  if (!root) return;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) root.classList.add("still");

  var sections = Array.prototype.slice.call(document.querySelectorAll("[data-section]"));
  var NAMES = { top: "Top", resume: "Resume", about: "About", projects: "Projects",
    certifications: "Certifications", experience: "Experience", leadership: "Leadership",
    galleries: "Beyond the classroom", contact: "Contact" };

  // ---- Build the line, the nodes, and the packet ----
  var rail = document.createElement("div");
  rail.className = "ping-rail";
  rail.innerHTML = '<span class="ping-fill" id="ping-fill"></span>';
  var nodes = sections.map(function (s, i) {
    var name = s.getAttribute("data-section");
    var b = document.createElement("button");
    b.type = "button";
    b.className = "ping-node";
    b.setAttribute("aria-label", "Go to " + (NAMES[name] || name));
    b.innerHTML = '<span class="ping-label">' + (NAMES[name] || name) + "</span>";
    b.style.top = (sections.length > 1 ? (i / (sections.length - 1)) * 100 : 0) + "%";
    b.addEventListener("click", function () {
      if (name === "top") window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      else s.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    });
    rail.appendChild(b);
    return b;
  });
  var packet = document.createElement("div");
  packet.className = "ping-packet";
  packet.innerHTML = '<span class="ping-dot"></span><span class="ping-tag" id="ping-tag"></span>';
  rail.appendChild(packet);
  root.appendChild(rail);
  var fill = rail.querySelector(".ping-fill");
  var tag = packet.querySelector(".ping-tag");

  // ---- Show / hide button (remembered in this browser) ----
  var hidden = false;
  try { hidden = localStorage.getItem("pingHidden") === "1"; } catch (e) {}
  function applyHidden() {
    root.classList.toggle("hidden", hidden);
    toggle.textContent = hidden ? "Show Ping" : "Hide Ping";
  }
  applyHidden();
  toggle.addEventListener("click", function () {
    hidden = !hidden;
    try { localStorage.setItem("pingHidden", hidden ? "1" : "0"); } catch (e) {}
    applyHidden();
  });

  // ---- The little status message next to the packet ----
  var tagTimer;
  function say(text, stay) {
    if (!text) return;
    tag.textContent = text;
    tag.classList.add("show");
    clearTimeout(tagTimer);
    if (!stay) tagTimer = setTimeout(function () { tag.classList.remove("show"); }, 2600);
  }

  // ---- Move the packet with the scroll ----
  var current = null;
  var target = 0, shown = 0, raf = null;

  function measure() {
    var doc = document.documentElement;
    var max = Math.max(1, doc.scrollHeight - window.innerHeight);
    var mid = window.scrollY + window.innerHeight * 0.5;
    var idx = 0;
    for (var i = 0; i < sections.length; i++) {
      var top = sections[i].getBoundingClientRect().top + window.scrollY;
      if (top <= mid) idx = i;
    }
    var frac = 0;
    if (idx < sections.length - 1) {
      var a = sections[idx].getBoundingClientRect().top + window.scrollY;
      var b = sections[idx + 1].getBoundingClientRect().top + window.scrollY;
      frac = Math.min(1, Math.max(0, (mid - a) / Math.max(1, b - a)));
    }
    if (window.scrollY >= max - 4) { idx = sections.length - 1; frac = 0; }
    var steps = Math.max(1, sections.length - 1);
    target = Math.min(1, (idx + frac) / steps);

    nodes.forEach(function (n, i) {
      n.classList.toggle("passed", i <= idx);
      n.classList.toggle("active", i === idx);
    });

    var name = sections[idx].getAttribute("data-section");
    if (name !== current) {
      var first = current === null;
      current = name;
      var done = name === "contact";
      root.classList.toggle("connected", done);
      if (done) say(LINES.contact || "Connection established", true);
      else if (!first) say(LINES[name]);
      else tag.classList.remove("show");
    }
    if (!raf) raf = requestAnimationFrame(step);
  }

  function step() {
    raf = null;
    shown = reduceMotion ? target : shown + (target - shown) * 0.18;
    if (Math.abs(target - shown) < 0.0005) shown = target;
    var pct = (shown * 100).toFixed(3) + "%";
    packet.style.top = pct;
    fill.style.height = pct;
    root.classList.toggle("moving", shown !== target);
    if (shown !== target) raf = requestAnimationFrame(step);
  }

  window.addEventListener("scroll", measure, { passive: true });
  window.addEventListener("resize", measure);
  window.addEventListener("load", measure);
  measure();
  setTimeout(function () { if (current === "top") say(LINES.top); }, 1200);
})();
