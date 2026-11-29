/* ============================================================
   souro.github.io · page behaviour (no dependencies)

     1. helpers
     2. theme toggle
     3. running head: scrolled state, scrollspy, contents page
     4. reveal on scroll, print, dispatches, Table 1 counters
     5. THE REGISTER: word-level diff edit, dial, readout, judge
     6. honorific line, greeting
     7. profile-views counter
     8. atlas (jsVectorMap, loaded only when needed)
     9. footer bits

   Film autoplay lives in assets/js/films/player.js.

   Everything here is an enhancement: the page reads fine without it.
   ============================================================ */
(function () {
  "use strict";

  window.__souroReady = true;   // tells the inline head script that this file arrived

  /* ── 1. helpers ────────────────────────────────────────── */
  var doc = document;
  var root = doc.documentElement;
  /* On a slow connection the head script may have given up waiting and removed the "js" class
     (which hides the dial, the films and the menu button). This file is here now: put it back. */
  root.classList.add("js");
  var reduceMq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  function reduced() { return !!(reduceMq && reduceMq.matches); }
  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function store(key, val) { try { localStorage.setItem(key, val); } catch (e) {} }
  function read(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function param(name) {
    var m = new RegExp("[?&]" + name + "=([^&#]*)").exec(window.location.search);
    return m ? decodeURIComponent(m[1]) : null;
  }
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
    function label() {                       /* the name says what a press will do; no pressed state on top of it */
      var dark = root.getAttribute("data-theme") === "dark";
      btn.setAttribute("aria-label", dark ? "Switch to the day theme" : "Switch to the night theme");
    }
    btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      store("theme", next);
      label();
    });
    label();
  });

  /* ── 3. running head ───────────────────────────────────── */
  part("nav", function () {
    var nav = doc.getElementById("nav");
    function onScroll() {
      var y = window.pageYOffset || root.scrollTop || 0;
      if (nav) nav.classList.toggle("scrolled", y > 8);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* scrollspy: underline the section being read. Every section is watched, so a section that has
       no link of its own (the cover, Honours, Dispatches, Writing) clears the underline instead of
       leaving it on the last one that had. */
    var links = $$('.rh-links a[href^="#"]');
    var sections = $$("main > section");
    if (links.length && sections.length && "IntersectionObserver" in window) {
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          links.forEach(function (a) {
            var on = !!en.target.id && a.getAttribute("href") === "#" + en.target.id;
            a.classList.toggle("active", on);
            if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
          });
        });
      }, { rootMargin: "-40% 0px -55% 0px", threshold: 0 });
      sections.forEach(function (t) { spy.observe(t); });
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

  part("contents", function () {
    var burger = doc.getElementById("navBurger");
    var menu = doc.getElementById("mobileMenu");
    var close = doc.getElementById("mobileClose");
    if (!burger || !menu) return;
    function isOpen() { return !menu.hidden; }
    function open() {
      menu.hidden = false;
      doc.body.classList.add("menu-open");
      burger.setAttribute("aria-expanded", "true");
      doc.dispatchEvent(new CustomEvent("souro:layout"));
      if (close) close.focus({ preventScroll: true });
    }
    function shut(refocus) {
      if (!isOpen()) return;
      menu.hidden = true;
      doc.body.classList.remove("menu-open");
      burger.setAttribute("aria-expanded", "false");
      /* preventScroll: the button sits in the sticky head, inside the scroll-padding band, and a plain
         focus() would scroll the page up to "reveal" it */
      if (refocus) burger.focus({ preventScroll: true });
    }
    burger.addEventListener("click", open);
    if (close) close.addEventListener("click", function () { shut(true); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { shut(false); }); });
    doc.addEventListener("keydown", function (e) {
      if (!isOpen()) return;
      if (e.key === "Escape") { shut(true); return; }
      if (e.key !== "Tab") return;                       /* keep focus inside the contents page */
      var f = $$("a[href], button, input:checked", menu);
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    window.addEventListener("resize", function () { if (window.innerWidth >= 900) shut(false); });
  });

  /* ── 4. reveal on scroll, counters ─────────────────────── */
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
    }, { threshold: 0.06, rootMargin: "0px 0px -5% 0px" });
    els.forEach(function (el) { io.observe(el); });
  });

  /* the offprint: nothing hidden, nothing folded, every film on its poster frame */
  part("print", function () {
    window.addEventListener("beforeprint", function () {
      $$(".reveal").forEach(function (el) { el.classList.add("in"); });
      $$("details").forEach(function (d) {
        if (d.__wasOpen === undefined) d.__wasOpen = d.open;
        d.open = true;
      });
      var films = window.SouroFilm && window.SouroFilm.players;
      if (films) films.forEach(function (p) { if (p.renderFn) { p.stop(); p.showPoster(); } });
    });
    window.addEventListener("afterprint", function () {
      $$("details").forEach(function (d) {
        if (d.__wasOpen === undefined) return;
        d.open = d.__wasOpen;
        d.__wasOpen = undefined;
      });
    });
  });

  /* dispatches: a year is printed once, then implied (the stylesheet hides the ones marked here) */
  part("dispatches", function () {
    $$(".log").forEach(function (list) {
      var last = null;
      $$(".log-date", list).forEach(function (date) {
        var year = date.textContent.replace(/\s+/g, "");
        if (year && year === last && date.parentNode) date.parentNode.classList.add("rep");
        last = year;
      });
    });
  });

  part("counters", function () {
    var counters = $$("[data-count]");
    if (!counters.length) return;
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
    if (!("IntersectionObserver" in window)) return;   /* the numbers are already in the HTML */
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { run(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { io.observe(el); });
  });

  /* ── 5. THE REGISTER ───────────────────────────────────── */

  /* 5a. word-level diff (longest common subsequence on lower-cased, punctuation-stripped words) */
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
    return { ops: ops, kept: dp[0][0], from: n, to: m };
  }

  /* 5b. the edit animation. One element, one target sentence. Safe to call at any moment:
         a running edit is cancelled and the element is rebuilt from the last target, so it
         always ends as one clean sentence.

         Two ways of playing it:
         - a visitor turned a dial: struck words close up and new words open, so the surviving words
           slide. All of that sliding is over within half a second of the turn (T_STRIKE + T_CLOSE +
           T_OPEN, paired with the durations in main.css), which is the window in which browsers treat
           movement as the visitor's own doing and not as the page jumping about.
         - opts.still (the demonstration edit, which nobody asked for): nothing changes width. The
           struck words fade where they stand, then the sentence is set again in one step. */
  var T_STRIKE = 140, T_CLOSE = 160, T_OPEN = 170, T_HOLD = 1200, T_FADE = 750;
  var T_STILL_STRIKE = 420, T_STILL_DIP = 210;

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
    var d = diff(words(from), words(to));
    d.changed = from !== to;

    if (!d.changed || opts.instant || reduced() || doc.hidden) {
      applyLang(el, opts.lang);
      el.textContent = to;
      return d;
    }

    function later(ms, fn) { st.timers.push(setTimeout(fn, ms)); }

    if (opts.still) {
      /* the old sentence as it stands: the words that go are struck, nothing moves */
      var oldWords = d.ops.filter(function (op) { return op.t !== "ins"; });
      var newWords = d.ops.filter(function (op) { return op.t !== "del"; });
      var before = doc.createDocumentFragment(), struck = [], standing = [];
      oldWords.forEach(function (op, k) {
        var s = doc.createElement("span");
        s.className = "rw still " + op.t;
        s.textContent = op.w + (k < oldWords.length - 1 ? " " : "");
        if (op.t === "del") { s.setAttribute("aria-hidden", "true"); struck.push(s); }
        standing.push(s);
        before.appendChild(s);
      });
      el.textContent = "";
      el.appendChild(before);
      void el.offsetWidth;
      struck.forEach(function (s) { s.classList.add("go"); });
      later(T_STILL_STRIKE, function () {                     /* the struck words fade, the rest dims */
        standing.forEach(function (s) { s.classList.add("dip"); });
      });
      var fresh = [];
      later(T_STILL_STRIKE + T_STILL_DIP, function () {       /* the sentence is set again, in one step */
        var after = doc.createDocumentFragment(), was = "";
        newWords.forEach(function (op, k) {
          var s = doc.createElement("span");
          s.className = "rw still fresh " + op.t + (op.t === "ins" && was !== "ins" ? " first" : "");
          s.textContent = op.w + (k < newWords.length - 1 ? " " : "");
          was = op.t;
          fresh.push(s);
          after.appendChild(s);
        });
        applyLang(el, opts.lang);
        el.textContent = "";
        el.appendChild(after);
        void el.offsetWidth;
        fresh.forEach(function (s) { s.classList.remove("fresh"); });
      });
      later(T_STILL_STRIKE + T_STILL_DIP + T_HOLD, function () {
        fresh.forEach(function (s) { if (s.classList.contains("ins")) s.classList.add("settle"); });
      });
      later(T_STILL_STRIKE + T_STILL_DIP + T_HOLD + T_FADE, function () { el.textContent = to; st.timers = []; });
      return d;
    }

    var dels = [], inss = [], prev = "";
    var frag = doc.createDocumentFragment();
    d.ops.forEach(function (op, k) {
      var s = doc.createElement("span");
      s.className = "rw " + op.t;
      s.textContent = op.w + (k < d.ops.length - 1 ? " " : "");
      if (op.t === "del") { s.setAttribute("aria-hidden", "true"); dels.push(s); }
      if (op.t === "ins") { s.className += " pre" + (prev !== "ins" ? " first" : ""); inss.push(s); }
      prev = op.t;
      frag.appendChild(s);
    });
    el.textContent = "";
    el.appendChild(frag);

    var t1 = dels.length ? T_STRIKE : 0;
    var t2 = dels.length ? t1 + T_CLOSE : 0;
    var t3 = t2 + (inss.length ? T_OPEN : 0);

    if (dels.length) {
      void el.offsetWidth;                                    /* 1. the pencil strikes the words that go */
      dels.forEach(function (s) { s.classList.add("go"); });
      later(t1, function () {                                 /* 2. the struck words close up */
        var w = dels.map(function (s) { return s.getBoundingClientRect().width; });
        dels.forEach(function (s, k) { s.style.maxWidth = w[k] + "px"; s.classList.add("out"); });
        void el.offsetWidth;
        dels.forEach(function (s) { s.style.maxWidth = "0px"; });
      });
    }
    later(t2, function () {                                   /* 3. the new words open up, in teal */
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
    later(t3 + T_HOLD, function () {                          /* 5. the ink dries */
      inss.forEach(function (s) { s.classList.add("settle"); });
    });
    later(t3 + T_HOLD + T_FADE, function () { el.textContent = to; st.timers = []; });
    return d;
  }

  /* 5c. reserve the tallest variant's height so nothing below ever moves */
  function reserve(el, variants) {
    if (!el.parentNode) return;
    var width = el.parentNode.getBoundingClientRect().width;
    if (!width) return;
    var probe = el.cloneNode(false);
    probe.removeAttribute("id");
    probe.setAttribute("aria-hidden", "true");
    probe.style.cssText = "position:absolute;left:-9999px;top:0;visibility:hidden;pointer-events:none;min-height:0;width:" + width + "px";
    var holder = doc.createElement("div");
    holder.style.cssText = "position:absolute;left:0;top:0;width:" + width + "px;height:0;overflow:hidden";
    holder.appendChild(probe);
    el.parentNode.appendChild(holder);
    var h = 0;
    variants.forEach(function (v) {
      if (v.lang) probe.setAttribute("lang", v.lang); else if (v.lang !== undefined) probe.removeAttribute("lang");
      probe.textContent = v.text;
      h = Math.max(h, probe.getBoundingClientRect().height);
    });
    el.parentNode.removeChild(holder);
    if (h) el.style.minHeight = Math.ceil(h) + "px";
  }

  /* 5d. sliding thumbs for every dial on the page */
  function placeThumb(dial) {
    var input = $("input:checked", dial);
    if (!input) return;
    var label = input.parentNode;
    if (!label.offsetWidth) return;                           /* hidden right now */
    dial.style.setProperty("--tx", label.offsetLeft + "px");
    dial.style.setProperty("--tw", label.offsetWidth + "px");
    if (!dial.classList.contains("is-live")) {
      dial.classList.add("is-live");
      requestAnimationFrame(function () { requestAnimationFrame(function () { dial.classList.add("is-moving"); }); });
    }
  }
  function placeAllThumbs() { $$(".dial").forEach(placeThumb); }

  part("register", function () {
    var REGS = ["formal", "plain", "chai", "bn", "hi"];
    var NAMES = { formal: "formal", plain: "plain", chai: "over chai", bn: "bengali", hi: "hindi" };
    var regEls = $$(".reg");
    var dials = $$("[data-dial]");
    var hero = doc.getElementById("regHero");
    var readout = doc.getElementById("regReadout");
    var live = doc.getElementById("regLive");
    var hint = doc.getElementById("dialHint");
    var current = "formal";
    var demoTimer = 0;

    /* "chai" lives in data-over-chai: plain data-chai is the tea cup's mount attribute (delights.js) */
    var ATTR = { formal: "data-formal", plain: "data-plain", chai: "data-over-chai", bn: "data-bn", hi: "data-hi" };
    function variant(el, reg) {
      var text = el.getAttribute(ATTR[reg]);
      if (text) return { text: text, lang: (reg === "bn" || reg === "hi") ? reg : null };
      return { text: el.getAttribute("data-formal") || stateOf(el).text, lang: null };
    }
    function variants(el) { return REGS.map(function (r) { return variant(el, r); }); }
    function reserveAll() { regEls.forEach(function (el) { reserve(el, variants(el)); }); }

    function setReadout(from, to, d) {
      if (!readout) return;
      if (from === to || !d) {
        readout.innerHTML = "register: <b>" + NAMES[to] + "</b> <i>·</i> words " + words(stateOf(hero).text).length +
          " <i>·</i> " + (to === "formal" ? "as first written" : "meaning: <b>stet</b>");
        return;
      }
      readout.innerHTML = 'register: <span class="r-old">' + NAMES[from] + '</span> → <b class="r-new">' + NAMES[to] + "</b>" +
        " <i>·</i> words " + d.from + " → " + d.to + " <i>·</i> kept " + d.kept + " <i>·</i> meaning: <b>stet</b>";
    }

    function setDials(reg) {
      dials.forEach(function (dial) {
        var input = $('input[value="' + reg + '"]', dial);
        if (input) input.checked = true;
        placeThumb(dial);
      });
    }

    function choose(reg, opts) {
      opts = opts || {};
      if (REGS.indexOf(reg) < 0) return;
      clearTimeout(demoTimer);
      var prev = current;
      current = reg;
      setDials(reg);
      var heroDiff = null;
      regEls.forEach(function (el) {
        var v = variant(el, reg);
        var d = rewrite(el, v.text, { lang: v.lang, instant: opts.instant, still: opts.demo });
        if (el === hero) heroDiff = d;
      });
      if (hero) {
        setReadout(opts.instant ? "formal" : prev, reg, heroDiff && heroDiff.changed ? heroDiff :
          (opts.instant && reg !== "formal" ? diff(words(hero.getAttribute("data-formal")), words(stateOf(hero).text)) : null));
        if (live && !opts.instant && heroDiff && heroDiff.changed) {
          var v = variant(hero, reg);
          if (v.lang) live.setAttribute("lang", v.lang); else live.removeAttribute("lang");
          live.textContent = v.text;
        }
      }
      if (opts.manual) {
        store("register", reg);
        if (hint) hint.classList.remove("show");
        if (heroDiff && heroDiff.changed) doc.dispatchEvent(new CustomEvent("souro:rewrite"));
      }
      if (opts.demo && hint) hint.classList.add("show");
    }

    dials.forEach(function (dial) {
      dial.addEventListener("change", function (e) {
        if (e.target && e.target.checked) choose(e.target.value, { manual: true });
      });
    });

    /* first paint */
    var asked = param("register");
    var saved = REGS.indexOf(asked) >= 0 ? asked : read("register");
    var hasChoice = REGS.indexOf(saved) >= 0;
    reserveAll();
    if (hasChoice && saved !== "formal") choose(saved, { instant: true });
    else { setDials("formal"); setReadout("formal", "formal", null); }

    /* one demonstration edit for a first-time visitor who is looking at the cover */
    if (!hasChoice && hero && !reduced() && param("demo") !== "0") {
      demoTimer = setTimeout(function () {
        var r = hero.getBoundingClientRect();
        if (current !== "formal" || r.bottom < 0 || r.top > window.innerHeight) return;
        choose("plain", { demo: true });
      }, 1500);
    }

    var relayout = debounce(function () { reserveAll(); placeAllThumbs(); }, 120);
    window.addEventListener("resize", relayout);
    doc.addEventListener("souro:layout", function () { placeAllThumbs(); });
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { reserveAll(); placeAllThumbs(); });
    window.addEventListener("load", function () { reserveAll(); placeAllThumbs(); });
  });

  /* 5e. the human judge: votes stay in this browser, nothing is sent anywhere */
  part("judge", function () {
    var box = doc.getElementById("judge");
    var answer = doc.getElementById("judgeAnswer");
    var tally = doc.getElementById("judgeTally");
    var votes = { n: 0, yes: 0 };
    try {
      var raw = JSON.parse(read("judge-votes") || "null");
      if (raw && raw.n >= 0 && raw.yes >= 0) votes = { n: Math.floor(raw.n), yes: Math.min(Math.floor(raw.yes), Math.floor(raw.n)) };
    } catch (e) {}

    function showTally() {
      if (!tally) return;
      tally.hidden = votes.n < 1;
      var n = doc.getElementById("tallyN"), m = doc.getElementById("tallyM"), w = doc.getElementById("tallyWord");
      if (n) n.textContent = votes.n;
      if (m) m.textContent = votes.yes;
      if (w) w.textContent = votes.n === 1 ? "rewrite" : "rewrites";
    }
    showTally();
    if (!box) return;

    doc.addEventListener("souro:rewrite", function () {       /* every manual turn asks again */
      box.classList.remove("voted");
      if (box.hidden) box.hidden = false;
    });
    $$("[data-vote]", box).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var yes = btn.getAttribute("data-vote") === "yes";
        votes.n += 1;
        if (yes) votes.yes += 1;
        store("judge-votes", JSON.stringify(votes));
        if (answer) {
          answer.textContent = (yes ? "Noted: stet, let it stand." : "Noted: queried. Something was lost.") +
            " Your verdict stays on this device.";
        }
        box.classList.add("voted");
        showTally();
      });
    });
  });

  /* ── 6. honorific line, greeting ───────────────────────── */
  part("honorific", function () {
    var group = $("[data-hon]");
    var line = doc.getElementById("honLine");
    var live = doc.getElementById("honLive");
    if (!group || !line) return;
    var inputs = $$("input", group);
    reserve(line, inputs.map(function (i) { return { text: i.getAttribute("data-line") }; }));
    function set(input, instant) {
      var text = input.getAttribute("data-line");
      if (!text) return;
      input.checked = true;
      placeThumb(group);
      var d = rewrite(line, text, { instant: instant });
      if (live && !instant && d.changed) live.textContent = text;
    }
    group.addEventListener("change", function (e) {
      if (!e.target || !e.target.checked) return;
      set(e.target, false);
      store("honorific", e.target.value);
    });
    var saved = read("honorific");
    var start = saved ? $('input[value="' + saved + '"]', group) : null;
    if (start) set(start, true); else placeThumb(group);
    window.addEventListener("resize", debounce(function () {
      reserve(line, inputs.map(function (i) { return { text: i.getAttribute("data-line") }; }));
    }, 150));
  });

  part("greeting", function () {
    var btn = doc.getElementById("greet");
    if (!btn) return;
    var list;
    try { list = JSON.parse(btn.getAttribute("data-greetings")); } catch (e) { return; }
    if (!list || list.length < 2) return;
    var word = $(".greet-word", btn), count = $(".greet-n", btn), i = 0;
    btn.addEventListener("click", function () {
      i = (i + 1) % list.length;
      word.setAttribute("lang", list[i][0]);
      word.textContent = list[i][1];
      if (count) count.textContent = i + 1;
      btn.classList.remove("tick");
      void btn.offsetWidth;
      btn.classList.add("tick");
    });
  });

  /* ── 7. profile-views counter (hidden until the service answers) ── */
  part("views", function () {
    var badge = doc.getElementById("viewsBadge");
    var count = doc.getElementById("viewsCount");
    if (!badge || !count || !("fetch" in window)) return;
    /* The address lives in index.html (data-counter-url on the badge). It is empty for now: the service
       retired the old one (it answers 410 Gone), and asking a dead address on every visit only logs an error. */
    var url = badge.getAttribute("data-counter-url");
    if (!url) return;
    fetch(url)
      .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
      .then(function (data) {
        var n = data && typeof data.count === "number" ? data.count : null;
        if (n === null) return Promise.reject();
        count.textContent = n.toLocaleString();
        badge.hidden = false;
      })
      .catch(function () { /* leave the badge hidden if the service is unavailable */ });
  });

  /* ── 8. atlas: the map library is fetched only when the section comes near ── */
  part("atlas", function () {
    var mapEl = doc.getElementById("worldMap");
    var section = doc.getElementById("travels");
    if (!mapEl || !section) return;
    var CDN = "https://cdn.jsdelivr.net/npm/jsvectormap@1.7.0/dist/";
    var visited = ["DE", "CZ", "HU", "HR", "IT", "ES", "JP", "AE", "CN", "IN"];
    /* Singapore is too small to exist as a region, so it gets a pin instead */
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
    function render() {
      if (typeof window.jsVectorMap === "undefined") return;
      var cs = getComputedStyle(root);
      var teal = cs.getPropertyValue("--teal").trim() || "#0B6B5F";
      var red = cs.getPropertyValue("--red").trim() || "#B4281E";
      var land = cs.getPropertyValue("--rule").trim() || "#D9CFBD";
      var sea = cs.getPropertyValue("--surface").trim() || "#FBF8F1";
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
          initial: { fill: red, stroke: sea, strokeWidth: 1.4, r: 4.5 },
          hover: { fill: red, r: 6 }
        },
        markersSelectable: false
      });
      /* paint visited countries directly on the SVG paths */
      visited.forEach(function (c) {
        var region = mapInstance.regions && mapInstance.regions[c];
        if (region && region.element && region.element.setStyle) region.element.setStyle("fill", teal);
        $$('[data-code="' + c + '"]', mapEl).forEach(function (node) {
          node.style.fill = teal;
          node.setAttribute("fill", teal);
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

  /* ── 9. footer bits ───────────────────────────────────── */
  part("footer", function () {
    var year = doc.getElementById("year");
    if (year) year.textContent = new Date().getFullYear();
    var toTop = doc.getElementById("toTop");
    if (toTop) {
      toTop.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" });
        var mark = $(".rh .wordmark");
        if (mark) mark.focus({ preventScroll: true });
      });
    }
  });
})();
