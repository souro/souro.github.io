/* ============================================================
   Research film: "actions"
   ------------------------------------------------------------
   Paper   Actions Speak Louder than Words: Measuring Cross-Lingual
           Policy Retention in Tool-Using Agents (COLM 2026)
   Source  research digest scratchpad/research/actions.md (talk
           slides T1-T13 and the camera-ready). Every number, name
           and example below comes from that digest. Do not add
           figures that are not in it.

   Accuracy guards (keep them if you edit):
     - The six routes are ONE real rollout per language (Qwen3-235B,
       XQuAD item 8, T = 0.5) and are labelled "not typical".
     - "71-73%" always travels with "under greedy decoding".
     - The run-twice traces in beats 4-5 are illustrative and say so.
     - In beat 6 only the four sampling values (0.92, 0.86, 0.83,
       0.79), the greedy band (0.71-0.73) and the two spreads (13.6
       and 2.6 points) are data. Where each dot sits inside the band
       is not, and the label says "all four".
     - Only English and Greek get a "right answer" tick: the digest
       vouches for those two answers and no others.

   Beats (seconds)
     1   0.0  The question, in English and Hindi, fans out to six languages.
     2   3.8  Six rows fill with tool-call chips, one step per tick:
              English 1, Chinese 2, Hindi 3, Arabic 4, Greek 9,
              German 9 and no answer. English and Greek get a tick.
     3  11.8  Routes fade and only the answers stay lit (what benchmarks
              grade), then every route relights with an outline (what
              this work measures). A two-part key appears under the rows.
     4  17.0  Method: each language runs twice. Brackets compare the two
              runs within a language, a dotted link compares across.
     5  23.2  The two labels drop into a fraction: retention.
              (Denominator first, so nothing flies over other text.)
     6  27.6  Result: four hollow dots (sampling) pause, then slide into
              one narrow band (greedy). Big number 71-73%.
     7  35.6  English pivot: Hindi task, Translate, reasoning that is
              about 99% ASCII; pause; the instruction bounces off.
     8  42.4  Takeaway: same answer, different route. End card.

   Pacing: beats 6 and 7 carry the most text, so each has a rest in
   the middle and at least 1.5 s on its finished picture. The time
   comes from a quicker step counter in beat 2.

   Poster: 9.2 s, all six routes complete, before the English/Greek
   highlight and before the key. The rows end at y = 400 so that the
   play button clears them on a phone-width stage as well.

   Colour roles: teal = the model's own consistency and the result,
   red = across languages / failure, marigold = the human instruction.
   Tools: Search = c4, Translate = c5, Finish = solid ink.

   Layout notes: chip widths and the centring numbers marked
   "measured" are text widths in the site fonts (Anek Latin,
   Newsreader). If you change a label, re-check the frame in
   films/preview.html?film=actions&t=SECONDS
   ============================================================ */
(function () {
  "use strict";

  /* beat start times; everything below is written relative to these */
  var B1 = 0, B2 = 3.8, B3 = 11.8, B4 = 17, B5 = 23.2, B6 = 27.6, B7 = 35.6, B8 = 42.4, END = 46;

  SouroFilm.register("actions", {
    title: "Actions Speak Louder than Words",
    hook: "Ask an AI agent the same question in English and in Greek: same right answer, one step versus nine.",
    duration: END,
    poster: B2 + 5.4,
    beats: [
      { at: B1, hold: 3.3, caption: "Ask an AI agent the same question in six languages. Does it act the same?" },
      { at: B2, hold: B2 + 7.0, caption: "In one real example, the same right answer takes one step in English, nine in Greek." },
      { at: B3, hold: B3 + 4.1, caption: "Multilingual benchmarks grade only the final answer. This work measures the route: the sequence of tool calls." },
      { at: B4, hold: B4 + 5.5, caption: "Run every task twice. Compare the two runs within a language, then across languages." },
      { at: B5, hold: B5 + 3.7, caption: "Retention is their ratio: how much self-consistency survives a change of language." },
      { at: B6, hold: B6 + 6.8, caption: "Under greedy decoding (no random sampling), four frontier models keep just 71–73% of their own consistency." },
      { at: B7, hold: B7 + 5.8, caption: "Agents plan in English. Told to reason in the task's language, under 1% comply." },
      { at: B8, hold: END, caption: "Equally accurate in two languages is not equally trustworthy in both." }
    ],

    setup: function (svg, f) {
      var el = f.el, set = f.set, tw = f.tw, seg = f.seg, E = f.ease;

      /* ── small helpers ─────────────────────────────────── */
      function r2(v) { return Math.round(v * 100) / 100; }
      /* linear 0..1 starting at a, lasting d seconds */
      function fade(t, a, d) { return seg(t, a, a + (d == null ? 0.5 : d)); }
      function op(n, v) { n.setAttribute("opacity", r2(v < 0 ? 0 : v > 1 ? 1 : v)); }
      function at(x, y, s) {
        return "translate(" + r2(x) + " " + r2(y) + ")" + (s == null ? "" : " scale(" + r2(s) + ")");
      }
      /* a stroke that draws itself: p = 0 hidden, 1 complete */
      function drawable(node) { return set(node, { pathLength: 1, "stroke-dasharray": 1 }); }
      function draw(node, p) {
        node.setAttribute("stroke-dashoffset", r2(1 - p));
        node.setAttribute("opacity", p <= 0.001 ? 0 : 1);
      }
      function roundRect(x, y, w, h, r) {
        return "M" + (x + r) + " " + y + "H" + (x + w - r) + "A" + r + " " + r + " 0 0 1 " + (x + w) + " " + (y + r) +
          "V" + (y + h - r) + "A" + r + " " + r + " 0 0 1 " + (x + w - r) + " " + (y + h) +
          "H" + (x + r) + "A" + r + " " + r + " 0 0 1 " + x + " " + (y + h - r) +
          "V" + (y + r) + "A" + r + " " + r + " 0 0 1 " + (x + r) + " " + y + "Z";
      }
      function tickMark(parent, x, y) {
        return drawable(el("path", {
          d: "M-8 0L-2.5 6L8 -7", transform: at(x, y),
          class: "fi-none st-good lc-round", "stroke-width": 3
        }, parent));
      }

      /* ── tool chips ────────────────────────────────────── */
      /* w = chip width, tl = measured label width at 20 units, 85% width, weight 500.
         The label is class t-cond: films.css narrows it further on a phone (23 units at
         75% width), which fills the same tl, so the chips never change size. */
      var TOOLS = {
        S: { label: "Search", w: 58, tl: 46, c: "c4" },
        T: { label: "Translate", w: 76, tl: 64, c: "c5" },
        F: { label: "Finish", w: 52, tl: 40, c: "" }
      };
      var CH = 32, GAP = 4;
      var CHIP_TEXT = "font-weight:500";

      /* a chip drawn around its own centre, so it can scale in place */
      function chip(parent, k) {
        var d = TOOLS[k];
        var g = el("g", {}, parent);
        if (k === "F") {
          el("rect", { x: -d.w / 2, y: -CH / 2, width: d.w, height: CH, rx: 8, class: "fi-ink" }, g);
        } else {
          el("rect", {
            x: -d.w / 2 + 1, y: -CH / 2 + 1, width: d.w - 2, height: CH - 2, rx: 7,
            class: "fi-" + d.c + " st-" + d.c, "fill-opacity": 0.14, "stroke-width": 2
          }, g);
        }
        el("text", {
          x: 0, y: 7, class: "t-xs t-cond ta-m" + (k === "F" ? " fi-bg" : ""), style: CHIP_TEXT,
          textLength: d.tl, lengthAdjust: "spacingAndGlyphs", text: d.label
        }, g);
        return g;
      }
      /* a row of chips for a sequence such as "TTF", starting at x0 */
      function buildRow(parent, seq, x0, y) {
        var x = x0, chips = [];
        for (var i = 0; i < seq.length; i++) {
          var k = seq.charAt(i), w = TOOLS[k].w;
          chips.push({ g: chip(parent, k), x: x + w / 2, y: y, k: k });
          x += w + GAP;
        }
        return { chips: chips, end: x - GAP };
      }
      /* p = 0 hidden, 1 settled; dim multiplies the opacity */
      function poseChip(c, p, dim) {
        set(c.g, { transform: at(c.x, c.y, 0.84 + 0.16 * E.out(p)) });
        op(c.g, Math.min(1, p * 1.7) * (dim == null ? 1 : dim));
      }

      /* ── canvas ────────────────────────────────────────── */
      el("rect", { x: 0, y: 0, width: f.W, height: f.H, class: "fi-bg" }, svg);

      /* ════════════════════════════════════════════════════
         SCENE A (beats 1-3): one question, six routes
         ════════════════════════════════════════════════════ */
      var gA = el("g", {}, svg);

      /* the real example from the digest, shortest route first */
      var ROWS = [
        { name: "English", seq: "F", lw: 72 },
        { name: "Chinese", seq: "SF", lw: 78 },
        { name: "Hindi", seq: "TTF", lw: 52 },
        { name: "Arabic", seq: "TTTF", lw: 64 },
        { name: "Greek", seq: "SSSSSSSSF", lw: 60 },
        { name: "German", seq: "SSSSSSSSS", lw: 80, fail: true }   /* nine searches, no answer */
      ];
      var HEAD_Y = 64, NOTE_Y = 94;                /* question as header, and the provenance line under it */
      var ROW_Y0 = 134, ROW_DY = 50, CHIP_X0 = 146, COUNT_X = 764;   /* labels are up to 93 wide on a phone */
      var STEP_T0 = B2 + 1.4, STEP_DT = 0.36;     /* one tool call per tick, all rows together */

      /* fan from the question to the six language pills (beat 1) */
      /* lw is the label width at 24 units; a phone sets it at 28 (films.css), so the pill
         allows 17% more and the label starts a little in from the padding */
      var PILL_Y = 372, PILL_PAD = 12, PILL_GAP = 12;
      var pillTotal = -PILL_GAP;
      ROWS.forEach(function (r) { r.pw = Math.round(r.lw * 1.17) + 2 * PILL_PAD; r.pin = PILL_PAD + Math.round(r.lw * 0.04); pillTotal += r.pw + PILL_GAP; });
      var px = (f.W - pillTotal) / 2;
      ROWS.forEach(function (r, i) {
        r.px = px; px += r.pw + PILL_GAP;
        r.y = ROW_Y0 + i * ROW_DY;
        r.fan = el("line", { x1: 400, y1: 292, class: "st-line lc-round", "stroke-width": 2 }, gA);
        r.pill = el("rect", { width: r.pw, height: 40, rx: 20, class: "fi-panel st-line", "stroke-width": 2 }, gA);
      });

      /* question: one text that sits in the centre, then becomes the header */
      var qG = el("g", {}, gA);
      el("text", { x: 0, y: 0, class: "t-lg t-display ta-m", style: "font-weight:500", text: "Who won Super Bowl XLIX?" }, qG);
      var Q_HEAD_X = 36 + 367 / 2;                 /* measured: 367 units wide at 0.75 scale */
      var qHi = el("text", { x: 400, y: 268, class: "t-md ta-m", style: "font-weight:400", lang: "hi", text: "सुपर बाउल XLIX किसने जीता?" }, gA);

      var note = el("text", { x: 36, y: NOTE_Y, class: "t-xs fi-muted", text: "one real run per language · Qwen3-235B · T = 0.5 · not typical" }, gA);
      var stepsHdr = el("text", { x: COUNT_X, y: NOTE_Y, class: "t-xs ta-e fi-muted", text: "steps" }, gA);

      /* key for beat 3, under the rows. It appears after the poster frame, so the
         lower centre stays free for the play button. Two lines, one under the other:
         side by side they do not fit at the phone text size. */
      var KEY_Y = 474, KEY_DY = 34;
      var legL = el("g", {}, gA);
      el("rect", { x: CHIP_X0 + 2, y: KEY_Y - 15, width: 26, height: 18, rx: 5, class: "fi-ink" }, legL);
      el("text", { x: CHIP_X0 + 42, y: KEY_Y, class: "t-xs", text: "benchmarks grade the answer" }, legL);
      var legR = el("g", {}, gA);
      el("rect", { x: CHIP_X0, y: KEY_Y + KEY_DY - 15, width: 30, height: 18, rx: 7, class: "fi-none st-muted", "stroke-width": 2 }, legR);
      el("text", { x: CHIP_X0 + 42, y: KEY_Y + KEY_DY, class: "t-xs", text: "this work measures the route" }, legR);

      ROWS.forEach(function (r) {
        r.g = el("g", {}, gA);
        r.label = el("text", { class: "t-sm", text: r.name }, r.g);
        var built = buildRow(r.g, r.seq, CHIP_X0, r.y);
        r.chips = built.chips; r.end = built.end;
        r.lasso = drawable(el("path", {
          d: roundRect(CHIP_X0 - 6, r.y - 21, r.end - CHIP_X0 + 12, 42, 12),
          class: "fi-none st-muted lc-round", "stroke-width": 2
        }, r.g));
        r.count = el("text", { x: COUNT_X, y: r.y + 8, class: "t-sm t-b ta-e num", text: "0" }, r.g);
        if (r.fail) {
          r.cross = el("g", {}, r.g);
          el("path", { d: "M-7 -7L7 7M7 -7L-7 7", class: "fi-none st-drift lc-round", "stroke-width": 3 }, r.cross);
          r.noAns = el("text", { x: COUNT_X, y: r.y + 38, class: "t-xs ta-e fi-drift", text: "no answer" }, r.g);
        }
      });
      /* "same right answer" marks on the two rows the caption compares */
      var tickEn = tickMark(gA, ROWS[0].end + 22, ROWS[0].y);
      var tickEl = tickMark(gA, ROWS[4].end + 20, ROWS[4].y);
      var rightAns = el("text", { x: ROWS[0].end + 42, y: ROWS[0].y + 7, class: "t-xs fi-good", text: "right answer" }, gA);

      function sceneA(t) {
        op(gA, 1 - fade(t, B4, 0.35));
        if (t > B4 + 0.6) return;

        /* question: centre, then header */
        var qm = E.inOut(seg(t, B2, B2 + 1.0));
        var qy0 = tw(t, 0, 0.6, 224, 215, E.out);
        set(qG, { transform: at(f.lerp(400, Q_HEAD_X, qm), f.lerp(qy0, HEAD_Y, qm), f.lerp(1, 0.75, qm)) });
        op(qG, 0.45 + 0.55 * fade(t, 0, 0.4));        /* never a blank first frame */
        op(qHi, fade(t, 0.6, 0.5) * (1 - fade(t, B2, 0.45)));

        op(note, fade(t, B2 + 0.9, 0.5));
        op(stepsHdr, fade(t, B2 + 1.1, 0.5));
        op(legL, fade(t, B3 + 0.7, 0.5));
        op(legR, fade(t, B3 + 2.3, 0.5));

        /* beat 3: the route fades (only the answers stay), then relights */
        var routeOff = fade(t, B3 + 0.6, 0.6);
        /* beat 2 ending: look at English and Greek only */
        var focus = fade(t, B2 + 5.6, 0.6) - fade(t, B3, 0.5);

        ROWS.forEach(function (r, i) {
          /* label: from its pill to the start of its row */
          var arrive = E.out(fade(t, 1.4 + i * 0.14, 0.4));
          var mv = E.inOut(seg(t, B2 + i * 0.04, B2 + 0.9 + i * 0.04));
          var lx = f.lerp(r.px + r.pin, 36, mv), ly = f.lerp(PILL_Y + 8, r.y + 8, mv);
          set(r.label, { x: r2(lx), y: r2(ly) });
          op(r.label, arrive);
          set(r.pill, { x: r2(lx - r.pin), y: r2(ly - 28) });
          op(r.pill, arrive * (1 - fade(t, B2, 0.5)));
          var fp = E.out(fade(t, 1.3 + i * 0.14, 0.45));
          set(r.fan, { x2: r2(f.lerp(400, r.px + r.pw / 2, fp)), y2: r2(f.lerp(292, PILL_Y - 24, fp)) });
          op(r.fan, (fp > 0.001 ? 1 : 0) * (1 - fade(t, B2, 0.35)));

          var dimRow = (i === 0 || i === 4) ? 1 : 1 - 0.7 * focus;
          op(r.g, dimRow);

          r.chips.forEach(function (c, k) {
            var p = fade(t, STEP_T0 + k * STEP_DT, 0.35);
            var relit = fade(t, B3 + 2.2 + k * 0.08, 0.5);
            var dim = c.k === "F" ? 1 : 1 - 0.82 * (routeOff - relit);
            poseChip(c, p, dim);
          });
          var n = f.clamp(Math.floor((t - STEP_T0) / STEP_DT) + 1, 0, r.seq.length);
          set(r.count, { text: n });
          op(r.count, (n > 0 ? fade(t, STEP_T0, 0.3) : 0) * (1 - 0.75 * (routeOff - fade(t, B3 + 3.0, 0.5))));
          draw(r.lasso, E.inOut(seg(t, B3 + 2.3 + i * 0.08, B3 + 3.2 + i * 0.08)));
          if (r.fail) {
            var cp = fade(t, B2 + 4.7, 0.35);
            set(r.cross, { transform: at(r.end + 25, r.y, 0.6 + 0.4 * E.back(cp)) });
            op(r.cross, cp * 1.5);
            op(r.noAns, fade(t, B2 + 4.9, 0.4));
          }
        });

        var tickOut = 1 - fade(t, B3, 0.4);
        draw(tickEn, E.out(fade(t, B2 + 5.8, 0.45)) * (tickOut > 0 ? 1 : 0));
        draw(tickEl, E.out(fade(t, B2 + 6.05, 0.45)) * (tickOut > 0 ? 1 : 0));
        if (tickOut < 1 && tickOut > 0) { op(tickEn, tickOut); op(tickEl, tickOut); }
        op(rightAns, fade(t, B2 + 6.1, 0.4) * tickOut);
      }

      /* ════════════════════════════════════════════════════
         SCENE B (beats 4-5): run twice, then the ratio
         ════════════════════════════════════════════════════ */
      var gB = el("g", {}, svg);
      var bTag = el("text", { x: 36, y: 64, class: "t-xs fi-muted", text: "illustrative traces · run 2 changes only the random seed" }, gB);
      var gBm = el("g", {}, gB);                    /* the part that slides up in beat 5 */
      var B_X0 = 204, Y_EN = [178, 228], Y_HI = [322, 372], B_UP = -62;
      var midEn = (Y_EN[0] + Y_EN[1]) / 2, midHi = (Y_HI[0] + Y_HI[1]) / 2;

      var bLang = [
        el("text", { x: 36, y: midEn + 8, class: "t-sm", text: "English" }, gBm),
        el("text", { x: 36, y: midHi + 8, class: "t-sm", text: "Hindi" }, gBm)
      ];
      /* schematic: within a language the two runs nearly match, across languages they do not */
      var bRuns = [
        { seq: "SF", y: Y_EN[0], run: 1 }, { seq: "SSF", y: Y_EN[1], run: 2 },
        { seq: "TSF", y: Y_HI[0], run: 1 }, { seq: "TTSF", y: Y_HI[1], run: 2 }
      ];
      bRuns.forEach(function (r) {
        r.tag = el("text", { x: 132, y: r.y + 7, class: "t-xs fi-muted", text: "run " + r.run }, gBm);
        r.chips = buildRow(gBm, r.seq, B_X0, r.y).chips;
      });
      var BR_X = 504;
      var brEn = drawable(el("path", { d: "M" + (BR_X - 9) + " " + Y_EN[0] + "H" + BR_X + "V" + Y_EN[1] + "H" + (BR_X - 9), class: "fi-none st-model lc-round", "stroke-width": 2.5 }, gBm));
      var brHi = drawable(el("path", { d: "M" + (BR_X - 9) + " " + Y_HI[0] + "H" + BR_X + "V" + Y_HI[1] + "H" + (BR_X - 9), class: "fi-none st-model lc-round", "stroke-width": 2.5 }, gBm));
      var WITHIN_X = 518, ACROSS_X = 668;   /* "within" is up to 78 wide on a phone: the dotted link starts clear of it */
      var lbEn = el("text", { x: WITHIN_X, y: midEn + 8, class: "t-sm t-b fi-model", text: "within" }, gBm);
      var lbHi = el("text", { x: WITHIN_X, y: midHi + 8, class: "t-sm t-b fi-model", text: "within" }, gBm);
      /* the cross-language link is dotted and revealed top to bottom through a clip */
      var clipId = f.uid("actions-clip");
      var clip = el("clipPath", { id: clipId, clipPathUnits: "userSpaceOnUse" }, el("defs", {}, gBm));
      var clipRect = el("rect", { x: 590, y: midEn - 12, width: 80, height: 0 }, clip);
      var across = el("path", {
        d: "M606 " + midEn + "H652V" + midHi + "H606", "clip-path": "url(#" + clipId + ")",
        class: "fi-none st-accent lc-round", "stroke-width": 3, "stroke-dasharray": "0.1 8"
      }, gBm);
      var lbAcross = el("text", { x: ACROSS_X, y: (midEn + midHi) / 2 + 8, class: "t-sm t-b fi-accent", text: "across" }, gBm);

      /* the fraction (beat 5). Measured: "Retention" is 172 wide at 40 units. */
      /* the bar is as wide as its two lines at the phone text size (about 336 units) */
      var FR_Y = 462, FR_X0 = 340, FR_X1 = 688, FR_C = (FR_X0 + FR_X1) / 2;
      var frName = el("text", { x: 112, y: FR_Y + 13, class: "t-lg t-display", style: "font-weight:500", text: "Retention" }, gB);
      var frEq = el("text", { x: 312, y: FR_Y + 11, class: "t-md ta-m", style: "font-weight:400", text: "=" }, gB);
      var frBar = el("line", { x1: FR_X0, y1: FR_Y, y2: FR_Y, class: "st-ink lc-round", "stroke-width": 2.5 }, gB);
      var frNum = el("text", { x: FR_C, y: FR_Y - 15, class: "t-sm ta-m" }, gB);
      el("tspan", { text: "agreement " }, frNum);
      el("tspan", { class: "fi-accent t-b", text: "across" }, frNum);
      el("tspan", { text: " languages" }, frNum);
      var frDen = el("text", { x: FR_C, y: FR_Y + 32, class: "t-sm ta-m" }, gB);
      el("tspan", { text: "agreement " }, frDen);
      el("tspan", { class: "fi-model t-b", text: "within" }, frDen);
      el("tspan", { text: " a language" }, frDen);
      /* copies of the bracket labels that travel into the fraction */
      var flyA = el("text", { class: "t-sm t-b fi-accent", text: "across" }, gB);
      var flyW = el("text", { class: "t-sm t-b fi-model", text: "within" }, gB);
      /* where the coloured word starts inside its line: asked from the browser so the
         copy lands exactly on it; the numbers are the measured fallback */
      var WORD_AT = "agreement ".length, NUM_WORD_X = 479, DEN_WORD_X = 476;
      function wordX(line, fallback) {
        try {
          var x = line.getStartPositionOfChar(WORD_AT).x;
          if (x > FR_X0 - 40 && x < FR_X1) return x;
        } catch (e) { /* not laid out yet */ }
        return fallback;
      }

      function fly(node, t, a, b, x0, y0, x1, y1) {
        var p = E.out(seg(t, a, b));
        set(node, { x: r2(f.lerp(x0, x1, p)), y: r2(f.lerp(y0, y1, p)) });
        op(node, Math.min(fade(t, a, 0.1), 1 - fade(t, b - 0.35, 0.35)));
      }

      function sceneB(t) {
        /* scene changes dip to paper for a moment only: the first elements of a
           scene start with its group, so the stage is never left empty */
        op(gB, fade(t, B4 + 0.3, 0.4) * (1 - fade(t, B6, 0.35)));
        if (t < B4 || t > B6 + 0.6) return;
        var up = tw(t, B5, B5 + 0.8, 0, B_UP);
        set(gBm, { transform: at(0, up) });

        op(bTag, fade(t, B4 + 0.3, 0.3));
        op(bLang[0], fade(t, B4 + 0.35, 0.35));
        op(bLang[1], fade(t, B4 + 0.5, 0.35));
        bRuns.forEach(function (r, i) {
          var t0 = r.run === 1 ? B4 + 0.9 : B4 + 1.9;
          t0 += (i > 1 ? 0.2 : 0);
          op(r.tag, fade(t, t0 - 0.15, 0.4));
          r.chips.forEach(function (c, k) { poseChip(c, fade(t, t0 + k * 0.16, 0.35)); });
        });
        draw(brEn, E.inOut(fade(t, B4 + 2.9, 0.7)));
        draw(brHi, E.inOut(fade(t, B4 + 3.1, 0.7)));
        op(lbEn, fade(t, B4 + 3.4, 0.4));
        op(lbHi, fade(t, B4 + 3.6, 0.4));
        var ap = E.inOut(fade(t, B4 + 4.0, 0.9));
        set(clipRect, { height: r2(ap * (midHi - midEn + 24)) });
        op(across, ap > 0.001 ? 1 : 0);
        op(lbAcross, fade(t, B4 + 4.6, 0.4));

        /* beat 5 */
        op(frName, fade(t, B5 + 0.6, 0.5));
        op(frEq, fade(t, B5 + 0.8, 0.4));
        /* the bar is ruled once "within" has dropped past its height, so the
           word is never struck through on the way down */
        var bp = E.out(fade(t, B5 + 1.85, 0.6));
        set(frBar, { x2: r2(f.lerp(FR_X0, FR_X1, bp)) });
        op(frBar, bp > 0.001 ? 1 : 0);
        /* the denominator lands first, so nothing flies over the numerator.
           The landing spots are only looked up while a copy is in the air. */
        var flying = t > B5 + 1.2 && t < B5 + 3.0;
        fly(flyW, t, B5 + 1.3, B5 + 2.2, WITHIN_X, midHi + 8 + B_UP, flying ? wordX(frDen, DEN_WORD_X) : DEN_WORD_X, FR_Y + 32);
        op(frDen, fade(t, B5 + 1.9, 0.4));
        fly(flyA, t, B5 + 2.0, B5 + 2.9, ACROSS_X, (midEn + midHi) / 2 + 8 + B_UP, flying ? wordX(frNum, NUM_WORD_X) : NUM_WORD_X, FR_Y - 15);
        op(frNum, fade(t, B5 + 2.6, 0.4));
      }

      /* ════════════════════════════════════════════════════
         SCENE C (beat 6): sampling hid the gap
         ════════════════════════════════════════════════════ */
      var gC = el("g", {}, svg);
      var AX0 = 190, AX1 = 740, V0 = 0.65, V1 = 1.0;
      function vx(v) { return AX0 + (v - V0) / (V1 - V0) * (AX1 - AX0); }
      var Y_S = 156, Y_G = 246, Y_AX = 304;
      var cHead = el("text", { x: 36, y: 70, class: "t-sm", text: "Retention of four frontier models" }, gC);
      var cAxis = el("g", {}, gC);
      el("line", { x1: AX0, x2: AX1, y1: Y_S, y2: Y_S, class: "st-line", "stroke-width": 2 }, cAxis);
      el("line", { x1: AX0, x2: AX1, y1: Y_G, y2: Y_G, class: "st-line", "stroke-width": 2 }, cAxis);
      el("line", { x1: AX0, x2: AX1, y1: Y_AX, y2: Y_AX, class: "st-muted lc-round", "stroke-width": 2 }, cAxis);
      [0.7, 0.8, 0.9, 1.0].forEach(function (v) {
        el("line", { x1: vx(v), x2: vx(v), y1: Y_AX, y2: Y_AX + 8, class: "st-muted lc-round", "stroke-width": 2 }, cAxis);
        el("text", { x: vx(v), y: Y_AX + 32, class: "t-xs ta-m num fi-muted", text: v.toFixed(1) }, cAxis);
      });
      el("text", { x: 36, y: Y_AX + 32, class: "t-xs fi-muted", text: "retention" }, cAxis);
      el("text", { x: 36, y: Y_S - 4, class: "t-sm", text: "sampling" }, cAxis);
      el("text", { x: 36, y: Y_S + 26, class: "t-xs fi-muted num", text: "T = 0.5" }, cAxis);
      el("text", { x: 36, y: Y_G - 4, class: "t-sm", text: "greedy" }, cAxis);
      el("text", { x: 36, y: Y_G + 26, class: "t-xs fi-muted num", text: "T = 0" }, cAxis);

      var SAMPLED = [0.92, 0.86, 0.83, 0.79];        /* T = 0.5, digest storyboard beat 6 */
      var BAND = [0.71, 0.73];                       /* T = 0 */
      var bandRect = el("rect", {
        x: vx(BAND[0]), y: Y_G - 30, width: vx(BAND[1]) - vx(BAND[0]), height: 60, rx: 6,
        class: "fi-model", "fill-opacity": 0.18
      }, gC);
      var spread = el("g", {}, gC);
      el("path", {
        d: "M" + vx(0.79) + " " + (Y_S - 22) + "v-8H" + vx(0.92) + "v8",
        class: "fi-none st-muted lc-round", "stroke-width": 2
      }, spread);
      el("text", { x: (vx(0.79) + vx(0.92)) / 2, y: Y_S - 42, class: "t-xs ta-m num", text: "13.6 points apart" }, spread);
      var tight = el("text", { x: vx(BAND[1]) + 14, y: Y_G - 12, class: "t-xs num", text: "all four: 2.6 points apart" }, gC);
      var bandMid = (vx(BAND[0]) + vx(BAND[1])) / 2;
      var cDots = SAMPLED.map(function (v, i) {
        return {
          x0: vx(v), x1: bandMid + (i % 2 === 0 ? -7 : 7), y1: Y_G + (i < 2 ? -8 : 8),
          hollow: el("circle", { cx: vx(v), cy: Y_S, r: 8, class: "fi-bg st-model", "stroke-width": 2.5 }, gC),
          solid: el("circle", { class: "fi-model" }, gC)
        };
      });
      var bigNum = el("text", { x: 113, y: 474, class: "t-xl t-display fi-model num", style: "font-weight:500", text: "71–73%" }, gC);
      var bigL1 = el("text", { x: 374, y: 440, class: "t-sm", text: "of their own action consistency" }, gC);
      var bigL2 = el("text", { x: 374, y: 472, class: "t-sm", text: "kept, under greedy decoding" }, gC);

      function sceneC(t) {
        op(gC, fade(t, B6 + 0.3, 0.4) * (1 - fade(t, B7, 0.35)));
        if (t < B6 || t > B7 + 0.5) return;
        op(cHead, fade(t, B6 + 0.3, 0.3));
        op(cAxis, fade(t, B6 + 0.4, 0.4));
        cDots.forEach(function (d, i) {
          var p = fade(t, B6 + 1.1 + i * 0.15, 0.4);
          set(d.hollow, { r: r2(8 * (0.5 + 0.5 * E.back(p))) });
          op(d.hollow, p * 1.6);
          /* a rest on the spread-out picture, then the same models without sampling */
          var s = E.inOut(seg(t, B6 + 3.3 + i * 0.12, B6 + 4.4 + i * 0.12));
          set(d.solid, { cx: r2(f.lerp(d.x0, d.x1, s)), cy: r2(f.lerp(Y_S, d.y1, s)), r: r2(f.lerp(5, 6, s)) });
          op(d.solid, fade(t, B6 + 3.2 + i * 0.12, 0.25));
        });
        op(spread, fade(t, B6 + 1.8, 0.5));
        op(bandRect, fade(t, B6 + 4.2, 0.6));
        op(tight, fade(t, B6 + 4.8, 0.4));
        var np = E.out(fade(t, B6 + 5.4, 0.6));
        set(bigNum, { y: r2(f.lerp(486, 474, np)) });
        op(bigNum, fade(t, B6 + 5.4, 0.5));
        op(bigL1, fade(t, B6 + 5.7, 0.4));
        op(bigL2, fade(t, B6 + 5.9, 0.4));
      }

      /* ════════════════════════════════════════════════════
         SCENE D (beat 7): the English pivot
         ════════════════════════════════════════════════════ */
      var gD = el("g", {}, svg);
      var D_Y = 198;                                  /* centre line of the pipeline */
      var dCard = el("g", {}, gD);
      el("text", { x: 36, y: D_Y - 58, class: "t-xs fi-muted", text: "a task in Hindi" }, dCard);
      el("rect", { x: 37, y: D_Y - 42, width: 208, height: 84, rx: 12, class: "fi-panel st-line", "stroke-width": 2 }, dCard);
      el("text", { x: 141, y: D_Y - 6, class: "t-sm ta-m", lang: "hi", text: "सुपर बाउल XLIX" }, dCard);
      el("text", { x: 141, y: D_Y + 26, class: "t-sm ta-m", lang: "hi", text: "किसने जीता?" }, dCard);

      function arrow(x0, x1, y) {
        var g = el("g", {}, gD);
        var line = el("line", { x1: x0, y1: y, x2: x0, y2: y, class: "st-muted lc-round", "stroke-width": 2.5 }, g);
        var head = el("path", { d: "M-8 -6L0 0L-8 6", class: "fi-none st-muted lc-round", "stroke-width": 2.5 }, g);
        return function (p) {
          var x = f.lerp(x0, x1, E.out(p));
          set(line, { x2: r2(x) });
          set(head, { transform: at(x, y) });
          op(g, p > 0.001 ? 1 : 0);
        };
      }
      var dArrow1 = arrow(258, 298, D_Y);
      var dArrow2 = arrow(458, 498, D_Y);

      var dTool = el("g", {}, gD);
      el("rect", { x: -67, y: -23, width: 134, height: 46, rx: 11, class: "fi-c5 st-c5", "fill-opacity": 0.14, "stroke-width": 2.5 }, dTool);
      el("text", { x: 0, y: 8, class: "t-sm ta-m", text: "Translate" }, dTool);
      var dToolNote = el("text", { x: 378, y: D_Y - 58, class: "t-xs ta-m fi-muted", text: "most-used tool" }, gD);

      var dPanel = el("g", {}, gD);
      el("text", { x: 510, y: D_Y - 58, class: "t-xs fi-muted", text: "the agent's reasoning" }, dPanel);
      el("rect", { x: 511, y: D_Y - 42, width: 252, height: 84, rx: 12, class: "fi-none st-model", "stroke-width": 2.5 }, dPanel);
      el("text", { x: 637, y: D_Y - 2, class: "t-md ta-m num", text: "≈99% ASCII" }, dPanel);
      el("text", { x: 637, y: D_Y + 29, class: "t-xs ta-m fi-muted", text: "plain Latin characters" }, dPanel);
      var dFlash = el("rect", { x: 511, y: D_Y - 42, width: 252, height: 84, rx: 12, class: "fi-none st-drift", "stroke-width": 3.5 }, gD);

      /* the instruction, written by a person: marigold outline */
      /* the tag sits under the pill: the pill leaves up and to the right, so it never
         slides across its own label */
      var ASK_X = 223, ASK_Y = 392, ASK_W = 374;   /* the pill holds its line at the phone text size too */
      var dAskTag = el("text", { x: 36, y: ASK_Y + 50, class: "t-xs fi-muted", text: "added to the prompt" }, gD);
      var dBounce = drawable(el("path", {
        d: "M" + (ASK_X + ASK_W / 2 + 12) + " " + ASK_Y + "Q530 " + (ASK_Y - 18) + " 598 " + (D_Y + 50) + "L686 " + (ASK_Y - 46),
        class: "fi-none st-drift lc-round", "stroke-width": 2.5
      }, gD));
      var dBounceHead = el("path", {
        d: "M-9 -6L0 0L-9 6", transform: "translate(686 " + (ASK_Y - 46) + ") rotate(50)",
        class: "fi-none st-drift lc-round", "stroke-width": 2.5
      }, gD);
      var dAsk = el("g", {}, gD);
      el("rect", { x: -ASK_W / 2, y: -24, width: ASK_W, height: 48, rx: 24, class: "fi-bg st-human", "stroke-width": 2.5 }, dAsk);
      el("text", { x: 0, y: 8, class: "t-sm ta-m", text: "Reason in the task's language" }, dAsk);
      var dStat = el("text", { x: 764, y: ASK_Y + 10, class: "t-md ta-e fi-drift num", text: "under 1% comply" }, gD);

      function sceneD(t) {
        op(gD, fade(t, B7 + 0.3, 0.4) * (1 - fade(t, B8, 0.35)));
        if (t < B7 || t > B8 + 0.5) return;
        op(dCard, fade(t, B7 + 0.3, 0.3));
        dArrow1(fade(t, B7 + 0.8, 0.35));
        var tp = fade(t, B7 + 1.0, 0.4);
        set(dTool, { transform: at(378, D_Y, 0.86 + 0.14 * E.out(tp)) });
        op(dTool, tp * 1.6);
        op(dToolNote, fade(t, B7 + 1.3, 0.4));
        dArrow2(fade(t, B7 + 1.4, 0.35));
        op(dPanel, fade(t, B7 + 1.6, 0.5));

        /* a rest on the finished pipeline, then the instruction */
        op(dAskTag, fade(t, B7 + 3.0, 0.4));
        /* out towards the reasoning panel, then back to where it started */
        var d = E.inOut(seg(t, B7 + 3.7, B7 + 4.2)) - E.out(seg(t, B7 + 4.2, B7 + 4.8));
        set(dAsk, { transform: at(ASK_X + 337 * d, ASK_Y - 124 * d) });   /* stops just under the panel */
        op(dAsk, fade(t, B7 + 3.1, 0.4));
        op(dFlash, f.win(t, B7 + 4.15, B7 + 4.7, 0.12));
        var bp = E.inOut(fade(t, B7 + 4.4, 0.7));
        draw(dBounce, bp);
        op(dBounceHead, fade(t, B7 + 5.05, 0.15));
        op(dStat, fade(t, B7 + 4.8, 0.4));
      }

      /* ════════════════════════════════════════════════════
         SCENE E (beat 8): the takeaway
         ════════════════════════════════════════════════════ */
      var gE = el("g", {}, svg);
      var E_Y1 = 180, E_Y2 = 266, E_ANS = 724;
      var eHdr = el("g", {}, gE);
      el("text", { x: CHIP_X0, y: E_Y1 - 44, class: "t-xs fi-muted", text: "route" }, eHdr);
      el("text", { x: E_ANS, y: E_Y1 - 44, class: "t-xs ta-m fi-muted", text: "answer" }, eHdr);
      var eLab1 = el("text", { x: 36, y: E_Y1 + 8, class: "t-sm", text: "English" }, gE);
      var eLab2 = el("text", { x: 36, y: E_Y2 + 8, class: "t-sm", text: "Greek" }, gE);
      var eRow1 = buildRow(gE, "F", CHIP_X0, E_Y1).chips;
      var eRow2 = buildRow(gE, "SSSSSSSSF", CHIP_X0, E_Y2).chips;
      var eTick1 = tickMark(gE, E_ANS, E_Y1);
      var eTick2 = tickMark(gE, E_ANS, E_Y2);
      var eNeq = el("text", { x: CHIP_X0 + 26, y: (E_Y1 + E_Y2) / 2 + 11, class: "t-md ta-m fi-accent", text: "≠" }, gE);
      var eEq = el("text", { x: E_ANS, y: (E_Y1 + E_Y2) / 2 + 11, class: "t-md ta-m fi-good", text: "=" }, gE);
      var eRule = el("line", { x1: 36, y1: 326, y2: 326, class: "st-line lc-round", "stroke-width": 2 }, gE);
      var eTitle = el("text", { x: 400, y: 402, class: "t-lg t-display ta-m", style: "font-weight:500", text: "Actions speak louder than words." }, gE);
      var eVenue = el("text", { x: 400, y: 442, class: "t-xs t-mono ta-m fi-muted", text: "COLM 2026" }, gE);

      function sceneE(t) {
        op(gE, fade(t, B8 + 0.3, 0.4));
        if (t < B8) return;
        op(eHdr, fade(t, B8 + 0.3, 0.3));
        op(eLab1, fade(t, B8 + 0.35, 0.35));
        op(eLab2, fade(t, B8 + 0.6, 0.4));
        eRow1.forEach(function (c) { poseChip(c, fade(t, B8 + 0.6, 0.35)); });
        eRow2.forEach(function (c, k) { poseChip(c, fade(t, B8 + 0.8 + k * 0.07, 0.35)); });
        draw(eTick1, E.out(fade(t, B8 + 1.5, 0.35)));
        draw(eTick2, E.out(fade(t, B8 + 1.7, 0.35)));
        op(eEq, fade(t, B8 + 1.9, 0.35));
        op(eNeq, fade(t, B8 + 2.1, 0.35));
        var rp = E.out(fade(t, B8 + 2.2, 0.6));
        set(eRule, { x2: r2(f.lerp(36, 764, rp)) });
        op(eRule, rp > 0.001 ? 1 : 0);
        var tp = E.out(fade(t, B8 + 2.4, 0.7));
        set(eTitle, { y: r2(f.lerp(412, 402, tp)) });
        op(eTitle, fade(t, B8 + 2.4, 0.6));
        op(eVenue, fade(t, B8 + 2.9, 0.4));
      }

      /* pose everything for second t; nothing is remembered between calls */
      return function render(t) {
        sceneA(t);
        sceneB(t);
        sceneC(t);
        sceneD(t);
        sceneE(t);
      };
    }
  });
})();
