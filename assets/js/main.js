/* ============================================================
   souro.github.io · page behaviour (no dependencies)

     1. helpers
     2. theme toggle
     3. navigation bar: scrolled state, current section, folded targets
     4. phone menu
     5. fade-in on scroll, stat counters
     6. greeting
     7. research showcase (tabs and deep links)
     8. one sentence, five voices (word-level edit)
     9. world map (jsVectorMap, loaded only when needed)
    10. print, footer

   The research animations live in assets/js/films/, the tea cup
   and the door game in assets/js/delights.js.

   Everything here is an enhancement: the page reads fine without it.
   ============================================================ */
(function () {
  "use strict";

  window.__souroReady = true;   // tells the inline head script that this file arrived

  /* ── 1. helpers ────────────────────────────────────────── */
  var doc = document;
  var root = doc.documentElement;
  /* On a slow connection the head script may have given up waiting and removed the "js" class.
     This file is here now: put it back. */
  root.classList.add("js");
  var reduceMq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  function reduced() { return !!(reduceMq && reduceMq.matches); }
  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function store(key, val) { try { localStorage.setItem(key, val); } catch (e) {} }
  /* run each part on its own, so one failure never takes the rest down */
  function part(name, fn) {
    try { fn(); } catch (err) { if (window.console && console.error) console.error("[site] " + name + ":", err); }
  }
  function debounce(fn, ms) {
    var t = 0;
    return function () { clearTimeout(t); t = setTimeout(fn, ms); };
  }

  /* ── 2. theme toggle ───────────────────────────────────── */
  part("theme", function () {
    var btn = doc.getElementById("themeToggle");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      store("theme", next);
    });
  });

  /* ── 3. navigation bar ─────────────────────────────────── */
  part("nav", function () {
    var nav = doc.getElementById("nav");
    function onScroll() {
      var y = window.pageYOffset || root.scrollTop || 0;
      if (nav) nav.classList.toggle("is-scrolled", y > 8);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* mark the link of the section being read. Every section is watched; a section may name the link
       it belongs to with data-nav="#id" (Education counts as Experience, Travels as Beyond work), and a
       section with no link of its own clears the mark. */
    var links = $$('.nav-links a[href^="#"]');
    var sections = $$("main > section");
    if (links.length && sections.length && "IntersectionObserver" in window) {
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var target = en.target.getAttribute("data-nav") || (en.target.id ? "#" + en.target.id : "");
          links.forEach(function (a) {
            var on = !!target && a.getAttribute("href") === target;
            a.classList.toggle("is-current", on);
            if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
          });
        });
      }, { rootMargin: "-40% 0px -55% 0px", threshold: 0 });
      sections.forEach(function (s) { spy.observe(s); });
    }

    /* an in-page link into a closed <details> opens it first */
    function openTarget(hash) {
      if (!hash || hash.length < 2) return;
      var el;
      try { el = doc.getElementById(decodeURIComponent(hash.slice(1))); } catch (e) { el = null; }
      while (el) { if (el.tagName === "DETAILS") el.open = true; el = el.parentElement; }
    }
    doc.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (a) openTarget(a.getAttribute("href"));
    });
    openTarget(window.location.hash);
  });

  /* ── 4. phone menu ─────────────────────────────────────── */
  part("menu", function () {
    var opener = doc.getElementById("menuOpen");
    var menu = doc.getElementById("menu");
    var closer = doc.getElementById("menuClose");
    if (!opener || !menu) return;
    function isOpen() { return !menu.hidden; }
    function open() {
      menu.hidden = false;
      doc.body.classList.add("menu-open");
      opener.setAttribute("aria-expanded", "true");
      if (closer) closer.focus({ preventScroll: true });
    }
    function shut(refocus) {
      if (!isOpen()) return;
      menu.hidden = true;
      doc.body.classList.remove("menu-open");
      opener.setAttribute("aria-expanded", "false");
      /* preventScroll: the button sits in the sticky bar, and a plain focus() would scroll the page up to "reveal" it */
      if (refocus) opener.focus({ preventScroll: true });
    }
    opener.addEventListener("click", open);
    if (closer) closer.addEventListener("click", function () { shut(true); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { shut(false); }); });
    doc.addEventListener("keydown", function (e) {
      if (!isOpen()) return;
      if (e.key === "Escape") { shut(true); return; }
      if (e.key !== "Tab") return;                       /* keep focus inside the menu */
      var f = $$("a[href], button", menu);
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    window.addEventListener("resize", function () { if (window.innerWidth > 1023) shut(false); });
  });

  /* ── 5. fade-in on scroll, stat counters ───────────────── */
  part("reveal", function () {
    var els = $$(".reveal");
    if (reduced() || !("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.05, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (el) { io.observe(el); });
  });

  part("counters", function () {
    var counters = $$("[data-count]");
    if (!counters.length || !("IntersectionObserver" in window)) return;   /* the numbers are already in the HTML */
    function run(el) {
      var target = parseInt(el.getAttribute("data-count"), 10) || 0;
      if (reduced()) { el.textContent = target; return; }
      var start = null, dur = 1100;
      function step(ts) {
        if (start === null) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        el.textContent = Math.round((1 - Math.pow(1 - p, 3)) * target);
        if (p < 1) requestAnimationFrame(step); else el.textContent = target;
      }
      requestAnimationFrame(step);
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { run(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { io.observe(el); });
  });

  /* ── 6. greeting: starts on the first word, changes every three seconds ─── */
  part("greeting", function () {
    var word = doc.getElementById("greetWord");
    if (!word || reduced()) return;                       /* reduced motion: the first greeting stays */
    var list;
    try { list = JSON.parse(word.getAttribute("data-greetings")); } catch (e) { return; }
    if (!list || list.length < 2) return;
    var i = 0;
    list.forEach(function (g, k) { if (g[1] === word.textContent) i = k; });
    var visible = true;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[entries.length - 1].isIntersecting;
      }).observe(word);
    }
    window.setInterval(function () {
      if (!visible || doc.hidden || reduced()) return;
      word.classList.add("is-out");
      window.setTimeout(function () {
        i = (i + 1) % list.length;
        word.setAttribute("lang", list[i][0]);
        word.textContent = list[i][1];
        word.classList.remove("is-out");
      }, 300);
    }, 3000);
  });

  /* ── 7. research showcase: five tabs, one panel ────────── */
  part("showcase", function () {
    var show = $("[data-show]");
    if (!show) return;
    var tabs = $$('[role="tab"]', show);
    var panels = tabs.map(function (t) { return doc.getElementById(t.getAttribute("aria-controls")); });
    if (!tabs.length || panels.some(function (p) { return !p; })) return;
    var current = 0;

    /* on a phone the tabs are one row that scrolls sideways: keep the chosen one in view.
       Only the row moves; the page does not. */
    function keepInRow(tab) {
      var row = tab.parentNode;
      if (!row || row.scrollWidth <= row.clientWidth + 1) return;
      var left = tab.offsetLeft - 24, right = tab.offsetLeft + tab.offsetWidth + 24;
      var to = row.scrollLeft;
      if (left < row.scrollLeft) to = left;
      else if (right > row.scrollLeft + row.clientWidth) to = right - row.clientWidth;
      if (to === row.scrollLeft) return;
      if (row.scrollTo) row.scrollTo({ left: to, behavior: reduced() ? "auto" : "smooth" }); else row.scrollLeft = to;
    }

    function select(i, focus) {
      current = i;
      tabs.forEach(function (tab, k) {
        var on = k === i;
        tab.setAttribute("aria-selected", on ? "true" : "false");
        tab.tabIndex = on ? 0 : -1;
        panels[k].classList.toggle("is-active", on);
        panels[k].hidden = !on;        /* a hidden panel is "not on screen" for its film, so it rests on its poster */
      });
      keepInRow(tabs[i]);
      /* preventScroll: moving the focus must never move the page */
      if (focus) tabs[i].focus({ preventScroll: true });
    }

    /* the chosen project goes into the address bar (#plate-...), so it can be copied or reloaded.
       replaceState changes the address without scrolling and without adding a step to the history. */
    function setHash(i) {
      try { history.replaceState(null, "", "#" + panels[i].id); } catch (err) {}
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { select(i, false); setHash(i); });
      tab.addEventListener("keydown", function (e) {
        var next = -1;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % tabs.length;
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = tabs.length - 1;
        if (next < 0) return;
        e.preventDefault();
        select(next, true);
        setHash(next);
      });
    });

    /* deep links (#plate-geometry and the rest) pick the matching tab and bring the showcase into view */
    function indexOfHash(hash) {
      var id = (hash || "").replace(/^#/, "");
      for (var k = 0; k < panels.length; k++) if (panels[k].id === id) return k;
      return -1;
    }
    /* The showcase fades up when it is first seen, and until then it sits 14px low. Before scrolling to it,
       put it in its final place at once, so that the scroll ends exactly where it should. */
    function settle() {
      if (!show.classList.contains("reveal") || show.classList.contains("in")) return;
      show.style.transition = "none";
      show.classList.add("in");
      void show.offsetWidth;
      show.style.transition = "";
    }
    function go(i, focus) {
      select(i, focus);
      settle();
      show.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
    }
    /* an "Animation" link elsewhere on the page: pick the tab, scroll to the showcase, and hand the
       keyboard focus to the chosen tab, so that the next key press continues from there */
    doc.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest('a[href^="#plate-"]') : null;
      if (!a) return;
      var i = indexOfHash(a.getAttribute("href"));
      if (i < 0) return;
      e.preventDefault();
      go(i, true);
      setHash(i);
    });
    window.addEventListener("hashchange", function () {
      var i = indexOfHash(window.location.hash);
      if (i >= 0) go(i, false);
    });

    /* side by side (wide screens) every panel gets the height of the tallest one, so switching tabs
       moves nothing below the showcase. Measuring un-hides a panel for an instant, within one frame. */
    function reserveHeight() {
      show.style.removeProperty("--panel-h");
      if (window.innerWidth <= 900) return;              /* stacked layout: let each panel be its own height */
      var tallest = 0;
      panels.forEach(function (p, k) {
        var on = k === current;
        if (!on) { p.hidden = false; p.classList.add("is-active"); }
        tallest = Math.max(tallest, p.offsetHeight);
        if (!on) { p.classList.remove("is-active"); p.hidden = true; }
      });
      if (tallest) show.style.setProperty("--panel-h", Math.ceil(tallest) + "px");
    }

    var first = indexOfHash(window.location.hash);
    select(first >= 0 ? first : current, false);
    reserveHeight();
    window.addEventListener("resize", debounce(reserveHeight, 150));
    window.addEventListener("load", reserveHeight);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(reserveHeight);
    if (first >= 0) {
      /* the browser cannot scroll to a panel that was hidden when the page opened: do it here,
         and once more when images and fonts have settled */
      var jump = function () { settle(); show.scrollIntoView({ behavior: "auto", block: "start" }); };
      jump();
      window.addEventListener("load", jump);
    }
  });

  /* ── 8. one sentence, five voices ──────────────────────── */

  /* 8a. word-level diff (longest common subsequence on lower-cased, punctuation-stripped words) */
  var STRIP;
  try { STRIP = new RegExp("[^\\p{L}\\p{N}\\p{M}]+", "gu"); }
  catch (e) { STRIP = /[\s.,;:!?'"()\[\]‘’“”–\-]+/g; }
  function norm(w) { return w.toLowerCase().replace(STRIP, ""); }
  function words(text) { text = (text || "").replace(/\s+/g, " ").trim(); return text ? text.split(" ") : []; }

  function diff(a, b) {
    var n = a.length, m = b.length, i, j;
    var na = a.map(norm), nb = b.map(norm);
    var dp = [];
    for (i = 0; i <= n; i++) { dp.push([]); for (j = 0; j <= m; j++) dp[i].push(0); }
    for (i = n - 1; i >= 0; i--) {
      for (j = m - 1; j >= 0; j--) {
        dp[i][j] = (na[i] && na[i] === nb[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    var ops = [], dels = [], inss = [];
    function flush() {                       /* inside a gap: everything struck first, then everything new */
      ops = ops.concat(dels, inss); dels = []; inss = [];
    }
    i = 0; j = 0;
    while (i < n && j < m) {
      if (na[i] && na[i] === nb[j]) { flush(); ops.push({ t: "keep", w: b[j] }); i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) { dels.push({ t: "del", w: a[i] }); i++; }
      else { inss.push({ t: "ins", w: b[j] }); j++; }
    }
    while (i < n) dels.push({ t: "del", w: a[i++] });
    while (j < m) inss.push({ t: "ins", w: b[j++] });
    flush();
    return { ops: ops };
  }

  /* 8b. the edit animation. One element, one target sentence. Safe to call at any moment:
         a running edit is cancelled and the element is rebuilt from the last target, so it
         always ends as one clean sentence. Struck words close up and new words open, so the
         surviving words slide; all of that is over within half a second of the choice
         (T_STRIKE + T_CLOSE + T_OPEN, paired with the durations in main.css). */
  var T_STRIKE = 140, T_CLOSE = 160, T_OPEN = 170, T_HOLD = 1200, T_FADE = 750;

  function stateOf(el) {
    if (!el.__edit) el.__edit = { text: words(el.textContent).join(" "), timers: [], lang: undefined };
    return el.__edit;
  }
  function applyLang(el, lang) {
    if (lang === undefined) return;          /* undefined: leave the element's lang alone */
    if (lang) el.setAttribute("lang", lang); else el.removeAttribute("lang");
  }
  function rewrite(el, to, opts) {
    opts = opts || {};
    var st = stateOf(el);
    st.timers.forEach(clearTimeout);
    st.timers = [];
    applyLang(el, st.lang);                   /* finish what an interrupted edit had pending */
    var from = st.text;
    to = words(to).join(" ");
    st.text = to;
    st.lang = opts.lang;
    var changed = from !== to;

    if (!changed || opts.instant || reduced() || doc.hidden) {
      applyLang(el, opts.lang);
      el.textContent = to;
      return changed;
    }

    function later(ms, fn) { st.timers.push(setTimeout(fn, ms)); }

    var d = diff(words(from), words(to));
    var dels = [], inss = [];
    var frag = doc.createDocumentFragment();
    d.ops.forEach(function (op, k) {
      var s = doc.createElement("span");
      s.className = "rw " + op.t;
      s.textContent = op.w + (k < d.ops.length - 1 ? " " : "");
      if (op.t === "del") { s.setAttribute("aria-hidden", "true"); dels.push(s); }
      if (op.t === "ins") { s.className += " pre"; inss.push(s); }
      frag.appendChild(s);
    });
    el.textContent = "";
    el.appendChild(frag);

    var t1 = dels.length ? T_STRIKE : 0;
    var t2 = dels.length ? t1 + T_CLOSE : 0;
    var t3 = t2 + (inss.length ? T_OPEN : 0);

    if (dels.length) {
      void el.offsetWidth;                                    /* 1. the words that go are struck */
      dels.forEach(function (s) { s.classList.add("go"); });
      later(t1, function () {                                 /* 2. the struck words close up */
        var w = dels.map(function (s) { return s.getBoundingClientRect().width; });
        dels.forEach(function (s, k) { s.style.maxWidth = w[k] + "px"; s.classList.add("out"); });
        void el.offsetWidth;
        dels.forEach(function (s) { s.style.maxWidth = "0px"; });
      });
    }
    later(t2, function () {                                   /* 3. the new words open up, in the accent */
      dels.forEach(function (s) { if (s.parentNode) s.parentNode.removeChild(s); });
      applyLang(el, opts.lang);
      if (!inss.length) return;
      inss.forEach(function (s) { s.style.maxWidth = "none"; });
      var w = inss.map(function (s) { return s.getBoundingClientRect().width; });
      inss.forEach(function (s) { s.style.maxWidth = "0px"; });
      void el.offsetWidth;
      inss.forEach(function (s, k) { s.classList.add("go"); s.style.maxWidth = Math.ceil(w[k] + 1) + "px"; });
    });
    later(t3, function () {                                   /* 4. back to ordinary running text */
      inss.forEach(function (s) { s.classList.remove("pre", "go"); s.style.maxWidth = ""; });
    });
    later(t3 + T_HOLD, function () {                          /* 5. the colour settles */
      inss.forEach(function (s) { s.classList.add("settle"); });
    });
    later(t3 + T_HOLD + T_FADE, function () { el.textContent = to; st.timers = []; });
    return changed;
  }

  /* 8c. reserve the tallest variant's height so nothing below ever moves */
  function reserve(el, variants) {
    if (!el.parentNode) return;
    var width = el.getBoundingClientRect().width;
    if (!width) return;
    var probe = el.cloneNode(false);
    probe.removeAttribute("id");
    probe.setAttribute("aria-hidden", "true");
    probe.style.cssText = "position:absolute;left:0;top:0;margin:0;visibility:hidden;pointer-events:none;min-height:0;max-width:none;width:" + width + "px";
    var holder = doc.createElement("div");
    holder.style.cssText = "position:absolute;left:0;top:0;width:" + width + "px;height:0;overflow:hidden";
    holder.appendChild(probe);
    el.parentNode.appendChild(holder);
    var h = 0;
    variants.forEach(function (v) {
      if (v.lang) probe.setAttribute("lang", v.lang); else probe.removeAttribute("lang");
      probe.textContent = v.text;
      h = Math.max(h, probe.getBoundingClientRect().height);
    });
    el.parentNode.removeChild(holder);
    if (h) el.style.minHeight = Math.ceil(h) + "px";
  }

  /* 8d. the sliding thumb of the five-way control */
  function placeThumb(seg) {
    var input = $("input:checked", seg);
    if (!input) return;
    var label = input.parentNode;
    if (!label.offsetWidth) return;                           /* hidden right now */
    seg.style.setProperty("--tx", label.offsetLeft + "px");
    seg.style.setProperty("--ty", label.offsetTop + "px");
    seg.style.setProperty("--tw", label.offsetWidth + "px");
    seg.style.setProperty("--th", label.offsetHeight + "px");
    if (!seg.classList.contains("is-live")) {
      seg.classList.add("is-live");
      requestAnimationFrame(function () { requestAnimationFrame(function () { seg.classList.add("is-moving"); }); });
    }
  }

  part("voices", function () {
    var sentence = doc.getElementById("voiceSentence");
    var seg = $("[data-voices]");
    var live = doc.getElementById("voiceLive");
    if (!sentence || !seg) return;

    /* The five sentences are written in the HTML: the large one (Formal) and the list under it.
       Every element with data-voice="NAME" is one voice; its lang attribute, if any, travels with it.
       They are read once, here, before the large sentence is ever rewritten. */
    var VOICES = {};
    $$("[data-voice]", sentence.closest ? (sentence.closest("section") || doc) : doc).forEach(function (el) {
      var text = words(el.textContent).join(" ");
      if (text) VOICES[el.getAttribute("data-voice")] = { text: text, lang: el.getAttribute("lang") || null };
    });
    var first = sentence.getAttribute("data-voice") || "formal";
    function variant(key) { return VOICES[key] || VOICES[first] || { text: stateOf(sentence).text, lang: null }; }
    function all() { return Object.keys(VOICES).map(variant); }
    function layout() { reserve(sentence, all()); placeThumb(seg); }

    seg.addEventListener("change", function (e) {
      if (!e.target || !e.target.checked) return;
      var v = variant(e.target.value);
      placeThumb(seg);
      var changed = rewrite(sentence, v.text, { lang: v.lang });
      if (live && changed) {
        if (v.lang) live.setAttribute("lang", v.lang); else live.removeAttribute("lang");
        live.textContent = v.text;
      }
    });

    layout();
    window.addEventListener("resize", debounce(layout, 120));
    window.addEventListener("load", layout);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(layout);
  });

  /* ── 9. world map: the library is fetched only when the section comes near ── */
  part("map", function () {
    var mapEl = doc.getElementById("worldMap");
    var section = doc.getElementById("travels");
    if (!mapEl || !section) return;
    var CDN = "https://cdn.jsdelivr.net/npm/jsvectormap@1.7.0/dist/";
    var visited = ["DE", "CZ", "SK", "HU", "HR", "IT", "ES", "JP", "AE", "CN", "IN", "US"];
    /* Singapore is too small to exist as a region, so it gets a marker instead */
    var markers = [{ name: "Singapore", coords: [1.35, 103.82] }];
    var mapInstance = null, started = false;

    function script(src) {
      return new Promise(function (resolve, reject) {
        var s = doc.createElement("script");
        s.src = src; s.async = false;
        s.onload = resolve; s.onerror = reject;
        doc.head.appendChild(s);
      });
    }
    function token(name, fallback) {
      return getComputedStyle(root).getPropertyValue(name).trim() || fallback;
    }
    function render() {
      if (typeof window.jsVectorMap === "undefined") return;
      var accent = token("--accent", "#075E56");
      var land = token("--map-land", "#DCE1E2");
      var sea = token("--bg", "#FFFFFF");
      if (mapInstance) { try { mapInstance.destroy(); } catch (e) {} mapEl.innerHTML = ""; }
      mapInstance = new window.jsVectorMap({
        selector: "#worldMap",
        map: "world",
        zoomButtons: false,
        zoomOnScroll: false,
        backgroundColor: "transparent",
        regionStyle: {
          initial: { fill: land, stroke: sea, strokeWidth: 0.4 },
          hover: { fillOpacity: 0.75 }
        },
        markers: markers,
        markerStyle: {
          initial: { fill: accent, stroke: sea, strokeWidth: 1.6, r: 5 },
          hover: { fill: accent, r: 6.5 }
        },
        markersSelectable: false
      });
      /* paint visited countries directly on the SVG paths */
      visited.forEach(function (c) {
        var region = mapInstance.regions && mapInstance.regions[c];
        if (region && region.element && region.element.setStyle) region.element.setStyle("fill", accent);
        $$('[data-code="' + c + '"]', mapEl).forEach(function (node) {
          node.style.fill = accent;
          node.setAttribute("fill", accent);
        });
      });
    }
    function start() {
      if (started) return;
      started = true;
      mapEl.classList.add("is-waiting");
      var css = doc.createElement("link");
      css.rel = "stylesheet";
      css.href = CDN + "jsvectormap.min.css";
      doc.head.appendChild(css);
      script(CDN + "jsvectormap.min.js")
        .then(function () { return script(CDN + "maps/world.js"); })
        .then(function () {
          mapEl.classList.remove("is-waiting");
          render();
          /* recolour when the theme switches */
          new MutationObserver(render).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
        })
        .catch(function () { mapEl.hidden = true; });        /* no map: the list of places still stands */
    }
    if (!("IntersectionObserver" in window)) { start(); return; }
    var io = new IntersectionObserver(function (entries) {
      if (entries.some(function (en) { return en.isIntersecting; })) { io.disconnect(); start(); }
    }, { rootMargin: "700px 0px" });
    io.observe(section);
  });

  /* ── 10. print, footer ─────────────────────────────────── */
  /* on paper: nothing hidden, nothing folded, every project listed, every film on its poster frame */
  part("print", function () {
    var panels = $$(".show-panel");
    window.addEventListener("beforeprint", function () {
      root.classList.add("is-printing");                  /* no fade: content must be fully there at once */
      $$(".reveal").forEach(function (el) { el.classList.add("in"); });
      $$("details").forEach(function (d) {
        if (d.__wasOpen === undefined) d.__wasOpen = d.open;
        d.open = true;
      });
      panels.forEach(function (p) {
        if (p.__wasHidden === undefined) p.__wasHidden = p.hidden;
        p.hidden = false;
      });
      var films = window.SouroFilm && window.SouroFilm.players;
      if (films) films.forEach(function (p) { if (p.renderFn) { p.stop(); p.showPoster(); } });
    });
    window.addEventListener("afterprint", function () {
      root.classList.remove("is-printing");
      $$("details").forEach(function (d) {
        if (d.__wasOpen === undefined) return;
        d.open = d.__wasOpen;
        d.__wasOpen = undefined;
      });
      panels.forEach(function (p) {
        if (p.__wasHidden === undefined) return;
        p.hidden = p.__wasHidden;
        p.__wasHidden = undefined;
      });
    });
  });

  part("footer", function () {
    var year = doc.getElementById("year");
    if (year) year.textContent = new Date().getFullYear();
    var toTop = doc.getElementById("toTop");
    if (toTop) {
      toTop.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" });
        var mark = $(".nav .wordmark");
        if (mark) mark.focus({ preventScroll: true });
      });
    }
  });
})();
