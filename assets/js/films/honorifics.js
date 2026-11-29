/* ============================================================
   Research film: "honorifics"
   ------------------------------------------------------------
   Paper   Women, Infamous, and Exotic Beings: A Comparative Study
           of Honorific Usages in Wikipedia and LLMs for Bengali
           and Hindi. EMNLP 2025 (Main), pages 19103-19126.
           Mukherjee*, Mehta*, Saha, Arora, Choudhury.
           https://aclanthology.org/2025.emnlp-main.966
   Sources Every number, name and example below comes from the
           research digest scratchpad/research/chi_honorifics.md,
           section B, which cites the EMNLP camera-ready (Tables
           1, 2, 3 and 5). Camera-ready coefficients only; the
           earlier workshop-version numbers are NOT used.
   Preview films/preview.html?film=honorifics&t=30

   Colour roles in this film
     fi-c4 / st-c4   honorific forms (and "more honorific" bars)
     fi-c5 / st-c5   plain forms     (and "more plain" bars)
     fi-model        the LLMs (GPT-4o as annotator, the six writers)
     fi-human        people: native speakers, Wikipedia's norm

   Beats (seconds)
     1   0.0  The grammar. "She is a doctor." has one form in
              English, two in Hindi (ve ... hain / vaha ... hai)
              and two Bengali pronouns (tini / shey).
     2   6.6  The data. 10,000 single-entity articles per language
              (50 tiles per language, one tile = 200 articles).
     3  11.4  The method. GPT-4o scans a first paragraph, marks
              pronoun and verb, emits form + attributes; native
              speakers check 100 articles per language and GPT-4o
              matches them on 85% (Bengali) and 93% (Hindi).
     4  19.4  Overall. Honorific articles: Bengali 86.6%, Hindi 77.9%.
     5  24.0  What shifts the choice. Logistic regression
              coefficients (Bengali / Hindi): famous +0.90/+0.79,
              old +0.92/+0.30, exotic -0.17/-0.39,
              juvenile -0.61/-0.84, infamous -0.65/-0.81.
     6  30.8  Gender, on the same axis and the same scale. Male
              +0.42/+0.45, female +0.23/-0.34, with the qualifier
              that these are tendencies: Hindi articles on women
              are still 2.12 honorific per plain one (men 4.52).
     7  38.2  LLMs. Six models; in Hindi, writing about a named
              entity, they span 17.9% (Mistral) to 92.9% (Qwen-2.5)
              against Wikipedia's 77.9%. Only the two published
              ends are plotted; the other four are not placed.

   Pacing: text that arrives late in a beat stays up for at least
   2.4 s before the cross-fade; the densest beats (3, 6, 7) are
   the longest.

   Rules kept: render(t) is a pure function of t. Everything is
   built once in setup(); render only sets attributes.
   ============================================================ */
(function () {
  "use strict";

  /* beat start times; the last entry is the film's duration */
  /* 45.4 on purpose: the player rounds the length for the play button and floors it
     for the clock, and both then read 45 */
  var B = [0, 6.6, 11.4, 19.4, 24.0, 30.8, 38.2, 45.4];
  var FADE = 0.35;

  SouroFilm.register("honorifics", {
    title: "Women, Infamous, and Exotic Beings: honorific usage in Wikipedia and LLMs for Bengali and Hindi",
    hook: "In Hindi or Bengali, you cannot write “she is a doctor” without deciding how much respect she gets.",
    duration: B[7],
    poster: 3.3,
    beats: [
      { at: B[0], hold: 5.9, caption: "In Hindi and Bengali, grammar makes you choose: the respectful form or the plain one." },
      { at: B[1], hold: 10.6, caption: "The study collects 10,000 Wikipedia articles in each language, each about one person or being." },
      { at: B[2], hold: 18.6, caption: "GPT-4o marks the pronouns and verbs as honorific or plain; native speakers check a sample." },
      { at: B[3], hold: 23.3, caption: "Bengali Wikipedia uses honorific forms more often than Hindi: 86.6% of articles versus 77.9%." },
      { at: B[4], hold: 30.0, caption: "Famous and elderly subjects get more respect; infamous, young and foreign ones get less." },
      { at: B[5], hold: 37.4, caption: "Being female leans honorific in Bengali Wikipedia but plain in Hindi. A tendency, not a rule." },
      { at: B[6], hold: 45.0, caption: "Six LLMs do not copy Wikipedia: in Hindi they range from 17.9% to 92.9% honorific." }
    ],

    setup: function (svg, f) {
      var el = f.el, set = f.set, tw = f.tw, seg = f.seg, E = f.ease;

      /* ── small helpers ─────────────────────────────────── */
      function grp(parent) { return el("g", { opacity: 0 }, parent || svg); }
      /* fade + rise by 10 units */
      function rise(node, t, a, b, x, y) {
        var p = E.out(seg(t, a, b));
        set(node, { opacity: p, transform: "translate(" + (x || 0) + " " + ((y || 0) + (1 - p) * 10) + ")" });
      }
      /* pop a group that was drawn around its own origin */
      function pop(node, t, a, b, x, y) {
        var p = seg(t, a, b);
        var s = Math.max(0.001, 0.6 + 0.4 * E.back(p));
        set(node, { opacity: f.clamp(p * 2.5, 0, 1), transform: "translate(" + x + " " + y + ") scale(" + s + ")" });
      }
      /* stroke that draws itself (path must carry pathLength=1) */
      function draw(node, t, a, b) {
        var p = E.inOut(seg(t, a, b));
        set(node, { "stroke-dashoffset": 1 - p, opacity: p > 0.001 ? 1 : 0 });
      }
      function fade(node, t, a, b) { set(node, { opacity: E.out(seg(t, a, b)) }); }
      function signed(v) { return (v < 0 ? "−" : "+") + Math.abs(v).toFixed(2); }
      function thousands(n) {
        var s = String(Math.round(n));
        return s.length > 3 ? s.slice(0, s.length - 3) + "," + s.slice(s.length - 3) : s;
      }
      /* a labelled pill centred on (0,0) inside its own group */
      function pill(parent, w, h, label, boxCls, textCls, sw) {
        var g = el("g", { opacity: 0 }, parent);
        el("rect", { x: -w / 2, y: -h / 2, width: w, height: h, rx: h / 2, class: boxCls, "stroke-width": sw == null ? 2.5 : sw }, g);
        el("text", { x: 0, y: 8, class: "t-sm ta-m " + textCls, text: label }, g);
        return g;
      }
      function arrowHead(parent, x, y, dir, cls) {
        /* dir = 1 points right, -1 points left */
        return el("path", { d: "M" + (x - 9 * dir) + " " + (y - 7) + " L" + x + " " + y + " L" + (x - 9 * dir) + " " + (y + 7), class: "fi-none lc-round " + cls, "stroke-width": 2.5 }, parent);
      }

      el("rect", { x: 0, y: 0, width: f.W, height: f.H, class: "fi-bg" }, svg);

      /* ════ Beat 1 · the grammar ══════════════════════════ */
      var s1 = grp();
      var LX = 215, RX = 585;
      var engLabel = el("text", { x: 400, y: 58, class: "t-xs ta-m fi-muted", text: "English: one form" }, s1);
      var eng = el("text", { x: 400, y: 110, class: "t-lg t-display ta-m", text: "She is a doctor." }, s1);
      var forkL = el("path", { d: "M400 130 C400 176 " + LX + " 152 " + LX + " 196", pathLength: 1, "stroke-dasharray": "1 1", class: "fi-none st-muted lc-round", "stroke-width": 2.5 }, s1);
      var forkR = el("path", { d: "M400 130 C400 176 " + RX + " 152 " + RX + " 196", pathLength: 1, "stroke-dasharray": "1 1", class: "fi-none st-muted lc-round", "stroke-width": 2.5 }, s1);
      var pillHon = pill(s1, 170, 40, "honorific", "fi-none st-c4", "t-b fi-c4");
      var pillPln = pill(s1, 170, 40, "plain", "fi-none st-c5", "t-b fi-c5");

      var hiLabel = el("text", { x: 400, y: 318, class: "t-sm ta-m fi-muted", text: "Hindi" }, s1);
      function hindi(x, pron, verb, cls, roman) {
        var g = el("g", { opacity: 0 }, s1);
        var tx = el("text", { x: x, y: 318, class: "t-lg ta-m", lang: "hi", style: "white-space:pre" }, g);
        el("tspan", { class: cls, text: pron }, tx);
        el("tspan", { text: " चिकित्सक " }, tx);   /* चिकित्सक */
        el("tspan", { class: cls, text: verb }, tx);
        var r = el("text", { x: x, y: 354, class: "t-sm ta-m fi-muted", text: roman, opacity: 0 }, s1);
        return { g: g, r: r };
      }
      var hiHon = hindi(LX, "वे", "हैं", "fi-c4", "ve chikitsak hain");      /* वे … हैं */
      var hiPln = hindi(RX, "वह", "है", "fi-c5", "vaha chikitsak hai");            /* वह … है */

      var rowRule = el("line", { x1: 110, y1: 386, x2: 690, y2: 386, pathLength: 1, "stroke-dasharray": "1 1", class: "st-line", "stroke-width": 1.5 }, s1);
      var bnLabel = el("g", { opacity: 0 }, s1);
      el("text", { x: 400, y: 432, class: "t-sm ta-m fi-muted", text: "Bengali" }, bnLabel);
      el("text", { x: 400, y: 462, class: "t-xs ta-m fi-muted", text: "pronoun" }, bnLabel);
      function bengali(x, word, cls, roman) {
        var g = el("g", { opacity: 0 }, s1);
        el("text", { x: x, y: 450, class: "t-xl ta-m " + cls, lang: "bn", text: word }, g);
        var r = el("text", { x: x, y: 488, class: "t-sm ta-m fi-muted", text: roman, opacity: 0 }, s1);
        return { g: g, r: r };
      }
      var bnHon = bengali(LX, "তিনি", "fi-c4", "tini");   /* তিনি */
      var bnPln = bengali(RX, "সে", "fi-c5", "shey");               /* সে */

      /* ════ Beat 2 · the data ═════════════════════════════ */
      var s2 = grp();
      var COLS = 10, ROWS = 5, TW = 26, TH = 32, GX = 8, GY = 10;
      var gridW = COLS * TW + (COLS - 1) * GX;        /* 332 */
      function corpus(cx, name, delay) {
        var o = { cx: cx, delay: delay, tiles: [] };
        o.head = el("text", { x: cx, y: 82, class: "t-sm t-b ta-m", text: name }, s2);
        var x0 = cx - gridW / 2, y0 = 106, i, j;
        for (j = 0; j < ROWS; j++) {
          for (i = 0; i < COLS; i++) {
            var g = el("g", { opacity: 0 }, s2);
            el("rect", { x: 0, y: 0, width: TW, height: TH, rx: 3, class: "fi-panel st-muted", "stroke-width": 1.5 }, g);
            el("path", { d: "M6 10h14M6 16h14M6 22h8", class: "fi-none st-muted lc-round", "stroke-width": 1.5, opacity: 0.6 }, g);
            o.tiles.push({ g: g, x: x0 + i * (TW + GX), y: y0 + j * (TH + GY) });
          }
        }
        o.count = el("text", { x: cx, y: 392, class: "t-xl ta-m num", text: "0" }, s2);
        o.unit = el("text", { x: cx, y: 424, class: "t-sm ta-m fi-muted", text: "articles" }, s2);
        return o;
      }
      var corpHi = corpus(210, "Hindi Wikipedia", 0);
      var corpBn = corpus(590, "Bengali Wikipedia", 0.18);
      var kinds = el("text", { x: 400, y: 484, class: "t-sm ta-m", text: "humans · deities · animals · fictional characters" }, s2);
      var tileKey = el("text", { x: 400, y: 518, class: "t-xs ta-m fi-muted", text: "one tile = 200 articles" }, s2);

      /* ════ Beat 3 · the method ═══════════════════════════ */
      var s3 = grp();
      /* the article card and its outputs sit 30 units right of their drawn
         coordinates, so the group is centred over the full-width check row */
      var top3 = el("g", { transform: "translate(30 0)" }, s3);
      var card = el("g", {}, top3);
      el("rect", { x: 56, y: 70, width: 320, height: 330, rx: 10, class: "fi-panel st-muted", "stroke-width": 2 }, card);
      el("line", { x1: 82, y1: 106, x2: 200, y2: 106, class: "st-muted lc-round", "stroke-width": 10 }, card);
      el("line", { x1: 80, y1: 130, x2: 352, y2: 130, class: "st-line", "stroke-width": 1.5 }, card);
      el("text", { x: 80, y: 160, class: "t-xs fi-muted", text: "first paragraph" }, card);
      var ROWY = [204, 254, 304, 354];
      function ghost(x1, x2, y) {
        el("line", { x1: x1, y1: y, x2: x2, y2: y, class: "st-muted lc-round", "stroke-width": 10, opacity: 0.3 }, card);
      }
      ghost(248, 350, ROWY[0]);          /* starts clear of the gloss "pronoun" at the phone text size */
      ghost(84, 350, ROWY[1]);
      ghost(84, 196, ROWY[2]); ghost(336, 350, ROWY[2]);
      ghost(84, 236, ROWY[3]);
      function token(x, w, y, word, gloss) {
        var o = {};
        o.box = el("rect", { x: x, y: y - 24, width: w, height: 46, rx: 8, class: "fi-c4 st-c4", "stroke-width": 2, "fill-opacity": 0.14, opacity: 0 }, card);
        el("text", { x: x + w / 2, y: y + 10, class: "t-md ta-m", lang: "hi", text: word }, card);
        o.ink = el("text", { x: x + w / 2, y: y + 10, class: "t-md ta-m fi-c4", lang: "hi", text: word, opacity: 0 }, card);
        o.gloss = el("text", { x: x + w + 10, y: y + 7, class: "t-xs fi-muted", text: gloss }, card);
        return o;
      }
      var tokPron = token(76, 46, ROWY[0], "वे", "pronoun");      /* वे */
      var tokVerb = token(208, 50, ROWY[2], "हैं", "verb");  /* हैं */

      var scan = el("g", { opacity: 0 }, top3);
      el("rect", { x: 57, y: -26, width: 318, height: 26, class: "fi-model", opacity: 0.12 }, scan);
      el("line", { x1: 46, y1: 0, x2: 386, y2: 0, class: "st-model lc-round", "stroke-width": 3 }, scan);
      var judge = el("g", { transform: "translate(304 70)" }, top3);
      el("rect", { x: -56, y: -19, width: 112, height: 38, rx: 19, class: "fi-model" }, judge);
      el("text", { x: 0, y: 8, class: "t-sm t-b ta-m fi-bg", text: "GPT-4o" }, judge);

      var out1 = el("g", { opacity: 0 }, top3);
      el("line", { x1: 392, y1: 128, x2: 424, y2: 128, class: "st-model lc-round", "stroke-width": 2.5 }, out1);
      arrowHead(out1, 426, 128, 1, "st-model");
      el("text", { x: 444, y: 98, class: "t-xs fi-muted", text: "form" }, out1);
      var formPill = pill(top3, 160, 40, "honorific", "fi-c4 st-c4", "t-b fi-bg");

      var out2 = el("g", { opacity: 0 }, top3);
      el("line", { x1: 392, y1: 286, x2: 424, y2: 286, class: "st-model lc-round", "stroke-width": 2.5 }, out2);
      arrowHead(out2, 426, 286, 1, "st-model");
      el("text", { x: 444, y: 210, class: "t-xs fi-muted", text: "attributes" }, out2);
      var tags = [
        { g: pill(top3, 86, 36, "fame", "fi-none st-ink", "", 2), x: 487, y: 240 },
        { g: pill(top3, 140, 36, "age group", "fi-none st-ink", "", 2), x: 612, y: 240 },
        { g: pill(top3, 214, 36, "origin of culture", "fi-none st-ink", "", 2), x: 551, y: 286 },
        { g: pill(top3, 108, 36, "gender", "fi-none st-ink", "", 2), x: 498, y: 332 }
      ];
      var moreTags = el("text", { x: 566, y: 340, class: "t-sm fi-muted", text: "+ 4 more", opacity: 0 }, top3);

      /* the human check: who checked, on how much, and how often GPT-4o matched them */
      var check = el("g", { opacity: 0 }, s3);
      el("line", { x1: 56, y1: 432, x2: 744, y2: 432, class: "st-line", "stroke-width": 1.5 }, check);
      var person = el("g", { transform: "translate(78 478)" }, check);
      el("circle", { cx: 0, cy: -11, r: 8, class: "fi-human" }, person);
      el("path", { d: "M-14 14a14 14 0 0 1 28 0z", class: "fi-human" }, person);
      el("text", { x: 108, y: 474, class: "t-sm", text: "Native speakers check 100 articles in each language." }, check);
      var match = el("text", { x: 108, y: 516, class: "t-sm", style: "white-space:pre" }, check);
      el("tspan", { text: "GPT-4o matches them on  " }, match);
      el("tspan", { class: "t-md num", text: "85%" }, match);
      el("tspan", { class: "fi-muted", text: " Bengali   ·   " }, match);
      el("tspan", { class: "t-md num", text: "93%" }, match);
      el("tspan", { class: "fi-muted", text: " Hindi" }, match);

      /* ════ Beat 4 · how often ════════════════════════════ */
      var s4 = grp();
      var BX = 100, BW = 600;
      el("text", { x: BX, y: 132, class: "t-sm fi-muted", text: "Articles written with honorific forms" }, s4);
      function rate(y, name, pct) {
        var o = { pct: pct };
        o.g = el("g", { opacity: 0 }, s4);
        el("text", { x: BX, y: y - 16, class: "t-sm t-b", text: name }, o.g);
        o.num = el("text", { x: BX + BW, y: y - 14, class: "t-lg ta-e num fi-c4", text: pct.toFixed(1) + "%", opacity: 0 }, o.g);
        el("rect", { x: BX, y: y, width: BW, height: 44, rx: 8, class: "fi-panel st-line", "stroke-width": 1.5 }, o.g);
        o.bar = el("rect", { x: BX, y: y, width: 0, height: 44, rx: 8, class: "fi-c4" }, o.g);
        return o;
      }
      var rateBn = rate(226, "Bengali Wikipedia", 86.6);
      var rateHi = rate(356, "Hindi Wikipedia", 77.9);
      var rateAxis = el("g", { opacity: 0 }, s4);
      [0, 50, 100].forEach(function (v) {
        var x = BX + BW * v / 100;
        el("line", { x1: x, y1: 412, x2: x, y2: 422, class: "st-muted lc-round", "stroke-width": 2 }, rateAxis);
        el("text", { x: x, y: 450, class: "t-xs num fi-muted " + (v === 0 ? "" : v === 100 ? "ta-e" : "ta-m"), text: v + "%" }, rateAxis);
      });

      /* ════ Beats 5 and 6 · what shifts the choice ════════ */
      var s56 = grp();
      var X0 = 440;
      /* one scale for both beats: the axis stays on screen from beat 5 to beat 6,
         so a bar of a given length must mean the same coefficient in both */
      var SC = 230;
      el("text", { x: 36, y: 56, class: "t-xs fi-muted", text: "logistic regression coefficients" }, s56);
      var key = el("g", {}, s56);
      el("rect", { x: 548, y: 40, width: 18, height: 18, rx: 3, class: "fi-muted st-muted", "stroke-width": 2.5 }, key);
      el("text", { x: 574, y: 56, class: "t-xs fi-muted", text: "Bengali" }, key);
      el("rect", { x: 668, y: 40, width: 18, height: 18, rx: 3, class: "fi-muted st-muted", "stroke-width": 2.5, "fill-opacity": 0.25 }, key);
      el("text", { x: 694, y: 56, class: "t-xs fi-muted", text: "Hindi" }, key);

      var dirL = el("g", { opacity: 0 }, s56);
      el("text", { x: X0 - 18, y: 100, class: "t-sm t-b ta-e fi-c5", text: "more plain" }, dirL);
      el("line", { x1: X0 - 18, y1: 114, x2: X0 - 150, y2: 114, class: "st-c5 lc-round", "stroke-width": 2.5 }, dirL);
      arrowHead(dirL, X0 - 152, 114, -1, "st-c5");
      var dirR = el("g", { opacity: 0 }, s56);
      el("text", { x: X0 + 18, y: 100, class: "t-sm t-b fi-c4", text: "more honorific" }, dirR);
      el("line", { x1: X0 + 18, y1: 114, x2: X0 + 150, y2: 114, class: "st-c4 lc-round", "stroke-width": 2.5 }, dirR);
      arrowHead(dirR, X0 + 152, 114, 1, "st-c4");
      var zero = el("line", { x1: X0, y1: 128, x2: X0, y2: 128, class: "st-ink lc-round", "stroke-width": 2 }, s56);

      /* one coefficient bar: solid = Bengali, outlined = Hindi */
      function coefBar(parent, y, h, v, isHindi, langLabel) {
        var cls = v < 0 ? "c5" : "c4";
        var o = { v: v, len: Math.abs(v) * SC, neg: v < 0 };
        o.rect = el("rect", { x: X0, y: y, width: 0, height: h, rx: 4, class: "fi-" + cls + " st-" + cls, "stroke-width": 2.5, "fill-opacity": isHindi ? 0.25 : 1 }, parent);
        var end = X0 + (o.neg ? -1 : 1) * (o.len + 10);
        /* the thin paired bars of beat 5 sit 24 units apart: their two figures lean 2 units
           away from each other, so they stay apart at the phone text size */
        var lean = langLabel ? 0 : (isHindi ? 2 : -2);
        o.val = el("text", { x: end, y: y + h / 2 + 8.5 + lean, class: "t-sm num " + (o.neg ? "ta-e" : ""), text: signed(v), opacity: 0 }, parent);
        if (langLabel) {
          o.lang = el("text", { x: X0 + (o.neg ? 12 : -12), y: y + h / 2 + 7, class: "t-xs fi-muted " + (o.neg ? "" : "ta-e"), text: langLabel, opacity: 0 }, parent);
        }
        return o;
      }
      function poseBar(o, t, a, b) {
        var w = o.len * E.out(seg(t, a, b));
        set(o.rect, { x: o.neg ? X0 - w : X0, width: w, opacity: w > 0.5 ? 1 : 0 });
        set(o.val, { opacity: E.out(seg(t, b - 0.25, b + 0.25)) });
        if (o.lang) set(o.lang, { opacity: E.out(seg(t, a, a + 0.4)) });
      }

      var g5 = grp(s56);
      var traits = [
        ["famous", 0.90, 0.79],
        ["old", 0.92, 0.30],
        ["exotic", -0.17, -0.39],
        ["juvenile", -0.61, -0.84],
        ["infamous", -0.65, -0.81]
      ].map(function (d, i) {
        var c = 168 + i * 72;
        return {
          label: el("text", { x: 40, y: c + 8, class: "t-sm", text: d[0], opacity: 0 }, g5),
          bn: coefBar(g5, c - 22, 20, d[1], false),
          hi: coefBar(g5, c + 2, 20, d[2], true)
        };
      });
      var T5 = [0.6, 1.25, 2.1, 2.75, 3.4];   /* row entrance times within the beat */

      var g6 = grp(s56);
      var genders = [
        ["male", 0.42, 0.45, 205],
        ["female", 0.23, -0.34, 335]
      ].map(function (d) {
        var c = d[3];
        return {
          label: el("text", { x: 40, y: c + 10, class: "t-md", text: d[0], opacity: 0 }, g6),
          bn: coefBar(g6, c - 32, 28, d[1], false, "Bengali"),
          hi: coefBar(g6, c + 4, 28, d[2], true, "Hindi")
        };
      });
      set(genders[1].hi.val, { class: "t-md num ta-e", y: 335 + 4 + 14 + 10 });   /* the surprise carries the weight */
      /* the qualifier: a negative coefficient is a lean, not a majority */
      var note6 = el("g", { opacity: 0 }, g6);
      el("line", { x1: 110, y1: 420, x2: 690, y2: 420, class: "st-line", "stroke-width": 1.5 }, note6);
      el("text", { x: 400, y: 460, class: "t-sm ta-m", text: "Most Hindi articles on women are still honorific." }, note6);
      var ratio = el("text", { x: 400, y: 500, class: "t-sm ta-m num", style: "white-space:pre" }, note6);
      el("tspan", { class: "t-xs fi-muted", text: "honorific articles per plain one:   " }, ratio);
      el("tspan", { text: "women " }, ratio);
      el("tspan", { class: "t-b", text: "2.12" }, ratio);
      el("tspan", { class: "fi-muted", text: "   ·   " }, ratio);
      el("tspan", { text: "men " }, ratio);
      el("tspan", { class: "t-b", text: "4.52" }, ratio);

      /* ════ Beat 7 · the models ═══════════════════════════ */
      var s7 = grp();
      var CW = 180, CH = 38, CG = 14;   /* wide enough for "Llama-3.1-8B" at the phone text size */
      var cx0 = 400 - (3 * CW + 2 * CG) / 2 + CW / 2;
      var models = ["GPT-4o", "Llama-3.1-8B", "Gemma-7B", "Mistral-7B", "Qwen-2.5-7B", "Krutrim-2"].map(function (name, i) {
        return {
          g: pill(s7, CW, CH, name, "fi-model st-model", "fi-model", 2.5),
          x: cx0 + (i % 3) * (CW + CG),
          y: i < 3 ? 62 : 110
        };
      });
      models.forEach(function (m) { m.box = m.g.firstChild; set(m.box, { "fill-opacity": 0 }); });
      var ask = el("text", { x: 400, y: 184, class: "t-sm ta-m", text: "Each writes in Hindi about a named entity. How often honorific?", opacity: 0 }, s7);
      var AX = 100, AW = 600, AY = 304;
      function px(pct) { return AX + AW * pct / 100; }
      var axis = el("g", { opacity: 0 }, s7);
      var axisLine = el("line", { x1: AX, y1: AY, x2: AX, y2: AY, class: "st-muted lc-round", "stroke-width": 2 }, axis);
      [0, 50, 100].forEach(function (v) {
        el("line", { x1: px(v), y1: AY, x2: px(v), y2: AY + 9, class: "st-muted lc-round", "stroke-width": 2 }, axis);
        el("text", { x: px(v), y: AY + 36, class: "t-xs ta-m num fi-muted", text: v + "%" }, axis);
      });
      var LO = 17.9, HI = 92.9, WIKI = 77.9;
      var span = el("line", { x1: px(LO), y1: AY, x2: px(LO), y2: AY, class: "st-model lc-round", "stroke-width": 10, opacity: 0 }, s7);
      /* centred on the whole span, so it cannot be read as "between Mistral and Wikipedia" */
      var between = el("text", { x: px((LO + HI) / 2), y: AY - 28, class: "t-xs ta-m fi-model", text: "the other four lie in between", opacity: 0 }, s7);
      var wiki = el("g", { opacity: 0 }, s7);
      /* the stem stops below the "in between" label, so the two never crowd each other */
      el("line", { x1: 0, y1: -22, x2: 0, y2: 62, class: "st-bg lc-round", "stroke-width": 8 }, wiki);
      el("line", { x1: 0, y1: -22, x2: 0, y2: 62, class: "st-human lc-round", "stroke-width": 4 }, wiki);
      el("path", { d: "M0 -12L12 0L0 12L-12 0Z", class: "fi-human st-bg", "stroke-width": 2.5 }, wiki);
      el("text", { x: 0, y: 92, class: "t-sm t-b ta-m", text: "Wikipedia" }, wiki);
      el("text", { x: 0, y: 120, class: "t-sm ta-m num", text: "77.9%" }, wiki);
      function endDot(pct, from, name) {
        var o = { x: px(pct), from: from };
        o.dot = el("circle", { r: 11, class: "fi-model st-bg", "stroke-width": 3, opacity: 0 }, s7);
        o.lab = el("g", { opacity: 0 }, s7);
        el("text", { x: o.x, y: AY - 58, class: "t-sm t-b ta-m", text: name }, o.lab);
        el("text", { x: o.x, y: AY - 30, class: "t-sm ta-m num", text: pct.toFixed(1) + "%" }, o.lab);
        return o;
      }
      var dotLo = endDot(LO, models[3], "Mistral");
      var dotHi = endDot(HI, models[4], "Qwen-2.5");
      var closing = el("text", { x: 400, y: 498, class: "t-md t-display ta-m", text: "Each model follows its own norm.", opacity: 0 }, s7);

      /* ════ render ════════════════════════════════════════ */
      function sceneOpacity(t, i, j) {
        /* visible from beat i to the start of beat j, with a short cross-fade */
        var a = i === 0 ? 1 : E.out(seg(t, B[i], B[i] + FADE));
        var b = j >= B.length - 1 ? 1 : 1 - E.in(seg(t, B[j] - FADE, B[j]));
        return Math.min(a, b);
      }

      return function render(t) {
        var u, o, i;

        /* ── beat 1 ── */
        o = sceneOpacity(t, 0, 1);
        set(s1, { opacity: o });
        if (o > 0) {
          u = t - B[0];
          set(eng, { opacity: 1 });
          fade(engLabel, u, 0.15, 0.6);
          draw(forkL, u, 0.5, 1.2);
          draw(forkR, u, 0.62, 1.32);
          pop(pillHon, u, 1.1, 1.55, LX, 220);
          pop(pillPln, u, 1.25, 1.7, RX, 220);
          fade(hiLabel, u, 1.8, 2.3);
          rise(hiHon.g, u, 1.8, 2.4);
          fade(hiHon.r, u, 2.1, 2.6);
          rise(hiPln.g, u, 2.3, 2.9);
          fade(hiPln.r, u, 2.6, 3.1);
          /* 3.1 to 3.5 is a rest: the poster frame (3.3) is taken here, with the lower third still empty */
          draw(rowRule, u, 3.5, 4.0);
          fade(bnLabel, u, 3.6, 4.1);
          rise(bnHon.g, u, 3.8, 4.4);
          fade(bnHon.r, u, 4.1, 4.6);
          rise(bnPln.g, u, 4.2, 4.8);
          fade(bnPln.r, u, 4.5, 5.0);
        }

        /* ── beat 2 ── */
        o = sceneOpacity(t, 1, 2);
        set(s2, { opacity: o });
        if (o > 0) {
          u = t - B[1];
          [corpHi, corpBn].forEach(function (c) {
            var landed = 0;
            fade(c.head, u, 0.05 + c.delay, 0.45 + c.delay);
            c.tiles.forEach(function (tile, k) {
              var a = 0.3 + c.delay + k * 0.03;
              var p = E.out(seg(u, a, a + 0.4));
              if (p > 0.6) landed += 1;
              set(tile.g, { opacity: p, transform: "translate(" + tile.x + " " + (tile.y - (1 - p) * 16) + ")" });
            });
            set(c.count, { text: thousands(landed * 200), opacity: E.out(seg(u, 0.2 + c.delay, 0.6 + c.delay)) });
            fade(c.unit, u, 0.2 + c.delay, 0.6 + c.delay);
          });
          /* both grids are full by 2.35; the two lines below then have 2 s to be read */
          fade(kinds, u, 2.0, 2.5);
          fade(tileKey, u, 2.3, 2.8);
        }

        /* ── beat 3 ── */
        o = sceneOpacity(t, 2, 3);
        set(s3, { opacity: o });
        if (o > 0) {
          u = t - B[2];
          /* the scan line crosses the paragraph in 1.8 s; each token lights as the line reaches it */
          var S0 = 0.45, SD = 1.8;
          var sy = tw(u, S0, S0 + SD, 140, 380, E.linear);
          set(scan, { opacity: f.win(u, 0.25, S0 + SD + 0.3, 0.25), transform: "translate(0 " + sy + ")" });
          var tPron = S0 + (ROWY[0] - 140) / 240 * SD;
          var tVerb = S0 + (ROWY[2] - 140) / 240 * SD;
          [[tokPron, tPron], [tokVerb, tVerb]].forEach(function (pair) {
            var p = E.out(seg(u, pair[1], pair[1] + 0.35));
            set(pair[0].box, { opacity: p });
            set(pair[0].ink, { opacity: p });
            set(pair[0].gloss, { opacity: 0.35 + 0.65 * p });
          });
          fade(out1, u, 2.3, 2.7);
          pop(formPill, u, 2.45, 2.9, 524, 128);
          fade(out2, u, 2.9, 3.3);
          tags.forEach(function (tg, k) { pop(tg.g, u, 3.1 + k * 0.18, 3.5 + k * 0.18, tg.x, tg.y); });
          fade(moreTags, u, 3.9, 4.3);
          /* the human check arrives last and stays up for 2.7 s before the cross-fade */
          rise(check, u, 4.4, 5.0);
        }

        /* ── beat 4 ── */
        o = sceneOpacity(t, 3, 4);
        set(s4, { opacity: o });
        if (o > 0) {
          u = t - B[3];
          [[rateBn, 0.2], [rateHi, 0.6]].forEach(function (pair) {
            var r = pair[0], a = pair[1];
            var p = E.inOut(seg(u, a + 0.25, a + 1.55));
            fade(r.g, u, a, a + 0.45);
            set(r.bar, { width: Math.max(0, BW * r.pct / 100 * p) });
            /* the figure appears only once the bar has arrived, so no paused frame shows a wrong number */
            set(r.num, { opacity: E.out(seg(u, a + 1.35, a + 1.8)) });
          });
          fade(rateAxis, u, 0.5, 1.0);
        }

        /* ── beats 5 and 6 share one axis ── */
        o = sceneOpacity(t, 4, 6);
        set(s56, { opacity: o });
        if (o > 0) {
          u = t - B[4];
          var v = t - B[5];
          var zEnd = tw(u, 0.15, 0.9, 128, 492, E.out) - tw(v, -0.3, 0.4, 0, 96);
          set(zero, { y2: zEnd, opacity: u > 0.15 ? 1 : 0 });
          fade(dirR, u, 0.3, 0.8);
          fade(dirL, u, 0.45, 0.95);

          set(g5, { opacity: sceneOpacity(t, 4, 5) });
          traits.forEach(function (row, k) {
            var a = T5[k];
            fade(row.label, u, a, a + 0.4);
            poseBar(row.bn, u, a + 0.1, a + 0.7);
            poseBar(row.hi, u, a + 0.3, a + 0.9);
          });

          set(g6, { opacity: sceneOpacity(t, 5, 6) });
          fade(genders[0].label, v, 0.4, 0.8);
          poseBar(genders[0].bn, v, 0.5, 1.1);
          poseBar(genders[0].hi, v, 0.8, 1.4);
          fade(genders[1].label, v, 1.6, 2.0);
          poseBar(genders[1].bn, v, 1.75, 2.35);
          /* a short pause, then the one bar that crosses the axis */
          poseBar(genders[1].hi, v, 2.7, 3.5);
          /* the qualifier stays up for 2.7 s before the cross-fade */
          rise(note6, v, 3.75, 4.35);
        }

        /* ── beat 7 ── */
        o = sceneOpacity(t, 6, 7);
        set(s7, { opacity: o });
        if (o > 0) {
          u = t - B[6];
          models.forEach(function (m, k) { pop(m.g, u, 0.15 + k * 0.1, 0.55 + k * 0.1, m.x, m.y); });
          fade(ask, u, 0.9, 1.4);
          fade(axis, u, 1.6, 2.0);
          set(axisLine, { x2: tw(u, 1.6, 2.3, AX, AX + AW) });
          rise(wiki, u, 2.3, 2.9, px(WIKI), AY);
          [[dotLo, 3.1], [dotHi, 3.6]].forEach(function (pair) {
            var d = pair[0], a = pair[1];
            /* the model's chip tints, then its point settles onto the scale */
            var p = E.out(seg(u, a + 0.25, a + 0.9));
            set(d.from.box, { "fill-opacity": 0.16 * E.out(seg(u, a, a + 0.4)) });
            set(d.dot, { cx: d.x, cy: AY - (1 - p) * 26, opacity: f.clamp(p * 2, 0, 1) });
            fade(d.lab, u, a + 0.6, a + 1.1);
          });
          var sp = E.inOut(seg(u, 4.6, 5.3));
          set(span, { x2: f.lerp(px(LO), px(HI), sp), opacity: sp > 0.001 ? 0.4 : 0 });
          fade(between, u, 5.0, 5.5);
          rise(closing, u, 5.7, 6.3);
        }
      };
    }
  });
})();
