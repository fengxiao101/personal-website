# Grace Yihua Lee: Chronicle of the Three Kingdoms

Grace Yihua Lee's personal website, a single page set in the landscapes of *Romance of the Three Kingdoms*.
Every image is **procedural pixel art painted in code**: no image files, no build step, no framework.

```
index.html            ← all your content lives here (search for  ✎ EDIT)
css/style.css         ← design tokens at the top (:root), then components
js/px.js              ← the pixel runtime (scenes, canvases, particles, glyphs, flags, birds…)
js/art.js             ← the ART KIT / art bible: crisp shape painter, sky bands, clouds, karst ranges, Han halls,
                        towers, walls, pines, blossoms (every scene is composed from these)
js/scenes/*.js        ← one file per painted scene (hero, map, terrace, hulao, fog, longzhong, wuzhang, redcliffs)
                        flood, emptyfort and sunset are kept but not loaded by the page
js/icons.js           ← pixel icons, war-banner emblems, portrait placeholder
js/sound.js           ← synthesised guqin ambience (off by default)
js/main.js            ← nav, reveals, intro curtain, mounting scenes, handscroll unroll, journey rail
tools/shot.mjs        ← dev-only: headless-Chrome screenshots (not needed to host)
```

## Structure (mirrors the résumé)

The page follows the résumé's sections, order and wording. Each organisation is one block with its roles and
bullet points nested inside, exactly as on the résumé. The Three Kingdoms art is decoration only: section names
are always the main label (nav, map buttons, headings) and place names are small.

| Section | Content | Painting (decorative) |
|---|---|---|
| Hero | name, one line, four headline facts | the Yangtze gorge at dawn |
| Sections (map) | a button per section; the place name is the small label | hand-coloured map |
| I · About | background, Education (Stanford, coursework, independent study, certificates) | Bronze Bird Terrace |
| II · Technical Experience & Select Projects | SingulOmics (both roles), Digital Twin, GradTree, Tidegate (GitHub READMEs), Skills | Hulao Pass |
| III · Research Experience | Professor Chu's lab: one bamboo slip per role with its paper | straw boats in the fog |
| IV · Leadership & Activities | miRcore (all three roles), ASES, STEM Video Creation, Eastlake | Longzhong in the snow |
| V · Honors & Awards | the résumé's first three honors, the rest in order, scholar programs & scholarships | Wuzhang Plains |
| Press | every press piece, linked (a small section, no painting) | none |
| VI · Contact | email, LinkedIn | Red Cliffs |

## Editing content

Content is plain HTML in `index.html`; copy text from the résumé rather than rewording it. Spots that still need
something are marked `✎ EDIT`. Two files can simply be dropped in, with no code changes:

- `assets/portrait.jpg` (4:5, about 800×1000): replaces the moon-window placeholder in About.
- `assets/Grace-Lee-Resume.pdf`: a Résumé button appears in the hero and in Contact once the file exists
  (checked when the page loads over http; opening `index.html` straight from disk won't show it).

- **Organisation blocks:** `<article class="panel org">` with `.org-head` (name + `.when` dates) and `.roles`
  (`two` or `three` columns); each `.role` has an `<h4>` title with dates and a `.points` list.
- **Research:** one `<li class="slip">` per role: dates seal, `.slip-role`, paper title, `.slip-cite`, `.slip-points`.
- **Projects:** `<article class="campaign">` (add `featured` to span both columns) with a `.points` list and links.
- **Skills:** the four résumé categories in `.arsenal.skills`.
- **Honors:** `.feats` holds the first three in résumé order, `.list.stars` the rest, then scholar programs and `.scholarships`.
- **Chapter colours:** each `<section class="chapter">` sets `--bg / --panel / --panel-2 / --edge / --accent`
  inline. The scenes read `--bg` automatically, so the painting always ends seamlessly in the page colour.

## Running it

Just open `index.html` in a browser. Everything is plain `<script>` tags, so it works straight from the file system too.
Or serve the folder: `python3 -m http.server 8000`, then visit http://localhost:8000.

To host it, upload the folder to any static host (GitHub Pages, Netlify, Cloudflare Pages, Vercel…). There's no build step.

## Interface

Moving through the site is ordinary scrolling; the art responds to it.

- **No intro curtain or title cards:** nothing holds content back.
- **Handscroll unroll:** each chapter painting opens from the centre like a Chinese handscroll as you scroll to it,
  with wooden rollers riding the edges. It is scrubbed by scroll position, so scrolling back up rolls it closed.
- **Journey rail:** seals down the right edge (desktop) mark each stop; a boat sails down the cord as you read,
  showing how far through the current chapter you are. Click a seal to jump.
- **Map travel:** choosing a place on the map inks a route from where you last went, then the page travels there.
  A gold marker remembers the last place you visited.
- **Timed moments on arrival:** scenes only run while on screen, so the red star falls at Wuzhang and the wind
  turns at Red Cliffs as you reach them.
- **Cursor:** a pixel brush on mouse/trackpad devices.

## Design notes

- **Pixels stay crisp.** Each scene is painted at low resolution (about 150–220 px tall) and scaled up by a whole number.
- **Han-dynasty architecture, not Ming/Qing.** Roofs are nearly straight with only a slight lift at the eaves, halls sit on
  rammed-earth platforms with strata, *que* gate-towers come in pairs, and the gate passages are flat-topped, never round arches.
- **Palettes** are hue-shifted ramps, one mood per chapter: dawn violet, clear morning, loess afternoon, blue fog, autumn night, fire.
- **Calligraphy** (滾滾長江, 赤壁…) is real CJK text from Noto Serif TC, rasterised at tiny sizes with the antialiasing thresholded
  away so it becomes pixel type.
- **Motion:** scenes only animate while on screen, drift with the mouse and with scroll (parallax), and honour
  `prefers-reduced-motion` with still frames (each scene is simulated forward first, so a still catches its
  moment: the star mid-fall, the fleet ablaze). Banners animate at 12 fps like sprites.
- **Chapter frames:** every panel shares one lacquer frame (notched dark edge, thin gold line, cinnabar corner
  brackets) defined once at the top of `css/style.css`.
- **Sound:** the speaker button plays a guqin synthesised with Karplus–Strong on a pentatonic scale, through a generated reverb. No audio files.
- **Fonts:** Jersey 15 (display), Silkscreen (small labels), EB Garamond (reading), Noto Serif TC (calligraphy),
  all from Google Fonts. To change a font, edit `--f-pixel` / `--f-label` / `--f-body` in `:root`.

Quotations are from the 14th-century novel and the opening verse by Yang Shen (Ming dynasty), both in the public domain.

## Dev: screenshots

```bash
node tools/shot.mjs --out /tmp/shots --sections top,realm,about,full
node tools/shot.mjs --out /tmp/shots --w 390 --h 844 --mobile --sections top,contact
node tools/shot.mjs --out /tmp/shots --sections about@600 --eval "document.getElementById('navToggle').click()"
```
`--sections id@N` scrolls N px past the section top; `--reduced` emulates reduced motion.
This needs Google Chrome installed. Errors from the page's console are printed.
