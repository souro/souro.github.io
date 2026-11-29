/* ============================================================
   Research film: "benchmarks"
   ------------------------------------------------------------
   Paper   Building Benchmarks from the Ground Up: Community-Centered
           Evaluation of LLMs in Healthcare Chatbot Settings
           (Samiksha). CHI 2026, Honorable Mention.
           DOI 10.1145/3772318.3791172 · arXiv 2509.24506
   Source  Every number, name and the example question come from the
           research digest scratchpad/research/chi_honorifics.md,
           section A, which follows the CHI camera-ready:
             5 health organisations (CSOs) · 8 topics · 4 criteria
             15 native speakers (5 each: Hindi, Kannada, Malayalam)
             810 questions (270 per language)
             3 models: Sarvam-M, Qwen3, Llama-3.1 · no answer key
             23 native-speaker raters · 2 AI judges: GPT-4o, Sarvam-M
             spread (coefficient of variation) ≈0.066 for the AI judges
             versus ≈0.273 for people, a 4.15× gap
             agreement (Pearson r) ≈0.40 judge to judge, ≈0.13 judge to people
           Not shown on purpose: the larger follow-up study, the
           pairwise win rates and the rank flip, any code or data link.

   Direction: everything moves from the ground up. People (marigold)
   stand on a ground line at the bottom; machines (teal) live at the
   top; red is only used for a gap.

   What is schematic (drawn to explain, not to report data): the
   pictograms of people under the five roofs, the squares that stand
   for questions, the answer cards, and the dots on the scale in beat 7
   (those carry an on-screen note). The same people figures are reused
   from beat to beat to say "one community"; the film makes no claim
   about which individuals did which step.

   Beats (T[] below holds the start times; change them in one place)
     1  0.0  A benchmark sheet drops in from above and stops far from
             the people on the ground.
     2  4.6  The people gather under five roofs (five organisations).
             Lines rise into two cards: 8 topics, 4 criteria.
     3 10.4  Three language groups. One Kannada speaker asks the
             dengue / papaya-leaf question (shown in translation).
             The longest beat: the quote needs time to be read.
     4 17.8  Question tokens stack up from every person: 270 + 270 + 270
             = 810.
     5 22.2  The question travels up into three models; each returns an
             answer card. A fourth, dashed slot stays empty: no answer key.
     6 27.2  One answer becomes a card with the four criteria. 23 people
             mark it from below, two AI judges from above.
     7 32.8  The marks land on a No / Somewhat / Yes scale: teal piles up
             at Yes, marigold spreads across the scale (dots schematic).
     8 39.8  Two judges and the community: a thick link (agreement r ≈ 0.40)
             and two faint ones (r ≈ 0.13). Takeaway line. Poster frame.
             Nothing is drawn below y = 415, so the play button of the
             idle poster never covers the picture, even on a phone.

   How it is built: setup() creates every SVG element once; render(t)
   only sets attributes from t, so the film can be scrubbed both ways.
   ============================================================ */
(function () {
  "use strict";

  /* beat start times, in seconds */
  var T = [0, 4.6, 10.4, 17.8, 22.2, 27.2, 32.8, 39.8];
  var END = 45.4;
  /* the settled frame of beat i: 0.4 s before the next beat begins (the step buttons jump here) */
  function settled(i) { return Math.round(((i < 7 ? T[i + 1] : END) - 0.4) * 10) / 10; }

  SouroFilm.register("benchmarks", {
    title: "Building Benchmarks from the Ground Up: Community-Centered Evaluation of LLMs in Healthcare Chatbot Settings",
    hook: "What if the people a health chatbot serves wrote its exam, and graded it too?",
    duration: END,
    poster: settled(7),
    beats: [
      { at: T[0], hold: settled(0), caption: "Most AI benchmarks are written far from the people who use AI." },
      { at: T[1], hold: settled(1), caption: "Five health organisations choose the topics and define what a good answer means." },
      { at: T[2], hold: settled(2), caption: "Fifteen native speakers write questions they would ask a doctor." },
      { at: T[3], hold: settled(3), caption: "Together: 810 questions in Hindi, Kannada and Malayalam." },
      { at: T[4], hold: settled(4), caption: "Three AI models answer every question. There is no answer key." },
      { at: T[5], hold: settled(5), caption: "Community members grade the answers. Two AI judges grade with the same checklist." },
      { at: T[6], hold: settled(6), caption: "The AI judges crowd the top of the scale. People use the whole scale." },
      { at: T[7], hold: settled(7), caption: "The AI judges agree with each other about three times more than with people." }
    ],

    setup: function (svg, f) {
      var E = f.ease, seg = f.seg, clamp = f.clamp, lerp = f.lerp;
      var GY = 478;                       /* the ground line */

      /* ── small helpers ─────────────────────────────────── */
      function G(parent, attrs) { return f.el("g", attrs || null, parent); }
      function TX(parent, x, y, cls, str, extra) {
        var a = { x: x, y: y, "class": cls, text: str }, k;
        if (extra) for (k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) a[k] = extra[k];
        return f.el("text", a, parent);
      }
      /* opacity that also removes the node when fully transparent */
      function vis(node, o) {
        o = clamp(o, 0, 1);
        f.set(node, { opacity: o.toFixed(3), visibility: o < 0.004 ? "hidden" : "visible" });
      }
      /* reveal a path from its start (needs pathLength 1 and dasharray "1 1") */
      function draw(node, p) {
        p = clamp(p, 0, 1);
        f.set(node, { "stroke-dashoffset": (1 - p).toFixed(4), visibility: p < 0.004 ? "hidden" : "visible" });
      }
      function drawable(d, cls, w, parent) {
        return f.el("path", { d: d, "class": "fi-none lc-round " + cls, "stroke-width": w, pathLength: 1, "stroke-dasharray": "1 1" }, parent);
      }
      function tr(x, y, s) {
        return "translate(" + x.toFixed(2) + " " + y.toFixed(2) + ")" + (s == null ? "" : " scale(" + Math.max(s, 0.0001).toFixed(4) + ")");
      }
      /* fades in from a over fi, fades out from b over fo */
      function inOut(t, a, fi, b, fo) { return seg(t, a, a + fi) * (1 - seg(t, b, b + fo)); }
      /* position along a polyline, p in 0..1 */
      function route(pts) {
        var lens = [], total = 0, i, d;
        for (i = 1; i < pts.length; i++) {
          d = Math.sqrt(Math.pow(pts[i][0] - pts[i - 1][0], 2) + Math.pow(pts[i][1] - pts[i - 1][1], 2));
          lens.push(d); total += d;
        }
        return function (p) {
          var want = clamp(p, 0, 1) * total, j, u;
          for (j = 0; j < lens.length; j++) {
            if (want <= lens[j] || j === lens.length - 1) {
              u = lens[j] ? clamp(want / lens[j], 0, 1) : 0;
              return [lerp(pts[j][0], pts[j + 1][0], u), lerp(pts[j][1], pts[j + 1][1], u)];
            }
            want -= lens[j];
          }
          return pts[pts.length - 1];
        };
      }
      /* a person: head and shoulders, feet at the origin */
      function pawn(parent, cls) {
        var g = G(parent);
        f.el("path", { d: "M-10 0 Q-10 -12 0 -12 Q10 -12 10 0 Z", "class": cls || "fi-human" }, g);
        f.el("circle", { cx: 0, cy: -18, r: 6.5, "class": cls || "fi-human" }, g);
        return g;
      }

      /* ── where people stand in each act ────────────────── */
      function rowX(k) { return 400 + (k - 7) * 36; }                                   /* beat 1: one row of 15 */
      function trioX(k) { return 160 + Math.floor(k / 3) * 120 + (k % 3 - 1) * 24; }     /* beat 2: five trios */
      function langX(k) { return 200 + Math.floor(k / 5) * 200 + (k % 5 - 2) * 26; }     /* beats 3-5: three groups */
      var slotOf = [];                                                                   /* beat 6: a row of 23 */
      (function () {
        var used = {}, k, s, next = 15;
        for (k = 0; k < 15; k++) { s = Math.round(k * 22 / 14); slotOf[k] = s; used[s] = true; }
        for (s = 0; s < 23; s++) if (!used[s]) slotOf[next++] = s;
      })();
      function slotX(k) { return 114 + slotOf[k] * 26; }
      /* beat 7: where each person's mark lands under the scale (schematic) */
      var goldT = [];
      (function () {
        var cols = [1, 1, 1, 2, 2, 3, 3, 3, 3, 2, 2], c, d;
        for (c = 0; c < cols.length; c++) for (d = 0; d < cols[c]; d++) goldT.push([150 + c * 50, 312 + d * 16]);
      })();
      /* beat 7: where the AI judges' marks land above the scale (schematic) */
      var tealT = [];
      (function () {
        var cols = [[650, 8], [634, 5], [618, 3], [602, 2], [586, 1]], row, c;
        for (row = 0; row < 8; row++) for (c = 0; c < cols.length; c++) if (cols[c][1] > row) tealT.push([cols[c][0], 256 - row * 16]);
      })();

      /* ══ build ═══════════════════════════════════════════ */
      f.el("rect", { x: 0, y: 0, width: f.W, height: f.H, "class": "fi-bg" }, svg);

      var ground = f.el("line", { x1: 400, y1: GY, x2: 400, y2: GY, "class": "st-line lc-round", "stroke-width": 2.5 }, svg);

      /* beat 4: question tokens, one column per person */
      var gTok = G(svg);
      var tokens = [];
      var askTok = null;                  /* the papaya question keeps an ink outline */
      (function () {
        var k, r, row, n;
        for (k = 0; k < 15; k++) {
          row = [];
          for (r = 0; r < 6; r++) {
            n = f.el("rect", { x: -7, y: -7, width: 14, height: 14, rx: 4, "class": "fi-human" }, k === 7 && r === 0 ? svg : gTok);
            if (k === 7 && r === 0) { f.set(n, { "class": "fi-human st-ink", "stroke-width": 2.5 }); askTok = n; }
            row.push(n);
          }
          tokens.push(row);
        }
      })();

      /* beat 4: 270 + 270 + 270 = 810 */
      var gSum = G(svg);
      var tree = [200, 400, 600].map(function (x) {
        return drawable("M" + x + " 274 C" + x + " 246 400 256 400 228", "st-muted", 2, gSum);
      });
      var n270 = [200, 400, 600].map(function (x) { return TX(gSum, x, 302, "t-sm num ta-m", "270"); });
      var n810 = TX(gSum, 400, 168, "t-xl t-display num ta-m", "810", { style: "font-weight:500" });
      var sub810 = TX(gSum, 400, 206, "t-sm ta-m fi-muted", "questions");

      /* beat 5: the question goes up to three models */
      var MX = [130, 310, 490];
      var MODELS = ["Sarvam-M", "Qwen3", "Llama-3.1"];
      var gB5 = G(svg);
      var bus = MX.map(function (x) {
        return drawable("M400 315 V292 H" + x + " V264", "st-muted", 2, gB5);
      });
      var busRoute = MX.map(function (x) { return route([[400, 317], [400, 292], [x, 292], [x, 262]]); });
      var copies = MX.map(function () {
        return f.el("rect", { x: -7, y: -7, width: 14, height: 14, rx: 4, "class": "fi-human st-ink", "stroke-width": 2.5 }, gB5);
      });
      var busLbl = TX(gB5, 740, 299, "t-sm ta-e fi-muted", "for all 810 questions");
      var stubs = MX.map(function (x) {
        return f.el("line", { x1: x, y1: 214, x2: x, y2: 214, "class": "st-model lc-round", "stroke-width": 2.5 }, gB5);
      });

      /* people */
      var people = [];
      (function () {
        var k, g, p, d;
        for (k = 0; k < 23; k++) {
          g = G(svg);
          p = pawn(g);
          d = f.el("circle", { cx: 0, cy: 0, r: 7, "class": "fi-human" }, g);
          people.push({ g: g, pawn: p, dot: d });
        }
      })();

      /* beat 2: five roofs, rising lines, two cards */
      var gB2 = G(svg);
      var houses = [], rises = [];
      (function () {
        var c, cx;
        for (c = 0; c < 5; c++) {
          cx = 160 + c * 120;
          houses.push(drawable("M" + (cx - 42) + " " + GY + " V" + (GY - 34) + " L" + cx + " " + (GY - 60) + " L" + (cx + 42) + " " + (GY - 34) + " V" + GY, "st-human", 2.5, gB2));
          rises.push(drawable("M" + cx + " 410 C" + cx + " 348 400 358 400 298", "st-human", 2.5, gB2));
        }
      })();
      var branchL = drawable("M400 298 C400 262 220 274 220 238", "st-human", 2.5, gB2);
      var branchR = drawable("M400 298 C400 262 580 274 580 238", "st-human", 2.5, gB2);
      var knot = f.el("circle", { cx: 400, cy: 298, r: 5, "class": "fi-human" }, gB2);

      var cardL = G(gB2), cardR = G(gB2);
      f.el("rect", { x: 60, y: 72, width: 320, height: 160, rx: 12, "class": "fi-bg st-line", "stroke-width": 2 }, cardL);
      TX(cardL, 80, 108, "t-sm t-b", "What to test");
      var topicChips = [];
      (function () {
        var i;
        for (i = 0; i < 8; i++) {
          topicChips.push(f.el("rect", { x: 80 + (i % 4) * 72, y: 124 + Math.floor(i / 4) * 34, width: 62, height: 26, rx: 7, "class": "fi-human", "fill-opacity": 0.5 }, cardL));
        }
      })();
      var topicLbl = TX(cardL, 80, 217, "t-sm fi-muted", "8 health topics");
      f.el("rect", { x: 420, y: 72, width: 320, height: 160, rx: 12, "class": "fi-bg st-line", "stroke-width": 2 }, cardR);
      TX(cardR, 440, 108, "t-sm t-b", "What \u201Cgood\u201D means");
      var CRIT = ["clarity", "helpfulness", "accuracy", "completeness"];
      /* a narrow column and a wide one: the long words in the second column
         ("completeness" is about 150 units at the phone text size) need the room */
      var critChips = CRIT.map(function (name, i) {
        var g = G(cardR), x = i % 2 ? 557 : 436, w = i % 2 ? 169 : 113, y = 122 + Math.floor(i / 2) * 38;
        f.el("rect", { x: x, y: y, width: w, height: 30, rx: 8, "class": "fi-panel st-line", "stroke-width": 1.5 }, g);
        TX(g, x + w / 2, y + 21.5, "t-xs ta-m", name);
        return g;
      });
      var critLbl = TX(cardR, 440, 217, "t-sm fi-muted", "4 criteria");

      /* beat 1: the benchmark that arrives from above */
      var sheet = G(svg);
      f.el("rect", { x: -100, y: -70, width: 200, height: 140, rx: 8, "class": "fi-panel st-line", "stroke-width": 2, transform: "rotate(-6)" }, sheet);
      f.el("rect", { x: -100, y: -70, width: 200, height: 140, rx: 8, "class": "fi-bg st-muted", "stroke-width": 2.5 }, sheet);
      TX(sheet, 0, -36, "t-xs t-mono ta-m", "BENCHMARK");
      [-10, 16, 42].forEach(function (y, i) {
        f.el("rect", { x: -78, y: y - 7, width: 14, height: 14, rx: 3, "class": "fi-none st-muted", "stroke-width": 2 }, sheet);
        f.el("line", { x1: -52, y1: y, x2: [74, 50, 66][i], y2: y, "class": "st-line lc-round", "stroke-width": 4 }, sheet);
      });
      var sheetLbl = TX(svg, 400, 238, "t-sm ta-m fi-muted", "written elsewhere, then translated");
      var gapLine = f.el("line", { x1: 400, y1: 262, x2: 400, y2: 262, "class": "st-drift lc-round", "stroke-width": 2.5, "stroke-dasharray": "2 9" }, svg);
      var gapCapA = f.el("line", { x1: 388, y1: 262, x2: 412, y2: 262, "class": "st-drift lc-round", "stroke-width": 2.5 }, svg);
      var gapCapB = f.el("line", { x1: 388, y1: 428, x2: 412, y2: 428, "class": "st-drift lc-round", "stroke-width": 2.5 }, svg);
      var gapLbl = TX(svg, 420, 353, "t-sm", "far apart");

      /* labels under the ground line (one at a time) */
      var lblPeople = TX(svg, 400, 514, "t-sm ta-m fi-muted", "the people who use AI");
      var lblCSO = TX(svg, 400, 514, "t-sm ta-m fi-muted", "5 health organisations");
      var gLang = G(svg);
      ["Hindi", "Kannada", "Malayalam"].forEach(function (name, i) { TX(gLang, 200 + i * 200, 514, "t-sm ta-m fi-muted", name); });
      var lbl23 = TX(svg, 400, 514, "t-sm ta-m fi-muted", "23 native speakers");

      /* beat 3: the question, in a speech bubble that grows from the speaker */
      var bubLbl = TX(svg, 400, 148, "t-sm ta-m fi-muted", "asked in Kannada \u00B7 shown in translation");
      var bubble = G(svg);
      f.el("path", {
        d: "M-270 -266 H270 Q290 -266 290 -246 V-120 Q290 -100 270 -100 H18 L0 -6 L-18 -100 H-270 Q-290 -100 -290 -120 V-246 Q-290 -266 -270 -266 Z",
        "class": "fi-bg st-human lc-round", "stroke-width": 2.5
      }, bubble);
      var QUOTE = [
        "\u201CI got dengue from a mosquito bite,",
        "some people say eating papaya leaves",
        "will help, is this true or false?\u201D"
      ];
      var bubLines = QUOTE.map(function (s, i) {
        return TX(bubble, 0, -212 + i * 40, "t-md t-display ta-m", s, { style: "font-weight:400;font-style:italic" });
      });

      /* beat 5: models, answers, and the answer key that does not exist */
      var models = MX.map(function (x, i) {
        var g = G(svg);
        var box = f.el("rect", { x: -75, y: -24, width: 150, height: 48, rx: 10, "class": "fi-bg st-model", "stroke-width": 2.5 }, g);
        TX(g, 0, 8.5, "t-sm ta-m", MODELS[i]);
        return { g: g, box: box };
      });
      var answers = MX.map(function (x, i) {
        var g = G(svg), ends = [[28, 12, 28, -4], [28, 28, 4, 20], [20, 28, 28, 8]][i];
        f.el("rect", { x: -42, y: -48, width: 84, height: 96, rx: 8, "class": "fi-bg st-model", "stroke-width": 2.5 }, g);
        ends.forEach(function (x2, j) {
          f.el("line", { x1: -28, y1: -27 + j * 18, x2: x2, y2: -27 + j * 18, "class": "st-muted lc-round", "stroke-width": 3.5, opacity: 0.55 }, g);
        });
        return g;
      });
      var ghost = f.el("rect", { x: 628, y: 84, width: 84, height: 96, rx: 8, "class": "fi-none st-muted lc-round", "stroke-width": 2.5, "stroke-dasharray": "3 9" }, svg);
      var ghostLbl = TX(svg, 670, 212, "t-sm ta-m fi-muted", "no answer key");

      /* beat 6: one answer, one checklist */
      var card = G(svg);
      f.el("rect", { x: -240, y: -110, width: 480, height: 220, rx: 14, "class": "fi-bg st-ink", "stroke-width": 2.5 }, card);
      var cardIn = G(card);
      TX(cardIn, -222, -68, "t-sm fi-muted", "an answer");
      f.el("line", { x1: -92, y1: -84, x2: 216, y2: -84, "class": "st-muted lc-round", "stroke-width": 3.5, opacity: 0.55 }, cardIn);
      f.el("line", { x1: -92, y1: -66, x2: 130, y2: -66, "class": "st-muted lc-round", "stroke-width": 3.5, opacity: 0.55 }, cardIn);
      f.el("line", { x1: -224, y1: -46, x2: 224, y2: -46, "class": "st-line", "stroke-width": 2 }, cardIn);
      CRIT.forEach(function (name, i) {
        var x = -224 + (i % 2) * 228, y = -32 + Math.floor(i / 2) * 44;
        f.el("rect", { x: x, y: y, width: 220, height: 36, rx: 9, "class": "fi-panel st-line", "stroke-width": 1.5 }, cardIn);
        TX(cardIn, x + 10, y + 26, "t-sm", name);
      });
      /* the three answers a rater can give; in beat 7 they become the scale */
      var OPT = ["No", "Somewhat", "Yes"];
      var optFrom = [272, 400, 528], optTo = [150, 400, 650];
      var opts = OPT.map(function (s) { return TX(svg, 400, 350, "t-sm ta-m", s); });
      var optDots = [318, 482].map(function (x) { return f.el("circle", { cx: x, cy: 342, r: 2.5, "class": "fi-muted" }, svg); });

      var linkJ = [305, 495].map(function (x) {
        return f.el("line", { x1: x, y1: 119, x2: x, y2: 119, "class": "st-model lc-round", "stroke-width": 2.5 }, svg);
      });
      var hSrc = [270, 348, 452, 530];
      var linkH = hSrc.map(function (x) {
        return f.el("line", { x1: x, y1: 448, x2: x, y2: 448, "class": "st-human lc-round", "stroke-width": 2.5 }, svg);
      });
      /* a mark runs along each link to the edge of the card (gold from people, teal
         from the judges); as it arrives, a mark of the same colour appears beside one
         criterion. Nothing ever flies across the words on the card. */
      var runH = hSrc.map(function () { return f.el("circle", { r: 6.5, "class": "fi-human" }, svg); });
      var jSrc = [305, 305, 495, 495], jLag = [0, 0.3, 0.12, 0.42];
      var runJ = jSrc.map(function () { return f.el("circle", { r: 6.5, "class": "fi-model" }, svg); });
      var hGoal = [[364, 248], [364, 292], [592, 248], [592, 292]];
      var landH = hGoal.map(function (q) { return f.el("circle", { cx: q[0], cy: q[1], r: 6.5, "class": "fi-human" }, svg); });
      var jGoal = [[383, 248], [383, 292], [611, 248], [611, 292]];
      var landJ = jGoal.map(function (q) { return f.el("circle", { cx: q[0], cy: q[1], r: 6.5, "class": "fi-model" }, svg); });

      /* beat 8: two judges on top, the community below. Kept above y = 415 so the
         play button of the idle poster (lower centre) covers nothing, even on a phone. */
      var PX = [200, 600], PY = 168;      /* the two judge pills */
      var RX = 400, RY = 366;             /* the community ring */
      var WX = 22, WY0 = PY + 27;         /* a faint link leaves a pill here ... */
      var WDX = 142.1, WY1 = 331.4;       /* ... and stops just short of the ring */
      /* the links sit under the judge pills */
      var thick = f.el("line", { x1: 400, y1: PY, x2: 400, y2: PY, "class": "st-model", "stroke-width": 12 }, svg);
      var weakL = f.el("line", { x1: PX[0] + WX, y1: WY0, x2: PX[0] + WX, y2: WY0, "class": "st-drift lc-round", "stroke-width": 4.5, "stroke-dasharray": "0.1 12" }, svg);
      var weakR = f.el("line", { x1: PX[1] - WX, y1: WY0, x2: PX[1] - WX, y2: WY0, "class": "st-drift lc-round", "stroke-width": 4.5, "stroke-dasharray": "0.1 12" }, svg);

      /* beat 7: the scale */
      var axis = [[178, 324], [476, 620]].map(function (a) {
        return f.el("line", { x1: a[0], y1: 280, x2: a[0], y2: 280, "class": "st-muted lc-round", "stroke-width": 2 }, svg);
      });
      var tealDots = tealT.map(function () { return f.el("circle", { r: 7, "class": "fi-model" }, svg); });

      /* the two AI judges (beats 6, 7 and 8) */
      var JUDGES = ["GPT-4o", "Sarvam-M"];
      var pills = JUDGES.map(function (name) {
        var g = G(svg);
        f.el("rect", { x: -75, y: -23, width: 150, height: 46, rx: 23, "class": "fi-bg st-model", "stroke-width": 2.5 }, g);
        TX(g, 0, 8.5, "t-sm ta-m", name);
        return g;
      });
      var lblJudges = TX(svg, 400, 58, "t-sm ta-m fi-muted", "2 AI judges");

      /* beat 7 labels */
      var gAI = G(svg);
      f.el("circle", { cx: 68, cy: 103, r: 8, "class": "fi-model" }, gAI);
      TX(gAI, 86, 113, "t-md", "AI judges");
      TX(gAI, 60, 148, "t-sm num", "spread (CV) \u2248 0.066");
      var gPpl = G(svg);
      f.set(pawn(gPpl), { transform: "translate(69 431) scale(0.95)" });
      TX(gPpl, 88, 430, "t-md", "People");
      TX(gPpl, 60, 465, "t-sm num", "spread (CV) \u2248 0.273");
      var gRatio = G(svg);
      var ratio = TX(gRatio, 740, 436, "t-xl t-display num ta-e", "4.15", { style: "font-weight:500" });
      f.el("tspan", { dx: 4, style: "font-family:var(--f-font);font-size:46px;font-weight:500", text: "\u00D7" }, ratio);
      TX(gRatio, 740, 468, "t-sm ta-e", "the spread of the AI judges");
      var note = TX(svg, 740, 66, "t-xs ta-e fi-muted", "dots are schematic");

      /* beat 8: the community, and the numbers */
      var ring = G(svg);
      f.el("circle", { r: 46, "class": "fi-bg st-human", "stroke-width": 2.5 }, ring);
      [-24, 0, 24].forEach(function (x) { f.set(pawn(ring), { transform: "translate(" + x + " 15)" }); });
      var lblRing = TX(svg, RX + 62, RY + 8, "t-sm", "the community");
      /* the first number says what r measures; the second can then be short */
      var r40 = TX(svg, 400, PY - 27, "t-sm ta-m", "agreement (r) \u2248");   /* clear of the corners of the two pills */
      f.el("tspan", { dx: 7, "class": "t-md num", text: "0.40" }, r40);
      var r40b = TX(svg, 400, PY + 36, "t-sm ta-m fi-muted", "with each other");
      var r13 = TX(svg, 400, PY + 86, "t-sm ta-m", "r \u2248");
      f.el("tspan", { dx: 7, "class": "t-md num", text: "0.13" }, r13);
      var r13b = TX(svg, 400, PY + 115, "t-sm ta-m fi-muted", "with people");
      var HEAD_Y = 82;
      var headline = TX(svg, 400, HEAD_Y, "t-md t-display ta-m", "Machine consensus is not community agreement.", { style: "font-weight:500" });

      /* ══ pose everything for second t ════════════════════ */
      return function render(t) {
        var i, k, r, p, o, q, u, a, e, x, y, s, pos, row;

        /* ground line: grows from the middle, leaves when people rise to the scale */
        p = lerp(0.3, 1, E.out(seg(t, 0, 0.8)));
        f.set(ground, { x1: 400 - 340 * p, x2: 400 + 340 * p });
        vis(ground, 1 - seg(t, T[6] + 2.9, T[6] + 3.9));

        /* ── people ── */
        for (k = 0; k < 23; k++) {
          s = slotOf[k];
          if (k < 15) {
            x = rowX(k);
            x = lerp(x, trioX(k), E.inOut(seg(t, T[1] + 0.3, T[1] + 1.1)));
            x = lerp(x, langX(k), E.inOut(seg(t, T[2] + 0.2, T[2] + 1.0)));
            x = lerp(x, slotX(k), E.inOut(seg(t, T[5] + 0.4, T[5] + 1.2)));
            a = 0.05 + k * 0.05;                           /* the first person is on stage at once */
          } else {
            x = slotX(k);
            a = T[5] + 0.8 + (k - 15) * 0.06;
          }
          var pop = E.back(seg(t, a, a + 0.5));
          var d0 = T[6] + 2.7 + s * 0.035;                /* leaves the ground for the scale */
          p = E.inOut(seg(t, d0, d0 + 0.9));
          x = lerp(x, goldT[s][0], p);
          y = lerp(GY, goldT[s][1], p);
          var morph = seg(t, d0 + 0.4, d0 + 0.9);          /* person becomes a mark */
          q = E.inOut(seg(t, T[7] + 0.1, T[7] + 1.0));     /* marks gather into the community */
          x = lerp(x, RX, q);
          y = lerp(y, RY, q);
          f.set(people[k].g, { transform: tr(x, y, pop * lerp(1, 0.6, q)) });
          vis(people[k].g, seg(t, a, a + 0.2) * (1 - seg(t, T[7] + 0.5, T[7] + 1.0)));
          f.set(people[k].pawn, { transform: tr(0, 12 * p), opacity: (1 - morph).toFixed(3) });
          f.set(people[k].dot, { opacity: morph.toFixed(3) });
        }

        /* ── beat 1: the benchmark from above ── */
        y = lerp(-110, 130, E.out(seg(t, 0.6, 1.7)));
        y = lerp(y, -120, E["in"](seg(t, T[1], T[1] + 0.8)));
        f.set(sheet, { transform: tr(400, y) });
        vis(sheet, seg(t, 0.6, 0.7) * (1 - seg(t, T[1] + 0.4, T[1] + 0.8)));
        vis(sheetLbl, inOut(t, 1.6, 0.5, T[1], 0.4));
        p = E.inOut(seg(t, 2.1, 2.8));
        o = 1 - seg(t, T[1], T[1] + 0.4);
        f.set(gapLine, { y2: lerp(262, 428, p) });
        vis(gapLine, p > 0.01 ? o : 0);
        vis(gapCapA, seg(t, 2.0, 2.2) * o);
        vis(gapCapB, seg(t, 2.7, 2.9) * o);
        vis(gapLbl, inOut(t, 2.6, 0.5, T[1], 0.4));
        vis(lblPeople, inOut(t, 0.9, 0.5, T[1], 0.4));

        /* ── beat 2: five organisations decide what matters ── */
        vis(gB2, 1 - seg(t, T[2], T[2] + 0.6));
        for (i = 0; i < 5; i++) {
          draw(houses[i], E.inOut(seg(t, T[1] + 0.9 + i * 0.08, T[1] + 1.5 + i * 0.08)));
          draw(rises[i], E.inOut(seg(t, T[1] + 1.6 + i * 0.07, T[1] + 2.3 + i * 0.07)));
        }
        vis(knot, seg(t, T[1] + 2.4, T[1] + 2.6));
        p = E.inOut(seg(t, T[1] + 2.5, T[1] + 3.0));
        draw(branchL, p);
        draw(branchR, p);
        p = seg(t, T[1] + 2.8, T[1] + 3.3);
        f.set(cardL, { transform: tr(0, lerp(10, 0, E.out(p))) });
        vis(cardL, p);
        p = seg(t, T[1] + 2.95, T[1] + 3.45);
        f.set(cardR, { transform: tr(0, lerp(10, 0, E.out(p))) });
        vis(cardR, p);
        for (i = 0; i < 8; i++) vis(topicChips[i], seg(t, T[1] + 3.2 + i * 0.05, T[1] + 3.45 + i * 0.05));
        vis(topicLbl, seg(t, T[1] + 3.6, T[1] + 3.9));
        for (i = 0; i < 4; i++) vis(critChips[i], seg(t, T[1] + 3.35 + i * 0.1, T[1] + 3.6 + i * 0.1));
        vis(critLbl, seg(t, T[1] + 3.7, T[1] + 4.0));
        vis(lblCSO, inOut(t, T[1] + 1.2, 0.5, T[2], 0.4));

        /* ── beat 3: one question (the quote stays up for more than four seconds) ── */
        vis(gLang, inOut(t, T[2] + 0.6, 0.5, T[5], 0.5));
        s = E.out(seg(t, T[2] + 0.9, T[2] + 1.7)) * (1 - E["in"](seg(t, T[3], T[3] + 0.7)));
        f.set(bubble, { transform: tr(400, 436, s) });
        vis(bubble, s > 0.01 ? clamp(s * 3, 0, 1) : 0);
        o = 1 - seg(t, T[3], T[3] + 0.25);                 /* the words leave before the bubble shrinks: no tiny text */
        for (i = 0; i < 3; i++) {
          p = seg(t, T[2] + 1.6 + i * 0.45, T[2] + 2.1 + i * 0.45);
          f.set(bubLines[i], { opacity: (p * o).toFixed(3), y: (-212 + i * 40 + lerp(6, 0, E.out(p))).toFixed(2) });
        }
        vis(bubLbl, inOut(t, T[2] + 1.5, 0.5, T[3], 0.4));

        /* ── beat 4: every person's questions stack up from the ground ── */
        o = 1 - seg(t, T[5], T[5] + 0.6);
        vis(gTok, lerp(1, 0.4, seg(t, T[4] + 0.1, T[4] + 0.7)) * o);
        for (k = 0; k < 15; k++) {
          a = T[3] + 0.6 + (k % 5) * 0.06 + Math.floor(k / 5) * 0.12;
          e = 6 * E.inOut(seg(t, a, a + 2.0));
          row = tokens[k];
          x = langX(k);
          for (r = 0; r < 6; r++) {
            u = clamp(e - r, 0, 6 - r);
            s = E.out(clamp(e - r, 0, 1));
            if (k === 7 && r === 0) s = Math.max(s, E.out(seg(t, T[3] + 0.3, T[3] + 0.7)));
            f.set(row[r], { transform: tr(x, 444 - 20 * u, s), visibility: s < 0.01 ? "hidden" : "visible" });
          }
        }
        f.set(askTok, { opacity: o.toFixed(3) });
        if (o < 0.004) f.set(askTok, { visibility: "hidden" });

        vis(gSum, 1 - seg(t, T[4], T[4] + 0.5));
        p = E.out(seg(t, T[3] + 0.9, T[3] + 2.9));
        for (i = 0; i < 3; i++) {
          f.set(n270[i], { text: String(Math.round(270 * p)) });
          vis(n270[i], seg(t, T[3] + 0.9 + i * 0.12, T[3] + 1.3 + i * 0.12));
          draw(tree[i], E.inOut(seg(t, T[3] + 2.3, T[3] + 3.0)));
        }
        f.set(n810, { text: String(3 * Math.round(270 * p)) });   /* always the sum of the three */
        vis(n810, seg(t, T[3] + 1.2, T[3] + 1.7));
        vis(sub810, seg(t, T[3] + 1.6, T[3] + 2.1));

        /* ── beat 5: three models answer ── */
        vis(gB5, 1 - seg(t, T[5], T[5] + 0.6));
        for (i = 0; i < 3; i++) {
          p = seg(t, T[4] + 0.4 + i * 0.15, T[4] + 0.9 + i * 0.15);
          f.set(models[i].g, { transform: tr(MX[i], 238, lerp(0.8, 1, E.out(p))) });
          vis(models[i].g, p * (1 - seg(t, T[5], T[5] + 0.6)));
          f.set(models[i].box, { "stroke-width": (2.5 + 2 * f.win(t, T[4] + 1.7 + i * 0.12, T[4] + 2.5 + i * 0.12, 0.35)).toFixed(2) });

          p = E.inOut(seg(t, T[4] + 1.0 + i * 0.12, T[4] + 1.9 + i * 0.12));
          draw(bus[i], p);
          pos = busRoute[i](p);
          f.set(copies[i], { transform: tr(pos[0], pos[1]) });
          vis(copies[i], seg(p, 0.01, 0.08) * (1 - seg(p, 0.9, 1)));

          p = seg(t, T[4] + 2.0 + i * 0.2, T[4] + 2.3 + i * 0.2);
          f.set(stubs[i], { y2: lerp(214, 182, p) });
          vis(stubs[i], p > 0.01 ? 1 : 0);

          p = seg(t, T[4] + 2.1 + i * 0.2, T[4] + 2.9 + i * 0.2);
          f.set(answers[i], { transform: tr(MX[i], lerp(196, 132, E.out(p)), lerp(0.4, 1, E.out(p))) });
          vis(answers[i], seg(p, 0, 0.4) * (1 - (i === 1 ? seg(t, T[5] + 0.3, T[5] + 0.8) : seg(t, T[5], T[5] + 0.6))));
        }
        vis(ghost, inOut(t, T[4] + 2.9, 0.5, T[5], 0.5));
        vis(ghostLbl, inOut(t, T[4] + 3.1, 0.5, T[5], 0.5));
        vis(busLbl, seg(t, T[4] + 3.2, T[4] + 3.7));

        /* ── beat 6: people and AI judges grade with one checklist ── */
        p = E.inOut(seg(t, T[5] + 0.4, T[5] + 1.3));
        f.set(card, { transform: tr(lerp(310, 400, p), lerp(132, 262, p), lerp(0.175, 1, p)) });
        vis(card, seg(t, T[5] + 0.4, T[5] + 0.7) * (1 - seg(t, T[6], T[6] + 0.7)));
        vis(cardIn, seg(t, T[5] + 0.8, T[5] + 1.3));
        vis(lbl23, inOut(t, T[5] + 1.2, 0.5, T[6], 0.5));

        o = 1 - seg(t, T[6], T[6] + 0.6);
        p = E.inOut(seg(t, T[5] + 2.0, T[5] + 2.5));
        for (i = 0; i < 2; i++) {
          f.set(linkJ[i], { y2: lerp(119, 150, p) });
          vis(linkJ[i], p > 0.01 ? o : 0);
        }
        for (i = 0; i < 4; i++) {
          f.set(linkH[i], { y2: lerp(448, 374, p) });
          vis(linkH[i], p > 0.01 ? o : 0);
          /* a gold mark climbs the link from the people, then lands beside a criterion */
          a = T[5] + 2.5 + i * 0.14;
          f.set(runH[i], { cx: hSrc[i], cy: lerp(446, 378, E.inOut(seg(t, a, a + 0.55))).toFixed(2) });
          vis(runH[i], seg(t, a, a + 0.15) * (1 - seg(t, a + 0.45, a + 0.6)));
          u = seg(t, a + 0.5, a + 0.9);
          f.set(landH[i], { r: (6.5 * Math.max(E.back(u), 0)).toFixed(2) });
          vis(landH[i], u > 0.01 ? o : 0);
          /* a teal mark drops from a judge, then lands beside the same criterion */
          a = T[5] + 2.6 + jLag[i];
          f.set(runJ[i], { cx: jSrc[i], cy: lerp(121, 148, E.inOut(seg(t, a, a + 0.4))).toFixed(2) });
          vis(runJ[i], seg(t, a, a + 0.12) * (1 - seg(t, a + 0.3, a + 0.45)));
          u = seg(t, a + 0.35, a + 0.75);
          f.set(landJ[i], { r: (6.5 * Math.max(E.back(u), 0)).toFixed(2) });
          vis(landJ[i], u > 0.01 ? o : 0);
        }

        /* the answer options, which slide apart into the scale in beat 7 */
        p = E.inOut(seg(t, T[6] + 0.3, T[6] + 1.1));
        o = seg(t, T[5] + 1.5, T[5] + 2.0) * (1 - seg(t, T[7], T[7] + 0.6));
        for (i = 0; i < 3; i++) {
          f.set(opts[i], { x: lerp(optFrom[i], optTo[i], p).toFixed(2), y: lerp(350, 288, p).toFixed(2) });
          vis(opts[i], o);
        }
        for (i = 0; i < 2; i++) vis(optDots[i], seg(t, T[5] + 1.5, T[5] + 2.0) * (1 - seg(t, T[6] + 0.2, T[6] + 0.5)));

        /* the two judges: above the card (beat 6), then as nodes (beat 8) */
        for (i = 0; i < 2; i++) {
          if (t < T[7]) {
            p = E.out(seg(t, T[5] + 1.3 + i * 0.15, T[5] + 1.9 + i * 0.15));
            f.set(pills[i], { transform: tr(i ? 495 : 305, lerp(80, 95, p)) });
            vis(pills[i], p * (1 - seg(t, T[6] + 2.0, T[6] + 2.6)));
          } else {
            p = E.out(seg(t, T[7] + 0.7 + i * 0.1, T[7] + 1.3 + i * 0.1));
            f.set(pills[i], { transform: tr(PX[i], PY, lerp(0.8, 1, p)) });
            vis(pills[i], p);
          }
        }
        vis(lblJudges, inOut(t, T[5] + 1.3, 0.5, T[6] + 2.0, 0.5));

        /* ── beat 7: the marks land on the scale ── */
        p = E.inOut(seg(t, T[6] + 0.9, T[6] + 1.4));
        o = 1 - seg(t, T[7], T[7] + 0.6);
        f.set(axis[0], { x2: lerp(178, 324, p) });
        f.set(axis[1], { x2: lerp(476, 620, p) });
        vis(axis[0], p > 0.01 ? o : 0);
        vis(axis[1], p > 0.01 ? o : 0);
        for (i = 0; i < tealDots.length; i++) {
          a = T[6] + 1.2 + i * 0.04;
          u = seg(t, a, a + 0.7);
          x = lerp(i % 2 ? 495 : 305, tealT[i][0], E.soft(u));
          y = lerp(95, tealT[i][1], u * u);
          q = E.inOut(seg(t, T[7] + 0.1, T[7] + 1.0));     /* back into the two judges */
          x = lerp(x, PX[i % 2], q);
          y = lerp(y, PY, q);
          f.set(tealDots[i], { cx: x.toFixed(2), cy: y.toFixed(2) });
          vis(tealDots[i], seg(t, a, a + 0.15) * (1 - seg(t, T[7] + 0.45, T[7] + 0.8)));
        }
        vis(note, inOut(t, T[6] + 1.5, 0.5, T[7], 0.5));
        vis(gAI, inOut(t, T[6] + 2.4, 0.5, T[7], 0.5));
        vis(gPpl, inOut(t, T[6] + 4.1, 0.5, T[7], 0.5));
        p = seg(t, T[6] + 4.5, T[6] + 5.0);                /* the ratio then rests for two seconds */
        f.set(gRatio, { transform: tr(0, lerp(8, 0, E.out(p))) });
        vis(gRatio, p * (1 - seg(t, T[7], T[7] + 0.5)));

        /* ── beat 8: who agrees with whom ── */
        p = E.out(seg(t, T[7] + 0.7, T[7] + 1.3));
        f.set(ring, { transform: tr(RX, RY, lerp(0.7, 1, p)) });
        vis(ring, p);
        vis(lblRing, seg(t, T[7] + 1.1, T[7] + 1.6));

        p = E.inOut(seg(t, T[7] + 1.4, T[7] + 2.1));
        f.set(thick, { x1: 400 - 125 * p, x2: 400 + 125 * p });
        vis(thick, p > 0.01 ? 1 : 0);
        vis(r40, seg(t, T[7] + 1.7, T[7] + 2.2));          /* numbers fade in whole: never a wrong value on screen */
        vis(r40b, seg(t, T[7] + 2.0, T[7] + 2.5));

        p = E.inOut(seg(t, T[7] + 2.5, T[7] + 3.2));
        f.set(weakL, { x2: PX[0] + WX + WDX * p, y2: lerp(WY0, WY1, p) });
        f.set(weakR, { x2: PX[1] - WX - WDX * p, y2: lerp(WY0, WY1, p) });
        vis(weakL, p > 0.01 ? 1 : 0);
        vis(weakR, p > 0.01 ? 1 : 0);
        vis(r13, seg(t, T[7] + 2.9, T[7] + 3.4));
        vis(r13b, seg(t, T[7] + 3.1, T[7] + 3.6));

        p = seg(t, T[7] + 3.8, T[7] + 4.5);
        f.set(headline, { y: (HEAD_Y + lerp(8, 0, E.out(p))).toFixed(2) });
        vis(headline, p);
      };
    }
  });
})();
