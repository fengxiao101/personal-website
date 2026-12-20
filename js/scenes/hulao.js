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

  /* =====================================================================
     三英戰呂布 — the three brothers fight Lü Bu before the pass.
     Everything below is keyed to the arrival clock (s.lt), on a loop of
     DUEL.P seconds:
       0.0  war drums boom on the wall (rings), defenders stand to
       0.1  Lü Bu (red Red Hare, pheasant plumes, halberd) bursts out of the gate,
            three Xiliang riders behind him
       0.25 Liu Bei · Guan Yu · Zhang Fei charge out of the coalition camp in dust
       1.5  they wheel round him: a clash every ~0.45 s (sparks, flashes, dust rings)
       3.5  CLIMAX: all three strike at once (big burst, shockwave, the plain shakes)
       4.4  Lü Bu breaks away back into the gate; archers on the wall loose a volley
       5.4  the brothers rein in short of the arrows and brandish their weapons
       6.6  they trot back to camp; dust settles
     ===================================================================== */
  const DUEL = {
    P: 11.5,
    clashes: [[1.75, 2], [2.2, 1], [2.65, 0], [3.05, 2]], // [time, brother]
    climax: 3.5,
    out: 4.4,
  };
  // horse: [body, sunlit back, legs, mane/tail]
  const HEROES = [
    // Liu Bei: imperial-yellow robe, scholar's cap, twin swords, pale horse
    { horse: ['#efe4d0', '#fffaf0', '#b4a094', '#6a5a5a'], robe: '#ecbc34', robeD: '#a8741c', skin: '#f2caa0', hat: '#2a1e26', topknot: 1, saddle: '#3a6aa0', saddleD: '#24466a', wpn: 'swords' },
    // Guan Yu: green robe and cap, red face, long black beard, Green Dragon glaive, chestnut horse
    { horse: ['#a4542e', '#d0844c', '#6a3424', '#2a1418'], robe: '#3ea452', robeD: '#22683a', skin: '#d8402a', hat: '#2a7a42', beard: 'long', beardC: '#1a1218', saddle: '#2a7a42', saddleD: '#1a4a2a', wpn: 'glaive' },
    // Zhang Fei: black armour, bristling beard, serpent spear, black horse
    { horse: ['#3e3442', '#7e6e7a', '#241c28', '#140e14'], robe: '#3a3440', robeD: '#1e1a24', skin: '#c8885e', hat: '#1e1a24', beard: 'bristle', beardC: '#140e14', saddle: '#7a2a24', saddleD: '#4a1a1a', wpn: 'serpent' },
  ];
  // Lü Bu: Red Hare, gold helm with pheasant plumes, dark lacquered armour, red cape, halberd
  const LUBU = { horse: ['#e0442a', '#ff8a52', '#8a2420', '#4a1014'], robe: '#4a3040', robeD: '#2a1a24', belt: '#f0c060', skin: '#f2caa0', hat: '#f0c060', wpn: 'halberd', cape: '#c42a24', plumes: 1, saddle: '#f0c060', saddleD: '#a87830' };
  const XILIANG = { horse: ['#5a3a34', '#8a5e4a', '#2e1c1e', '#1e1216'], robe: '#3a2a34', robeD: '#1e161c', skin: '#d8a882', hat: '#5a2a2a', wpn: 'spear', pennon: 1, saddle: '#2a1e26', saddleD: '#1a1218' };
  const RAISED = -1.2, FORWARD = 0.08;

  const ease = (u) => 1 - Math.pow(1 - PX.clamp(u, 0, 1), 1.7);
  const lerp2 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  /** piecewise-linear path through [time, x, y] keys */
  const path = (keys, c) => {
    if (c <= keys[0][0]) return [keys[0][1], keys[0][2]];
    for (let i = 1; i < keys.length; i++) {
      if (c <= keys[i][0]) { const a = keys[i - 1], b = keys[i], u = (c - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }
    }
    const l = keys[keys.length - 1]; return [l[1], l[2]];
  };
  const bump = (c, T, wd) => Math.exp(-(((c - T) / wd) ** 2));

  /** Lü Bu's position at loop time c (plain coords), or null when inside the pass */
  function luPos(c, D) {
    const G = D.gate;
    if (c < 0.08 || c > 5.95) return null;
    const duel = (cc) => [D.x - 4 + Math.sin(cc * 2.6) * 4, D.y + Math.sin(cc * 1.9) * 1.5];
    const mid1 = [G[0] - 2, G[1] + (D.y - G[1]) * 0.3], mid2 = [G[0] + (D.x - G[0]) * 0.55, G[1] + (D.y - G[1]) * 0.68];
    if (c < 1.3) return path([[0.08, G[0], G[1]], [0.45, ...mid1], [0.85, ...mid2], [1.3, ...duel(1.3)]], c);
    if (c < DUEL.out) return duel(c);
    return path([[DUEL.out, ...duel(DUEL.out)], [5.0, ...mid2], [5.5, ...mid1], [5.95, G[0], G[1]]], c);
  }
  /** radius of a brother's orbit round Lü Bu: they wheel in on their clash beats */
  function orbitR(i, c, R) {
    let k = 0;
    for (const [T, b] of DUEL.clashes) if (b === i) k = Math.max(k, bump(c, T, 0.16));
    k = Math.max(k, bump(c, DUEL.climax, 0.2));
    return R - (R - 11) * k;
  }
  const PHI = [0.4, 2.5, 4.6];
  function broPos(i, c, D) {
    const t0 = 0.15 + i * 0.08;
    if (c < t0 || c > 9.8) return null;
    const orbit = (cc) => {
      const L = luPos(cc, D), th = PHI[i] + 2.1 * (cc - 1.5), r = orbitR(i, cc, D.R);
      return [L[0] + Math.cos(th) * r, L[1] + Math.sin(th) * r * 0.28];
    };
    const S = D.start[i], H = D.halt[i];
    if (c < 1.5) return lerp2(S, orbit(1.5), ease((c - t0) / (1.5 - t0)));
    if (c < DUEL.out) return orbit(c);
    if (c < 5.4) return lerp2(orbit(DUEL.out), H, ease((c - DUEL.out) / 1.0));
    if (c < 6.6) return H;
    return lerp2(H, S, (c - 6.6) / 3.2);
  }
  /** Lü Bu's three outriders: out behind him, hold the gate's foot, back in with him */
  function guardPos(j, c, D) {
    const G = D.gate, hold = [G[0] - 26 + j * 12, G[1] + 5 + (j === 1 ? 2 : 0)];
    const a = 0.3 + j * 0.12;
    if (c < a || c > 6.1 - j * 0.05) return null;
    if (c < a + 0.6) return lerp2(G, hold, ease((c - a) / 0.6));
    if (c < 5.35) return hold;
    return lerp2(hold, G, PX.clamp((c - 5.35) / (0.7 - j * 0.05), 0, 1));
  }

  /**
   * A mounted figure drawn as flat pixel spans, hooves on (x, y), facing f (±1).
   * At z = 1 it is ~26 px wide and ~26 px tall (Lü Bu's plumes reach ~33); z < 1
   * shrinks it with distance (riders near the gate). Body and horse get a dark
   * 1 px outline so they read against the busy plain; weapons stay thin.
   */
  const OUT = '#2a1620';
  function cavalier(ctx, x, y, f, ph, run, R, strike, t, alpha, z) {
    if (alpha <= 0) return;
    const H = R.horse, Q = [];
    const gal = run > 0.5;
    const bob = gal && Math.sin(ph * 2) > 0.2 ? -1 : 0;
    const r = (dx, dy, w, hh, c, o) => Q.push([dx, dy + bob, w, hh, c, o]);
    const sp = (dy, a, b, c) => r(a, dy, b - a + 1, 1, c, 1);
    // tail
    if (gal) { const w = Math.sin(t * 13 + ph) > 0 ? 0 : 1; r(-9, -13, 2, 2, H[3], 1); r(-11, -13 + w, 2, 2, H[3], 1); r(-13, -12 + w, 2, 2, H[3], 1); r(-14, -11 + w * 2, 1, 2, H[3], 1); }
    else { r(-9, -13, 2, 2, H[3], 1); r(-10, -11, 2, 3, H[3], 1); r(-10, -8, 1, 2, H[3], 1); }
    // legs: far pair darker; thigh 2 px, cannon 1 px, a dark hoof
    const legs = [[-7, 0.0, 0, 1], [3, 2.9, 1, 1], [-5, 1.1, 0, 0], [5, 4.0, 1, 0]];
    for (const [hip, o, fore, far] of legs) {
      const a = ph + o;
      const s = gal ? Math.sin(a) : run > 0.05 ? Math.sin(a) * 0.5 : 0;
      const lift = gal ? Math.max(0, Math.cos(a)) * 2 : 0;
      const kx = hip + s * 2.2, hx = hip + s * 4 + (fore ? -1 : 1) * lift;
      const col = far ? H[2] : H[0];
      for (let k = 0; k < 4; k++) r(Math.round(hip + (kx - hip) * k / 3), -9 + k, 2, 1, col, 1);
      const hy = -1 - Math.round(lift);
      const n = hy - -5;
      for (let k = 0; k < n; k++) r(Math.round(kx + (hx - kx) * k / Math.max(1, n)), -5 + k, 1, 1, col, 1);
      r(Math.round(hx), hy, 2, 1, H[3], 1);
    }
    // barrel and chest
    sp(-15, -6, 2, H[1]); sp(-14, -8, 5, H[1]);
    sp(-13, -8, 6, H[0]); sp(-12, -9, 6, H[0]); sp(-11, -9, 6, H[0]); sp(-10, -8, 5, H[0]);
    sp(-9, -6, 3, H[2]);
    // neck, head, muzzle
    sp(-16, 3, 6, H[0]); sp(-17, 4, 7, H[0]); sp(-18, 5, 8, H[0]); sp(-19, 6, 9, H[1]);
    sp(-18, 8, 10, H[0]); sp(-17, 8, 11, H[0]); sp(-16, 9, 11, H[0]);
    r(7, -20, 1, 1, H[3], 1); r(8, -18, 1, 1, OUT, 0); r(11, -16, 1, 1, H[3], 0);
    // mane along the crest, flying at a gallop
    r(3, -16, 1, 1, H[3], 0); r(4, -17, 1, 1, H[3], 0); r(5, -18, 1, 1, H[3], 0); r(6, -19, 1, 1, H[3], 0);
    if (gal) { const w = Math.sin(t * 15 + ph) > 0 ? 0 : 1; r(2, -17 + w, 2, 1, H[3], 1); r(3, -19 + w, 2, 1, H[3], 1); }
    // tack: a red saddle cloth
    r(-4, -14, 5, 3, R.saddle || '#a8302a', 0); r(-4, -12, 5, 1, R.saddleD || '#6a1c1e', 0);
    // the rider: cape, leg, torso, arm, head
    if (R.cape) { const w = gal ? Math.round(Math.sin(t * 12)) : 0; r(-4, -21, 2, 6, R.cape, 1); r(-6, -19 + w, 2, 5, R.cape, 1); if (gal) r(-8, -18 + w, 2, 3, R.cape, 1); }
    r(-1, -15, 2, 4, R.robeD, 1); r(0, -11, 2, 1, OUT, 0);
    r(-2, -22, 4, 8, R.robe, 1); r(1, -22, 1, 8, R.robeD, 0);
    if (R.belt) r(-2, -17, 4, 1, R.belt, 0);
    r(2, -20, 2, 2, R.robe, 1); r(3, -18, 2, 1, R.skin, 0);
    r(-1, -26, 3, 3, R.skin, 1); r(1, -25, 1, 1, OUT, 0);
    r(-1, -27, 3, 2, R.hat, 1);
    if (R.topknot) r(0, -29, 1, 2, R.hat, 1);
    if (R.beard === 'long') { r(0, -24, 3, 1, R.beardC, 0); r(0, -23, 2, 3, R.beardC, 0); r(1, -20, 1, 2, R.beardC, 0); }
    if (R.beard === 'bristle') { r(0, -24, 3, 2, R.beardC, 0); r(2, -22, 1, 1, R.beardC, 0); r(-1, -24, 1, 1, R.beardC, 0); }
    if (R.plumes) r(-1, -28, 3, 1, '#ffe08a', 1);

    // draw: outline, then fills, then the thin bits (plumes, weapons)
    const Z = (v) => Math.round(v * z);
    const box = (dx, dy, w, hh) => {
      const x0 = Z(dx), x1 = Math.max(x0 + 1, Z(dx + w)), y0 = Z(dy), y1 = Math.max(y0 + 1, Z(dy + hh));
      return [f > 0 ? x + x0 : x - x1 + 1, y + y0, x1 - x0, y1 - y0];
    };
    ctx.globalAlpha = alpha * 0.4; ctx.fillStyle = '#3a1c34';
    ctx.fillRect(x - Z(10), y, Z(20) + 1, 1); ctx.fillRect(x - Z(7), y + 1, Z(14) + 1, 1);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = OUT;
    for (const q of Q) if (q[5]) { const b = box(q[0], q[1], q[2], q[3]); ctx.fillRect(b[0] - 1, b[1] - 1, b[2] + 2, b[3] + 2); }
    for (const q of Q) { const b = box(q[0], q[1], q[2], q[3]); ctx.fillStyle = q[4]; ctx.fillRect(b[0], b[1], b[2], b[3]); }
    const dot = (dx, dy, c) => { ctx.fillStyle = c; ctx.fillRect(f > 0 ? x + Z(dx) : x - Z(dx), y + Z(dy + bob), 1, 1); };
    if (R.plumes) {
      // twin pheasant-tail plumes (雉翎), barred cream and rust, arcing back over the shoulders
      const sw = Math.sin(t * 5) * 0.8 + (gal ? 1.5 : 0);
      for (const [x0, len, curl] of [[0, 13, 0.11], [1, 15, 0.09]]) {
        let px = x0, py = -28;
        for (let k = 0; k < len; k += 0.5) {
          const a = -1.7 - k * curl - sw * 0.02 * k;
          px += Math.cos(a) * 0.5 - 0.06 * sw; py += Math.sin(a) * 0.5 * (1 - k * 0.03);
          dot(px, py, (k >> 1) % 2 ? '#b8683a' : '#fff4d8');
        }
      }
    }
    // weapon: raised and swaying, or swung forward on a strike
    const ang = RAISED + (FORWARD - RAISED) * strike + Math.sin(t * 5 + ph) * 0.12 * (1 - strike);
    const ux = Math.cos(ang), uy = Math.sin(ang), hot = strike > 0.55;
    const hx = 4, hy = -18;
    const at = (k, side = 0) => [hx + ux * k - uy * side, hy + uy * k + ux * side];
    const shaft = (len, c) => { for (let k = -3; k <= len; k++) { const p = at(k); dot(p[0], p[1], c); } };
    const blade = (k0, k1, side, c) => {
      for (let k = k0; k <= k1; k++) { const p = at(k, side); dot(p[0], p[1] + 1 / z, OUT); }
      for (let k = k0; k <= k1; k++) { const p = at(k, side); dot(p[0], p[1], hot ? '#ffffff' : c); }
    };
    if (R.wpn === 'swords') {
      blade(0, 1, 0, '#e0a040'); blade(2, 9, 0, '#f4f8ff');
      const a2 = ang - 0.8, vx = Math.cos(a2), vy = Math.sin(a2);
      for (let k = 0; k <= 8; k++) dot(-2 + vx * k * 0.7, -18 + vy * k, k < 2 ? '#e0a040' : hot ? '#ffffff' : '#f4f8ff');
    } else if (R.wpn === 'glaive') {
      // Green Dragon Crescent Blade: a long shaft ending in a broad curved blade
      shaft(16, '#3a2a1e'); blade(15, 22, 0, '#e4f2ec'); blade(15, 21, -1, '#c8e4dc'); blade(17, 20, -2, '#c8e4dc');
      blade(14, 14, 1, '#3e9e52'); blade(13, 13, 1, '#d23a2a'); blade(13, 13, 2, '#d23a2a');
    } else if (R.wpn === 'serpent') {
      // serpent spear: a wavy blade
      shaft(16, '#2a1a1e');
      for (let k = 17; k <= 23; k++) blade(k, k, k % 3 === 0 ? 1 : k % 3 === 1 ? 0 : -1, '#dce8f2');
      blade(15, 15, 1, '#d23a2a'); blade(15, 15, -1, '#d23a2a');
    } else if (R.wpn === 'halberd') {
      // sky-piercer halberd: spear point plus a crescent side blade
      shaft(18, '#2a1a1e'); blade(19, 23, 0, '#fffbe8');
      blade(17, 19, 1, '#fff0c8'); blade(16, 20, 2, '#fff0c8'); blade(17, 19, 3, '#f0d8a0');
      blade(14, 14, -1, '#d23a2a'); blade(13, 13, -1, '#d23a2a');
    } else {
      shaft(15, '#2a1a1e'); blade(16, 18, 0, '#fff0c8');
      if (R.pennon) { blade(13, 15, -1, '#d23a2a'); blade(13, 14, -2, '#d23a2a'); }
    }
    ctx.globalAlpha = 1;
  }

  /** a 1px dotted ellipse outline (drum booms, dust shockwaves) */
  function ring(ctx, x, y, rx, ry, col) {
    ctx.fillStyle = col;
    const n = Math.round(rx * 4) + 10;
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2; ctx.fillRect(Math.round(x + Math.cos(a) * rx), Math.round(y + Math.sin(a) * ry), 1, 1); }
  }
  /** a crisp four-point flash */
  function star(ctx, x, y, L) {
    x = Math.round(x); y = Math.round(y);
    ctx.fillStyle = '#ffc850';
    ctx.fillRect(x - L, y, L * 2 + 1, 1); ctx.fillRect(x, y - L, 1, L * 2 + 1);
    const d = Math.round(L * 0.55);
    for (let k = 1; k <= d; k++) { ctx.fillRect(x - k, y - k, 1, 1); ctx.fillRect(x + k, y - k, 1, 1); ctx.fillRect(x - k, y + k, 1, 1); ctx.fillRect(x + k, y + k, 1, 1); }
    ctx.fillStyle = '#ffffff';
    const l2 = Math.max(1, Math.round(L * 0.6));
    ctx.fillRect(x - l2, y, l2 * 2 + 1, 1); ctx.fillRect(x, y - l2, 1, l2 * 2 + 1);
    ctx.fillRect(x - 1, y - 1, 3, 3);
  }
  /** two weapons crossing: a bright X with gold tips */
  function cross(ctx, x, y, L) {
    x = Math.round(x); y = Math.round(y);
    for (let k = -L; k <= L; k++) {
      ctx.fillStyle = Math.abs(k) > L - 2 ? '#ffc850' : '#ffffff';
      ctx.fillRect(x + k, y + k, 1, 1); ctx.fillRect(x + k, y - k, 1, 1);
    }
  }
  /** a tiny standing soldier (3 px wide, 5 tall) with a spear; `up` lifts it in a cheer */
  function footman(ctx, x, y, up, body, tunic) {
    ctx.fillStyle = body; ctx.fillRect(x, y - 4, 1, 4); ctx.fillRect(x - 1, y - 3, 1, 1);
    ctx.fillStyle = tunic; ctx.fillRect(x, y - 3, 1, 1);
    ctx.fillStyle = '#5a4038'; ctx.fillRect(x + 1, y - 6 - up, 1, 6);
    ctx.fillStyle = '#fff0c8'; ctx.fillRect(x + 1, y - 7 - up, 1, 1);
  }

  PX.define('hulao', {
    prewarm: 3.68,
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

      /* ---------- 三英戰呂布: the cast ---------- */
      // the duel is staged low on the plain, near the viewer, so the riders can be drawn large
      const narrow = w < 300;
      const dX = pad + Math.round(w / 2) + (narrow ? 12 : -6), dY = gy + Math.round((h - gy) * (narrow ? 0.55 : 0.68));
      const dep = (k) => Math.round(gy + (dY - gy) * k);
      st.duel = {
        x: dX, y: dY, R: narrow ? 20 : 30,
        gate: [X(0), gy],
        drum: [X(0), h2.top + 2],
        start: [[dX + (narrow ? 62 : 118), dY + 3], [dX + (narrow ? 76 : 136), dY - 6], [dX + (narrow ? 90 : 154), dY + 7]],
        halt: [[dX - 4, dep(0.74)], [dX + 22, dep(0.84)], [dX + 44, dep(0.7)]],
      };
      st.wTop = wTop;
      // Dong Zhuo's men on the parapet (archers when Lü Bu falls back), and two war drums
      st.guards = [-64, -40, -34, 33, 39, 63].map((d) => X(d));
      st.drums = [X(-27), X(27)];
      st.arrows = [];
      st.guards.forEach((ax, k) => st.arrows.push({ ax, ay: wTop - 5, T: 4.72 + k * 0.07, to: [dX - 10 + ((k * 11) % 56), dep(0.5 + ((k * 3) % 5) * 0.03)] }));
      st.arrows.push({ ax: X(-52), ay: wTop - 16, T: 4.8, to: [dX + 8, dep(0.56)] }, { ax: X(52), ay: wTop - 16, T: 4.86, to: [dX + 30, dep(0.52)] });
      // the coalition line drawn up before its camp to watch
      st.line = [];
      for (let r = 0; r < 2; r++) for (let d = -104 + r * 3, k = 0; d <= -40; d += 7, k++) st.line.push({ x: X(d), y: Math.round(fyy(13 + r * 4)), k: k + r * 5, flag: r === 0 && k % 4 === 1 });
      st.fx = new PX.Particles(110);
      st.sparks = new PX.Particles(260);
      st.pc = -1;
    },

    frame(s, t, dt) {
      const { ctx, w, h, st } = s;
      const pad = st.pad, gy = st.gy;
      const sc = s.scroll || 0;
      const par = () => -pad;

      // the duel's clock (loop time since arrival, -1 while waiting) and the climax shake
      const D = st.duel;
      const c = s.lt < 0 ? -1 : s.lt % DUEL.P;
      let pc = st.pc; if (c < pc) pc = -1; st.pc = c;
      const hit = (T) => c >= 0 && pc < T && c >= T;
      const sk = c - DUEL.climax, shake = sk >= 0 && sk < 0.3 ? (Math.floor(sk * 36) % 2 ? 1 : -1) * (sk < 0.14 ? 2 : 1) : 0;
      if (shake) ctx.setTransform(1, 0, 0, 1, shake, 0);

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

      // war drums on the wall: the boom that opens the fight, then a steady beat while it lasts
      const wT = st.wTop + my;
      const beat = c < 0 ? -1 : c < 0.9 ? c % 0.3 : c < DUEL.out ? (c - 0.9) % 0.45 : -1;
      const down = beat >= 0 && beat < 0.09;
      for (let k = 0; k < st.drums.length; k++) {
        const x = st.drums[k] + mo, y = wT - 1, sd = k ? 1 : -1;
        // a red barrel drum on its stand, seen from the side; its head faces the drummer
        ctx.fillStyle = '#2a1820'; ctx.fillRect(x - 2, y - 1, 1, 1); ctx.fillRect(x + 2, y - 1, 1, 1);
        ctx.fillStyle = '#a8302a'; ctx.fillRect(x - 2, y - 5, 5, 4);
        ctx.fillStyle = '#6a1c1e'; ctx.fillRect(x - 2, y - 2, 5, 1);
        ctx.fillStyle = '#d8503a'; ctx.fillRect(x - 1, y - 5, 3, 1);
        ctx.fillStyle = '#f0c060'; ctx.fillRect(x - 1, y - 4, 1, 1); ctx.fillRect(x + 1, y - 4, 1, 1);
        ctx.fillStyle = down ? '#ffffff' : '#f2dcb0'; ctx.fillRect(x + sd * 2, y - 5, 1, 3);
        // the drummer, stick high, then down on the beat
        const dx = x + sd * 4;
        ctx.fillStyle = '#2e1e26'; ctx.fillRect(dx, y - 5, 1, 4);
        ctx.fillStyle = '#c23a2c'; ctx.fillRect(dx, y - 4, 1, 1);
        ctx.fillStyle = '#e0b088'; ctx.fillRect(dx, y - 6, 1, 1);
        ctx.fillStyle = '#5a3a2a';
        if (down) { ctx.fillRect(dx - sd, y - 4, 1, 1); ctx.fillRect(dx - sd * 2, y - 4, 1, 1); }
        else { const hi = beat >= 0 ? 1 : 0; ctx.fillRect(dx - sd, y - 6 - hi, 1, 1); ctx.fillRect(dx - sd, y - 7 - hi, 1, 1); }
        if (beat >= 0 && beat < 0.3) {
          const u = beat / 0.3;
          ring(ctx, x, y - 4, 4 + u * 9, (4 + u * 9) * 0.55, `rgba(255,236,190,${((1 - u) * 0.7).toFixed(3)})`);
        }
      }
      // the opening boom: three great rings rolling out from the gate tower
      for (let k = 0; k < 3; k++) {
        const age = c - k * 0.3;
        if (age < 0 || age >= 0.7) continue;
        const u = age / 0.7, r = 6 + u * 34;
        ring(ctx, D.drum[0] + mo, D.drum[1] + my, r, r * 0.42, `rgba(255,240,200,${((1 - u) * 0.85).toFixed(3)})`);
      }
      // Dong Zhuo's men on the parapet: spears at rest, bows drawn when Lü Bu falls back
      const archers = c >= 4.5 && c < 5.35;
      for (let k = 0; k < st.guards.length; k++) {
        const x = st.guards[k] + mo, y = wT - 2;
        ctx.fillStyle = '#2a1e26'; ctx.fillRect(x, y - 4, 1, 4);
        ctx.fillStyle = '#e0b088'; ctx.fillRect(x, y - 4, 1, 1);
        if (archers) {
          const f = st.guards[k] < D.gate[0] ? 1 : -1;
          ctx.fillStyle = '#8a5a3a';
          ctx.fillRect(x + f, y - 6, 1, 1); ctx.fillRect(x + f * 2, y - 5, 1, 2); ctx.fillRect(x + f, y - 3, 1, 1);
        } else {
          ctx.fillStyle = '#5a4038'; ctx.fillRect(x + 1, y - 8, 1, 6);
          ctx.fillStyle = '#fff0c8'; ctx.fillRect(x + 1, y - 9, 1, 1);
        }
      }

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
        // the column gives the duel a wide berth while it is fought
        if (c > 0.9 && c < 6.4 && Math.abs(x - D.x) < D.R + 18 && Math.abs(y - D.y) < 16) continue;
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

      /* ---- 三英戰呂布 ---- */
      const fx = st.fx, sparks = st.sparks;
      // riders shrink toward the gate: full size on the near plain, about half at the pass
      const zAt = (y) => PX.clamp(0.5 + 0.5 * (y - gy) / Math.max(1, D.y - 8 - gy), 0.5, 1);
      const puff = (x, y, n, sp, up) => {
        for (let k = 0; k < n; k++) {
          const a = Math.random() * Math.PI * 2, v = sp * (0.4 + Math.random() * 0.6);
          fx.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.3 - up * Math.random(), life: 1 + Math.random() * 0.9, max: 1.9, g: 4 + Math.random() * 3 });
        }
      };
      const burst = (x, y, n, sp) => {
        for (let k = 0; k < n; k++) {
          const a = Math.random() * Math.PI * 2, v = sp * (0.35 + Math.random() * 0.65);
          sparks.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * 0.4, life: 0.3 + Math.random() * 0.4, max: 0.7, c: (Math.random() * 4) | 0 });
        }
      };
      const clashAt = (T, b) => {
        const Lp = luPos(T, D), Bp = broPos(b, T, D);
        return [(Lp[0] + Bp[0]) / 2, Math.min(Lp[1], Bp[1]) - 21];
      };
      if (c >= 0) {
        for (const [T, b] of DUEL.clashes) if (hit(T)) { const p = clashAt(T, b); burst(p[0], p[1], 28, 80); puff(p[0], p[1] + 21, 5, 22, 3); }
        if (hit(DUEL.climax)) {
          const Lp = luPos(DUEL.climax, D);
          for (let b = 0; b < 3; b++) { const p = clashAt(DUEL.climax, b); burst(p[0], p[1], 18, 90); }
          burst(Lp[0], Lp[1] - 22, 44, 120);
          puff(Lp[0], Lp[1], 16, 60, 4);
        }
        for (let i = 0; i < 3; i++) if (hit(0.15 + i * 0.08)) puff(D.start[i][0], D.start[i][1], 7, 18, 4);
        for (const a of st.arrows) if (hit(a.T + 0.6)) puff(a.to[0], a.to[1], 3, 8, 3);
      }
      // ground shockwaves under each clash; a double ring at the climax
      if (c >= 0) {
        for (const [T] of DUEL.clashes) {
          const age = c - T;
          if (age < 0 || age > 0.5) continue;
          const Lp = luPos(T, D), u = age / 0.5, r = 8 + u * 22;
          ring(ctx, Lp[0] + mo, Lp[1] + my, r, r * 0.26, `rgba(255,236,190,${((1 - u) * 0.85).toFixed(3)})`);
        }
        const Lp = luPos(DUEL.climax, D);
        for (const [d0, dur, R0] of [[0, 0.75, 80], [0.14, 0.85, 52]]) {
          const age = c - DUEL.climax - d0;
          if (age < 0 || age > dur) continue;
          const u = age / dur, r = 10 + u * R0;
          ring(ctx, Lp[0] + mo, Lp[1] + my, r, r * 0.26, `rgba(255,240,200,${((1 - u) * 0.95).toFixed(3)})`);
        }
      }
      // dust thrown up by the horses
      fx.step(dt, (q, d) => { q.vx *= 1 - d * 1.8; q.vy *= 1 - d * 1.5; q.vy -= d * 1.5; });
      // two passes with a shared colour each (no per-particle style strings)
      ctx.fillStyle = '#b88470';
      for (const q of fx.p) { ctx.globalAlpha = Math.min(1, q.life * 1.6) * 0.45; PX.disc(ctx, q.x + mo + 1, q.y + my + 1, 1 + (1 - q.life / q.max) * q.g); }
      ctx.fillStyle = '#fae4b8';
      for (const q of fx.p) { ctx.globalAlpha = Math.min(1, q.life * 1.6) * 0.6; PX.disc(ctx, q.x + mo - 0.5, q.y + my - 0.5, Math.max(1, (1 - q.life / q.max) * q.g)); }
      ctx.globalAlpha = 1;
      // the cast, drawn back to front
      const ents = [];
      const faces = st.face || (st.face = {});
      const add = (id, fn, R, opts) => {
        const p = c >= 0 ? fn(c) : null;
        if (!p) return;
        const q = fn(c - 0.05) || p;
        const vx = (p[0] - q[0]) / 0.05, z = zAt(p[1]);
        const run = Math.min(opts.maxRun || 1, PX.clamp(Math.hypot(p[0] - q[0], p[1] - q[1]) / 0.05 / (40 * z), 0, 1));
        let f = Math.abs(vx) > 3 ? Math.sign(vx) : faces[id] || -1;
        if (opts.faceTo != null) f = opts.faceTo;
        faces[id] = f;
        if (run > 0.35 && Math.random() < dt * run * 22 * z) fx.add({ x: p[0] - f * 8 * z + Math.random() * 4 - 2, y: p[1] - 1, vx: -f * (4 + Math.random() * 8) * run, vy: -1 - Math.random() * 4, life: 0.7 + Math.random() * 0.7, max: 1.4, g: (3.5 + Math.random() * 3) * z });
        ents.push({ y: p[1], draw: () => cavalier(ctx, Math.round(p[0] + mo), Math.round(p[1] + my), f, c * (run > 0.5 ? 15 : 8) + opts.ph, run, R, opts.strike || 0, t, opts.alpha == null ? 1 : opts.alpha, z) });
      };
      if (c >= 0) {
        const Lp = luPos(c, D);
        // Lü Bu wheels to meet whoever is closest
        let lf = null, ls = 0;
        if (Lp && c > 1.3 && c < DUEL.out) {
          let best = 1e9;
          for (let b = 0; b < 3; b++) { const p = broPos(b, c, D); if (p && Math.abs(p[0] - Lp[0]) > 1 && Math.hypot(p[0] - Lp[0], p[1] - Lp[1]) < best) { best = Math.hypot(p[0] - Lp[0], p[1] - Lp[1]); lf = Math.sign(p[0] - Lp[0]); } }
          for (const [T] of DUEL.clashes) ls = Math.max(ls, bump(c, T, 0.09));
          ls = Math.max(ls, bump(c, DUEL.climax, 0.11));
        }
        add('lu', (cc) => luPos(cc, D), LUBU, { ph: 0, faceTo: lf, strike: ls });
        for (let j = 0; j < 3; j++) add('g' + j, (cc) => guardPos(j, cc, D), XILIANG, { ph: 3 + j, faceTo: c > 0.9 + j * 0.12 && c < 5.35 ? 1 : null });
        for (let i = 0; i < 3; i++) {
          let stk = bump(c, DUEL.climax, 0.11), to = null;
          for (const [T, b] of DUEL.clashes) if (b === i) stk = Math.max(stk, bump(c, T, 0.09));
          if (Lp && c > 1.5 && c < DUEL.out && stk > 0.05) { const p = broPos(i, c, D); if (p) to = Math.sign(Lp[0] - p[0]) || 1; }
          if (c >= 5.2 && c < 6.6) { to = -1; stk = i === 2 ? Math.max(0, Math.sin(c * 9)) * 0.6 : 0; }
          const t0 = 0.15 + i * 0.08;
          const al = PX.clamp((c - t0) / 0.15, 0, 1) * PX.clamp((9.8 - c) / 0.3, 0, 1);
          add('b' + i, (cc) => broPos(i, cc, D), HEROES[i], { ph: 6 + i * 1.7, faceTo: to, strike: stk, alpha: al, maxRun: c > 6.6 ? 0.3 : 1 });
        }
      }
      // the coalition line: they cheer the climax and the rout back into the pass
      const cheer = c >= DUEL.climax && c < 4.1 || c >= 5.3 && c < 6.8;
      for (const m of st.line) {
        const up = cheer ? (Math.floor(c * 7 + m.k * 1.3) & 1) : 0;
        ents.push({ y: m.y, draw: () => {
          footman(ctx, m.x + mo, m.y + my, up, '#2e1e26', '#b8322a');
          if (m.flag) PX.flag(ctx, m.x + mo + 1, m.y + my - 12 - up, 4, 3, t + m.k, C.flagR, { pole: '#2a1c24', poleH: 6, dir: 1, speed: cheer ? 12 : 7, edge: C.flagGold });
        } });
      }
      ents.sort((a, b) => a.y - b.y);
      for (const e of ents) e.draw();
      // the volley from the wall, and arrows left standing in the ground
      if (c >= 0) for (const a of st.arrows) {
        const u = (c - a.T) / 0.6;
        if (u < 0 || c > 8.6) continue;
        if (u < 1) {
          const arc = (uu) => [a.ax + (a.to[0] - a.ax) * uu, a.ay + (a.to[1] - a.ay) * uu - 22 * 4 * uu * (1 - uu)];
          const p = arc(u), q = arc(Math.max(0, u - 0.06));
          const dx = p[0] - q[0], dy = p[1] - q[1], l = Math.hypot(dx, dy) || 1;
          const x = Math.round(p[0]) + mo, y = Math.round(p[1]) + my;
          ctx.fillStyle = '#2a1a1e';
          ctx.fillRect(Math.round(x - dx / l), Math.round(y - dy / l), 1, 1);
          ctx.fillRect(Math.round(x - 2 * dx / l), Math.round(y - 2 * dy / l), 1, 1);
          ctx.fillStyle = '#fff4d0'; ctx.fillRect(x, y, 1, 1);
          ctx.fillStyle = '#e8e0d0'; ctx.fillRect(Math.round(x - 3 * dx / l), Math.round(y - 3 * dy / l), 1, 1);
        } else {
          const x = a.to[0] + mo, y = a.to[1] + my;
          ctx.fillStyle = '#2a1a1e'; ctx.fillRect(x, y - 1, 1, 1); ctx.fillRect(x - 1, y - 2, 1, 1);
          ctx.fillStyle = '#e8e0d0'; ctx.fillRect(x - 2, y - 3, 1, 1);
        }
      }
      // sparks (2 px streaks) and weapon flashes
      sparks.step(dt, (q, d) => { q.vy += d * 170; q.vx *= 1 - d * 2; });
      const SC = ['#ffffff', '#fff2a0', '#ffc040', '#ff7a30'];
      for (const q of sparks.p) {
        const x = Math.round(q.x) + mo, y = Math.round(q.y) + my;
        ctx.fillStyle = '#ff8a30';
        ctx.fillRect(Math.round(q.x - q.vx * 0.025) + mo, Math.round(q.y - q.vy * 0.025) + my, 1, 1);
        ctx.fillStyle = SC[q.life < 0.12 ? 3 : q.c]; ctx.fillRect(x, y, 1, 1);
        if (q.life > 0.3) ctx.fillRect(Math.round(q.x - q.vx * 0.012) + mo, Math.round(q.y - q.vy * 0.012) + my, 1, 1);
      }
      if (c >= 0) {
        for (const [T, b] of DUEL.clashes) {
          const age = c - T;
          if (age < 0 || age > 0.16) continue;
          const p = clashAt(T, b);
          cross(ctx, p[0] + mo, p[1] + my, age < 0.08 ? 7 : 4);
          star(ctx, p[0] + mo, p[1] + my, age < 0.06 ? 7 : 3);
        }
        const age = c - DUEL.climax;
        if (age >= 0 && age < 0.3) {
          const Lp = luPos(DUEL.climax, D), cx = Lp[0] + mo, cy = Lp[1] + my - 22;
          if (age < 0.12) PX.glow(ctx, cx, cy, 18, '#fff0c0', 0.75);
          // speed lines bursting out of the strike
          const r0 = 8 + age * 70, r1 = r0 + 10 + age * 40;
          ctx.fillStyle = `rgba(255,244,210,${(1 - age / 0.3).toFixed(3)})`;
          for (let k = 0; k < 12; k++) {
            const a = k / 12 * Math.PI * 2 + 0.26, ca = Math.cos(a), sa = Math.sin(a) * 0.6;
            for (let r = r0; r < r1; r += 1) ctx.fillRect(Math.round(cx + ca * r), Math.round(cy + sa * r), 1, 1);
          }
          if (age < 0.18) for (let b = 0; b < 3; b++) { const p = clashAt(DUEL.climax, b); cross(ctx, p[0] + mo, p[1] + my, 6); }
          star(ctx, cx, cy, age < 0.1 ? 14 : 7);
        }
      }

      // near framing, the big war banner, and the bottom edge
      const nx = -8, ny = Math.round(-sc * 8);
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
      if (shake) ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(st.edge, 0, h - st.edge.height);
    },
  });
})();
