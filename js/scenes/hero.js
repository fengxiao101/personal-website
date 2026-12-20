/* =====================================================================
   HERO — 滾滾長江東逝水 · The Long River at dawn (title screen)
   The sun rises out of the far end of a Yangtze gorge. Layer on layer
   of karst towers recede into gold haze with seas of cloud between
   them; we look east, and the river runs away from us into the light
   (the Yangtze flows east: 滾滾長江東逝水). On a commanding
   rock, centre-right, a Han citadel catches the first light: a terrace
   of rammed earth, a double-eaved hall with lit lattices, paired que,
   a tall timber watchtower, walls stepping down to a water gate, and a
   great wall striding off along the ridges. A dark cliff in shadow
   frames the left (where the title sits); a plum branch in blossom
   hangs from the top-right corner.
   Key light: the rising sun, low in the gorge, left of the citadel —
   everything is backlit: faces toward us in cool shadow, every edge
   that turns toward the sun rimmed in gold.
   ===================================================================== */
(function () {
  const K = PX.K;
  const C = {
    sky: ['#0f1430', '#131938', '#181f41', '#1e264b', '#252d55', '#2e345e', '#393b66', '#46426d', '#554972', '#675076', '#7c5878', '#936179', '#ab6b79', '#c27778', '#d58676', '#e39977', '#eeae7b', '#f5c483', '#fad692', '#fde6ae'],
    halo: '#ffe8b8',
    sun: ['#ffd89a', '#fff0c6', '#fffbea'],
    streakFar: ['#6c4c78', '#b06a7c'], streakNear: ['#e0907c', '#ffe0a8'],
    cumulus: ['#ffdcaa', '#f0a587', '#bf7182', '#7a4f74'],
    cumulusHi: ['#d8a0b0', '#9c6c94', '#6c4c7c', '#4a3864'],
    A: { base: '#e7ae90', lit: '#f5c69c', rim: '#ffe7ba', shadow: '#dba187', tree: '#d49a88' },
    B: { base: '#c48b8e', lit: '#dda392', rim: '#ffd9a6', shadow: '#b37e89', stroke: '#ad7888', tree: '#a87482' },
    Cc: { base: '#86698c', lit: '#ad8492', litHi: '#d8a296', rim: '#ffd0a0', shadow: '#715c84', stroke: '#6a5680', tree: '#5a4c70', treeHi: '#c79a92' },
    D: { base: '#47446d', lit: '#8c6479', litHi: '#d08a7e', rim: '#ffc890', shadow: '#363862', stroke: '#3a3660', ledge: '#7a6082', tree: '#263a40', treeHi: '#7f9a74' },
    mistA: '#f8d0a0', mistB: '#e8b597', mistC: '#b08c9c', mistD: '#6e5c80',
    sea: ['#ffe6c0', '#f7c6a6', '#e0a49c'],
    seaB: ['#f4c2a4', '#d79c98', '#b58690'],
    fall: ['#fff6e6', '#f2d2c4', '#c4a0b4'],
    arch: {
      stone: '#55486a', stoneLit: '#f2b886', col: '#8e2a36', colLit: '#e66a48', plaster: '#6c5a78', plasterLo: '#5e4e6e', plasterDk: '#3c3050', plasterLit: '#efbb92',
      beam: '#241c32', bracket: '#a8664c', bracketLit: '#f0a464', lat: '#3a2234', latGlow: '#ffd27e',
      glow: ['#fff1c2', '#ffd88e', '#f2b46c'],
      tile: '#3c3656', tileDark: '#2c2644', tileLit: '#5e5478', eave: '#1e1830', endTile: '#6e6488', ridge: '#191428', rim: '#ffcf96', rimDim: '#9c7890',
      rail: '#c8907a', railDk: '#3a2c48',
    },
    earth: { face: '#5e4662', faceLo: '#544060', strata: '#4c3a58', lip: '#7c5a6a', top: '#f6bc88', lit: '#b9806e', litHi: '#f0a878' },
    wallPal: { face: '#7a5a6e', top: '#ffcf9a', merlon: '#5a4462', merlonLit: '#ffd8a6', band: '#6c4e66' },
    gwall: { face: '#9a7488', top: '#ffd6a6', merlon: '#82647c', merlonLit: '#ffe2b8', band: '#8a6a80' },
    pine: { trunk: '#1c1828', bark: '#5c4050', hi: '#8c8a78', leaf: '#34404e', dark: '#22283a' },
    cliff: { base: '#1a1930', mid: '#201e37', face: '#25223f', lit: '#302a4a', litHi: '#433558', rim: '#d9876e', rimHi: '#ffc28a', crack: '#131226', moss: '#28303e', mossHi: '#47504e' },
    fgPine: { trunk: '#14131f', bark: '#3a2a3a', hi: '#5a6458', leaf: '#232d36', dark: '#161b26' },
    branch: ['#1e121a', '#4e2c3a', '#7a4a52'], blossom: ['#b2425e', '#f08aa0', '#ffc8d4', '#fff4f4'],
    sail: ['#3a2638', '#583448', '#e9946a', '#ffd09a'], hull: '#181324', hullRim: '#f0a070',
    water: '#7080b0',
    banner: ['#c8372d', '#e8b44a', '#2e2a4a'],
    goose: '#2c2140', crane: '#f6ece6', craneSh: '#a89cb4',
  };

  /* -------------------------------------------------- helpers */
  const hexRGB = (h) => PX.hex(h);
  const topOf = (m, W, H) => {
    const top = new Int16Array(W).fill(H);
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (m[y * W + x]) { top[x] = y; break; }
    return top;
  };

  /** billowing mass by layered crescents. light = direction TOWARD the light */
  function billow(P, blobs, tones, light, flatY, o = {}) {
    const m = new Uint8Array(P.w * P.h);
    for (const [x, y, r] of blobs) P.ellipse(x, y, r, r * (o.sy || 1), null, { rec: m });
    if (flatY != null) for (let y = Math.max(0, Math.ceil(flatY) + 1); y < P.h; y++) m.fill(0, y * P.w, (y + 1) * P.w);
    const offs = o.offs || [0, 1.3, 3.2, 5.6];
    tones.forEach((tone, k) => {
      const d = offs[k];
      for (const [x, y, r] of blobs) P.ellipse(x - light[0] * d, y - light[1] * d, r * (1 - k * 0.03), r * (1 - k * 0.03) * (o.sy || 1), tone, { clip: m });
    });
    return m;
  }

  /**
   * A karst tower, backlit by a sun at sunX: steep sides, a domed crown.
   * The flank toward the sun carries a lit plane and a rim; the far flank a
   * shadow plane; nearer layers get fissures and pine tufts on ledges.
   * pk: {x, H, hw, lean, sh, seed}. Returns its mask.
   */
  function karst(P, pk, base, pal, sunX, o = {}) {
    const W = P.w, HH = P.h;
    const { x, H, hw } = pk;
    const lean = pk.lean || 0, sh = pk.sh != null ? pk.sh : ((Math.sin(x * 12.9898 + H * 78.233) * 43758.5453) % 1) * 0.9;
    const R = PX.rng(pk.seed || Math.round(x * 13 + H * 7 + 3));
    const fl = pk.flat || 0; // 0 domed crown … 1 flat-topped pillar
    const ctrl = [
      [x - hw, base + 3],
      [x - hw * 0.98 + lean * 0.1, base - H * 0.3],
      [x - hw * (0.88 - sh * 0.15) + lean * 0.45, base - H * (0.62 + sh * 0.08 + fl * 0.3)],
      [x - hw * (0.62 + fl * 0.3) + lean * 0.8, base - H * (0.9 + fl * 0.08)],
      [x - hw * (0.14 + fl * 0.4) + lean, base - H],
      [x + hw * (0.3 + fl * 0.3) + lean, base - H * (0.96 + fl * 0.04)],
      [x + hw * (0.7 + fl * 0.2) + lean * 0.75, base - H * (0.8 - sh * 0.1 + fl * 0.16)],
      [x + hw * 0.93 + lean * 0.4, base - H * (0.5 + fl * 0.3)],
      [x + hw, base - H * 0.2],
      [x + hw + 1, base + 3],
    ];
    if (!o.noJitter) for (let i = 2; i < ctrl.length - 2; i++) { ctrl[i][0] += (R() - 0.5) * hw * 0.24; ctrl[i][1] += (R() - 0.5) * H * 0.07; }
    const sp = K.spline(ctrl, 6);
    sp.push([x + hw + 1, base + 30], [x - hw, base + 30]);
    const m = new Uint8Array(W * HH);
    P.poly(sp, pal.base, { rec: m });
    const sd = sunX > x + hw * 0.25 ? 1 : sunX < x - hw * 0.25 ? -1 : 0;
    const x0 = Math.max(0, Math.floor(x - hw - 4 + Math.min(0, lean))), x1 = Math.min(W - 1, Math.ceil(x + hw + 4 + Math.max(0, lean)));
    const yTop = Math.max(0, Math.floor(base - H - 2)), yBot = Math.min(HH - 1, base + 2);
    const litK = o.litK || 0.26, shK = o.shK || 0.2;
    for (let y = yTop; y <= yBot; y++) {
      let xl = -1, xr = -1;
      for (let xx = x0; xx <= x1; xx++) if (m[y * W + xx]) { if (xl < 0) xl = xx; xr = xx; }
      if (xl < 0) continue;
      const wd = xr - xl + 1, v = (y - (base - H)) / H;
      const lw = Math.max(1, Math.round(wd * litK * (0.75 + 0.25 * Math.sin(v * 3.1 + x * 0.1))));
      const sw = Math.round(wd * shK * (0.8 + 0.2 * Math.cos(v * 2.3 + x)));
      if (sd >= 0) {
        P.rect(xr - lw + 1, y, lw, 1, pal.lit, { clip: m });
        if (sw && pal.shadow) P.rect(xl, y, sw, 1, pal.shadow, { clip: m });
        if (y < base - 2 && y > 0) P.px(xr, y, pal.rim);
      }
      if (sd <= 0) {
        P.rect(xl, y, lw, 1, pal.lit, { clip: m });
        if (sw && pal.shadow && sd < 0) P.rect(xr - sw + 1, y, sw, 1, pal.shadow, { clip: m });
        if (y < base - 2 && y > 0) P.px(xl, y, pal.rim);
      }
    }
    // strata: broken horizontal ledges, lit along their lips, shadowed beneath
    if (o.ledges) {
      const R3 = PX.rng((pk.seed || 1) + 99);
      for (let y = Math.round(base - H + o.ledges * 0.7); y < base - 4; y += o.ledges + Math.round(R3() * 5)) {
        let xl = -1, xr = -1;
        for (let xx = x0; xx <= x1; xx++) if (m[y * W + xx]) { if (xl < 0) xl = xx; xr = xx; }
        if (xr - xl < 6) continue;
        let xx = xl + 1 + Math.round(R3() * 3);
        while (xx < xr - 1) {
          const run = 4 + Math.round(R3() * 11);
          for (let q = xx; q < Math.min(xr, xx + run); q++) {
            if (!m[y * W + q]) continue;
            const sunHalf = sd >= 0 ? q > (xl + xr) / 2 : q < (xl + xr) / 2;
            P.px(q, y, sunHalf ? pal.litHi || pal.rim : pal.lit);
            if (m[(y + 1) * W + q]) P.px(q, y + 1, pal.stroke || pal.shadow);
          }
          xx += run + 2 + Math.round(R3() * 7);
        }
      }
    }
    // fissures: dark grooves with a lit lip on the sunward side
    if (pal.stroke && o.fissures !== false) {
      const n = o.fissN != null ? o.fissN : Math.max(1, Math.round(hw / 8));
      for (let f = 0; f < n; f++) {
        let fx = o.flutes ? x + lean * 0.6 + (R() * 2 - 1) * hw * 0.72 : x + (R() * 1.5 - 0.75) * hw * 0.8;
        let fy = Math.round(base - H * (0.55 + R() * 0.35));
        if (o.flutes) { const xi = Math.round(fx); fy = base; for (let yy = Math.max(0, Math.floor(base - H - 2)); yy < base; yy++) if (m[yy * W + xi]) { fy = yy + 2 + Math.round(R() * 4); break; } }
        const len = o.flutes ? Math.round((base - fy) * (0.35 + R() * 0.5)) : Math.round(H * (0.22 + R() * 0.4));
        const dir = o.flutes ? 0 : R() < 0.5 ? -0.12 : 0.12;
        for (let k = 0; k < len; k++) {
          const xx = Math.round(fx), yy = fy + k;
          if (yy >= HH) break;
          const i = yy * W + xx;
          if (!m[i]) continue;
          P.px(xx, yy, pal.stroke);
          const lx = xx + (sd >= 0 ? 1 : -1);
          if (m[yy * W + lx]) P.px(lx, yy, pal.lit);
          fx += dir + Math.sin(k * 0.4 + f) * 0.15;
        }
      }
    }
    // pine tufts clinging to ledges on both flanks
    if (pal.tree && o.tufts) {
      const top = new Int16Array(W).fill(HH);
      for (let xx = x0; xx <= x1; xx++) for (let y = yTop; y <= yBot; y++) if (m[y * W + xx]) { top[xx] = y; break; }
      const nT = o.tufts;
      for (let k = 0; k < nT; k++) {
        const side = k % 2 ? 1 : -1;
        const v = 0.15 + R() * 0.55;
        const y = Math.round(base - H * (1 - v));
        let ex = -1;
        if (side > 0) { for (let xx = x1; xx >= x0; xx--) if (m[y * W + xx]) { ex = xx; break; } }
        else { for (let xx = x0; xx <= x1; xx++) if (m[y * W + xx]) { ex = xx; break; } }
        if (ex < 0) continue;
        const rx = 2 + Math.round(R() * 2);
        const lit = side === sd;
        P.ellipse(ex + side * (rx - 1), y, rx, 1.4, pal.tree);
        P.ellipse(ex + side * (rx + 1), y - 2, rx - 1, 1.2, pal.tree);
        P.rect(ex + side * (rx - 1) - rx + 1, y - 1, rx * 2 - 2, 1, lit ? pal.treeHi || pal.rim : pal.tree);
        if (lit) P.px(ex + side * (rx + 1), y - 3, pal.treeHi || pal.rim);
      }
    }
    // the crown catches the light along its sunward half
    for (let xx = x0; xx <= x1; xx++) {
      let y = -1;
      for (let yy = yTop; yy <= yBot; yy++) if (m[yy * W + xx]) { y = yy; break; }
      if (y < 1 || y > base - 3) continue;
      const crestX = x + lean - hw * 0.1;
      if ((sd >= 0 && xx >= crestX) || (sd <= 0 && xx <= crestX + hw * 0.2)) P.px(xx, y, pal.rim);
    }
    return m;
  }

  /** Han hipped roof, rim-lit from the left. (x, eaveY) = centre of the eave line. */
  function hipRoof(P, x, eaveY, eHalf, rH, rHalf, pal, o = {}) {
    x = Math.round(x); eaveY = Math.round(eaveY);
    const ry = eaveY - rH;
    const m = new Uint8Array(P.w * P.h);
    P.poly([[x - rHalf, ry], [x + rHalf + 1, ry], [x + eHalf + 1, eaveY - 1], [x - eHalf, eaveY - 1]], pal.tile, { rec: m });
    P.rect(x - eHalf - 2, ry, 2 * eHalf + 6, 1, pal.tileLit, { clip: m });
    P.rect(x - eHalf - 2, eaveY - 2, 2 * eHalf + 6, 1, pal.tileDark, { clip: m });
    for (let tx = x - eHalf + 1; tx <= x + eHalf; tx += 2) P.rect(tx, ry + 1, 1, rH, pal.tileDark, { clip: m });
    // left slope catches the sun: a lit wedge along the hip
    P.poly([[x - rHalf, ry], [x - rHalf + 2, ry], [x - eHalf + 2, eaveY - 1], [x - eHalf, eaveY - 1]], pal.tileLit, { clip: m });
    // eave fascia with end-tiles, lifted corners
    P.rect(x - eHalf - 1, eaveY - 1, 2 * eHalf + 3, 2, pal.eave);
    for (let tx = x - eHalf; tx <= x + eHalf; tx += 2) P.px(tx, eaveY - 1, pal.endTile);
    P.px(x - eHalf - 2, eaveY - 2, pal.rim); P.px(x - eHalf - 3, eaveY - 3, pal.rim);
    P.px(x + eHalf + 2, eaveY - 2, pal.eave); P.px(x + eHalf + 3, eaveY - 3, pal.eave);
    P.line(x - rHalf - 1, ry, x - eHalf - 2, eaveY - 2, pal.rim);
    P.line(x + rHalf + 1, ry, x + eHalf + 1, eaveY - 2, pal.ridge);
    if (!o.noRidge) {
      P.rect(x - rHalf - 1, ry - 2, 2 * rHalf + 3, 2, pal.ridge);
      P.rect(x - rHalf - 1, ry - 2, rHalf + 1, 1, pal.rim);
      P.rect(x, ry - 2, rHalf + 2, 1, pal.rimDim);
      for (const sdn of [-1, 1]) {
        const ex = x + sdn * (rHalf + 1) + (sdn > 0 ? 1 : 0);
        const c = sdn < 0 ? pal.rim : pal.ridge;
        P.px(ex, ry - 3, pal.ridge); P.px(ex + sdn, ry - 3, pal.ridge); P.px(ex + sdn, ry - 4, c); P.px(ex, ry - 5, c);
      }
      if (o.finial) { P.rect(x, ry - 5, 1, 3, pal.ridge); P.px(x, ry - 6, pal.rim); P.px(x - 1, ry - 4, pal.rim); }
    }
    return ry;
  }

  /** a timber storey with plaster, glowing lattices, red columns lit on their left */
  function storey(P, x, baseY, bays, bw, H, pal, o = {}) {
    const W = bays * bw, L = Math.round(x - W / 2), top = baseY - H;
    const wins = [];
    P.rect(L, top, W, H, pal.plaster);
    P.rect(L, baseY - 2, W, 2, pal.plasterLo);
    P.rect(L, top, W, 1, pal.plasterDk);
    for (let i = 0; i < bays; i++) {
      const a = L + i * bw;
      const mid = i === Math.floor(bays / 2);
      if (mid && o.door) {
        P.rect(a + 2, top + 2, bw - 2, H - 2, pal.glow[2]);
        P.rect(a + 2, top + 2, bw - 2, 1, pal.glow[0]);
        P.rect(a + 2, top + 3, bw - 2, H - 5, pal.glow[1]);
        wins.push({ x: a + 2, y: top + 3, w: bw - 2, h: H - 5, door: 1 });
      } else if (bw >= 4 && H >= 6) {
        const wy = top + 2, wh = H - 4;
        P.rect(a + 2, wy, bw - 2, wh, pal.lat);
        for (let lx = a + 2; lx < a + bw; lx += 2) for (let ly = wy; ly < wy + wh; ly += 2) P.px(lx, ly, pal.latGlow);
        wins.push({ x: a + 2, y: wy, w: bw - 2, h: wh });
      }
    }
    for (let i = 0; i <= bays; i++) {
      const cx = L + i * bw;
      P.rect(cx, top, 2, H, pal.col);
      P.px(cx, top + 1, pal.colLit); P.rect(cx, top + 2, 1, H - 3, pal.colLit);
    }
    // left end wall catches the sun
    P.rect(L - 1, top, 1, H, pal.plasterLit);
    P.rect(L - 1, top - 1, W + 3, 1, pal.beam);
    for (let bx = L; bx <= L + W; bx += Math.max(3, Math.round(bw / 2))) { P.px(bx, top - 2, pal.bracket); P.px(bx + 1, top - 2, pal.bracket); P.px(bx, top - 2, pal.bracketLit); }
    return { top: top - 2, L, R: L + W, wins };
  }

  /** a balustrade along y from x0 to x1 */
  function rail(P, x0, x1, y, pal) {
    P.rect(x0, y - 2, x1 - x0 + 1, 1, pal.rail);
    for (let x = x0; x <= x1; x += 3) P.px(x, y - 1, pal.railDk);
    P.rect(x0, y, x1 - x0 + 1, 1, pal.railDk);
  }

  /** rammed-earth terrace (台) with strata and a lit left flank and top edge */
  function terrace(P, x, base, half, hgt, pal, o = {}) {
    const bat = o.bat == null ? 0.25 : o.bat;
    const topHalf = Math.round(half - hgt * bat);
    const pts = [[x - half, base], [x - topHalf, base - hgt], [x + topHalf + 1, base - hgt], [x + half + 1, base]];
    const m = new Uint8Array(P.w * P.h);
    P.poly(pts, pal.face, { rec: m });
    P.rect(x - half, base - Math.round(hgt * 0.35), half * 2 + 2, Math.round(hgt * 0.35), pal.faceLo, { clip: m });
    for (let y = base - hgt + 3; y < base; y += 3) P.rect(x - half - 1, y, half * 2 + 3, 1, pal.strata, { clip: m });
    // the sunward flank
    P.poly([[x - half, base], [x - topHalf, base - hgt], [x - topHalf + 3, base - hgt], [x - half + 4, base]], pal.lit, { clip: m });
    P.line(x - half, base - 1, x - topHalf, base - hgt, pal.litHi, { clip: m });
    P.rect(x - topHalf, base - hgt, topHalf * 2 + 1, 1, pal.top);
    P.rect(x - topHalf, base - hgt + 1, topHalf + 1, 1, pal.lip, { clip: m });
    return { top: base - hgt, half: topHalf, m };
  }

  /** Han que (闕): rammed-earth pillar gate tower with a timber top and hipped roof */
  function que(P, x, base, wd, hgt, pal, epal) {
    x = Math.round(x);
    const h2 = Math.floor(wd / 2);
    P.rect(x - h2, base - hgt, wd, hgt, epal.face);
    P.rect(x - h2, base - hgt, 2, hgt, epal.lit);
    P.rect(x - h2, base - hgt, 1, hgt, epal.litHi);
    for (let y = base - hgt + 3; y < base; y += 3) P.rect(x - h2 + 2, y, wd - 2, 1, epal.strata);
    // timber storey + roof
    const s = storey(P, x, base - hgt, 1, wd - 2, 5, pal);
    const ry = hipRoof(P, x, s.top, h2 + 3, 3, Math.max(1, h2 - 2), pal);
    return { top: ry - 4, wins: s.wins };
  }

  /* =================================================================== */
  PX.define('hero', {
    prewarm: 3.5, // the still frame: fleet in, sword raised, the woodcutter's cup up
    pixelH: 280,
    minW: 190,
    seed: 2027,
    build(s) {
      const { w, h, st } = s;
      const tall = h > w * 0.9;
      const pad = 16, W = w + pad * 2;
      const X = (f) => pad + Math.round(w * f); // padded-layer x for a screen fraction
      const hz = tall ? Math.round(h * 0.5) : Math.round(h * 0.63);
      const sunX = tall ? X(0.32) : X(0.5);
      const sunY = hz - (tall ? 74 : 62);
      const cX = tall ? X(0.68) : X(0.72); // the citadel
      Object.assign(st, { pad, W, hz, sunX, sunY, cX, tall });
      st.windows = []; st.banners = []; st.lanterns = []; st.smokes = [];

      /* ---------------- sky ---------------- */
      const sky = new K.Painter(W, hz + 2);
      K.skyBands(sky, 0, hz + 2, C.sky, { curve: tall ? 0.9 : 1.0 });
      {
        // stepped halo: brighten the bands in flat rings (clusters stay clean)
        const D = sky.buf.img.data, to = hexRGB(C.halo);
        const rings = [[92, 0.08], [50, 0.19], [29, 0.36]];
        const R0 = rings[0][0];
        for (let y = Math.max(0, sunY - R0); y < Math.min(sky.h, sunY + R0); y++) for (let x = Math.max(0, sunX - R0 * 1.3); x < Math.min(W, sunX + R0 * 1.3); x++) {
          const d = Math.hypot((x - sunX) * 0.8, y - sunY);
          let f = 0;
          for (const [r, k] of rings) if (d <= r) f = k;
          if (!f) continue;
          const j = (y * W + Math.round(x)) * 4;
          D[j] += (to[0] - D[j]) * f; D[j + 1] += (to[1] - D[j + 1]) * f; D[j + 2] += (to[2] - D[j + 2]) * f;
        }
      }
      sky.circle(sunX, sunY, 15, C.sun[0]);
      sky.circle(sunX, sunY, 13, C.sun[1]);
      sky.circle(sunX - 1, sunY - 1, 9, C.sun[2]);
      // stratus streaks: violet up high, gilded near the sun
      const streak = (x, y, len, th) => {
        const near = Math.hypot((x - sunX) * 0.6, y - sunY) < 70;
        const [body, under] = near ? C.streakNear : C.streakFar;
        const segs = [[-len * 0.45, 0.6, 0.5], [0, 0, 0.62], [len * 0.42, -0.8, 0.45]];
        for (const [o, dy, k] of segs) sky.ellipse(x + o, y + dy, len * k, th * (0.7 + k * 0.5), body);
        for (const [o, dy, k] of segs) sky.ellipse(x + o + 3, y + dy + th * 0.55, len * k - 5, th * 0.45, under);
      };
      const streaks = tall
        ? [[-30, -150, 50, 1.6], [60, -168, 60, 2], [20, -120, 44, 1.4], [70, -96, 50, 1.4], [10, -40, 46, 1.3], [30, -22, 40, 1.1], [-40, -190, 40, 1.4]]
        : [[-150, -150, 80, 2.2], [-30, -168, 100, 2.4], [140, -150, 90, 2], [210, -122, 70, 1.6], [70, -110, 80, 1.8], [-60, -96, 60, 1.5], [40, -36, 70, 1.4], [-30, -20, 54, 1.2], [110, -18, 60, 1.1], [-220, -120, 60, 1.6]];
      for (const [dx, dy, len, th] of streaks) streak(sunX + dx, hz + dy, len, th);
      st.sky = sky.canvas();
      // god rays: wedges fanning up from the sun
      const rays = new K.Painter(W, hz);
      [[-2.72, 0.028, 0.55], [-2.18, 0.065, 1], [-1.66, 0.035, 0.8], [-1.1, 0.07, 0.95], [-0.52, 0.03, 0.5]].forEach(([a, wd, k]) => {
        const L = 380 * k;
        rays.poly([[sunX, sunY], [sunX + Math.cos(a - wd) * L, sunY + Math.sin(a - wd) * L], [sunX + Math.cos(a + wd) * L, sunY + Math.sin(a + wd) * L]], '#ffe2b0');
      });
      st.rays = rays.canvas();
      // the sunward-right rays alone, for the sunrise swell on arrival (kept off the text column)
      const raysR = new K.Painter(W, hz);
      [[-1.1, 0.07, 0.95], [-0.8, 0.025, 0.8], [-0.52, 0.03, 0.6]].forEach(([a, wd, k]) => {
        const L = 380 * k;
        raysR.poly([[sunX, sunY], [sunX + Math.cos(a - wd) * L, sunY + Math.sin(a - wd) * L], [sunX + Math.cos(a + wd) * L, sunY + Math.sin(a + wd) * L]], '#ffe6b8');
      });
      st.raysR = raysR.canvas();
      // low shafts raking across the gorge from the sun (drawn in front of the citadel rock)
      const beams = new K.Painter(W, hz + 2);
      (tall ? [[0.5, 0.05], [0.95, 0.04], [0.2, 0.03]] : [[0.05, 0.035], [0.22, 0.05], [0.42, 0.03], [-0.16, 0.03]]).forEach(([a, wd]) => {
        const L = 600;
        beams.poly([[sunX, sunY], [sunX + Math.cos(a - wd) * L, sunY + Math.sin(a - wd) * L], [sunX + Math.cos(a + wd) * L, sunY + Math.sin(a + wd) * L]], '#ffd6a0');
      });
      beams.rect(0, 0, sunX + 20, hz + 2, null, {});
      st.beams = beams.canvas();

      /* ---------------- cumulus (drifting sprites) ---------------- */
      const mkCloud = (blobs, sc, cx0, cy0, hi) => {
        const p = new K.Painter(Math.round(120 * sc), Math.round(52 * sc));
        const lx = sunX - cx0, ly = sunY - cy0, ll = Math.hypot(lx, ly) || 1;
        billow(p, blobs.map(([x, y, r]) => [p.w * 0.4 + x * sc, p.h * 0.55 + y * sc, r * sc]), hi ? C.cumulusHi : C.cumulus, [lx / ll, ly / ll], p.h * 0.55 + 4 * sc, { offs: [0, 1.2, 3, 5.4] });
        return p.canvas();
      };
      const cl = tall
        ? [[-60, -205, 1, 1.0, 1], [60, -150, 2, 0.8, 0], [-20, -110, 3, 0.7, 0]]
        : [[-230, -190, 1, 1.15, 1], [-110, -136, 2, 0.9, 0], [120, -160, 3, 0.85, 0], [250, -130, 4, 1.0, 0]];
      const blobSets = [
        [[0, 0, 9], [11, -6, 12], [25, -4, 11], [38, 1, 8], [-11, 3, 6], [48, 4, 5]],
        [[0, 0, 7], [10, -4, 9], [21, -1, 7], [-8, 2, 5]],
        [[0, 0, 6], [8, -3, 7], [17, 0, 5], [-6, 2, 4]],
        [[0, 0, 10], [13, -7, 13], [29, -5, 12], [44, 0, 9], [-12, 3, 7]],
      ];
      st.clouds = cl.map(([dx, dy, k, sc, hi], i) => ({ cv: mkCloud(blobSets[(k - 1) % 4], sc, sunX + dx, hz + dy, hi), x: sunX + dx - pad, y: hz + dy - 30 * sc, v: 0.8 + i * 0.35 }));

      /* ---------------- far ranges ---------------- */
      // A: low, pale towers right at the horizon; a notch where the sun rises
      const pA = new K.Painter(W, hz + 4);
      const kA = tall ? 1.1 : 1;
      const A = [[-330, 40, 12], [-296, 56, 10], [-262, 34, 14], [-226, 62, 10], [-196, 44, 12], [-160, 70, 9], [-130, 40, 13], [-96, 54, 10], [-64, 34, 12], [-38, 24, 10], [34, 22, 10], [58, 36, 11], [88, 58, 9], [116, 42, 12], [148, 66, 10], [180, 46, 12], [214, 60, 9], [246, 38, 13], [280, 56, 10], [316, 42, 12], [350, 60, 10]];
      for (const [dx, H, hw] of A) karst(pA, { x: sunX + dx, H: Math.round(H * kA), hw, lean: (dx > 0 ? -1 : 1) * 2 }, hz, C.A, sunX, { fissures: false });
      K.mistBand(pA, hz - 14, hz + 4, C.mistA, { a: 2, f: 0.05 });
      st.far1 = pA.canvas();
      // sea of cloud A
      const seaA = new K.Painter(W, 30);
      K.cloudSea(seaA, 8, 30, C.sea, PX.rng(5), { step: 11, r: 6, rj: 4, jit: 3 });
      st.seaA = seaA.canvas();
      // B: taller towers framing the gorge mouth
      const pB = new K.Painter(W, hz + 4);
      const kB = tall ? 1.15 : 1;
      const B = [[-300, 92, 15, 3], [-258, 70, 17], [-220, 108, 14, -3], [-180, 80, 16], [-146, 118, 13, 4], [-110, 84, 15], [-74, 66, 14], [-24, 40, 10], [28, 52, 11], [74, 76, 14, -2], [104, 104, 13], [138, 84, 15], [172, 120, 13, -3], [206, 90, 15], [240, 112, 13, 2], [276, 80, 15], [312, 100, 14], [348, 76, 15]];
      for (const [dx, H, hw, lean] of B) karst(pB, { x: sunX + dx, H: Math.round(H * kB), hw, lean: lean || 0 }, hz, C.B, sunX, { tufts: 2 });
      K.mistBand(pB, hz - 22, hz + 4, C.mistB, { a: 3, f: 0.045, ph: 1 });
      st.far2 = pB.canvas();
      const seaB = new K.Painter(W, 34);
      K.cloudSea(seaB, 10, 34, C.seaB, PX.rng(9), { step: 15, r: 8, rj: 6, jit: 5 });
      st.seaB = seaB.canvas();
      // C: the nearer range, darker violet; waterfalls hang from its notches
      const pC = new K.Painter(W, hz + 4);
      const Cl = tall
        ? [[-150, 120, 18], [-108, 96, 16], [78, 70, 14], [150, 104, 16], [188, 128, 15]]
        : [[-330, 150, 20], [-280, 118, 18], [-236, 160, 17, 3], [-190, 124, 18], [-150, 96, 16], [-96, 70, 14], [-50, 74, 13, 2], [146, 92, 16], [198, 140, 17, -3], [246, 112, 18], [292, 150, 17], [336, 120, 18], [380, 140, 18]];
      st.falls = [];
      const toHexC = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
      const palCR = {}; for (const key in C.Cc) palCR[key] = key === 'rim' ? C.Cc.rim : toHexC(PX.mix(C.Cc[key], C.D[key] || C.D.base, 0.32));
      for (const [dx, H, hw, lean] of Cl) {
        const right = sunX + dx > cX + 20;
        karst(pC, { x: sunX + dx, H: Math.round(H * (tall ? 0.9 : 0.8) * (right ? 0.7 : 1)), hw, lean: lean || 0 }, hz, right ? palCR : C.Cc, sunX, { tufts: 3, litK: 0.3, ledges: 15, fissN: 1 });
      }
      const topC = (() => { const m = new Uint8Array(W * (hz + 4)); for (let i = 0; i < m.length; i++) m[i] = pC.buf.d[i] ? 1 : 0; return topOf(m, W, hz + 4); })();
      K.mistBand(pC, hz - 12, hz + 4, C.mistC, { a: 2, f: 0.07, ph: 2 });
      st.far3 = pC.canvas();
      st.topC = topC;

      /* ---------------- the citadel rock: a cluster of flat-topped limestone pillars ---------------- */
      const pmB = new K.Painter(W, hz + 6), pmF = new K.Painter(W, hz + 6); // back / front of the cloud band
      let pm = pmB;
      const kM = tall ? 0.74 : 1;
      const V = Math.round(Math.min(hz * 0.52, 106, hz - 78) * (tall ? 0.95 : 1));
      const U = (u) => cX + Math.round(u * kM);
      const rm = new Uint8Array(W * (hz + 6));
      // [u, top (fraction of V), half-width, flatness, lean]; drawn back to front
      const pillars = [
        [2, 1.0, 44, 1, 0],
        [-36, 0.84, 16, 0.7, -1],
        [42, 0.8, 17, 0.8, 1],
        [-58, 0.68, 15, 0.6, -2],
        [68, 0.64, 16, 0.7, 2],
        [-80, 0.36, 15, 0.5, -1],
        [94, 0.36, 17, 0.6, 1],
        [118, 0.18, 16, 0.4, 0],
        [-100, 0.16, 12, 0.4, 0],
      ];
      const toHex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
      const hazeD = (k) => { const o = {}; for (const key in C.D) o[key] = key === 'rim' ? C.D.rim : toHex(PX.mix(C.D[key], C.mistC, k)); return o; };
      const palBack = hazeD(0.16), palMid = hazeD(0.07);
      pillars.forEach(([u, f, hw, fl, lean], i) => {
        const pal = i < 3 ? palBack : i < 5 ? palMid : C.D;
        const m = karst(i < 3 ? pmB : pmF, { x: U(u), H: Math.round(V * f), hw: Math.round(hw * kM), flat: fl, lean, seed: 300 + i }, hz + 1, pal, sunX, { litK: 0.34, shK: 0.24, tufts: 0, flutes: true, fissN: Math.max(1, Math.round(hw / 13)) });
        for (let k = 0; k < m.length; k++) if (m[k]) rm[k] = 1;
      });
      const rTop = topOf(rm, W, hz + 6);
      // shrubs crowning the pillar tops: dark teal clumps with warm-lit crowns
      const shrub = (P, x, y, r) => {
        P.ellipse(x, y, r + 1, r * 0.7, '#22323c');
        P.ellipse(x - 1, y - 1, r, r * 0.55, '#36504e');
        P.ellipse(x - 2, y - 1.5, r * 0.55, r * 0.35, '#8e9a6c');
        P.px(Math.round(x - r * 0.6), Math.round(y - r * 0.5), '#e8c080');
      };
      const R6 = PX.rng(616);
      pillars.forEach(([u, f, hw], i) => {
        if (f > 0.9) return;
        const P = i < 3 ? pmB : pmF;
        const n = 1 + Math.round(R6() * 2);
        for (let k = 0; k < n; k++) {
          const x = U(u) + Math.round((R6() - 0.5) * hw * 1.1 * kM);
          if (x < 1 || x >= W - 1 || rTop[x] >= hz - 4) continue;
          shrub(P, x, rTop[x] + 1, 2 + Math.round(R6() * 2));
        }
      });
      // pines on the pillar tops
      const pinePal = { trunk: '#1c1828', bark: '#6a4a52', hi: '#c49878', leaf: '#3a4052', dark: '#272c40' };
      const pines = tall ? [[-104, 9, 3], [74, 9, 5], [112, 8, 6]] : [[-104, 10, 3], [-70, 9, 4], [76, 10, 5], [104, 12, 6], [124, 9, 7], [-46, 8, 8], [30, 7, 9]];
      for (const [u, sz, sd] of pines) { const x = U(u); if (x < 2 || x > W - 3 || rTop[x] >= hz) continue; K.pine(Math.abs(u) >= 50 ? pmF : pmB, x, rTop[x] + 1, sz, sd, pinePal, { sun: -1, lean: u < 0 ? -0.5 : 0.6 }); }

      /* ---- summit: terrace, que, hall, watchtower ---- */
      const sT = hz - V; // summit plateau line
      const tHalf = Math.round(42 * kM), tH = 9;
      const tr = terrace(pm, cX - Math.round(3 * kM), sT + 2, tHalf, tH, C.earth, { bat: 0.3 });
      const tTop = tr.top;
      rail(pm, cX - tr.half - 2, cX + tr.half - 4, tTop, C.arch);
      // tall watchtower, back-left: the highest point of the citadel
      const wtX = cX - Math.round(24 * kM);
      {
        let y = tTop;
        const tiers = [[13, 9], [11, 7], [9, 7]];
        // its rammed-earth base
        pm.rect(wtX - 8, y - 8, 17, 8, C.earth.face);
        pm.rect(wtX - 8, y - 8, 3, 8, C.earth.lit);
        pm.rect(wtX - 8, y - 8, 17, 1, C.earth.top);
        y -= 8;
        tiers.forEach(([tw, th], i) => {
          const sr = storey(pm, wtX, y, tw > 11 ? 3 : 2, Math.round(tw / (tw > 11 ? 3 : 2)), th, C.arch);
          st.windows.push(...sr.wins);
          const ry = hipRoof(pm, wtX, sr.top, Math.round(tw / 2) + 3, 3, i === tiers.length - 1 ? 2 : Math.round(tw / 2) - 1, C.arch, { noRidge: i < tiers.length - 1, finial: i === tiers.length - 1 });
          if (i < tiers.length - 1) rail(pm, wtX - Math.round(tw / 2) + 1, wtX + Math.round(tw / 2) - 1, ry + 1, C.arch);
          y = ry + 1;
          if (i === tiers.length - 1) st.banners.push({ x: wtX, y: ry - 14, c: C.banner[1], big: 1, poleH: 10 });
        });
        st.wtTop = y;
      }
      // the main hall: double eaves
      const hx = cX + Math.round(8 * kM);
      const sr1 = storey(pm, hx, tTop - 1, tall ? 5 : 7, 6, 11, C.arch, { door: true });
      pm.rect(sr1.L - 3, tTop - 1, sr1.R - sr1.L + 7, 1, C.arch.stoneLit);
      st.windows.push(...sr1.wins);
      const e1 = Math.round((sr1.R - sr1.L) / 2) + 5;
      const ry1 = hipRoof(pm, hx, sr1.top, e1, 5, e1 - 7, C.arch, { noRidge: true });
      const sr2 = storey(pm, hx, ry1 + 2, tall ? 3 : 5, 5, 6, C.arch);
      st.windows.push(...sr2.wins);
      const e2 = Math.round((sr2.R - sr2.L) / 2) + 5;
      const ry2 = hipRoof(pm, hx, sr2.top, e2, 7, Math.round(e2 * 0.45), C.arch, { finial: true });
      st.lanterns.push({ x: sr1.L + 1, y: sr1.top + 3 }, { x: sr1.R - 1, y: sr1.top + 3 });
      st.smokes.push({ x: hx + e2 - 4, y: ry2 + 3 });
      // paired que flanking the terrace front
      for (const sd of [-1, 1]) {
        const qx = cX - Math.round(3 * kM) + sd * (tHalf - 2);
        const q = que(pm, qx, sT + 3, 9, 12, C.arch, C.earth);
        st.windows.push(...q.wins);
        st.banners.push({ x: qx + sd * 4, y: q.top - 8, c: C.banner[0], poleH: 9 });
      }
      // walls stepping down the sunward flank to a water gate
      // a wall that rides the pillar tops and bridges the clefts between them like a dam
      const rideWall = (x0, x1, thick, pal) => {
        x0 = Math.max(1, Math.round(x0)); x1 = Math.min(W - 2, Math.round(x1));
        if (x1 <= x0) return null;
        const ys = [];
        for (let x = x0; x <= x1; x++) ys.push(Math.min(rTop[x], hz) - 1);
        for (let i = 1; i < ys.length; i++) ys[i] = Math.min(ys[i], ys[i - 1] + 1.4);
        for (let i = ys.length - 2; i >= 0; i--) ys[i] = Math.min(ys[i], ys[i + 1] + 1.4);
        for (let i = 0; i < ys.length; i++) {
          const x = x0 + i, t = Math.round(ys[i]);
          const pm = x < U(-46) || x > U(60) ? pmF : pmB;
          const bot = Math.max(t + thick, Math.min(hz, rTop[x] + 1));
          pm.rect(x, t, 1, bot - t, pal.face);
          for (let y = t + 3; y < bot; y += 3) pm.px(x, y, pal.band);
          if (bot - t > thick + 2) pm.px(x, bot - 1, pal.merlon);
          pm.px(x, t, pal.top);
          const lit = i > 0 && ys[i - 1] > ys[i] + 0.3;
          if (x % 3 !== 2) { pm.px(x, t - 1, pal.merlon); pm.px(x, t - 2, x % 3 === 0 || lit ? pal.merlonLit : pal.merlon); }
          if (lit) pm.px(x, t + 1, pal.top);
        }
        return (x) => Math.round(ys[Math.max(0, Math.min(ys.length - 1, Math.round(x) - x0))]);
      };
      const wl0 = U(-100), wl1 = cX - tHalf - 4;
      rideWall(wl0 + 8, wl1, 4, C.wallPal);
      const wrR = rideWall(cX + tHalf + 4, Math.min(W - 2, U(140)), 4, C.wallPal);
      pm = pmF;
      if (wrR) for (const u of tall ? [] : [104]) {
        const x = U(u), y = wrR(x);
        pm.rect(x - 4, y - 6, 9, 7, C.earth.face); pm.rect(x - 4, y - 6, 2, 7, C.earth.lit); pm.rect(x - 4, y - 6, 9, 1, C.earth.top);
        const sr = storey(pm, x, y - 6, 1, 7, 4, C.arch);
        hipRoof(pm, x, sr.top, 6, 3, 2, C.arch);
        st.windows.push(...sr.wins);
      }
      st.rockFall = { x: U(tall ? 58 : 76) - pad, y0: hz - Math.round(V * 0.5), w: 3 };
      // wall towers along the flank
      for (const u of tall ? [-70] : [-80, -52]) {
        const x = U(u), y = rTop[x] - 1;
        pm.rect(x - 4, y - 5, 9, 6, C.earth.face); pm.rect(x - 4, y - 5, 2, 6, C.earth.lit); pm.rect(x - 4, y - 5, 9, 1, C.earth.top);
        const sr = storey(pm, x, y - 5, 1, 7, 4, C.arch);
        hipRoof(pm, x, sr.top, 6, 3, 2, C.arch);
        st.windows.push(...sr.wins);
        st.banners.push({ x: x - 1, y: y - 20, c: C.banner[0], poleH: 8, small: 1 });
      }
      // the water gate at the river's edge: a block with a flat-topped passage and a gate house
      {
        const gx = U(-96), gb = hz + 1, gw = 22, gh = 12;
        pm.rect(gx - gw / 2, gb - gh, gw, gh, C.earth.face);
        pm.rect(gx - gw / 2, gb - gh, 3, gh, C.earth.lit);
        for (let y = gb - gh + 3; y < gb; y += 3) pm.rect(gx - gw / 2 + 3, y, gw - 3, 1, C.earth.strata);
        pm.rect(gx - gw / 2, gb - gh, gw, 1, C.earth.top);
        pm.rect(gx - 3, gb - 7, 7, 7, '#1a1222');
        pm.rect(gx - 3, gb - 7, 7, 1, '#3a2232');
        pm.rect(gx - 2, gb - 6, 5, 6, '#2a1a24');
        pm.rect(gx - 1, gb - 3, 3, 3, C.arch.glow[2]);
        st.windows.push({ x: gx - 1, y: gb - 3, w: 3, h: 3, door: 1 });
        const sr = storey(pm, gx, gb - gh, 3, 5, 6, C.arch);
        st.windows.push(...sr.wins);
        hipRoof(pm, gx, sr.top, 11, 4, 5, C.arch, { finial: true });
        st.banners.push({ x: gx + 10, y: gb - gh - 18, c: C.banner[0], poleH: 12 });
        st.lanterns.push({ x: gx - 6, y: gb - 5 });
      }
      // the right shoulder: a lower hall and a pavilion among pines
      {
        const x = U(56), y = rTop[x];
        pm = pmB;
        pm.rect(x - 12, y - 1, 25, 3, C.earth.face); pm.rect(x - 12, y - 1, 25, 1, C.earth.top);
        const sr = storey(pm, x, y - 1, 3, 6, 7, C.arch);
        st.windows.push(...sr.wins);
        hipRoof(pm, x, sr.top, 13, 5, 6, C.arch);
        const px2 = U(tall ? 76 : 84), py2 = rTop[px2];
        pm = pmF;
        const sr2b = storey(pm, px2, py2, 1, 6, 5, C.arch);
        hipRoof(pm, px2, sr2b.top, 6, 4, 1, C.arch, { finial: true });
        st.lanterns.push({ x: px2, y: py2 - 3 });
      }
      st.mid = pmB.canvas();
      // the waterline: a talus foot of irregular height, so the shore is never a ruled line; foam at a few places
      {
        const R7 = PX.rng(717);
        const ctl = [];
        for (let x = -8; x < W + 16; x += 6 + Math.round(R7() * 10)) ctl.push([x, R7() < 0.25 ? 0 : 1 + R7() * 6]);
        const hAt = new Float32Array(W);
        for (let i = 0; i < ctl.length - 1; i++) {
          const [xa, ha] = ctl[i], [xb, hb] = ctl[i + 1];
          for (let x = Math.max(0, xa); x < Math.min(W, xb); x++) { const k = (x - xa) / (xb - xa); hAt[x] = ha + (hb - ha) * (k * k * (3 - 2 * k)); }
        }
        for (let x = 1; x < W - 1; x++) {
          if (rTop[x] >= hz - 1) continue;
          const th = Math.round(hAt[x]);
          if (th <= 0) continue;
          pmF.rect(x, hz - th, 1, th + 1, C.D.shadow);
          const rising = hAt[x + 1] > hAt[x - 1] + 0.05;
          pmF.px(x, hz - th, rising ? C.D.litHi : C.D.base);
          if (rising && th > 2) pmF.px(x, hz - th + 1, C.D.lit);
        }
        for (let i = 0; i < W / 40; i++) {
          const x = Math.round(R7() * W);
          if (x < 2 || x > W - 8 || rTop[x] >= hz - 1) continue;
          const fw = 3 + Math.round(R7() * 5);
          pmF.rect(x, hz, fw, 1, '#d8bcc4');
          pmF.rect(x + 1, hz - 1, Math.max(1, fw - 3), 1, '#f4dcd6');
        }
      }
      st.front = pmF.canvas();
      st.rTop = rTop;
      // a bank of cloud wrapped around the citadel rock, between its back and front pillars
      {
        const cbW = W + 40, cbH = 30;
        const cb = new K.Painter(cbW, cbH);
        const R5 = PX.rng(808);
        const blobs = [];
        const xa = U(-74) + 20, xb = cbW;
        for (let x = xa; x < xb; x += 8 + Math.round(R5() * 7)) { const big = R5() < 0.3; blobs.push([x, 15 + R5() * 3 - (big ? 3 : 0), (big ? 9 : 6) + R5() * 3]); }
        for (let x = xa + 6; x < xb; x += 7 + Math.round(R5() * 6)) blobs.push([x, 20 + R5() * 3, 3 + R5() * 3]);
        billow(cb, blobs, ['#ffe4c4', '#f2bca6', '#cfa0ac', '#a6849e'], [-0.75, -0.65], null, { offs: [0, 1.4, 3.2, 5.4] });
        st.cloudBand = cb.canvas();
        // mist veils trailing beneath the bank: two wavy-edged sheets, drawn translucent
        st.veils = [[12, 0.2, 0]].map(([dep, a, ph]) => {
          const v = new K.Painter(cbW, cbH + dep);
          const pts = [[xa + 6, 0]];
          for (let x = xa + 6; x <= xb; x += 4) pts.push([x, 0]);
          for (let x = xb; x >= xa + 6; x -= 4) pts.push([x, dep + Math.sin(x * 0.09 + ph) * 3 + Math.sin(x * 0.23) * 1.5]);
          v.poly(pts, '#b293ad');
          return { cv: v.canvas(), a };
        });
        st.cloudBandY = hz - Math.round(V * 0.66);
      }

      /* ---------------- great wall over the right-hand range ---------------- */
      const pw = new K.Painter(W, hz + 4);
      {
        const gx0 = U(132), gx1 = W - 2;
        const ridge = (x) => {
          const t = topC[Math.max(0, Math.min(W - 1, Math.round(x)))];
          return t;
        };
        // ride the tops of range C where they are high; bridge the valleys on a sagging line
        let prev = null;
        const pts = [];
        for (let x = gx0; x <= gx1; x++) {
          let y = ridge(x);
          if (y > hz - 20) y = prev == null ? hz - 20 : Math.min(hz - 16, prev + 0.8);
          if (prev != null && y < prev - 2.5) y = prev - 2.5;
          pts.push([x, y]); prev = y;
        }
        const fn = (x) => { const p = pts[Math.max(0, Math.min(pts.length - 1, Math.round(x) - gx0))]; return p ? p[1] : hz; };
        K.wall(pw, gx0, gx1, (x) => fn(x) + 1, 4, C.gwall);
        for (let x = gx0 + 24; x < gx1 - 6; x += tall ? 40 : 46) {
          const y = Math.round(fn(x));
          pw.rect(x - 3, y - 6, 7, 8, C.gwall.face);
          pw.rect(x - 3, y - 6, 2, 8, C.gwall.top);
          pw.rect(x - 4, y - 7, 9, 1, C.gwall.top);
          for (let k = -4; k <= 4; k += 2) pw.px(x + k, y - 8, C.gwall.merlon);
          pw.px(x, y - 3, '#ffd27e');
        }
        if (!tall) {
          // and its far-left arm, glimpsed beyond the gorge
          const ax0 = Math.max(2, sunX - 300), ax1 = sunX - 120;
          K.wall(pw, ax0, ax1, (x) => Math.min(hz - 12, topC[Math.round(x)] + 1), 3, C.gwall);
        }
      }
      st.gwall = pw.canvas();

      /* ---------------- waterfalls ---------------- */
      st.falls = [];
      const addFall = (x, w0) => { const y0 = topC[Math.round(x)] + 10; if (y0 < hz - 12) st.falls.push({ x: Math.round(x) - pad, y0, w: w0, p: st.falls.length * 2 }); };
      if (!tall) addFall(sunX - 214, 2);

      /* ---------------- foreground: the left cliff and the right bank ---------------- */
      const pc = new K.Painter(w, h);
      const L = (pts) => pts.map(([f, y]) => [Math.round(w * f), Math.round(y)]);
      // the left cliff: towering pillars in shadow, their gorge-side flanks catching the glow
      const lm = new Uint8Array(w * h); // the whole left mass: pillars, overhang, bank
      const cm = new Uint8Array(w * h); // the cliff proper (pillars + overhang)
      const cliffPal = { base: C.cliff.base, lit: C.cliff.lit, rim: C.cliff.rim, shadow: '#171529', stroke: C.cliff.crack, tree: C.fgPine.leaf, treeHi: C.fgPine.hi };
      const lcols = tall
        ? [[-0.02, 1.6, 0.14, 1], [0.1, 0.92, 0.07, 0.8], [0.15, 0.62, 0.06, 0.6], [0.2, 0.34, 0.08, 0.5]]
        : [[0.02, 1.6, 0.12, 1], [0.13, 1.35, 0.08, 1], [0.22, 1.08, 0.08, 0.9], [0.29, 0.86, 0.055, 0.8], [0.335, 0.56, 0.05, 0.6], [0.38, 0.3, 0.06, 0.5]];
      const lbase = tall ? Math.round(h * 0.84) : h + 2;
      lcols.forEach(([fx, fH, fw, fl], i) => {
        const front = i >= lcols.length - 2;
        const m = karst(pc, { x: Math.round(w * fx), H: Math.round(h * fH), hw: Math.max(6, Math.round(w * fw)), flat: fl, seed: 500 + i }, lbase, cliffPal, w * 2, { litK: 0.16, shK: 0.1, tufts: front ? 3 : 0, fissN: front ? 2 : 1 });
        for (let k = 0; k < m.length; k++) if (m[k]) lm[k] = cm[k] = 1;
      });
      // the foreground bank sweeping across the bottom
      const bankCtl = tall
        ? L([[-0.02, h * 0.74], [0.2, h * 0.76], [0.4, h * 0.8], [0.6, h * 0.83], [0.8, h * 0.84], [1.02, h * 0.82]])
        : L([[-0.02, h * 0.8], [0.3, h * 0.84], [0.42, h * 0.87], [0.5, h * 0.9], [0.56, h * 0.96], [0.6, h * 1.02]]);
      const bsp = K.spline(bankCtl, 6);
      bsp.push([tall ? w + 2 : Math.round(w * 0.6), h + 2], [-2, h + 2]);
      pc.poly(bsp, C.cliff.base, { rec: lm });
      for (let i = 0; i < bsp.length - 2; i++) { const [x, y] = bsp[i]; if (!lm[(Math.round(y) - 1) * w + Math.round(x)]) pc.px(Math.round(x), Math.round(y), C.cliff.lit); }
      // a ragged overhang crowning the cliff (its shape now; it is lit after the face is carved)
      const ohK = tall ? 0.55 : 1;
      const om = new Uint8Array(w * h);
      {
        const k = ohK;
        const oh0 = L([[-0.02, -2], [0.395 * k, -2], [0.405 * k, h * 0.025], [0.385 * k, h * 0.05], [0.392 * k, h * 0.07], [0.372 * k, h * 0.095], [0.36 * k, h * 0.12], [0.348 * k, h * 0.14], [0.338 * k, h * 0.17], [0.3 * k, h * 0.2], [0.2 * k, h * 0.26], [-0.02, h * 0.28]]);
        const oh = K.spline(oh0.slice(1, -1), 4); oh.unshift(oh0[0]); oh.push(oh0[oh0.length - 1]);
        pc.poly(oh, C.cliff.base, { rec: om });
        for (let k2 = 0; k2 < om.length; k2++) if (om[k2]) lm[k2] = cm[k2] = 1;
      }
      const lTop = new Int16Array(h).fill(-1); // right edge of the left mass, per row
      const cTop = new Int16Array(h).fill(-1); // right edge of the cliff proper, per row
      for (let y = 0; y < h; y++) {
        for (let x = Math.round(w * 0.6); x >= 0; x--) if (lm[y * w + x]) { lTop[y] = x; break; }
        for (let x = Math.round(w * 0.6); x >= 0; x--) if (cm[y * w + x]) { cTop[y] = x; break; }
      }
      st.vines = [];
      /* the cliff face, carved: big axe-cut planes (斧劈皴) in close, dark tones so the title reads over
         them. Planes are a sheared lattice of cells, each facing a little toward or away from the dawn;
         every plane has a faint lit lip on its sunward (right/top) edge and a crack on its far edge.
         Planes near the gorge edge turn toward the sun and warm up; the deep left falls away into shadow. */
      {
        const D = pc.buf.d;
        const keep = new Set([C.cliff.base, cliffPal.lit, cliffPal.shadow, cliffPal.stroke].map((hx) => pc.c(hx)));
        const Rf = PX.rng(4242);
        const xMax = Math.round(w * 0.62);
        // strata: long ledges running back from the gorge edge; the planes break along them
        const strata = tall
          ? [[0.15, 26, 0.06], [0.3, 34, 0.1], [0.45, 30, 0.04], [0.6, 40, 0.08]]
          : [[0.2, 84, 0.07], [0.35, 120, 0.1], [0.51, 96, 0.05], [0.66, 150, 0.09], [0.8, 70, 0.04]];
        const ledgeY = (k, x) => {
          const [yf, , slope] = strata[k], y0 = Math.round(h * yf), n = (cTop[y0] < 0 ? xMax : cTop[y0]) - x;
          return Math.round(y0 + n * slope + Math.sin(n * 0.11 + yf * 9) * 1.2);
        };
        const LY = strata.map((_, k) => { const a = new Int16Array(w); for (let x = 0; x < w; x++) a[x] = ledgeY(k, x); return a; });
        // slabs: a lattice in a frame turned to the axe-cut direction (down and a little left), long along it
        const dvx = -0.34, dvy = 0.94, pvx = 0.94, pvy = 0.34;
        const su = tall ? 15 : 21, sv = tall ? 48 : 66;
        const sites = [];
        for (let u = -sv, r = 0; u < xMax * pvx + h * pvy + sv; u += su, r++) for (let v = -xMax * 0.4 - sv; v < h + sv; v += sv) {
          const vv = v + (r % 2) * sv * 0.5 + (Rf() - 0.5) * sv * 0.5, uu = u + (Rf() - 0.5) * su * 0.6;
          const x = uu * pvx + vv * dvx, y = uu * pvy + vv * dvy;
          if (x > -40 && x < xMax + 40 && y > -60 && y < h + 60) sites.push([x, y]);
        }
        const id = new Int32Array(w * h).fill(-1);
        const acc = new Map();
        for (let y = 0; y < h; y++) for (let x = 0; x < xMax; x++) {
          const i = y * w + x;
          if (!lm[i]) continue;
          let best = 1e9, bi = -1;
          for (let k = 0; k < sites.length; k++) {
            const dx = x - sites[k][0], dy = y - sites[k][1];
            if (dx > 60 || dx < -60 || dy > 110 || dy < -110) continue;
            const al = dx * dvx + dy * dvy, ac = dx * pvx + dy * pvy;
            const d = al * al * 0.13 + ac * ac;
            if (d < best) { best = d; bi = k; }
          }
          let band = 0;
          for (let k = 0; k < strata.length; k++) if (y > LY[k][x]) band = k + 1;
          const key = bi * 8 + band + (cm[i] ? 0 : 4096 * 8);
          id[i] = key;
          let a = acc.get(key);
          if (!a) acc.set(key, (a = { x: 0, y: 0, n: 0 }));
          a.x += x; a.y += y; a.n++;
        }
        const RAMP = ['#131226', '#171629', '#1a1930', '#1d1c35', '#21203a', '#25233f'];
        const FLANK = ['#1c1a34', '#211e3a', '#272241', '#2d2747', '#352e4d', '#3e344f'];
        const BANK = ['#121124', '#151428', '#18172d', '#1b1a31'];
        const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
        for (const [key, a] of acc) {
          a.x /= a.n; a.y /= a.n;
          const sy = Math.max(0, Math.min(h - 1, Math.round(a.y)));
          const bank = key >= 4096 * 8;
          const ex = cTop[sy], ed = ex < 0 ? 999 : ex - a.x;
          const ramp = bank ? BANK : ed < (tall ? 13 : 18) ? FLANK : RAMP;
          const v = bank ? hash(key) * 0.9 : 0.16 + hash(key) * 0.6 + Math.max(0, 1 - ed / 70) * 0.32 - (sy / h) * 0.2;
          const idx = Math.max(0, Math.min(ramp.length - 2, Math.floor(v * (ramp.length - 1))));
          a.c = pc.c(ramp[idx]); a.lip = pc.c(ramp[idx + 1]); a.bank = bank;
        }
        const crack = pc.c('#0f0e20');
        const lx = 0.92, ly = -0.39; // toward the dawn
        for (let y = 1; y < h - 1; y++) for (let x = 1; x < xMax; x++) {
          const i = y * w + x, c = id[i];
          if (c < 0 || !keep.has(D[i])) continue; // keep rims, tufts and lit lines already laid down
          if (!lm[i - 1] || !lm[i + 1] || !lm[i - w] || !lm[i + w]) continue;
          if (lTop[y] >= 0 && x > lTop[y] - 2) continue;
          const a = acc.get(c);
          let col = a.c;
          for (const j of [i + 1, i - w, i - 1, i + w]) {
            const o = id[j];
            if (o < 0 || o === c) continue;
            const b = acc.get(o);
            let nx = b.x - a.x, ny = b.y - a.y;
            const nl = Math.hypot(nx, ny) || 1;
            const dt = (nx * lx + ny * ly) / nl;
            if (dt > 0.3 && !a.bank) { col = a.lip; break; }
            if (dt < -0.3 && hash(c * 7 + o * 13) < 0.4) { col = crack; break; } // only some joints are deep fissures
          }
          D[i] = col;
        }
        const Rs = PX.rng(77);
        for (const [yf, len, slope] of strata) {
          const y0 = Math.round(h * yf), ex = cTop[y0];
          if (ex < 0) continue;
          let gap = 0;
          for (let n = 1; n < len; n++) {
            const x = ex - n;
            if (x < 1) break;
            const y = Math.round(y0 + n * slope + Math.sin(n * 0.11 + yf * 9) * 1.2);
            if (gap > 0) { gap--; continue; }
            if (n > 14 && Rs() < 0.035) { gap = 2 + Math.round(Rs() * 6); continue; }
            const i = y * w + x;
            if (!cm[i] || !cm[i + w] || !cm[i + 2 * w] || !cm[i - w]) continue;
            const lipC = n < 3 ? C.cliff.rimHi : n < 7 ? C.cliff.rim : n < 16 ? C.cliff.litHi : n < 40 ? '#2e2948' : '#28253f';
            pc.px(x, y, lipC);
            pc.px(x, y + 1, '#0f0e20');
            pc.px(x, y + 2, n < 16 ? '#1e1b34' : '#141327');
            if (n > 5 && Rs() < 0.045) st.vines.push({ x, y: y + 2, len: 5 + Math.round(Rs() * (tall ? 12 : 18)), ph: Rs() * 6, warm: n < 20 });
          }
          // moss on the outer lip
          pc.ellipse(ex - 6, y0 - 1 + 0.4, 5, 1.5, C.cliff.moss, { clip: cm });
          pc.rect(ex - 9, y0 - 2, 6, 1, C.cliff.mossHi);
          pc.px(ex - 4, y0 - 2, '#6e7060');
        }
        // vines spilling from under the overhang
        for (const [fx, fy, len] of [[0.36, 0.11, 10], [0.33, 0.165, 14], [0.27, 0.215, 9], [0.18, 0.255, 16], [0.1, 0.27, 11]]) {
          const x = Math.round(w * fx * ohK);
          let y = 0;
          while (y < h - 1 && om[y * w + x]) y++; // the underside of the overhang
          if (y < 2 || y > h * 0.4) continue;
          st.vines.push({ x, y, len: Math.round(len * (tall ? 0.8 : 1)), ph: fx * 20, warm: fx > 0.3 });
        }
        // a small shrine cut into the rock: a flat lintel under a carved eave, a stele within, a lamp at its foot
        const nx = tall ? Math.round(w * 0.075) : Math.round(w * 0.215), nyb = tall ? Math.round(h * 0.5) : Math.round(h * 0.885);
        if (cTop[nyb] - nx > 13 && cTop[nyb - 18] - nx > 13) {
          const nw = 11, nh = 13, L0 = nx - 5, T = nyb - nh;
          pc.rect(L0 - 3, T - 2, nw + 6, nh + 3, '#1f1d37');              // a dressed panel, a little proud of the rock
          pc.rect(L0 + nw + 2, T - 2, 1, nh + 3, '#2c2747');              // its sunward edge
          pc.rect(L0 - 3, nyb + 1, nw + 7, 1, '#0f0e20');                 // shadow under the sill
          pc.rect(L0 - 3, nyb, nw + 6, 1, '#25223f');                     // the sill
          pc.poly([[L0 - 5, T - 2], [L0 + nw + 5, T - 2], [L0 + nw + 2, T - 5], [L0 - 2, T - 5]], '#211e3a'); // carved eave
          for (let tx = L0 - 2; tx < L0 + nw + 3; tx += 2) pc.px(tx, T - 4, '#1a1830');
          pc.rect(L0 - 2, T - 6, nw + 4, 1, '#2c2848');                   // ridge
          pc.rect(L0 - 5, T - 2, nw + 10, 1, '#14132a');                  // under the eave
          pc.px(L0 + nw + 5, T - 3, '#3e3454'); pc.px(L0 + nw + 6, T - 4, '#3e3454'); pc.px(L0 - 5, T - 3, '#25223f'); pc.px(L0 - 6, T - 4, '#25223f');
          pc.rect(L0, T, nw, nh, '#0d0c1b');                              // the recess
          pc.rect(L0, T, 2, nh, '#141326');                               // its inner jamb, facing the light
          pc.rect(L0, T, nw, 1, '#090813');
          pc.rect(nx - 2, nyb - 9, 4, 8, '#23203c'); pc.rect(nx - 1, nyb - 10, 2, 1, '#23203c'); // stele, rounded head
          pc.rect(nx + 1, nyb - 9, 1, 8, '#2c2747');
          pc.px(nx - 1, nyb - 7, '#1a1830'); pc.px(nx - 1, nyb - 5, '#1a1830'); pc.px(nx, nyb - 6, '#1a1830');
          pc.rect(nx - 3, nyb - 1, 6, 1, '#2a2645');
          pc.rect(L0 + 1, nyb - 1, nw - 2, 1, '#2a1f30');                // the lamp's warmth on the floor
          pc.rect(L0 + nw - 3, nyb - 2, 2, 1, '#3a2632');
          st.lamp = { x: L0 + nw - 3, y: nyb - 2 };
          // moss on the eave
          pc.rect(L0 - 1, T - 7, 4, 1, C.cliff.moss); pc.px(L0, T - 8, C.cliff.mossHi);
        }
      }
      // the overhang's underside catches the gorge light
      {
        const k = ohK;
        for (let y = 0; y < Math.round(h * 0.2); y++) {
          let ex = -1;
          for (let x = Math.round(w * 0.5 * k + 10); x >= 0; x--) if (om[y * w + x]) { ex = x; break; }
          if (ex < 0) continue;
          pc.rect(ex - 4, y, 4, 1, C.cliff.lit, { clip: om });
          pc.rect(ex - 2, y, 2, 1, C.cliff.litHi, { clip: om });
          pc.px(ex, y, C.cliff.rimHi);
        }
      }
      {
        // the hanging pine: trunk curling out from a crack, flat pads, rim-lit tops
        const yb = Math.round(h * (tall ? 0.33 : 0.44)), xb = lTop[yb] - 1;
        const dir = 1;
        const trunk = K.spline([[xb - 2, yb + 2], [xb + 6 * dir, yb - 2], [xb + 14 * dir, yb - 10], [xb + 22 * dir, yb - 12], [xb + 30 * dir, yb - 18]], 8);
        trunk.forEach(([x, y], i) => { const t = Math.max(1, 3 - i / 12); pc.rect(x - t / 2, y - t / 2, t, t, C.fgPine.trunk); if (i % 3 === 0) pc.px(Math.round(x), Math.round(y - t / 2), C.fgPine.bark); });
        const pads = [[xb + 12, yb - 12, 8], [xb + 24, yb - 15, 7], [xb + 32, yb - 21, 6], [xb + 4, yb - 5, 5]];
        for (const [px, py, r] of pads) {
          pc.ellipse(px, py, r, 2.2, C.fgPine.dark);
          pc.ellipse(px + 1, py - 1, r - 1, 1.6, C.fgPine.leaf);
          pc.rect(px - r + 3, py - 3, r * 2 - 4, 1, C.fgPine.hi);
          pc.px(px + r - 2, py - 3, C.cliff.rimHi);
        }
      }
      if (!tall) {
        // a second pine, hanging head-down (倒挂松) from a crack lower on the face, its tip turning up to the light
        const yb = Math.round(h * 0.6), xb = cTop[yb] - 2;
        if (xb > 0) {
          const trunk = K.spline([[xb - 3, yb - 1], [xb + 3, yb + 4], [xb + 9, yb + 9], [xb + 16, yb + 10], [xb + 22, yb + 6], [xb + 26, yb + 1]], 8);
          trunk.forEach(([x, y], i) => { const t = Math.max(1, 3 - i / 14); pc.rect(x - t / 2, y - t / 2, t, t, C.fgPine.trunk); if (i % 3 === 0) pc.px(Math.round(x), Math.round(y - t / 2), C.fgPine.bark); });
          for (const [px, py, r] of [[xb + 8, yb + 11, 6], [xb + 18, yb + 8, 6], [xb + 26, yb - 1, 5]]) {
            pc.ellipse(px, py, r, 2, C.fgPine.dark);
            pc.ellipse(px + 1, py - 1, r - 1, 1.5, C.fgPine.leaf);
            pc.rect(px - r + 3, py - 3, r * 2 - 4, 1, C.fgPine.hi);
            pc.px(px + r - 2, py - 3, C.cliff.rimHi);
          }
        }
      }
      st.planks = [];
      {
        // a few short fronds of moss beneath the lip
        const k = ohK;
        for (const [fx, fy, len] of [[0.37, 0.1, 5], [0.355, 0.13, 7], [0.33, 0.175, 4]]) {
          const x = Math.round(w * fx * k), y = Math.round(h * fy);
          for (let q = 0; q < len; q++) pc.px(x - (q > len * 0.6 ? 1 : 0), y + q, q === len - 1 ? C.cliff.mossHi : C.cliff.moss);
        }
      }
      // the right bank: low dark rocks, reeds
      const rbCtl = tall
        ? null
        : L([[0.66, h + 2], [0.7, h * 0.9], [0.78, h * 0.86], [0.86, h * 0.84], [0.93, h * 0.8], [1.02, h * 0.76]]);
      if (rbCtl) {
        const sp = K.spline(rbCtl, 6);
        sp.push([w + 2, h + 2]);
        const bm = new Uint8Array(w * h);
        pc.poly(sp, C.cliff.base, { rec: bm });
        for (let i = 1; i < sp.length - 2; i++) { const [x, y] = sp[i], [x2, y2] = sp[i + 1]; pc.line(x, y, x2, y2, C.cliff.rim); pc.line(x, y + 1, x2, y2 + 1, C.cliff.lit); }
        // a few boulders
        [[0.74, 0.88, 6], [0.84, 0.855, 8], [0.95, 0.8, 7]].forEach(([fx, fy, r]) => {
          const x = w * fx, y = h * fy;
          pc.ellipse(x, y, r, r * 0.55, C.cliff.mid);
          pc.ellipse(x - 1, y - 1, r - 1, r * 0.4, C.cliff.face);
          pc.rect(Math.round(x - r * 0.6), Math.round(y - r * 0.55), Math.round(r * 0.8), 1, C.cliff.rim);
        });
        // 白髮漁樵江渚上: the white-haired fisherman sits on the waterside boulder, the woodcutter
        // stands on the bank beside a jar of wine (drawn live in frame())
        const bankTop = (x) => { x = Math.round(x); for (let y = Math.round(h * 0.6); y < h; y++) if (bm[y * w + x]) return y; return h; };
        const fxF = Math.round(w * 0.74), wxF = Math.round(w * 0.785);
        st.isle = { fx: fxF, fy: Math.round(h * 0.88 - 6 * 0.55), wx: wxF, wy: bankTop(wxF), jx: Math.round(w * 0.765), jy: bankTop(w * 0.765) };
      }
      st.cliffs = pc.canvas();
      st.lTop = lTop;

      /* ---------------- reeds (swaying, drawn live) ---------------- */
      const RR3 = PX.rng(51);
      st.reeds = [];
      const nReeds = tall ? 18 : 26;
      for (let i = 0; i < nReeds; i++) {
        const side = 1;
        let x, y;
        if (side > 0 && !tall) { x = Math.round(w * (0.7 + RR3() * 0.3)); y = Math.round(h * (0.9 - (x / w - 0.7) * 0.45)); }
        else if (tall) { x = Math.round(w * (0.35 + RR3() * 0.65)); y = Math.round(h * 0.86 + (x / w) * 10); }
        else { x = Math.round(w * (0.44 + RR3() * 0.07)); y = Math.round(h * 0.86); }
        st.reeds.push({ x, y, hgt: 6 + Math.round(RR3() * 9), ph: RR3() * 6 });
      }

      /* ---------------- plum branch from the top-right corner ---------------- */
      const pb = new K.Painter(w, Math.round(h * 0.5));
      const bR = PX.rng(12);
      st.petalSrc = [];
      const flower = (x, y, big) => {
        if (big) {
          pb.px(x, y - 2, C.blossom[2]); pb.px(x - 2, y - 1, C.blossom[1]); pb.px(x + 2, y - 1, C.blossom[2]); pb.px(x - 1, y + 1, C.blossom[1]); pb.px(x + 1, y + 1, C.blossom[1]);
          pb.rect(x - 1, y - 1, 3, 2, C.blossom[1]);
          pb.px(x - 1, y - 1, C.blossom[3]); pb.px(x, y - 1, C.blossom[2]);
          pb.px(x + 1, y, C.blossom[0]);
          pb.px(x, y, '#ffd27a');
        } else {
          pb.px(x, y - 1, C.blossom[2]); pb.px(x - 1, y, C.blossom[1]); pb.px(x + 1, y, C.blossom[1]); pb.px(x, y + 1, C.blossom[0]); pb.px(x, y, '#ffd27a');
        }
      };
      const limb = (ctrl, thick, bloom = true) => {
        const sp = K.spline(ctrl, 12);
        sp.forEach(([x, y], i) => {
          const t = Math.max(1, thick * (1 - (i / sp.length) * 0.75));
          pb.rect(x - t / 2, y - t / 2, t, t, C.branch[0]);
          if (t >= 2) { pb.px(Math.round(x), Math.round(y - t / 2), C.branch[1]); if (t >= 3 && i % 4 === 0) pb.px(Math.round(x) + 1, Math.round(y - t / 2), C.branch[2]); }
        });
        if (!bloom) return;
        sp.forEach(([x, y], i) => {
          if (i > 5 && i % 6 === 0) {
            const n = 2 + Math.floor(bR() * 3);
            for (let q = 0; q < n; q++) {
              const bx = Math.round(x + (bR() - 0.5) * 10), by = Math.round(y + (bR() - 0.55) * 8);
              if (bR() < 0.22) { pb.px(bx, by, C.blossom[0]); pb.px(bx, by - 1, C.blossom[1]); continue; }
              flower(bx, by, bR() > 0.35);
              st.petalSrc.push([bx, by]);
            }
          }
        });
      };
      // keep the branch below the nav bar (64 CSS px + a margin) so it never tangles with the menu
      const navY = Math.ceil(74 / (s.scale || 2));
      const by0 = Math.max(navY + 15, tall ? Math.max(8, Math.min(30, ry2 - 46)) : 30);
      const bk = Math.max(0.3, Math.min(tall ? 0.5 : 0.86, (w - (hx + e1 - pad + 22)) / 104));
      const BX = (d) => w - Math.round(d * bk);
      limb([[w + 10, by0 - 12], [BX(28), by0 + 2], [BX(56), by0 + 4], [BX(80), by0 + 12], [BX(104), by0 + 12]], 7);
      limb([[BX(40), by0 + 5], [BX(50), by0 + 24], [BX(58), by0 + 42], [BX(54), by0 + 52]], 3);
      limb([[BX(74), by0 + 10], [BX(88), by0 - 2], [BX(100), by0 - 10]], 3);
      limb([[BX(14), by0 - 4], [BX(20), by0 + 16], [BX(14), by0 + 32]], 2);
      limb([[BX(96), by0 + 12], [BX(102), by0 + 26], [BX(98), by0 + 36]], 2);
      st.branch = pb.canvas();
      st.petals = new PX.Particles(40);

      st.edge = PX.silhouette(w, { color: s.ground, base: 4, amp: 3, freq: 0.05, seed: 25, tufts: 0.4, tuftH: 9 });

      /* ---------------- baked animation frames ----------------
         frame() draws one image per item instead of pixel by pixel. Frames are painted into pixel
         buffers laid out as sprite sheets (one canvas per sheet), which keeps build() quick. */
      const pk = (hex, a) => PX.pack(hex, a == null ? 255 : Math.round(a * 255));
      // vines: 8 sway poses each, one row of the sheet per vine
      st.vineCH = Math.max(1, ...st.vines.map((v) => v.len + 2));
      {
        const SW = [-1.75, -1.25, -0.75, -0.25, 0.25, 0.75, 1.25, 1.75];
        const B = new PX.Buf(11 * 8, Math.max(1, st.vineCH * st.vines.length));
        const c0 = pk('#232c36'), cS = pk('#3e4a4c'), cTip = [pk('#5a5250'), pk('#34424a'), pk('#2a3540')];
        st.vines.forEach((v, i) => {
          v.row = i;
          SW.forEach((sway, k) => {
            const X = k * 11 + 5, Y = i * st.vineCH;
            B.rect(X - 2, Y, 5, 1, c0); B.rect(X - 1, Y + 1, 3, 1, c0);
            B.rect(X - 1, Y, 2, 1, pk(v.warm ? '#4e4c4e' : '#323e46'));
            for (let q = 1; q < v.len; q++) {
              const u = q / v.len, x = Math.round(X + sway * u * u);
              B.set(x, Y + q, c0);
              if (u < 0.8 || q % 2) {
                const side = (q + (v.ph * 3 | 0)) % 2 ? 1 : -1;
                B.set(x + side, Y + q, q % 4 === 1 ? (v.warm && side > 0 ? cTip[0] : cTip[1]) : cTip[2]);
              }
            }
            B.set(Math.round(X + sway), Y + v.len, cS);
          });
        });
        st.vineSheet = B.canvas();
      }
      // reeds: 5 sway poses each
      st.reedCH = Math.max(1, ...st.reeds.map((r) => r.hgt + 2));
      {
        const B = new PX.Buf(7 * 5, Math.max(1, st.reedCH * st.reeds.length)), cR = pk('#16152a'), cT = pk('#7a5a6a');
        st.reeds.forEach((r, i) => {
          r.row = i;
          [-1.6, -0.8, 0, 0.8, 1.6].forEach((sway, k) => {
            const X = k * 7 + 3, Y = i * st.reedCH;
            for (let q = 0; q < r.hgt; q++) B.set(Math.round(X + sway * (q / r.hgt) ** 2), Y + r.hgt + 1 - q, cR);
            B.rect(Math.round(X + sway), Y + 1, 1, 2, cT);
          });
        });
        st.reedSheet = B.canvas();
      }
      // the far waterfall: 7 phases of its falling streaks
      for (const fa of st.falls) {
        const fh = Math.max(1, hz - 3 - fa.y0), fw = fa.w + 2;
        const B = new PX.Buf(fw * 7, fh + 1), f0 = pk(C.fall[0]), f1 = pk(C.fall[1]), f2 = pk(C.fall[2]);
        for (let T = 0; T < 7; T++) {
          for (let y = 0; y < fh; y++) for (let j = 0; j < fa.w; j++) {
            const ph = ((y + fa.y0 - T + j * 3 + fa.p) % 7 + 7) % 7;
            B.set(T * fw + j + 1, y, j === fa.w - 1 ? f2 : ph < 2 ? f0 : f1);
          }
          B.rect(T * fw, 0, fw, 1, f0);
        }
        fa.fw = fw; fa.fh = fh + 1; fa.sheet = B.canvas();
      }
      // the ribbon from the cleft under the terrace: 9 phases
      if (st.rockFall) {
        const fa = st.rockFall, n = Math.max(1, hz - fa.y0), wMax = fa.w + Math.floor(n / 18);
        const cw = wMax + 4, chh = n + 4;
        const B = new PX.Buf(cw * 9, chh);
        const lip = pk('#2a2444'), e = pk([220, 200, 226], 0.55), c0 = pk(C.fall[0]), c1 = pk([242, 214, 206], 0.85), c2 = pk([196, 170, 200], 0.7);
        fa.ox = Math.floor((wMax - fa.w) / 2) + 2; fa.cw = cw; fa.chh = chh;
        for (let T = 0; T < 9; T++) {
          const x = T * cw + fa.ox, y0 = 3;
          B.rect(x - 2, y0 - 2, fa.w + 4, 3, lip); B.rect(x - 1, y0 - 3, fa.w + 2, 1, lip);
          for (let d = 0; d < n; d++) {
            const wd = fa.w + Math.floor(d / 18);
            for (let j = 0; j < wd; j++) {
              const ph = ((d - T + j * 7) % 9 + 9) % 9;
              B.set(x + j - Math.floor((wd - fa.w) / 2), y0 + d, j === 0 || j === wd - 1 ? e : ph < 3 ? c0 : ph < 6 ? c1 : c2);
            }
          }
          B.rect(x - 1, y0, fa.w + 2, 1, c0);
        }
        fa.sheet = B.canvas();
      }
      // the river's reflection is read from a copy of the scene above the horizon (not the live canvas)
      st.refl = PX.canvas(w, hz);
      // the wave troughs: each row's dashes baked twice over into one strip, slid along per frame
      st.trough = [];
      {
        const rows = [];
        for (let yy = hz + 22, r = 0; yy < h; yy += 2, r++) {
          const k = (yy - hz) / (h - hz);
          const n = 2 + Math.round(k * w / 34), len = 5 + Math.round(k * 22);
          rows.push({ yy, r, n, len, v: (r % 2 ? 1 : -1) * (1.5 + k * 3), span: w + len });
        }
        const maxSpan = Math.max(1, ...rows.map((q) => q.span));
        const tc = PX.canvas(maxSpan * 2, Math.max(1, rows.length)), g = tc.ctx;
        g.fillStyle = 'rgba(14,12,36,0.5)';
        rows.forEach((q, i) => {
          for (let j = 0; j < q.n; j++) {
            const p0 = ((Math.round(j * (q.span / q.n) + ((q.r * 53) % 37)) % q.span) + q.span) % q.span;
            g.fillRect(p0, i, q.len, 1); g.fillRect(p0 + q.span, i, q.len, 1); g.fillRect(p0 - q.span, i, q.len, 1);
          }
        });
        st.trough = rows; st.troughCv = tc;
      }
      // lantern and lamp glows, baked at full strength and drawn at an alpha
      st.glowA = PX.canvas(9, 9); PX.glow(st.glowA.ctx, 4, 4, 4, '#ffb070', 1);
      st.glowB = PX.canvas(9, 9); PX.glow(st.glowB.ctx, 4, 4, 4, '#ff9a5a', 1);

      /* ---------------- junks ---------------- */
      // a river junk, backlit: battened sails rimmed on their sunward (left) edges, cabin lights
      const mkJunk = () => {
        const p = new K.Painter(38, 26);
        const sail = (pts, n) => {
          const m = new Uint8Array(p.w * p.h);
          p.poly(pts, C.sail[1], { rec: m });
          const y0 = Math.min(...pts.map((q) => q[1])), y1 = Math.max(...pts.map((q) => q[1]));
          for (let y = Math.ceil(y0) + 2; y < y1; y += n) p.rect(0, y, p.w, 1, C.sail[0], { clip: m });
          for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (m[y * p.w + x]) { p.px(x, y, C.sail[2]); if (m[y * p.w + x + 1]) p.px(x + 1, y, '#8a4a52'); break; }
        };
        p.rect(18, 1, 1, 19, '#120e1c'); p.rect(9, 7, 1, 13, '#120e1c'); p.rect(29, 9, 1, 10, '#120e1c');
        sail([[12, 2], [23, 0], [26, 16], [11, 17]], 3);
        sail([[4, 8], [12, 7], [13, 17], [3, 17]], 3);
        sail([[26, 10], [33, 9], [33, 17], [27, 17]], 3);
        p.poly([[0, 17], [33, 17], [37, 13], [37, 17], [32, 22], [6, 22]], C.hull);
        p.rect(1, 17, 30, 1, C.hullRim);
        p.rect(34, 13, 3, 1, C.hullRim);
        for (let x = 10; x < 28; x += 4) p.px(x, 19, '#ffd27e');
        p.rect(33, 7, 1, 6, '#120e1c'); p.rect(34, 7, 3, 2, C.banner[0]);
        return p.canvas();
      };
      st.junk = mkJunk();
      st.junkSmall = PX.sprite(['...s...', '..sSs..', '..bbb..', '..sSs..', '..bbb..', '...m...', 'hhhhhhh', '.hhhhh.'], { s: C.sail[1], S: C.sail[0], b: C.sail[2], m: C.hull, h: C.hull });
      // (the big junk has given way to the war fleet below; two far junks still ply the river)
      st.junks = tall
        ? [{ cv: st.junkSmall, x: w * 0.42, y: hz + 6, v: 1.2 }]
        : [{ cv: st.junkSmall, x: w * 0.5, y: hz + 8, v: 1.4 }, { cv: st.junkSmall, x: w * 0.58, y: hz + 4, v: 0.9 }];
      st.flock = { x: w * 0.7, y: hz - (tall ? 150 : 150), v: 6 };
      st.cranes = { x: w * 0.3, y: hz - (tall ? 60 : 56), v: 5 };

      /* ---------------- the moment: a war fleet comes down the river at sunrise ----------------
         滾滾長江東逝水，浪花淘盡英雄. On every arrival the sun swells and its light pours down the
         citadel rock to the water, a skein of geese bursts out of the sun, and a Han fleet rows in
         hard from behind the right bank: a tower-ship (樓船) with its general at the prow under a
         漢 banner, a hide-roofed assault boat (艨艟) and two light boats (走舸). It settles to a
         steady stroke and rows the whole length of the river, passing behind the title, while
         the general raises his sword to the sunrise. On the bank the white-haired fisherman casts his
         line and the woodcutter raises a cup to the fleet. Everything is keyed to s.lt (seconds since
         arrival) and comes round again with each pass of the fleet (st.loop seconds). */
      st.gildB = PX.tint(st.mid, '#ffd8a0');
      st.gildF = PX.tint(st.front, '#ffd8a0');
      st.sweepTop = Math.max(0, st.wtTop - 30);
      const F = {
        hull: '#181324', hullMid: '#271d36', port: '#0b0913', rim: '#f0a070', rimHi: '#ffd8a6', rimDim: '#7a4e5e',
        wall: '#2c2240', wallTop: '#f2a26e', merlon: '#3c2e4c', merlonLit: '#ffcc94', shieldA: '#7a2632', shieldB: '#40324f', boss: '#e8b44a',
        plaster: '#3e3152', plasterLit: '#d89c84', col: '#7a2632', colLit: '#e46c4c', lat: '#2a1a2a', latGlow: '#ffd27e',
        tile: '#2c2644', tileLit: '#6c6088', eave: '#19132a', hide: '#432a34', hideBand: '#2c1a26', hideLit: '#d08462',
      };
      const roofP = (P, x0, x1, yTop, yEave, over) => {
        P.poly([[x0, yTop], [x1 + 1, yTop], [x1 + 1 + over, yEave], [x0 - over, yEave]], F.tile);
        P.rect(x0, yTop, x1 - x0 + 1, 1, F.tileLit);
        for (let tx = x0 + 1; tx < x1; tx += 2) P.rect(tx, yTop + 1, 1, yEave - yTop - 1, F.eave);
        P.line(x0, yTop, x0 - over, yEave, F.rimHi);
        P.rect(x0 - over - 1, yEave, x1 - x0 + 2 * over + 3, 1, F.eave);
        P.px(x0 - over - 2, yEave - 1, F.rimHi); P.px(x0 - over - 3, yEave - 2, F.rimHi);
        P.px(x1 + over + 2, yEave - 1, F.eave); P.px(x1 + over + 3, yEave - 2, F.eave);
      };
      const latticeP = (P, x, y, ww, hh) => {
        P.rect(x, y, ww, hh, F.lat);
        for (let lx = x; lx < x + ww; lx += 2) for (let ly = y; ly < y + hh; ly += 2) P.px(lx, ly, F.latGlow);
      };
      // 樓船, the tower-ship: bow to the left (she rows toward the sunrise), waterline on the bottom row
      const tower = (() => {
        const P = new K.Painter(70, 46);
        P.poly([[0, 33], [3, 35], [9, 37], [55, 37], [60, 34], [65, 31], [64, 35], [60, 40], [54, 45], [10, 45], [4, 40]], F.hull);
        P.line(0, 33, 3, 35, F.rimHi); P.line(3, 35, 9, 37, F.rim);
        P.rect(9, 37, 26, 1, F.rim); P.rect(35, 37, 20, 1, F.rimDim);
        P.line(55, 37, 64, 32, F.rimDim);
        P.rect(6, 40, 52, 1, F.hullMid); P.rect(10, 43, 44, 1, F.hullMid);
        for (let x = 12; x <= 52; x += 5) P.px(x, 41, F.port);
        // the deck bulwark, hung with shields, crenellated
        P.rect(8, 31, 49, 6, F.wall);
        for (let x = 9, k = 0; x < 55; x += 4, k++) { P.rect(x, 32, 3, 3, k % 2 ? F.shieldB : F.shieldA); if (!(k % 2)) P.px(x + 1, 33, F.boss); }
        P.rect(8, 31, 49, 1, F.merlon); P.rect(8, 31, 16, 1, F.wallTop); P.rect(8, 30, 1, 7, F.wallTop);
        for (let x = 8; x <= 56; x++) if (x % 3 !== 2) P.px(x, 30, x < 24 ? F.merlonLit : F.merlon);
        // the first cabin storey and its roof
        P.rect(14, 22, 34, 8, F.plaster); P.rect(14, 22, 1, 8, F.plasterLit);
        for (let cx = 15; cx < 46; cx += 6) { P.rect(cx, 22, 1, 8, F.col); P.px(cx, 23, F.colLit); latticeP(P, cx + 1, 24, 4, 4); }
        P.rect(45, 22, 1, 8, F.col);
        roofP(P, 13, 48, 18, 21, 3);
        // the second storey (飛廬) and roof
        P.rect(21, 14, 21, 4, F.plaster); P.rect(21, 14, 1, 4, F.plasterLit);
        for (let cx = 22; cx < 40; cx += 5) { P.rect(cx, 14, 1, 4, F.col); latticeP(P, cx + 1, 15, 3, 2); }
        roofP(P, 22, 40, 10, 13, 3);
        // the lookout (爵室) on top
        P.rect(27, 6, 9, 4, F.plaster); P.rect(27, 6, 1, 4, F.plasterLit); latticeP(P, 29, 7, 5, 2);
        roofP(P, 28, 34, 3, 5, 2);
        P.px(31, 2, F.rimHi);
        // the steering oar over the stern
        P.line(61, 35, 67, 44, '#2a2034'); P.rect(66, 42, 2, 3, '#2a2034'); P.px(66, 42, F.rimDim);
        return { cv: P.canvas(), wl: 45, oars: [12, 17, 22, 27, 32, 37, 42, 47, 52], portY: 41, oarL: 4, oarR: 2.3, len: 64, kind: 'tower' };
      })();
      // 艨艟, the hide-roofed assault boat
      const meng = (() => {
        const P = new K.Painter(40, 16);
        const m = new Uint8Array(40 * 16);
        P.ellipse(18, 12, 14, 7, F.hide, { rec: m });
        for (let x = 7; x <= 30; x += 4) for (let y = 0; y < 12; y++) if (m[y * 40 + x]) P.px(x, y, F.hideBand);
        for (let x = 4; x <= 20; x++) for (let y = 0; y < 12; y++) if (m[y * 40 + x]) { P.px(x, y, F.hideLit); break; }
        for (let x = 21; x <= 31; x++) for (let y = 0; y < 12; y++) if (m[y * 40 + x]) { P.px(x, y, '#6a4048'); break; }
        for (let x = 6; x <= 30; x += 3) P.px(x, 10, F.port);
        P.poly([[0, 10], [3, 12], [33, 12], [37, 8], [36, 11], [33, 15], [4, 15], [1, 13]], F.hull);
        P.line(0, 10, 3, 12, F.rimHi); P.rect(3, 12, 14, 1, F.rim); P.rect(17, 12, 16, 1, F.rimDim);
        for (let x = 8; x <= 28; x += 5) P.px(x, 13, F.port);
        return { cv: P.canvas(), wl: 15, oars: [8, 13, 18, 23, 28], portY: 13, oarL: 3, oarR: 2.6, len: 36, kind: 'meng', flag: { x: 34, y: 0, pole: 9 } };
      })();
      // 走舸, the light boat: four rowers and a helmsman, drawn live so they can pull
      const zou = (() => {
        const P = new K.Painter(24, 10);
        P.poly([[0, 5], [3, 7], [18, 7], [21, 4], [20, 7], [17, 9], [3, 9], [1, 8]], F.hull);
        P.line(0, 5, 3, 7, F.rimHi); P.rect(3, 7, 9, 1, F.rim); P.rect(12, 7, 6, 1, F.rimDim);
        P.rect(4, 8, 13, 1, F.hullMid);
        return { cv: P.canvas(), wl: 9, oars: [5, 8, 11, 14], portY: 7, oarL: 3, oarR: 3.2, len: 21, kind: 'zou', rowers: [5, 8, 11, 14] };
      })();
      // the general's banner: 漢 on red
      {
        const fw = 13, fh = 14;
        const bn = PX.canvas(fw, fh), c = bn.ctx;
        c.fillStyle = '#b8302a'; c.fillRect(0, 0, fw, fh);
        c.fillStyle = '#e8b44a'; c.fillRect(0, 0, fw, 1); c.fillRect(0, 0, 1, fh);
        c.fillStyle = '#6e1a22'; c.fillRect(1, fh - 1, fw - 1, 1); c.fillRect(fw - 1, 1, 1, fh - 1);
        const g = PX.glyph('漢', { size: 10, color: '#ffe8b4', threshold: 0.45 });
        c.drawImage(g, Math.round((fw - g.width) / 2) + 1, Math.round((fh - g.height) / 2) + 1);
        st.hanFlag = bn;
      }
      // bake each kind of ship: hull + oars at 8 points of the stroke, its wake at 4 dash phases, the churn
      const cruise = Math.max(7, w / 45);
      for (const sh of [tower, meng, zou]) {
        const cv = sh.cv, W2 = cv.width, H2 = cv.height + 4, wl = sh.wl;
        sh.fw = W2; sh.fh = H2;
        const sheet = PX.canvas(W2 * 8, H2), g = sheet.ctx;
        for (let k = 0; k < 8; k++) {
          const phi = (k / 8) * PX.TAU, X = k * W2;
          g.drawImage(cv, X, 0);
          const dx = -Math.cos(phi) * 2.4, wet = Math.sin(phi) > 0;
          const dot = (x, y) => g.fillRect(X + Math.round(x), Math.round(y), 1, 1);
          for (const ox of sh.oars) {
            const tx = ox + dx * 1.3, ty = wl + (wet ? 3 : 1), x0 = ox, y0 = sh.portY;
            const n = Math.max(1, Math.round(Math.max(Math.abs(tx - x0), Math.abs(ty - y0))));
            g.fillStyle = '#4e3e58';
            for (let i = 0; i <= n; i++) dot(x0 + (tx - x0) * (i / n), y0 + (ty - y0) * (i / n));
            g.fillStyle = '#c88a70'; dot(tx, ty); dot(tx, ty - 1);
            if (wet && Math.sin(phi) < 0.45) { g.fillStyle = '#fff0e2'; dot(ox + dx - 1, wl + 1); }
          }
        }
        sh.sheet = sheet;
        const L = Math.round(10 + sh.len * 0.5 + cruise * 0.45), up = Math.ceil(L * 0.07) + 1, wh = up + Math.ceil(L * 0.2) + 3;
        sh.wakeUp = up; sh.ww = L + 2; sh.wh = wh;
        const WB = new PX.Buf(L + 2, wh * 4);
        for (let k = 0; k < 4; k++) for (let d = 1; d < L; d++) {
          if ((d + k) % 4 === 0) continue;
          const a = Math.round((1 - d / L) * 4) / 4 * 0.6;
          if (a <= 0) continue;
          const cN = pk([255, 240, 226], a), cF = pk([255, 240, 226], a * 0.55);
          WB.rect(d, k * wh + up + 1 + Math.round(d * 0.2), d % 3 ? 1 : 2, 1, cN);
          WB.set(d, k * wh + up - Math.round(d * 0.07), cF);
        }
        sh.wake = WB.canvas();
        const ch = PX.canvas(sh.len + 6, 1);
        ch.ctx.fillStyle = 'rgba(255,240,226,0.5)';
        for (let i = 0; i < sh.len + 6; i++) if (i % 5 < 2) ch.ctx.fillRect(i, 0, 1, 1);
        sh.churn = ch;
      }
      // the fleet sails in formation: [ship, offset behind the anchor, waterline below the horizon]
      const fl = tall
        ? [[meng, 46, 11], [tower, 0, 22], [zou, -24, 32]]
        : [[meng, 62, 14], [tower, 0, 26], [zou, 86, 33], [zou, -30, 38]];
      st.fleet = fl.map(([sh, dx, dy], i) => ({ sh, dx, wy: hz + dy, ph: i * 1.7 }));
      // one pass: row in hard from just off the right edge, settle to a cruise, cross the whole river
      // (behind the title, which sits on top) and clear the left edge, wakes and banners included;
      // then the next pass begins. The loop is measured from the canvas width, so it works at any size.
      const lead = -Math.min(...st.fleet.map((f) => f.dx)), tail = Math.max(...st.fleet.map((f) => f.dx + f.sh.len + 14));
      st.fleetX0 = w + lead + 2; // the lead boat's bow is at the edge on arrival
      st.fleetA = Math.min(90, Math.round(w * 0.22)); st.fleetTau = 1.0; // the opening spurt
      st.fleetV = Math.max(7, w / 45); // cruise
      // the path, as a table of anchor x every 0.1 s: once the tower-ship is out of sight behind the
      // left cliff and the title (x < 0.3 w at every layout) the fleet picks up speed, so the river is
      // not left empty for long; the pass ends when the last wake has cleared the left edge
      st.path = [];
      for (let F = st.fleetX0, T = 0; F > -tail - 50 && st.path.length < 6000; T += 0.1) {
        st.path.push(F);
        const spurt = (st.fleetA / st.fleetTau) * Math.exp(-T / st.fleetTau);
        const hurry = 1 + 2 * PX.smooth(PX.clamp((w * 0.3 - F) / 40, 0, 1));
        F -= (spurt + st.fleetV * hurry) * 0.1;
      }
      st.loop = st.path.length * 0.1 + 1;
    },

    frame(s, t, dt) {
      const { ctx, w, h, st } = s;
      const pad = st.pad, hz = st.hz;
      const sc = s.scroll || 0;
      const par = (q) => Math.round(-pad - s.mx * pad * q);
      const vy = (q) => Math.round(sc * q);

      // the arrival clock: ph = seconds into the current round of the moment (-1 before arrival)
      const ph = s.lt < 0 ? -1 : s.lt % st.loop;
      const env = ph < 0 ? 0 : ph < 0.4 ? PX.smooth(ph / 0.4) : PX.smooth(PX.clamp(1 - (ph - 0.4) / 2.6, 0, 1));
      const pdot = (x, y) => ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
      const pline = (x0, y0, x1, y1) => {
        const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let i = 0; i <= n; i++) pdot(x0 + (x1 - x0) * (i / n), y0 + (y1 - y0) * (i / n));
      };

      /* sky, rays, clouds, birds */
      ctx.drawImage(st.sky, par(0.04), 0);
      ctx.globalAlpha = 0.055 + Math.sin(t * 0.45) * 0.02;
      ctx.drawImage(st.rays, par(0.04), 0);
      // sunrise swell: the sunward rays flare and a ring of light crests around the disc
      if (env > 0.01) {
        ctx.globalAlpha = 0.16 * env;
        ctx.drawImage(st.raysR, par(0.04), 0);
        const sxs = st.sunX + par(0.04), r0 = 17 + Math.round((1 - env) * 3);
        ctx.globalAlpha = 1;
        for (const [r, a] of [[r0, 0.5], [r0 + 3, 0.22]]) {
          ctx.fillStyle = `rgba(255,236,190,${(a * env).toFixed(3)})`;
          for (let k = 0, n = Math.round(r * 6.3); k < n; k++) {
            const an = (k / n) * PX.TAU;
            if (Math.cos(an) < -0.55) continue; // keep the ring's far left off the text
            pdot(sxs + Math.cos(an) * r * 1.05, st.sunY + Math.sin(an) * r);
          }
        }
      }
      ctx.globalAlpha = 1;
      for (const c of st.clouds) {
        const span = w + c.cv.width + 60;
        const x = ((c.x + t * c.v + 30) % span + span) % span - c.cv.width - 30;
        ctx.drawImage(c.cv, Math.round(x + par(0.1) + pad), Math.round(c.y + vy(4)));
      }
      const f = st.flock;
      f.x -= f.v * dt;
      if (f.x < -80) { f.x = w + 40; f.y = hz - 130 - ((t * 37) % 50); }
      for (let i = 0; i < 9; i++) {
        const side = i % 2 ? 1 : -1, q = Math.ceil(i / 2);
        PX.bird(ctx, f.x + q * 6, f.y + side * q * 3, Math.floor(t * 6 + i * 0.7), C.goose, false);
      }
      // a skein of geese bursts out of the sun and climbs away up-right, opening into its V
      {
        const gT = ph - 0.08;
        if (gT > 0 && gT < 16) {
          const dx = 0.84, dy = -0.54, v = 28 - Math.min(10, gT * 2.5);
          const d = gT * v + Math.min(gT, 1) * 6;
          const lx = st.sunX + par(0.04) + dx * d, ly = st.sunY + dy * d;
          const open = PX.smooth(PX.clamp(gT / 1.3, 0, 1));
          for (let i = 0; i < 9; i++) {
            const side = i % 2 ? 1 : -1, q = Math.ceil(i / 2);
            const back = q * 6 * open, lat = side * q * 4 * open;
            const x = lx - dx * back + -dy * lat, y = ly - dy * back + dx * lat;
            if (x > w + 4 || y < -4) continue;
            PX.bird(ctx, x, y, Math.floor(t * 8 + i * 0.9), C.goose, i === 0);
          }
        }
      }

      /* far layers */
      ctx.drawImage(st.far1, par(0.15), vy(10));
      const so = (t * 2.2) % st.seaA.width;
      ctx.drawImage(st.seaA, Math.round(par(0.2) - so), hz - 32 + vy(9));
      ctx.drawImage(st.seaA, Math.round(par(0.2) - so + st.seaA.width), hz - 32 + vy(9));
      ctx.drawImage(st.far2, par(0.25), vy(8));
      const so2 = (t * 3.4) % st.seaB.width;
      ctx.drawImage(st.seaB, Math.round(par(0.3) + so2 - st.seaB.width), hz - 24 + vy(7));
      ctx.drawImage(st.seaB, Math.round(par(0.3) + so2), hz - 24 + vy(7));
      const c3x = par(0.38), c3y = vy(6);
      ctx.drawImage(st.far3, c3x, c3y);
      ctx.drawImage(st.gwall, c3x, c3y);
      for (const fa of st.falls) {
        const x = fa.x + c3x + pad;
        ctx.drawImage(fa.sheet, (Math.floor(t * 30) % 7) * fa.fw, 0, fa.fw, fa.fh, x - 1, fa.y0 + c3y, fa.fw, fa.fh);
        ctx.fillStyle = 'rgba(255,240,226,0.7)';
        for (let i = 0; i < 4; i++) PX.disc(ctx, x + 1 + Math.round(Math.sin(t * 1.4 + i * 1.7) * 3) + (i - 1.5) * 3, hz - 5 + c3y, 2 + (i % 2));
      }

      /* the citadel rock */
      const mx = par(0.5), my = vy(4);
      ctx.drawImage(st.mid, mx, my);
      // first light pours down the rock: a gold band with a bright leading edge sweeps from the
      // watchtower's finial to the water, leaving a warmth that fades behind it
      const sweep = (cv) => {
        if (ph < 0.05 || ph > 3.6) return;
        const y0 = st.sweepTop, span = hz + 3 - y0;
        const out = PX.clamp(1 - (ph - 1.9) / 1.7, 0, 1);
        // in 12-px columns: the light reaches the rock nearest the sun a moment sooner, and each
        // column's front is a little ragged, like light raking down over ledges
        for (let cx = 0; cx < cv.width; cx += 12) {
          const sx = cx + mx;
          if (sx < -12 || sx > w) continue;
          const lag = PX.clamp((sx - (st.sunX - pad)) / w, 0, 1) * 0.18 + (((cx * 37) % 11) / 11) * 0.05;
          const p = PX.smooth(PX.clamp((ph - 0.05 - lag) / 1.45, 0, 1));
          const yF = Math.round(y0 + span * p);
          const edge = p < 1 ? 1 : PX.clamp(1 - (ph - 1.55) / 0.35, 0, 1);
          const bands = [[y0, yF - 5, 0.2 * out], [yF - 5, yF - 2, 0.34 * Math.max(out, edge)], [yF - 2, yF, 0.55 * edge]];
          for (const [a, b, al] of bands) {
            const ya = Math.max(0, a), yb = Math.min(cv.height, b);
            if (yb <= ya || al <= 0.005) continue;
            ctx.globalAlpha = al;
            ctx.drawImage(cv, cx, ya, 12, yb - ya, sx, ya + my, 12, yb - ya);
          }
        }
        ctx.globalAlpha = 1;
      };
      sweep(st.gildB);
      // the cloud bank breathes back and forth around the rock
      const cbx = Math.round(mx - 20 + Math.sin(t * 0.12) * 8), cby = st.cloudBandY + my;
      for (const v of st.veils) { ctx.globalAlpha = v.a; ctx.drawImage(v.cv, Math.round(mx - 20 + Math.sin(t * 0.1 + 1) * 6), cby + 22); }
      ctx.globalAlpha = 1;
      ctx.drawImage(st.cloudBand, cbx, cby);
      ctx.drawImage(st.front, mx, my);
      sweep(st.gildF);
      for (let i = 0; i < st.windows.length; i++) {
        const wd = st.windows[i];
        const flick = Math.sin(t * 2.1 + i * 1.9) + Math.sin(t * 5.3 + i * 0.7);
        if (wd.door) { ctx.fillStyle = flick > 1.2 ? '#fff1c2' : '#ffd88e'; ctx.fillRect(wd.x + mx, wd.y + my, wd.w, Math.max(1, wd.h - 1)); continue; }
        if (flick >= -1.2) continue; // the lattices' steady glow is baked into the rock; only flare-ups are drawn
        ctx.fillStyle = '#fff0b8';
        for (let lx = 0; lx < wd.w; lx += 2) for (let ly = 0; ly < wd.h; ly += 2) ctx.fillRect(wd.x + lx + mx, wd.y + ly + my, 1, 1);
      }
      for (const L of st.lanterns) {
        ctx.globalAlpha = 0.55 + Math.sin(t * 3 + L.x) * 0.1; ctx.drawImage(st.glowA, L.x + mx - 4, L.y + my - 3); ctx.globalAlpha = 1;
        ctx.fillStyle = '#d8402f'; ctx.fillRect(L.x + mx, L.y + my, 1, 2);
        ctx.fillStyle = '#ffd27a'; ctx.fillRect(L.x + mx, L.y + my + 1, 1, 1);
      }
      for (const b of st.banners) PX.flag(ctx, b.x + mx, b.y + my, b.big ? 7 : b.small ? 3 : 5, b.big ? 4 : b.small ? 2 : 3, t + b.x * 0.1, b.c, { pole: '#1e162c', poleH: b.poleH || 10, dir: 1, speed: 5, edge: '#ffd08a', tail: !!b.big });
      ctx.globalAlpha = 0.07 + Math.sin(t * 0.35 + 1) * 0.025;
      ctx.drawImage(st.beams, par(0.04), 0);
      ctx.globalAlpha = 1;
      if (st.rockFall) {
        // a ribbon of water from a cleft beneath the terrace: lip, broken streaks, spray at the foot
        const fa = st.rockFall, x = fa.x + mx + pad, y0 = fa.y0 + my;
        ctx.drawImage(fa.sheet, (Math.floor(t * 38) % 9) * fa.cw, 0, fa.cw, fa.chh, x - fa.ox, y0 - 3, fa.cw, fa.chh);
        ctx.fillStyle = 'rgba(255,244,236,0.4)';
        for (let i = 0; i < 6; i++) PX.disc(ctx, x + 1 + Math.round(Math.sin(t * 1.3 + i * 1.7) * 3) + (i - 2.5) * 3, hz - 2 + my - (i % 3), 2 + (i % 2));
      }
      // cook smoke curling up from the hall
      for (const sm of st.smokes) {
        for (let i = 0; i < 9; i++) {
          const k = ((t * 0.07 + i / 9) % 1);
          const x = sm.x + mx + Math.round(Math.sin(k * 4 + t * 0.5) * 2.5 + k * 9);
          const y = sm.y + my - Math.round(k * 24);
          ctx.fillStyle = `rgba(236,214,222,${(0.26 * (1 - k) * Math.min(1, k * 6)).toFixed(3)})`;
          PX.disc(ctx, x, y, 1.5 + k * 3);
        }
      }
      // cranes gliding past the citadel
      const cr = st.cranes;
      cr.x += cr.v * dt;
      if (cr.x > w + 50) { cr.x = -50; }
      for (let i = 0; i < 3; i++) PX.bird(ctx, cr.x - i * 11, cr.y + i * 4 + Math.sin(t * 0.8 + i) * 1.5, Math.floor(t * 2.5 + i), C.crane, true);

      /* the river */
      st.refl.ctx.clearRect(0, 0, w, hz);
      st.refl.ctx.drawImage(s.cv, 0, 0, w, hz, 0, 0, w, hz);
      PX.reflect(ctx, st.refl, hz, h, w, t, { amp: 1, freq: 0.55, speed: 1.3 });
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = C.water;
      ctx.fillRect(0, hz, w, h - hz);
      ctx.globalCompositeOperation = 'source-over';
      // depth: flat darker bands toward us
      const bands = [[8, 0.1], [20, 0.18], [34, 0.26], [50, 0.36], [64, 0.44], [82, 0.5]];
      for (const [dy, a] of bands) { ctx.fillStyle = `rgba(16,14,38,${a})`; ctx.fillRect(0, hz + dy, w, h - hz - dy); }
      ctx.fillStyle = 'rgba(255,236,196,0.5)';
      ctx.fillRect(st.sunX - pad - 50, hz, 100, 1);
      ctx.fillStyle = 'rgba(255,236,196,0.75)';
      ctx.fillRect(st.sunX - pad - 18, hz, 36, 1);
      // current: we look east, so the Yangtze (東逝水) runs away from us into the sunrise. Streaks are
      // born near us, then slide toward the vanishing point under the sun, shrinking with distance.
      const vpx = st.sunX - pad;
      for (let i = 0; i < 22; i++) {
        const near = 1 - ((i / 22 + t * 0.045) % 1); // 1 = at our feet, 0 = at the horizon
        const yy = hz + 3 + Math.round(Math.pow(near, 1.4) * (h - hz - 10));
        const k = (yy - hz) / (h - hz);
        const len = 2 + Math.round((yy - hz) * 0.25) + Math.round((i % 3) * 3 * k);
        const lane = (((i * 113) % 220) / 220 - 0.5) * w * 2.2;
        const xx = Math.round(vpx + lane * k - len / 2);
        ctx.fillStyle = i % 2 ? 'rgba(255,214,186,0.35)' : 'rgba(170,150,210,0.32)';
        ctx.fillRect(xx, yy, len, 1);
      }
      // wave troughs nearer us break the mirrored sky into strips (and the sun's mirror into glints)
      for (let i = 0; i < st.trough.length; i++) {
        const q = st.trough[i], o = ((Math.round(t * q.v) % q.span) + q.span) % q.span;
        ctx.drawImage(st.troughCv, q.span - o, i, q.span, 1, -q.len, q.yy, q.span, 1);
      }
      // the sun's road of gold: bright under the sun, breaking up and fading before it reaches us
      const sx = st.sunX - pad;
      for (let i = 0; i < 24; i++) {
        const q = i / 24;
        const yy = hz + 1 + Math.floor(Math.pow(q, 1.5) * (h - hz) * 0.5);
        const spread = 3 + (yy - hz) * 0.26;
        if (i > 12 && (i + Math.floor(t * 2)) % (i > 18 ? 2 : 3) === 0) continue;
        const ph = Math.sin(t * 2.4 + i * 2.1) * 0.5 + 0.5;
        const len = Math.max(2, Math.round((ph * 0.7 + 0.3) * spread * 0.9));
        ctx.fillStyle = q > 0.75 ? (ph > 0.62 ? 'rgba(248,184,128,0.7)' : 'rgba(200,140,120,0.5)') : ph > 0.62 ? '#fff3cc' : '#f8b880';
        ctx.fillRect(Math.round(sx + Math.sin(t * 1.6 + i * 3.3) * spread * 0.55 - len / 2), yy, len, 1);
      }
      // morning mist lying on the river, drifting across it on the gorge wind (stepped lozenges, not bars)
      for (let i = 0; i < 4; i++) {
        const mw = 70 + (i % 2) * 50, yy = hz - 3 + i * 4;
        const xx = Math.round(((t * (1.6 + i * 0.7) + i * 150) % (w + mw * 2)) - mw);
        ctx.fillStyle = i < 2 ? 'rgba(255,220,190,0.16)' : 'rgba(200,176,212,0.13)';
        ctx.fillRect(xx + 12, yy - 2, mw - 24, 1);
        ctx.fillRect(xx + 4, yy - 1, mw - 8, 1);
        ctx.fillRect(xx, yy, mw, 2);
        ctx.fillRect(xx + 6, yy + 2, mw - 14, 1);
      }
      for (const j of st.junks) {
        j.x += j.v * dt;
        if (j.x > w + 30) j.x = -30; if (j.x < -30) j.x = w + 30;
        const bob = Math.round(Math.sin(t * 1.6 + j.y) * 0.6);
        const cw = j.cv.width, chh = j.cv.height;
        const bx = Math.round(j.x), by = j.y - chh + bob;
        ctx.globalAlpha = 0.28;
        ctx.save(); ctx.scale(1, -1); ctx.drawImage(j.cv, bx, -(by + chh * 2 - 1)); ctx.restore();
        ctx.globalAlpha = 1;
        ctx.drawImage(j.cv, bx, by);
        if (cw > 10) { ctx.fillStyle = 'rgba(255,230,200,0.5)'; ctx.fillRect(bx + 1 + ((t * 4) | 0) % 3, j.y + 1 + bob, cw - 4, 1); }
      }

      // when the light reaches the water, a glitter runs out along the river from the rock's foot
      {
        const gT = ph - 1.6;
        if (gT > 0 && gT < 1.8) {
          const cx0 = st.cX + mx, spread = 8 + gT * 120;
          ctx.fillStyle = `rgba(255,234,186,${(0.62 * (1 - gT / 1.8)).toFixed(3)})`;
          for (let r = 0; r < 4; r++) {
            const yy = hz + 1 + r * 2 + (r > 1 ? r - 1 : 0), ln = 4 - r;
            for (let x = Math.round(cx0 - spread) + r * 3; x < cx0 + spread; x += 7 + r) {
              if (x < st.sunX - pad || ((x + r + Math.floor(t * 10)) % 3) === 0) continue;
              ctx.fillRect(x, yy, ln, 1);
            }
          }
        }
      }
      // the war fleet
      {
        const P = st.path, i = Math.floor(ph * 10), k = ph * 10 - i;
        const live = ph >= 0 && i < P.length - 1;
        const F0 = live ? P[i] + (P[i + 1] - P[i]) * k : ph < 0 ? st.fleetX0 + 40 : -9999;
        const speed = live ? (P[i] - P[i + 1]) * 10 : 0;
        st.towerOn = F0 < w - 10 && F0 + 64 > 0; // the tower-ship is in sight (the salutes wait for it)
        for (const f of st.fleet) this.ship(s, f, F0 + f.dx, speed, ph, t, pdot, pline);
        ctx.globalAlpha = 1;
      }

      /* foreground */
      const fx = Math.round(-s.mx * 3), fy = -vy(6);
      ctx.drawImage(st.cliffs, fx, fy);
      // vines trailing down the face, stirring in the gorge wind
      for (const v of st.vines) {
        // a mat of leaves at the lip, then a strand that thins toward its tip (8 baked sway poses)
        const sway = Math.sin(t * 0.9 + v.ph) * 1.3 + Math.sin(t * 2.1 + v.ph * 2) * 0.4;
        ctx.drawImage(st.vineSheet, PX.clamp(Math.round((sway + 1.75) / 0.5), 0, 7) * 11, v.row * st.vineCH, 11, v.len + 2, v.x + fx - 5, v.y + fy, 11, v.len + 2);
      }
      if (st.lamp) {
        const fl = Math.sin(t * 7.3) * 0.5 + Math.sin(t * 3.1 + 1) * 0.5;
        ctx.globalAlpha = 0.32 + fl * 0.06; ctx.drawImage(st.glowB, st.lamp.x + fx - 4, st.lamp.y + fy - 4); ctx.globalAlpha = 1;
        ctx.fillStyle = fl > 0.4 ? '#ffe2a0' : '#ffc070';
        ctx.fillRect(st.lamp.x + fx, st.lamp.y + fy - 1, 1, 1);
        ctx.fillStyle = '#8a4a3a';
        ctx.fillRect(st.lamp.x + fx, st.lamp.y + fy, 1, 1);
      }
      for (const p of st.planks) {
        ctx.globalAlpha = 0.4 + Math.sin(t * 2.6 + p.x) * 0.08; ctx.drawImage(st.glowA, p.x + fx - 4, p.y + fy - 3); ctx.globalAlpha = 1;
        ctx.fillStyle = '#d8402f'; ctx.fillRect(p.x + fx, p.y + fy, 1, 2);
      }
      for (const r of st.reeds) {
        ctx.drawImage(st.reedSheet, (Math.round(Math.sin(t * 1.3 + r.ph) * 2) + 2) * 7, r.row * st.reedCH, 7, r.hgt + 2, r.x + fx - 3, r.y + fy - r.hgt - 1, 7, r.hgt + 2);
      }
      if (st.isle) this.isle(s, st.isle, fx, fy, ph, t, pdot, pline);
      ctx.drawImage(st.branch, Math.round(Math.sin(t * 0.9) * 0.8 - s.mx * 5), Math.round(-sc * 14));
      if (st.petalSrc.length && Math.random() < dt * 1.8) {
        const [px0, py0] = st.petalSrc[Math.floor(Math.random() * st.petalSrc.length)];
        st.petals.add({ x: px0, y: py0, vx: -6 - Math.random() * 8, vy: 5 + Math.random() * 4, life: 18, p: Math.random() * 6 });
      }
      st.petals.step(dt, (q) => { if (q.y > h || q.x < -4) q.life = 0; });
      for (const q of st.petals.p) {
        const fl = Math.sin(t * 5 + q.p);
        ctx.fillStyle = fl > 0 ? C.blossom[2] : C.blossom[1];
        ctx.fillRect(Math.round(q.x + Math.sin(t * 2 + q.p) * 3), Math.round(q.y), fl > 0.5 ? 2 : 1, 1);
      }
      ctx.drawImage(st.edge, 0, h - st.edge.height);
    },

    /** one ship of the fleet: reflection, wake and foam, hull, oars in time, crew and banners */
    ship(s, f, x, speed, ph, t, pdot, pline) {
      const { ctx, w, st } = s;
      const sh = f.sh, cv = sh.cv;
      if (x > w + 4 || x + sh.len + 80 < 0) return;
      const bob = Math.round(Math.sin(t * 1.5 + f.ph) * 0.6);
      const bx = Math.round(x), wy = f.wy + bob, by = wy - sh.wl;
      // reflection
      ctx.globalAlpha = 0.2;
      ctx.save(); ctx.scale(1, -1); ctx.drawImage(cv, bx, -(wy + cv.height)); ctx.restore();
      // the wake: two arms opening behind the stern in running dashes (stretched while she spurts in)
      const sx = bx + sh.len, len = Math.round(10 + sh.len * 0.5 + speed * 0.45);
      ctx.globalAlpha = 1;
      ctx.drawImage(sh.wake, 0, (Math.floor(t * 9) % 4) * sh.wh, sh.ww, sh.wh, sx - 2, wy - sh.wakeUp, Math.max(sh.ww, len), sh.wh);
      // a churn along the hull
      ctx.drawImage(sh.churn, ((Math.floor(t * 7) + (f.ph | 0)) % 5) + 2, 0, sh.len - 4, 1, bx + 2, wy + 1, sh.len - 4, 1);
      // the bow wave, bigger while she is still driving in hard
      ctx.fillStyle = '#fff0e2';
      ctx.globalAlpha = 0.85;
      const nb = 2 + Math.min(4, Math.round(speed / 14));
      for (let i = 0; i < nb; i++) ctx.fillRect(bx - 1 - i, wy - (i === 1 ? 1 : 0) + (i > 2 ? 1 : 0), 1, 1);
      if (speed > 16) for (let i = 0; i < 3; i++) if (Math.sin(t * 23 + i * 2.1 + f.ph) > 0) pdot(bx - 2 - i * 2, wy - 2 - (i % 2));
      ctx.globalAlpha = 1;
      // hull and oars in unison (8 baked points of the stroke): the blade pulls aft in the water
      const phi = t * sh.oarR * 2.2 + f.ph;
      ctx.drawImage(sh.sheet, (((Math.floor((phi / PX.TAU) * 8) % 8) + 8) % 8) * sh.fw, 0, sh.fw, sh.fh, bx, by, sh.fw, sh.fh);
      const wet = Math.sin(phi) > 0;
      if (sh.kind === 'tower') {
        // the general at the prow: plumed helmet, armour rim-lit by the sunrise, red cloak streaming aft;
        // when the fleet is in, he raises his sword toward the sun
        const gx = bx + 3, g0 = by + 24;
        const fr = Math.floor(t * 6) % 2;
        ctx.fillStyle = '#e0442e'; pdot(gx + 1, g0); pdot(gx + 2 + fr, g0 - 1 + fr);
        ctx.fillStyle = '#3a3048'; ctx.fillRect(gx, g0 + 1, 2, 1);
        ctx.fillStyle = '#ffd8a0'; pdot(gx, g0 + 1);
        ctx.fillStyle = '#5a3a3a'; ctx.fillRect(gx, g0 + 2, 2, 1);
        ctx.fillStyle = '#ffc890'; pdot(gx, g0 + 2);
        ctx.fillStyle = '#b8302a'; ctx.fillRect(gx + 2, g0 + 3, 2, 4); ctx.fillRect(gx + 4, g0 + 4 + fr, 1, 3); pdot(gx + 5, g0 + 6 - fr);
        ctx.fillStyle = '#2c2440'; ctx.fillRect(gx, g0 + 3, 2, 4); ctx.fillRect(gx, g0 + 7, 1, 3); ctx.fillRect(gx + 2, g0 + 7, 1, 3);
        ctx.fillStyle = '#f0a070'; ctx.fillRect(gx, g0 + 3, 1, 4); pdot(gx, g0 + 8);
        ctx.fillStyle = '#e8b44a'; ctx.fillRect(gx, g0 + 6, 3, 1);
        // first as the fleet comes in, then again every 12 s of the pass
        const rq = ph > 2.2 ? (ph - 2.2) % 12 : -1;
        const raise = rq >= 0 ? PX.clamp(rq / 0.3, 0, 1) * PX.clamp((4.3 - rq) / 0.4, 0, 1) : 0;
        if (raise > 0) {
          const ex = gx - 1 - Math.round(raise * 2), ey = g0 + 3 - Math.round(raise * 7);
          ctx.fillStyle = '#2c2440'; pdot(gx - 1, g0 + 3);
          ctx.fillStyle = '#e8e0ee'; pline(gx - 1, g0 + 2, ex, ey);
          if (rq > 0.25 && rq < 1.1 && Math.floor(t * 8) % 2 === 0) { ctx.fillStyle = '#fffbea'; pdot(ex, ey - 1); pdot(ex - 1, ey); pdot(ex + 1, ey); pdot(ex, ey + 1); }
        } else { ctx.fillStyle = '#2c2440'; pdot(gx - 1, g0 + 4); ctx.fillStyle = '#d8d0e0'; pline(gx - 1, g0 + 5, gx - 1, g0 + 8); }
        // soldiers along the stern bulwark, spears up; the standard-bearer under the great banner
        for (const sx2 of [49, 53, 57]) {
          const hb = (Math.sin(t * 2.2 + sx2) > 0.85 ? -1 : 0);
          ctx.fillStyle = '#2a2238'; ctx.fillRect(bx + sx2, by + 27 + hb, 2, 3);
          ctx.fillStyle = '#4a3036'; pdot(bx + sx2, by + 28 + hb);
          ctx.fillStyle = '#d88a68'; pdot(bx + sx2, by + 27 + hb);
          if (sx2 < 57) { ctx.fillStyle = '#3a2c3c'; ctx.fillRect(bx + sx2 + 2, by + 21, 1, 8); ctx.fillStyle = '#ffd8a6'; pdot(bx + sx2 + 2, by + 21); }
        }
        ctx.fillStyle = '#1e162c'; ctx.fillRect(bx + 59, by - 5, 1, 35);
        ctx.fillStyle = '#e8b44a'; pdot(bx + 59, by - 6);
        const fl = st.hanFlag;
        for (let i = 0; i < fl.width; i++) {
          const wv = Math.round(Math.sin(t * 4.2 - i * 0.7) * Math.min(1.3, i * 0.3));
          ctx.drawImage(fl, i, 0, 1, fl.height, bx + 60 + i, by - 4 + wv, 1, fl.height);
        }
        PX.flag(ctx, bx + 31, by - 7, 8, 3, t, '#e8b44a', { pole: '#1e162c', poleH: 8, dir: 1, speed: 6, edge: '#fff0c0', tail: true });
        PX.flag(ctx, bx + 9, by + 17, 5, 3, t + 1, '#c8372d', { pole: '#1e162c', poleH: 13, dir: 1, speed: 7, edge: '#ffd08a' });
      } else if (sh.kind === 'meng') {
        PX.flag(ctx, bx + sh.flag.x, by + sh.flag.y, 4, 2, t + f.ph, '#c8372d', { pole: '#1e162c', poleH: sh.flag.pole, dir: 1, speed: 7, edge: '#ffd08a' });
      } else if (sh.kind === 'zou') {
        // four rowers in straw hats, leaning back on each stroke, and a helmsman at the stern
        const lean = wet && -Math.cos(phi) > -0.2 ? 1 : 0;
        for (const r of sh.rowers) {
          const rx = bx + r + lean;
          ctx.fillStyle = '#6a5040'; ctx.fillRect(rx - 1, by + 3, 3, 1);
          ctx.fillStyle = '#ffcf96'; pdot(rx - 1, by + 3);
          ctx.fillStyle = '#3a2c3c'; pdot(rx, by + 4);
          ctx.fillStyle = '#2a2238'; ctx.fillRect(rx, by + 5, 2, 2);
          ctx.fillStyle = '#d88a68'; pdot(rx, by + 5);
        }
        ctx.fillStyle = '#2a2238'; ctx.fillRect(bx + 18, by + 2, 1, 5);
        ctx.fillStyle = '#ffcf96'; pdot(bx + 18, by + 1);
        ctx.fillStyle = '#2a2034'; pline(bx + 19, by + 5, bx + 23, wy + 1);
        PX.flag(ctx, bx + 20, by - 4, 3, 2, t + f.ph, '#c8372d', { pole: '#1e162c', poleH: 9, dir: 1, speed: 8 });
      }
    },

    /** 白髮漁樵: the old fisherman casts as the moment begins; the woodcutter toasts the passing fleet */
    isle(s, I, ox, oy, ph, t, pdot, pline) {
      const { ctx } = s;
      // the jar of wine between them (一壺濁酒喜相逢)
      const JX = I.jx + ox, JY = I.jy + oy;
      ctx.fillStyle = '#5a3226'; ctx.fillRect(JX - 1, JY - 3, 3, 3);
      ctx.fillStyle = '#e0905a'; pdot(JX - 1, JY - 3);
      ctx.fillStyle = '#2a1a1a'; pdot(JX, JY - 4);
      ctx.fillStyle = '#c8372d'; pdot(JX, JY - 2);
      // the woodcutter, a bundle of firewood on his back
      const WX = I.wx + ox, WY = I.wy + oy;
      ctx.fillStyle = '#1e1828'; pdot(WX, WY - 1); pdot(WX + 2, WY - 1);
      ctx.fillStyle = '#2e2a3a'; ctx.fillRect(WX, WY - 2, 3, 1);
      ctx.fillStyle = '#5a4232'; ctx.fillRect(WX, WY - 6, 3, 4);
      ctx.fillStyle = '#e0a070'; ctx.fillRect(WX, WY - 6, 1, 4);
      ctx.fillStyle = '#6a4438'; pdot(WX, WY - 7);
      ctx.fillStyle = '#1e1828'; ctx.fillRect(WX + 1, WY - 8, 1, 2); pdot(WX + 1, WY - 9);
      ctx.fillStyle = '#ffc890'; pdot(WX, WY - 8);
      ctx.fillStyle = '#6a4a32'; ctx.fillRect(WX + 3, WY - 9, 2, 6);
      ctx.fillStyle = '#9a7650'; pdot(WX + 3, WY - 10); pdot(WX + 5, WY - 11); pdot(WX + 4, WY - 10);
      ctx.fillStyle = '#d0a860'; ctx.fillRect(WX + 3, WY - 6, 2, 1);
      const toast = s.st.towerOn && ph >= 2.2 && ((ph - 2.2) % 9) < 2.4;
      if (toast) {
        ctx.fillStyle = '#5a4232'; pline(WX - 1, WY - 6, WX - 2, WY - 8);
        ctx.fillStyle = '#f0c878'; ctx.fillRect(WX - 3, WY - 10, 2, 1); pdot(WX - 2, WY - 9);
      } else {
        ctx.fillStyle = '#5a4232'; pdot(WX - 1, WY - 5);
        ctx.fillStyle = '#f0c878'; pdot(WX - 2, WY - 4);
      }
      // the white-haired fisherman on the boulder, in a straw hat and grey-blue robe
      const X = I.fx + ox, Y = I.fy + oy;
      ctx.fillStyle = '#7a5e44'; ctx.fillRect(X - 2, Y - 6, 5, 1);
      ctx.fillStyle = '#a8865a'; ctx.fillRect(X - 1, Y - 7, 3, 1);
      ctx.fillStyle = '#ffd8a0'; pdot(X - 2, Y - 6); pdot(X - 1, Y - 7);
      ctx.fillStyle = '#6a4a40'; pdot(X, Y - 5);
      ctx.fillStyle = '#f2ecee'; pdot(X + 1, Y - 5); pdot(X - 1, Y - 4); pdot(X, Y - 4);
      ctx.fillStyle = '#46566a'; ctx.fillRect(X + 1, Y - 4, 2, 3); ctx.fillRect(X - 2, Y - 2, 3, 1);
      ctx.fillStyle = '#c8a090'; pdot(X + 1, Y - 4);
      ctx.fillStyle = '#2a2a3a'; pdot(X - 3, Y - 1);
      // the rod: drawn back, cast out over the water, then settles; a nibble now and then
      const c = ph < 0 ? 1 : PX.clamp(ph / 0.75, 0, 1);
      const ang = c < 0.35 ? PX.lerp(-2.5, -1.7, PX.smooth(c / 0.35)) : c < 0.7 ? PX.lerp(-1.7, -2.85, PX.smooth((c - 0.35) / 0.35)) : PX.lerp(-2.85, -2.55, PX.smooth((c - 0.7) / 0.3));
      const nib = ph > 1 && ((ph - 1) % 4.3) < 0.5 ? Math.sin((ph - 1) * 30) * 0.06 : 0;
      const HX = X - 1, HY = Y - 3, RL = 15;
      const TX = HX + Math.cos(ang + nib) * RL, TY = HY + Math.sin(ang + nib) * RL;
      ctx.fillStyle = '#4a3630'; pline(HX, HY, TX, TY);
      ctx.fillStyle = '#c8a070'; pdot(TX, TY);
      const BX = X - 19, BY = Y + 3;
      let px, py;
      if (ph >= 0 && ph < 0.4) { px = TX; py = TY + 3; }
      else if (ph >= 0.4 && ph < 0.9) { const q = (ph - 0.4) / 0.5; px = PX.lerp(TX, BX, q); py = PX.lerp(TY, BY, q) - Math.sin(q * Math.PI) * 7; }
      else { px = BX; py = BY + (Math.sin(t * 2.2) > 0.6 || nib ? 1 : 0); }
      ctx.fillStyle = 'rgba(240,228,222,0.5)';
      const sag = ph >= 0.9 || ph < 0 ? 2 : 0, mxp = (TX + px) / 2, myp = (TY + py) / 2 + sag;
      pline(TX, TY, mxp, myp); pline(mxp, myp, px, py);
      ctx.fillStyle = '#e0442e'; pdot(px, py);
      ctx.fillStyle = '#fff0e2'; pdot(px, py - 1);
      // rings where it lands, and again with each nibble
      if (ph >= 0.9) {
        const age = Math.min(ph - 0.9, (ph - 1) % 4.3 + (ph > 1 ? 0 : 9));
        if (ph - 0.9 < 0.3) { pdot(BX - 1, BY - 2); pdot(BX + 1, BY - 3); pdot(BX, BY - 4 + Math.round((ph - 0.9) * 6)); }
        if (age < 1.3) {
          const r = 1 + Math.round(age * 5);
          ctx.fillStyle = `rgba(255,236,220,${(0.6 * (1 - age / 1.3)).toFixed(3)})`;
          ctx.fillRect(BX - r - 1, BY + 1, 2, 1); ctx.fillRect(BX + r, BY + 1, 2, 1);
          if (r > 2) { ctx.fillRect(BX - 1, BY + 2, 3, 1); }
        }
      }
    },
  });
})();
