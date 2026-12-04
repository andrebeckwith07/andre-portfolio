// Builds the page from the text in content.js.
// You normally don't need to edit this file.
(function () {
  "use strict";
  var S = window.SITE;
  var $ = function (id) { return document.getElementById(id); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Escape text so it is always shown as plain text
  function esc(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function tagList(items) {
    return '<ul class="tags">' + items.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
  }
  function bullets(list) {
    return list.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("");
  }

  var ICONS = {
    email: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm9 7.2L4 7.3V17h16V7.3l-8 4.9zM5.2 7l6.8 4.2L18.8 7H5.2z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3V9.5zm7 0h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.1c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4V9.5z"/></svg>',
    github: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 2.9.8.1-.7.4-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5a3.9 3.9 0 0 1 1-2.7c-.1-.3-.5-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .6 1.4.2 2.4.1 2.7a3.9 3.9 0 0 1 1 2.7c0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/></svg>'
  };
  function socialLinks() {
    var L = S.links, out = [];
    if (L.email) out.push('<a href="mailto:' + esc(L.email) + '">' + ICONS.email + "Email</a>");
    if (L.linkedin) out.push('<a href="' + esc(L.linkedin) + '" target="_blank" rel="noopener">' + ICONS.linkedin + "LinkedIn</a>");
    if (L.github) out.push('<a href="' + esc(L.github) + '" target="_blank" rel="noopener">' + ICONS.github + "GitHub</a>");
    return out.join("");
  }

  // ---------- Hero ----------
  // The name is split into two lines that rise in one after the other
  var nameParts = S.name.split(" ");
  var nameLines = [nameParts[0], nameParts.slice(1).join(" ")];
  $("hero-name").innerHTML = nameLines.map(function (l, i) {
    return '<span class="line" aria-hidden="true"><span style="--i:' + i + '">' + esc(l) + "</span></span>";
  }).join("");
  $("hero-status").textContent = S.status || "";
  $("hero-intro").textContent = S.intro;
  $("headshot").src = S.headshot;
  $("portrait-cap").textContent = S.portraitCaption || "";
  $("hero-social").innerHTML = socialLinks();
  ["nav-linkedin", "hero-linkedin", "resume-linkedin"].forEach(function (id) {
    var a = $(id);
    if (!a) return;
    if (S.links.linkedin) a.href = S.links.linkedin; else a.remove();
  });
  if ($("nav-linkedin")) $("nav-linkedin").innerHTML = ICONS.linkedin;
  if (S.links.email) { $("nav-email").href = "mailto:" + S.links.email; $("nav-email").innerHTML = ICONS.email; } else { $("nav-email").remove(); }
  // Email and LinkedIn also show at the bottom of the phone menu
  $("menu-extra").innerHTML = socialLinks();

  // whoami: each title "decodes" out of random characters, holds, then the next one decodes
  var titles = S.whoami && S.whoami.length ? S.whoami : [S.role];
  var who = $("whoami");
  who.textContent = titles[0];
  if (!reduceMotion) {
    var glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+<>/";
    var ti = 0;
    var decode = function (word, done) {
      var frame = 0, total = 18;
      (function step() {
        frame++;
        var out = "";
        for (var i = 0; i < word.length; i++) {
          var settle = (i / word.length) * total * 0.7 + total * 0.3;
          out += (frame >= settle || word[i] === " ") ? word[i] : glyphs[(Math.random() * glyphs.length) | 0];
        }
        who.textContent = out;
        if (frame < total) setTimeout(step, 38); else { who.textContent = word; done(); }
      })();
    };
    setTimeout(function next() {
      ti = (ti + 1) % titles.length;
      decode(titles[ti], function () { setTimeout(next, 2400); });
    }, 3200);
  }

  // Stats that count up
  function fmt(n, s) {
    var d = s.decimals || 0;
    return n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }) + (s.suffix || "");
  }
  $("stats").innerHTML = S.stats.map(function (s, i) {
    var start = s.count !== undefined ? fmt(reduceMotion ? s.count : 0, s) : esc(s.value);
    var extra = "";
    if (s.meter) extra = '<span class="meter" style="--fill:' + Math.min(1, s.meter) + '"><i></i></span>';
    if (s.boxes) {
      for (var k = 0; k < s.boxes.total; k++) extra += '<i class="box' + (k < s.boxes.done ? " on" : "") + '"></i>';
      extra = '<span class="boxes">' + extra + "</span>";
    }
    return '<li><span class="k">' + esc(s.key || s.label) + '</span><span class="lead" aria-hidden="true"></span>' +
      '<span class="v"><b data-i="' + i + '">' + start + "</b>" + (s.after ? '<span class="after">' + esc(s.after) + "</span>" : "") + "</span>" +
      extra + "</li>";
  }).join("");
  function countUp() {
    if (reduceMotion) return;
    var t0 = null, dur = 1600;
    var els = document.querySelectorAll("#stats b");
    function frame(t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / dur);
      var ease = 1 - Math.pow(1 - p, 3);
      els.forEach(function (el) {
        var s = S.stats[+el.getAttribute("data-i")];
        if (s.count === undefined) return;
        var v = s.count * ease;
        if (!s.decimals) v = Math.round(v);
        el.textContent = fmt(v, s);
      });
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  if ("IntersectionObserver" in window) {
    var so = new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { so.disconnect(); $("stats").classList.add("live"); setTimeout(countUp, 250); }
    }, { threshold: 0.4 });
    so.observe($("stats"));
  } else { countUp(); }

  // ---------- Section headlines ----------
  var H = S.headings || {};
  Object.keys(H).forEach(function (k) { var el = $("h-" + k); if (el) el.textContent = H[k]; });

  // ---------- Phone menu ----------
  var menuBtn = $("menu-btn");
  function setMenu(open) {
    document.body.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  menuBtn.addEventListener("click", function () { setMenu(!document.body.classList.contains("menu-open")); });
  document.querySelectorAll(".nav-links a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  // Nav gets a solid background once you scroll past the top
  var nav = $("top-nav");
  function navState() { nav.classList.toggle("scrolled", window.scrollY > 24); }
  window.addEventListener("scroll", navState, { passive: true });
  navState();

  function chips(items, cls) {
    return items.map(function (t) { return '<li class="' + (cls || "") + '">' + esc(t) + "</li>"; }).join("");
  }

  // ---------- 01 About ----------
  var A = S.about;
  $("about-text").innerHTML = A.paragraphs.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
  $("focus").innerHTML = chips(A.focus || []);
  $("skills").innerHTML = A.skills.map(function (g) {
    return '<div class="skill-group"><h3 class="skill-label">' + esc(g.group) + '</h3><ul class="chips">' + chips(g.items) + "</ul></div>";
  }).join("");

  // ---------- Media viewer (videos and full-size images) ----------
  var media = [];
  var modal = $("video-modal"), player = $("video-player"), viewer = $("image-viewer");
  function closeMedia() {
    player.pause(); player.removeAttribute("src"); player.load();
    if (modal.open) modal.close();
  }
  function openMedia(m) {
    if (!modal.showModal) { window.open(m.src, "_blank"); return; }
    $("video-title").textContent = m.caption || m.label || "";
    if (m.type === "image") {
      player.style.display = "none"; viewer.style.display = "block";
      viewer.src = m.src; viewer.alt = m.caption || "";
      modal.showModal();
    } else {
      viewer.style.display = "none"; player.style.display = "block";
      player.src = m.src; if (m.poster) player.poster = m.poster;
      modal.showModal();
      player.play().catch(function () {});
    }
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-m]");
    if (t) { e.preventDefault(); openMedia(media[+t.getAttribute("data-m")]); }
  });
  $("video-close").addEventListener("click", closeMedia);
  modal.addEventListener("click", function (e) { if (e.target === modal) closeMedia(); });
  modal.addEventListener("close", function () { player.pause(); });

  // ---------- Resume card ----------
  if (S.resumeCard) {
    $("resume-title").textContent = S.resumeCard.title;
    $("resume-text").textContent = S.resumeCard.text;
    $("resume-preview").src = S.resumeCard.preview;
  }
  $("resume-download").href = S.resumeFile;

  // ---------- 02 Projects ----------
  $("project-list").innerHTML = S.projects.map(function (p, i) {
    return '<article class="project reveal' + (i === 0 ? " featured" : "") + (p.imageOnTop ? " on-top" : "") + '">' +
      '<div class="project-shot">' +
        '<div class="shot-bar" aria-hidden="true"><i></i><i></i><i></i><span>' + esc(p.window || p.title) + "</span></div>" +
        '<a class="shot-zoom" href="' + esc(p.image) + '" data-m="' + (media.push({ type: "image", src: p.image, caption: p.title }) - 1) + '" aria-label="See the full picture for ' + esc(p.title) + '">' +
        '<img loading="lazy" src="' + esc(p.image) + '" alt="' + esc(p.imageAlt || p.title) + '"' + (p.imageFocus ? ' style="object-position: ' + esc(p.imageFocus) + '"' : "") + "></a>" +
      "</div>" +
      '<div class="project-body">' +
        '<div class="project-meta"><span>' + esc(p.kind || "") + "</span><span>" + esc(p.date) + "</span></div>" +
        "<h3>" + esc(p.title) + "</h3>" +
        '<p class="summary">' + esc(p.summary) + "</p>" +
        '<details class="more"><summary>How I built it</summary>' +
          '<ul class="points">' + bullets(p.bullets) + "</ul>" +
          (p.limits ? '<p class="limits">' + esc(p.limits) + "</p>" : "") +
          (p.why ? '<p class="limits why">' + esc(p.why) + "</p>" : "") +
        "</details>" +
        '<div class="project-foot"><ul class="chips">' + chips(p.tags) + "</ul>" +
        (p.repo ? '<a class="text-link" href="' + esc(p.repo) + '" target="_blank" rel="noopener">View on GitHub <span class="arrow" aria-hidden="true"></span></a>' : "") +
        "</div>" +
      "</div></article>";
  }).join("");

  // ---------- 03 Certifications ----------
  var CHECK = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M4.8 8.2 7 10.4l4.3-4.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CLOCK = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 2.2"/><path d="M8 4.6V8l2.3 1.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  $("cert-list").innerHTML = S.certifications.map(function (c) {
    var earned = c.status === "earned";
    return '<div class="cert reveal ' + (earned ? "earned" : "progress") + '">' +
      '<span class="status">' + (earned ? CHECK : CLOCK) + (earned ? "Earned" : "In progress") + "</span>" +
      "<h3>" + esc(c.name) + "</h3>" +
      (c.note ? "<p>" + esc(c.note) + "</p>" : "") + "</div>";
  }).join("");
  if (S.training && S.training.length) {
    $("training").innerHTML = "<b>Training programs:</b> " + S.training.map(esc).join(" &middot; ");
  }

  // ---------- 04 Experience ----------
  $("experience-list").innerHTML = S.experience.map(function (j) {
    return '<div class="job reveal"><div class="when">' + esc(j.date) + (j.place ? "<small>" + esc(j.place) + "</small>" : "") + "</div>" +
      "<div><h3>" + esc(j.role) + (j.org ? " <span>" + esc(j.org) + "</span>" : "") + "</h3>" +
      "<ul>" + bullets(j.bullets) + "</ul></div></div>";
  }).join("");

  // ---------- 05 Leadership ----------
  $("leadership-list").innerHTML = S.leadership.map(function (l) {
    return '<div class="lead lead-card reveal">' +
      '<div class="lead-row"><h3>' + esc(l.role) + '</h3><span class="lead-date">' + esc(l.date) + "</span></div>" +
      (l.org || l.place ? '<p class="org-line">' + esc(l.org || "") + (l.org && l.place ? " &middot; " : "") + esc(l.place || "") + "</p>" : "") +
      "<ul>" + bullets(l.bullets) + "</ul>" +
      (l.link && l.link.url ? '<a class="text-link" href="' + esc(l.link.url) + '" target="_blank" rel="noopener">' + esc(l.link.label) + ' <span class="arrow" aria-hidden="true"></span></a>' : "") +
      "</div>";
  }).join("");
  $("honors").innerHTML = chips(A.honors);

  // ---------- Highlight cards (Salutatorian, Fox 5) ----------
  $("highlights").innerHTML = (S.highlights || []).map(function (h) {
    var vids = (h.videos || []).filter(function (v) { return v.src; }).map(function (v) {
      media.push({ type: "video", src: v.src, poster: v.poster, caption: v.label });
      return '<button class="video-thumb" type="button" data-m="' + (media.length - 1) + '">' +
        '<span class="thumb">' + (v.poster ? '<img loading="lazy" src="' + esc(v.poster) + '" alt="">' : "") + '<span class="play"></span></span>' +
        "<span>" + esc(v.label) + "</span></button>";
    }).join("");
    return '<div class="highlight reveal' + (h.image ? "" : " no-photo") + '">' +
      (h.image ? '<img class="hl-photo" loading="lazy" src="' + esc(h.image) + '" alt="' + esc(h.imageAlt || h.title) + '">' : "") +
      "<div>" + (h.tag ? '<span class="hl-tag">' + esc(h.tag) + "</span>" : "") +
      "<h3>" + esc(h.title) + "</h3><p>" + esc(h.text) + "</p>" +
      (vids ? '<div class="video-buttons">' + vids + "</div>" : "") +
      "</div></div>";
  }).join("");

  // ---------- Galleries (scroll sideways) ----------
  $("gallery-list").innerHTML = (S.galleries || []).map(function (g, gi) {
    var items = g.items.map(function (it) {
      if (!it.src) {
        return '<div class="g-item g-empty"><span>Flyer coming soon</span><small>' + esc(it.caption || "") + "</small></div>";
      }
      media.push(it);
      var idx = media.length - 1;
      var inner = it.type === "video"
        ? '<img loading="lazy" src="' + esc(it.poster || "") + '" alt=""><span class="play"></span>'
        : '<img loading="lazy" src="' + esc(it.src) + '" alt="' + esc(it.caption || "") + '">';
      return '<button type="button" class="g-item' + (it.type === "video" || it.wide ? " g-video" : "") + '" data-m="' + idx + '">' +
        '<span class="g-frame">' + inner + "</span>" +
        (it.caption ? '<span class="g-cap">' + esc(it.caption) + "</span>" : "") + "</button>";
    }).join("");
    return '<div class="gallery reveal">' +
      '<div class="gallery-head"><div><h3>' + esc(g.title) + "</h3>" + (g.note ? "<p>" + esc(g.note) + "</p>" : "") + "</div>" +
      '<div class="gallery-nav"><span class="swipe-hint">Scroll for more</span>' +
      '<button type="button" class="g-arrow" data-dir="-1" data-g="' + gi + '" aria-label="Scroll left"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
      '<button type="button" class="g-arrow" data-dir="1" data-g="' + gi + '" aria-label="Scroll right"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div></div>' +
      '<div class="g-track" id="g-track-' + gi + '">' + items + "</div></div>";
  }).join("");
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".g-arrow");
    if (!b) return;
    var track = $("g-track-" + b.getAttribute("data-g"));
    track.scrollBy({ left: +b.getAttribute("data-dir") * track.clientWidth * 0.8, behavior: reduceMotion ? "auto" : "smooth" });
  });
  // hide arrows when a gallery doesn't need scrolling
  function checkTracks() {
    document.querySelectorAll(".gallery").forEach(function (g) {
      var t = g.querySelector(".g-track");
      g.classList.toggle("fits", t.scrollWidth <= t.clientWidth + 4);
    });
  }
  window.addEventListener("resize", checkTracks);
  window.addEventListener("load", checkTracks);
  setTimeout(checkTracks, 300);

  // ---------- ODU Boxing Club events ----------
  var CE = S.clubEvents;
  if (CE) {
    var photoBtn = "";
    if (CE.photo) {
      media.push({ type: "image", src: CE.photo, caption: CE.photoCaption });
      photoBtn = '<button type="button" class="club-photo" data-m="' + (media.length - 1) + '">' +
        '<img loading="lazy" src="' + esc(CE.photo) + '" alt="' + esc(CE.photoCaption || "") + '">' +
        '<span class="club-photo-cap">' + esc(CE.photoCaption || "") + "</span></button>";
    }
    var evs = (CE.events || []).map(function (ev) {
      var thumb = "";
      if (ev.flyer) {
        media.push({ type: "image", src: ev.flyer, caption: ev.name + " flyer" });
        thumb = '<button type="button" class="flyer-thumb" data-m="' + (media.length - 1) + '" aria-label="View the ' + esc(ev.name) + ' flyer">' +
          '<img loading="lazy" src="' + esc(ev.flyer) + '" alt=""><span>View flyer</span></button>';
      }
      return '<li class="club-event">' + thumb + '<div class="club-event-info">' +
        '<span class="lead-date">' + esc(ev.date) + "</span>" +
        "<h4>" + esc(ev.name) + "</h4>" +
        (ev.details ? "<p>" + esc(ev.details) + "</p>" : "") +
        (ev.tags ? '<ul class="chips">' + chips(ev.tags) + "</ul>" : "") +
        "</div></li>";
    }).join("");
    $("club").innerHTML = photoBtn +
      '<div class="club-info"><h3>' + esc(CE.title) + "</h3>" +
      (CE.note ? '<p class="club-note">' + esc(CE.note) + "</p>" : "") +
      '<ul class="club-events">' + evs + "</ul></div>";
  } else { $("club").remove(); }

  // ---------- 06 Contact ----------
  var C = S.contact, L = S.links;
  $("contact-headline").textContent = C.headline;
  $("contact-accent").textContent = C.accent;
  $("contact-text").textContent = C.text;
  $("contact-email").href = "mailto:" + L.email;
  var rows = [];
  if (L.email) rows.push(["Email", L.email, "mailto:" + L.email, false]);
  if (L.linkedin) rows.push(["LinkedIn", C.linkedinLabel || "LinkedIn", L.linkedin, true]);
  if (L.github) rows.push(["GitHub", C.githubLabel || "GitHub", L.github, true]);
  if (C.instagram && C.instagram.url) rows.push(["Boxing Club", C.instagram.label, C.instagram.url, true]);
  rows.push(["Resume", "Open the PDF", S.resumeFile, true]);
  $("contact-links").innerHTML = rows.map(function (r) {
    return '<a class="clink" href="' + esc(r[2]) + '"' + (r[3] ? ' target="_blank" rel="noopener"' : "") + ">" +
      '<span class="clink-key">' + esc(r[0]) + '</span><span class="clink-val">' + esc(r[1]) + '</span><span class="arrow" aria-hidden="true"></span></a>';
  }).join("");
  $("footer-name").textContent = S.name;
  $("footer-signoff").textContent = C.signoff || "";
  $("footer-text").innerHTML = "© " + new Date().getFullYear() + " Andre Beckwith, Jr." + (S.location ? ' · <span class="nowrap">' + esc(S.location) + "</span>" : "");

  // ---------- Progress bar at the top (fills as you scroll) ----------
  var bar = $("scroll-bar"), barQueued = false;
  function setBar() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    bar.style.transform = "scaleX(" + p + ")";
    barQueued = false;
  }
  window.addEventListener("scroll", function () {
    if (!barQueued) { barQueued = true; requestAnimationFrame(setBar); }
  }, { passive: true });
  window.addEventListener("resize", setBar);
  setBar();

  // ---------- Scroll reveal ----------
  document.querySelectorAll(".sec-head, .about-grid").forEach(function (el) { el.classList.add("reveal"); });
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("shown"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("shown"); });
  }

  // ---------- Highlight the current section in the menu ----------
  var navLinks = document.querySelectorAll(".nav-links a");
  window.addEventListener("scroll", function () {
    var current = "";
    document.querySelectorAll("section[id]").forEach(function (sec) {
      if (sec.getBoundingClientRect().top < window.innerHeight * 0.4) current = sec.id;
    });
    navLinks.forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === "#" + current); });
  }, { passive: true });
})();
