# Chronicle of the Three Kingdoms: a personal site

A single-page personal website set in the landscapes of *Romance of the Three Kingdoms*.
Every image is **procedural pixel art painted in code**: no image files, no build step, no framework.

```
index.html            ← all your content lives here (search for  ✎ EDIT)
css/style.css         ← design tokens at the top (:root), then components
js/px.js              ← the pixel runtime (scenes, canvases, particles, glyphs, flags, birds…)
js/art.js             ← the ART KIT / art bible: crisp shape painter, sky bands, clouds, karst ranges, Han halls,
                        towers, walls, pines, blossoms (every scene is composed from these)
js/scenes/*.js        ← one file per painted scene (hero, map, terrace, hulao, fog, wuzhang, redcliffs, sunset)
js/icons.js           ← pixel icons, war-banner emblems, portrait placeholder
js/sound.js           ← synthesised guqin ambience (off by default)
js/main.js            ← nav, reveals, intro curtain, mounting scenes
tools/shot.mjs        ← dev-only: headless-Chrome screenshots (not needed to host)
```

## The journey (top to bottom)

| Section | Scene | Moment |
|---|---|---|
| Hero | 滾滾長江 the Yangtze gorge at dawn | karst peaks, a cliff fortress, a wall on the ridge, geese, a junk sailing upriver |
| Realm | 天下三分 hand-coloured map | Wei / Shu / Wu, rivers that flow, coastal ripples, a pin for each chapter |
| I · Origins | 銅雀臺 Bronze Bird Terrace, Ye, AD 210 | three terraces joined by flying galleries, que gate towers, willows, swallows |
| II · Campaigns | 虎牢關 Hulao Pass | loess defile, a flat-topped Han gate, banners, a column marching up the road |
| III · Writings | 草船借箭 straw boats in the fog | volleys of arrows arc out of the mist and stick in the straw |
| IV · Chronicle | 五丈原 Wuzhang Plains, AD 234 | autumn night, Milky Way, the ring of life-lamps, the great red star falls |
| V · Send Word | 赤壁 Red Cliffs, AD 208 | a timed moment: the chained fleet waits in the dark, the south-east wind arises (gusts, every banner flips), fire ships ignite and the blaze leaps ship to ship ("Doom fire" heat simulation) |
| Interlude | 隆中 Longzhong in the snow | a thatched hermitage under snow-capped shan-shui peaks, a red plum, cranes |
| Interlude | 水淹七軍 Flooding of the Seven Armies | Fancheng half-drowned in a storm, breaking crests, lightning, war boats |
| Interlude | 空城計 The Empty Fort | the gates thrown open at golden hour, a lone qin on the wall, an army halted in dust |
| Epilogue | 青山依舊在，幾度夕陽紅 | green hills under a red setting sun, geese going home |

## Editing content

Open `index.html` and search for `✎ EDIT`. Everything you'll want to change is marked.

- **Name / tagline:** hero section, nav brand, footer, `<title>`, meta description.
- **Portrait:** inside `.portrait-frame`, replace the placeholder `<div … data-scene="portrait">` with
  `<img src="assets/portrait.png" alt="Your Name">`. A pixelated portrait suits the style; any image works.
- **Attributes:** rename each `<span>` and set `style="--v:NN"` (0–100) plus the number in `<b>`.
- **Arsenal (skills):** each `<li>` has `data-icon` with one of `brush sword fan scroll compass abacus lute tea seal lantern horse`.
- **Campaigns (projects):** copy an `<article class="campaign">`. `data-emblem` picks the banner:
  `tiger 虎, moon 月, fire 火, dragon 龍, phoenix 鳳, tortoise 玄, horse 馬, mountain 山, wave 水, star 星, gate 門`.
  The whole card is clickable via its "View campaign" link. Banners alternate between three silhouettes
  (toothed, swallowtail, pennant); force one with `data-shape="toothed|swallow|pennant"`.
- **Writings:** one `<li class="slip">` per post (they render as bamboo slips with a seal-stamp date).
- **Chronicle:** one `<li>` per milestone in `.timeline`, newest first.
- **Send Word:** the `.tokens` links (email, GitHub…).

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

- **Chapter title cards:** the first time a chapter's painting scrolls into view, a paper scroll unrolls over it
  with the chapter number, title and place (built automatically from the section's heading and plaque).
- **Progress rail:** seals down the right edge (desktop) mark every chapter and interlude; click to jump.
- **Map travel:** choosing a place on the map inks a route across it before the page journeys there.
- **Interludes:** full-bleed paintings between chapters with letterbox bars; they carry no content to edit.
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
