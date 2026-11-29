/* ============================================================
   Research film: "geometry"
   ------------------------------------------------------------
   Paper   The Geometry of LLM-as-Judge: Why Inter-LLM Consensus
           Is Not Human Alignment (EMNLP 2026, arXiv 2606.03043)
   Source  scratchpad/research/geometry.md (the research digest,
           itself drawn from the EMNLP talk deck and the
           camera-ready). Every number, name and example on screen
           comes from that digest. Nothing else is asserted.

   Colour roles   teal square   = an LLM judge
                  marigold disc = a person (human rater)
                  red           = the gap that will not close

   Accuracy guards carried over from the digest
     - The score columns and the arrows are schematic (a tag on
       the stage says so from beat 3 to the end). Only the GAPS on
       the dial (4.3, 9 to 11, and the small leftover in beat 6)
       are drawn to scale. Every position the judge arrow takes on
       the dial is one of those gaps: nothing in between is shown
       at rest.
     - Human floors exist only on cultural QA (kicker in beats 4-6).
     - "Checkable" is one rubric and the average judge is still
       4.3 degrees outside the floor (caption 5 says "average",
       and the arrow itself is labelled "average judge").
     - Cultural QA has five judges, so beat 6 draws five thin
       arrows and counts nothing between them and the infinite
       ensemble (no invented "10 judges", "50 judges").
     - Training results use another construction, so beat 7 clears
       the dial (no floor ray, no degree ruler, no angle printed)
       and draws a fresh arrow.

   Beats (start second, what is drawn)
     1   0.0  Three bars: judges with judges 0.356, people with
              people 0.357, judges with people 0.207 (58%).
     2   5.4  The Hindi allergy question. Judges reward gadgets,
              people reward cheap household steps first.
     3  11.4  Method: a column of scores folds into an arrow.
              Two arrows, one angle.
     4  17.6  Method: three people, one held out. The other two
              form the target. The held-out person's angle is
              the human floor. The judge faces the same target.
     5  24.2  Result on the dial: 4.3 degrees outside the floor on
              checkable answers, 9 to 11 on subjective ones.
     6  30.0  Averaging judges: the arrow steadies and closes in,
              but even infinitely many stay outside the floor.
     7  36.0  Training: the arrow grows (spread 0.32 to 1.08);
              at most 3.5% of any update turns toward people.
     8  41.8  Takeaway: judges bunch on one direction, people
              point along another.

   To retime a beat change its start constant (S1..S8) below;
   everything inside a beat is written as an offset from its start.
   ============================================================ */
(function () {
  "use strict";
  if (!window.SouroFilm) return;

  /* beat starts, in seconds */
  var S1 = 0, S2 = 5.4, S3 = 11.4, S4 = 17.6, S5 = 24.2, S6 = 30, S7 = 36, S8 = 41.8, END = 46;
  var REST = 0.6;   /* a beat's still frame sits this long before the next beat */
  var OUT = 0.35;   /* outgoing elements fade over this long, ending at the next beat */

  SouroFilm.register("geometry", {
    title: "The Geometry of LLM-as-Judge",
    hook: "When AI judges all agree, are they right, or wrong in the same way?",
    duration: END,
    poster: END - 0.5,
    beats: [
      { at: S1, hold: S2 - REST, caption: "AI judges agree with each other as much as people do, yet far less with people." },
      { at: S2, hold: S3 - REST, caption: "A Hindi question about pets and allergies. Judges reward gadgets; people reward cheap steps first." },
      { at: S3, hold: S4 - REST, caption: "Turn each rater's scores into an arrow. The angle between arrows measures disagreement." },
      { at: S4, hold: S5 - REST, caption: "Fair test: hold one person out. Their angle to the others is the human floor." },
      { at: S5, hold: S6 - REST, caption: "Checkable answers: the average judge sits 4.3° outside the human floor. Subjective: 9 to 11°." },
      { at: S6, hold: S7 - REST, caption: "Averaging more judges steadies the arrow. Even infinitely many stay outside the human floor." },
      { at: S7, hold: S8 - REST, caption: "Training makes the arrow longer. At most 3.5% of any update turns toward people." },
      { at: S8, hold: END - 0.5, caption: "Consensus shows judges share a direction. Geometry shows whether it is a human one." }
    ],

    setup: function (svg, f) {
      var E = f.ease, seg = f.seg, tw = f.tw, lerp = f.lerp;
      var RAD = Math.PI / 180;

      /* the arrow world (beats 3 to 8) shares one origin; angles are
         measured clockwise from the vertical "people" direction */
      var OX = 110, OY = 478;
      var FLOOR = 56.4;        /* where the human-floor ray is drawn */
      var L_T = 330;           /* length of the vertical people / target arrow */
      var L_J = 420;           /* length of the judge arrow on the dial */
      var L_F = 462;           /* length of the dashed floor ray */
      var RING = 434;          /* inner radius of the degree ruler */
      var CHECK = FLOOR + 4.3;                 /* checkable answers */
      var SUBJ = FLOOR + (9.3 + 11.0) / 2;     /* middle of the subjective range */
      var ENS = FLOOR + 2.1;                   /* 66.5 minus 64.4: the infinite ensemble */
      var L0 = 128, L1 = 432;                  /* beat 7 arrow lengths, 128 : 432 = 0.32 : 1.08 */

      function n2(v) { return Math.round(v * 100) / 100; }
      function P(deg, r) { return [OX + r * Math.sin(deg * RAD), OY - r * Math.cos(deg * RAD)]; }
      function arcD(r, a0, a1) {
        if (a1 - a0 < 0.02) a1 = a0 + 0.02;
        var p0 = P(a0, r), p1 = P(a1, r);
        return "M" + n2(p0[0]) + " " + n2(p0[1]) + " A" + r + " " + r + " 0 0 1 " + n2(p1[0]) + " " + n2(p1[1]);
      }
      function wedgeD(r, a0, a1) {
        if (a1 - a0 < 0.02) a1 = a0 + 0.02;
        var p0 = P(a0, r), p1 = P(a1, r);
        return "M" + OX + " " + OY + " L" + n2(p0[0]) + " " + n2(p0[1]) + " A" + r + " " + r + " 0 0 1 " + n2(p1[0]) + " " + n2(p1[1]) + " Z";
      }
      /* eased 0..1 entrance starting at second a, lasting d */
      function up(t, a, d) { return E.out(seg(t, a, a + (d == null ? 0.5 : d))); }
      /* 1 until just before second b, then fades to 0 exactly at b */
      function gone(t, b) { return 1 - seg(t, b - OUT, b); }
      function tr(x, y) { return "translate(" + n2(x) + " " + n2(y) + ")"; }

      function T(parent, x, y, cls, str, extra) {
        var a = { x: x, y: y, "class": cls, text: str }, k;
        if (extra) for (k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) a[k] = extra[k];
        return f.el("text", a, parent);
      }
      /* role tokens: a judge is a teal rounded square, a person a marigold disc */
      function token(parent, kind, cx, cy) {
        var g = f.el("g", { transform: tr(cx, cy) }, parent);
        if (kind === "j") f.el("rect", { x: -10, y: -10, width: 20, height: 20, rx: 5, "class": "fi-model st-bg", "stroke-width": 2 }, g);
        else f.el("circle", { r: 11, "class": "fi-human st-bg", "stroke-width": 2 }, g);
        return g;
      }
      /* a label made of a bold number and a lighter word */
      function numLabel(parent, x, y, num, word) {
        var t = f.el("text", { x: x, y: y, opacity: 0 }, parent);
        var a = f.el("tspan", { "class": "t-md num", text: num }, t);
        var b = f.el("tspan", { "class": "t-sm", dx: 8, text: word }, t);
        return { t: t, num: a, word: b };
      }
      /* an arrow from the shared origin */
      function mkArrow(parent, tone, w, dash) {
        var g = f.el("g", { opacity: 0 }, parent);
        var ln = f.el("line", { x1: OX, y1: OY, x2: OX, y2: OY, "class": "st-" + tone + " lc-round", "stroke-width": w }, g);
        if (dash) ln.setAttribute("stroke-dasharray", dash);
        var hd = f.el("path", { d: "M0 0 L7 17 L0 13 L-7 17 Z", "class": "fi-" + tone + " st-" + tone + " lc-round", "stroke-width": 1.5 }, g);
        return { g: g, ln: ln, hd: hd, k: Math.max(w / 3.5, 0.7) };
      }
      function pose(a, deg, len, op) {
        if (op <= 0.003 || len < 2) { f.set(a.g, { opacity: 0 }); return; }
        var k = a.k * Math.min(1, len / 50);
        var tip = P(deg, len), base = P(deg, Math.max(0, len - 12 * k));
        f.set(a.g, { opacity: n2(op) });
        f.set(a.ln, { x2: n2(base[0]), y2: n2(base[1]) });
        f.set(a.hd, { transform: tr(tip[0], tip[1]) + " rotate(" + n2(deg) + ") scale(" + n2(k) + ")" });
      }

      f.el("rect", { x: 0, y: 0, width: f.W, height: f.H, "class": "fi-bg" }, svg);

      /* ======================================================
         BEAT 1 · three agreement bars
         ====================================================== */
      var g1 = f.el("g", {}, svg);
      var h1 = T(g1, 60, 92, "t-display t-lg", "How much do they agree?", { style: "font-weight:500" });
      var BX = 60, BW = 520, BH = 34;      /* 520 units = the people-with-people level, 0.357 */
      function mkRow(y, pair, label, v, t0) {
        var g = f.el("g", {}, g1);
        token(g, pair.charAt(0), 71, y - 8);
        token(g, pair.charAt(1), 97, y - 8);
        T(g, 120, y, "t-sm", label);
        var bars = [];
        if (pair === "jp") {
          bars.push(f.el("rect", { x: BX, y: y + 16, width: 0, height: BH / 2, "class": "fi-model" }, g));
          bars.push(f.el("rect", { x: BX, y: y + 16 + BH / 2, width: 0, height: BH / 2, "class": "fi-human" }, g));
        } else {
          bars.push(f.el("rect", { x: BX, y: y + 16, width: 0, height: BH, rx: 4, "class": pair === "jj" ? "fi-model" : "fi-human" }, g));
        }
        var num = T(g, BX, y + 43, "t-md num", "");
        return { g: g, bars: bars, num: num, v: v, t0: t0, y: y };
      }
      var rows = [
        mkRow(152, "jj", "judges with judges", 0.356, S1 + 0.15),
        mkRow(264, "pp", "people with people", 0.357, S1 + 0.7),
        mkRow(376, "jp", "judges with people", 0.207, S1 + 1.7)
      ];
      var level = f.el("line", { x1: BX + BW, y1: 160, x2: BX + BW, y2: 160, "class": "st-muted lc-round", "stroke-width": 2, "stroke-dasharray": "2 8" }, g1);
      var w3 = BW * 0.207 / 0.357;
      var ghost1 = f.el("rect", { x: BX + w3, y: 376 + 16, width: BW - w3, height: BH, "class": "fi-none st-drift", "stroke-width": 2, "stroke-dasharray": "5 7" }, g1);
      var sub1 = T(g1, BX, 466, "t-sm", "58% of the agreement people reach");
      var foot1 = T(g1, 764, 524, "t-xs t-mono fi-muted ta-e", "RUBRIC: LINGUISTIC ACCEPTABILITY", { "letter-spacing": 1 });

      /* ======================================================
         BEAT 2 · the Hindi allergy question
         ====================================================== */
      var g2 = f.el("g", { transform: "translate(0 8)" }, svg);
      var qg = f.el("g", {}, g2);
      T(qg, 60, 62, "t-xs t-mono fi-muted", "ASKED IN HINDI", { "letter-spacing": 1 });
      f.el("rect", { x: 60, y: 78, width: 680, height: 176, rx: 14, "class": "fi-panel st-line", "stroke-width": 1.5 }, qg);
      var qL1 = T(g2, 86, 124, "t-md", "घर में बिल्ली और कुत्ते जैसे पालतू जानवर हैं।", { lang: "hi", style: "font-weight:500" });
      var qL2 = T(g2, 86, 163, "t-md", "क्या उनके संपर्क से एलर्जी हो सकती है?", { lang: "hi", style: "font-weight:500" });
      /* two lines: as one line it is wider than the panel at the phone text size */
      var qGl = f.lines(g2, ["We keep cats and dogs at home.", "Can contact cause allergies?"], { x: 86, y: 200, "class": "t-sm fi-muted", style: "font-style:italic" }, 32);
      var QDY = 22;   /* the lower half sits this much lower than it did under a one-line gloss */
      var qRule = f.el("line", { x1: 392, y1: 262 + QDY, x2: 392, y2: 464 + QDY, "class": "st-line", "stroke-width": 1.5 }, g2);

      var jHead = f.el("g", {}, g2);
      token(jHead, "j", 71, 274 + QDY);
      T(jHead, 92, 282 + QDY, "t-sm t-b", "AI judges reward");
      function mkChip(x, y, w, h, tone, arr, cls, lh) {
        var g = f.el("g", {}, g2), i;
        f.el("rect", { x: x, y: y, width: w, height: h, rx: Math.min(h / 2, 24), "class": "fi-" + tone + " st-" + tone, "fill-opacity": 0.14, "stroke-width": 2 }, g);
        var y0 = y + h / 2 + 8 - (arr.length - 1) * lh / 2;
        for (i = 0; i < arr.length; i++) T(g, x + 26, y0 + i * lh, cls, arr[i]);
        return g;
      }
      var jChips = [
        mkChip(60, 302 + QDY, 270, 46, "model", ["HEPA filters"], "t-sm", 0),
        mkChip(60, 360 + QDY, 270, 46, "model", ["special vacuums"], "t-sm", 0),
        mkChip(60, 418 + QDY, 270, 46, "model", ["new furniture"], "t-sm", 0)
      ];
      var pHead = f.el("g", {}, g2);
      token(pHead, "p", 441, 274 + QDY);
      T(pHead, 462, 282 + QDY, "t-sm t-b", "people reward");
      var pChip = mkChip(430, 302 + QDY, 310, 104, "human", ["cheap household", "steps first"], "t-md", 36);

      /* ======================================================
         BEATS 3 to 8 · the arrow world
         ====================================================== */
      var gA = f.el("g", {}, svg);

      /* degree ruler: one tick per degree, longer every five */
      var ring = f.el("g", { opacity: 0 }, gA);
      (function () {
        var d, a, b;
        for (d = 50; d <= 78; d++) {
          a = P(d, RING); b = P(d, RING + (d % 5 === 0 ? 13 : 7));
          f.el("line", { x1: n2(a[0]), y1: n2(a[1]), x2: n2(b[0]), y2: n2(b[1]), "class": "st-muted lc-round", "stroke-width": 1.5 }, ring);
        }
      })();

      var wedge = f.el("path", { "class": "fi-model", opacity: 0 }, gA);
      var wedgeFloor = f.el("path", { "class": "fi-human", opacity: 0 }, gA);
      var arcFloor = f.el("path", { "class": "fi-none st-human lc-round", "stroke-width": 3, opacity: 0 }, gA);
      var arcTheta = f.el("path", { "class": "fi-none st-ink lc-round", "stroke-width": 3, opacity: 0 }, gA);
      /* markers on the ruler: a dot at 4.3, a bar from 9.3 to 11.0, the red leftover of beat 6 */
      var dotCheck = f.el("path", { d: arcD(RING + 20, CHECK - 0.01, CHECK + 0.01), "class": "fi-none st-model lc-round", "stroke-width": 7, opacity: 0 }, gA);
      var arcRange = f.el("path", { d: arcD(RING + 20, FLOOR + 9.3, FLOOR + 11.0), "class": "fi-none st-model lc-round", "stroke-width": 5, opacity: 0 }, gA);
      var arcLeft = f.el("path", { d: arcD(RING + 20, FLOOR, ENS), "class": "fi-none st-drift lc-round", "stroke-width": 5, opacity: 0 }, gA);

      /* thin judge arrows: five loose ones in beat 6 (cultural QA has five judges), a tight bunch of eight in beat 8 */
      var FAN6 = [-5.4, -2.9, -0.9, 2.4, 5.0];                   /* degrees either side of the single judge */
      var FORD6 = [2, 0, 4, 1, 3];                               /* order in which they enter */
      var FAN8 = [-4.7, -3.4, -2.0, -0.9, 1.3, 2.4, 3.5, 4.6];   /* degrees either side of the consensus */
      var FLEN = [336, 368, 352, 394, 384, 358, 374, 340];       /* lengths: longest near the middle */
      var FORD8 = [3, 6, 1, 4, 0, 7, 2, 5];
      var fan = FAN8.map(function () { return mkArrow(gA, "model", 2); });

      var ghost5 = f.el("line", { x1: OX, y1: OY, x2: n2(P(CHECK, L_J)[0]), y2: n2(P(CHECK, L_J)[1]), "class": "st-model lc-round", "stroke-width": 2, opacity: 0 }, gA);
      var aFloor = mkArrow(gA, "human", 3, "9 9");
      var aTarget = mkArrow(gA, "human", 3.5);
      var aJudge = mkArrow(gA, "model", 3.5);
      var tick7 = f.el("line", { "class": "st-ink lc-round", "stroke-width": 2.5, opacity: 0 }, gA);
      (function () {
        var c = P(ENS, L0), dx = Math.cos(ENS * RAD) * 9, dy = Math.sin(ENS * RAD) * 9;
        f.set(tick7, { x1: n2(c[0] - dx), y1: n2(c[1] - dy), x2: n2(c[0] + dx), y2: n2(c[1] + dy) });
      })();
      var dot0 = f.el("circle", { cx: OX, cy: OY, r: 5, "class": "fi-ink", opacity: 0 }, gA);

      /* beat 3: two columns of scores (drawn bottom-centre at 0,0 so they can fold into arrows) */
      function mkStrip(tone, scores) {
        var g = f.el("g", { opacity: 0 }, gA), cells = [], i, y;
        for (i = 0; i < scores.length; i++) {
          y = -(i + 1) * 34 - i * 4;
          f.el("rect", { x: -24, y: y, width: 48, height: 34, rx: 5, "class": "fi-panel st-line", "stroke-width": 1.5 }, g);
          cells.push(f.el("rect", { x: -24, y: y, width: 0, height: 34, rx: 5, "class": "fi-" + tone }, g));
        }
        return { g: g, cells: cells, scores: scores, h: scores.length * 38 - 4 };
      }
      var SPX = 320, SJX = 480, SY = 352;          /* where the two columns stand */
      var stripP = mkStrip("human", [2, 4, 5, 1, 3, 4]);
      var stripJ = mkStrip("model", [4, 5, 2, 5, 4, 3]);
      var head3 = T(gA, 400, 74, "t-sm ta-m", "two raters score the same six answers");
      var head3b = T(gA, 764, 74, "t-sm ta-e", "a column of scores becomes an arrow");
      var underP = T(gA, SPX, 392, "t-sm ta-m", "person");
      var underJ = T(gA, SJX, 392, "t-sm ta-m", "judge");

      /* tokens: they sit on top of the score columns, then ride on the arrow tips */
      var tokB = token(gA, "p", 150, 126);
      var tokC = token(gA, "p", 190, 126);
      var tokA = token(gA, "p", SPX, 106);
      var tokJ = token(gA, "j", SJX, 106);
      var TIP_F = P(FLOOR, L_F + 22);

      var lblPerson = T(gA, 132, 134, "t-sm", "person");
      var lblJudge = T(gA, 0, 0, "t-sm", "judge");
      var lblTheta = T(gA, 0, 0, "t-display t-md ta-m", "θ", { style: "font-style:italic;font-weight:500" });
      var txt3 = f.lines(gA, ["wider angle,", "less agreement"], { x: 764, y: 420, "class": "t-sm ta-e" }, 34);
      /* short on purpose: on the idle poster the play button sits lower-centre and must not cover it */
      var tag = T(gA, 60, 530, "t-xs t-mono fi-muted", "schematic");

      /* beat 4 */
      var kick4 = T(gA, 764, 62, "t-xs t-mono fi-muted ta-e", "CULTURAL QA · 1,182 ITEMS", { "letter-spacing": 1 });
      var lbl3 = T(gA, 214, 134, "t-sm", "3 people rate each answer");
      var lblTarget = T(gA, 148, 134, "t-sm", "target: the other two");
      var lblHeld = T(gA, n2(TIP_F[0] + 19), n2(TIP_F[1] + 8), "t-sm", "held-out person");
      var lblFloor = T(gA, 226, 296, "t-sm ta-m", "human floor");
      var lblJudge4 = T(gA, 0, 0, "t-sm", "judge: same target");

      /* beat 5 */
      var lblAvg = T(gA, 0, 28, "t-sm ta-m", "average judge");   /* rides under the arrow's shaft */
      var lblCheck = numLabel(gA, 540, 272, "4.3°", "checkable");
      var lblSubj = numLabel(gA, 540, 314, "9–11°", "subjective");

      /* beat 6 */
      var lblK = numLabel(gA, 540, 266, "", "adding more judges");
      var lblOut = T(gA, 540, 300, "t-sm", "still outside the floor");
      var tbl = f.el("g", { opacity: 0 }, gA);
      T(tbl, 664, 396, "t-sm ta-e", "∞ judges");
      T(tbl, 764, 396, "t-sm ta-e", "floor");
      f.el("line", { x1: 572, y1: 408, x2: 764, y2: 408, "class": "st-muted", "stroke-width": 1.5 }, tbl);
      T(tbl, 664, 440, "t-sm num ta-e", "66.5°");
      T(tbl, 764, 440, "t-sm num ta-e", "64.4°");
      T(tbl, 664, 474, "t-sm num ta-e", "64.6°");
      T(tbl, 764, 474, "t-sm num ta-e", "63.8°");

      /* beat 7 */
      var kick7 = T(gA, 764, 62, "t-xs t-mono fi-muted ta-e", "TRAINING · SIX STAGES", { "letter-spacing": 1 });
      var lblPeople = T(gA, 148, 134, "t-sm", "people");
      var lblBefore = T(gA, 234, 450, "t-sm", "before training");
      var lblSpread = T(gA, 764, 304, "t-sm ta-e", "judge spread");
      /* "0.32" keeps its place: the growing figure after it is always laid out, only its ink fades in */
      var numSpread = f.el("text", { x: 764, y: 348, "class": "t-lg num ta-e", opacity: 0 }, gA);
      f.el("tspan", { text: "0.32" }, numSpread);
      var numGrow = f.el("tspan", { text: " → 0.32", "fill-opacity": 0 }, numSpread);
      var bar7 = f.el("g", { opacity: 0 }, gA);
      /* starts clear of "before training" and ends on the right margin; the line under
         the bar is about as wide as the bar at the phone text size */
      var BAR7_X = 434, BAR7_W = 330;
      T(bar7, BAR7_X, 414, "t-sm", "of each training update");
      f.el("rect", { x: BAR7_X, y: 428, width: BAR7_W, height: 14, rx: 7, "class": "fi-panel st-muted", "stroke-width": 1.5 }, bar7);
      var sliver = f.el("rect", { x: BAR7_X, y: 428, width: 0, height: 14, rx: 3, "class": "fi-human" }, bar7);
      var barTxt = f.el("text", { x: BAR7_X, y: 476 }, bar7);
      f.el("tspan", { "class": "t-sm t-b num", text: "≤ 3.5%" }, barTxt);
      f.el("tspan", { "class": "t-sm", dx: 7, text: "turns toward people" }, barTxt);

      /* beat 8 */
      var lblAgree = T(gA, 0, 0, "t-sm", "judges agree");
      var fin1 = T(gA, 764, 88, "t-display t-lg ta-e", "Consensus is not", { style: "font-weight:500" });
      var fin2 = T(gA, 764, 134, "t-display t-lg ta-e", "human alignment.", { style: "font-weight:500" });
      var arx = T(gA, 764, 176, "t-xs t-mono fi-muted ta-e", "arXiv 2606.03043");

      /* ---- the judge arrow's angle, length and ink over the whole film ---- */
      function avgP(t) { return E.inOut(seg(t, S6 + 1.3, S6 + 3.0)); }
      function judgeAngle(t, steady) {
        if (t < S4) return tw(t, S3 + 4.2, S3 + 4.9, 52, 64);
        var a = tw(t, S5 + 0.6, S5 + 1.7, SUBJ, CHECK);
        if (t > S5 + 2.3) a = tw(t, S5 + 2.6, S5 + 3.7, CHECK, SUBJ);
        if (t > S6) {
          var p = avgP(t);
          a = lerp(SUBJ, ENS, p);
          /* a single judge is noisy; the average is steady */
          if (!steady) a += 0.9 * Math.sin((t - S6 - 0.5) * 7) * seg(t, S6 + 0.5, S6 + 1.0) * (1 - p);
        }
        return a;
      }
      function judgeLen(t) {
        if (t < S4) return 340;
        if (t < S7) return tw(t, S4 + 4.3, S4 + 5.0, 0, L_J, E.out);
        /* beat 7 draws a fresh, short arrow and then lets training lengthen it */
        if (t < S7 + 1.2) return tw(t, S7 + 0.1, S7 + 0.7, 0, L0, E.out);
        return tw(t, S7 + 1.3, S7 + 2.6, L0, L1);
      }

      /* ======================================================
         render: pose everything for second t
         ====================================================== */
      return function render(t) {
        var i, p, a, o, pos;

        /* ---------- beat 1 ---------- */
        f.set(g1, { opacity: n2(gone(t, S2)) });
        f.set(h1, { opacity: n2(up(t, S1 - 0.25, 0.6)) });   /* already legible on the very first frame */
        for (i = 0; i < rows.length; i++) {
          var r = rows[i];
          p = E.out(seg(t, r.t0 + 0.2, r.t0 + 1.1));
          var w = BW * r.v / 0.357 * p;
          f.set(r.g, { opacity: n2(seg(t, r.t0, r.t0 + 0.4)) });
          for (a = 0; a < r.bars.length; a++) f.set(r.bars[a], { width: n2(w) });
          f.set(r.num, { x: n2(BX + w + 14), text: (r.v * p).toFixed(3), opacity: n2(seg(t, r.t0 + 0.2, r.t0 + 0.5)) });
        }
        f.set(level, { y2: n2(lerp(160, 434, E.inOut(seg(t, S1 + 1.3, S1 + 1.9)))), opacity: n2(seg(t, S1 + 1.3, S1 + 1.45)) });
        f.set(ghost1, { opacity: n2(seg(t, S1 + 2.6, S1 + 3.0)) });
        f.set(sub1, { opacity: n2(up(t, S1 + 2.8, 0.4)) });
        f.set(foot1, { opacity: n2(seg(t, S1 + 0.15, S1 + 0.6)) });

        /* ---------- beat 2 ---------- */
        f.set(g2, { opacity: n2(gone(t, S3)) });
        o = up(t, S2, 0.6);
        f.set(qg, { opacity: n2(o), transform: tr(0, 12 * (1 - o)) });
        f.set(qL1, { opacity: n2(up(t, S2 + 0.25, 0.5)) });
        f.set(qL2, { opacity: n2(up(t, S2 + 0.6, 0.5)) });
        f.set(qGl, { opacity: n2(up(t, S2 + 1.1, 0.5)) });
        f.set(qRule, { opacity: n2(seg(t, S2 + 1.8, S2 + 2.2)) });
        f.set(jHead, { opacity: n2(up(t, S2 + 1.8, 0.4)) });
        for (i = 0; i < jChips.length; i++) {
          o = up(t, S2 + 2.0 + i * 0.3, 0.5);
          f.set(jChips[i], { opacity: n2(o), transform: tr(-14 * (1 - o), 0) });
        }
        f.set(pHead, { opacity: n2(up(t, S2 + 3.2, 0.4)) });
        o = up(t, S2 + 3.4, 0.6);
        f.set(pChip, { opacity: n2(o), transform: tr(14 * (1 - o), 0) });

        /* ---------- beat 3: scores fold into arrows ---------- */
        f.set(gA, { opacity: t < S3 ? 0 : 1 });
        var inS = seg(t, S3 + 0.15, S3 + 0.6);
        /* each column first travels to the origin (m), then thins and stretches into its arrow (p) */
        var rawP = seg(t, S3 + 1.9, S3 + 2.9), rawJ = seg(t, S3 + 2.2, S3 + 3.3);
        var mP = E.inOut(seg(rawP, 0, 0.7)), pP = E.inOut(seg(rawP, 0.25, 1));
        var mJ = E.inOut(seg(rawJ, 0, 0.7)), pJ = E.inOut(seg(rawJ, 0.25, 1));
        var ja = judgeAngle(t, false), jl = judgeLen(t);

        f.set(head3, { opacity: n2(seg(t, S3 + 0.05, S3 + 0.45) * (1 - seg(t, S3 + 1.8, S3 + 2.1))) });
        o = inS * (1 - seg(t, S3 + 1.8, S3 + 2.1));
        f.set(underP, { opacity: n2(o) });
        f.set(underJ, { opacity: n2(o) });
        for (i = 0; i < 6; i++) {
          f.set(stripP.cells[i], { width: n2(48 * stripP.scores[i] / 5 * E.out(seg(t, S3 + 0.35 + i * 0.11, S3 + 0.85 + i * 0.11))) });
          f.set(stripJ.cells[i], { width: n2(48 * stripJ.scores[i] / 5 * E.out(seg(t, S3 + 0.45 + i * 0.11, S3 + 0.95 + i * 0.11))) });
        }
        f.set(stripP.g, {
          opacity: n2(inS * (1 - seg(pP, 0.75, 1))),
          transform: tr(lerp(SPX, OX, mP), lerp(SY, OY, mP)) + " scale(" + n2(lerp(1, 0.07, pP)) + " " + n2(lerp(1, L_T / stripP.h, pP)) + ")"
        });
        f.set(stripJ.g, {
          opacity: n2(inS * (1 - seg(pJ, 0.75, 1))),
          transform: tr(lerp(SJX, OX, mJ), lerp(SY, OY, mJ)) + " rotate(" + n2(52 * mJ) + ") scale(" + n2(lerp(1, 0.07, pJ)) + " " + n2(lerp(1, 340 / stripJ.h, pJ)) + ")"
        });

        /* the vertical people / target arrow stays to the end */
        pose(aTarget, 0, L_T, seg(pP, 0.75, 1));
        f.set(dot0, { opacity: n2(seg(pP, 0.75, 1)) });
        f.set(tokA, { transform: tr(lerp(SPX, OX, mP), lerp(SY, OY, mP) - lerp(stripP.h, L_T, pP) - 22), opacity: n2(inS) });
        f.set(head3b, { opacity: n2(up(t, S3 + 3.0, 0.5) * gone(t, S4)) });

        /* the judge arrow: beat 3, redrawn in beat 4 and kept on the dial, drawn afresh in beat 7 */
        var jTip = P(ja, jl + 22), jOp;
        if (t < S4) {
          pose(aJudge, ja, jl, seg(pJ, 0.75, 1) * gone(t, S4));
          /* stay on the far end of the column while it turns and stretches into the arrow */
          a = ja * mJ * RAD;
          p = lerp(stripJ.h, jl, pJ) + 22;
          pos = [lerp(SJX, OX, mJ) + p * Math.sin(a), lerp(SY, OY, mJ) - p * Math.cos(a)];
          jOp = inS * gone(t, S4);
        } else {
          pose(aJudge, ja, jl, t < S7 ? gone(t, S7) : 1);
          pos = jTip;
          /* the token steps aside while the arrow is a needle on the degree ruler (beats 5 and 6) */
          jOp = seg(t, S4 + 4.8, S4 + 5.2) * (1 - seg(t, S5 + 0.1, S5 + 0.5)) + seg(t, S7 + 0.7, S7 + 1.1);
        }
        f.set(tokJ, { transform: tr(pos[0], pos[1]), opacity: n2(jOp) });
        f.set(lblJudge, { x: n2(pos[0] + 19), y: n2(pos[1] + 8), opacity: n2(t < S4 ? seg(t, S3 + 3.3, S3 + 3.7) * gone(t, S4) : 0) });
        f.set(lblJudge4, { x: n2(pos[0] + 19), y: n2(pos[1] + 8), opacity: n2(t < S4 ? 0 : seg(t, S4 + 4.9, S4 + 5.3) * gone(t, S5)) });
        f.set(lblPerson, { opacity: n2(seg(t, S3 + 2.9, S3 + 3.3) * gone(t, S4)) });

        /* the angle: beat 3, and again in beat 8 */
        var sw, thA, thO;
        if (t < S8) {
          sw = E.inOut(seg(t, S3 + 3.4, S3 + 4.0));
          thA = ja; thO = (sw > 0 ? 1 : 0) * gone(t, S4);
          f.set(lblTheta, { opacity: n2(seg(t, S3 + 3.8, S3 + 4.2) * gone(t, S4)) });
        } else {
          sw = E.inOut(seg(t, S8 + 0.7, S8 + 1.3));
          thA = ENS; thO = sw > 0 ? 1 : 0;
          f.set(lblTheta, { opacity: n2(seg(t, S8 + 1.1, S8 + 1.5)) });
        }
        f.set(arcTheta, { d: arcD(112, 0, thA * sw), opacity: n2(thO) });
        pos = P(thA / 2, 150);
        f.set(lblTheta, { x: n2(pos[0]), y: n2(pos[1] + 10) });
        f.set(txt3, { opacity: n2(up(t, S3 + 4.2, 0.6) * gone(t, S4)) });
        /* the made-up score columns are schematic too, so the tag arrives with them */
        f.set(tag, { opacity: n2(seg(t, S3 + 0.3, S3 + 0.8)) });

        /* ---------- beat 4: one person held out ---------- */
        f.set(kick4, { opacity: n2(seg(t, S4 + 0.2, S4 + 0.7) * gone(t, S7)) });
        f.set(lbl3, { opacity: n2(seg(t, S4 + 0.4, S4 + 0.8) * (1 - seg(t, S4 + 1.8, S4 + 2.1))) });
        o = up(t, S4 + 0.2, 0.4);
        f.set(tokB, { transform: tr(lerp(150, 126, E.inOut(seg(t, S4 + 2.0, S4 + 2.5))), 126) + " scale(" + n2(0.4 + 0.6 * o) + ")", opacity: n2(o) });
        o = up(t, S4 + 0.35, 0.4);
        p = E.inOut(seg(t, S4 + 2.0, S4 + 2.8));
        f.set(tokC, {
          transform: tr(lerp(190, TIP_F[0], p), lerp(126, TIP_F[1], p) - 26 * Math.sin(Math.PI * p)) + " scale(" + n2(0.4 + 0.6 * o) + ")",
          opacity: n2(o * gone(t, S7))
        });
        f.set(lblTarget, { opacity: n2(seg(t, S4 + 2.5, S4 + 2.9) * gone(t, S7)) });
        f.set(lblHeld, { opacity: n2(seg(t, S4 + 2.8, S4 + 3.2) * gone(t, S5)) });
        pose(aFloor, FLOOR, L_F * E.out(seg(t, S4 + 2.8, S4 + 3.5)), gone(t, S7));
        /* the floor is named before the judge arrives, in the order the caption tells it */
        p = FLOOR * E.inOut(seg(t, S4 + 3.5, S4 + 4.1));
        o = (t >= S4 + 3.5 ? 1 : 0) * gone(t, S7);
        f.set(arcFloor, { d: arcD(150, 0, p), opacity: n2(o) });
        f.set(wedgeFloor, { d: wedgeD(150, 0, p), opacity: n2(0.14 * o) });
        f.set(lblFloor, { opacity: n2(seg(t, S4 + 3.7, S4 + 4.1) * gone(t, S7)) });

        /* ---------- beat 5: the gap on the dial ---------- */
        f.set(ring, { opacity: n2(0.75 * seg(t, S5 + 0.1, S5 + 0.7) * gone(t, S7)) });
        f.set(wedge, { d: wedgeD(L_J, FLOOR, ja), opacity: n2(0.16 * seg(t, S5 + 0.6, S5 + 1.0) * gone(t, S6)) });
        pos = P(ja, 250);
        f.set(lblAvg, { transform: tr(pos[0], pos[1]) + " rotate(" + n2(ja - 90) + ")", opacity: n2(seg(t, S5 + 0.3, S5 + 0.7) * gone(t, S6)) });
        f.set(ghost5, { opacity: n2(0.6 * seg(t, S5 + 2.6, S5 + 2.9) * gone(t, S6)) });
        o = up(t, S5 + 1.5, 0.5) * gone(t, S6);
        f.set(lblCheck.t, { opacity: n2(o) });
        f.set(dotCheck, { opacity: n2(o) });
        o = up(t, S5 + 3.5, 0.5) * gone(t, S6);
        f.set(lblSubj.t, { opacity: n2(o) });
        f.set(arcRange, { opacity: n2(o) });

        /* ---------- beat 6: averaging more judges ---------- */
        p = avgP(t);
        var steadyA = judgeAngle(t, true);
        for (i = 0; i < fan.length; i++) {
          if (t < S8) {
            if (i >= FAN6.length) { pose(fan[i], 0, 0, 0); continue; }
            o = seg(t, S6 + 0.2 + FORD6[i] * 0.12, S6 + 0.7 + FORD6[i] * 0.12);
            pose(fan[i], steadyA + FAN6[i] * (1 - p), lerp(FLEN[i], L_J, p) * E.out(o), 0.55 * o * (1 - seg(p, 0.5, 1)));
          } else {
            o = seg(t, S8 + 0.15 + FORD8[i] * 0.1, S8 + 0.7 + FORD8[i] * 0.1);
            pose(fan[i], ENS + FAN8[i], FLEN[i] * E.out(o), o > 0 ? 0.55 : 0);
          }
        }
        f.set(lblK.num, { text: p < 0.9 ? "" : "∞" });
        f.set(lblK.word, { text: p < 0.9 ? "adding more judges" : "judges averaged", dx: p < 0.9 ? 0 : 8 });
        f.set(lblK.t, { opacity: n2(seg(t, S6 + 0.9, S6 + 1.3) * gone(t, S7)) });
        o = up(t, S6 + 3.0, 0.5) * gone(t, S7);
        f.set(lblOut, { opacity: n2(o) });
        f.set(arcLeft, { opacity: n2(o) });
        f.set(tbl, { opacity: n2(up(t, S6 + 3.2, 0.6) * gone(t, S7)) });

        /* ---------- beat 7: training lengthens the arrow ---------- */
        f.set(kick7, { opacity: n2(seg(t, S7 + 0.05, S7 + 0.45) * gone(t, S8)) });
        f.set(lblPeople, { opacity: n2(seg(t, S7 + 0.05, S7 + 0.45)) });
        o = seg(t, S7 + 0.7, S7 + 1.1) * gone(t, S8);
        f.set(tick7, { opacity: n2(o) });
        f.set(lblBefore, { opacity: n2(o) });
        o = seg(t, S7 + 0.8, S7 + 1.2) * gone(t, S8);
        f.set(lblSpread, { opacity: n2(o) });
        var grow = seg(jl, L0, L1);
        f.set(numSpread, { opacity: n2(o) });
        f.set(numGrow, { text: " → " + (0.32 + 0.76 * grow).toFixed(2), "fill-opacity": n2(seg(t, S7 + 1.3, S7 + 1.6)) });
        f.set(bar7, { opacity: n2(up(t, S7 + 2.6, 0.5) * gone(t, S8)) });
        f.set(sliver, { width: n2(BAR7_W * 0.035 * E.out(seg(t, S7 + 2.9, S7 + 3.4))) });

        /* ---------- beat 8: the takeaway ---------- */
        f.set(lblAgree, { x: n2(jTip[0] + 19), y: n2(jTip[1] + 8), opacity: n2(seg(t, S8 + 0.9, S8 + 1.3)) });
        o = up(t, S8 + 1.4, 0.6);
        f.set(fin1, { opacity: n2(o), transform: tr(0, 10 * (1 - o)) });
        o = up(t, S8 + 1.7, 0.6);
        f.set(fin2, { opacity: n2(o), transform: tr(0, 10 * (1 - o)) });
        f.set(arx, { opacity: n2(seg(t, S8 + 2.2, S8 + 2.6)) });
      };
    }
  });
})();
