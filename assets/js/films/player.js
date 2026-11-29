/* ============================================================
   Research films · a tiny deterministic animation player
   ------------------------------------------------------------
   A film is a pure function of time. setup() builds the SVG once
   and returns render(t), which poses every element for second t.
   Because nothing depends on wall-clock state, a film can be
   scrubbed, stepped, replayed, tested at any timestamp, and shown
   as a still frame when motion is not wanted.

   Register a film:

     SouroFilm.register("my-film", {
       title: "Paper title",
       hook: "One line shown before the film starts.",
       duration: 36,                       // seconds
       poster: 30,                         // still frame shown when idle
       beats: [                            // captions, in order
         { at: 0,  caption: "First idea." },
         { at: 6,  caption: "Second idea.", hold: 11.5 }
       ],
       setup: function (svg, f) {          // f = helpers (see `api`)
         var dot = f.el("circle", { r: 8, class: "fi-accent" }, svg);
         return function render(t) {
           f.set(dot, { cx: f.tw(t, 0, 6, 100, 700), cy: 280 });
         };
       }
     });

   Mount point in HTML:  <figure class="film" data-film="my-film"></figure>
   ============================================================ */
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var W = 800, H = 560;
  var defs = {};
  var players = [];
  var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  function reduced() { return !!(mq && mq.matches); }

  /* ── maths ─────────────────────────────────────────────── */
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, p) { return a + (b - a) * p; }
  /* linear progress 0..1 of t through [a, b] */
  function seg(t, a, b) {
    if (b <= a) return t >= b ? 1 : 0;
    return clamp((t - a) / (b - a), 0, 1);
  }
  var ease = {
    linear: function (p) { return p; },
    in: function (p) { return p * p * p; },
    out: function (p) { return 1 - Math.pow(1 - p, 3); },
    inOut: function (p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; },
    soft: function (p) { return p * p * (3 - 2 * p); },
    back: function (p) {
      var c1 = 1.70158, c3 = c1 + 1;
      return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
    }
  };
  /* tween: value going from `from` to `to` while t runs a..b */
  function tw(t, a, b, from, to, fn) {
    return lerp(from, to, (fn || ease.inOut)(seg(t, a, b)));
  }
  /* visibility window: 0 before a, fades in, holds, fades out by b */
  function win(t, a, b, fade) {
    fade = fade == null ? 0.4 : fade;
    if (fade <= 0) return t >= a && t <= b ? 1 : 0;
    return clamp(Math.min(seg(t, a, a + fade), 1 - seg(t, b - fade, b)), 0, 1);
  }
  /* deterministic random numbers (films must not use Math.random) */
  function rng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var x = s;
      x = Math.imul(x ^ (x >>> 15), x | 1);
      x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ── SVG helpers ───────────────────────────────────────── */
  function set(node, attrs) {
    for (var k in attrs) {
      if (!Object.prototype.hasOwnProperty.call(attrs, k)) continue;
      var v = attrs[k];
      if (k === "text") { if (node.textContent !== String(v)) node.textContent = v; }
      else if (v === null || v === undefined) node.removeAttribute(k);
      else node.setAttribute(k, v);
    }
    return node;
  }
  function el(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    if (attrs) set(n, attrs);
    if (parent) parent.appendChild(n);
    return n;
  }
  /* multi-line text: lines is an array of strings */
  function lines(parent, arr, attrs, lineHeight) {
    var t = el("text", attrs, parent);
    var x = attrs && attrs.x != null ? attrs.x : 0;
    for (var i = 0; i < arr.length; i++) {
      el("tspan", { x: x, dy: i === 0 ? 0 : (lineHeight || 30), text: arr[i] }, t);
    }
    return t;
  }
  var uidN = 0;
  function uid(prefix) { uidN += 1; return (prefix || "f") + "-" + uidN; }

  var api = {
    W: W, H: H, el: el, set: set, lines: lines, uid: uid,
    clamp: clamp, lerp: lerp, seg: seg, tw: tw, win: win, ease: ease, rng: rng,
    reduced: reduced
  };

  /* ── icons ─────────────────────────────────────────────── */
  var ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/></svg>',
    replay: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v4.5h4.5"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 6 8.5 12l6 6"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 6l6 6-6 6"/></svg>'
  };

  function html(tag, cls, parent, inner) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (inner != null) n.innerHTML = inner;
    if (parent) parent.appendChild(n);
    return n;
  }
  function fmt(t) {
    var s = Math.floor(t + 0.001);
    return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60);
  }

  /* ── player ────────────────────────────────────────────── */
  function Player(mount, def) {
    var self = this;
    this.mount = mount;
    this.def = def;
    this.duration = def.duration;
    this.beats = (def.beats || []).slice().sort(function (a, b) { return a.at - b.at; });
    this.t = 0;
    this.state = "idle";       // idle | playing | paused | ended
    this.userPaused = false;   // the visitor pressed pause: never auto-resume
    this.autoPaused = false;   // paused by the page (left the viewport, another film, hidden tab)
    this.touched = false;      // the visitor has used this film's controls
    this.ratio = 0;            // how much of the stage is on screen (0..1)
    this.autoTimer = 0;
    this.raf = 0;
    this.last = 0;
    this.beatIndex = -2;

    mount.innerHTML = "";
    mount.classList.add("film-ready");
    mount.setAttribute("data-state", "idle");

    var stage = html("div", "film-stage", mount);
    var svg = el("svg", {
      viewBox: "0 0 " + W + " " + H, role: "img", focusable: "false",
      "aria-label": (def.title || "Research") + ": animated explainer. The steps are listed below the animation."
    }, null);
    stage.appendChild(svg);
    this.svg = svg;

    this.big = html("button", "film-bigplay", stage, ICON.play + "<span>Play the 40-second explainer</span>");
    this.big.type = "button";
    if (def.duration) {
      this.big.lastChild.textContent = "Play · " + Math.round(def.duration) + " seconds";
    }

    var cap = html("p", "film-caption", mount);
    this.capNo = html("span", "film-beat-no", cap);
    this.capText = html("span", "film-caption-text", cap);

    var bar = html("div", "film-controls", mount);
    this.toggle = html("button", "film-btn film-toggle", bar, ICON.play);
    this.toggle.type = "button";
    this.toggle.setAttribute("aria-label", "Play");

    var track = html("div", "film-track", bar);
    this.scrub = html("input", "film-scrub", track);
    this.scrub.type = "range";
    this.scrub.min = 0; this.scrub.max = this.duration; this.scrub.step = 0.05; this.scrub.value = 0;
    this.scrub.setAttribute("aria-label", "Seek through the explainer");
    var ticks = html("div", "film-ticks", track);
    ticks.setAttribute("aria-hidden", "true");
    this.beats.forEach(function (b) {
      if (b.at <= 0) return;
      var tick = html("i", "", ticks);
      tick.style.left = (b.at / self.duration * 100) + "%";
    });

    this.time = html("span", "film-time", bar, "0:00");
    this.prevBtn = html("button", "film-btn film-step", bar, ICON.prev);
    this.prevBtn.type = "button";
    this.prevBtn.setAttribute("aria-label", "Previous step");
    this.nextBtn = html("button", "film-btn film-step", bar, ICON.next);
    this.nextBtn.type = "button";
    this.nextBtn.setAttribute("aria-label", "Next step");

    if (this.beats.length) {
      var det = html("details", "film-steps", mount);
      html("summary", "", det, "Read it as steps");
      var ol = html("ol", "", det);
      this.beats.forEach(function (b) { html("li", "", ol).textContent = b.caption; });
    }

    /* build the picture */
    this.renderFn = null;
    try {
      var r = def.setup(svg, api);
      this.renderFn = typeof r === "function" ? r : (r && r.render) || null;
    } catch (err) {
      this.fail(err);
      return;
    }

    /* events */
    this.big.addEventListener("click", function () { self.touch(); self.userPaused = false; self.play(true); });
    this.toggle.addEventListener("click", function () {
      self.touch();
      if (self.state === "playing") { self.userPaused = true; self.pause(); }
      else { self.userPaused = false; self.play(self.state === "idle" || self.state === "ended"); }
    });
    svg.addEventListener("click", function () { self.toggle.click(); });
    this.scrub.addEventListener("input", function () {
      self.touch();
      self.userPaused = true;
      self.stop("paused");
      self.seek(parseFloat(self.scrub.value));
    });
    this.prevBtn.addEventListener("click", function () { self.step(-1); });
    this.nextBtn.addEventListener("click", function () { self.step(1); });
    mount.addEventListener("keydown", function (e) {
      var tag = e.target && e.target.tagName;
      if (tag === "BUTTON" || tag === "INPUT" || tag === "SUMMARY" || tag === "A") return;
      if (e.key === " " || e.key === "k") { e.preventDefault(); self.toggle.click(); }
    });

    this.showPoster();
    this.observe();
  }

  /* the visitor used this film's controls: from now on it is theirs, and
     its captions are read out (an autoplaying film stays silent) */
  Player.prototype.touch = function () {
    this.touched = true;
    this.capText.setAttribute("aria-live", "polite");
  };

  Player.prototype.fail = function (err) {
    if (window.console && console.error) console.error("[film] " + (this.def.title || "") + ":", err);
    this.mount.setAttribute("data-state", "error");
    this.renderFn = null;
    if (this.big) this.big.hidden = true;   /* nothing to play: no tab stop either */
  };

  Player.prototype.settle = function (i) {
    var b = this.beats[i];
    if (!b) return this.duration;
    if (b.hold != null) return b.hold;
    var next = this.beats[i + 1];
    return (next ? next.at : this.duration) - 0.05;
  };

  Player.prototype.beatAt = function (t) {
    var idx = -1;
    for (var i = 0; i < this.beats.length; i++) if (this.beats[i].at <= t + 1e-6) idx = i;
    return idx;
  };

  Player.prototype.draw = function () {
    if (this.renderFn) {
      try { this.renderFn(this.t); } catch (err) { this.fail(err); return; }
    }
    this.scrub.value = this.t;
    this.scrub.style.setProperty("--p", (this.duration ? this.t / this.duration * 100 : 0) + "%");
    this.time.textContent = fmt(this.t) + " / " + fmt(this.duration);
    var idle = this.state === "idle";
    var idx = idle ? -1 : this.beatAt(this.t);
    if (idx !== this.beatIndex) {
      this.beatIndex = idx;
      if (idx < 0) {
        this.capNo.textContent = "";
        this.capText.textContent = this.def.hook || (this.beats[0] ? this.beats[0].caption : "");
      } else {
        this.capNo.textContent = (idx + 1) + "/" + this.beats.length;
        this.capText.textContent = this.beats[idx].caption;
      }
    }
  };

  Player.prototype.setState = function (s) {
    this.state = s;
    this.mount.setAttribute("data-state", s);
    var playing = s === "playing";
    this.toggle.innerHTML = playing ? ICON.pause : (s === "ended" ? ICON.replay : ICON.play);
    this.toggle.setAttribute("aria-label", playing ? "Pause" : (s === "ended" ? "Replay" : "Play"));
    /* the large Play button exists only on the idle poster: once it is gone
       it must also leave the tab order */
    this.big.hidden = s !== "idle";
  };

  Player.prototype.showPoster = function () {
    this.setState("idle");
    this.t = this.def.poster != null ? this.def.poster : this.duration;
    this.beatIndex = -2;
    this.draw();
  };

  Player.prototype.seek = function (t) {
    this.t = clamp(t, 0, this.duration);
    this.draw();
  };

  Player.prototype.stop = function (state) {
    if (this.raf) { cancelAnimationFrame(this.raf); this.raf = 0; }
    if (state) this.setState(state);
  };

  Player.prototype.pause = function () {
    if (this.state !== "playing") return;
    this.stop("paused");
  };

  Player.prototype.play = function (fromStart) {
    var self = this;
    if (!this.renderFn) return;
    /* one film at a time: the others yield, and may resume later by themselves */
    players.forEach(function (p) { if (p !== self && p.state === "playing") { p.pause(); p.autoPaused = true; } });
    if (fromStart || this.t >= this.duration - 0.01) this.t = 0;
    this.autoPaused = false;
    this.setState("playing");
    this.beatIndex = -2;
    this.draw();
    this.last = 0;
    if (this.raf) cancelAnimationFrame(this.raf);
    var tick = function (now) {
      if (self.state !== "playing") return;
      if (self.last) self.t += Math.min((now - self.last) / 1000, 0.1);
      self.last = now;
      if (self.t >= self.duration) {
        self.t = self.duration;
        self.draw();
        self.raf = 0;
        self.setState("ended");
        autoAll(self);   /* a film waiting its turn on screen may start now */
        return;
      }
      self.draw();
      self.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  };

  /* jump to the settled picture of the previous / next step */
  Player.prototype.step = function (dir) {
    if (!this.beats.length) return;
    var cur = this.state === "idle" ? -1 : this.beatAt(this.t);
    var target = clamp(cur + dir, 0, this.beats.length - 1);
    if (this.state === "idle" && dir < 0) target = 0;
    this.touch();
    this.userPaused = true;
    this.stop("paused");
    this.seek(this.settle(target));
  };

  /* autoplay while on screen, pause when scrolled away.
     A film starts only after it has stayed at least 60% visible for a
     moment (so scrolling past does not start it), and only if no other
     film is playing in view. A film the visitor never touched goes back
     to its poster when it leaves, so it never rests on a half-drawn frame. */
  Player.prototype.tryAuto = function () {
    var self = this;
    if (!this.renderFn || reduced() || document.hidden || this.userPaused) return;
    /* in view, and not only just arrived (a pending timer means the 0.4 s is not up yet) */
    if (this.ratio < 0.6 || this.autoTimer) return;
    if (this.state !== "idle" && !(this.state === "paused" && this.autoPaused)) return;
    for (var i = 0; i < players.length; i++) {
      var p = players[i];
      if (p !== self && p.state === "playing" && p.ratio >= 0.6) return;
    }
    this.play(this.state === "idle");
  };

  function autoAll(except) {
    players.forEach(function (p) { if (p !== except) p.tryAuto(); });
  }

  /* scrolled away: stop. Whether it was playing or had already yielded to
     another film, a film the visitor never touched returns to its poster. */
  Player.prototype.leave = function () {
    if (this.state === "playing") { this.pause(); this.autoPaused = true; }
    if (this.state === "paused" && this.autoPaused && !this.touched) {
      this.autoPaused = false;
      this.showPoster();
    }
  };

  Player.prototype.observe = function () {
    var self = this;
    if (!("IntersectionObserver" in window)) return;
    if (this.mount.hasAttribute("data-noauto")) return;
    var io = new IntersectionObserver(function (entries) {
      self.ratio = entries[entries.length - 1].intersectionRatio;
      if (self.ratio >= 0.6) {
        if (!self.autoTimer) {
          self.autoTimer = setTimeout(function () { self.autoTimer = 0; self.tryAuto(); }, 400);
        }
        return;
      }
      if (self.autoTimer) { clearTimeout(self.autoTimer); self.autoTimer = 0; }
      if (self.ratio < 0.2) self.leave();
      /* this film no longer holds the floor: one that has been waiting in view may start */
      autoAll(self);
    }, { threshold: [0, 0.2, 0.6, 1] });
    io.observe(this.mount.querySelector(".film-stage"));
  };

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      players.forEach(function (p) { if (p.state === "playing") { p.pause(); p.autoPaused = true; } });
    } else {
      autoAll(null);
    }
  });

  /* a still frame drawn before the web fonts arrived may have measured
     text with the fallback font: draw it again once they are in */
  if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
    document.fonts.ready.then(function () {
      players.forEach(function (p) { if (p.state !== "playing" && p.renderFn) p.draw(); });
    });
  }

  /* ── registry ──────────────────────────────────────────── */
  function mountOne(node) {
    if (node.__film) return node.__film;
    var def = defs[node.getAttribute("data-film")];
    if (!def) return null;
    var p = new Player(node, def);
    node.__film = p;
    players.push(p);
    return p;
  }
  function mountAll(root) {
    var nodes = (root || document).querySelectorAll(".film[data-film]");
    for (var i = 0; i < nodes.length; i++) mountOne(nodes[i]);
  }
  function register(name, def) {
    defs[name] = def;
    if (document.readyState !== "loading") mountAll();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { mountAll(); });
  }

  window.SouroFilm = {
    register: register, mountAll: mountAll, players: players, api: api, W: W, H: H
  };
})();
