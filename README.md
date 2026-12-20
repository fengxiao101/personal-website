# Grace Yihua Lee · Personal Website

**Live site: [personal-website-projects125.vercel.app](https://personal-website-projects125.vercel.app)**

My personal website: experience, projects, research, leadership and honors, on one page set in the landscapes of
*Romance of the Three Kingdoms*.

## How it's built

Every image on the page is **procedural pixel art painted in code**. There are no image files, no framework and no
build step: just HTML, CSS and plain JavaScript.

- **A small pixel-art engine.** `js/px.js` handles canvases, scenes, particles, flags and birds. `js/art.js` is a
  shape kit (sky bands, clouds, karst mountain ranges, Han halls, towers, walls, pines, blossoms) that every scene is
  composed from. Each painting has its own file in `js/scenes/`.
- **Crisp at any size.** Scenes are painted at low resolution (about 150–220 px tall) and scaled up by whole numbers,
  so the pixels never blur.
- **Calligraphy as pixel type.** The Chinese characters (滾滾長江, 赤壁…) are real text from Noto Serif TC, rendered
  at tiny sizes with the antialiasing thresholded away.
- **Historically grounded.** The architecture is Han-dynasty rather than the more familiar Ming/Qing style: nearly
  straight roofs, rammed-earth platforms, paired *que* gate-towers and flat-topped gateways.
- **Driven by scrolling.** Each painting unrolls from the centre like a Chinese handscroll as you scroll to it, and
  rolls closed as you scroll back. A boat on the right-hand rail tracks your progress, and the map draws a route
  to each section you jump to.
- **Light on resources and accessible.** Scenes only animate while they're on screen. With
  `prefers-reduced-motion`, each scene shows a still frame of its key moment instead, and a motion toggle is
  available.

## Sections

The page follows my résumé's order. Each section's painting is decoration only.

| Section | Painting |
|---|---|
| About & Education | Bronze Bird Terrace |
| Technical Experience & Select Projects | Hulao Pass |
| Research Experience | Straw boats in the fog |
| Leadership & Activities | Longzhong in the snow |
| Honors & Awards | Wuzhang Plains |
| Press | none |
| Contact | Red Cliffs |

## Running locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

## Credits

- Fonts: Jersey 15, Silkscreen, EB Garamond and Noto Serif TC, from Google Fonts.
- Music: "Lotus Pond (Loop)" from [Chinese Game Music](https://bitemegames.itch.io/chinese-game-music) by BiteMe
  Games (CC0). It is off by default.
- Quotations come from the 14th-century novel and from Yang Shen's opening verse, both in the public domain.
