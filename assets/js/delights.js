/*
 * delights.js  ·  two small pleasures for souro.github.io
 *
 * 1. The tea cup (scroll progress)
 *    Mount:  <button class="chai" data-chai type="button" aria-label="Back to top"></button>
 *    A small Bengali clay cup (a bhnar) is drawn into the button. It fills with
 *    ginger milk tea as the page scrolls, steams when the page ends, and a click
 *    returns to the top.
 *
 * 2. The Monty Hall doors
 *    Mount:  <div class="doors" data-doors></div>
 *    A playable three-door game: pick, the host shows a goat, stay or switch.
 *    The visitor's own tally lives in localStorage under "monty-tally". Nothing
 *    is sent anywhere.
 *
 * Both start by themselves on DOMContentLoaded for every matching mount, do
 * nothing when a mount is missing, and add no globals.
 *
 * To remove: delete the two mount elements from index.html, delete the
 * <script> tag for this file and the <link> for assets/css/delights.css, then
 * delete both files. Nothing else depends on them.
 */
(function () {
  "use strict";

  var win = window;
  var doc = document;

  function reducedMotion() {
    try {
      return !!(win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch (e) {
      return false;
    }
  }

  function guard(fn) {
    return function () {
      try {
        return fn.apply(this, arguments);
      } catch (e) {
        /* a delight must never break the page */
      }
    };
  }

  function toggle(el, name, on) {
    if (on) el.classList.add(name); else el.classList.remove(name);
  }

  function raf(fn) {
    return (win.requestAnimationFrame || function (f) { return win.setTimeout(function () { f(Date.now()); }, 16); })(fn);
  }

  function caf(id) {
    (win.cancelAnimationFrame || win.clearTimeout)(id);
  }

  /* ------------------------------------------------------------------ *
   * 1. The tea cup
   * ------------------------------------------------------------------ */

  /* geometry of the cup inside a 30 x 36 box (1 unit = 1 CSS px) */
  var CUP = { rimY: 12, floorY: 28.6, halfTop: 9.25, taper: 0.265 };
  var CUP_WALL = "M5.75 12 L9.75 27.1 Q10.2 29.25 12.3 29.25 H17.7 Q19.8 29.25 20.25 27.1 L24.25 12";
  var FULL_AT = 0.98;

  var cups = [];
  var cupTick = false;
  var cupSeq = 0;

  function scrollProgress() {
    var se = doc.scrollingElement || doc.documentElement;
    var max = se.scrollHeight - se.clientHeight;
    if (!(max > 1)) return 0;
    var y = win.pageYOffset || se.scrollTop || 0;
    var p = y / max;
    return p < 0 ? 0 : p > 1 ? 1 : p;
  }

  function paintCup(cup, p) {
    if (Math.abs(p - cup.p) < 0.0005) return;
    cup.p = p;
    var level = CUP.floorY - (CUP.floorY - CUP.rimY) * p;
    var half = CUP.halfTop - (level - CUP.rimY) * CUP.taper - 0.35;
    cup.body.setAttribute("y", level.toFixed(2));
    cup.surface.setAttribute("cy", level.toFixed(2));
    cup.surface.setAttribute("rx", half.toFixed(2));
    cup.surface.setAttribute("ry", (half * 0.27).toFixed(2));
    cup.tea.style.opacity = p > 0.004 ? "1" : "0";
    toggle(cup.btn, "is-full", p >= FULL_AT);
  }

  var paintCups = guard(function () {
    cupTick = false;
    var p = scrollProgress();
    for (var i = 0; i < cups.length; i++) paintCup(cups[i], p);
  });

  function requestCupPaint() {
    if (cupTick) return;
    cupTick = true;
    raf(paintCups);
  }

  function initChai(btn) {
    /* only the button mount: a stray data-chai on other content (a register sentence, say) must never
       be emptied and turned into a cup. The register's own attribute is data-over-chai. */
    if (btn.tagName !== "BUTTON") return;
    if (btn.getAttribute("data-chai") === "ready") return;
    var clip = "chai-clip-" + (++cupSeq);
    btn.innerHTML =
      '<svg class="chai__svg" viewBox="0 0 30 36" width="30" height="36" aria-hidden="true" focusable="false">' +
        '<defs><clipPath id="' + clip + '"><path d="' + CUP_WALL + ' A9.25 2.5 0 0 0 5.75 12 Z"/></clipPath></defs>' +
        '<g class="chai__steam">' +
          '<path d="M10.6 7.4 C9 5.6 12.2 4.6 10.6 2.6"/>' +
          '<path d="M15 7 C13.2 4.9 16.8 3.4 15 1"/>' +
          '<path d="M19.4 7.4 C17.8 5.6 21 4.6 19.4 2.6"/>' +
        '</g>' +
        '<g class="chai__tea" clip-path="url(#' + clip + ')" style="opacity:0">' +
          '<rect class="chai__liquid" x="4" y="28.6" width="22" height="20"/>' +
          '<ellipse class="chai__surface" cx="15" cy="28.6" rx="5" ry="1.4"/>' +
        '</g>' +
        '<path class="chai__line" d="' + CUP_WALL + '"/>' +
        '<ellipse class="chai__line" cx="15" cy="12" rx="9.25" ry="2.5"/>' +
      '</svg>';
    btn.setAttribute("data-chai", "ready");
    if (!btn.getAttribute("aria-label")) btn.setAttribute("aria-label", "Back to top");
    if (!btn.getAttribute("title")) btn.setAttribute("title", "Scroll fills the cup. Click to return to the top.");

    btn.addEventListener("click", guard(function () {
      var smooth = !reducedMotion();
      try {
        win.scrollTo({ top: 0, left: 0, behavior: smooth ? "smooth" : "auto" });
      } catch (e) {
        win.scrollTo(0, 0);
      }
    }));

    cups.push({
      btn: btn,
      p: -1,
      tea: btn.querySelector(".chai__tea"),
      body: btn.querySelector(".chai__liquid"),
      surface: btn.querySelector(".chai__surface")
    });
  }

  function initCups() {
    var mounts = doc.querySelectorAll("button.chai[data-chai]");
    for (var i = 0; i < mounts.length; i++) guard(initChai)(mounts[i]);
    if (!cups.length) return;
    win.addEventListener("scroll", requestCupPaint, { passive: true });
    win.addEventListener("resize", requestCupPaint, { passive: true });
    win.addEventListener("load", requestCupPaint);
    if (typeof win.ResizeObserver === "function" && doc.body) {
      /* the page grows when images load or a <details> opens */
      new win.ResizeObserver(requestCupPaint).observe(doc.body);
    }
    paintCups();
  }

  /* ------------------------------------------------------------------ *
   * 2. The Monty Hall doors
   * ------------------------------------------------------------------ */

  var STORE_KEY = "monty-tally";
  var SIM_GAMES = 1000;
  var SWING_MS = 560;

  var SVG_OPEN = '<svg viewBox="6 6 54 56" aria-hidden="true" focusable="false">';

  var GOAT =
    SVG_OPEN + '<g class="doors__ink">' +
      '<path d="M12 40 C12 35 16 33 22 33 H36 C40 33 42 30 43 26 L44.5 21 C45 18.5 47 17.5 49 18.5 L57 23.5 C58.2 24.4 58 26.2 56.6 26.6 L50 27.5 C48.5 31 47.5 34 47 38 C46.5 43 43 46 38 46 H20 C15 46 12 44 12 40 Z"/>' +
      '<path d="M46.4 18.7 C45 13.4 41 10.4 36.4 10.8"/>' +
      '<path d="M48.6 18.3 C48.2 12.6 44.6 8.6 40 8.2"/>' +
      '<path d="M45 21.6 L40.6 23.6 L44.7 24.4"/>' +
      '<path d="M51.2 27.5 L52.7 33 L54 27.1"/>' +
      '<path d="M12.6 37 C9.6 35.6 9.2 32.6 11.2 30.6"/>' +
      '<path d="M40 45.6 V60 M35 46 V60 M21 46 V60 M16 44.6 V60"/>' +
      '<path d="M39 60.25 H42 M34 60.25 H37 M20 60.25 H23 M15 60.25 H18"/>' +
    '</g><circle class="doors__dot" cx="50.4" cy="22.2" r="0.95"/></svg>';

  var TEA =
    SVG_OPEN +
      '<ellipse class="doors__teafill" cx="32" cy="32" rx="15" ry="3.5"/>' +
      '<g class="doors__ink">' +
        '<path d="M15 32 L21.2 56.4 Q22.1 60.25 26 60.25 H38 Q41.9 60.25 42.8 56.4 L49 32"/>' +
        '<ellipse cx="32" cy="32" rx="17" ry="4.6"/>' +
      '</g>' +
      '<g class="doors__ink doors__ink--fine">' +
        '<path d="M17.4 39.5 Q32 43.9 46.6 39.5"/>' +
        '<path d="M19.2 46.5 Q32 50.3 44.8 46.5"/>' +
        '<path d="M24 23 C20.6 19 27.4 16 24 11.6"/>' +
        '<path d="M32 22 C28.4 17.4 35.6 13.4 32 8.2"/>' +
        '<path d="M40 23 C36.6 19 43.4 16 40 11.6"/>' +
      '</g></svg>';

  var SAY_START = "Behind one door is a cup of ginger milk tea. Behind the other two, goats. Pick a door.";
  var WHY = "Your first pick is right one time in three, and the host, who knows where the tea is, " +
            "always opens a goat door, so the other closed door holds the tea the remaining two times in three.";

  function rnd(n) {
    return Math.floor(Math.random() * n) % n;
  }

  function commas(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  /* one honest game, host included; returns true when the tea is won */
  function playOnce(doSwitch) {
    var prize = rnd(3), pick = rnd(3), goats = [], i;
    for (i = 0; i < 3; i++) if (i !== pick && i !== prize) goats.push(i);
    var host = goats[rnd(goats.length)];
    var fin = doSwitch ? 3 - pick - host : pick;
    return fin === prize;
  }

  function readTally() {
    var t = { sw: { w: 0, n: 0 }, st: { w: 0, n: 0 } };
    try {
      var raw = JSON.parse(win.localStorage.getItem(STORE_KEY) || "null");
      if (raw && typeof raw === "object") {
        ["sw", "st"].forEach(function (k) {
          var r = raw[k];
          if (r && isFinite(r.w) && isFinite(r.n) && r.w >= 0 && r.n >= r.w) {
            t[k] = { w: Math.floor(r.w), n: Math.floor(r.n) };
          }
        });
      }
    } catch (e) { /* private mode or bad data: start from zero */ }
    return t;
  }

  function writeTally(t) {
    try {
      win.localStorage.setItem(STORE_KEY, JSON.stringify(t));
    } catch (e) { /* storage unavailable: the tally lasts for this visit only */ }
  }

  function doorMarkup(i) {
    return '<button type="button" class="door" data-door="' + i + '" aria-label="Door ' + (i + 1) + '">' +
      '<span class="door__frame" aria-hidden="true">' +
        '<span class="door__behind"></span>' +
        '<span class="door__leaf">' +
          '<span class="door__panel door__panel--top"><span class="door__num">' + (i + 1) + '</span></span>' +
          '<span class="door__panel door__panel--low"></span>' +
          '<span class="door__knob"></span>' +
        '</span>' +
      '</span>' +
      '<span class="door__tag" aria-hidden="true"></span>' +
    '</button>';
  }

  function rowMarkup(key, name, theoryPct, theoryText, sim) {
    return '<div class="doors__row" data-row="' + key + '">' +
      '<span class="doors__name">' + name + '</span>' +
      '<span class="doors__val">no games yet</span>' +
      '<span class="doors__bar' + (sim ? ' doors__bar--sim' : '') + '" aria-hidden="true">' +
        '<span class="doors__fill"></span>' +
        '<span class="doors__tick" style="left:' + theoryPct + '%"></span>' +
      '</span>' +
      '<span class="doors__theory"><span style="left:' + theoryPct + '%">theory ' + theoryText + '</span></span>' +
    '</div>';
  }

  function initDoors(root) {
    if (root.getAttribute("data-doors") === "ready") return;

    var two3 = (200 / 3).toFixed(3), one3 = (100 / 3).toFixed(3);

    root.innerHTML =
      '<div class="doors__kicker">Try it <span aria-hidden="true">·</span> the goat puzzle, playable</div>' +
      '<div class="doors__grid">' +
        '<div class="doors__play">' +
          '<div class="doors__say" role="status" aria-live="polite" aria-atomic="true">' + SAY_START + '</div>' +
          '<div class="doors__stage">' + doorMarkup(0) + doorMarkup(1) + doorMarkup(2) + '</div>' +
          '<div class="doors__actions">' +
            '<div class="doors__act doors__act--pick"><span class="doors__hint">Any door will do.</span></div>' +
            '<div class="doors__act doors__act--choose">' +
              '<button type="button" class="doors__btn" data-act="stay">Stay</button>' +
              '<button type="button" class="doors__btn" data-act="switch">Switch</button>' +
            '</div>' +
            '<div class="doors__act doors__act--done">' +
              '<button type="button" class="doors__btn" data-act="again">Play again</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="doors__score">' +
          '<div class="doors__block">' +
            '<div class="doors__blockhead">' +
              '<span class="doors__label">Your games</span>' +
              '<button type="button" class="doors__reset" data-act="reset" aria-label="Reset your tally">reset</button>' +
            '</div>' +
            rowMarkup("sw", "Switched", two3, "2 in 3", false) +
            rowMarkup("st", "Stayed", one3, "1 in 3", false) +
          '</div>' +
          '<div class="doors__block doors__block--sim">' +
            '<div class="doors__blockhead">' +
              '<span class="doors__label">Simulated visitors</span>' +
            '</div>' +
            rowMarkup("simsw", "Switched", two3, "2 in 3", true) +
            rowMarkup("simst", "Stayed", one3, "1 in 3", true) +
            '<button type="button" class="doors__btn doors__btn--quiet" data-act="sim">Let 1,000 visitors play</button>' +
          '</div>' +
        '</div>' +
        '<div class="doors__why">' +
          '<div class="doors__whyhead">' +
            '<span class="doors__label">Why switching wins</span>' +
            '<span class="doors__whyhint">sealed until you play one round</span>' +
          '</div>' +
          '<div class="doors__whytext"><span class="doors__seal" aria-hidden="true">' + WHY + '</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="doors__sr" role="status" aria-live="polite" aria-atomic="true"></div>';

    root.setAttribute("data-doors", "ready");
    if (!root.getAttribute("role")) root.setAttribute("role", "group");
    if (!root.getAttribute("aria-label")) root.setAttribute("aria-label", "The Monty Hall problem, playable");

    var q = function (sel) { return root.querySelector(sel); };
    var say = q(".doors__say");
    var srLive = q(".doors__sr");
    var stage = q(".doors__stage");
    var btnStay = q('[data-act="stay"]');
    var btnSwitch = q('[data-act="switch"]');
    var btnAgain = q('[data-act="again"]');
    var btnReset = q('[data-act="reset"]');
    var seal = q(".doors__seal");
    var doors = [];
    var rows = {};
    var i;

    var doorEls = root.querySelectorAll(".door");
    for (i = 0; i < doorEls.length; i++) {
      doors.push({
        btn: doorEls[i],
        behind: doorEls[i].querySelector(".door__behind"),
        tag: doorEls[i].querySelector(".door__tag"),
        shown: ""
      });
    }
    var rowEls = root.querySelectorAll(".doors__row");
    for (i = 0; i < rowEls.length; i++) {
      rows[rowEls[i].getAttribute("data-row")] = {
        val: rowEls[i].querySelector(".doors__val"),
        fill: rowEls[i].querySelector(".doors__fill")
      };
    }

    var tally = readTally();
    var game = null;
    var clearTimer = 0;
    var simFrame = 0;

    function setRow(row, wins, games) {
      row.val.textContent = games ? "won " + commas(wins) + " of " + commas(games) : "no games yet";
      row.fill.style.transform = "scaleX(" + (games ? (wins / games).toFixed(4) : 0) + ")";
    }

    function paintTally() {
      setRow(rows.sw, tally.sw.w, tally.sw.n);
      setRow(rows.st, tally.st.w, tally.st.n);
      var played = tally.sw.n + tally.st.n > 0;
      btnReset.style.visibility = played ? "visible" : "hidden";
      /* the reason is unsealed by the first finished game and then stays readable */
      if (played && !root.classList.contains("has-played")) {
        root.classList.add("has-played");
        seal.removeAttribute("aria-hidden");
      }
    }

    function setBehind(door, what) {
      if (door.shown === what) return;
      door.shown = what;
      door.behind.innerHTML = what === "tea" ? TEA : what === "goat" ? GOAT : "";
    }

    function clearClosed() {
      clearTimer = 0;
      for (var k = 0; k < doors.length; k++) {
        if (!doors[k].btn.classList.contains("is-open")) setBehind(doors[k], "");
      }
    }

    function setSay(lead, rest) {
      say.textContent = "";
      if (lead) {
        var b = doc.createElement("strong");
        b.textContent = lead;
        say.appendChild(b);
        say.appendChild(doc.createTextNode(" "));
      }
      say.appendChild(doc.createTextNode(rest));
    }

    function paint() {
      var s = game.stage;
      root.setAttribute("data-stage", s);
      for (var k = 0; k < doors.length; k++) {
        var d = doors[k], n = k + 1;
        var open = s === "done" || (s === "choose" && k === game.host);
        var mine = s === "choose" ? k === game.pick : s === "done" ? k === game.fin : false;
        var what = k === game.prize ? "tea" : "goat";
        var label = "Door " + n, tag = "";

        if (open) setBehind(d, what);
        toggle(d.btn, "is-open", open);
        toggle(d.btn, "is-picked", mine);

        if (s === "choose") {
          if (k === game.host) { label += ", opened by the host: a goat"; tag = "goat"; }
          else if (mine) { label += ", your pick. Press to stay."; tag = "your pick"; }
          else { label += ". Press to switch."; }
        } else if (s === "done") {
          label += ", open: " + (what === "tea" ? "the tea" : "a goat") + (mine ? ". Your door." : "");
          tag = mine ? "your door" : what;
        }
        d.btn.setAttribute("aria-label", label);
        d.tag.textContent = tag;
        if (open) d.btn.setAttribute("aria-disabled", "true");
        else d.btn.removeAttribute("aria-disabled");
      }
      if (s === "choose") {
        btnStay.setAttribute("aria-label", "Stay with door " + (game.pick + 1));
        btnSwitch.setAttribute("aria-label", "Switch to door " + (game.other + 1));
      }
    }

    function focusWithin() {
      var a = doc.activeElement;
      return !!(a && a !== doc.body && root.contains(a));
    }

    function newGame(moveFocus) {
      game = { stage: "pick", prize: rnd(3), pick: -1, host: -1, other: -1, fin: -1 };
      paint();
      setSay("", SAY_START);
      if (clearTimer) win.clearTimeout(clearTimer);
      if (reducedMotion()) clearClosed();
      else clearTimer = win.setTimeout(guard(clearClosed), SWING_MS);
      if (moveFocus) doors[0].btn.focus();
    }

    function pick(k) {
      var goats = [], j;
      if (clearTimer) { win.clearTimeout(clearTimer); clearClosed(); }
      for (j = 0; j < 3; j++) if (j !== k && j !== game.prize) goats.push(j);
      game.pick = k;
      game.host = goats[rnd(goats.length)];
      game.other = 3 - game.pick - game.host;
      game.stage = "choose";
      paint();
      setSay("", "You picked door " + (k + 1) + ". The host opens door " + (game.host + 1) +
        ": a goat. Stay with door " + (k + 1) + ", or switch to door " + (game.other + 1) + "?");
    }

    function decide(choice) {
      var had = focusWithin();
      var switched = choice === "switch";
      game.fin = switched ? game.other : game.pick;
      game.stage = "done";
      var won = game.fin === game.prize;
      var bucket = switched ? tally.sw : tally.st;
      bucket.n += 1;
      if (won) bucket.w += 1;
      writeTally(tally);
      paint();
      paintTally();
      var did = switched ? "You switched to door " + (game.fin + 1) : "You stayed with door " + (game.fin + 1);
      if (won) setSay("Tea.", did + " and won.");
      else setSay("A goat.", did + "; the tea was behind door " + (game.prize + 1) + ".");
      if (had) btnAgain.focus();
    }

    function runSim(instant) {
      var a = [0], b = [0], n;
      for (n = 1; n <= SIM_GAMES; n++) {
        a[n] = a[n - 1] + (playOnce(true) ? 1 : 0);
        b[n] = b[n - 1] + (playOnce(false) ? 1 : 0);
      }
      if (simFrame) { caf(simFrame); simFrame = 0; }

      function show(k) {
        setRow(rows.simsw, a[k], k);
        setRow(rows.simst, b[k], k);
      }
      function finish() {
        show(SIM_GAMES);
        srLive.textContent = "Simulated " + commas(SIM_GAMES) + " visitors for each strategy. Switching won " +
          commas(a[SIM_GAMES]) + ". Staying won " + commas(b[SIM_GAMES]) + ".";
      }

      toggle(root, "has-sim", true);
      if (instant || reducedMotion()) { finish(); return; }

      var t0 = null, dur = 1500;
      var step = guard(function (ts) {
        if (t0 === null) t0 = ts;
        var t = (ts - t0) / dur;
        if (!(t < 1)) { simFrame = 0; finish(); return; }
        /* slow at first so the early wobble is visible, then it settles */
        show(Math.max(1, Math.round(SIM_GAMES * t * t)));
        simFrame = raf(step);
      });
      simFrame = raf(step);
    }

    root.addEventListener("click", guard(function (ev) {
      var t = ev.target;
      while (t && t !== root && !(t.getAttribute && (t.getAttribute("data-door") !== null || t.getAttribute("data-act")))) {
        t = t.parentNode;
      }
      if (!t || t === root) return;

      var act = t.getAttribute("data-act");
      if (act === "stay" || act === "switch") { if (game.stage === "choose") decide(act); return; }
      if (act === "again") { newGame(focusWithin()); return; }
      if (act === "sim") { runSim(false); return; }
      if (act === "reset") {
        tally = { sw: { w: 0, n: 0 }, st: { w: 0, n: 0 } };
        writeTally(tally);
        paintTally();
        srLive.textContent = "Your tally is back to zero.";
        if (focusWithin()) doors[0].btn.focus();
        return;
      }

      var k = parseInt(t.getAttribute("data-door"), 10);
      if (!(k >= 0 && k < 3)) return;
      if (game.stage === "pick") pick(k);
      else if (game.stage === "choose" && k !== game.host) decide(k === game.pick ? "stay" : "switch");
    }));

    /* left and right arrows walk along the doors; Tab still works as usual */
    stage.addEventListener("keydown", guard(function (ev) {
      var step = ev.key === "ArrowRight" ? 1 : ev.key === "ArrowLeft" ? -1 : 0;
      if (!step) return;
      for (var k = 0; k < doors.length; k++) {
        if (doors[k].btn === doc.activeElement) {
          doors[(k + step + doors.length) % doors.length].btn.focus();
          ev.preventDefault();
          return;
        }
      }
    }));

    paintTally();
    newGame(false);
  }

  /* ------------------------------------------------------------------ */

  var started = false;
  var start = guard(function () {
    if (started) return;
    started = true;
    guard(initCups)();
    var mounts = doc.querySelectorAll("[data-doors]");
    for (var i = 0; i < mounts.length; i++) guard(initDoors)(mounts[i]);
  });

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", start);
  else start();
})();
