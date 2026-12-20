# Grace Yihua Lee · Personal Website

**Live site: [personal-website-projects125.vercel.app](https://personal-website-projects125.vercel.app)**

A one-page personal website set in the landscapes of *Romance of the Three Kingdoms*. Every painting is
**pixel art drawn in code**, with no image files, no framework and no build step.

## The paintings

Each section opens with a scene from the novel, and each scene plays out its moment as you arrive.

| Scene | What happens |
|---|---|
| **滾滾長江 · The Long River at dawn** | The sun rises at the far end of a Yangtze gorge, behind a Han citadel on a rock above the river. |
| **天下三分 · The realm divided** | A hand-coloured map with kingdom borders, flowing rivers, coastal ripples and a banner pin for each section. |
| **銅雀臺 · Bronze Bird Terrace** (Ye, AD 214) | The three terraces joined by flying galleries on a spring morning, with swallows, willows and a pleasure barge on the Zhang. |
| **虎牢關 · Hulao Pass** | A gate tower wedged between loess cliffs in low afternoon sun, with a road winding down to an army camp. |
| **草船借箭 · Borrowing arrows with straw boats** | Straw boats come out of the night fog, and volleys from Cao Cao's camp make them bristle with arrows as you watch. |
| **隆中 · Longzhong in the snow** | The hermit's thatched retreat beneath tall peaks on a winter afternoon, with one red plum by the gate. |
| **五丈原 · Wuzhang Plains** (AD 234) | A great red star falls into the Shu camp, the sky flashes red and the main life-lamp gutters out. |
| **赤壁 · Red Cliffs** (AD 208) | The south-east wind rises, every banner flips, and Huang Gai's fire ships drive into the chained fleet. |

## Three Kingdoms design

- **Han architecture, not Ming/Qing.** Most period art borrows the curved roofs of later dynasties. Here roofs are
  nearly straight with only a slight lift at the eaves. Halls stand on layered rammed-earth platforms, *que*
  gate-towers come in pairs, and gateways are flat-topped rather than arched.
- **Grounded in the history.** The scenes are dated and staged to match: by AD 214 all three Ye terraces had been
  built, Red Cliffs takes place under a winter moon, and the Wuzhang star falls from the north-east as the novel
  describes.
- **One palette per chapter.** The colours are hue-shifted ramps, a different mood for each scene: dawn violet,
  clear morning, loess afternoon, blue fog, autumn night and fire. Every scene ends in its section's background
  colour, so each painting fades seamlessly into the page.
- **Calligraphy as pixel type.** The Chinese titles (滾滾長江, 赤壁…) are real text from Noto Serif TC, rendered at
  tiny sizes with the antialiasing removed so they become pixel lettering.
- **Lacquer frames.** Every panel shares one frame: a notched dark edge, a thin gold line and cinnabar corner
  brackets.
- **Crisp pixels.** Scenes are painted at low resolution (about 150–220 px tall) and scaled up by whole numbers,
  so they never blur.
- **Sound.** An optional guzheng loop, off until you turn it on.

## User interface

Getting around is ordinary scrolling, and the art responds to it. Nothing holds content back: there's no intro
curtain and there are no title cards.

- **Handscroll unroll:** each painting opens from the centre like a Chinese handscroll as you scroll to it, with
  wooden rollers riding its edges. The scroll position drives it, so scrolling back up rolls it closed again.
- **Journey rail:** seals down the right edge mark each section, and a boat sails down the cord to show how far
  through the current section you are. Clicking a seal jumps there.
- **Map travel:** choosing a place on the map inks a route from where you last were, and then the page travels
  there. A gold marker remembers your last stop.
- **Timed moments:** scenes only run while they're on screen, so the arrows fly, the star falls and the wind turns
  when you arrive.
- **Depth:** scenes drift slightly as you scroll (parallax; they deliberately ignore the mouse), and banners animate at 12 fps like
  game sprites.
- **Pixel brush cursor** on mouse and trackpad devices.
- **Reduced motion:** a motion toggle and `prefers-reduced-motion` both switch each scene to a still frame. Every
  scene is simulated forward first, so the still captures its key moment: the star mid-fall, the fleet ablaze.

## Under the hood

Plain HTML, CSS and JavaScript. `js/px.js` is a small pixel-art engine (canvases, particles, flags, birds), and
`js/art.js` is a shape kit (sky bands, clouds, karst ranges, Han halls, towers, walls, pines, blossoms) that every
scene in `js/scenes/` is built from. To run it locally, open `index.html`, or serve the folder:

```bash
python3 -m http.server 8000
```

## Credits

- Fonts: Jersey 15, Silkscreen, EB Garamond and Noto Serif TC, from Google Fonts.
- Music: "Lotus Pond (Loop)" from [Chinese Game Music](https://bitemegames.itch.io/chinese-game-music) by BiteMe
  Games (CC0).
- Quotations come from the 14th-century novel and from Yang Shen's opening verse, both in the public domain.
