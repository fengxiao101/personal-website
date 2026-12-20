/* =====================================================================
   EPILOGUE · 青山依舊在，幾度夕陽紅
   "The green hills remain; how many times has the sunset glowed red."
   The great river at dusk, after all the battles. Ranks of karst hills
   recede into evening haze — rose far away, violet in the middle, jade
   close by — and a huge red-gold sun settles into a notch between two
   peaks, laying a broken road of light across the water. On a small isle
   a woodcutter's thatched hut sends up its supper smoke under willows;
   a white-haired fisherman drifts in his skiff across the light. On a
   headland at the left an old river watchtower has lit its lamps.
   Key light: the setting sun, BEHIND everything — every face toward us
   lies in cool shade, every edge that faces the sun carries a warm rim.
   The sky starts at the page's night (#07060d) and glows downward.
   ===================================================================== */
(function () {
  const K = PX.K;
  const C = {
    sky: ['#07060d', '#09070f', '#0c0915', '#100b1b', '#150d22', '#1b1029', '#221330', '#2b1636', '#35193c', '#411c41', '#4f1f45', '#5f2348', '#71284a', '#852e4b', '#99354b', '#ad3f4a', '#c04b49', '#d05a48', '#de6c47', '#e98248', '#f19a4e', '#f7b25a', '#fbc86c', '#fdda84'],
    halo: '#ffcf7e',
    sun: { red: '#e4513a', red2: '#f06a3c', mid: '#f98c46', gold: '#fdb458', core: '#ffd888', hot: '#fff0c0' },
    star: ['#4a3c66', '#8a7aa8', '#d8ccee'],
    streakHi: ['#1a1029', '#2e1838'], // body, lower rim — high, in the night part of the sky
    streakMid: ['#4a1e40', '#8c3448'],
    streakLow: ['#7a2a44', '#ffb262'],
    streakSun: ['#6a2440', '#ffd27e'],
    // hills, far → near; each with a warm palette (in the sun's haze) and a cool one (away from it)
    L0w: { base: '#8e4c62', light: '#d8806c', shadow: '#82465e' },
    L0: { base: '#6c4a6c', light: '#8a5a72', shadow: '#624468' },
    L1w: { base: '#673a58', light: '#b4625e', shadow: '#5a3454', stroke: '#523050' },
    L1: { base: '#433858', light: '#5e4862', shadow: '#3a3252', stroke: '#342e4e' },
    L2w: { base: '#22403e', light: '#4c5e52', shadow: '#1c3536' },
    L2: { base: '#1f353d', light: '#2e4749', shadow: '#192d36' },
    L3: { base: '#132527', light: '#203a3a', shadow: '#0e1e22', stroke: '#0c1a1e' },
    rim0: ['#ffe8b0', '#ffc88c', '#f2a07c'],
    rim1: ['#ffd898', '#f8a870', '#d07a66'],
    rim2: ['#ffc47c', '#e88a5a', '#a8645e'],
    rim3: ['#ffb46c', '#d27848', '#8a5048'],
    mist: ['#f09a76', '#a85a68', '#5a4660', '#2c3644'],
    water: ['#f2a45c', '#e07e50', '#c8604c', '#a84c4c', '#883e4a', '#6a3248', '#502844', '#3a203e', '#2a1a36', '#1e142c'],
    refl: ['#6a3852', '#462a46', '#1d2a36', '#111b24', '#0e161e'],
    ripple: ['#ffd090', '#f0905c', '#b05656', '#6e3a52'],
    path: ['#fff4c8', '#ffd888', '#fbb062', '#ee8450', '#c85a4a'],
    tower: {
      stone: '#2a2034', stoneLit: '#e0905e', col: '#4a1e2c', colDark: '#24141e', wall: '#2e2236', wallLit: '#3a2a3e',
      beam: '#1a1220', bracket: '#3a2430', tile: '#2c2236', tileDark: '#211a2c', tileLit: '#3c2e44', eave: '#140e1a',
      ridge: '#140e1a', win: '#5a2c24', winLit: '#ffb860', shadow: '#1a1220', door: '#1a0e16',
    },
    bluff: { base: '#1a2a32', mid: '#22363a', strata: '#152229', lit: '#d07a4c', rim: '#ffc07a' },
    isle: { body: '#152428', top: '#1c3232', grass: '#22403a', rim: '#ffb46a', rim2: '#c8784e', sand: '#e89a60', sandDk: '#7a4a48' },
    hut: { wall: '#3a2a30', wallDk: '#2a1e26', post: '#1c1218', thatch: '#4a3434', thatchDk: '#33242a', thatchLit: '#f0a860', win: '#ffbe6a', winDk: '#c86a3a', fence: '#1e1418' },
    wood: ['#2a1a1c', '#6a3a2a', '#d88850'],
    tree: { deep: '#0f1a1a', dk: '#152624', md: '#1d3430', lt: '#2c4a3c', hi: '#d8a05a', trunk: '#120e14', bark: '#3a2a2a' },
    fg: { base: '#0e0c16', mid: '#16121f', lit: '#3a2430', rim: '#e88a50', blade: '#1a1020', blade2: '#7a4040', tip: '#f0a868', plume: '#5a3a48', plumeLit: '#e8a070' },
    boat: { hull: '#0e0810', hullLit: '#f0a860', mat: '#120a12', matLit: '#6a3a34', man: '#0e0810', hair: '#f4ead8', hat: '#1c1218', line: '#fbd89a' },
    goose: '#2a1228', gooseFar: '#5a2440',
    smoke: ['#c89aa0', '#a07888', '#7a5a70'],
    sail: '#3a1e34',
  };

  /* -------------------------------------------------- helpers */
  /** layered-crescent billow (clouds of leaves, banks). tones light→dark, light=[lx,ly] direction of light */
  function crescents(P, blobs, tones, light, o = {}) {
    const m = new Uint8Array(P.w * P.h);
    for (const [x, y, r] of blobs) P.ellipse(x, y, r, r * (o.sy || 1), null, { rec: m });
    const offs = o.offs || [0, 1.2, 2.8, 4.8];
    tones.forEach((tone, k) => {
      const d = offs[k] || 0;
      for (const [x, y, r] of blobs) P.ellipse(x - light[0] * d, y - light[1] * d, r * (1 - k * 0.04), r * (1 - k * 0.04) * (o.sy || 1), tone, { clip: m });
    });
    return m;
  }

  /** column tops of a coverage mask */
  function tops(P, mask) {
    const top = new Int16Array(P.w).fill(P.h);
    for (let x = 0; x < P.w; x++) for (let y = 0; y < P.h; y++) if (mask[y * P.w + x]) { top[x] = y; break; }
    return top;
  }

  /** a warm rim along every edge of the silhouette that faces the sun at sunX (backlight) */
  function rimLine(P, mask, sunX, cols, yMax, near) {
    const top = tops(P, mask);
    const R0 = near || 60, R1 = R0 * 2.6;
    for (let x = 1; x < P.w - 1; x++) {
      const y = top[x];
      if (y >= yMax) continue;
      const sd = x < sunX ? 1 : -1, nb = top[x - sd];
      if (nb > y) continue; // this slope turns away from the sun
      const a = top[Math.max(0, Math.min(P.w - 1, x - 3 * sd))], b = top[Math.max(0, Math.min(P.w - 1, x + 3 * sd))];
      if (b < a && a < P.h) continue; // a stair-step on a slope that climbs toward the sun
      const d = Math.abs(x - sunX);
      const col = d < R0 ? cols[0] : d < R1 ? cols[1] : cols[2];
      P.px(x, y, col);
      for (let k = nb + 1; k < y; k++) P.px(x, k, col, { clip: mask });
      if (d < R0 * 0.8 && y + 1 < yMax) P.px(x, y + 1, cols[1], { clip: mask });
    }
    return top;
  }

  /** mirror the painted pixels of src above `base` into dst below it, in one flat tone */
  function reflectInto(dst, src, base, hex, o = {}) {
    const W = src.w, d = src.buf.d, sq = o.squash || 0.85, maxD = o.maxD || 999, y0 = o.y0 || 0;
    const brk = o.breaks;
    for (let y = y0; y < base; y++) {
      const ry = base + Math.round((base - 1 - y) * sq);
      if (ry - base > maxD || ry >= dst.h) continue;
      for (let x = 0; x < W; x++) if (d[y * W + x] && !(brk && brk(x, ry))) dst.px(x, ry, hex);
    }
  }

  /** set every edge pixel of the painted art inside a box that faces the sun (to the right, and up) */
  function rimBox(P, x0, y0, x1, y1, side, hexSide, hexTop) {
    const d = P.buf.d, W = P.w;
    const out = [];
    for (let y = Math.max(1, y0); y <= Math.min(P.h - 2, y1); y++) for (let x = Math.max(1, x0); x <= Math.min(W - 2, x1); x++) {
      const i = y * W + x;
      if (!d[i]) continue;
      if (!d[i + side]) out.push([x, y, hexSide]);
      else if (hexTop && !d[i - W]) out.push([x, y, hexTop]);
    }
    for (const [x, y, c] of out) P.px(x, y, c);
  }


  /* designed karst silhouettes: [u (-1..1 of half width), v (0..1 of height)] */
  const PROF = {
    tower: [[-1, 0], [-0.93, 0.28], [-0.87, 0.6], [-0.76, 0.84], [-0.54, 0.97], [-0.2, 1], [0.16, 0.98], [0.48, 0.9], [0.7, 0.74], [0.85, 0.5], [0.94, 0.22], [1, 0]],
    needle: [[-1, 0], [-0.82, 0.46], [-0.64, 0.8], [-0.38, 0.97], [-0.04, 1], [0.3, 0.97], [0.58, 0.84], [0.8, 0.52], [1, 0]],
    lean: [[-1, 0], [-0.86, 0.3], [-0.7, 0.62], [-0.48, 0.86], [-0.16, 0.98], [0.14, 1], [0.38, 0.95], [0.56, 0.82], [0.66, 0.6], [0.76, 0.34], [0.88, 0.12], [1, 0]],
    twin: [[-1, 0], [-0.88, 0.36], [-0.74, 0.7], [-0.56, 0.92], [-0.38, 1], [-0.2, 0.9], [-0.06, 0.74], [0.08, 0.72], [0.24, 0.82], [0.42, 0.86], [0.6, 0.76], [0.78, 0.5], [0.92, 0.22], [1, 0]],
    shoulder: [[-1, 0], [-0.86, 0.22], [-0.7, 0.4], [-0.56, 0.46], [-0.44, 0.56], [-0.32, 0.82], [-0.14, 0.98], [0.08, 1], [0.28, 0.92], [0.44, 0.74], [0.6, 0.62], [0.76, 0.5], [0.9, 0.24], [1, 0]],
    cleft: [[-1, 0], [-0.9, 0.4], [-0.78, 0.78], [-0.6, 0.96], [-0.42, 1], [-0.28, 0.93], [-0.16, 0.8], [-0.06, 0.82], [0.06, 0.94], [0.22, 0.97], [0.42, 0.88], [0.62, 0.7], [0.8, 0.42], [0.92, 0.18], [1, 0]],
    hook: [[-1, 0], [-0.9, 0.3], [-0.78, 0.6], [-0.62, 0.82], [-0.36, 0.96], [0, 1], [0.34, 0.98], [0.58, 0.9], [0.7, 0.8], [0.64, 0.72], [0.62, 0.6], [0.7, 0.44], [0.84, 0.24], [1, 0]],
    ridge: [[-1, 0], [-0.86, 0.3], [-0.7, 0.62], [-0.54, 0.8], [-0.4, 0.74], [-0.26, 0.86], [-0.1, 1], [0.08, 0.92], [0.22, 0.7], [0.36, 0.62], [0.5, 0.68], [0.66, 0.56], [0.82, 0.3], [1, 0]],
    dome: [[-1, 0], [-0.8, 0.3], [-0.55, 0.62], [-0.25, 0.86], [0.1, 1], [0.45, 0.88], [0.75, 0.56], [1, 0]],
  };
  /**
   * one karst peak, backlit: a lit sliver on the edge toward the sun, the body in shade,
   * a deeper shadow on the far side, a few vertical strokes. away = +1 if the sun is to the left.
   */
  function karst(P, p, base, pal, away, all, o = {}) {
    let ctrl = PROF[p.prof].map(([u, v]) => [p.x + u * p.flip * p.hw, base - v * p.H]);
    if (p.flip < 0) ctrl.reverse();
    const sp = K.spline(ctrl, 5);
    const m = new Uint8Array(P.w * P.h);
    if (o.trees) {
      // a crest of tree crowns along the upper slopes
      for (let i = 2; i < sp.length - 2; i += 2) {
        const [tx, ty] = sp[i];
        if (base - ty < p.H * 0.3) continue;
        const rr = 1.6 + ((i * 7) % 5) * 0.25;
        P.ellipse(tx + ((i * 3) % 3) - 1, ty + 0.6, rr, rr * 0.85, pal.light, { rec: m });
      }
    }
    sp.push([p.x + p.hw, base + 4], [p.x - p.hw, base + 4]);
    P.poly(sp, pal.light, { rec: m });
    const shift = (dx) => sp.map(([a, b]) => [a + dx, b + Math.abs(dx) * 0.4]);
    P.poly(shift(away * Math.max(1.5, p.hw * (o.sliver || 0.12))), pal.base, { clip: m });
    P.poly(shift(away * p.hw * 1.3), pal.shadow, { clip: m });
    if (o.strokes && pal.stroke) {
      const R = PX.rng(Math.round(p.x * 3 + p.H));
      const n = Math.max(1, Math.round(p.hw / 7));
      for (let s = 0; s < n; s++) {
        const sx = Math.round(p.x + away * p.hw * (0.05 + 0.6 * R()));
        let ty = base; for (let y = 0; y < base; y++) if (m[y * P.w + sx]) { ty = y; break; }
        const y0 = ty + 3 + Math.round(R() * p.H * 0.2), len = Math.round(p.H * (0.15 + 0.3 * R()));
        for (let k = 0; k < len; k++) P.px(sx + Math.round(Math.sin(k * 0.35 + s) * 0.7), y0 + k, pal.stroke, { clip: m });
      }
    }
    if (o.pads) {
      // shrubby ledges clinging to the rock: flat pads, dark in the backlight, a lit lip on top
      const R = PX.rng(Math.round(p.x * 7 + p.H * 3));
      const n = Math.max(1, Math.round(p.H / 16));
      for (let s = 0; s < n; s++) {
        const y = Math.round(base - p.H * (0.2 + 0.6 * R()));
        let a = -1, b = -1;
        for (let x = Math.floor(p.x - p.hw); x <= Math.ceil(p.x + p.hw); x++) if (m[y * P.w + x]) { if (a < 0) a = x; b = x; }
        if (a < 0 || b - a < 5) continue;
        const rx = Math.max(2, (b - a) * (0.18 + R() * 0.16)), cx2 = a + rx + R() * (b - a - rx * 2);
        P.ellipse(cx2, y, rx, Math.max(1.2, rx * 0.32), pal.pad || pal.shadow, { clip: m });
        P.rect(cx2 - rx * 0.6, Math.round(y - Math.max(1.2, rx * 0.32)), rx * 1.2, 1, pal.padLit || pal.light, { clip: m });
      }
    }
    for (let i = 0; i < m.length; i++) if (m[i]) all[i] = 1;
    return m;
  }

  /** a hanging tassel of willow leaves (lit on the edge toward the sun) */
  function tassel(P, x, y, len, wd, drift, T, litSide) {
    const L = [], Rr = [];
    for (let k = 0; k <= len; k++) {
      const v = k / len, ww = Math.max(0.5, wd * Math.pow(1 - v, 0.6)), dx = drift * v * v + Math.sin(v * 5 + x) * 0.6;
      L.push([x + dx - ww, y + k]); Rr.push([x + dx + ww + 1, y + k]);
    }
    const m = new Uint8Array(P.w * P.h);
    P.poly([...L, ...Rr.slice().reverse()], T.dk, { rec: m });
    const edge = litSide < 0 ? L : Rr;
    for (let k = 1; k < len; k++) {
      const [ex, ey] = edge[k];
      const xx = Math.round(ex) + (litSide < 0 ? 0 : -1);
      if ((k + (x | 0)) % 3 !== 1) P.px(xx, ey, T.md, { clip: m });
      if ((k + (x | 0)) % 9 === 4) P.px(xx, ey, T.hi, { clip: m });
    }
    P.px(Math.round(L[len][0] + wd * 0.5), L[len][1], T.md);
  }

  /* =================================================================== */
  PX.define('sunset', {
    prewarm: 4,
    pixelH: 150,
    minW: 190,
    seed: 61,
    build(s) {
      const { w, h, st } = s;
      const narrow = w < 330;
      const pad = 16, W = w + pad * 2, cx = Math.round(W / 2);
      const kH = h / 180;
      const hz = Math.round(h * 0.56);
      const so = narrow ? Math.round(w * 0.16) : Math.min(116, Math.round(w * 0.15));
      const sunX = cx + so, sunR = Math.max(16, Math.round(h * 0.122)), sunY = hz - Math.round(sunR * 0.6);
      Object.assign(st, { pad, W, cx, hz, sunX, sunY, sunR, narrow });
      const Y = (v) => Math.round(v * kH);

      /* ---------- sky: night above, the glow below ---------- */
      const sky = new K.Painter(W, hz + 4);
      K.skyBands(sky, 0, hz + 4, C.sky, { curve: 1.14 });
      // a wide, stepped halo around the sun (brightens bands in flat rings, so they stay clean)
      {
        const D = sky.buf.img.data, to = PX.hex(C.halo);
        const rings = [[110, 0.05], [88, 0.12], [70, 0.22], [55, 0.31], [42, 0.4], [32, 0.5]];
        const top = Math.round(hz * 0.22);
        for (let y = top; y < sky.h; y++) for (let x = Math.max(0, sunX - 220); x < Math.min(W, sunX + 220); x++) {
          const d = Math.hypot((x - sunX) * 0.5, (y - sunY) * 1.12) / kH;
          let f = 0;
          const dd = d + (((x + y) & 1) ? 1 : -1) * (d > 80 ? 3.2 : d > 60 ? 2 : 1.3);
          for (const [r, k] of rings) if (dd <= r) f = k;
          if (!f) continue;
          const j = (y * W + x) * 4;
          D[j] += (to[0] - D[j]) * f; D[j + 1] += (to[1] - D[j + 1]) * f; D[j + 2] += (to[2] - D[j + 2]) * f;
        }
      }
      // long stratus streaks, gilded on their undersides near the sun
      const streak = (P, x, y, len, th, pal) => {
        const segs = [[-len * 0.42, 0.6, 0.48], [0, 0, 0.6], [len * 0.4, -0.6, 0.44]];
        for (const [o, dy, k] of segs) P.ellipse(x + o, y + dy, len * k, th * (0.7 + k * 0.5), pal[0]);
        for (const [o, dy, k] of segs) P.ellipse(x + o + 2, y + dy + th * 0.6, Math.max(2, len * k - 4), Math.max(0.6, th * 0.42), pal[1]);
      };
      const palFor = (y) => (y < hz * 0.34 ? C.streakHi : y < hz * 0.6 ? C.streakMid : C.streakLow);
      const far = [
        [-470, 0.2, 70, 1.6], [-330, 0.13, 90, 1.8], [-180, 0.24, 60, 1.4], [-40, 0.1, 80, 1.6], [120, 0.18, 70, 1.4], [300, 0.12, 90, 1.8], [440, 0.22, 60, 1.4],
        [-420, 0.42, 60, 1.6], [-250, 0.5, 80, 1.8], [-100, 0.4, 56, 1.4], [40, 0.52, 70, 1.6], [so + 150, 0.4, 70, 1.6], [so + 300, 0.48, 60, 1.4],
        [-300, 0.7, 70, 1.4], [-150, 0.76, 50, 1.2], [so + 210, 0.72, 66, 1.4], [so + 360, 0.66, 54, 1.2],
      ];
      for (const [dx, v, len, th] of far) {
        const y = Math.round(hz * v);
        if (narrow && Math.abs(dx) > 260) continue;
        streak(sky, cx + dx * (narrow ? 0.55 : 1), y, len * (narrow ? 0.7 : 1), th * Math.max(0.8, kH), palFor(y));
      }
      // a thin new moon rising in the east-dark, its lit limb toward the sun
      {
        const mx0 = cx - Math.round(w * (narrow ? 0.22 : 0.16)), my0 = Math.round(hz * (narrow ? 0.2 : 0.22)), mr = Math.max(4, Y(5));
        const D = sky.buf.img.data, to = PX.hex('#6a4a7a');
        for (let y = my0 - mr * 3; y <= my0 + mr * 3; y++) for (let x = mx0 - mr * 3; x <= mx0 + mr * 3; x++) {
          if (x < 0 || y < 0 || x >= W || y >= sky.h) continue;
          const d = Math.hypot(x - mx0, y - my0);
          if (d > mr * 2.6) continue;
          const j = (y * W + x) * 4, f = d < mr * 1.7 ? 0.16 : 0.08;
          D[j] += (to[0] - D[j]) * f; D[j + 1] += (to[1] - D[j + 1]) * f; D[j + 2] += (to[2] - D[j + 2]) * f;
        }
        for (let y = my0 - mr; y <= my0 + mr; y++) for (let x = mx0 - mr; x <= mx0 + mr; x++) {
          const d1 = Math.hypot(x + 0.5 - mx0, y + 0.5 - my0), d2 = Math.hypot(x + 0.5 - (mx0 - mr * 0.42), y + 0.5 - (my0 - mr * 0.3));
          if (d1 > mr || d2 < mr * 0.95) continue;
          sky.px(x, y, d1 > mr - 1.1 || d2 < mr * 1.15 ? (d2 < mr * 1.15 ? '#d8c4c8' : '#fff2dc') : '#f2dcc8');
        }
        st.moon = { x: mx0, y: my0 };
      }
      st.sky = sky.canvas();
      st.stars = [];
      const SR = PX.rng(11);
      for (let i = 0; i < (narrow ? 10 : 26); i++) st.stars.push({ x: Math.round(SR() * W), y: Math.round(1 + Math.pow(SR(), 1.4) * hz * 0.3), ph: SR() * 6, k: SR() });

      // the sun itself, as a sprite (it sinks a pixel or two over the minutes)
      {
        const r = sunR, S = new K.Painter(r * 2 + 3, r * 2 + 3), c = r + 1;
        const m = new Uint8Array(S.w * S.h);
        S.circle(c, c, r, C.sun.red, { rec: m });
        S.circle(c, c - 1, r - 1.2, C.sun.red2, { clip: m });
        S.circle(c, c - 2, r - 2.6, C.sun.mid, { clip: m });
        S.circle(c, c - 3, r * 0.74, C.sun.gold, { clip: m });
        S.circle(c, c - 4, r * 0.52, C.sun.core, { clip: m });
        S.circle(c - 1, c - 5, r * 0.28, C.sun.hot, { clip: m });
        // a deep red belly where the thick air reddens it
        S.rect(0, c + Math.round(r * 0.46), S.w, S.h, C.sun.red2, { clip: m, pat: (x, y) => y > c + r * 0.62 || (x + y) % 2 === 0 });
        S.rect(0, c + Math.round(r * 0.72), S.w, S.h, C.sun.red, { clip: m });
        st.sunCv = S.canvas();
      }
      // streaks that cross in front of the sun
      {
        const F = new K.Painter(W, hz + 4);
        const list = [[16, Math.round(sunR * 0.22), sunR * 2.4, 1], [-sunR * 2.2, Math.round(sunR * 0.5), sunR * 2, 1.2], [sunR * 2.4, -Math.round(sunR * 0.9), sunR * 1.6, 1.1], [-sunR * 2.8, -Math.round(sunR * 1.1), sunR * 1.4, 1]];
        for (const [dx, dy, len, th] of list) streak(F, sunX + dx, sunY + dy, len, th * Math.max(0.8, kH), C.streakSun);
        st.front = F.canvas();
      }

      /* ---------- the ranks of karst hills ---------- */
      // each layer: designed silhouettes, coloured by distance from the sun (warm haze near it, cool away)
      const r = sunR;
      const zoneR = narrow ? 60 : 150;
      const layer = (list, notchList, clear, base, pals, rims, o = {}) => {
        const P = new K.Painter(W, base + 4);
        const all = new Uint8Array(W * P.h);
        let peaks = list
          .map(([dx, H, hw, prof, flip]) => ({ x: cx + dx * (narrow ? 0.62 : 1), H: Y(H), hw: hw * (narrow ? 0.78 : 1) * kH, prof, flip: flip ? -1 : 1 }))
          .filter((p) => Math.abs(p.x - sunX) > clear + p.hw * 0.6);
        peaks = peaks.concat(notchList.map(([dx, H, hw, prof, flip]) => ({ x: sunX + dx * Math.max(0.85, kH), H: Y(H), hw: hw * kH, prof, flip: flip ? -1 : 1, notch: 1 })));
        peaks.sort((a, b) => b.H - a.H);
        if (o.band) P.rect(0, base - o.band, W, o.band + 4, pals[1].base, { rec: all });
        for (const p of peaks) {
          const d = Math.abs(p.x - sunX);
          karst(P, p, base, d < zoneR ? pals[0] : pals[1], Math.sign(p.x - sunX) || 1, all, { strokes: o.strokes, trees: o.trees, pads: o.pads, sliver: p.notch ? 0.16 : d < zoneR ? 0.13 : 0.1 });
        }
        rimLine(P, all, sunX, rims, base - 1, Y(o.near || 50));
        if (o.mist) K.mistBand(P, base - o.mistH, base + 4, o.mist, { a: 1, f: 0.07, ph: o.seed || 0 });
        return { P, m: all, base };
      };
      const L0 = layer(
        [[-540, 30, 13, 'tower'], [-520, 42, 12, 'needle'], [-498, 28, 14, 'shoulder', 1], [-452, 20, 20, 'dome'], [-414, 32, 13, 'tower'], [-394, 46, 12, 'needle'], [-372, 30, 14, 'twin', 1], [-326, 22, 22, 'dome', 1],
         [-288, 30, 12, 'tower'], [-270, 40, 11, 'hook'], [-252, 26, 13, 'tower', 1], [-210, 18, 22, 'dome'], [-172, 34, 13, 'cleft'], [-150, 44, 12, 'needle'], [-130, 28, 14, 'shoulder', 1], [-90, 22, 20, 'dome'],
         [-54, 30, 12, 'tower'], [-36, 40, 11, 'needle', 1], [-16, 26, 14, 'twin'], [22, 20, 22, 'dome'], [56, 34, 13, 'tower'], [76, 44, 12, 'hook', 1], [96, 28, 13, 'tower'], [136, 22, 20, 'dome'],
         [176, 32, 13, 'twin', 1], [198, 42, 12, 'needle'], [218, 28, 14, 'shoulder'], [262, 20, 22, 'dome', 1], [300, 34, 12, 'tower'], [320, 46, 12, 'needle', 1], [342, 30, 14, 'cleft'], [386, 22, 20, 'dome'],
         [424, 32, 13, 'tower', 1], [444, 40, 11, 'hook'], [464, 26, 13, 'tower'], [506, 20, 22, 'dome'], [540, 36, 13, 'twin', 1]],
        [[-r - 14, 48, 15, 'hook', 1], [-r - 34, 30, 13, 'tower'], [-r - 50, 19, 16, 'dome'], [r + 14, 54, 15, 'cleft', 1], [r + 34, 33, 13, 'needle', 1], [r + 54, 20, 16, 'dome', 1]],
        r + 14, hz, [C.L0w, C.L0], C.rim0, { band: 3, mist: C.mist[0], mistH: Y(4), near: 60, seed: 1 }
      );
      const L1 = layer(
        [[-520, 40, 16, 'tower'], [-494, 52, 15, 'needle'], [-466, 36, 18, 'shoulder', 1], [-410, 26, 26, 'dome'], [-350, 46, 16, 'twin'], [-322, 58, 15, 'tower', 1], [-296, 38, 17, 'shoulder', 1], [-234, 28, 26, 'dome'],
         [-180, 48, 16, 'hook'], [-154, 36, 18, 'tower', 1], [-100, 24, 26, 'dome'], [-50, 44, 16, 'tower'], [-24, 56, 15, 'needle', 1], [2, 38, 18, 'shoulder', 1], [60, 28, 26, 'dome'], [114, 50, 16, 'cleft'],
         [140, 40, 17, 'tower', 1], [200, 26, 26, 'dome'], [260, 46, 16, 'tower'], [286, 60, 15, 'needle', 1], [312, 40, 17, 'shoulder', 1], [372, 28, 26, 'dome'], [426, 48, 16, 'hook'], [452, 36, 18, 'tower', 1], [510, 30, 24, 'dome']],
        [[-r - 40, 46, 17, 'shoulder'], [-r - 66, 28, 20, 'dome'], [r + 44, 52, 18, 'hook', 1], [r + 72, 32, 18, 'tower', 1]],
        r + 34, hz + 1, [C.L1w, C.L1], C.rim1, { band: 1, mist: C.mist[1], mistH: Y(3), near: 70, strokes: 1, seed: 2 }
      );
      const L2 = layer(
        [[-500, 34, 40, 'ridge'], [-440, 20, 30, 'dome', 1], [-330, 40, 42, 'ridge', 1], [-262, 22, 28, 'dome'], [-160, 30, 46, 'ridge'], [-96, 16, 26, 'dome', 1], [-20, 22, 40, 'ridge', 1], [96, 28, 44, 'ridge'], [150, 16, 24, 'dome', 1], [250, 24, 40, 'ridge', 1], [330, 38, 40, 'ridge'], [430, 22, 30, 'dome', 1], [510, 32, 42, 'ridge', 1]],
        [],
        r + 56, hz + 3, [C.L2w, C.L2], C.rim2, { near: 80, trees: 1, seed: 3 }
      );
      st.L = [L0, L1, L2].map((l) => l.P.canvas());

      /* ---------- the headland and its watchtower (left) ---------- */
      const bx = narrow ? pad + 24 : cx - Math.min(300, Math.round(w * 0.4));
      const bTop = hz - Y(narrow ? 10 : 16), bFoot = hz + Y(narrow ? 8 : 12);
      const B = new K.Painter(W, bFoot + 4);
      {
        const ctrl = [[bx - 110, bTop - Y(2)], [bx - 64, bTop - Y(7)], [bx - 34, bTop - Y(4)], [bx - 16, bTop], [bx + 14, bTop], [bx + 20, bTop + Y(3)], [bx + 25, bTop + Y(10)], [bx + 31, bFoot - Y(6)], [bx + 40, bFoot - 1], [bx + 50, bFoot]];
        const pts = K.spline(ctrl, 6);
        const poly = [[bx - 130, bFoot + 3], [bx - 130, bTop - Y(2)], ...pts, [bx + 54, bFoot + 3]];
        const m = new Uint8Array(B.w * B.h);
        B.poly(poly, C.bluff.base, { rec: m });
        // rock ledges following the crest, stepping down toward the water
        for (let k = 1; k <= 3; k++) {
          const dy = k * Y(5);
          for (let i = 0; i < pts.length - 1; i++) {
            const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
            if (((i + k * 3) % 9) > 5) continue;
            B.line(x0 - k * 3, y0 + dy, x1 - k * 3, y1 + dy, C.bluff.strata, { clip: m });
          }
        }
        // the sun-facing cliff face, catching the last light in a sliver
        const face = [[bx + 14, bTop + 1], [bx + 20, bTop + Y(3)], [bx + 25, bTop + Y(10)], [bx + 31, bFoot - Y(6)], [bx + 40, bFoot - 1], [bx + 50, bFoot], [bx + 34, bFoot + 2], [bx + 24, bFoot - Y(6)], [bx + 19, bTop + Y(10)], [bx + 14, bTop + Y(3)]];
        B.poly(face, C.bluff.mid, { clip: m });
        B.poly(face.slice(0, 6).concat(face.slice(0, 6).reverse().map(([x, y]) => [x - 1.5, y])), C.bluff.lit, { clip: m });
        rimLine(B, m, sunX, [C.bluff.rim, C.bluff.rim, '#9a5a48'], bFoot, 40);
        // rammed-earth platform and the tower
        const tw = narrow ? 9 : 13;
        B.rect(bx - tw, bTop - 3, tw * 2, 3, C.tower.stone);
        B.rect(bx - tw, bTop - 3, tw * 2, 1, C.tower.stoneLit);
        B.rect(bx + tw - 1, bTop - 3, 1, 3, C.tower.stoneLit);
        for (let x = bx - tw + 2; x < bx + tw - 1; x += 4) B.px(x, bTop - 2, C.tower.beam);
        const T = K.tower(B, bx, bTop - 3, { w: tw | 1, tiers: narrow ? 2 : 3, pal: C.tower, sun: 1, taper: 0.76, noBase: true, wallH: narrow ? 4 : 5 });
        rimBox(B, bx - tw - 6, T.top - 4, bx + tw + 6, bTop - 4, 1, C.bluff.rim, '#b86a50');
        st.lamps = T.windows.filter((wn) => wn.x > bx - 2).slice(0, 4);
        st.towerTop = { x: bx, y: T.top };
        // pines on the crest behind the tower
        const pp = { trunk: '#120e16', bark: '#2a1e26', hi: '#b06a48', leaf: '#1c2a2c', dark: '#141e22' };
        for (const [dx, sz] of narrow ? [[-22, 8]] : [[-30, 9], [-48, 11], [-70, 8], [-92, 10]]) {
          let ty = bTop; for (let y = 0; y < B.h; y++) if (m[y * W + bx + dx]) { ty = y; break; }
          K.pine(B, bx + dx, ty + 1, sz, 40 + dx, pp, { sun: 1 });
        }
        // cracks down the river-facing cliff
        for (const [dx, dy, len] of [[22, 6, 7], [27, 12, 8], [33, 4, 5], [38, 14, 4]]) {
          const x = bx + dx * (narrow ? 0.8 : 1), y = bTop + Y(dy);
          for (let k = 0; k < Y(len); k++) B.px(Math.round(x + Math.sin(k * 0.6 + dx) * 0.6), y + k, C.bluff.strata, { clip: m });
        }
        // a stone stair zig-zagging up from the landing to the tower
        if (!narrow) {
          const steps = [[bx + 36, bFoot - 1], [bx + 22, bFoot - Y(7)], [bx + 26, bTop + Y(13)], [bx + 14, bTop + Y(8)], [bx + 18, bTop + Y(4)], [bx + 8, bTop + 1]];
          for (let i = 0; i < steps.length - 1; i++) {
            const [x0, y0] = steps[i], [x1, y1] = steps[i + 1];
            const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
            for (let k = 0; k <= n; k++) {
              const x = Math.round(x0 + ((x1 - x0) * k) / n), y = Math.round(y0 + ((y1 - y0) * k) / n);
              B.px(x, y, k % 2 ? '#7a4a44' : '#c07a50', { clip: m });
              B.px(x, y + 1, C.bluff.strata, { clip: m });
            }
          }
          // a landing stage and a moored boat with its lantern
          B.rect(bx + 40, bFoot - 1, 14, 1, '#3a2630'); B.rect(bx + 40, bFoot - 2, 14, 1, '#b8704a');
          for (const px of [bx + 42, bx + 52]) B.rect(px, bFoot - 1, 1, 4, '#1a1220');
          const bxx = bx + 58, byy = bFoot + 2;
          B.rect(bxx - 6, byy, 13, 1, '#140c14'); B.rect(bxx - 5, byy + 1, 11, 1, '#140c14'); B.px(bxx - 7, byy - 1, '#140c14'); B.px(bxx + 7, byy - 1, '#140c14');
          B.rect(bxx - 5, byy - 1, 11, 1, '#e89a5c');
          B.rect(bxx - 2, byy - 3, 5, 2, '#1c1218'); B.rect(bxx - 1, byy - 4, 3, 1, '#1c1218');
          B.rect(bxx + 4, byy - 6, 1, 5, '#140c14');
          st.boatLamp = { x: bxx + 5, y: byy - 6 };
        }
        st.bluffTop = bTop; st.bx = bx;
      }
      st.bluff = B.canvas();

      /* ---------- the near flank (right), dark jade, rising out of the water ---------- */
      const fl = new K.Painter(W, hz + Y(16));
      const fBase = hz + Y(14);
      const fx = W - pad;
      const flM = new Uint8Array(W * fl.h);
      const flankPk = narrow
        ? [{ x: fx + 6, H: Y(50), hw: 20, prof: 'tower', flip: -1 }, { x: fx - 16, H: Y(32), hw: 16, prof: 'shoulder', flip: -1 }]
        : [{ x: fx + 8, H: Y(70), hw: 26, prof: 'lean', flip: -1 }, { x: fx - 30, H: Y(46), hw: 22, prof: 'twin', flip: -1 }, { x: fx - 66, H: Y(28), hw: 26, prof: 'dome', flip: -1 }];
      for (const p of flankPk) karst(fl, p, fBase, C.L3, 1, flM, { strokes: 1, trees: 1, sliver: 0.1 });
      rimLine(fl, flM, sunX, C.rim3, fBase, 30);
      st.flank = fl.canvas();

      /* ---------- the water ---------- */
      const Wt = new K.Painter(W, h);
      const wh = h - hz;
      const wBand = [0, 2, 4, 7, 11, 16, 22, 30, 40, 52];
      wBand.forEach((dy, i) => Wt.rect(0, hz + Math.round(dy * (wh / 70)), W, h, C.water[i]));
      // ripple-breaks: rows where the reflections part and the sky shows
      const breakRow = (x, y) => { const d = y - hz - 4; if (d < 2) return false; const per = 4 + Math.floor(d / 8); if (d % per !== per - 1) return false; return ((x + d * 13) >> 3) % 3 !== 0; };
      reflectInto(Wt, L0.P, L0.P.h, C.refl[0], { squash: 0.55, breaks: breakRow });
      reflectInto(Wt, L1.P, L1.P.h, C.refl[1], { squash: 0.6, breaks: breakRow });
      reflectInto(Wt, L2.P, L2.P.h, C.refl[2], { squash: 0.65, breaks: breakRow });
      reflectInto(Wt, B, bFoot + 1, C.refl[3], { squash: 0.8, breaks: breakRow });
      reflectInto(Wt, fl, fBase + 1, C.refl[3], { squash: 0.7, breaks: breakRow });
      // the far shoreline: a thread of bright water under the hills
      for (let x = 0; x < W; x++) if ((x * 5) % 17 < 12) Wt.px(x, hz + 4, Math.abs(x - sunX) < sunR * 2.4 ? C.path[1] : C.ripple[1]);
      // ripple strokes catching the sky
      const RR = PX.rng(23);
      for (let i = 0; i < Math.round(W / 6); i++) {
        const k = Math.pow(RR(), 1.3), y = Math.round(hz + 3 + k * (wh - 8));
        const x = Math.round(RR() * W), len = Math.round(2 + k * 10 + RR() * 6);
        const col = k < 0.2 ? C.ripple[0] : k < 0.45 ? C.ripple[1] : k < 0.7 ? C.ripple[2] : C.ripple[3];
        Wt.rect(x, y, len, 1, col);
      }
      // the reflected sun: a squashed disc right below the horizon, broken into bars
      for (let dy = 1; dy < Math.round(sunR * 0.7); dy++) {
        if (dy % 2 === 0 && dy > 2) continue;
        const v = dy / (sunR * 0.7), hw = sunR * 0.92 * Math.sqrt(Math.max(0, 1 - v * v)) * (1 - v * 0.25);
        Wt.rect(sunX - hw, hz + 1 + dy, hw * 2, 1, v < 0.3 ? C.path[1] : C.path[2]);
        Wt.rect(sunX - hw * 0.5, hz + 1 + dy, hw, 1, v < 0.5 ? C.path[0] : C.path[1]);
      }
      // the road of light: broken bars, wider and sparser toward us
      const PR = PX.rng(31);
      st.path = [];
      for (let y = hz + Math.round(sunR * 0.7) + 1; y < h - 4; y++) {
        const k = (y - hz) / wh;
        if (k > 0.25 && (y - hz) % 2 === 1) continue;
        const hw = sunR * (0.55 + k * 1.5);
        const n = 2 + Math.round(k * 5);
        for (let j = 0; j < n; j++) {
          const u = (PR() * 2 - 1) * Math.pow(PR(), 0.6);
          const len = Math.round(2 + PR() * (4 + k * 10) * (1 - Math.abs(u) * 0.6));
          const x = Math.round(sunX + u * hw - len / 2);
          const ci = Math.min(4, Math.floor(Math.abs(u) * 2.2 + k * 2.4));
          Wt.rect(x, y, len, 1, C.path[ci]);
        }
        // live sparkles along this row
        for (let j = 0; j < 1 + Math.round(k * 2); j++) st.path.push({ x: sunX + (PR() * 2 - 1) * Math.pow(PR(), 0.8) * hw, y, len: 1 + Math.round(PR() * (1 + k * 4)), ph: PR() * 6, sp: 1.5 + PR() * 2, k });
      }
      st.water = Wt.canvas();

      /* ---------- the isle: hut, willows, firewood, the woodcutter ---------- */
      const io = narrow ? Math.round(w * 0.15) : Math.min(190, Math.round(w * 0.17));
      const ix = Math.round(cx - io), iy = hz + Math.round(wh * (narrow ? 0.4 : 0.36));
      const Is = new K.Painter(W, h);
      const isc = narrow ? 0.85 : Math.min(1.45, 1 + (w - 330) / 600);
      const I = (dx) => Math.round(ix + dx * isc);
      const IY = (dy) => Math.round(iy + dy * isc);
      const T = C.tree;
      {
        const prof = K.spline([[I(-46), iy + 1], [I(-38), IY(-2)], [I(-26), IY(-5)], [I(-10), IY(-7)], [I(6), IY(-7)], [I(20), IY(-5)], [I(30), IY(-2)], [I(36), IY(-1)], [I(44), iy + 1]], 6);
        const m = new Uint8Array(Is.w * Is.h);
        Is.poly([...prof, [I(44), iy + 2], [I(-46), iy + 2]], C.isle.body, { rec: m });
        Is.poly([...prof, ...prof.map(([x, y]) => [x, y + 2]).reverse()], C.isle.grass, { clip: m });
        // the shore: a lit sand lip on the sun side, a wet dark lip under it
        Is.rect(I(-40), iy + 1, I(44) - I(-40), 1, C.isle.sandDk);
        Is.rect(I(14), iy, I(42) - I(14), 1, C.isle.sand, { clip: m });
        rimLine(Is, m, sunX, [C.isle.rim, C.isle.rim, C.isle.rim2], iy, 999);
        // grass tufts along the crest
        for (let k = 0; k < prof.length; k += 4) { const [gx, gy] = prof[k]; Is.px(gx, gy - 1, C.isle.grass); }
      }
      // willows on the isle: a crown of crescents and short tassels
      const willowSmall = (x, gy, H, sc2, seed, lean) => {
        const R = PX.rng(seed);
        const stroke = (pts, th) => {
          const tk = K.spline(pts, 6);
          for (let i = 0; i < tk.length - 1; i++) {
            Is.line(tk[i][0], tk[i][1], tk[i + 1][0], tk[i + 1][1], T.trunk);
            if (th > 1 && i < tk.length * 0.6) Is.line(tk[i][0] + 1, tk[i][1], tk[i + 1][0] + 1, tk[i + 1][1], T.bark);
          }
        };
        // a short leaning bole that forks into two limbs
        const fx0 = x + lean * H * 0.12, fy0 = gy - H * 0.5;
        stroke([[x, gy], [x + lean * H * 0.05, gy - H * 0.25], [fx0, fy0]], 2);
        const tipA = [fx0 + lean * H * 0.42, gy - H * 0.92], tipB = [fx0 - lean * H * 0.22, gy - H];
        stroke([[fx0, fy0], [fx0 + lean * H * 0.2, gy - H * 0.75], tipA], 1);
        stroke([[fx0, fy0], [fx0 - lean * H * 0.08, gy - H * 0.8], tipB], 1);
        // the crown: heavier on the leaning side, draping down
        const blobs = [];
        for (let i = 0; i < 9; i++) {
          const u = R();
          const bx = tipB[0] + (tipA[0] - tipB[0]) * u + (R() - 0.5) * 4 * sc2;
          const by = tipB[1] + (tipA[1] - tipB[1]) * u + (R() - 0.2) * 3 * sc2 + (u > 0.6 ? u * 3 * sc2 : 0);
          blobs.push([bx, by, (2.8 + R() * 2.2) * sc2]);
        }
        crescents(Is, blobs, [T.hi, T.lt, T.md, T.dk], [1, -0.7], { offs: [0, 1, 2.2, 3.6], sy: 0.8 });
        for (let i = 0; i < 12; i++) {
          const u = R(), tx = tipB[0] - 3 * sc2 + (tipA[0] - tipB[0] + 6 * sc2) * u;
          const ty = tipB[1] + (tipA[1] - tipB[1]) * u + 2 * sc2;
          const len = Math.round((4 + R() * 5 + (lean > 0 ? u : 1 - u) * 8) * sc2);
          tassel(Is, tx, ty, len, 0.7 + R() * 0.7, -0.6 * lean, { dk: T.dk, md: T.md, hi: T.lt }, 1);
        }
      };
      willowSmall(I(-30), IY(-4), Y(24) * isc, isc, 3, -1);
      // the thatched hut
      const hx = I(-10), hy = IY(-6), hw2 = Math.round(8 * isc), hh = Math.round(5 * isc) + 1;
      {
        const H = C.hut;
        Is.rect(hx - hw2, hy - hh, hw2 * 2, hh + 1, H.wall);
        Is.rect(hx - hw2, hy - hh, Math.round(hw2 * 0.5), hh + 1, H.wallDk);
        Is.rect(hx - hw2 - 1, hy, hw2 * 2 + 2, 1, H.post);
        for (const px of [hx - hw2, hx - 1, hx + hw2 - 1]) Is.rect(px, hy - hh, 1, hh, H.post);
        Is.rect(hx + hw2 - 1, hy - hh, 1, hh, H.thatchLit); // the post on the sun side catches light
        // a warm window and the dark open door
        const ww = Math.max(3, Math.round(3 * isc));
        Is.rect(hx + 2, hy - hh + 2, ww, 2, H.win);
        Is.rect(hx - Math.round(5 * isc), hy - hh + 2, Math.max(2, Math.round(2.5 * isc)), hh - 2, H.post);
        st.window = { x: hx + 2, y: hy - hh + 2, w: ww };
        // thatch: a heavy hipped mass with a ragged eave, rimmed on the sun side
        const ry = hy - hh - Math.round(6 * isc);
        const roof = [[hx - hw2 - 4, hy - hh + 1], [hx - hw2 + 2, ry], [hx + hw2 - 2, ry], [hx + hw2 + 4, hy - hh + 1]];
        const rm = new Uint8Array(Is.w * Is.h);
        Is.poly(roof, H.thatch, { rec: rm });
        Is.rect(hx - hw2 - 5, hy - hh - 1, hw2 * 2 + 10, 2, H.thatchDk, { clip: rm });
        for (let tx = hx - hw2 - 3; tx < hx + hw2 + 3; tx += 3) Is.line(tx + 1, ry + 1, tx, hy - hh - 1, H.thatchDk, { clip: rm });
        for (let tx = hx - hw2 - 4; tx <= hx + hw2 + 4; tx += 2) Is.px(tx, hy - hh + 1 + (tx % 4 === 0 ? 1 : 0), H.thatchDk);
        Is.line(hx + hw2 - 2, ry, hx + hw2 + 4, hy - hh + 1, H.thatchLit);
        Is.rect(hx - hw2 + 2, ry, hw2 * 2 - 3, 1, H.thatchLit);
        Is.rect(hx - hw2 + 1, ry - 1, hw2 * 2 - 2, 1, H.thatchDk);
        Is.px(hx + hw2 - 2, ry - 1, H.thatchLit);
        st.chimney = { x: hx + Math.round(hw2 * 0.3), y: ry - 2 };
        // woodpile and a wattle fence
        const W2 = C.wood;
        for (let k = 0; k < 3; k++) { Is.rect(hx + hw2 + 2, hy - k, Math.round(6 * isc) - k, 1, W2[0]); Is.px(hx + hw2 + Math.round(6 * isc) + 1 - k, hy - k, W2[2]); }
        for (let fx2 = hx - hw2 - Math.round(12 * isc); fx2 < hx - hw2 - 1; fx2 += 2) Is.rect(fx2, hy - 3, 1, 4, H.fence);
        Is.rect(hx - hw2 - Math.round(12 * isc), hy - 2, Math.round(12 * isc) - 1, 1, H.fence);
      }
      // the woodcutter, seated on the shore with his bundle, facing the river
      st.woodcutter = { x: I(20), y: IY(-4) };
      willowSmall(I(29), IY(-2), Y(18) * isc, isc * 0.85, 7, 1);
      // a mooring post
      Is.rect(I(40), iy - 5, 1, 6, C.hut.post); Is.px(I(40), iy - 6, C.isle.rim);
      // a fish weir: a line of stakes wading out from the headland, nets sagging between them
      if (!narrow) {
        const x0 = ix - Math.round(100 * isc), x1 = ix - Math.round(46 * isc), y0 = iy + Math.round(wh * 0.22), y1 = iy + 1;
        let prev = null;
        const stakes = [];
        for (let x = x0, i = 0; x < x1; x += 6 + ((i * 7) % 3), i++) {
          const v = (x - x0) / Math.max(1, x1 - x0), y = Math.round(y0 + (y1 - y0) * v - Math.sin(v * Math.PI) * 3), hgt = Math.round(7 - v * 2 + ((i * 5) % 3));
          stakes.push([x, y, hgt]);
        }
        // the net hangs low between the stakes, just above the water
        for (let i = 0; i < stakes.length - 1; i++) {
          const [xa, ya] = stakes[i], [xb, yb] = stakes[i + 1];
          for (let x = xa + 1; x < xb; x++) { const q = (x - xa) / (xb - xa); Is.px(x, Math.round(ya + (yb - ya) * q - 2 + Math.sin(q * Math.PI) * 1), '#2a1c2c'); }
        }
        stakes.forEach(([x, y, hgt], i) => {
          const lean = i % 3 === 1 ? 1 : 0;
          for (let k = 0; k <= hgt; k++) Is.px(x + (k > hgt * 0.6 ? lean : 0), y - k, '#140c16');
          Is.px(x + lean, y - hgt, '#e8985c');
          for (let k = 2; k < hgt; k += 2) Is.px(x + (k % 4 ? 0 : 1), y + k, '#22162a');
        });
        // a cormorant drying its wings on one stake
        if (stakes.length > 3) {
          const [cx3, cy3, ch3] = stakes[2], top = cy3 - ch3 - 1;
          Is.rect(cx3 - 1, top - 3, 2, 3, '#140c16'); Is.px(cx3, top - 5, '#140c16'); Is.px(cx3, top - 4, '#140c16'); Is.px(cx3 + 1, top - 5, '#140c16');
          Is.px(cx3 - 2, top - 3, '#140c16'); Is.px(cx3 + 1, top - 3, '#140c16'); Is.px(cx3 + 2, top - 4, '#140c16');
          Is.px(cx3 + 1, top - 5, '#e8985c');
        }
      }
      // isle reflection
      {
        const tmp = new K.Painter(W, h);
        reflectInto(tmp, Is, iy + 2, C.refl[4], { squash: 0.8, y0: iy - Y(40) });
        const D = tmp.buf.d, Di = Is.buf.d;
        for (let i = (iy + 2) * W; i < D.length; i++) if (D[i] && !Di[i] && !breakRow(i % W, Math.floor(i / W))) Di[i] = D[i];
      }
      st.isle = Is.canvas();
      st.iy = iy; st.ix = ix; st.isc = isc;

      /* ---------- drifting mist ---------- */
      // long lenses of mist, periodic over W so they can drift and wrap
      const mistStrip = (hex, H2, seed, lit) => {
        const P = new K.Painter(W * 2, H2 + 2);
        const R = PX.rng(seed);
        let x = R() * 40;
        while (x < W) {
          const len = 40 + R() * (narrow ? 60 : 130), th = Math.max(2, H2 * (0.5 + R() * 0.5));
          for (const o of [0, W]) {
            const cx2 = x + len / 2 + o;
            P.ellipse(cx2, H2 + 1, len / 2, th, hex, { pat: (xx, yy) => yy <= H2 });
            P.ellipse(cx2 + len * 0.18, H2 + 1 - th * 0.3, len * 0.26, th, hex, { pat: (xx, yy) => yy <= H2 });
            if (lit) P.rect(cx2 - len * 0.3, Math.round(H2 + 1 - th), len * 0.35, 1, lit);
          }
          x += len + 20 + R() * 60;
        }
        return P.canvas();
      };
      st.mists = [
        { cv: mistStrip(C.mist[0], Y(6), 1, '#ffd0a0'), y: hz - Y(6), a: 0.5, v: 1.2, q: 0.08 },
        { cv: mistStrip('#b06470', Y(5), 2, '#e89a84'), y: hz - Y(3), a: 0.45, v: -0.8, q: 0.14 },
        { cv: mistStrip('#5a4660', Y(4), 3), y: iy - Y(3), a: 0.4, v: 1.6, q: 0.3 },
      ];

      /* ---------- the foreground bank and reeds ---------- */
      const M = 10, FG = new K.Painter(w + M * 2, h);
      const bankY = (x) => {
        const u = x / w;
        return h - Y(10) - Math.round(Math.pow(Math.max(0, 1 - u * 3.2), 1.5) * Y(18)) - Math.round(Math.max(0, u * 2.4 - 1.5) * Y(10)) + Math.round(Math.sin(x * 0.09) * 1.2 + Math.sin(x * 0.031) * 1.5);
      };
      {
        const pts = [];
        for (let x = -M; x <= w + M; x += 2) pts.push([x + M, bankY(x)]);
        const m = new Uint8Array(FG.w * FG.h);
        FG.poly([...pts, [w + M * 2, h + 2], [0, h + 2]], C.fg.base, { rec: m });
        FG.poly([...pts, ...pts.map(([x, y]) => [x, y + 3]).reverse()], C.fg.mid, { clip: m });
        rimLine(FG, m, sunX - pad + M, [C.fg.rim, '#9a5040', '#3c2432'], h, Y(40));
        // stones in the shallows, rimmed
        for (const [x, rx] of [[w * 0.36, 4], [w * 0.4, 2], [w * 0.63, 3]]) {
          const y = bankY(x) - 1;
          FG.ellipse(x + M, y, rx, rx * 0.6, C.fg.mid, { pat: (xx, yy) => yy <= y + 1 });
          FG.rect(x + M - rx + 1, Math.round(y - rx * 0.6), rx * 2 - 2, 1, Math.abs(x + pad - sunX) < Y(60) ? C.fg.rim : '#5a3036');
        }
      }
      st.fg = FG.canvas(); st.M = M;
      st.reeds = [];
      const RD = PX.rng(5);
      // reed beds: dense at the sides, open where the road of light comes ashore
      const beds = narrow ? [[0.04, 12, 1], [0.16, 7, 0.75], [0.86, 8, 0.8]] : [[0.025, 16, 1.1], [0.085, 11, 0.9], [0.16, 7, 0.7], [0.31, 5, 0.55], [0.87, 9, 0.85], [0.93, 12, 1]];
      const sunS = sunX - pad;
      beds.push([(sunS + sunR * 1.9) / w, narrow ? 6 : 9, narrow ? 1.05 : 1.25, 1]);
      for (const [u, n, hk, pb] of beds) {
        const x0 = Math.round(u * w);
        if (Math.abs(x0 - sunS) < sunR * 2.2 && !pb) continue;
        // a tussock at the foot of the bed: arching leaves, dark against the water
        const by = bankY(x0), mw = n * 1.1 + 3;
        FG.ellipse(x0 + M, by + 1, mw, Math.max(2, Y(3)), C.fg.base, { pat: (xx, yy) => yy <= by + 2 });
        for (let j = 0; j < n + 2; j++) {
          const lx = x0 + M + Math.round((j / (n + 1) - 0.5) * mw * 2), dir = lx < x0 + M ? -1 : 1, ll = 3 + ((j * 5) % 4);
          for (let q = 0; q < ll; q++) FG.px(lx + dir * q, by - Math.round(Math.sin((q / ll) * Math.PI) * 2.2) - (q < ll / 2 ? q : ll - q) * 0.6 - 1, q === ll - 1 ? C.fg.lit : C.fg.blade2);
        }
        for (let k = 0; k < n; k++) {
          const x = x0 + Math.round((k - n / 2) * 1.2 + RD() * 2);
          const edge = 1 - Math.abs(k - n / 2) / (n / 2 + 1);
          const len = Math.round((Y(7) + RD() * Y(10) + edge * Y(18)) * hk);
          const lean = ((k - n / 2) / (n / 2)) * (0.4 + RD() * 0.5) + (RD() - 0.5) * 0.5;
          st.reeds.push({ x, sun: x < sunS ? 1 : -1, y: bankY(x) + 1, len, ph: RD() * 6, lean, plume: RD() < 0.45 && len > Y(12), leaf: RD() < 0.7 ? Math.round(len * (0.2 + RD() * 0.35)) : 0 });
        }
      }

      st.fg = FG.canvas();

      /* ---------- the great willow on the right ---------- */
      {
        const bw = narrow ? 48 : Math.min(170, Math.round(w * 0.22));
        const P = new K.Painter(bw, h), Pf = new K.Painter(bw, h);
        const R = PX.rng(17);
        const X = (e) => bw - 1 - e; // e: distance from the right edge
        const baseY = bankY(w - 8) + 2;
        const sc3 = narrow ? 0.7 : 1;
        // a tapering limb: dark body, a lit sliver on the side toward the sun (left)
        const limb = (ctrl, t0, t1) => {
          const sp = K.spline(ctrl, 14);
          const Lp = [], Rp = [];
          for (let i = 0; i < sp.length; i++) {
            const a = sp[Math.max(0, i - 1)], b = sp[Math.min(sp.length - 1, i + 1)];
            let nx = -(b[1] - a[1]), ny = b[0] - a[0];
            const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
            const t = (t0 + (t1 - t0) * (i / (sp.length - 1))) / 2;
            Lp.push([sp[i][0] - nx * t, sp[i][1] - ny * t]); Rp.push([sp[i][0] + nx * t, sp[i][1] + ny * t]);
          }
          const flip = Lp[0][0] > Rp[0][0];
          const left = flip ? Rp : Lp, right = flip ? Lp : Rp;
          const m = new Uint8Array(P.w * P.h);
          P.poly([...left, ...right.slice().reverse()], T.trunk, { rec: m });
          P.poly([...left, ...left.map(([x, y]) => [x + 1.4, y]).reverse()], T.bark, { clip: m });
          for (let i = 0; i < left.length; i += 1) if (i % 9 < 5) P.px(Math.round(left[i][0]), Math.round(left[i][1]), '#7a4a3a', { clip: m });
          for (let i = 8; i < sp.length - 6; i += 11) P.px(Math.round(sp[i][0]), Math.round(sp[i][1]), T.bark, { clip: m });
        };
        limb([[X(4), h + 6], [X(9), baseY - h * 0.1], [X(6), h * 0.55], [X(14), h * 0.36], [X(12), h * 0.2], [X(22), h * 0.06]], 11 * sc3, 5 * sc3);
        limb([[X(12), h * 0.38], [X(bw * 0.28), h * 0.24], [X(bw * 0.55), h * 0.16], [X(bw * 0.85), h * 0.17]], 4 * sc3, 1.5);
        limb([[X(13), h * 0.22], [X(bw * 0.35), h * 0.1], [X(bw * 0.62), h * 0.06]], 3.5 * sc3, 1.5);
        // crown masses: dark, rimmed on the upper left where the sun catches them
        const crownY = (e) => h * (0.06 + 0.13 * Math.pow(Math.max(0, e) / bw, 1.3));
        const clumps = [];
        for (let e = -2; e < bw * 0.92; e += 4 + R() * 3) clumps.push([X(e), crownY(e) - R() * h * 0.05, (4.5 + R() * 3.5) * (1 - 0.35 * (e / bw)) * sc3]);
        for (let e = -4; e < bw * 0.5; e += 7) clumps.push([X(e), h * 0.02 + R() * h * 0.04, (8 + R() * 3) * sc3]);
        crescents(P, clumps, [T.hi, T.lt, T.md, T.dk], [-1, -0.6], { offs: [0, 1, 2.4, 4.2] });
        // tassels: back ones in deep shade, front ones with a faint lit edge
        const Lmax = h * (narrow ? 0.42 : 0.46);
        for (let e = 0; e < bw * 0.94; e += 2 + R() * 2.4) {
          const v = e / bw, len = Math.round(Lmax * (1 - 0.55 * v) * (0.3 + R() * 0.7));
          const front = R() < 0.45;
          tassel(front ? Pf : P, X(e), crownY(e) + R() * 4, len, 1.1 + R() * 1.2, (R() - 0.3) * 3, front ? { dk: T.md, md: T.lt, hi: T.lt } : { dk: T.deep, md: T.dk, hi: T.dk }, -1);
        }
        // a few long single strands with a warm glint at the tip
        for (let i = 0; i < (narrow ? 6 : 12); i++) {
          const e = R() * bw * 0.85, x0 = X(e), y0 = Math.round(crownY(e) + 2), L = Math.round(Lmax * (0.8 + R() * 0.5) * (1 - 0.4 * e / bw));
          for (let k = 0; k < L; k++) Pf.px(Math.round(x0 + Math.sin(k * 0.12 + i) * 0.7), y0 + k, k === L - 1 ? '#a8784a' : k % 3 ? T.md : T.lt);
        }
        st.willow = { back: P.canvas(), front: Pf.canvas(), bw, ph: R() * 6 };
      }

      /* ---------- life ---------- */
      st.edge = PX.silhouette(w, { color: s.ground, base: 3, amp: 2, freq: 0.05, seed: 26, tufts: 0.3, tuftH: 5 });
      st.flock = { x: w * (narrow ? 0.3 : 0.4), y: sunY - sunR - Y(14), v: narrow ? 3.2 : 4.5, big: true };
      st.flock2 = { x: w * (narrow ? 0.62 : 0.2), y: sunY - sunR - Y(30), v: 3.4, big: true };
      st.smoke = new PX.Particles(24);
      st.smokeT = 0;
      st.skiffCv = PX.sprite(narrow ? [
        '           ggg    ',
        '          ccccc   ',
        '           hp     ',
        '    nnnn   ppp    ',
        'k  nmmmmm pppp   k',
        ' kgggggggggggggggk',
        '  kkkkkkkkkkkkkk  ',
      ] : [
        '                     ggg       ',
        '                    gcccg      ',
        '                   ccccccc     ',
        '                     hpp       ',
        '         nnnnnnn      pp       ',
        '       nmmmmmmmmmn   ppp       ',
        '      mmmmmmmmmmmmm  pppp      ',
        'k     mmmmmmmmmmmmm ppppp     k',
        'kk    mmmmmmmmmmmmmppppppp   kk',
        ' kkggggggggggggggggggggggggggk ',
        '   kkkkkkkkkkkkkkkkkkkkkkkkkk  ',
        '     kkkkkkkkkkkkkkkkkkkkkk    ',
      ], { k: C.boat.hull, g: C.boat.hullLit, m: C.boat.mat, n: C.boat.matLit, p: C.boat.man, h: C.boat.hair, c: C.boat.hat });
      st.skiffHand = narrow ? [14, 3] : [25, 6];
      st.skiff = { a: ix + Math.round(54 * isc), b: sunX + Math.round(sunR * 0.3), y: hz + Math.round(wh * 0.56) };
      st.sail = { x: sunX + (narrow ? -sunR * 2.4 : sunR * 3.4), y: hz + 5 };
      // smoke particles pre-seeded so a still frame already has a plume
      for (let i = 0; i < 16; i++) { st.smoke.add({ x: st.chimney.x, y: st.chimney.y, vx: 0, vy: -2.4, life: 9, max: 9 }); st.smoke.step(0.55, (q) => (q.vx -= 0.12)); }
    },

    frame(s, t, dt) {
      const { ctx, w, h, st } = s;
      const pad = st.pad;
      const sp = s.sp || 0;
      const par = (q) => Math.round(-pad - s.mx * pad * q);
      const fill = (c) => (ctx.fillStyle = c);

      /* sky, stars, sun */
      const sx = par(0.02);
      ctx.drawImage(st.sky, sx, 0);
      for (const a of st.stars) {
        const v = Math.sin(t * (0.8 + a.k) + a.ph);
        if (v < -0.3) continue;
        fill(v > 0.85 && a.k > 0.6 ? C.star[2] : v > 0.2 ? C.star[1] : C.star[0]);
        ctx.fillRect(a.x + sx, a.y, 1, 1);
      }
      const sink = Math.round(1 - Math.cos((t / 80) * PX.TAU)); // 0 → 2 → 0 px over 80 s
      ctx.drawImage(st.sunCv, st.sunX - st.sunR - 1 + sx, st.sunY - st.sunR - 1 + sink);
      ctx.drawImage(st.front, par(0.03) + Math.round(Math.sin(t * 0.05) * 2), 0);

      /* homing geese: a long V toward the sun, and a small trailing skein */
      const flyV = (f, n, col) => {
        f.x += f.v * dt;
        if (f.x > w + 60) f.x = -60;
        const gap = f.big ? 7 : 5;
        for (let i = 0; i < n; i++) {
          const sd = i % 2 ? 1 : -1, q = Math.ceil(i / 2);
          PX.bird(ctx, f.x - q * gap, f.y + sd * q * (f.big ? 3 : 2) + Math.round(Math.sin(t * 0.7 + i) * 0.5), Math.floor(t * 4 + i * 0.7), col, f.big);
        }
      };
      flyV(st.flock2, 3, C.gooseFar);

      /* water, with a row-wise shimmer */
      const wx = par(0.1), wy = Math.round(sp * 2);
      const W = st.W, hz = st.hz;
      ctx.drawImage(st.water, 0, 0, W, hz + 2, wx, wy, W, hz + 2);
      for (let y = hz + 2; y < h; y++) {
        const k = (y - hz) / (h - hz);
        const off = Math.round(Math.sin(y * 0.8 + t * 1.4) * (0.4 + k * 0.9));
        ctx.drawImage(st.water, 0, y, W, 1, wx + off, y + wy, W, 1);
      }
      // glints running along the road of light
      for (const p of st.path) {
        const v = Math.sin(t * p.sp + p.ph);
        if (v < 0.35) continue;
        fill(v > 0.8 ? C.path[0] : C.path[1]);
        const xx = Math.round(p.x + wx + Math.sin(t * 0.9 + p.ph) * (1 + p.k * 2));
        ctx.fillRect(xx, p.y + wy, v > 0.75 ? p.len + 1 : p.len, 1);
      }
      // a far junk sail, slipping down the river
      {
        const S = st.sail, x = Math.round(S.x + wx + Math.sin(t * 0.02) * 6), y = S.y + wy;
        fill(C.sail);
        ctx.fillRect(x, y - 1, 6, 1); ctx.fillRect(x + 1, y, 4, 1);
        ctx.fillRect(x + 2, y - 7, 1, 6);
        for (let k = 0; k < 5; k++) ctx.fillRect(x + 3, y - 6 + k, 1 + Math.min(2, k >> 1), 1);
        fill('#ffcf8a'); ctx.fillRect(x + 3 + 2, y - 3, 1, 2);
        fill('#9a4a58'); ctx.fillRect(x + 1, y + 1, 4, 1);
      }

      /* the ranks of hills, and their mists */
      const hx = [par(0.05), par(0.08), par(0.13)];
      ctx.drawImage(st.L[0], hx[0], Math.round(sp * 4));
      const mist = (m) => {
        const span = st.W;
        const x = -(((t * m.v) % span) + span) % span;
        ctx.globalAlpha = m.a;
        ctx.drawImage(m.cv, Math.round(x + par(m.q)), m.y + Math.round(sp * 3));
        ctx.globalAlpha = 1;
      };
      mist(st.mists[0]);
      ctx.drawImage(st.L[1], hx[1], Math.round(sp * 3));
      mist(st.mists[1]);
      flyV(st.flock, 7, C.goose);
      ctx.drawImage(st.L[2], hx[2], Math.round(sp * 2));

      /* the headland, its watchtower lamps, the near flank */
      const bxo = par(0.16), byo = Math.round(sp * 2);
      ctx.drawImage(st.bluff, bxo, byo);
      for (let i = 0; i < st.lamps.length; i++) {
        const L = st.lamps[i];
        const v = Math.sin(t * 2.3 + i * 1.7) + Math.sin(t * 5.1 + i);
        fill(v > 1.2 ? '#fff0b8' : v > -0.6 ? '#ffc068' : '#e08848');
        ctx.fillRect(L.x + bxo, L.y + byo, Math.max(1, L.w - 1), Math.max(1, L.h - 1));
      }
      if (st.boatLamp) {
        const L = st.boatLamp, v = Math.sin(t * 3.7) + Math.sin(t * 8.9) * 0.4;
        fill(v > 0.9 ? '#fff0b8' : '#ffb85a'); ctx.fillRect(L.x + bxo, L.y + byo, 1, 2);
        ctx.globalAlpha = 0.25; fill('#ffb85a'); ctx.fillRect(L.x - 1 + bxo, L.y - 1 + byo, 3, 4); ctx.globalAlpha = 1;
        fill('#e0884a'); ctx.fillRect(L.x + bxo + Math.round(Math.sin(t) * 0.6), L.y + 9 + byo, 1, 1); ctx.fillRect(L.x + bxo, L.y + 11 + byo, 1, 1);
      }
      ctx.drawImage(st.flank, par(0.2), Math.round(sp * 2));

      /* the isle */
      const ixo = par(0.24), iyo = Math.round(sp * 1);
      ctx.drawImage(st.isle, ixo, iyo);
      {
        const Wd = st.window, v = Math.sin(t * 3.1) + Math.sin(t * 7.3) * 0.5;
        fill(v > 0.8 ? '#ffe0a0' : '#ffbe6a'); ctx.fillRect(Wd.x + ixo, Wd.y + iyo, Wd.w, 2);
        fill('#c86a3a'); for (let k = 1; k < Wd.w; k += 2) ctx.fillRect(Wd.x + k + ixo, Wd.y + iyo, 1, 2);
      }
      // the woodcutter: white hair, a carrying pole and bundle beside him
      {
        const P = st.woodcutter, x = P.x + ixo, y = P.y + iyo;
        fill(C.boat.man);
        ctx.fillRect(x, y - 3, 2, 3); ctx.fillRect(x - 1, y - 1, 4, 1); ctx.fillRect(x + 2, y, 1, 1);
        fill(C.boat.hair); ctx.fillRect(x, y - 4, 2, 1);
        fill(C.isle.rim); ctx.fillRect(x + 2, y - 3, 1, 2);
        // the bundle and pole
        fill(C.wood[0]); ctx.fillRect(x - 5, y - 1, 3, 2);
        fill(C.wood[2]); ctx.fillRect(x - 3, y - 1, 1, 1);
        fill(C.hut.post); ctx.fillRect(x - 6, y - 5, 1, 5);
        // a lifted wine cup, now and then
        if (Math.sin(t * 0.6) > 0.6) { fill(C.boat.man); ctx.fillRect(x + 2, y - 4, 1, 1); fill(C.isle.rim); ctx.fillRect(x + 3, y - 5, 1, 1); }
      }
      // supper smoke from the hut, leaning downriver
      st.smokeT += dt;
      if (st.smokeT > 0.55) { st.smokeT = 0; st.smoke.add({ x: st.chimney.x + Math.random() - 0.5, y: st.chimney.y, vx: 0, vy: -2.4, life: 9, max: 9 }); }
      st.smoke.step(dt, (q, d) => (q.vx -= 0.22 * d));
      for (const q of st.smoke.p) {
        const k = 1 - q.life / q.max;
        const r = 0.6 + k * 2.8;
        const x = q.x + ixo + Math.sin(t * 0.8 + q.max * k * 2) * k * 1.5, y = q.y + iyo;
        ctx.globalAlpha = 0.75 * (1 - k * 0.9);
        fill(C.smoke[0]); PX.disc(ctx, x, y, r);
        fill(C.smoke[1]); PX.disc(ctx, x - 0.6, y + 0.7, r * 0.75);
        ctx.globalAlpha = 1;
      }

      /* the fisherman's skiff, drifting across the road of light */
      {
        const K2 = st.skiff;
        const u = 0.5 - 0.5 * Math.cos(t * 0.045 + 2.2);
        const x = Math.round(K2.a + (K2.b - K2.a) * u + wx), y = K2.y + wy + Math.round(Math.sin(t * 1.3) * 0.5);
        const B = C.boat, cv = st.skiffCv, sw = cv.width, sh = cv.height;
        const x0 = x - (sw >> 1), y0 = y - sh + 2;
        // reflection: the hull and awning, flipped and dimmed, broken by ripples
        ctx.globalAlpha = 0.55;
        for (let k = 0; k < sh; k++) if (k % 3 !== 2) ctx.drawImage(cv, 0, sh - 1 - k, sw, 1, x0 + (k % 2), y + 1 + k, sw, 1);
        ctx.globalAlpha = 1;
        // ripples spreading from the bow and stern
        const rp = (t * 0.7) % 1;
        fill(rp < 0.5 ? C.path[1] : C.path[2]);
        ctx.fillRect(x0 - 3 - Math.round(rp * 5), y + 1, 3, 1); ctx.fillRect(x0 + sw + Math.round(rp * 5), y + 1, 3, 1);
        fill(C.path[0]); ctx.fillRect(x0 + 2, y + 1, sw - 4, 1);
        ctx.drawImage(cv, x0, y0);
        // the rod, out over the water, and its line
        const hx = x0 + st.skiffHand[0], hy = y0 + st.skiffHand[1];
        const bob = Math.sin(t * 0.9) > 0.7 ? 1 : 0;
        const rl = st.narrow ? 8 : 16;
        fill(B.man);
        for (let k = 1; k <= rl; k++) ctx.fillRect(hx + k, hy - Math.round(k * 0.55) + (k > rl - 3 ? bob : 0), 1, 1);
        fill(B.line);
        const tx = hx + rl, ty = hy - Math.round(rl * 0.55) + bob;
        for (let k = 1; y + 1 - (ty + k) > 0; k += 2) ctx.fillRect(tx + 1, ty + k, 1, 1);
      }
      mist(st.mists[2]);

      /* foreground: bank, reeds, the great willow */
      const fxo = Math.round(-st.M - s.mx * 4), fyo = Math.round(-sp * 4);
      ctx.drawImage(st.fg, fxo, fyo);
      for (const r of st.reeds) {
        const sway = Math.sin(t * 1.1 + r.ph + r.x * 0.04) * 1.3 + Math.sin(t * 2.3 + r.ph) * 0.3 + r.lean;
        const bx = r.x + fxo + st.M, by = r.y + fyo;
        let tx = bx, ty = by;
        for (let k = 0; k < r.len; k++) {
          const q = k / r.len;
          tx = Math.round(bx + r.lean * k * 0.22 + sway * q * q);
          ty = by - k;
          fill(k === r.len - 1 && !r.plume ? C.fg.tip : C.fg.blade);
          ctx.fillRect(tx, ty, 1, 1);
          if (k > r.len * 0.45 && (k + r.x) % 3 !== 0) { fill(k > r.len * 0.8 ? C.fg.tip : C.fg.blade2); ctx.fillRect(tx + r.sun, ty, 1, 1); }
          // a leaf arching off the stem
          if (r.leaf && k === r.leaf) {
            const dir = r.lean >= 0 ? 1 : -1;
            for (let j = 1; j <= 4; j++) ctx.fillRect(tx + dir * j, ty - (j < 3 ? j : 4 - j + 2) + (j === 4 ? 2 : 0), 1, 1);
          }
        }
        if (r.plume) {
          // a feathery seed head, nodding downwind and lit along its crown
          const dir = sway >= 0 ? 1 : -1;
          fill(C.fg.plume);
          ctx.fillRect(tx, ty - 3, 1, 3); ctx.fillRect(tx + dir, ty - 2, 1, 3); ctx.fillRect(tx + dir * 2, ty, 1, 2);
          fill(C.fg.plumeLit); ctx.fillRect(tx, ty - 4, 1, 1); ctx.fillRect(tx + dir, ty - 3, 1, 1); ctx.fillRect(tx + dir * 2, ty - 1, 1, 1);
        }
      }
      // the willow: strands sheared by the evening breeze
      {
        const Wl = st.willow, ox = w - Wl.bw + Math.round(-s.mx * 5), oy = Math.round(-sp * 6);
        const shear = (cv, amp, ph) => {
          for (let y = 0; y < h; y += 2) {
            const k = Math.min(1, Math.max(0, (y - h * 0.08) / (h * 0.55)));
            const off = Math.round((Math.sin(t * 1.1 + y * 0.04 + ph) * 1.2 + Math.sin(t * 0.4 + ph) * 1.1 - 0.6) * k * amp);
            ctx.drawImage(cv, 0, y, Wl.bw, 2, ox + off, y + oy, Wl.bw, 2);
          }
        };
        shear(Wl.back, 1, Wl.ph);
        shear(Wl.front, 1.6, Wl.ph + 0.8);
      }
      ctx.drawImage(st.edge, 0, h - st.edge.height);
    },
  });
})();
