# souro.github.io

Personal website of **Sourabrata Mukherjee**, postdoctoral researcher at Microsoft Research.

Live: https://souro.github.io

## Stack

A hand-built static site. No build step, no framework.

```
index.html                  ← the single page (all content lives here)
404.html                    ← error page (self-contained styles)
.nojekyll                   ← disable Jekyll on GitHub Pages
assets/css/main.css         ← page styles; colour and font tokens are in the first :root block
assets/css/films.css        ← research-film player chrome and drawing classes
assets/css/delights.css     ← tea-cup scroll progress + Monty Hall doors
assets/js/main.js           ← theme, register dial, judge prompt, honorific line, reveals, map
assets/js/films/player.js   ← the film player (play, scrub, step, captions)
assets/js/films/<name>.js   ← one research film each: geometry, actions, benchmarks, honorifics, style
assets/js/films/_example.js ← a small reference film showing the conventions
assets/js/delights.js       ← tea cup + doors
films/preview.html          ← test page for one film (not linked from the site)
films/delights-preview.html ← test page for the tea cup and doors (not linked from the site)
images/                     ← portrait, talk covers, favicons
files/pdf/
  Resume_Sourabrata.typ     ← CV source (Typst)
  Resume_Sourabrata.pdf     ← compiled CV (linked from the page)
  *_Talk.pdf, *_Overview.pdf ← talk decks
  fonts/                    ← fonts used by the CV
  pics/profile.jpg          ← CV portrait
```

## Local preview

```sh
python3 -m http.server 4173
# open http://localhost:4173
```

Useful query parameters: `?theme=dark` or `?theme=light`, `?register=formal|plain|chai|bn|hi`,
`?demo=0` (skip the automatic demonstration edit on the cover).

## Editing content

`index.html` has a short "how to add" comment above each repeating block
(a publication entry, a plate, a news item, a talk).

### The register dial

Any sentence with class `reg` can carry rewrites as attributes:
`data-formal`, `data-plain`, `data-over-chai`, `data-bn`, `data-hi`.
A sentence with no variant for the chosen register shows its formal text.
The rewrites are hand-written; nothing is generated.

### Research films

A film is a pure function of time: `setup()` builds an SVG once and returns `render(t)`.
The header of `assets/js/films/player.js` documents the API, and `_example.js` is a minimal film.
To preview one frame: `films/preview.html?film=geometry&t=12.5` (add `&theme=dark` or `&w=360`).
To add a film: write `assets/js/films/<name>.js`, add its `<script defer>` tag next to the others in
`index.html`, and place `<figure class="film" data-film="<name>"></figure>` in a plate.

### Updating the CV

```sh
cd files/pdf
typst compile --font-path fonts Resume_Sourabrata.typ Resume_Sourabrata.pdf
```

Then bump the `?v=` value on the CV links in `index.html` so browsers fetch the new file.

### Adding a blog post

Drop `blog/<slug>.html` in the project, then add a list item to the
`#blogList` UL inside `index.html`:

```html
<li>
  <a href="blog/your-post.html">
    <span class="blog-title">Your post title</span>
    <span class="blog-date">2026-05-08</span>
  </a>
</li>
```
