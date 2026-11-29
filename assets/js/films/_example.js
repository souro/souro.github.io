/* Reference film: shows the conventions every research film follows.
   Not linked from the site. Preview: films/preview.html?film=_example&t=7 */
(function () {
  "use strict";
  SouroFilm.register("_example", {
    title: "Example film",
    hook: "Three dots, one idea: a film is a function of time.",
    duration: 12,
    poster: 11,
    beats: [
      { at: 0, caption: "Three judges appear, one at a time." },
      { at: 4, caption: "They drift together: agreement." },
      { at: 8, caption: "But the human label sits somewhere else." }
    ],
    setup: function (svg, f) {
      /* 1. build everything once (800 x 560 canvas) */
      f.el("rect", { x: 0, y: 0, width: f.W, height: f.H, class: "fi-bg" }, svg);
      var title = f.el("text", { x: 400, y: 70, class: "t-md ta-m", text: "Agreement is not alignment" }, svg);
      var start = [[160, 300], [400, 420], [640, 300]];
      var dots = start.map(function (p, i) {
        var g = f.el("g", {}, svg);
        f.el("circle", { r: 26, class: "fi-c" + (i + 1) }, g);
        f.el("text", { y: 9, class: "t-sm t-b ta-m fi-bg", text: "J" + (i + 1) }, g);
        return g;
      });
      var human = f.el("g", { transform: "translate(620 170)" }, svg);
      f.el("circle", { r: 30, class: "fi-none st-accent", "stroke-width": 4 }, human);
      f.el("text", { y: 9, class: "t-sm t-b ta-m", text: "H" }, human);
      var gap = f.el("line", { x1: 400, y1: 330, x2: 598, y2: 190, class: "st-accent lc-round", "stroke-width": 3, "stroke-dasharray": "2 10" }, svg);

      /* 2. pose everything for second t; never keep state between calls */
      return function render(t) {
        f.set(title, { opacity: f.tw(t, 0, 0.8, 0, 1) });
        dots.forEach(function (g, i) {
          var appear = f.tw(t, 0.4 + i * 1.0, 1.2 + i * 1.0, 0, 1, f.ease.back);
          var x = f.tw(t, 4, 7, start[i][0], 400 + (i - 1) * 46);
          var y = f.tw(t, 4, 7, start[i][1], 330);
          f.set(g, { transform: "translate(" + x + " " + y + ") scale(" + appear + ")", opacity: f.clamp(appear, 0, 1) });
        });
        f.set(human, { opacity: f.tw(t, 8, 9, 0, 1) });
        f.set(gap, { opacity: f.tw(t, 9, 10, 0, 1), "stroke-dashoffset": -t * 14 });
      };
    }
  });
})();
