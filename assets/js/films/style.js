/* ============================================================
   Research film · "style"
   ------------------------------------------------------------
   Work:    "Text Style Transfer using Neural Models"
            PhD thesis, Charles University, 2019-2025
            (includes the Best Paper Award, regular papers,
            BLP Workshop @ EMNLP 2023, on Bangla style transfer).

   Sources: scratchpad/research/thesis_and_other.md, section A
            and its "Accuracy flags". Every number, name and
            example below comes from that digest:
            · the "amanda" pair, English and Bengali: row 177 of
              en_yelp_reference-1.csv / bn_yelp_reference-1.csv in
              github.com/panlingua/multilingual-tst-datasets
              (checked character for character against the repo)
            · 102k + 102k unpaired Amazon sentences (TSD 2022)
            · hide polarity words, shared encoder, one decoder per
              sentiment, swapped at test time (TSD 2022). The
              sentence "The food is tasteless." / "delicious" is
              the BLP 2023 Fig. 1 example, used here as a labelled
              schematic of the mechanism, not as a model output.
            · ten languages, 1,000 pairs each; the corrected English
              set is the source, native speakers re-created it in
              the other nine (BLP 2023, INLG 2024)
            · Pearson correlation with human ratings, sentiment
              transfer, English / Hindi / Bengali (NAACL-SRW 2025,
              Table 4): standard metrics 0.32 / 0.11 / 0.25,
              GPT-4 0.73 / 0.78 / 0.78, Llama-3.1 8B 0.08 / 0.02 / 0.01

   Colour roles: teal = the model and the words it writes,
   marigold = people, red = the editor's pencil (struck words,
   failure, the award stamp). Everything else is ink.

   Beats (46 s)
     1   0.0  The edit, in English: content words stay where they
              are, the sentiment words are struck in red and new
              ones arrive in teal.
     2   5.8  The same pair in Bengali (lang="bn").
     3  11.4  Why it is hard: two big piles of sentences, no
              matched pairs between them.
     4  17.0  The trick, training: the sentiment word is hidden,
              the decoder of the same sentiment restores it.
     5  23.6  The trick, test time: the switch flips to the other
              decoder, which writes the opposite word.
     6  29.2  The data: the English set fans out into nine more
              languages; Best Paper stamp above Bangla.
     7  35.2  Evaluation: standard metrics against GPT-4, as
              agreement with human ratings.
     8  41.0  A second model judge barely agrees at all:
              who checks the judge?

   To retime a beat, change its start in AT (and its hold in HOLD,
   the second at which the beat's picture has settled). Everything
   in setup is timed relative to those starts (A1 … A8). render(t)
   is a pure function of t: nothing is measured or remembered
   between calls. The word widths of the two example sentences are
   written into the token lists (see the note above makeLine).
   ============================================================ */
(function () {
  "use strict";

  var AT = [0, 5.8, 11.4, 17, 23.6, 29.2, 35.2, 41];
  var HOLD = [5.1, 10.6, 16.1, 22.7, 28.3, 34.3, 40.1, 45];
  var DURATION = 46;
  var CAPTIONS = [
    "Change one thing about a sentence, here its sentiment. Leave everything else alone.",
    "The same rewrite in Bengali: only the words that carry the sentiment change.",
    "The catch: plenty of text in each style, but almost no matched pairs to learn from.",
    "Each sentiment gets its own decoder, the part that writes, trained to restore hidden sentiment words.",
    "At test time, swap the decoders. The other one writes the opposite sentiment. No pairs needed.",
    "Ten languages, 1,000 hand-built sentence pairs each. The Bangla paper won a Best Paper award.",
    "Sentiment transfer, three languages: standard metrics barely agree with people. GPT-4 agrees far more.",
    "Another model judge barely agrees at all. Who checks the judge? That question became the postdoc."
  ];
  var BEATS = CAPTIONS.map(function (c, i) { return { at: AT[i], hold: HOLD[i], caption: c }; });

  SouroFilm.register("style", {
    title: "Text Style Transfer using Neural Models",
    hook: "One sentence, rewritten: the style changes, everything else stays. In Bengali too.",
    duration: DURATION,
    poster: HOLD[1],
    beats: BEATS,

    setup: function (svg, f) {
      var E = f.ease, seg = f.seg, lerp = f.lerp;
      var A1 = AT[0], A2 = AT[1], A3 = AT[2], A4 = AT[3], A5 = AT[4], A6 = AT[5], A7 = AT[6], A8 = AT[7];

      /* eased progress of t through [a, b] */
      function P(t, a, b, fn) { return (fn || E.inOut)(seg(t, a, b)); }
      function op(node, v) { node.setAttribute("opacity", v <= 0.002 ? 0 : v >= 0.998 ? 1 : v.toFixed(3)); }
      /* the same for one part of a line of text (a tspan has no opacity of its own) */
      function ink(node, v) { node.setAttribute("fill-opacity", v <= 0.002 ? 0 : v >= 0.998 ? 1 : v.toFixed(3)); }
      function tr(node, x, y, s) {
        node.setAttribute("transform", "translate(" + x.toFixed(2) + " " + y.toFixed(2) + ")" + (s == null ? "" : " scale(" + s.toFixed(3) + ")"));
      }
      function person(parent, x, y, s) {
        var g = f.el("g", { transform: "translate(" + x + " " + y + ") scale(" + (s || 1) + ")" }, parent);
        f.el("circle", { cx: 0, cy: -7, r: 5.5, class: "fi-human" }, g);
        f.el("path", { d: "M-9.5 10 a9.5 9.5 0 0 1 19 0 z", class: "fi-human" }, g);
        return g;
      }
      function chevron(parent, x, y) { /* small arrowhead pointing down, tip at (x, y) */
        return f.el("path", { d: "M" + (x - 6) + " " + (y - 8) + " L" + x + " " + y + " L" + (x + 6) + " " + (y - 8), class: "fi-none st-muted lc-round", "stroke-width": 2.5 }, parent);
      }

      f.el("rect", { x: 0, y: 0, width: f.W, height: f.H, class: "fi-bg" }, svg);

      /* ══ Scene 1 · the edit (beats 1 and 2) ═════════════════ */
      var S1 = f.el("g", {}, svg);
      var SENT = "t-lg t-display";
      var SENT_STYLE = "font-weight:500";

      /* A sentence is a row of tokens:
           { keep, w }              stays where it is
           { a, wa, b, wb, t }      a is struck and replaced by b at second t
           { b, wb, t }             b is inserted at second t
         w / wa / wb are the word widths in canvas units at 40 units type
         (Newsreader 500, Tiro Bangla for Bengali), measured once with
         getComputedTextLength() after the web fonts had loaded. Each word is
         drawn with textLength set to that width, so the layout is identical
         whichever font is on screen (for example before the web font swaps in)
         and render(t) needs no measuring. If you change a word, measure it
         again, or leave the width out and an estimate is used. */
      var SP = 8.8;   /* width of a space, same units */
      function word(parent, str, w, cls, lang) {
        return f.el("text", { class: SENT + (cls ? " " + cls : ""), style: SENT_STYLE, lang: lang, textLength: w.toFixed(1), lengthAdjust: "spacingAndGlyphs", text: str }, parent);
      }
      function est(str) { return str.length * 17; }
      function makeLine(o) {
        var g = f.el("g", {}, S1);
        var L = { g: g, o: o, parts: [] };
        /* one line of text in three parts, so the parts keep their spacing at any type size */
        L.tags = f.el("text", { class: "t-xs t-mono", y: -92 }, g);
        L.label = f.el("tspan", { class: "fi-muted", text: o.label }, L.tags);
        L.from = f.el("tspan", { dx: 24, text: "positive" }, L.tags);
        L.to = f.el("tspan", { class: "fi-model", dx: 18, text: "→ negative" }, L.tags);
        o.tokens.forEach(function (tk) {
          var p = { tk: tk, w: 0, wNew: 0 };
          if (tk.keep) {
            p.w = tk.w || est(tk.keep);
            p.word = word(g, tk.keep, p.w, "", o.lang);
            if (!tk.nopin) p.pin = f.el("line", { class: "st-muted lc-round", "stroke-width": 2.5, y1: 20, y2: 20 }, g);
          } else {
            if (tk.a) {
              p.w = tk.wa || est(tk.a);
              p.ghost = f.el("g", {}, g);
              p.oldInk = word(p.ghost, tk.a, p.w, "", o.lang);
              p.oldRed = word(p.ghost, tk.a, p.w, "fi-drift", o.lang);
              f.set(p.oldInk, { x: (-p.w / 2).toFixed(1) });
              f.set(p.oldRed, { x: (-p.w / 2).toFixed(1) });
              p.strike = f.el("line", { class: "st-drift lc-round", "stroke-width": 3, y1: -11, y2: -11 }, p.ghost);
            }
            p.wNew = tk.wb || est(tk.b);
            p.neu = word(g, tk.b, p.wNew, "fi-model", o.lang);
            p.caret = f.el("path", { class: "fi-none st-model lc-round", "stroke-width": 2.5, d: "M-7 0 L0 -8 L7 0" }, g);
          }
          L.parts.push(p);
        });
        return L;
      }
      function poseLine(L, t, y) {
        var o = L.o, parts = L.parts, n = parts.length, sp = SP, i, p, tk, q;
        var adv = [], advA = [], advB = [];
        for (i = 0; i < n; i++) {
          p = parts[i]; tk = p.tk;
          if (tk.keep) { adv[i] = advA[i] = advB[i] = p.w + sp; }
          else if (tk.a) {
            q = P(t, tk.t + 0.4, tk.t + 1.0);          /* the slot re-sets while the old word lifts out */
            advB[i] = p.w + sp; advA[i] = p.wNew + sp; adv[i] = lerp(advB[i], advA[i], q);
          } else {
            q = P(t, tk.t, tk.t + 0.45);               /* room opens first, then the word arrives */
            advB[i] = 0; advA[i] = p.wNew + sp; adv[i] = advA[i] * q;
          }
        }
        var Wa = -sp, Wb = -sp;
        for (i = 0; i < n; i++) { Wa += advA[i]; Wb += advB[i]; }
        var x0 = 400 - Wa / 2, xa = x0;
        for (i = 0; i < o.anchor; i++) xa += advA[i];
        /* the anchor word never moves; words before it hang off its left, words after it off its right */
        var left = [], acc = xa;
        for (i = o.anchor; i < n; i++) { left[i] = acc; acc += adv[i]; }
        acc = xa - sp;
        for (i = o.anchor - 1; i >= 0; i--) { left[i] = acc; acc -= adv[i]; }   /* here left[i] is the RIGHT edge */

        var s = Math.min(1, 708 / Math.max(Wa, Wb, 1));
        L.g.setAttribute("transform", "translate(400 " + y.toFixed(2) + ") scale(" + s.toFixed(4) + ") translate(-400 0)");

        /* the label sits over the first word on the line, and follows it as the line is re-set */
        var xl = xa;
        for (i = 0; i < o.anchor; i++) xl -= adv[i];
        /* it leads the words in by a moment, so the stage is never empty (the film opens on it) */
        var lineIn = P(t, o.tIn - 0.35, o.tIn + 0.15, E.out);
        f.set(L.tags, { x: xl.toFixed(1) }); ink(L.label, lineIn);
        ink(L.from, P(t, o.tIn - 0.15, o.tIn + 0.35, E.out));
        ink(L.to, P(t, o.tTag, o.tTag + 0.4, E.out));

        for (i = 0; i < n; i++) {
          p = parts[i]; tk = p.tk;
          var before = i < o.anchor;
          var a0 = o.tIn + i * 0.07;
          var app = P(t, a0, a0 + 0.5, E.out);
          if (tk.keep) {
            f.set(p.word, { x: left[i].toFixed(2), y: ((1 - app) * 10).toFixed(2) }); op(p.word, app);
            if (p.pin) {
              var pp = P(t, o.tPin + i * 0.07, o.tPin + i * 0.07 + 0.45, E.out);
              f.set(p.pin, { x1: (left[i] + 1).toFixed(2), x2: (left[i] + 1 + (p.w - 2) * pp).toFixed(2) });
              op(p.pin, pp > 0 ? 0.55 : 0);
            }
            continue;
          }
          var newLeft = before ? left[i] - p.wNew : left[i];
          var tArr = tk.a ? tk.t + 0.8 : tk.t + 0.25;
          var arr = P(t, tArr, tArr + 0.55, E.out);
          if (tk.a) {
            var oldLeft = before ? left[i] - p.w : left[i];
            var r = P(t, tk.t, tk.t + 0.4);
            var lift = P(t, tk.t + 0.4, tk.t + 0.95);
            tr(p.ghost, lerp(oldLeft + p.w / 2, newLeft + p.wNew / 2, lift), (1 - app) * 10 - 54 * lift, 1 - 0.32 * lift);
            op(p.ghost, app);
            op(p.oldInk, 1 - P(t, tk.t + 0.1, tk.t + 0.4));
            op(p.oldRed, P(t, tk.t + 0.1, tk.t + 0.4));
            f.set(p.strike, { x1: (-p.w / 2 - 3).toFixed(2), x2: (-p.w / 2 - 3 + (p.w + 6) * r).toFixed(2) });
            op(p.strike, r > 0 ? 1 : 0);
          }
          f.set(p.neu, { x: newLeft.toFixed(2), y: ((1 - arr) * 14).toFixed(2) }); op(p.neu, arr);
          tr(p.caret, newLeft + p.wNew / 2, 24 + (1 - arr) * 6); op(p.caret, arr);
        }
      }

      var lineEn = makeLine({
        label: "ENGLISH", lang: null, anchor: 1, tIn: A1, tPin: A1 + 0.9, tTag: A1 + 4.4,
        tokens: [
          { a: "thank you", wa: 173.5, b: "no thanks", wb: 170.3, t: A1 + 1.7 },
          { keep: "amanda,", w: 146.9 }, { keep: "i", w: 11.3 },
          { a: "will", wa: 63.8, b: "won't", wb: 94.2, t: A1 + 3.1 },
          { keep: "be", w: 41.1 }, { keep: "back", w: 81.5 }, { keep: "!", w: 10.6, nopin: true }
        ]
      });
      var lineBn = makeLine({
        label: "BENGALI", lang: "bn", anchor: 1, tIn: A2 + 0.6, tPin: A2 + 1.2, tTag: A2 + 4.1,
        tokens: [
          { b: "না", wb: 32.6, t: A2 + 1.8 },                                           /* না */
          { keep: "ধন্যবাদ", w: 109.2 },                       /* ধন্যবাদ */
          { keep: "আমানডা,", w: 142.5 },                            /* আমানডা, */
          { keep: "আমি", w: 74 },                                                  /* আমি */
          { a: "আবার", wa: 93.3, b: "আর", wb: 62.1, t: A2 + 2.4 },  /* আবার → আর */
          { keep: "ফিরে", w: 76.9 },                                          /* ফিরে */
          { keep: "আসব", w: 86.3 },                                                /* আসব */
          { b: "না", wb: 32.6, t: A2 + 3.4 },                                           /* না */
          { keep: "!", w: 10.6, nopin: true }
        ]
      });

      /* ══ Scene 2 · no pairs (beat 3) ════════════════════════ */
      var S2 = f.el("g", {}, svg);
      var pileX = [188, 612];
      var heads = ["positive", "negative"].map(function (s, i) {
        return f.el("text", { x: pileX[i], y: 112, class: "t-sm ta-m", text: s }, S2);
      });
      var slips = [];
      (function () {
        var r = f.rng(20231207);
        for (var side = 0; side < 2; side++) {
          for (var k = 0; k < 16; k++) {
            var col = k % 2, row = (k - col) / 2;
            var w = 72 + r() * 30;
            var g = f.el("g", {}, S2);
            f.el("rect", { x: -w / 2, y: -7, width: w, height: 14, rx: 7, class: "fi-panel st-muted", "stroke-width": 1.5 }, g);
            slips.push({
              g: g,
              x: pileX[side] + (col ? 50 : -50) + (r() - 0.5) * 22,
              y: 160 + row * 31 + (r() - 0.5) * 10,
              rot: (r() - 0.5) * 16,
              d: r() * 1.1
            });
          }
        }
      })();
      var counts = pileX.map(function (x) { return f.el("text", { x: x, y: 460, class: "t-lg ta-m num", text: "102k" }, S2); });
      var countLabs = pileX.map(function (x) { return f.el("text", { x: x, y: 492, class: "t-xs ta-m fi-muted", text: "Amazon sentences" }, S2); });
      var linkY = [214, 276, 338];
      var links = linkY.map(function (y) {
        return {
          a: f.el("line", { y1: y, y2: y, x1: 316, class: "st-muted lc-round", "stroke-width": 2.5, "stroke-dasharray": "2 9" }, S2),
          b: f.el("line", { y1: y, y2: y, x1: 484, class: "st-muted lc-round", "stroke-width": 2.5, "stroke-dasharray": "2 9" }, S2)
        };
      });
      var crossA = f.el("line", { x1: 389, y1: 265, class: "st-drift lc-round", "stroke-width": 3.5 }, S2);
      var crossB = f.el("line", { x1: 411, y1: 265, class: "st-drift lc-round", "stroke-width": 3.5 }, S2);
      var noPairs = f.lines(S2, ["no matched", "pairs"], { x: 400, y: 386, class: "t-sm ta-m fi-drift" }, 30);

      /* ══ Scene 3 · the trick (beats 4 and 5) ════════════════ */
      var S3 = f.el("g", {}, svg);
      var tagTrain = f.el("text", { x: 40, y: 66, class: "t-xs t-mono", text: "TRAINING" }, S3);
      var tagTest = f.el("text", { x: 40, y: 66, class: "t-xs t-mono", text: "TEST TIME" }, S3);
      var tagSchem = f.el("text", { x: 760, y: 66, class: "t-xs t-mono ta-e fi-muted", text: "schematic" }, S3);

      var inG = f.el("g", {}, S3);
      f.el("text", { x: 392, y: 134, class: "t-md t-display ta-e", style: SENT_STYLE, text: "The food is" }, inG);
      f.el("rect", { x: 404, y: 102, width: 150, height: 44, rx: 9, class: "fi-panel st-muted", "stroke-width": 2, "stroke-opacity": 0.4 }, inG);
      var inDash = f.el("rect", { x: 404, y: 102, width: 150, height: 44, rx: 9, class: "fi-bg st-muted", "stroke-width": 2, "stroke-dasharray": "5 6" }, inG);
      var inWord = f.el("text", { x: 479, y: 134, class: "t-md t-display ta-m", style: SENT_STYLE, text: "tasteless" }, inG);
      var inDots = f.el("g", {}, inG);
      [461, 479, 497].forEach(function (x) { f.el("circle", { cx: x, cy: 124, r: 3.5, class: "fi-muted" }, inDots); });
      f.el("text", { x: 560, y: 134, class: "t-md t-display", style: SENT_STYLE, text: "." }, inG);
      var hidLab = f.el("text", { x: 479, y: 92, class: "t-xs ta-m fi-muted", text: "hidden" }, S3);

      var wires = f.el("g", {}, S3);
      f.el("line", { x1: 400, y1: 154, x2: 400, y2: 180, class: "st-muted lc-round", "stroke-width": 2.5 }, wires);
      chevron(wires, 400, 181);
      f.el("line", { x1: 400, y1: 234, x2: 400, y2: 258, class: "st-muted lc-round", "stroke-width": 2.5 }, wires);
      f.el("path", { d: "M296 296 H228 Q220 296 220 304 V324", class: "fi-none st-muted lc-round", "stroke-width": 2.5 }, wires);
      f.el("path", { d: "M504 296 H572 Q580 296 580 304 V324", class: "fi-none st-muted lc-round", "stroke-width": 2.5 }, wires);
      chevron(wires, 220, 325); chevron(wires, 580, 325);
      var arm = f.el("line", { x1: 400, y1: 258, class: "st-ink lc-round", "stroke-width": 3.5 }, wires);
      f.el("circle", { cx: 296, cy: 296, r: 4.5, class: "fi-bg st-ink", "stroke-width": 2.5 }, wires);
      f.el("circle", { cx: 504, cy: 296, r: 4.5, class: "fi-bg st-ink", "stroke-width": 2.5 }, wires);
      f.el("circle", { cx: 400, cy: 258, r: 5.5, class: "fi-ink" }, wires);
      var outArrL = f.el("g", {}, S3), outArrR = f.el("g", {}, S3);
      f.el("line", { x1: 220, y1: 380, x2: 220, y2: 404, class: "st-muted lc-round", "stroke-width": 2.5 }, outArrL);
      chevron(outArrL, 220, 405);
      f.el("line", { x1: 580, y1: 380, x2: 580, y2: 404, class: "st-muted lc-round", "stroke-width": 2.5 }, outArrR);
      chevron(outArrR, 580, 405);

      var dot = f.el("circle", { r: 7, class: "fi-model" }, S3);   /* drawn under the boxes, so it vanishes inside them */

      var encG = f.el("g", {}, S3);
      f.el("rect", { x: 290, y: 182, width: 220, height: 52, rx: 10, class: "fi-bg st-model", "stroke-width": 2.5 }, encG);
      var encGlow = f.el("rect", { x: 290, y: 182, width: 220, height: 52, rx: 10, class: "fi-model" }, encG);
      f.el("text", { x: 400, y: 216, class: "t-sm ta-m", text: "shared encoder" }, encG);
      f.el("text", { x: 526, y: 215, class: "t-xs fi-muted", text: "reads the sentence" }, encG);

      function decoder(cx, label) {
        var g = f.el("g", {}, S3);
        f.el("rect", { x: cx - 125, y: 326, width: 250, height: 54, rx: 10, class: "fi-bg st-muted", "stroke-width": 2 }, g);
        var on = f.el("g", {}, g);
        f.el("rect", { x: cx - 125, y: 326, width: 250, height: 54, rx: 10, class: "fi-model", "fill-opacity": 0.13 }, on);
        f.el("rect", { x: cx - 125, y: 326, width: 250, height: 54, rx: 10, class: "fi-none st-model", "stroke-width": 2.5 }, on);
        var tx = f.el("text", { x: cx, y: 361, class: "t-sm ta-m", text: label }, g);
        return { g: g, on: on, tx: tx };
      }
      var decL = decoder(220, "negative decoder");
      var decR = decoder(580, "positive decoder");

      function outSentence(cx, word) {
        var tx = f.el("text", { x: cx, y: 442, class: "t-md t-display ta-m", style: SENT_STYLE }, S3);
        f.el("tspan", { text: "The food is " }, tx);
        var letters = [];
        for (var i = 0; i < word.length; i++) letters.push(f.el("tspan", { class: "fi-model", text: word.charAt(i) }, tx));
        letters.push(f.el("tspan", { text: "." }, tx));
        return { tx: tx, letters: letters };
      }
      var outL = outSentence(220, "tasteless");
      var outR = outSentence(580, "delicious");
      var subL = f.el("text", { x: 220, y: 478, class: "t-xs ta-m fi-muted", text: "hidden word restored" }, S3);
      var subR = f.el("text", { x: 580, y: 478, class: "t-xs ta-m fi-muted", text: "sentiment flipped" }, S3);

      var pathL = [[400, 154], [400, 258], [296, 296], [220, 296], [220, 404]];
      var pathR = [[400, 154], [400, 258], [504, 296], [580, 296], [580, 404]];
      function along(pts, p) {
        var lens = [], total = 0, i;
        for (i = 1; i < pts.length; i++) {
          var d = Math.sqrt(Math.pow(pts[i][0] - pts[i - 1][0], 2) + Math.pow(pts[i][1] - pts[i - 1][1], 2));
          lens.push(d); total += d;
        }
        var want = p * total;
        for (i = 0; i < lens.length; i++) {
          if (want <= lens[i] || i === lens.length - 1) {
            var q = lens[i] ? f.clamp(want / lens[i], 0, 1) : 0;
            return [lerp(pts[i][0], pts[i + 1][0], q), lerp(pts[i][1], pts[i + 1][1], q)];
          }
          want -= lens[i];
        }
        return pts[pts.length - 1];
      }

      /* ══ Scene 4 · ten languages (beat 6) ═══════════════════ */
      var S4 = f.el("g", {}, svg);
      var LANGS = ["Bangla", "Hindi", "Magahi", "Malayalam", "Marathi", "Odia", "Punjabi", "Telugu", "Urdu"];
      var colX = [166, 400, 634], rowY = [256, 328, 400];
      var chips = LANGS.map(function (name, i) {
        var g = f.el("g", {}, S4);
        f.el("rect", { x: -102, y: -27, width: 204, height: 54, rx: 10, class: "fi-panel st-muted", "stroke-width": 2, "stroke-opacity": 0.4 }, g);
        person(g, -74, 1, 1);
        f.el("text", { x: 14, y: 8, class: "t-sm ta-m", text: name }, g);
        var col = i % 3, row = (i - col) / 3;
        /* rank = order of arrival: bottom row first, so no chip flies over one that has landed */
        return { g: g, x: colX[col], y: rowY[row], rank: (2 - row) * 3 + col };
      });
      /* an ink outline picks out Bangla when the award stamp lands above it */
      var banglaRing = f.el("rect", { x: -102, y: -27, width: 204, height: 54, rx: 10, class: "fi-none st-ink", "stroke-width": 2.5 }, chips[0].g);
      var enCard = f.el("g", {}, S4);
      f.el("rect", { x: 260, y: 54, width: 280, height: 76, rx: 12, class: "fi-bg st-ink", "stroke-width": 2.5 }, enCard);
      f.el("text", { x: 400, y: 87, class: "t-sm t-b ta-m", text: "English" }, enCard);
      f.el("text", { x: 400, y: 114, class: "t-xs ta-m fi-muted", text: "corrected source set" }, enCard);
      var legend4 = f.el("g", {}, S4);
      person(legend4, 566, 172, 1.15);
      f.lines(legend4, ["re-created by", "native speakers"], { x: 588, y: 166, class: "t-xs" }, 28);
      /* the award was given by the BLP Workshop held at EMNLP 2023, not by EMNLP: the stamp says so */
      var stamp = f.el("g", {}, S4);
      /* sized for the phone text size: twelve mono characters are 187 units wide there */
      f.el("rect", { x: -106, y: -54, width: 212, height: 108, rx: 6, class: "fi-bg st-drift", "stroke-width": 2.5 }, stamp);
      f.el("text", { x: 0, y: -22, class: "t-xs t-mono t-b ta-m fi-drift", text: "BEST PAPER" }, stamp);
      f.el("text", { x: 0, y: 8, class: "t-xs t-mono ta-m fi-drift", text: "BLP WORKSHOP" }, stamp);
      f.el("text", { x: 0, y: 38, class: "t-xs t-mono ta-m fi-drift", text: "@ EMNLP 2023" }, stamp);
      var tally = f.el("g", {}, S4);
      var tallyL = f.el("text", { x: 356, y: 486, class: "ta-e" }, tally);
      var tallyN = f.el("tspan", { class: "t-lg num", text: "10" }, tallyL);
      var tallyW = f.el("tspan", { class: "t-sm", text: " languages" }, tallyL);
      f.el("text", { x: 380, y: 484, class: "t-sm ta-m fi-muted", text: "×" }, tally);
      var tallyR = f.el("text", { x: 404, y: 486 }, tally);
      f.el("tspan", { class: "t-lg num", text: "1,000" }, tallyR);
      f.el("tspan", { class: "t-sm", text: " pairs each" }, tallyR);

      /* ══ Scene 5 · who agrees with people (beats 7 and 8) ═══ */
      var S5 = f.el("g", {}, svg);
      var Y0 = 410, Y1 = 160, XL = 112, XR = 740;
      var head5 = f.el("g", {}, S5);
      /* the two run from margin to margin: at the phone text size they are 381 and 321 units wide */
      f.el("text", { x: 36, y: 64, class: "t-sm t-b", text: "Agreement with human ratings" }, head5);
      f.el("text", { x: 768, y: 64, class: "t-xs ta-e fi-muted", text: "Pearson r · sentiment transfer" }, head5);
      var axis5 = f.el("g", {}, S5);
      f.el("line", { x1: XL, y1: (Y0 + Y1) / 2, x2: XR, y2: (Y0 + Y1) / 2, class: "st-line", "stroke-width": 1.5 }, axis5);
      f.el("line", { x1: XL, y1: Y0, x2: XR, y2: Y0, class: "st-ink lc-round", "stroke-width": 2.5 }, axis5);
      [["0", Y0], ["0.5", (Y0 + Y1) / 2], ["1.0", Y1]].forEach(function (a) {
        f.el("text", { x: 98, y: a[1] + 7, class: "t-xs ta-e num fi-muted", text: a[0] }, axis5);
      });
      var topLine = f.el("line", { x1: XL, y1: Y1, y2: Y1, class: "st-human lc-round", "stroke-width": 3, "stroke-dasharray": "2 9" }, S5);
      var topMark = f.el("g", {}, S5);
      person(topMark, 724, 160, 1.15);
      f.el("text", { x: 700, y: 147, class: "t-xs ta-e fi-muted", text: "full agreement with people" }, topMark);

      var GROUPS = [
        { name: "English", c: 216, v: [0.32, 0.73, 0.08] },
        { name: "Hindi", c: 426, v: [0.11, 0.78, 0.02] },
        { name: "Bengali", c: 636, v: [0.25, 0.78, 0.01] }
      ];
      var BW = 52;
      GROUPS.forEach(function (g) {
        g.lab = f.el("text", { x: g.c, y: 446, class: "t-sm ta-m", text: g.name }, S5);
        g.bars = [
          f.el("rect", { width: BW, rx: 3, class: "fi-muted" }, S5),
          f.el("rect", { width: BW, rx: 3, class: "fi-model" }, S5),
          f.el("rect", { width: BW, rx: 2, class: "fi-model st-model", "fill-opacity": 0.3, "stroke-width": 2 }, S5)
        ];
        g.nums = [
          f.el("text", { class: "t-sm ta-m num", text: g.v[0].toFixed(2) }, S5),
          f.el("text", { class: "t-sm ta-m num t-b fi-model", text: g.v[1].toFixed(2) }, S5),
          f.el("text", { class: "t-sm ta-m num", text: g.v[2].toFixed(2) }, S5)
        ];
      });
      var LEG = [
        { name: "standard metrics", x: 36, sw: { class: "fi-muted" } },
        { name: "GPT-4", x: 266, sw: { class: "fi-model" } },
        { name: "Llama-3.1 8B", x: 384, sw: { class: "fi-model st-model", "fill-opacity": 0.3, "stroke-width": 2 } }
      ];
      LEG.forEach(function (l) {
        l.g = f.el("g", {}, S5);
        l.rect = f.el("rect", { x: l.x, y: 88, width: 16, height: 16, rx: 3 }, l.g);
        f.set(l.rect, l.sw);
        l.tx = f.el("text", { x: l.x + 24, y: 103, class: "t-xs", text: l.name }, l.g);
      });
      var question = f.el("text", { x: 400, y: 508, class: "t-lg t-display ta-m", style: SENT_STYLE }, S5);
      f.el("tspan", { text: "Who checks the " }, question);
      f.el("tspan", { class: "fi-model", text: "judge" }, question);
      f.el("tspan", { text: "?" }, question);

      /* ══ render ═════════════════════════════════════════════ */
      return function render(t) {
        var i;

        /* scene 1 */
        op(S1, 1 - P(t, A3 - 0.4, A3));
        /* the pair sits a little high: this is the poster frame, and on a phone the play
           button covers canvas rows 435 to 520, so the lower line must end well above it */
        poseLine(lineEn, t, lerp(306, 200, P(t, A2, A2 + 0.8)));
        poseLine(lineBn, t, 386);

        /* scene 2 */
        op(S2, Math.min(P(t, A3, A3 + 0.3), 1 - P(t, A4 - 0.4, A4)));
        op(heads[0], P(t, A3, A3 + 0.4, E.out));
        op(heads[1], P(t, A3 + 0.15, A3 + 0.55, E.out));
        for (i = 0; i < slips.length; i++) {
          var sl = slips[i];
          var sa = P(t, A3 + 0.05 + sl.d * 0.85, A3 + 0.55 + sl.d * 0.85, E.back);
          sl.g.setAttribute("transform", "translate(" + sl.x.toFixed(1) + " " + (sl.y + (1 - sa) * 8).toFixed(1) + ") rotate(" + sl.rot.toFixed(1) + ") scale(" + (0.6 + 0.4 * sa).toFixed(3) + ")");
          op(sl.g, f.clamp(sa * 1.4, 0, 1));
        }
        /* the count is a reported figure: it arrives whole, it is never shown counting up */
        for (i = 0; i < 2; i++) {
          var ci = P(t, A3 + 0.7 + i * 0.15, A3 + 1.2 + i * 0.15, E.out);
          f.set(counts[i], { y: (460 + (1 - ci) * 8).toFixed(1) }); op(counts[i], ci);
          op(countLabs[i], P(t, A3 + 0.9 + i * 0.15, A3 + 1.3 + i * 0.15, E.out));
        }
        /* dotted threads reach out from each pile, find nothing to hold, and draw back */
        for (i = 0; i < links.length; i++) {
          var reach = 58 * P(t, A3 + 1.6 + i * 0.15, A3 + 2.3 + i * 0.15, E.out) - 10 * P(t, A3 + 2.5, A3 + 2.9);
          f.set(links[i].a, { x2: (316 + reach).toFixed(1) });
          f.set(links[i].b, { x2: (484 - reach).toFixed(1) });
          op(links[i].a, reach > 0.5 ? 1 : 0);
          op(links[i].b, reach > 0.5 ? 1 : 0);
        }
        var c1 = P(t, A3 + 2.5, A3 + 2.8, E.out), c2 = P(t, A3 + 2.7, A3 + 3.0, E.out);
        f.set(crossA, { x2: (389 + 22 * c1).toFixed(1), y2: (265 + 22 * c1).toFixed(1) }); op(crossA, c1 > 0 ? 1 : 0);
        f.set(crossB, { x2: (411 - 22 * c2).toFixed(1), y2: (265 + 22 * c2).toFixed(1) }); op(crossB, c2 > 0 ? 1 : 0);
        op(noPairs, P(t, A3 + 2.8, A3 + 3.2, E.out));

        /* scene 3 */
        op(S3, Math.min(P(t, A4, A4 + 0.3), 1 - P(t, A6 - 0.4, A6)));
        /* one tag leaves before the other arrives: they share a place and must never overprint */
        op(tagTrain, P(t, A4 + 0.1, A4 + 0.5, E.out) * (1 - P(t, A5, A5 + 0.25)));
        op(tagTest, P(t, A5 + 0.25, A5 + 0.55));
        op(tagSchem, P(t, A4 + 0.1, A4 + 0.5, E.out));
        var inIn = P(t, A4 + 0.15, A4 + 0.7, E.out);
        tr(inG, 0, (1 - inIn) * 10); op(inG, inIn);
        var hid = P(t, A4 + 1.2, A4 + 1.8) * (1 - P(t, A5 + 0.3, A5 + 0.9));
        op(inWord, 1 - hid); op(inDots, hid); op(inDash, hid); op(hidLab, hid);
        var encIn = P(t, A4 + 0.4, A4 + 0.9, E.out);
        tr(encG, 0, (1 - encIn) * 10); op(encG, encIn);
        op(wires, P(t, A4 + 0.6, A4 + 1.1, E.out));
        var dlIn = P(t, A4 + 0.7, A4 + 1.2, E.out), drIn = P(t, A4 + 0.85, A4 + 1.35, E.out);
        tr(decL.g, 0, (1 - dlIn) * 10); tr(decR.g, 0, (1 - drIn) * 10);

        var swing = P(t, A5 + 1.0, A5 + 1.7);
        var ang = lerp(159.9, 20.1, swing) * Math.PI / 180;   /* the lever swings through the bottom, contact to contact */
        f.set(arm, { x2: (400 + 110.7 * Math.cos(ang)).toFixed(1), y2: (258 + 110.7 * Math.sin(ang)).toFixed(1) });
        var onL = P(t, A4 + 3.0, A4 + 3.4) * (1 - P(t, A5 + 1.0, A5 + 1.5));
        var onR = P(t, A5 + 1.4, A5 + 1.9);
        /* the decoder that is not in use steps back, but its label stays readable (0.62 keeps AA contrast) */
        op(decL.on, onL); op(decL.g, dlIn * (0.62 + 0.38 * Math.max(onL, 1 - P(t, A4 + 3.0, A4 + 3.4))));
        op(decR.on, onR); op(decR.g, drIn * (0.62 + 0.38 * Math.max(onR, 1 - P(t, A4 + 3.0, A4 + 3.4))));

        var d1 = seg(t, A4 + 2.0, A4 + 3.6), d2 = seg(t, A5 + 1.8, A5 + 3.1);
        var pos = d2 > 0 ? along(pathR, E.inOut(d2)) : along(pathL, E.inOut(d1));
        f.set(dot, { cx: pos[0].toFixed(1), cy: pos[1].toFixed(1) });
        op(dot, f.win(t, A4 + 2.0, A4 + 3.65, 0.12) + f.win(t, A5 + 1.8, A5 + 3.15, 0.12));
        op(encGlow, 0.16 * (f.win(t, A4 + 2.15, A4 + 3.0, 0.3) + f.win(t, A5 + 1.95, A5 + 2.7, 0.3)));

        var gone = 1 - P(t, A5, A5 + 0.5);
        op(outArrL, P(t, A4 + 3.4, A4 + 3.8, E.out) * gone);
        op(outL.tx, P(t, A4 + 3.6, A4 + 4.1, E.out) * gone);
        op(subL, P(t, A4 + 4.8, A4 + 5.2, E.out) * gone);
        op(outArrR, P(t, A5 + 2.9, A5 + 3.3, E.out));
        op(outR.tx, P(t, A5 + 3.1, A5 + 3.6, E.out));
        op(subR, P(t, A5 + 4.1, A5 + 4.4, E.out));
        for (i = 0; i < outL.letters.length; i++) {
          outL.letters[i].setAttribute("fill-opacity", seg(t, A4 + 4.0 + i * 0.07, A4 + 4.12 + i * 0.07).toFixed(2));
          outR.letters[i].setAttribute("fill-opacity", seg(t, A5 + 3.5 + i * 0.06, A5 + 3.62 + i * 0.06).toFixed(2));
        }

        /* scene 4 */
        op(S4, Math.min(P(t, A6, A6 + 0.3), 1 - P(t, A7 - 0.4, A7)));
        var cardIn = P(t, A6 + 0.1, A6 + 0.6, E.out);
        tr(enCard, 0, (1 - cardIn) * 10); op(enCard, cardIn);
        var landed = 0;
        for (i = 0; i < chips.length; i++) {
          var ch = chips[i];
          var fl = seg(t, A6 + 0.7 + ch.rank * 0.24, A6 + 1.4 + ch.rank * 0.24);
          var fe = E.out(fl);
          tr(ch.g, lerp(400, ch.x, fe), lerp(92, ch.y, fe), 0.55 + 0.45 * fe);
          op(ch.g, f.clamp(fl * 4, 0, 1));
          if (fl > 0.85) landed += 1;
        }
        op(legend4, P(t, A6 + 1.5, A6 + 1.9, E.out));   /* explains the figures as soon as the first ones have landed */
        var st = seg(t, A6 + 3.7, A6 + 4.1);
        stamp.setAttribute("transform", "translate(134 146) rotate(-4) scale(" + (1.5 - 0.5 * E.out(st)).toFixed(3) + ")");
        op(stamp, f.clamp(st * 2.5, 0, 1));
        op(banglaRing, P(t, A6 + 3.9, A6 + 4.3, E.out));
        op(tally, P(t, A6 + 0.5, A6 + 1.0, E.out));
        f.set(tallyN, { text: String(1 + landed) });
        f.set(tallyW, { text: landed ? " languages" : " language" });

        /* scene 5 */
        op(S5, P(t, A7, A7 + 0.3));
        op(head5, P(t, A7 + 0.1, A7 + 0.6, E.out));
        op(axis5, P(t, A7 + 0.3, A7 + 0.8, E.out));
        var tl = P(t, A7 + 0.6, A7 + 1.4);
        f.set(topLine, { x2: lerp(XL, 706, tl).toFixed(1) }); op(topLine, tl > 0 ? 1 : 0);
        op(topMark, P(t, A7 + 1.2, A7 + 1.6, E.out));
        var shift = P(t, A8 + 0.1, A8 + 0.8);
        var starts = [A7 + 1.5, A7 + 2.9, A8 + 0.8];
        for (i = 0; i < GROUPS.length; i++) {
          var G = GROUPS[i];
          op(G.lab, P(t, A7 + 0.4 + i * 0.1, A7 + 0.9 + i * 0.1, E.out));
          var cx = [G.c - lerp(32, 62, shift), G.c + lerp(32, 0, shift), G.c + 62];
          for (var k = 0; k < 3; k++) {
            var gr = P(t, starts[k] + i * 0.22, starts[k] + 0.9 + i * 0.22, E.out);
            var h = Math.max((Y0 - Y1) * G.v[k] * gr, gr > 0 ? 1.5 : 0);
            f.set(G.bars[k], { x: (cx[k] - BW / 2).toFixed(1), y: (Y0 - h).toFixed(1), height: h.toFixed(1) });
            op(G.bars[k], gr > 0 ? 1 : 0);
            /* the label always reads the reported value; it appears once the bar is nearly at full height */
            f.set(G.nums[k], { x: cx[k].toFixed(1), y: (Y0 - h - 9).toFixed(1) });
            op(G.nums[k], f.clamp((gr - 0.85) / 0.15, 0, 1));
          }
        }
        op(LEG[0].g, P(t, A7 + 1.4, A7 + 1.8, E.out));
        op(LEG[1].g, P(t, A7 + 2.8, A7 + 3.2, E.out));
        op(LEG[2].g, P(t, A8 + 0.7, A8 + 1.1, E.out));
        var qi = P(t, A8 + 2.2, A8 + 3.0, E.out);
        f.set(question, { y: (508 + (1 - qi) * 12).toFixed(1) }); op(question, qi);
      };
    }
  });
})();
