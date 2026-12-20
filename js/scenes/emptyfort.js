/* =====================================================================
   空城計 · THE EMPTY FORT AT XICHENG — golden hour, interlude
   A rammed-earth city wall stretches across the frame. At its centre a
   two-storey Han gate tower rises over a flat-topped gate passage whose
   doors stand wide open; the low sun behind the city shines straight
   through it, laying a bar of gold down the road through the wall's long
   shadow. On the balcony, a tiny figure plays the qin beside an incense
   burner; two sweepers work at the gate. Out on the plain to the left a
   vast army has halted inside its own glowing dust cloud.
   Key light: a low sun upper right, BEHIND the city — every face toward
   us is in warm shadow, every top edge and right-facing plane is rimmed.
   ===================================================================== */
(function () {
  const K = PX.K;
  const C = {
    sky: ['#211830', '#2b1d3e', '#38224b', '#4b2856', '#612f5f', '#7a3865', '#944368', '#ae5068', '#c66066', '#da7662', '#e88f60', '#f2a862', '#f8c06c', '#fcd47e', '#fee49c'],
    sun: ['#ffe4a0', '#fff3cc', '#fffbec'],
    streakFar: ['#8e4a72', '#d47a6c'], streakNear: ['#d27468', '#ffdc9c'],
    cumulus: ['#ffd898', '#f2a479', '#c46b74', '#8a4a6e'],
    rangeA: { base: '#d29498', light: '#f0bc9e', shadow: '#c48a98' },
    rangeB: { base: '#a06482', light: '#c88a88', shadow: '#8e587c' },
    rangeC: { base: '#6e4268', light: '#8a5070', shadow: '#5c3860', stroke: '#563460' },
    rimA: '#ffe8bc', rimB: '#ffc892', rimC: '#f2a070',
    mistA: '#f7c896', mistB: '#e2a28c', mistC: '#a86c80',
    // city interior, seen over the wall (hazier than the wall itself)
    inner: {
      stone: '#7a4e66', stoneLit: '#e0a07a', col: '#843c48', colDark: '#56304a', wall: '#8e6478', wallLit: '#c08a86',
      beam: '#56364e', bracket: '#c07a60', tile: '#6e5070', tileDark: '#5c4262', tileLit: '#9a7488', eave: '#4c3050',
      ridge: '#42284a', win: '#5e3a50', winLit: '#f6bc76', shadow: '#4c3050', door: '#4c2a40',
    },
    tree: ['#f2b47e', '#76586c', '#5a4260'],
    // rammed earth, in shadow (warm bounce from the plain)
    earth: {
      face: '#6e4054', face2: '#78485a', strata: '#6a3c52', strataLt: '#8e5660', joint: '#5c3248', foot: '#56304a', footDk: '#482840',
      walk: '#f4bc7e', rim: '#ffd690', merlon: '#6c3e54', merlonLit: '#d8885f', side: '#e69a66', sideHi: '#ffc884', dark: '#6a3c4e',
      ret: '#603850', retLit: '#e8a06a',
    },
    // gate tower timber + plaster, backlit
    tw: {
      plaster: '#86627a', plasterLo: '#9a6e7a', plasterDk: '#56385a', col: '#962c34', colLit: '#f2743e', beam: '#3a2234',
      bracket: '#b86a3e', bracketLit: '#f6a656', lat: '#4a2838', latGlow: '#ffd07c', glow: ['#fff0b8', '#fcd889', '#f6bd6c'],
      rail: '#e7a66c', railDk: '#5c3040', podium: '#7a4654', podiumLit: '#f2b47a',
    },
    roof: { tile: '#54426a', tileDark: '#403256', tileLit: '#7c6686', eave: '#281c34', endTile: '#8a7092', ridge: '#271b33', rim: '#ffd690', rimDim: '#b88488' },
    door: ['#7e2629', '#b23a2e', '#e8a050'],
    passage: ['#3a2236', '#52304a'],
    // plain, far → near
    plain: ['#fcdc9e', '#f6c482', '#ecb070', '#dea064', '#cf8c58', '#bc784e', '#a46448', '#8c5444'],
    road: ['#f8d494', '#f0c080', '#e4ac70', '#d49a64'], rut: '#c88c5c', roadEdge: '#b87c56',
    shadowTo: [92, 52, 92],
    beam: [255, 236, 180],
    dust: ['#f8d896', '#eeb47e', '#d89478', '#bc7874', '#9c6270'],
    army: ['#b88290', '#9c6a7c', '#80536c', '#683f5e', '#522f50', '#3c2242'], spear: '#5a3a4e', tip: '#f4d6a0',
    bank: { base: '#3a2131', mid: '#55303c', lit: '#9a5a4c', rim: '#f2b26c', blade: '#2c1826', tip: '#ffcf86' },
    pine: { trunk: '#24141e', bark: '#7a4238', hi: '#e6a462', leaf: '#4c3244', dark: '#2e1c2c' },
    crow: '#2e1a2c', goose: '#5a3150',
    banner: ['#7e1e26', '#d23a2e', '#ff7a4a', '#ffc880'],
    smoke: '#f8e8d2',
    figure: '#2a1424',
  };

  /* -------------------------------------------------- helpers */
  const hexRGB = (h) => PX.hex(h);
  /** blend every painted pixel where mask[i] is set toward rgb by f (flat per colour, so clusters stay clean) */
  function tintMask(P, mask, rgb, f, fEdge) {
    const D = P.buf.img.data, W = P.w;
    for (let i = 0; i < mask.length; i++) {
      const m = mask[i];
      if (!m || !D[i * 4 + 3]) continue;
      const k = m === 2 && fEdge != null ? fEdge : f;
      const j = i * 4;
      D[j] = D[j] + (rgb[0] - D[j]) * k;
      D[j + 1] = D[j + 1] + (rgb[1] - D[j + 1]) * k;
      D[j + 2] = D[j + 2] + (rgb[2] - D[j + 2]) * k;
    }
  }
  /** billowing mass by layered crescents. blobs [[x,y,r]]; tones light→dark; light [lx,ly] */
  function billow(P, blobs, tones, light, flatY, o = {}) {
    const m = new Uint8Array(P.w * P.h);
    const sy = o.sy || 1;
    for (const [x, y, r] of blobs) P.ellipse(x, y, r, r * sy, null, { rec: m });
    if (flatY != null) for (let y = Math.max(0, Math.ceil(flatY) + 1); y < P.h; y++) m.fill(0, y * P.w, (y + 1) * P.w);
    const offs = o.offs || [0, 1.3, 3.2, 5.6, 8.5];
    tones.forEach((tone, k) => {
      const d = offs[k];
      for (const [x, y, r] of blobs) P.ellipse(x - light[0] * d, y - light[1] * d * sy, r * (1 - k * 0.03), r * (1 - k * 0.03) * sy, tone, { clip: m });
    });
    return m;
  }

  /** a continuous rim along every slope that faces the sun (right-descending), down to yMax */
  function rimLine(P, mask, hex, yMax) {
    const top = new Int16Array(P.w);
    for (let x = 0; x < P.w; x++) { top[x] = P.h; for (let y = 0; y < P.h; y++) if (mask[y * P.w + x]) { top[x] = y; break; } }
    for (let x = 1; x < P.w; x++) {
      const y = top[x];
      if (y >= yMax || y >= P.h) continue;
      if (top[x - 1] <= y) { P.px(x, y, hex); for (let k = top[x - 1] + 1; k < y; k++) P.px(x, k, hex, { clip: mask }); }
    }
  }

  /** Han hipped roof. (x, eaveY) = centre of the eave line. */
  function hipRoof(P, x, eaveY, eHalf, rH, rHalf, pal, o = {}) {
    x = Math.round(x); eaveY = Math.round(eaveY);
    const ry = eaveY - rH;
    const m = new Uint8Array(P.w * P.h);
    P.poly([[x - rHalf, ry], [x + rHalf + 1, ry], [x + eHalf + 1, eaveY - 1], [x - eHalf, eaveY - 1]], pal.tile, { rec: m });
    // a gently concave slope: lighter tiles near the ridge, the lower course in a deeper tone
    P.rect(x - eHalf - 2, ry, 2 * eHalf + 6, 2, pal.tileLit, { clip: m });
    P.rect(x - eHalf - 2, eaveY - 3, 2 * eHalf + 6, 2, pal.tileDark, { clip: m });
    for (let tx = x - eHalf; tx <= x + eHalf; tx += 2) P.rect(tx, ry + 2, 1, rH, pal.tileDark, { clip: m });
    // eave fascia with round end-tiles, and lifted corners
    P.rect(x - eHalf - 1, eaveY - 1, 2 * eHalf + 3, 2, pal.eave);
    for (let tx = x - eHalf; tx <= x + eHalf; tx += 2) P.px(tx, eaveY - 1, pal.endTile);
    P.px(x - eHalf - 2, eaveY - 2, pal.eave); P.px(x - eHalf - 3, eaveY - 3, pal.eave);
    P.px(x + eHalf + 2, eaveY - 2, pal.eave); P.px(x + eHalf + 3, eaveY - 3, pal.rim);
    // hips; the right hip faces the sun and carries the rim
    P.line(x - rHalf, ry, x - eHalf - 1, eaveY - 2, pal.ridge);
    P.line(x + rHalf + 1, ry, x + eHalf + 1, eaveY - 2, pal.ridge);
    P.line(x + rHalf + 2, ry, x + eHalf + 2, eaveY - 2, pal.rim);
    if (!o.noRidge) {
      P.rect(x - rHalf - 1, ry - 2, 2 * rHalf + 3, 2, pal.ridge);
      P.rect(x - rHalf - 1, ry - 2, rHalf + 1, 1, pal.rimDim);
      P.rect(x, ry - 2, rHalf + 2, 1, pal.rim);
      // chiwen: curled ridge-end ornaments
      for (const sd of [-1, 1]) {
        const ex = x + sd * (rHalf + 1) + (sd > 0 ? 1 : 0);
        P.px(ex, ry - 3, pal.ridge); P.px(ex + sd, ry - 3, pal.ridge); P.px(ex + sd, ry - 4, pal.ridge); P.px(ex, ry - 5, pal.ridge);
        P.px(ex + sd, ry - 5, sd > 0 ? pal.rim : pal.ridge);
        if (sd > 0) { P.px(ex + 2, ry - 4, pal.rim); P.px(ex + 2, ry - 3, pal.rim); }
      }
      if (o.finial) { P.rect(x, ry - 4, 2, 2, pal.ridge); P.px(x + 1, ry - 5, pal.rim); P.px(x + 2, ry - 4, pal.rim); }
    }
    return ry;
  }

  /** One timber storey: columns, plaster, glowing lattice, bracket sets. bayW: array of bay widths. */
  function storey(P, x, baseY, bayW, H, pal, o = {}) {
    const W = bayW.reduce((a, b) => a + b, 0), L = Math.round(x - W / 2), top = baseY - H;
    P.rect(L, top, W, H, pal.plaster);
    P.rect(L, baseY - 3, W, 3, pal.plasterLo);
    P.rect(L, top, W, 2, pal.plasterDk);
    const open = [];
    let cx = L;
    const cols = [L];
    bayW.forEach((bw, i) => {
      const a = cx, b = cx + bw;
      const isOpen = o.open === i;
      if (isOpen) {
        const y0 = top + 2;
        P.rect(a + 2, y0, bw - 2, baseY - y0, pal.glow[0]);
        P.rect(a + 2, y0, bw - 2, 2, pal.glow[1]);
        P.rect(a + 2, baseY - Math.round(H * 0.4), bw - 2, Math.round(H * 0.4), pal.glow[2]);
        // the back balustrade and far columns, seen through the open bay
        P.rect(a + 2, baseY - Math.round(H * 0.4), bw - 2, 1, pal.lat);
        for (let px = a + 3; px < b; px += 3) P.rect(px, baseY - Math.round(H * 0.4) + 1, 1, 2, pal.lat);
        open.push({ x0: a + 2, x1: b - 1 });
      } else if (bw >= 5 && H >= 8) {
        const wy = top + 3, wh = H - 6;
        P.rect(a + 3, wy, bw - 4, wh, pal.lat);
        for (let lx = a + 3; lx < b - 1; lx += 2) for (let ly = wy; ly < wy + wh; ly += 2) P.px(lx, ly, pal.latGlow);
        P.rect(a + 3, wy + wh, bw - 4, 1, pal.plasterDk);
      }
      cx = b; cols.push(b);
    });
    for (const c of cols) { P.rect(c, top, 2, H, pal.col); P.rect(c + 1, top + 2, 1, H - 2, pal.colLit); }
    // architrave + bracket sets (dougong) on every column and mid-bay
    P.rect(L - 1, top - 1, W + 3, 1, pal.beam);
    const bks = [];
    for (let i = 0; i < cols.length; i++) { bks.push(cols[i]); if (i < cols.length - 1 && cols[i + 1] - cols[i] >= 8) bks.push(Math.round((cols[i] + cols[i + 1]) / 2)); }
    for (const b of bks) {
      P.px(b, top - 2, pal.bracket); P.px(b + 1, top - 2, pal.bracket);
      P.rect(b - 1, top - 3, 4, 1, pal.bracket); P.px(b + 2, top - 3, pal.bracketLit);
    }
    P.rect(L - 2, top - 4, W + 5, 1, pal.beam);
    return { top: top - 4, L, R: L + W, open };
  }

  /* =================================================================== */
  PX.define('emptyfort', {
    prewarm: 3,
    pixelH: 240,
    minW: 190,
    seed: 234,
    build(s) {
      const { w, h, st } = s;
      const tall = h > w * 0.9;
      const pad = 14, W = w + pad * 2, cx = Math.round(W / 2);
      st.pad = pad; st.tall = tall;
      const gy = tall ? Math.round(h * 0.66) : h - Math.round(h * 0.27);
      const WH = 28, wallTop = gy - WH, hy = gy - 10; // hy: horizon of the plain
      const kM = tall ? 1.2 : 1;
      const sO = tall ? 56 : Math.min(150, Math.round(w * 0.28));
      const sunX = cx + sO, sunY = hy - Math.round(60 * kM);
      Object.assign(st, { gy, wallTop, hy, cx, sunX, sunY });

      /* ---------- sky ---------- */
      const sky = new K.Painter(W, hy + 2);
      K.skyBands(sky, 0, hy + 2, C.sky, { curve: tall ? 0.8 : 1.0 });
      // stepped halo: brighten the existing bands in rings (keeps them flat)
      {
        const D = sky.buf.img.data, to = hexRGB('#ffe6a6');
        const rings = [[64, 0.08], [44, 0.14], [30, 0.24], [21, 0.36]];
        for (let y = Math.max(0, sunY - 66); y < Math.min(sky.h, sunY + 66); y++) for (let x = Math.max(0, sunX - 66); x < Math.min(W, sunX + 66); x++) {
          const d = Math.hypot((x - sunX) * 0.92, y - sunY);
          let f = 0;
          for (const [r, k] of rings) if (d <= r) f = k;
          if (!f) continue;
          const j = (y * W + x) * 4;
          D[j] += (to[0] - D[j]) * f; D[j + 1] += (to[1] - D[j + 1]) * f; D[j + 2] += (to[2] - D[j + 2]) * f;
        }
      }
      sky.circle(sunX, sunY, 13, C.sun[0]);
      sky.circle(sunX, sunY, 11, C.sun[1]);
      sky.circle(sunX - 1, sunY - 1, 7, C.sun[2]);
      // high stratus streaks with sun-gilded undersides
      const R = PX.rng(41);
      const streak = (x, y, len, th) => {
        const near = Math.hypot(x - sunX, y - sunY) < 120;
        const [body, under] = near ? C.streakNear : C.streakFar;
        const segs = [[-len * 0.45, 0.6, 0.5], [0, 0, 0.62], [len * 0.42, -0.8, 0.45]];
        for (const [o, dy, k] of segs) sky.ellipse(x + o, y + dy, len * k, th * (0.7 + k * 0.5), body);
        for (const [o, dy, k] of segs) sky.ellipse(x + o + 3, y + dy + th * 0.55, len * k - 5, th * 0.5, under);
      };
      const streaks = tall
        ? [[-60, -150, 40, 1.6], [30, -132, 60, 2], [70, -104, 46, 1.6], [-40, -86, 50, 1.4], [sO + 10, -40, 50, 1.4], [sO - 40, -22, 40, 1.2], [-90, -196, 50, 1.6], [40, -214, 40, 1.4]]
        : [[-200, -112, 70, 2], [-60, -128, 90, 2.2], [120, -116, 80, 1.8], [sO + 30, -96, 70, 1.8], [sO - 70, -80, 60, 1.5], [sO + 70, -36, 60, 1.3], [sO - 60, -24, 52, 1.2], [-150, -72, 60, 1.4], [260, -70, 60, 1.6]];
      for (const [dx, dy, len, th] of streaks) streak(cx + dx, hy + dy, len, th);
      st.sky = sky.canvas();

      // light shafts (alpha-pulsed overlay)
      st.rays = [55, 105, 165].map((L, li) => {
        const rays = new K.Painter(W, hy + 2);
        [[-0.34, 0.05], [-0.92, 0.06], [-1.5, 0.05], [-2.08, 0.06], [-2.62, 0.05]].forEach(([a, wd], i) => {
          const l = L * (i % 2 ? 0.8 : 1);
          rays.poly([[sunX, sunY], [sunX + Math.cos(a - wd) * l, sunY + Math.sin(a - wd) * l], [sunX + Math.cos(a + wd) * l, sunY + Math.sin(a + wd) * l]], '#ffd498');
        });
        return rays.canvas();
      });
      const raysN = new K.Painter(W, hy + 2);
      raysN.circle(sunX, sunY, 40, '#ffd8a0');
      raysN.circle(sunX, sunY, 26, '#ffe6b4');
      st.raysNear = raysN.canvas();

      // cumulus sprites lit from below-right (they drift)
      const mkCloud = (blobs, sc) => {
        const p = new K.Painter(Math.round(110 * sc), Math.round(50 * sc));
        billow(p, blobs.map(([x, y, r]) => [p.w * 0.4 + x * sc, p.h * 0.55 + y * sc, r * sc]), C.cumulus, [1, 1], null, { offs: [0, 1.2, 3, 5.2] });
        return p.canvas();
      };
      st.clouds = tall
        ? [
            { cv: mkCloud([[0, 0, 8], [10, -5, 10], [22, -2, 9], [32, 2, 6], [-9, 3, 5]], 1), x: cx - 120, y: hy - 230, v: 1.2 },
            { cv: mkCloud([[0, 0, 6], [8, -3, 7], [17, 0, 5], [-6, 2, 4]], 0.9), x: cx + 40, y: hy - 176, v: 1.6 },
            { cv: mkCloud([[0, 0, 5], [7, -3, 6], [14, 0, 4]], 0.8), x: cx - 30, y: hy - 268, v: 2 },
          ]
        : [
            { cv: mkCloud([[0, 0, 6], [8, -3, 7], [17, 0, 5], [-6, 2, 4]], 0.9), x: cx + 60, y: hy - 150, v: 1.6 },
            { cv: mkCloud([[0, 0, 5], [7, -3, 6], [14, 0, 4]], 0.8), x: cx + 230, y: hy - 176, v: 2 },
          ];

      /* ---------- mountains: warm far → violet near ---------- */
      const pk = (list, k = 1) => list.map(([dx, H, hw, p, lean]) => [cx + dx, Math.round(H * k), hw, p, lean]);
      const pA = new K.Painter(W, hy + 4);
      const mA = K.range(pA, pk([[-336, 50, 44, 1.9], [-288, 68, 42, 1.7, 0.1], [-252, 54, 34, 1.9], [-214, 42, 40, 2.1], [-164, 60, 40, 1.8], [-124, 80, 44, 1.65, -0.1], [-90, 60, 34, 1.85], [-54, 44, 40, 2.1], [-14, 54, 40, 1.9], [24, 70, 44, 1.7, 0.08], [sO - 70, 56, 34, 1.9], [sO - 40, 86, 42, 1.65, -0.12], [sO - 16, 64, 28, 1.9], [sO, 52, 44, 2.2], [sO + 28, 60, 28, 1.9], [sO + 54, 78, 42, 1.7, 0.12], [sO + 96, 56, 36, 1.9], [sO + 146, 72, 42, 1.7], [sO + 194, 50, 40, 2]], kM), hy, C.rangeA, 1, { seed: 3, band: 10 });
      K.mistBand(pA, hy - 26, hy + 4, C.mistA, { a: 2, f: 0.05 });
      rimLine(pA, mA, C.rimA, hy - 12);
      st.rA = pA.canvas();
      const pB = new K.Painter(W, hy + 4);
      const mB = K.range(pB, pk([[-306, 40, 44, 1.9], [-248, 54, 36, 1.7, 0.1], [-214, 38, 34, 2], [-160, 32, 46, 2.1], [-100, 50, 38, 1.75], [-66, 36, 34, 2], [-18, 30, 46, 2.2], [40, 46, 40, 1.8, -0.08], [76, 32, 30, 2], [sO + 14, 26, 44, 2.2], [sO + 80, 50, 38, 1.7, 0.1], [sO + 116, 34, 32, 2], [sO + 170, 40, 44, 1.9], [sO + 236, 48, 40, 1.8]], kM), hy, C.rangeB, 1, { seed: 4, band: 8 });
      K.mistBand(pB, hy - 14, hy + 4, C.mistB, { a: 2, f: 0.07, ph: 1 });
      rimLine(pB, mB, C.rimB, hy - 9);
      st.rB = pB.canvas();
      const pC = new K.Painter(W, hy + 4);
      const mC = K.range(pC, pk([[-290, 30, 54, 2.1], [-220, 38, 44, 1.9], [-150, 24, 56, 2.2], [-84, 34, 48, 2], [-10, 22, 60, 2.3], [70, 30, 52, 2.1], [150, 36, 46, 1.9], [226, 26, 56, 2.2], [300, 34, 50, 2]], kM), hy, C.rangeC, 1, { seed: 5, band: 6 });
      K.mistBand(pC, hy - 5, hy + 4, C.mistC, { a: 1, f: 0.09, ph: 2 });
      rimLine(pC, mC, C.rimC, hy - 6);
      st.rC = pC.canvas();

      /* ---------- the city inside the walls (roofs and poplars over the parapet) ---------- */
      const pI = new K.Painter(W, gy);
      const ib = wallTop + 3;
      const tree = (x, by, rx, ry) => {
        pI.rect(x, by - 3, 1, 3, C.inner.ridge);
        billow(pI, [[x, by - ry - 2, rx], [x, by - ry * 1.6 - 2, rx * 0.8], [x, by - 4, rx * 0.9]].map(([a, b, r]) => [a, b, r]), C.tree, [1, -1], null, { offs: [0, 1, 2.2] });
      };
      const poplar = (x, by, hgt) => {
        pI.rect(x, by - 4, 1, 4, C.inner.ridge);
        const m = new Uint8Array(pI.w * pI.h);
        pI.ellipse(x + 0.5, by - hgt / 2 - 3, 2.6, hgt / 2, C.tree[0], { rec: m });
        pI.ellipse(x - 0.5, by - hgt / 2 - 2, 2.6, hgt / 2, C.tree[1], { clip: m });
        pI.ellipse(x - 1.5, by - hgt / 2 - 1, 2, hgt / 2 - 1, C.tree[2], { clip: m });
      };
      [[-164, 9], [-128, 12], [-36, 11], [34, 12], [86, 10], [150, 13], [-88, 8]].forEach(([dx, hg]) => poplar(cx + dx, ib, hg));
      [[-158, 5, 4], [-60, 6, 4], [118, 5, 4], [160, 6, 4]].forEach(([dx, rx, ry]) => tree(cx + dx, ib, rx, ry));
      const halls = [[-150, 30, 6, 5], [-104, 22, 5, 4], [-70, 34, 7, 6], [58, 24, 5, 5], [100, 38, 7, 6], [176, 26, 5, 5], [-36, 20, 5, 4]];
      for (const [dx, hw, wh, rh] of halls) K.hall(pI, cx + dx, ib, { w: hw, wallH: wh, roofH: rh, pal: C.inner, sun: 1, noBase: true, door: false });
      K.tower(pI, cx + 132, ib, { w: 13, tiers: 3, pal: C.inner, sun: 1, taper: 0.78, door: false, noBase: true, wallH: 5 });
      K.tower(pI, cx - 132, ib, { w: 11, tiers: 2, pal: C.inner, sun: 1, taper: 0.76, door: false, noBase: true, wallH: 5 });
      st.inner = pI.canvas();

      /* ---------- the wall, its towers, and the gate tower ---------- */
      const pF = new K.Painter(W, gy + 4);
      const E = C.earth;
      const wallFace = (x0, x1, top, bot, face) => {
        pF.rect(x0, top, x1 - x0, bot - top, face);
        // rammed-earth courses and staggered formwork joints
        let course = 0;
        for (let y = top + 3; y < bot - 2; y += 4, course++) {
          pF.rect(x0, y, x1 - x0, 1, E.strata);
          if (course % 2 === 0) pF.rect(x0, y + 1, x1 - x0, 1, E.strataLt, { pat: (xx) => (xx + course * 5) % 9 < 5 });
          if (course % 2 === 1) for (let jx = x0 + 4 + ((course * 5) % 11); jx < x1 - 2; jx += 11) pF.rect(jx, y + 2, 2, 1, E.joint);
        }
        pF.rect(x0, bot - 3, x1 - x0, 2, E.foot);
        pF.rect(x0, bot - 1, x1 - x0, 1, E.footDk);
        pF.rect(x0, top + 1, x1 - x0, 1, E.dark); // parapet overhang shadow
      };
      const crenels = (x0, x1, top) => {
        pF.rect(x0, top, x1 - x0, 1, E.walk);
        for (let x = x0; x < x1 - 1; x += 5) {
          pF.rect(x, top - 4, 3, 4, E.merlon);
          pF.rect(x, top - 4, 3, 1, E.rim);
          pF.rect(x + 2, top - 3, 1, 3, E.merlonLit);
        }
      };
      // receding returns at each end, then the main face
      const xL = cx - 176, xR = cx + 176;
      // left return (faces away from the sun)
      pF.poly([[xL - 16, wallTop + 6], [xL, wallTop], [xL, gy], [xL - 16, gy - 4]], E.ret);
      for (let i = 0; i < 4; i++) pF.line(xL - 16, wallTop + 9 + i * 4, xL - 1, wallTop + 4 + i * 5, E.strata);
      for (let x = xL - 15; x < xL; x += 4) { const ty = Math.round(wallTop + 6 - ((x - xL + 16) * 6) / 16); pF.rect(x, ty - 3, 2, 3, E.merlon); pF.px(x, ty - 3, E.rim); }
      // right return (faces the sun: lit)
      pF.poly([[xR, wallTop], [xR + 16, wallTop + 6], [xR + 16, gy - 4], [xR, gy]], E.retLit);
      for (let i = 0; i < 4; i++) pF.line(xR + 1, wallTop + 4 + i * 5, xR + 16, wallTop + 9 + i * 4, E.side);
      pF.line(xR, wallTop, xR + 16, wallTop + 6, E.rim);
      for (let x = xR + 2; x < xR + 16; x += 4) { const ty = Math.round(wallTop + ((x - xR) * 6) / 16); pF.rect(x, ty - 3, 2, 3, E.side); pF.px(x, ty - 3, E.rim); }
      wallFace(xL, xR, wallTop, gy, E.face);
      crenels(xL, xR, wallTop);
      // rain streaks under some merlons
      for (let x = xL + 7; x < xR; x += 23) pF.rect(x, wallTop + 2, 1, 3 + (x % 4), E.joint);

      // buttresses (mamian) and their crenels
      const bastion = (bx, bw, extra, face) => {
        const top = wallTop - extra;
        wallFace(bx - bw / 2, bx + bw / 2, top, gy + 1, face || E.face2);
        pF.rect(bx + bw / 2 - 2, top + 1, 2, gy - top, E.side);
        pF.rect(bx + bw / 2 - 1, top + 1, 1, gy - top, E.sideHi);
        pF.rect(bx - bw / 2, top + 1, 1, gy - top, E.dark);
        crenels(bx - bw / 2, bx + bw / 2, top);
        return top;
      };
      for (const dx of [-148, -112, -34, 34, 112, 148]) bastion(cx + dx, 8, 0);
      // small sentry towers
      const pav = (x, base, bays, H, eh, rh, rr) => {
        const sy = storey(pF, x, base, bays, H, C.tw, {});
        hipRoof(pF, x, sy.top, eh, rh, rr, C.roof);
      };
      for (const dx of [-74, 74]) bastion(cx + dx, 12, 2);
      // corner bastions with watch pavilions
      for (const dx of [-176, 176]) { const t = bastion(cx + dx, 30, 6); pav(cx + dx, t - 4, [5, 6, 5], 8, 15, 7, 7); }

      // the gate platform (dun tai), projecting slightly
      const platTop = wallTop - 3, pw = 92;
      wallFace(cx - pw / 2, cx + pw / 2, platTop, gy + 2, E.face2);
      pF.rect(cx + pw / 2 - 3, platTop + 1, 3, gy + 2 - platTop, E.side);
      pF.rect(cx + pw / 2 - 1, platTop + 1, 1, gy + 2 - platTop, E.sideHi);
      pF.rect(cx - pw / 2, platTop + 1, 1, gy + 2 - platTop, E.dark);
      pF.rect(cx - pw / 2, platTop, pw, 1, E.walk);
      crenels(cx - pw / 2, cx - pw / 2 + 11, platTop);
      crenels(cx + pw / 2 - 11, cx + pw / 2, platTop);

      // the gate passage — flat timber lintel, doors flung open, the lit street beyond
      const gw = 16, gh = 19, g0 = cx - gw / 2, gTop = gy - gh;
      pF.rect(g0 - 3, gTop - 3, gw + 6, 3, '#3a2030');
      pF.rect(g0 - 3, gTop - 3, gw + 6, 1, '#c88a62');
      pF.px(g0 + gw + 2, gTop - 2, '#f0b070');
      pF.rect(g0, gTop, gw, gh + 2, C.passage[0]);
      pF.rect(g0, gTop, gw, 2, '#2a1626');
      // the far mouth, bright with the sunlit street
      const fx0 = g0 + 4, fx1 = g0 + gw - 4, fy0 = gTop + 4;
      pF.rect(fx0, fy0, fx1 - fx0, gy - fy0, C.tw.glow[0]);
      pF.rect(fx0, gy - 6, fx1 - fx0, 6, '#f6c47a');
      pF.rect(fx0, gy - 7, fx1 - fx0, 1, '#e8a07a');
      pF.rect(fx0 + 1, fy0 + 3, 3, 4, '#e8a07a'); pF.rect(fx0, fy0 + 3, 5, 1, '#c87a72');
      // the passage floor catching light
      pF.poly([[fx0, gy - 1], [fx1, gy - 1], [g0 + gw - 1, gy + 2], [g0 + 1, gy + 2]], '#e8b074');
      // door leaves swung inward
      pF.poly([[g0, gTop], [fx0, fy0 - 1], [fx0, gy - 1], [g0, gy + 1]], C.door[0]);
      pF.poly([[g0 + gw, gTop], [fx1, fy0 - 1], [fx1, gy - 1], [g0 + gw, gy + 1]], C.door[1]);
      pF.line(fx1, fy0 - 1, fx1, gy - 1, '#f07a48');
      for (let yy = gTop + 3; yy < gy - 1; yy += 3) { pF.px(g0 + 1, yy + 1, C.door[2]); pF.px(g0 + 2, yy + 1, C.door[2]); pF.px(g0 + gw - 2, yy + 1, C.door[2]); pF.px(g0 + gw - 3, yy + 1, C.door[2]); }

      // the gate tower — two storeys, balcony, hipped roofs
      const T = C.tw;
      pF.rect(cx - 35, platTop - 2, 70, 2, T.podium);
      pF.rect(cx - 35, platTop - 2, 70, 1, T.podiumLit);
      const s1Base = platTop - 2;
      const s1 = storey(pF, cx, s1Base, [8, 7, 8, 21, 8, 7, 8], 16, T, { open: 3 });
      const open = s1.open[0];
      st.player = { x: Math.round((open.x0 + open.x1) / 2) - 1, y: s1Base };
      st.incense = { x: st.player.x + 6, y: s1Base - 3 };
      st.attend = [open.x0 + 1, open.x1 - 2];
      hipRoof(pF, cx, s1.top + 1, 41, 9, 22, C.roof, { noRidge: true });
      const s2Base = s1.top - 5;
      // balcony rail around storey two, on the lower roof
      const s2 = storey(pF, cx, s2Base, [8, 8, 10, 8, 8], 11, T, {});
      pF.rect(cx - 23, s2Base - 1, 46, 2, T.railDk);
      pF.rect(cx - 23, s2Base - 3, 46, 1, T.rail);
      for (let x = cx - 23; x <= cx + 23; x += 3) pF.px(x, s2Base - 2, T.rail);
      const topRidge = hipRoof(pF, cx, s2.top + 1, 30, 14, 12, C.roof, { finial: true });
      st.towerTop = topRidge - 5;
      // the front balustrade of the first-storey balcony (drawn live over the player)
      st.rail = { x0: cx - 36, x1: cx + 36, y: s1Base - 3 };
      // limp banners on the parapet
      st.banners = [];
      for (const dx of [-160, -130, -92, -56, 56, 92, 130, 160]) st.banners.push({ x: cx + dx, y: wallTop - 18, ph: dx * 0.37 });
      st.banners.push({ x: cx - pw / 2 + 4, y: platTop - 20, ph: 1.1, big: 1 }, { x: cx + pw / 2 - 6, y: platTop - 20, ph: 2.3, big: 1 });
      st.front = pF.canvas();

      // height profile of everything standing on the wall line → cast shadow on the plain
      const prof0 = new Int16Array(W), prof = new Int16Array(W);
      for (let x = 0; x < W; x++) for (let y = 0; y < gy; y++) if (pF.buf.d[y * W + x]) { prof0[x] = gy - y; break; }
      for (let x = 0; x < W; x++) { let m = 0; for (let k = -2; k <= 2; k++) m = Math.max(m, prof0[Math.max(0, Math.min(W - 1, x + k))]); prof[x] = m; }

      /* ---------- the plain, the road, the long shadows ---------- */
      const pG = new K.Painter(W, h);
      const D = h - gy;
      const bandY = [hy, hy + 3, hy + 7, gy + Math.round(D * 0.08), gy + Math.round(D * 0.24), gy + Math.round(D * 0.42), gy + Math.round(D * 0.62), gy + Math.round(D * 0.84)];
      bandY.forEach((Y, i) => {
        const pts = [];
        for (let x = -4; x <= W + 4; x += 4) pts.push([x, Y + (i > 2 ? Math.round(Math.sin(x * 0.045 + i * 1.7) * 1.2 + Math.sin(x * 0.011 + i) * 2) : 0)]);
        pts.push([W + 4, h + 2], [-4, h + 2]);
        pG.poly(pts, C.plain[i]);
      });
      // dry-grass streaks catching the light
      const RG = PX.rng(17);
      for (let i = 0; i < (tall ? 26 : 40); i++) {
        const y = Math.round(gy + 2 + Math.pow(RG(), 1.3) * (D - 6));
        const k = (y - gy) / D;
        const x = Math.round(RG() * W), len = Math.round(3 + k * 14 + RG() * 6);
        pG.rect(x, y, len, 1, RG() < 0.55 ? '#ffe0a0' : '#b86e4e', { pat: (xx) => (xx + y) % 11 !== 0 });
      }
      // the road: from the open gate down toward us
      const roadC = K.spline([[cx, gy], [cx - 4, gy + D * 0.25], [cx + 6, gy + D * 0.55], [cx - 8, gy + D * 0.85], [cx - 14, h + 4]], 16);
      const roadAt = (y) => { let best = roadC[0]; for (const p of roadC) if (Math.abs(p[1] - y) < Math.abs(best[1] - y)) best = p; return best[0]; };
      st.roadAt = roadAt;
      for (let y = gy; y < h; y++) {
        const k = (y - gy) / D;
        const rc = roadAt(y), hw = 8 + k * (tall ? 30 : 40);
        const col = C.road[Math.min(3, Math.floor(k * 4))];
        pG.rect(Math.round(rc - hw), y, Math.round(hw * 2), 1, col);
        pG.px(Math.round(rc - hw), y, C.roadEdge); pG.px(Math.round(rc + hw) - 1, y, C.roadEdge);
        if (y > gy + 3) { pG.px(Math.round(rc - hw * 0.42), y, C.rut); pG.px(Math.round(rc + hw * 0.38), y, C.rut); if (k > 0.4) { pG.px(Math.round(rc - hw * 0.42) + 1, y, C.rut); pG.px(Math.round(rc + hw * 0.38) + 1, y, C.rut); } }
      }
      // clumps of dry grass, with long shadows toward us
      const clumps = [];
      for (let i = 0; i < (tall ? 18 : 26); i++) {
        const y = Math.round(gy + 8 + Math.pow(RG(), 0.8) * (D - 14));
        const x = Math.round(RG() * W);
        if (Math.abs(x - roadAt(y)) < 12 + ((y - gy) / D) * 46) continue;
        clumps.push([x, y, 1 + Math.round(((y - gy) / D) * 3)]);
      }
      // shadows (wall + towers + army) as a mask, then tinted
      const sm = new Uint8Array(W * h);
      const sx = -0.42, sy = 0.56;
      for (let x = 0; x < W - 1; x++) {
        const H0 = prof[x], H1 = prof[x + 1];
        if (!H0 && !H1) continue;
        pG.poly([[x, gy], [x + 1, gy], [x + 1 + sx * H1, gy + sy * H1], [x + sx * H0, gy + sy * H0]], null, { rec: sm });
      }
      for (const [x, y, r] of clumps) pG.poly([[x - r, y], [x + r, y], [x + r - 2 - r * 2, y + 1 + r * 0.6], [x - r - 3 - r * 2, y + 1 + r * 0.6]], null, { rec: sm });
      // the bar of sunlight through the open gate cuts the shadow
      const bm = new Uint8Array(W * h);
      const bl = gh * 1.5;
      pG.poly([[g0 + 2, gy + 1], [g0 + gw - 2, gy + 1], [g0 + gw - 4 + sx * bl, gy + 1 + sy * bl], [g0 + 1 + sx * bl, gy + 1 + sy * bl]], null, { rec: bm });
      for (let i = 0; i < sm.length; i++) if (bm[i]) sm[i] = 0;
      // penumbra edge
      for (let y = 1; y < h - 1; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (sm[i] === 1 && (!sm[i + W] || !sm[i - 1])) sm[i] = 2; }
      tintMask(pG, sm, C.shadowTo, 0.5, 0.32);
      tintMask(pG, bm, C.beam, 0.34);
      st.beam = { x0: g0 + 2, x1: g0 + gw - 2, y: gy + 1, sx, sy, len: bl };
      // grass clumps on top of their shadows
      for (const [x, y, r] of clumps) {
        pG.ellipse(x, y, r + 1, r * 0.5 + 0.6, '#7a4650', { pat: (xx, yy) => yy <= y });
        const n = 2 + r;
        for (let b = 0; b < n; b++) {
          const bx = x - r + Math.round((b * 2 * r) / Math.max(1, n - 1));
          const hgt = 2 + r + ((b * 5 + x) % 3);
          const lean = Math.round((bx - x) * 0.5);
          pG.line(bx, y - 1, bx + lean, y - hgt, '#6a3a48');
          pG.px(bx + lean, y - hgt, b === n - 1 ? '#ffe6a8' : '#f2b878');
        }
      }
      st.ground = pG.canvas();

      /* ---------- the halted army in its dust ---------- */
      const ds = tall ? 0.74 : 1;
      const ax = tall ? cx - 30 : cx - Math.min(108, Math.round(w * 0.26));
      const ag = gy + Math.round(D * (tall ? 0.34 : 0.4));
      st.ag = ag;
      const pD = new K.Painter(W, h);
      const dB = (list) => list.filter(([dx]) => !tall || dx < 0).map(([dx, dy, r]) => [ax + dx * ds, ag + dy * ds, r * ds]);
      const dustBlobs = dB([
        [-124, -8, 24], [-88, -10, 25], [-52, -10, 22], [-18, -8, 18], [12, -6, 12],
        [-116, -36, 24], [-80, -34, 22], [-46, -26, 16],
        [-122, -62, 20], [-92, -60, 17], [-64, -48, 12],
        [-126, -86, 14], [-102, -82, 11],
      ]);
      // a low bank of dust behind the whole host, so the spears read against it
      const aR0 = tall ? cx - 26 : cx - Math.min(112, Math.round(w * 0.23));
      for (let x = ax, i = 0; x < aR0 + 6; x += 11, i++) dustBlobs.push([x, ag - 16 - (i % 2) * 3, 10 + (i % 3) * 2.5]);
      billow(pD, dustBlobs, C.dust, [1, -1], ag - 2, { offs: [0, 2, 5, 9, 14], sy: 0.62 });
      st.dust = pD.canvas();
      st.puffs = [];
      const PR = PX.rng(77);
      // boiling crowns along the top of the column
      for (const [x, y, r] of dustBlobs) if (y < ag - 50 * ds) st.puffs.push({ x: x + r * 0.35, y: y - r * 0.5, r: r * 0.42, ph: PR() * 6 });
      st.rising = new PX.Particles(12);
      st.dustSrc = { x0: ax - 120 * ds, x1: ax - 60 * ds, y: ag - 50 * ds };

      const pR = new K.Painter(W, h);
      const aL = -6, aR = aR0;
      st.tips = []; st.flags = [];
      const sprite = (rows, x, y, map) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (map[row[i]]) pR.px(x + i, y + j, map[row[i]]); });
      const hash = (n) => { n = Math.imul(n + 7919, 2654435761) >>> 0; return (((n ^ (n >>> 13)) >>> 0) % 1000) / 1000; };
      // a deep formation: ranks step back (lighter, hazier) behind the dark front rank
      const rowCols = ['#5e3a5a', '#46284a', '#3a2142', '#321b3a', '#2c1834', '#2c1834', '#2a1530'];
      const formation = (x0, x1, yb, i, flagCols) => {
        const rows = rowCols.length;
        for (let r = 0; r < rows; r++) {
          const y = yb - (rows - 1 - r) * 2;
          const a = x0 + Math.round(hash(r * 7 + i) * 6), b = x1 - Math.round(hash(r * 11 + i) * 6);
          const col = rowCols[r];
          pR.rect(a, y - 2, b - a, 3, col);
          for (let x = a; x < b; x++) if (hash(x * 3 + r * 31 + i) < 0.7) pR.px(x, y - 3, col);
          // the rearmost helmets catch the light from behind
          if (r === 0) for (let x = a; x < b; x += 3) if (hash(x * 7 + i) < 0.5) pR.px(x, y - 3, '#e8a476');
        }
        const top = yb - (rows - 1) * 2 - 3;
        for (let x = x0 + 2; x < x1 - 2; x += 2 + Math.floor(hash(x * 11 + i) * 2)) {
          const len = 6 + Math.round(hash(x * 13 + i) * 5), lean = hash(x * 17 + i) < 0.18 ? -1 : 0;
          const y0 = top + Math.round(hash(x * 19) * 3);
          pR.line(x, y0, x + lean, y0 - len, hash(x * 23) < 0.5 ? '#3a2040' : '#4a2c4c');
          pR.px(x + lean, y0 - len - 1, C.tip);
          st.tips.push([x + lean, y0 - len - 1]);
        }
        for (let x = x0 + 2; x < x1; x++) if (hash(x * 37 + i) < 0.55) pR.px(x, yb + 1, rowCols[rows - 1]);
        for (let x = x0 + 5, k = 0; x < x1 - 3; x += 15 + Math.floor(hash(x + i) * 7), k++) {
          const ph = top - 15 - Math.round(hash(x * 29) * 5);
          st.flags.push({ x, y: ph, col: flagCols[k % flagCols.length], ph: x * 0.31, poleH: top - ph + 2, w: 6 + (k % 2), h: 5 });
        }
      };
      const split = (x0, x1, n, gap) => { const out = [], bw = (x1 - x0 - gap * (n - 1)) / n; for (let i = 0; i < n; i++) out.push([Math.round(x0 + i * (bw + gap)), Math.round(x0 + i * (bw + gap) + bw)]); return out; };
      const nB = tall ? 2 : 3;
      const fc = ['#3d3466', '#2a1e2e', '#5a4a86', '#b8322c', '#3d3466', '#e0a040'];
      split(aL, aR, nB, 4).forEach(([a, b], i) => formation(a, b, ag - [5, 0, 3][i % 3], i, fc.slice(i).concat(fc.slice(0, i))));
      pR.rect(aL, ag + 2, aR - aL - 2, 1, '#9a5a66');
      pR.rect(aL - 3, ag + 3, aR - aL - 6, 1, '#b07068');
      // cavalry ahead of the right wing, and the commander's canopied chariot
      const D5 = { k: '#3c2242', r: '#3c2242', g: '#ffd690' };
      const horse = ['.....rg.....', '....rrr.....', '.....r...k..', '.....r..kkk.', '.kkkkkkkk.kk', 'kkkkkkkkk...', '.kkkkkkk....', '.k.k...k.k..', '.k.k...k.k..', '.k..k..k..k.'];
      (tall ? [[aL + 30, ag + 1]] : [[aR + 1, ag - 7], [aL + 46, ag + 2], [aL + 84, ag + 3]]).forEach(([x, y]) => sprite(horse, x, y, D5));
      const chx = aR + (tall ? 14 : 26), chy = ag + 1;
      for (let a = 0; a < 16; a++) pR.px(Math.round(chx - 2 + Math.cos((a / 16) * PX.TAU) * 3), Math.round(chy - 2 + Math.sin((a / 16) * PX.TAU) * 3), '#3c2242');
      pR.px(chx - 2, chy - 2, '#3c2242');
      pR.rect(chx - 5, chy - 6, 8, 3, '#3c2242');
      pR.rect(chx - 3, chy - 10, 2, 4, '#3c2242'); pR.px(chx - 3, chy - 11, '#3c2242'); pR.px(chx - 2, chy - 11, '#ffd690');
      pR.rect(chx - 1, chy - 15, 1, 6, '#3c2242');
      pR.ellipse(chx - 1, chy - 15, 6, 2.6, '#b8322c', { pat: (xx, yy) => yy <= chy - 15 });
      pR.rect(chx - 7, chy - 15, 13, 1, '#f0b060');
      pR.px(chx + 3, chy - 17, '#ff9a5a'); pR.px(chx + 4, chy - 16, '#ffd690');
      sprite(['.........k..', '........kkk.', '.kkkkkkkk.kk', 'kkkkkkkkk...', '.kkkkkkk....', '.k.k...k.k..', '.k.k...k.k..', '.k..k..k..k.'], chx + 2, chy - 7, D5);
      pR.rect(chx - 8, chy + 1, 18, 1, '#b07068');
      st.flags.push({ x: chx - 8, y: chy - 30, col: '#2a1e2e', ph: 0.4, poleH: 30, big: 1 });
      // low dust at the feet, broken
      st.army = pR.canvas();

      /* ---------- foreground banks (screen coords + margin) ---------- */
      const M = 10, pK = new K.Painter(w + M * 2, h);
      const bank = (pts, side) => {
        const sp = K.spline(pts.map(([x, y]) => [x + M, y]), 6);
        const poly = [...sp, side < 0 ? [-2, h + 2] : [w + M * 2 + 2, h + 2]];
        if (side < 0) poly.push([-2, h + 2]);
        const m = new Uint8Array(pK.w * h);
        pK.poly(poly, C.bank.base, { rec: m });
        pK.poly([...sp, ...sp.map(([x, y]) => [x, y + 4]).reverse()], C.bank.mid, { clip: m });
        for (let i = 3; i < sp.length - 3; i += 6) {
          const [px, py] = sp[i];
          pK.poly([[px, py + 3], [px + 7, py + 3], [px + 3, py + 12]], side > 0 ? C.bank.lit : C.bank.mid, { clip: m });
        }
        for (const [x, y] of sp) pK.px(Math.round(x), Math.round(y), C.bank.rim, { clip: m });
        return (x) => { x = Math.round(x + M); for (let y = 0; y < h; y++) if (m[y * pK.w + x]) return y; return h; };
      };
      const lb = tall ? 0.55 : 1;
      const bh = tall ? 1.7 : 1;
      const leftTop = bank([[-12, h - 30 * bh], [20 * lb, h - 27 * bh], [50 * lb, h - 20 * bh], [86 * lb, h - 13 * bh], [120 * lb, h - 6 * bh], [160 * lb, h + 4]], -1);
      const rightTop = bank([[w + 12, h - 44 * bh], [w - 22 * lb, h - 40 * bh], [w - 54 * lb, h - 30 * bh], [w - 88 * lb, h - 20 * bh], [w - 124 * lb, h - 10 * bh], [w - 170 * lb, h + 4]], 1);
      // a windswept pine on the right bank, rimmed by the sun behind it
      const pine = (bx, by, sc) => {
        const P = C.pine;
        const trunk = K.spline([[bx, by + 2], [bx - 3 * sc, by - 10 * sc], [bx + 1 * sc, by - 20 * sc], [bx - 6 * sc, by - 30 * sc], [bx - 15 * sc, by - 36 * sc]], 10);
        const pads = [[-17, -36, 10, 3.2], [-1, -40, 8, 3], [-30, -29, 8, 2.8], [6, -27, 9, 3], [-12, -22, 7, 2.6], [10, -14, 6, 2.4]].map(([x, y, rx, ry]) => [bx + x * sc, by + y * sc, rx * sc, Math.max(1.6, ry * sc)]);
        for (const [px, py] of pads) {
          let best = trunk[0];
          for (const q of trunk) if (Math.hypot(q[0] - px, q[1] - py) < Math.hypot(best[0] - px, best[1] - py)) best = q;
          pK.line(best[0], best[1], px, py + 1, P.trunk);
          pK.line(best[0], best[1] + 1, px, py + 2, P.trunk);
        }
        trunk.forEach(([x, y], i) => { const t = Math.max(1, 3.4 * sc * (1 - (i / trunk.length) * 0.75)); pK.rect(x - t / 2, y, t, 2, P.trunk); if (t > 1.5) pK.px(Math.round(x + t / 2 - 1), y, P.bark); });
        for (const [px, py, rx, ry] of pads) {
          const m = new Uint8Array(pK.w * pK.h);
          const lobes = [[0, 0, rx, ry * 1.3], [-rx * 0.45, ry * 0.5, rx * 0.6, ry * 1.2], [rx * 0.4, ry * 0.4, rx * 0.65, ry * 1.1], [-rx * 0.1, -ry * 0.7, rx * 0.5, ry]];
          for (const [a, b, ex, ey] of lobes) pK.ellipse(px + a, py + b, ex, ey, P.hi, { rec: m });
          for (const [a, b, ex, ey] of lobes) pK.ellipse(px + a - 1, py + b + 1, ex, ey, P.leaf, { clip: m });
          for (const [a, b, ex, ey] of lobes) pK.ellipse(px + a - 1.5, py + b + 2 + ey * 0.4, ex, ey, P.dark, { clip: m });
        }
      };
      const ptx = w - (tall ? 22 : 34);
      pine(ptx + M, rightTop(ptx) + 1, tall ? 0.75 : w < 420 ? 0.85 : 1);
      // a pair of Han stone que flanking the road, close to us and backlit
      const QP = { tile: '#35233a', tileDark: '#2a1b30', tileLit: '#4e3648', eave: '#1e1426', endTile: '#6a4a5a', ridge: '#1e1426', rim: '#ffcf86', rimDim: '#8a5a5a' };
      const Q = { base: '#3e2434', mid: '#4e2e3c', line: '#2e1a28', lit: '#d48e60', rim: '#ffd690' };
      const block = (x, by, bw, bh) => {
        x = Math.round(x); const L = Math.round(x - bw / 2);
        pK.rect(L, by - bh, bw, bh, Q.base);
        pK.rect(L, by - bh, bw, 2, Q.mid);
        for (let y = by - bh + 5; y < by - 2; y += 6) pK.rect(L, y, bw, 1, Q.line);
        pK.rect(L + bw - 1, by - bh, 1, bh, Q.lit);
        pK.rect(L, by - bh - 1, bw, 1, Q.rim);
        return L;
      };
      const que = (qx, by, sc, side) => {
        const sw = Math.round(10 * sc), sh = Math.round(30 * sc);
        const subx = qx + side * Math.round(10 * sc), subH = Math.round(17 * sc);
        block(subx, by, Math.round(8 * sc), subH);
        hipRoof(pK, subx, by - subH - 1, Math.round(6 * sc), Math.round(4 * sc), 1, QP);
        pK.rect(Math.round(qx - sw / 2) - 2, by - 3, sw + 4, 3, Q.mid);
        pK.rect(Math.round(qx - sw / 2) - 2, by - 3, sw + 4, 1, Q.rim);
        block(qx, by - 3, sw, sh);
        // the imitation-timber bracket zone under the cap
        const bz = by - 3 - sh;
        pK.rect(Math.round(qx - sw / 2) - 1, bz - 2, sw + 2, 2, Q.mid);
        pK.rect(Math.round(qx - sw / 2) - 1, bz - 2, sw + 2, 1, Q.rim);
        for (let x = Math.round(qx - sw / 2); x < qx + sw / 2; x += 3) { pK.rect(x, bz - 4, 2, 2, Q.base); pK.px(x + 1, bz - 4, Q.lit); }
        pK.rect(Math.round(qx - sw / 2) - 2, bz - 5, sw + 4, 1, Q.line);
        hipRoof(pK, qx, bz - 5, Math.round(9 * sc), Math.round(6 * sc), Math.round(3 * sc), QP);
      };
      const qo = tall ? 62 : 86, qsc = tall ? 0.8 : 1;
      st.bankCv = pK.canvas(); st.M = M;
      st.blades = [];
      const BR = PX.rng(5);
      for (let x = -4; x < w + 4; x += 6 + Math.floor(BR() * 9)) {
        const top = Math.min(leftTop(x), rightTop(x));
        if (top >= h - 3) continue;
        const n = 3 + Math.floor(BR() * 4), ph = BR() * 6, tl = 4 + Math.round(BR() * (tall ? 5 : 8));
        for (let k = 0; k < n; k++) st.blades.push({ x: x + k * 1 - (n >> 1), y: top + 1, len: Math.max(2, tl - Math.abs(k - (n >> 1)) * 2 + (k % 2)), ph, lean: (k - n / 2) * 0.7 });
      }
      st.edge = PX.silhouette(w, { color: s.ground, base: 3, amp: 2, freq: 0.06, seed: 31, tufts: 0.35, tuftH: 6 });

      /* ---------- life ---------- */
      st.flock = { x: w * 0.7, y: Math.max(14, Math.round(hy - (tall ? 120 : 96))), v: 5 };
      for (const c of st.clouds) c.y = Math.max(6, c.y);
      st.crowC = { x: cx, y: st.towerTop - 18 };
      st.motes = [];
      const MR = PX.rng(8);
      for (let i = 0; i < 22; i++) st.motes.push({ x: MR() * w, y: gy + 5 + MR() * (D - 12), v: 1 + MR() * 3, ph: MR() * 6 });
      st.sweep = [{ x: cx - 9, y: gy + 7, ph: 0 }, { x: cx + 8, y: gy + 4, ph: 1.7 }];
    },

    frame(s, t, dt) {
      const { ctx, w, h, st } = s;
      const pad = st.pad;
      const sc = s.scroll || 0;
      const par = (q) => Math.round(-pad - s.mx * pad * q);
      const fill = (c) => (ctx.fillStyle = c);

      ctx.drawImage(st.sky, par(0.04), 0);
      // cumulus drift
      for (const c of st.clouds) {
        const span = w + c.cv.width + 60;
        const x = ((c.x + t * c.v) % span + span) % span - c.cv.width - 30;
        ctx.drawImage(c.cv, Math.round(x + par(0.08) + pad), c.y);
      }
      // geese far off
      const f = st.flock;
      f.x -= f.v * dt;
      if (f.x < -80) f.x = w + 60;
      for (let i = 0; i < 7; i++) {
        const sd = i % 2 ? 1 : -1, q = Math.ceil(i / 2);
        PX.bird(ctx, f.x + q * 5, f.y + sd * q * 2, Math.floor(t * 5 + i * 0.8), C.goose, false);
      }
      ctx.drawImage(st.rA, par(0.1), Math.round(sc * 6));
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = 0.075 + Math.sin(t * 0.45 + i * 0.5) * 0.025;
        ctx.drawImage(st.rays[i], par(0.04), 0);
      }
      ctx.globalAlpha = 0.12 + Math.sin(t * 0.45 + 1) * 0.04;
      ctx.drawImage(st.raysNear, par(0.04), 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(st.rB, par(0.16), Math.round(sc * 4));
      ctx.drawImage(st.rC, par(0.24), Math.round(sc * 3));
      ctx.drawImage(st.inner, par(0.34), Math.round(sc * 2));

      // ground and the city front move together
      const gx = par(0.45), gyo = Math.round(sc * 1);
      ctx.drawImage(st.ground, gx, gyo);
      ctx.drawImage(st.front, gx, gyo);
      // limp banners, stirring at the hem — backlit cloth glows
      for (const b of st.banners) {
        const bx = b.x + gx, by = b.y + gyo, hh = b.big ? 12 : 9, ww = b.big ? 4 : 3;
        fill('#2a1a2a'); ctx.fillRect(bx, by - 2, 1, (b.big ? 22 : 18) + 2); ctx.fillRect(bx, by, ww + 2, 1);
        fill('#ffd690'); ctx.fillRect(bx, by - 3, 1, 1);
        for (let k = 0; k < hh; k++) {
          const d = Math.round(Math.sin(t * 0.9 + b.ph + k * 0.25) * (k / hh) * 1.3 + Math.sin(t * 2.3 + b.ph) * (k / hh) * 0.4);
          const notch = k >= hh - 2;
          for (let i = 0; i < ww; i++) {
            if (notch && i === Math.floor(ww / 2) && k === hh - 1) continue;
            if (notch && k === hh - 1 && ww === 3 && i === 1) continue;
            fill(i === 0 ? C.banner[0] : i === ww - 1 ? C.banner[2] : C.banner[1]);
            ctx.fillRect(bx + 1 + i + d, by + 1 + k, 1, 1);
          }
        }
        fill(C.banner[3]); ctx.fillRect(bx + 1, by + 1, ww, 1);
      }
      // the qin player on the balcony, and the incense
      {
        const P = st.player, px = P.x + gx, py = P.y + gyo;
        // two attendant boys stand either side, silhouetted in the open bay
        fill(C.figure);
        for (const [k, ax0] of st.attend.entries()) {
          const x = ax0 + gx;
          ctx.fillRect(x, py - 11, 2, 2); ctx.fillRect(x - 1 + k, py - 12, 2, 1);
          ctx.fillRect(x - 1, py - 9, 4, 4); ctx.fillRect(x - 1, py - 5, 3, 4);
          if (k === 0) { ctx.fillRect(x + 3, py - 12, 1, 7); } else { ctx.fillRect(x - 2, py - 10, 1, 5); ctx.fillRect(x - 3, py - 11, 2, 1); }
        }
        // the strategist: headscarf, wide sleeves, seated behind the qin
        ctx.fillRect(px, py - 14, 3, 1); ctx.fillRect(px + 1, py - 15, 1, 1);
        ctx.fillRect(px, py - 13, 3, 3);
        ctx.fillRect(px - 1, py - 10, 5, 1);
        ctx.fillRect(px - 2, py - 9, 7, 3);
        ctx.fillRect(px - 2, py - 8, 7, 2);
        ctx.fillRect(px - 3, py - 5, 9, 3);
        fill('#ffd690'); ctx.fillRect(px + 2, py - 13, 1, 1); ctx.fillRect(px + 4, py - 9, 1, 1);
        // the qin, long and low, played with small hand movements
        fill('#5a2a2a'); ctx.fillRect(px - 4, py - 6, 11, 1);
        fill('#e8a060'); ctx.fillRect(px - 4, py - 7, 11, 1);
        fill('#fff0c0'); ctx.fillRect(px + 5, py - 7, 1, 1);
        const hand = Math.floor(t * 3.2) % 4;
        fill(C.figure); ctx.fillRect(px - 2 + [0, 2, 1, 3][hand], py - 8, 1, 1); ctx.fillRect(px + 3 + [1, 0, 2, 0][hand], py - 8, 1, 1);
        // front balustrade
        const R = st.rail;
        fill(C.tw.railDk); ctx.fillRect(R.x0 + gx, R.y + 2 + gyo, R.x1 - R.x0, 1);
        fill(C.tw.rail); ctx.fillRect(R.x0 + gx, R.y + gyo, R.x1 - R.x0, 1);
        for (let x = R.x0; x <= R.x1; x += 3) ctx.fillRect(x + gx, R.y + 1 + gyo, 1, 1);
        fill('#ffe2a0'); ctx.fillRect(R.x1 - 12 + gx, R.y + gyo, 12, 1);
        // incense burner and its thread of smoke
        const I = st.incense, ix = I.x + gx, iy = I.y + gyo;
        fill('#3a2030'); ctx.fillRect(ix - 1, iy - 1, 3, 2); ctx.fillRect(ix - 1, iy + 1, 1, 1); ctx.fillRect(ix + 1, iy + 1, 1, 1);
        fill('#f0a050'); ctx.fillRect(ix, iy - 2, 1, 1);
        fill('#c8a2b0');
        for (let k = 0; k < 13; k++) {
          if (((k + t * 6) % 7) < 1.2) continue;
          ctx.globalAlpha = k < 5 ? 0.9 : k < 9 ? 0.6 : 0.3;
          const x = ix + Math.sin(k * 0.45 - t * 1.4) * Math.min(2.5, k * 0.25) + k * 0.12;
          ctx.fillRect(Math.round(x), iy - 3 - k, 1, 1);
        }
        ctx.globalAlpha = 1;
      }
      // sweepers in the bar of light
      for (const sw of st.sweep) {
        const x = sw.x + gx, y = sw.y + gyo, fr = Math.floor(t * 1.6 + sw.ph) % 2;
        fill('rgba(92,52,92,0.45)'); ctx.fillRect(x - 5, y + 1, 5, 1); ctx.fillRect(x - 8, y + 2, 4, 1);
        fill(C.figure);
        ctx.fillRect(x, y - 6, 2, 2); ctx.fillRect(x - 1 + fr, y - 4, 3, 2); ctx.fillRect(x, y - 2, 2, 2);
        fill('#ffd690'); ctx.fillRect(x + 1, y - 6, 1, 1);
        fill('#6a3a3a');
        const bx = x - 2 - fr * 2;
        for (let k = 0; k < 4; k++) ctx.fillRect(Math.round(x + (bx - x) * (k / 3)), y - 3 + k, 1, 1);
        fill('#c89050'); ctx.fillRect(bx - 1, y, 3, 1);
        if (fr) { fill('rgba(250,210,140,0.7)'); ctx.fillRect(bx - 3, y - 1, 1, 1); ctx.fillRect(bx - 4, y, 1, 1); }
      }
      // motes in the gate light
      const B = st.beam;
      fill('#fff0c0');
      for (let i = 0; i < 9; i++) {
        const k = ((t * 0.08 + i / 9) % 1);
        const mx = B.x0 + (B.x1 - B.x0) * ((i * 0.37) % 1) + B.sx * B.len * k + Math.sin(t + i) * 1.5;
        const my = B.y - 8 + (B.sy * B.len + 8) * k;
        if (Math.sin(t * 3 + i * 2) > -0.2) ctx.fillRect(Math.round(mx + gx), Math.round(my + gyo), 1, 1);
      }
      // crows wheeling over the gate tower
      const cc = st.crowC;
      for (let i = 0; i < 5; i++) {
        const a = t * 0.38 + i * 1.256 + Math.sin(i * 3) * 0.4;
        const rr = 24 + (i % 3) * 7;
        PX.bird(ctx, cc.x + gx + Math.cos(a) * rr, cc.y + gyo + Math.sin(a) * rr * 0.28 - (i % 2) * 6, Math.floor(t * 5 + i), C.crow, false);
      }

      // the halted army in its dust
      const ax = par(0.55), ay = Math.round(sc * 0.5);
      ctx.drawImage(st.dust, ax, ay);
      for (const p of st.puffs) {
        const r = p.r + Math.sin(t * 0.55 + p.ph) * 1.4;
        const x = p.x + ax + Math.sin(t * 0.3 + p.ph) * 1.2, y = p.y + ay + Math.cos(t * 0.4 + p.ph) * 0.8;
        fill(C.dust[0]); PX.disc(ctx, x, y, r);
        fill(C.dust[1]); PX.disc(ctx, x - 1.3, y + 1.3, r);
        fill(C.dust[2]); PX.disc(ctx, x - 3, y + 3, r * 0.9);
      }
      // churn: puffs boil up from the ranks and fade high in the column
      const src = st.dustSrc;
      if (Math.random() < dt * 1.1) st.rising.add({ x: src.x0 + Math.random() * (src.x1 - src.x0), y: src.y, vx: -1.5 - Math.random(), vy: -2.6 - Math.random() * 1.5, life: 16, max: 16, r0: 1 + Math.random() * 2 });
      st.rising.step(dt);
      for (const q of st.rising.p) {
        const k = 1 - q.life / q.max;
        const r = q.r0 + Math.sin(k * Math.PI) * 5;
        const x = q.x + ax, y = q.y + ay;
        fill(C.dust[0]); PX.disc(ctx, x, y, r);
        fill(C.dust[1]); PX.disc(ctx, x - 1.2, y + 1.2, r);
        fill(C.dust[2]); PX.disc(ctx, x - 2.8, y + 2.8, r * 0.85);
      }
      ctx.globalAlpha = 1;
      ctx.drawImage(st.army, ax, ay);
      for (const fl of st.flags) PX.flag(ctx, fl.x + ax, fl.y + ay, fl.big ? 7 : fl.w || 5, fl.big ? 5 : fl.h || 4, t, fl.col, { pole: '#2a1a2a', poleH: fl.poleH, dir: -1, speed: 4, phase: fl.ph, edge: '#f0b060', tail: !!fl.big });
      // spear glints
      for (let i = 0; i < st.tips.length; i++) {
        const v = Math.sin(t * 2.1 + i * 2.399) * Math.sin(t * 0.7 + i * 0.71);
        if (v < 0.82) continue;
        const [tx, ty] = st.tips[i];
        fill('#fffbe6'); ctx.fillRect(tx + ax, ty + ay, 1, 1);
        if (v > 0.93) { fill('rgba(255,240,190,0.8)'); ctx.fillRect(tx + ax - 1, ty + ay, 3, 1); ctx.fillRect(tx + ax, ty + ay - 1, 1, 3); }
      }
      // dust motes drifting across the plain on the wind
      for (const m of st.motes) {
        m.x -= m.v * dt;
        if (m.x < -4) m.x = w + 4;
        if (Math.sin(t * 2 + m.ph) > 0.1) { fill(m.v > 2.5 ? '#fff0c0' : '#f8c890'); ctx.fillRect(Math.round(m.x), Math.round(m.y + Math.sin(t + m.ph) * 2), 1, 1); }
      }

      // foreground banks with grass swaying against the light
      const fxo = Math.round(-st.M - s.mx * 4), fyo = Math.round(-sc * 8);
      ctx.drawImage(st.bankCv, fxo, fyo);
      for (const b of st.blades) {
        const sway = Math.sin(t * 1.3 + b.ph + b.x * 0.05) * 1.6 + b.lean;
        for (let k = 0; k < b.len; k++) {
          const q = k / b.len;
          fill(k === b.len - 1 ? C.bank.tip : C.bank.blade);
          ctx.fillRect(Math.round(b.x + st.M + fxo + sway * q * q), b.y + fyo - k, 1, 1);
        }
      }
      ctx.drawImage(st.edge, 0, h - st.edge.height);
    },
  });
})();
