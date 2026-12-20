/* =====================================================================
   II · 虎牢關 Hulao Pass — late afternoon
   Composed by hand from the art kit (js/art.js): a low gold sun on the
   left, long stratus, hazy loess tablelands, two towering faceted loess
   cliffs (strata ledges, erosion fissures) pinching a defile shut with a
   rammed-earth wall, a flat-topped gate passage with open studded doors
   and a two-storey timber gate tower; corner and cliff-top watchtowers;
   a road switching back down to an army camp on the plain.
   Key light: the low sun, upper left. Shadows fall right and toward us.
   ===================================================================== */
(function () {
  const K = PX.K;
  const C = {
    sky: ['#8a5468', '#a15f62', '#b96c60', '#cf7f5f', '#df9461', '#eba966', '#f3bd6f', '#f8cf80', '#fbdd98', '#fde9b6'],
    sun: ['#f8c97c', '#fbd994', '#fde8b8', '#fff5dc', '#fffdf3'],
    streak: ['#fff0c8', '#fbcf8a', '#e59c6e', '#bd7466'],
    far1: { base: '#e7ab80', lit: '#f6c690', top: '#fde0a8', sh: '#d69a7e', gul: '#cf927a' },
    far2: { base: '#c98468', lit: '#e7a676', top: '#f8cc92', sh: '#b07068', gul: '#a46866' },
    haze1: '#f4c890', haze2: '#e6ac7e',
    loess: {
      top: '#ffe2a2', lit: '#f0bb72', litS: '#d69a5c', midL: '#c48558', mid: '#a8684c', midS: '#8a5246',
      shL: '#7a4a52', sh: '#653f56', shS: '#52344e', deep: '#3c2638', grass: '#8a8440', grassD: '#5e5a34',
    },
    arch: {
      stone: '#8a6a5c', stoneLit: '#f0cf96', col: '#a3302a', colDark: '#4a1c20', wall: '#a6847a', wallLit: '#efdcb2',
      beam: '#3a2026', bracket: '#e0a050', tile: '#5c4c66', tileDark: '#3e3450', tileLit: '#a090a2', eave: '#2c2232',
      ridge: '#231a2a', win: '#4a2626', winLit: '#ffd27e', shadow: '#2a1c24', door: '#3a1a1e',
    },
    rampart: { face: '#c08250', faceL: '#d89a60', strata: '#a86e48', top: '#ffe0a0', merlon: '#9a6248', merlonLit: '#f6cc88', under: '#7c4a42' },
    cliffWall: { face: '#9a6048', top: '#ffdc9c', merlon: '#7c4a42', merlonLit: '#f2c480', band: '#8a5444' },
    gate: { dark: '#24161e', inner: '#3a2228', far: '#f2c27c', farD: '#d89a66', leaf: '#94302a', leafD: '#6a2024', stud: '#f0be5c', lintel: '#4a2a26' },
    plain: ['#e8b276', '#d49c64', '#bd8456', '#a06a4a', '#83543f'],
    plainLit: '#f6cc8c',
    field: ['#f4d690', '#dcb468', '#c89c58'],
    tree: { trunk: '#3a2628', dark: '#3e4430', leaf: '#6a7038', hi: '#a8a24c', cast: '#7a4a40' },
    nearPine: { trunk: '#24141a', bark: '#4a2c2a', hi: '#6a5a38', leaf: '#3a3428', dark: '#24181c' },
    road: { lit: '#f8d8a0', mid: '#e8bc82', edge: '#b07a52', rut: '#d4a470' },
    tent: { lit: '#f8e6c0', mid: '#dcc4a0', sh: '#9c8088', door: '#3a2628', trim: '#c23a2c', trimD: '#7e2a2e', pole: '#3a2628' },
    stake: ['#3e2628', '#a8704c'],
    near: { body: '#3e2428', mid: '#5a3432', rim: '#e8a060', dark: '#28161c' },
    flagR: '#d23a2a', flagK: '#2a1e26', flagGold: '#f0c060',
    soldier: '#2e1e26', spear: '#5a4038', tip: '#fff0c8', tunic: '#b8322a',
    smoke: ['#f4dcc0', '#d8b8a8', '#b49098'],
    fire: ['#fff0b0', '#ffb04a', '#e05a2a'],
    hawk: '#3a2228',
  };

  /* ---------- palette helpers ---------- */
  const toHex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  const haze = (pal, k, col) => {
    const o = {};
    for (const key in pal) o[key] = toHex(PX.mix(pal[key], col, k));
    return o;
  };

  /** strata rows for a cliff: grouped layers (thin pairs, then a wide bed), shared by all its columns */
  function strataRows(top, base, seed) {
    const R = PX.rng(seed), rows = [];
    let y = base - 3;
    const pat = [3, 7, 4, 9, 3, 6, 8, 4, 10, 5];
    let k = Math.floor(R() * pat.length);
    while (y > top + 3) { rows.push(y); y -= pat[k++ % pat.length]; }
    return rows;
  }

  /**
   * A stepped loess massif, drawn as one mass with big planes.
   * steps: [[x, top], ..., [xEnd]] — the top-left corner of each flat-topped block
   * (absolute coords). Up-steps (a block higher than its left neighbour) expose a
   * sunlit left-facing wall; down-steps expose a shadowed right-facing wall.
   * o: {lit, sh (strip widths), litFirst, shLast, bat (outer wall batter), seed, rim, grass, fis: [x...]}
   * Returns the coverage mask.
   */
  function massif(P, steps, base, pal, o = {}) {
    const N = P.w * P.h, m = new Uint8Array(N), id = new Uint8Array(N);
    const R = PX.rng(o.seed || 1);
    const bat = o.bat == null ? 0.07 : o.bat;
    const n = steps.length - 1;
    const pts = [[steps[0][0] - (base - steps[0][1]) * bat, base]];
    for (let i = 0; i < n; i++) {
      const xa = steps[i][0], xb = steps[i + 1][0], y = steps[i][1], bw = xb - xa;
      const upL = i === 0 || steps[i - 1][1] > y, upR = i === n - 1 || steps[i + 1][1] > y;
      pts.push([xa, y + (upL ? 2 : 0)], [xa + (upL ? 2 : 0), y]);
      if (bw >= 14) { const c = xa + Math.round(bw * (0.3 + R() * 0.3)); pts.push([c - 3, y], [c, y - 1], [c + 4, y - 1], [c + 6, y]); }
      pts.push([xb - (upR ? 2 : 0), y], [xb, y + (upR ? 2 : 0)]);
    }
    pts.push([steps[n][0] + (base - steps[n - 1][1]) * bat, base]);
    P.poly(pts, pal.mid, { rec: m });
    const plane = (poly, tone, code) => {
      const r = new Uint8Array(N);
      P.poly(poly, pal[tone], { clip: m, rec: r });
      for (let i = 0; i < N; i++) if (r[i]) id[i] = code;
    };
    const lw = o.lit || 3, sw = o.sh || 3;
    // outer walls: the first block's sunlit flank, the last block's shadowed flank
    const x0 = steps[0][0], y0 = steps[0][1], xn = steps[n][0], yn = steps[n - 1][1];
    const lf = o.litFirst || lw, sl = o.shLast || sw;
    plane([[x0 - 1, y0], [x0 + lf, y0], [x0 + lf + 1, (y0 + base) / 2], [x0 + lf - 1, base], [x0 - (base - y0) * bat - 1, base]], 'lit', 1);
    plane([[xn - sl, yn], [xn + 1, yn], [xn + (base - yn) * bat + 1, base], [xn - sl - 2, base], [xn - sl + 1, (yn + base) / 2]], 'sh', 2);
    for (let i = 1; i < n; i++) {
      const [x, y] = steps[i], py = steps[i - 1][1];
      if (y < py) plane([[x, y], [x + lw, y], [x + lw + 1, base], [x - 1, base]], 'lit', 1);
      else if (y > py) plane([[x - sw, py], [x, py], [x, base], [x - Math.max(1, sw - 2), base]], 'sh', 2);
    }
    // top of mass at each column
    const topAt = new Int16Array(P.w).fill(-1);
    for (let x = 0; x < P.w; x++) for (let y = 0; y < P.h; y++) if (m[y * P.w + x]) { topAt[x] = y; break; }
    // strata: continuous beds broken into runs; lit lip over a dark underside
    const LIP = [pal.midL, pal.top, pal.shL], UND = [pal.midS, pal.litS, pal.shS];
    const minTop = Math.min(...steps.slice(0, n).map((s) => s[1]));
    for (const y of strataRows(minTop, base, (o.seed || 1) + 5)) {
      let x = Math.round(pts[0][0]) - Math.floor(R() * 6);
      while (x < pts[pts.length - 1][0] + 2) {
        const run = 6 + Math.floor(R() * 22), gap = R() < 0.55 ? 0 : 1 + Math.floor(R() * 4);
        for (let xx = Math.max(0, x); xx < Math.min(P.w, x + run); xx++) {
          const i = y * P.w + xx;
          if (!m[i] || topAt[xx] < 0 || y <= topAt[xx] + 3) continue;
          P.px(xx, y, UND[id[i]]);
          if (m[i - P.w] && y - 1 > topAt[xx] + 3) P.px(xx, y - 1, LIP[id[i - P.w]]);
        }
        x += run + gap;
      }
    }
    // erosion fissures: V-notch at the rim, a dark groove with a lit right lip
    const fis = o.fis || [];
    if (!o.fis) for (let i = 0; i < n; i++) { const bw = steps[i + 1][0] - steps[i][0]; if (bw >= 12) fis.push(Math.round(steps[i][0] + bw * (0.35 + R() * 0.3))); }
    for (const fx of fis) {
      const ty = topAt[Math.round(fx)];
      if (ty < 0) continue;
      const len = Math.round((base - ty) * (0.3 + R() * 0.45));
      let xx = Math.round(fx);
      for (let j = 0; j < len; j++) {
        if (j % 6 === 5 && R() < 0.5) xx += R() < 0.5 ? 1 : -1;
        P.px(xx, ty + j, pal.deep, { clip: m });
        if (j < 2) { P.px(xx - 1, ty + j, pal.deep, { clip: m }); P.px(xx + 1, ty + j, pal.deep, { clip: m }); }
        const k = (ty + j) * P.w + xx + 1;
        if (j >= 2 && m[k] && id[k] !== 2) P.px(xx + 1, ty + j, id[k] === 1 ? pal.top : pal.midL);
      }
    }
    // the cap: a lit rim along every flat top, grass tufts
    for (let x = 0; x < P.w; x++) {
      const ty = topAt[x];
      if (ty < 0) continue;
      const k = (ty + 1) * P.w + x, f = id[k];
      P.px(x, ty, f === 2 ? pal.midL : pal.top);
      if (f !== 2 && ty + 1 < P.h) P.px(x, ty + 1, f === 1 ? pal.lit : pal.midL);
      if (o.grass !== false && R() < 0.2) {
        const gh = 1 + (R() < 0.3 ? 1 : 0);
        P.rect(x, ty - gh, 1, gh, f === 2 ? pal.grassD : pal.grass);
      }
    }
    // rim light down the sunward corners
    const rim = o.rim == null ? 0.5 : o.rim;
    const corner = (x, y) => { for (let yy = y; yy < y + (base - y) * rim; yy++) P.px(Math.round(x - (yy - y) * (x === x0 ? bat : 0)), yy, pal.top, { clip: m }); };
    corner(x0, y0 + 2);
    for (let i = 1; i < n; i++) if (steps[i - 1][1] - steps[i][1] >= (o.rimStep || 12)) corner(steps[i][0], steps[i][1] + 2);
    m.topAt = topAt;
    return m;
  }

  /** a scree apron at a cliff foot: a low chunky crest, lit on its left, with boulders */
  function talus(P, x0, x1, y, hgt, y1, pal, seed) {
    const R = PX.rng(seed);
    const m = new Uint8Array(P.w * P.h);
    const pk = x0 + (x1 - x0) * 0.4;
    const pts = [[x0, y]];
    for (let x = x0 + 4; x < x1 - 2; x += 3 + Math.floor(R() * 4)) {
      const k = x < pk ? (x - x0) / (pk - x0) : 1 - (x - pk) / (x1 - pk);
      pts.push([x, Math.round(y - hgt * Math.pow(k, 0.8) - R() * 2)]);
    }
    pts.push([x1, y]);
    P.poly([...pts, [x1, y1], [x0, y1]], pal.mid, { rec: m });
    // lit facets: every left-facing segment of the crest
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      if (bx < pk + 2) P.poly([[ax, ay], [bx, by], [bx + 1, by + 5], [ax + 1, y1], [ax - 1, y1]], pal.lit, { clip: m });
      P.line(ax, ay, bx, by, bx < pk + 2 ? pal.top : pal.midL, { clip: m });
    }
    for (let i = 0; i < Math.round((x1 - x0) / 22); i++) {
      const bx = x0 + 4 + R() * (x1 - x0 - 8), by = y - 1 + R() * 4, r = 1.5 + R() * 1.5;
      P.ellipse(bx, by, r + 0.5, r * 0.7, pal.midS);
      P.ellipse(bx - 0.6, by - 0.6, r, r * 0.6, bx < pk ? pal.lit : pal.midL);
      P.px(Math.round(bx - r * 0.6), Math.round(by - r * 0.5), pal.top);
    }
    return m;
  }

  /** a small round-crowned tree (elm / jujube), lit on the left */
  function tree(P, x, y, r, pal) {
    x = Math.round(x); y = Math.round(y);
    P.rect(x, y - r - 2, 1, r + 2, pal.trunk);
    P.ellipse(x, y - r - 2, r + 1, r * 0.8 + 0.5, pal.dark);
    P.ellipse(x - 1, y - r - 3, r, r * 0.7, pal.leaf);
    P.ellipse(x - 2, y - r - 3.5, r * 0.55, r * 0.45, pal.hi);
    P.poly([[x + 1, y], [x + r * 2.6, y + 1], [x + r * 2, y + 2], [x, y + 1]], pal.cast);
  }

  /** a tall poplar: a narrow flame of foliage */
  function poplar(P, x, y, hgt, pal) {
    x = Math.round(x); y = Math.round(y);
    P.rect(x, y - 3, 1, 3, pal.trunk);
    P.ellipse(x, y - 3 - hgt / 2, 2.2, hgt / 2, pal.dark);
    P.ellipse(x - 0.5, y - 4 - hgt / 2, 1.6, hgt / 2 - 1, pal.leaf);
    P.rect(x - 1, y - 2 - hgt, 1, Math.round(hgt * 0.6), pal.hi);
    P.poly([[x + 1, y], [x + hgt * 1.2, y + 1], [x + hgt, y + 2], [x, y + 1]], pal.cast);
  }

  /** a gently waving band edge (for fields and plain undulations) */
  function bandPts(x0, x1, y, a, f, ph) {
    const pts = [];
    for (let x = x0; x <= x1; x += 3) pts.push([x, y + Math.sin(x * f + ph) * a]);
    return pts;
  }

  /** a flat-topped loess tableland (far distance) with a lit left slope and gullies */
  function mesa(P, x0, x1, top, base, pal, seed) {
    const R = PX.rng(seed);
    const wd = x1 - x0;
    const a = Math.round(Math.min((base - top) * 0.7, wd * 0.28)), b = Math.round(Math.min((base - top) * 0.9, wd * 0.34));
    const m = new Uint8Array(P.w * P.h);
    P.poly([[x0, base], [x0 + a, top + 1], [x0 + a + 2, top], [x1 - b - 2, top], [x1 - b, top + 2], [x1, base]], pal.base, { rec: m });
    P.poly([[x0, base], [x0 + a, top + 1], [x0 + a + 2, top], [x0 + a + 6, base]], pal.lit, { clip: m });
    P.poly([[x1 - b, top + 2], [x1, base], [x1 - b + 4, base]], pal.sh, { clip: m });
    P.rect(x0 + a + 1, top, x1 - b - x0 - a - 2, 1, pal.top);
    const n = Math.max(1, Math.round((x1 - x0) / 14));
    for (let i = 0; i < n; i++) {
      const gx = Math.round(x0 + a + 4 + R() * (x1 - x0 - a - b - 6));
      const gl = Math.round((base - top) * (0.4 + R() * 0.5));
      for (let j = 2; j < gl; j++) P.px(gx + (j > gl * 0.6 ? 1 : 0), top + j, pal.gul, { clip: m });
    }
  }

  /** a conical army tent, lit on the left; returns nothing */
  function tent(P, x, y, s, pal) {
    x = Math.round(x); y = Math.round(y);
    const ah = Math.round(s * 1.35);
    const split = x - Math.round(s * 0.3);
    // cast shadow to the right
    P.poly([[x, y], [x + s + Math.round(s * 1.6), y + 1], [x + s * 1.6, y + 2], [x - 1, y + 1]], pal.cast);
    P.poly([[x, y - ah], [x - s, y], [split, y]], pal.lit);
    P.poly([[x, y - ah], [split, y], [x + s, y]], pal.sh);
    P.line(x, y - ah, split, y - 1, pal.mid);
    // trim band and door
    P.rect(x - s + 1, y - 2, s * 2 - 1, 1, pal.trim, { pat: (xx) => xx < split });
    P.rect(split, y - 2, x + s - split, 1, pal.trimD);
    P.rect(split - 1, y - Math.max(2, Math.round(s * 0.5)), 2, Math.max(2, Math.round(s * 0.5)), pal.door);
    // finial
    P.rect(x, y - ah - 2, 1, 2, pal.pole);
  }

  /** the general's pavilion tent: striped walls, pyramid roof, scalloped valance */
  function cmdTent(P, x, y, s, pal) {
    x = Math.round(x); y = Math.round(y);
    const wh = Math.round(s * 0.7), rh = Math.round(s * 0.9);
    P.poly([[x - s, y], [x + s + Math.round(s * 1.8), y + 2], [x + s * 1.2, y + 3], [x - s, y + 1]], pal.cast);
    P.rect(x - s, y - wh, s * 2 + 1, wh, pal.mid);
    P.rect(x - s, y - wh, s, wh, pal.lit);
    P.rect(x + Math.round(s * 0.4), y - wh, s - Math.round(s * 0.4) + 1, wh, pal.sh);
    for (let xx = x - s + 1; xx <= x + s; xx += 3) P.rect(xx, y - wh, 1, wh, xx < x ? pal.trim : pal.trimD);
    P.rect(x - 1, y - wh + 1, 3, wh - 1, pal.door);
    const ry = y - wh;
    P.poly([[x, ry - rh], [x - s - 2, ry + 1], [x + s + 3, ry + 1]], pal.sh);
    P.poly([[x, ry - rh], [x - s - 2, ry + 1], [x + 1, ry + 1]], pal.lit);
    P.rect(x - s - 2, ry, s * 2 + 5, 1, pal.trim);
    for (let xx = x - s - 1; xx <= x + s + 2; xx += 2) P.px(xx, ry + 1, pal.trimD);
    P.rect(x, ry - rh - 3, 1, 3, pal.pole);
    P.px(x, ry - rh - 4, '#f0c060');
  }

  /** a stilted timber watchtower; returns {top, flag:[x,y]} */
  function watch(P, x, gy, pal, o = {}) {
    x = Math.round(x); gy = Math.round(gy);
    const lh = o.legs || 9;
    P.rect(x - 4, gy - lh, 1, lh, pal.beam);
    P.rect(x + 4, gy - lh, 1, lh, pal.beam);
    P.rect(x - 4, gy - lh, 1, lh, pal.bracket, { pat: (xx, yy) => (yy & 3) === 0 });
    P.line(x - 4, gy - lh + 1, x + 4, gy - 2, pal.beam);
    P.line(x + 4, gy - lh + 1, x - 4, gy - 2, pal.beam);
    P.rect(x - 6, gy - lh - 1, 13, 1, pal.beam);
    P.rect(x - 6, gy - lh - 2, 13, 1, pal.bracket);
    for (let xx = x - 6; xx <= x + 6; xx += 2) P.px(xx, gy - lh - 3, pal.beam);
    const r = K.hall(P, x, gy - lh - 2, { w: 9, wallH: 4, roofH: 3, pal, sun: -1, bays: 2, door: false, noBase: true });
    return { top: r.top, flag: [x, r.top - 4] };
  }

  /** gliding hawk, 3 frames, facing dir */
  const HAWK = [
    ['x.......x', '.xx...xx.', '...xxx...', '....x....'],
    ['.........', 'xxxx.xxxx', '...xxx...', '....x....'],
    ['.........', '...xxx...', 'xxx.x.xxx', '....x....'],
  ];

  PX.define('hulao', {
    prewarm: 3,
    pixelH: 200,
    minW: 190,
    seed: 184,
    build(s) {
      const { w, h, st } = s;
      const tall = h > w * 0.9;
      const pad = 18;
      const W = w + pad * 2;
      st.pad = pad;
      const gx = pad + (tall ? Math.round(w / 2) : Math.round(w / 2 + Math.min(36, w * 0.07)));
      const gy = tall ? Math.round(h * 0.6) : h - 68;
      const kv = tall ? 1.32 : 1; // cliffs tower taller on a tall canvas
      st.gx = gx; st.gy = gy; st.tall = tall;
      const X = (d) => gx + d, Y = (d) => Math.round(gy + d * kv);
      const cliffTop = Y(-104);
      const sunX = tall ? gx - 62 : gx - 156;
      const sunY = tall ? cliffTop - 6 : gy - 76;
      st.sunX = sunX; st.sunY = sunY;

      /* ---------- sky ---------- */
      const sky = new K.Painter(W, gy + 2);
      K.skyBands(sky, 0, gy + 2, C.sky, { curve: 0.9 });
      [[44, 0], [32, 1], [21, 2], [13, 3], [8, 4]].forEach(([r, i]) => sky.circle(sunX, sunY, r, C.sun[i]));
      // long stratus streaks: mid body, lit underside, gold lip (sun is low and left)
      const streak = (P, x, y, len, th) => {
        P.ellipse(x, y, len, th, C.streak[3]);
        P.ellipse(x - 3, y + th * 0.25, len * 0.94, th * 0.8, C.streak[2]);
        P.ellipse(x - 6, y + th * 0.55, len * 0.7, th * 0.45, C.streak[1]);
        P.ellipse(x - 10, y + th * 0.8, len * 0.38, 0.8, C.streak[0]);
      };
      const SR = PX.rng(31);
      const bank = (x, y, n, len) => { for (let i = 0; i < n; i++) streak(sky, x + SR.range(-len * 0.4, len * 0.6), y + i * 5 + SR.range(-1, 1), len * (0.5 + SR() * 0.6), 1.8 + SR() * 1.2); };
      bank(sunX + 40, sunY - 30, 3, 60);
      bank(gx + 60, Y(-118), 2, 50);
      bank(gx - 40, Y(-60), 2, 34);
      st.sky = sky.canvas();
      // rays: thin wedges fanning right from the sun
      const rays = new K.Painter(W, h);
      [[-0.35, 0.025], [-0.12, 0.04], [0.08, 0.03], [0.26, 0.045], [0.46, 0.03], [0.66, 0.035]].forEach(([a, wd]) => {
        const L = 900;
        rays.poly([[sunX, sunY], [sunX + Math.cos(a - wd) * L, sunY + Math.sin(a - wd) * L], [sunX + Math.cos(a + wd) * L, sunY + Math.sin(a + wd) * L]], '#fff0c8');
      });
      st.rays = rays.canvas();

      /* ---------- drifting cloud sprites ---------- */
      const mkStreaks = (len, n, seed) => {
        const R = PX.rng(seed);
        const p = new K.Painter(Math.round(len * 2.6), 8 + n * 6);
        for (let i = 0; i < n; i++) streak(p, len * 1.1 + R.range(-len * 0.3, len * 0.3), 5 + i * 5, len * (0.6 + R() * 0.5), 1.6 + R());
        return p.canvas();
      };
      st.clouds = [
        { cv: mkStreaks(46, 3, 5), x: gx - 260, y: Y(-150), v: 1.6 },
        { cv: mkStreaks(30, 2, 9), x: gx + 60, y: Y(-138), v: 2.4 },
        { cv: mkStreaks(60, 2, 12), x: gx + 220, y: Y(-130), v: 1.1 },
      ];

      /* ---------- far loess tablelands ---------- */
      const pf = new K.Painter(W, gy + 6);
      const FR = PX.rng(44);
      for (let x = -40, i = 0; x < W + 40; i++) {
        const wd = 40 + FR() * 50;
        mesa(pf, x, x + wd, gy - 46 - FR() * 16, gy + 6, C.far1, 100 + i);
        x += wd * (0.55 + FR() * 0.25);
      }
      K.mistBand(pf, gy - 30, gy + 6, C.haze1, { a: 1.5, f: 0.05 });
      for (let x = -30, i = 0; x < W + 40; i++) {
        const wd = 30 + FR() * 40;
        mesa(pf, x, x + wd, gy - 24 - FR() * 10, gy + 6, C.far2, 200 + i);
        x += wd * (0.6 + FR() * 0.3);
      }
      K.mistBand(pf, gy - 12, gy + 6, C.haze2, { a: 1, f: 0.07, ph: 2 });
      st.far = pf.canvas();

      /* ---------- the pass: cliffs, wall, gate, towers ---------- */
      const pm = new K.Painter(W, gy + 40);
      const base = gy + 30;
      const L = C.loess;
      const L2 = haze(L, 0.52, C.haze1), L1 = haze(L, 0.26, C.haze2);
      // the backlit left cliff: its front faces sit in shadow
      const LD = { ...L, mid: '#8a5448', midL: '#a0664e', midS: '#74424a', lit: '#e0a868', litS: '#c08454' };
      // columns are [width, dyTop, tilt]; x runs left → right with 1px overlap
      const cols = (list) => list.map(([cw, dy, tl]) => [cw, Y(dy), tl || 0]);
      const st2 = (list) => list.map(([dx, dy]) => (dy == null ? [X(dx)] : [X(dx), Y(dy)]));
      // far back: broad tablelands stepping down to the plain
      massif(pm, st2([[-400, -36], [-360, -44], [-322, -52], [-288, -60], [-258, -56], [-232, -62], [-206, -54], [-182]]), base, L2, { lit: 3, sh: 3, seed: 11, grass: false, rim: 0.3 });
      massif(pm, st2([[118, -80], [146, -74], [172, -68], [200, -62], [232, -52], [266, -46], [306, -40], [350, -36], [400]]), base, L2, { lit: 4, sh: 3, seed: 12, grass: false, rim: 0.3 });
      K.mistBand(pm, Y(-34), base, C.haze1, { a: 1.5, f: 0.06, ph: 1 });
      // middle depth
      massif(pm, st2([[-300, -34], [-274, -42], [-246, -50], [-222, -46], [-200, -58], [-180, -70], [-166, -82], [-150]]), base, L1, { lit: 3, sh: 4, seed: 21 });
      massif(pm, st2([[136, -96], [152, -90], [172, -82], [194, -74], [216, -64], [242, -56], [270, -48], [300, -42], [340]]), base, L1, { lit: 4, sh: 3, litFirst: 6, seed: 22 });
      K.mistBand(pm, Y(-16), base, C.haze2, { a: 1, f: 0.08, ph: 3 });
      // the far end of the defile glimpsed through the gate: a lit floor
      pm.rect(X(-60), gy - 8, 120, 8, C.far1.lit);
      pm.rect(X(-60), gy - 8, 120, 1, C.far1.top);
      // the rampart spanning the defile
      const wTop = gy - 24, RP = C.rampart, WH = 66;
      pm.poly([[X(-WH), wTop], [X(WH), wTop], [X(WH + 2), gy + 1], [X(-WH - 2), gy + 1]], RP.face);
      pm.poly([[X(-WH), wTop], [X(-34), wTop], [X(-35), gy + 1], [X(-WH - 2), gy + 1]], RP.faceL);
      for (let y = wTop + 4; y < gy; y += 3) pm.rect(X(-WH - 2), y, WH * 2 + 4, 1, RP.strata, { pat: (xx) => (xx * 7 + y * 3) % 23 > 2 });
      pm.rect(X(-WH), wTop, WH * 2, 1, RP.top);
      pm.rect(X(-WH), wTop + 1, WH * 2, 1, RP.under);
      for (let x = X(-WH); x <= X(WH); x += 3) { pm.rect(x, wTop - 2, 2, 2, RP.merlon); pm.px(x, wTop - 2, RP.merlonLit); pm.px(x, wTop - 1, RP.merlonLit); }
      // drain spouts with stain streaks
      for (const d of [-50, -26, 26, 50]) { pm.rect(X(d), wTop + 3, 1, 1, '#4a2a26'); pm.rect(X(d), wTop + 4, 1, 9, RP.strata); }
      // flat-topped gate passage with open studded doors
      const G = C.gate, gw = 9, gh = 15;
      pm.rect(X(-gw), gy - gh, gw * 2, gh, G.dark);
      pm.rect(X(-3), gy - gh + 5, 6, gh - 5, G.farD);
      pm.rect(X(-3), gy - gh + 5, 6, 3, G.far);
      pm.rect(X(-3), gy - gh + 5, 1, gh - 5, G.inner);
      for (const sd of [-1, 1]) {
        const x0 = sd < 0 ? X(-gw) : X(gw - 4);
        pm.rect(x0, gy - gh + 1, 4, gh - 1, G.leaf);
        pm.rect(sd < 0 ? x0 + 3 : x0, gy - gh + 1, 1, gh - 1, G.leafD);
        for (let yy = gy - gh + 2; yy < gy - 1; yy += 2) for (let xx = x0 + (sd < 0 ? 0 : 1); xx < x0 + 3 + (sd < 0 ? 0 : 1); xx += 2) pm.px(xx, yy, G.stud);
      }
      pm.rect(X(-gw - 2), gy - gh - 2, gw * 2 + 4, 2, G.lintel);
      pm.rect(X(-gw - 2), gy - gh - 2, gw * 2 + 4, 1, '#8a5a3a');
      pm.rect(X(-gw - 1), gy - gh - 1, 1, gh + 1, RP.under);
      pm.rect(X(gw), gy - gh - 1, 1, gh + 1, RP.top);
      // hanging war banners either side of the gate
      st.hang = [{ x: X(-18), y: wTop + 2, c: C.flagR }, { x: X(16), y: wTop + 2, c: C.flagR }];
      // the gate tower: two storeys
      st.windows = [];
      const h1 = K.hall(pm, X(0), wTop, { w: 45, wallH: 10, roofH: 8, pal: C.arch, sun: -1, bays: 9, door: false });
      pm.rect(X(-20), h1.eaveY - 2, 41, 1, C.arch.beam);
      for (let x = X(-20); x <= X(20); x += 2) pm.px(x, h1.eaveY - 3, C.arch.bracket);
      const h2 = K.hall(pm, X(0), h1.roofY + 4, { w: 29, wallH: 7, roofH: 7, pal: C.arch, sun: -1, bays: 5, noBase: true, door: false });
      st.windows.push(...h1.windows, ...h2.windows);
      st.banners = [{ x: X(0), y: h2.top - 10, c: C.flagR, big: 1 }];
      // corner towers on the rampart
      for (const sd of [-1, 1]) {
        const t = K.tower(pm, X(sd * 52), wTop - 1, { w: 13, tiers: 2, pal: C.arch, sun: -1, taper: 0.7, door: false });
        st.windows.push(...t.windows);
        st.banners.push({ x: X(sd * 52), y: t.top - 9, c: sd < 0 ? C.flagK : C.flagR });
      }
      // a row of banners along the parapet
      for (const d of [-43, -37, -31, 29, 35, 41]) st.banners.push({ x: X(d), y: wTop - 9, c: (d === -37 || d === 35) ? C.flagK : C.flagR, small: 1 });
      // the front cliffs close over the ends of the wall
      const lm = massif(pm, st2([[-186, -60], [-170, -68], [-154, -90], [-128, -106], [-104, -102], [-86, -96], [-64]]), base, LD, { lit: 3, sh: 5, shLast: 16, seed: 31, rim: 0.6 });
      const rm = massif(pm, st2([[64, -96], [88, -112], [114, -104], [134, -92], [152, -86], [174, -70], [196, -62], [214]]), base, L, { lit: 5, sh: 4, litFirst: 18, seed: 32, rim: 0.7 });
      const topOf = (m) => (x) => { const t = m.topAt[Math.max(0, Math.min(W - 1, Math.round(x)))]; return t == null || t < 0 ? gy : t; };
      const lTop = topOf(lm), rTop = topOf(rm);
      // cliff-top walls and timber watchtowers
      K.wall(pm, X(-118), X(-68), (x) => lTop(x) - 1, 3, C.cliffWall);
      K.wall(pm, X(68), X(128), (x) => rTop(x) - 1, 3, C.cliffWall);
      const w1x = tall ? -84 : -118, w2x = tall ? 80 : 100;
      const w1 = watch(pm, X(w1x), lTop(X(w1x)) - 2, C.arch);
      const w2 = watch(pm, X(w2x), rTop(X(w2x)) - 2, C.arch);
      st.banners.push({ x: w1.flag[0], y: w1.flag[1], c: C.flagR }, { x: w2.flag[0], y: w2.flag[1], c: C.flagK });
      for (const d of [-100, -76]) st.banners.push({ x: X(d), y: lTop(X(d)) - 11, c: C.flagR, small: 1 });
      for (const d of [76, 120]) st.banners.push({ x: X(d), y: rTop(X(d)) - 11, c: C.flagR, small: 1 });
      // talus aprons ground the cliffs
      const TL = { ...LD, top: '#f2c07a' };
      talus(pm, X(-152), X(-62), gy + 2, 9, base, TL, 1);
      talus(pm, X(60), X(160), gy + 2, 12, base, L, 2);
      talus(pm, X(-300), X(-170), gy + 3, 7, base, L1, 3);
      talus(pm, X(160), X(310), gy + 3, 8, base, L1, 4);
      st.mid = pm.canvas();

      /* ---------- the plain: glacis, fields, road, camp ---------- */
      const pp = new K.Painter(W, h + 2);
      const P0 = gy - 2;
      const fy = (h - gy + 8) / 72;
      const fyy = (dy) => gy + (dy <= 15 ? dy : 15 + (dy - 15) * fy);
      // glacis in front of the gate, stepped in two terraces
      pp.poly([[X(-70), P0 + 2], [X(70), P0 + 2], [X(140), P0 + 22], [X(-140), P0 + 22]], C.plain[0]);
      pp.rect(X(-12), P0 + 2, 24, 2, C.plainLit);
      for (const [dy, hw] of [[8, 92], [14, 112]]) {
        pp.rect(X(-hw), P0 + dy, hw * 2, 1, C.plainLit);
        pp.rect(X(-hw), P0 + dy + 1, hw * 2, 1, C.plain[1]);
      }
      // plain bands, darker toward us
      const bandsY = [16, 26, 40, 56];
      bandsY.forEach((dy, i) => pp.poly([...bandPts(-4, W + 4, fyy(dy), 1.2, 0.03 + i * 0.01, i * 1.7), [W + 4, h + 2], [-4, h + 2]], C.plain[i + 1]));
      // millet fields at the flanks: strips with furrows
      const FLD = C.field;
      const field = (x0, x1, dy0, dy1, sk) => {
        const y0 = fyy(dy0), y1 = fyy(dy1);
        const m = new Uint8Array(pp.w * pp.h);
        pp.poly([[x0, y0], [x1, y0], [x1 + sk, y1], [x0 + sk, y1]], FLD[1], { rec: m });
        for (let y = Math.round(y0) + 1; y < y1; y += 2) pp.rect(x0 - 4, y, x1 - x0 + sk + 8, 1, FLD[2], { clip: m });
        pp.rect(x0, Math.round(y0), x1 - x0, 1, FLD[0], { clip: m });
        pp.line(x0, y0, x0 + sk, y1, FLD[0], { clip: m });
      };
            field(X(186), X(250), 17, 23, 6); field(X(258), X(320), 18, 25, 8);
      // trees along the cliff feet and the road
      const TP = C.tree;
      [[-158, 19, 4], [-146, 21, 3], [-236, 26, 4], [150, 20, 4], [164, 18, 3], [232, 27, 4], [-50, 21, 3]].forEach(([dx, dy, r]) => tree(pp, X(dx), fyy(dy), r, TP));
      [[-24, 19, 9], [-18, 21, 8], [28, 20, 9], [35, 22, 10], [120, 26, 9], [-190, 30, 10]].forEach(([dx, dy, hh]) => poplar(pp, X(dx), fyy(dy), hh, TP));
      // the road, switchbacking down from the gate
      const roadCtl = [[0, 0], [0, 5], [14, 10], [26, 15], [16, 21], [-12, 27], [-30, 34], [-22, 42], [6, 50], [30, 58], [46, 74]].map(([dx, dy]) => [X(dx), fyy(dy)]);
      const road = K.spline(roadCtl, 10);
      const RD = C.road;
      const rw = (i) => 6 + (i / road.length) * 11;
      road.forEach(([x, y], i) => pp.ellipse(x, y, rw(i) / 2 + 1, 1.6 + i / road.length, RD.edge));
      road.forEach(([x, y], i) => pp.ellipse(x - 0.5, y, rw(i) / 2, 1.2 + i / road.length, RD.mid));
      road.forEach(([x, y], i) => pp.ellipse(x - rw(i) * 0.18, y - 0.5, rw(i) * 0.3, 0.8 + (i / road.length) * 0.6, RD.lit));
      // arc-length table for the marching column (walking up: bottom → gate)
      const pts = road.slice().reverse();
      const cum = [0];
      for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      st.road = { pts, cum, len: cum[cum.length - 1] };
      // camp: palisades, tents, the generals' pavilions
      const tp = { ...C.tent, cast: '#8a5444' };
      const palisade = (x0, x1, dy) => {
        const y = Math.round(fyy(dy));
        pp.rect(X(x0), y - 2, X(x1) - X(x0), 2, C.stake[0]);
        for (let x = X(x0); x <= X(x1); x += 2) { pp.px(x, y - 3, C.stake[0]); pp.px(x, y - 3, x % 4 ? C.stake[0] : C.stake[1]); }
        pp.rect(X(x0), y - 2, X(x1) - X(x0), 1, C.stake[1], { pat: (xx) => xx % 2 === 0 });
      };
      palisade(-176, -96, 24); palisade(-84, -40, 24); palisade(44, 120, 23); palisade(132, 210, 23);
      const tents = [
        [-220, 44, 5], [-196, 54, 6], [-168, 42, 5], [-140, 50, 6], [-120, 36, 5], [-100, 46, 6], [-84, 32, 4], [-62, 40, 5], [-46, 58, 6], [-110, 62, 7],
        [44, 30, 5], [62, 36, 6], [80, 28, 4], [96, 42, 6], [114, 32, 5], [72, 54, 6], [132, 46, 6], [154, 38, 5], [110, 62, 7], [176, 50, 6], [204, 42, 5], [230, 56, 6],
      ];
      const cmds = [[-74, 52, 7], [52, 46, 7]];
      const all = [...tents.map((t) => [...t, 0]), ...cmds.map((t) => [...t, 1])].sort((a, b) => a[1] - b[1]);
      st.campFlags = [];
      for (const [dx, dy, sz, cmd] of all) {
        const x = X(dx), y = fyy(dy);
        if (cmd) { cmdTent(pp, x, y, sz, tp); st.campFlags.push({ x: x + sz + 3, y: Math.round(y) - sz * 2 - 6, c: C.flagK }); }
        else tent(pp, x, y, sz, tp);
      }
      st.campFlags.push({ x: X(-32), y: Math.round(fyy(40)) - 12, c: C.flagR }, { x: X(38), y: Math.round(fyy(64)) - 14, c: C.flagR });
      for (const d of [-180, -130, -60]) st.campFlags.push({ x: X(d), y: Math.round(fyy(24)) - 11, c: C.flagR, small: 1 });
      for (const d of [70, 140, 200]) st.campFlags.push({ x: X(d), y: Math.round(fyy(23)) - 11, c: C.flagR, small: 1 });
      st.fires = [[26, 40], [-54, 48], [88, 52], [-114, 54], [144, 58], [-176, 50]].map(([dx, dy]) => ({ x: X(dx), y: Math.round(fyy(dy)) }));
      for (const f of st.fires) { pp.rect(f.x - 2, f.y, 5, 1, '#4a2a2a'); pp.px(f.x - 1, f.y - 1, '#5a3430'); pp.px(f.x + 1, f.y - 1, '#5a3430'); }
      // the long cast shadow of the left cliff falls across the plain toward us
      const pc = pp.canvas();
      const sh = pc.getContext('2d');
      sh.globalCompositeOperation = 'source-atop';
      sh.fillStyle = 'rgba(62,30,84,0.36)';
      sh.beginPath();
      const sx0 = X(-58);
      sh.moveTo(0, P0 + 10); sh.lineTo(sx0, P0 + 10); sh.lineTo(sx0 + (h - P0) * 1.1, h + 2); sh.lineTo(0, h + 2); sh.closePath();
      sh.fill();
      st.plain = pc;

      /* ---------- near foreground framing (screen coordinates, +8 for parallax slack) ---------- */
      const pn = new K.Painter(w + 16, h);
      const NR = C.near;
      const nx8 = (x) => x + 8;
      const sx = tall ? 0.62 : 1, nl = tall ? 0.85 : 1;
      // left: a dark loess bluff — flat sunlit top, a shadowed right face, a scree slope
      const bl = (pts) => pts.map(([x, y]) => [nx8(x * sx), h - y * nl]);
      const bluff = bl([[-12, 62], [10, 63], [30, 61], [38, 58], [40, 46], [46, 40], [62, 34], [80, 24], [104, 14], [130, 6], [156, -2], [-12, -2]]);
      const mL = new Uint8Array(pn.w * pn.h);
      pn.poly(bluff, NR.body, { rec: mL });
      pn.poly(bl([[38, 58], [40, 46], [46, 40], [62, 34], [80, 24], [104, 14], [130, 6], [156, -2], [60, -2], [34, 40]]), NR.dark, { clip: mL });
      pn.poly(bl([[-12, 62], [30, 61], [38, 58], [34, 50], [20, 52], [-12, 50]]), NR.mid, { clip: mL });
      pn.poly(bl([[46, 40], [62, 34], [80, 24], [104, 14], [100, 11], [74, 22], [56, 30]]), NR.mid, { clip: mL });
      for (const yy of [44, 36, 27, 18]) pn.rect(0, Math.round(h - yy * nl), nx8(46 * sx), 1, NR.dark, { clip: mL, pat: (xx) => (xx * 5 + yy * 7) % 37 > 6 });
      [[-12, 62, 30, 61], [30, 61, 38, 58], [46, 40, 62, 34], [62, 34, 80, 24], [80, 24, 104, 14]].forEach(([a, b, c, d]) => { const [p, q] = bl([[a, b], [c, d]]); pn.line(p[0], p[1], q[0], q[1], NR.rim, { clip: mL }); });
      // right: a low rise with stakes and a weapon rack
      const br = (pts) => pts.map(([x, y]) => [nx8(w - x * sx), h - y * nl]);
      const rise = br([[-12, 44], [8, 44], [22, 40], [40, 32], [60, 22], [84, 12], [110, 4], [130, -2], [-12, -2]]);
      const mR = new Uint8Array(pn.w * pn.h);
      pn.poly(rise, NR.body, { rec: mR });
      pn.poly(br([[-12, 44], [8, 44], [22, 40], [40, 32], [60, 22], [84, 12], [110, 4], [104, 2], [70, 14], [40, 27], [16, 36], [-12, 38]]), NR.mid, { clip: mR });
      [[-12, 44, 8, 44], [8, 44, 22, 40], [22, 40, 40, 32], [40, 32, 60, 22], [60, 22, 84, 12], [84, 12, 110, 4]].forEach(([a, b, c, d]) => { const [p, q] = br([[a, b], [c, d]]); pn.line(p[0], p[1], q[0], q[1], NR.rim, { clip: mR }); });
      // chevaux-de-frise: crossed sharpened stakes
      const cdf = (x, y, n) => {
        for (let i = 0; i < n; i++) {
          const xx = x + i * 6;
          pn.line(xx - 3, y, xx + 2, y - 6, NR.dark); pn.line(xx + 3, y, xx - 2, y - 6, NR.dark);
          pn.px(xx + 2, y - 6, NR.rim); pn.px(xx - 2, y - 6, NR.rim);
        }
        pn.rect(x - 3, y - 3, n * 6 + 2, 1, NR.dark);
      };
      cdf(nx8(Math.round(58 * sx)), Math.round(h - 30 * nl), 3);
      cdf(nx8(w - Math.round(76 * sx)), Math.round(h - 14 * nl), 2);
      // dry grass clumps, rim-lit
      const GR = PX.rng(77);
      const clump = (x, y) => { for (let i = 0; i < 5; i++) { const gx2 = x + i - 2, gh = 2 + Math.floor(GR() * 4); pn.rect(gx2, y - gh, 1, gh, NR.dark); if (i < 2) pn.px(gx2, y - gh, NR.rim); } };
      [[4, 62], [26, 61], [70, 30], [96, 17]].forEach(([x, y]) => clump(nx8(Math.round(x * sx)), Math.round(h - y * nl) + 1));
      [[4, 44], [48, 28], [92, 9]].forEach(([x, y]) => clump(nx8(w - Math.round(x * sx)), Math.round(h - y * nl) + 1));
      st.near = pn.canvas();
      st.rightFlag = { x: w - Math.round(34 * sx), y: Math.round(h - 38 * nl) - 22, base: Math.round(h - 37 * nl) };
      st.bigFlag = { x: Math.round(14 * sx), y: Math.round(h - 62 * nl) - 44, base: Math.round(h - 61 * nl) };
      st.edge = PX.silhouette(w, { color: s.ground, base: 4, amp: 3, freq: 0.05, seed: 7, tufts: 0.35, tuftH: 7 });

      /* ---------- life ---------- */
      st.smoke = new PX.Particles(70);
      st.dust = new PX.Particles(50);
      st.veils = [0, 1, 2].map((i) => ({ x: i * 170, y: gy + 6 + i * 9, len: 70 + i * 20, v: 3 + i * 1.5 }));
      st.hawk = { cx: tall ? gx : gx + 30, cy: tall ? cliffTop + 18 : Y(-122), rx: tall ? 40 : 54, ry: 9 };
    },

    frame(s, t, dt) {
      const { ctx, w, h, st } = s;
      const pad = st.pad, gy = st.gy;
      const sc = s.scroll || 0;
      const par = (q) => Math.round(-pad - s.mx * pad * q);

      ctx.drawImage(st.sky, par(0.05), 0);
      ctx.globalAlpha = 0.07 + Math.sin(t * 0.4) * 0.025;
      ctx.drawImage(st.rays, par(0.05), 0);
      ctx.globalAlpha = 1;
      for (const c of st.clouds) {
        const span = w + pad * 2 + c.cv.width + 80;
        const x = ((c.x + t * c.v) % span + span) % span - c.cv.width - 40;
        ctx.drawImage(c.cv, Math.round(x + par(0.1) + pad), c.y);
      }
      ctx.drawImage(st.far, par(0.2), Math.round(sc * 6));
      const mo = par(0.45), my = Math.round(sc * 3);
      ctx.drawImage(st.mid, mo, my);
      // glints in the tower windows
      ctx.fillStyle = '#ffe0a0';
      for (let i = 0; i < st.windows.length; i++) {
        const wd = st.windows[i];
        if (Math.sin(t * 1.3 + i * 2.7) < 0.6) continue;
        ctx.fillRect(wd.x + mo, wd.y + my, 1, 1);
      }
      // hanging banners on the wall face: long cloth swaying
      for (const b of st.hang) {
        ctx.fillStyle = '#3a2026'; ctx.fillRect(b.x - 1 + mo, b.y + my, 5, 1);
        for (let j = 0; j < 11; j++) {
          const off = Math.round(Math.sin(t * 2.2 - j * 0.45 + b.x) * Math.min(1, j * 0.12));
          ctx.fillStyle = j === 10 ? C.flagGold : b.c;
          ctx.fillRect(b.x + off + mo, b.y + 1 + j + my, 3, 1);
          ctx.fillStyle = '#8a2420';
          ctx.fillRect(b.x + off + 2 + mo, b.y + 1 + j + my, 1, 1);
        }
        ctx.fillStyle = C.flagGold; ctx.fillRect(b.x + 1 + mo + Math.round(Math.sin(t * 2.2 - 2 + b.x) * 0.3), b.y + 3 + my, 1, 5);
      }
      for (const b of st.banners) {
        const big = b.big, sm = b.small;
        PX.flag(ctx, b.x + mo, b.y + my, big ? 8 : sm ? 4 : 5, big ? 5 : sm ? 3 : 3, t + b.x * 0.13, b.c, { pole: '#2a1c24', poleH: big ? 13 : sm ? 9 : 10, dir: 1, speed: 6, edge: b.c === C.flagK ? '#c23a2c' : C.flagGold, tail: !!big });
      }
      // hawk circling over the pass
      const hk = st.hawk, ang = t * 0.32;
      const hx = hk.cx + Math.cos(ang) * hk.rx + mo, hy = hk.cy + Math.sin(ang) * hk.ry + my;
      const fr = (t % 6) < 1.1 ? 1 + (Math.floor(t * 7) & 1) : 0;
      const face = -Math.sin(ang) > 0 ? 1 : -1;
      ctx.fillStyle = C.hawk;
      HAWK[fr].forEach((row, y) => { for (let x = 0; x < 9; x++) if (row[face > 0 ? x : 8 - x] === 'x') ctx.fillRect(Math.round(hx) - 4 + x, Math.round(hy) - 2 + y, 1, 1); });

      // the plain, road and camp
      ctx.drawImage(st.plain, mo, my);
      // the marching column, two abreast, banners every few ranks
      const R = st.road, speed = 3.2, gap = 4.2;
      const nRanks = Math.floor(R.len / gap);
      let seg = 0;
      for (let i = 0; i < nRanks; i++) {
        const d = (i * gap + t * speed) % R.len;
        while (seg > 0 && R.cum[seg] > d) seg--;
        while (seg < R.cum.length - 2 && R.cum[seg + 1] < d) seg++;
        const a = R.pts[seg], b = R.pts[seg + 1];
        const f = (d - R.cum[seg]) / Math.max(0.001, R.cum[seg + 1] - R.cum[seg]);
        const x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f;
        if (y < gy + 1) continue;
        const near = y > gy + 34;
        const bh = near ? 4 : 3;
        const step = Math.floor(t * 5 + i) & 1;
        const fade = d > R.len - 10;
        for (const side of [-1, 1]) {
          const sx = Math.round(x + side * (near ? 1.6 : 1.1)) + mo, sy = Math.round(y) + my + (step && side > 0 ? -1 : 0) * 0;
          if (fade && side > 0) continue;
          ctx.fillStyle = C.soldier;
          ctx.fillRect(sx, sy - bh, 1, bh);
          ctx.fillRect(sx + (step ? -1 : 1) * (side > 0 ? 1 : -1) * 0, sy - 1, 1, 1);
          if (step) ctx.fillRect(sx + side, sy - 1, 1, 1);
          ctx.fillStyle = C.tunic; ctx.fillRect(sx, sy - bh + 1, 1, 1);
          ctx.fillStyle = C.spear; ctx.fillRect(sx + 1, sy - bh - 2, 1, bh + 1);
          ctx.fillStyle = C.tip; ctx.fillRect(sx + 1, sy - bh - 3, 1, 1);
        }
        if (i % 7 === 3) PX.flag(ctx, Math.round(x) + mo, Math.round(y) - bh - 6 + my, 3, 2, t + i, i % 14 === 3 ? C.flagR : C.flagK, { pole: '#2a1c24', poleH: 6, dir: 1, speed: 7 });
      }
      for (const b of st.campFlags) PX.flag(ctx, b.x + mo, b.y + my, b.small ? 4 : 5, 3, t + b.x * 0.2, b.c, { pole: '#2a1c24', poleH: 10, dir: 1, speed: 6, edge: b.c === C.flagK ? '#c23a2c' : C.flagGold });
      // campfires and smoke
      for (let i = 0; i < st.fires.length; i++) {
        const f = st.fires[i];
        const fx = f.x + mo, fyv = f.y + my;
        const fl = Math.sin(t * 9 + i * 2) + Math.sin(t * 13.7 + i);
        PX.glow(ctx, fx, fyv - 1, 5 + (fl > 0.8 ? 1 : 0), '#ffb060', 0.5);
        ctx.fillStyle = C.fire[2]; ctx.fillRect(fx - 1, fyv - 2, 3, 2);
        ctx.fillStyle = C.fire[1]; ctx.fillRect(fx, fyv - 3 - (fl > 0 ? 1 : 0), 1, 2 + (fl > 0 ? 1 : 0));
        ctx.fillStyle = C.fire[0]; ctx.fillRect(fx, fyv - 2, 1, 1);
        if (Math.random() < dt * 2.2) st.smoke.add({ x: f.x, y: f.y - 4, vx: 1.5 + Math.random(), vy: -4.5 - Math.random() * 1.5, life: 7, max: 7 });
      }
      st.smoke.step(dt, (q, d) => { q.vx += d * 0.9; q.vy *= 1 - d * 0.08; });
      for (const q of st.smoke.p) {
        const age = 1 - q.life / q.max;
        const r = 1 + age * 3.2;
        const a = Math.min(1, (1 - age) * 1.4) * 0.75;
        const x = q.x + mo, y = q.y + my;
        ctx.fillStyle = `rgba(178,144,152,${(a * 0.8).toFixed(3)})`;
        PX.disc(ctx, x + 1, y + 1, r);
        ctx.fillStyle = `rgba(244,220,192,${a.toFixed(3)})`;
        PX.disc(ctx, x - 0.5, y - 0.5, Math.max(1, r - 1));
      }
      // veils of wind-blown dust low over the plain
      for (const v of st.veils) {
        const span = w + v.len * 2;
        const x = ((v.x + t * v.v) % span) - v.len;
        const y = v.y + my + Math.round(Math.sin(t * 0.3 + v.x) * 1);
        ctx.fillStyle = 'rgba(252,226,170,0.12)';
        ctx.fillRect(Math.round(x), y, v.len, 2);
        ctx.fillRect(Math.round(x + v.len * 0.15), y - 1, Math.round(v.len * 0.6), 1);
        ctx.fillRect(Math.round(x + v.len * 0.3), y - 2, Math.round(v.len * 0.25), 1);
      }
      // dust motes drifting through the low light
      if (Math.random() < dt * 6) st.dust.add({ x: -4 + Math.random() * w * 0.3, y: gy - 40 + Math.random() * (h - gy + 20), vx: 5 + Math.random() * 5, vy: -0.5 + Math.random(), life: 14, max: 14, p: Math.random() * 6 });
      st.dust.step(dt);
      for (const q of st.dust.p) {
        const a = Math.sin((1 - q.life / q.max) * Math.PI) * 0.75;
        ctx.fillStyle = `rgba(255,236,190,${a.toFixed(3)})`;
        ctx.fillRect(Math.round(q.x + Math.sin(t * 0.8 + q.p) * 3), Math.round(q.y + Math.sin(t * 1.3 + q.p) * 2), 1, 1);
      }

      // near framing, the big war banner, and the bottom edge
      const nx = Math.round(-8 - s.mx * 6), ny = Math.round(-sc * 8);
      ctx.drawImage(st.near, nx, ny);
      // a tall war banner (牙旗) on the near mound: crossbar, hanging cloth rippling in the wind
      const bf = st.bigFlag;
      const px0 = bf.x + nx + 8, py0 = bf.y + ny;
      ctx.fillStyle = '#1e1418'; ctx.fillRect(px0, py0 - 4, 1, bf.base - py0 + 4);
      ctx.fillStyle = '#f0c060'; ctx.fillRect(px0, py0 - 6, 1, 2);
      ctx.fillStyle = '#1e1418'; ctx.fillRect(px0, py0, 13, 1);
      const BL = 26, BW = 11;
      for (let j = 0; j < BL; j++) {
        const k = j / BL;
        const off = Math.round(Math.sin(t * 2.4 - j * 0.32) * 1.6 * k + k * k * 3);
        const x = px0 + 1 + off, y = py0 + 1 + j;
        const tail = j > BL - 5 ? (j - (BL - 5)) : 0; // swallow-tail cut
        ctx.fillStyle = C.flagR; ctx.fillRect(x, y, BW, 1);
        ctx.fillStyle = C.flagK; ctx.fillRect(x + 1, y, BW - 2, 1);
        if (tail) { ctx.fillStyle = 'rgba(0,0,0,0)'; ctx.clearRect(x + 4, y, 3 + tail, 1); ctx.fillStyle = C.flagR; ctx.fillRect(x + 3, y, 1, 1); ctx.fillRect(x + 7 + tail - 1, y, 1, 1); }
        const lit = Math.sin(t * 2.4 - j * 0.32 - 0.8) > 0.55;
        if (lit) { ctx.fillStyle = '#4a3440'; ctx.fillRect(x + 1, y, 3, 1); }
      }
      // emblem: a gold ring on the black field
      const eo = Math.round(Math.sin(t * 2.4 - 9 * 0.32) * 1.6 * (9 / BL) + (9 / BL) ** 2 * 3);
      ctx.fillStyle = '#f0c060';
      const ex = px0 + 1 + eo + 5, ey = py0 + 10;
      ctx.fillRect(ex - 1, ey - 2, 3, 1); ctx.fillRect(ex - 1, ey + 2, 3, 1); ctx.fillRect(ex - 2, ey - 1, 1, 3); ctx.fillRect(ex + 2, ey - 1, 1, 3);
      // streamers from the finial
      for (let j = 0; j < 7; j++) { ctx.fillStyle = j & 1 ? '#a82a24' : C.flagR; ctx.fillRect(px0 - 1 + Math.round(Math.sin(t * 3 - j * 0.6) * (j * 0.3)) + Math.round(j * 0.4), py0 - 3 + j, 1, 1); }
      const rf = st.rightFlag;
      ctx.fillStyle = '#1e1418'; ctx.fillRect(rf.x + nx + 8, rf.y + ny, 1, rf.base - rf.y);
      PX.flag(ctx, rf.x + nx + 8, rf.y + ny + 1, 9, 6, t * 1.1 + 2, C.flagR, { dir: 1, speed: 5, edge: C.flagGold, tail: true, trim: '#8a2420' });
      ctx.fillStyle = '#f0c060'; ctx.fillRect(rf.x + nx + 8, rf.y + ny - 2, 1, 2);
      ctx.drawImage(st.edge, 0, h - st.edge.height);
    },
  });
})();
