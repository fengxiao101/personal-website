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

## The journey (top to bottom)

| Section | Content | Scene |
|---|---|---|
| Hero | name, tagline, highlights | 滾滾長江 the Yangtze gorge at dawn |
| The Map | the six chapters as places; click one to travel there | 天下三分 hand-coloured map of Wei / Shu / Wu |
| I · Origins | bio, "Now" (studies), Arsenal (skills) | 銅雀臺 Bronze Bird Terrace, Ye |
| II · Campaigns | projects (one featured card) | 虎牢關 Hulao Pass |
| III · Borrowed Arrows | publications on bamboo slips, talks & teaching | 草船借箭 straw boats in the fog |
| IV · Chronicle | experience & leadership timeline | 隆中 Longzhong in the snow (the "three visits") |
| V · Stars | featured honors, more honors, scholarships, press | 五丈原 Wuzhang Plains: the great red star falls |
| VI · Send Word | contact links | 赤壁 Red Cliffs: the wind turns and the fleet burns |

Chapter paintings are short banners (about 46% of the screen), so content stays the majority of the page.

## Editing content

Content is plain HTML in `index.html`. Spots that still need something from you are marked `✎ EDIT`
(portrait, résumé PDF, GitHub, Tidegate and tutorial links).

- **Portrait:** inside `.portrait-frame`, replace the placeholder `<div … data-scene="portrait">` with
  `<img src="assets/portrait.jpg" alt="Grace Yihua Lee">`. A pixelated portrait suits the style; any image works.
- **Highlights:** the `.hero-facts` chips under the tagline.
- **Now:** the `<dl class="now">` in Origins (update each quarter).
- **Arsenal (skills):** each `<li>` has `data-icon` with one of `brush sword fan scroll compass abacus lute tea seal lantern horse`.
- **Campaigns (projects):** copy an `<article class="campaign">`. `data-emblem` picks the banner:
  `twin 雙, tree 木, cell 胞, teach 教, gate 門, tiger 虎, moon 月, fire 火, dragon 龍, phoenix 鳳, tortoise 玄, horse 馬, mountain 山, wave 水, star 星`.
  Add `featured` to the class to span two columns. A card with a `.campaign-link` becomes clickable as a whole. Banners alternate between three silhouettes
  (toothed, swallowtail, pennant); force one with `data-shape="toothed|swallow|pennant"`.
- **Publications:** one `<li class="slip">` per paper (bamboo slip with a seal-stamp year, citation, role).
- **Chronicle:** one `<li>` per role in `.timeline`, newest first.
- **Stars:** `.feats` for the three headline honors, `.list.stars` for the rest, `.scholarships`, and the `.press` outlets.
- **Send Word:** the `.tokens` links (email, LinkedIn; GitHub and résumé are commented out until they exist).

To add a new banner emblem, add a line to `EMBLEMS` in `js/icons.js`: `name: ['字', '#hexcolour']`.

- **Chapter verses:** each chapter header has a vertical verse (`<aside class="verse">`). Change the
  characters in `data-glyph` and the translation/source beneath it, or delete the `<aside>`.
- **Chapter colours:** each `<section class="chapter">` sets `--bg / --panel / --panel-2 / --edge / --accent`
  inline. The scenes read `--bg` automatically, so the painting always ends seamlessly in the page colour.

## Running it

Just open `index.html` in a browser. Everything is plain `<script>` tags, so it works straight from the file system too.
Or serve the folder: `python3 -m http.server 8000`, then visit http://localhost:8000.

To host it, upload the folder to any static host (GitHub Pages, Netlify, Cloudflare Pages, Vercel…). There's no build step.

## Interface

Moving through the site is ordinary scrolling; the art responds to it.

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
