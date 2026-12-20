/* =====================================================================
   INTERLUDE — 隆中 · Longzhong in the snow
   The hermit's thatched retreat at the foot of tall shan-shui peaks,
   late on a winter afternoon. Key light: a low, veiled sun at the left.
   Every lit plane faces left, cast shadows run long to the right, the
   valley already lies in the hills' blue shade, and only the peaks and
   the hermitage terrace still hold the last pale-gold light.
   One colour accent: a red plum in full blossom by the gate.
   The moment (三顧茅廬, the third visit), keyed to s.lt and looping every ~12.5 s:
   a gust strips snow off the bamboo and petals off the plum as Liu Bei, Guan Yu and
   Zhang Fei hurry up from the bridge (their horses and groom wait behind); the boy
   servant pops up at the gate and runs to fetch his master; the door slides open on
   lamplight, the crane on the ridge takes flight, Zhuge Liang steps out with his fan,
   bows are exchanged (Zhang Fei stamping, last to bow); they file in, the door shuts,
   and their shadows talk on the window paper until a squall whites out the valley.
   ===================================================================== */
(function () {
  const K = PX.K;
  const C = {
    sky: ['#363b66', '#3d4270', '#454a78', '#4f5380', '#585a86', '#6a6890', '#7e7898', '#948aa2', '#aa9ca8', '#bfaeae', '#d2bcb0', '#e2c8b2', '#eed4b6', '#f6e0bc'],
    sun: ['#d2b4b2', '#e6c6b8', '#f4dcc0', '#fcecd0', '#fffaf0'],
    strat: ['#ffdcc2', '#d6a6ae', '#a088a6'],
    stratHi: ['#e2b8bc', '#9a88aa', '#76739a'],
    far: { rock: ['#b8aec4', '#aaa4be', '#a09cb8', '#9692b2'], snow: ['#f0e2dc', '#dcd6e4', '#cac8dc'], snowHi: '#f8ece2', rim: '#fbeadc' },
    massif: { rock: ['#86728a', '#5c5674', '#44425e', '#33334c'], snow: ['#f4e8e2', '#d4d2e8', '#a6a8d0'], glow: ['#ffe2c2', '#e8cfd6', '#b6a8cc'], snowHi: '#fff8ea', rim: '#ffd6a8' },
    massifFar: { rock: ['#a28ea4', '#8a809e', '#7a7496', '#6c688a'], snow: ['#eee2e0', '#d2cee2', '#b8b6d6'], glow: ['#f8dcc8', '#e2d0da', '#c2b8d4'], snowHi: '#fbf0e6', rim: '#fbe0c4' },
    hill: { rock: ['#6c5a6e', '#48455e', '#34344a', '#26263a'], snow: ['#fff0de', '#d4d2e8', '#9c9fc8'], snowHi: '#fff8ec', rim: '#ffd8ac' },
    mist: ['#d8cedc', '#c8c2d8', '#b8b6d2', '#e2d6dc', '#a8a8ca'],
    vale: { hi: '#dcd8ea', lit: '#c4c2dc', mid: '#aeaed2', sh: '#9698c2', deep: '#7c7eac', track: '#8a8cb8' },
    sun_: { hi: '#fff6ea', lit: '#f4e8de', mid: '#dcd6e6', sh: '#b8b6d8' },
    ice: ['#eaf0fa', '#c8d4ec', '#a4b4d8', '#34405e', '#56688e'],
    stone: { face: '#5e546e', lit: '#c0a294', dark: '#3c3650', mortar: '#2e2a40', lit2: '#8a7488' },
    hut: {
      plinth: '#4c4862', plinthLit: '#b4a8b4', wall: '#bfa290', wallLit: '#f0d6ae', wallSh: '#8e7686', board: '#5e4440', boardDk: '#40302e',
      post: '#3a2828', postLit: '#8a5c48', win: '#ffc664', winHi: '#fff0bc', lattice: '#8a4824', door: '#2e2024', crack: '#ffb050',
      thLit: '#d2a262', thMid: '#9e7246', thDk: '#5e4232', thDeep: '#3a2a2a', eaveSh: '#2c2434',
      snHi: '#fffaf0', snLit: '#f2eae6', snMid: '#d4d2e8', snSh: '#a2a6d0', snDeep: '#7e82b2', ice: '#d6e6f6',
      clay: '#86706c', clayLit: '#c8a490', clayDk: '#4c3c44',
    },
    earth: { face: '#a08476', lit: '#ecc8a0', strata: '#886c66', sh: '#6c5664', cope: '#7a5a3e', ret: '#d0aa88' },
    pine: { trunk: '#2a2028', bark: '#7a5646', hi: '#6a8466', leaf: '#3c5850', dark: '#22343a' },
    pineFar: { trunk: '#5c5c7a', bark: '#6c6a88', hi: '#8e96b0', leaf: '#747c9a', dark: '#606886' },
    pineFar2: { trunk: '#66647e', bark: '#76728c', hi: '#9aa0b8', leaf: '#8288a2', dark: '#6c7290' },
    pineHill: { trunk: '#2a2632', bark: '#4a4050', hi: '#5a6e66', leaf: '#3a4c50', dark: '#283642' },
    pineFg: { trunk: '#12161e', bark: '#3a2e34', hi: '#355046', leaf: '#1f3436', dark: '#111b22' },
    bam: { culm: '#3a5a58', lit: '#6e9080', node: '#2a4244', leaf: ['#2a4448', '#385654', '#4e6e66'] },
    bamFg2: { culm: '#22363a', lit: '#4a6a58', node: '#121e22', leaf: ['#142226', '#1f3234', '#30483f'] },
    bamFg: { culm: '#1a2c2c', lit: '#3e6048', node: '#0c1618', leaf: ['#0d181c', '#17282c', '#26403a'] },
    plum: { bark: '#2c1c22', barkLit: '#7a4c48', bl: ['#8a1228', '#cc2238', '#f4505c', '#ffb4a8'], eye: '#ffd27a' },
    fg: { rock: '#181d2c', rockLit: '#545a7c', rockMid: '#333a54', rim: '#6a6c94' },
    snowFg: { hi: '#e2e0f0', lit: '#c6c6e2', mid: '#a2a4cc', sh: '#7e80ae' },
    snowMid: { hi: '#fffaf0', lit: '#f2eae6', mid: '#d2d2e8', sh: '#a6aad0' },
    crane: { w: '#f6f4fa', s: '#b6bad8', k: '#1a1a26', r: '#d8283a', y: '#c8b48c', l: '#3a3644', n: '#1a1a26' },
  };

  /* ---------- silhouettes for shan-shui peaks: [u (-1..1 of half width), v (0..1 of height)] ---------- */
  const PROF = {
    main: [[-1, 0], [-0.92, 0.13], [-0.84, 0.25], [-0.78, 0.29], [-0.7, 0.37], [-0.62, 0.5], [-0.55, 0.54], [-0.48, 0.6], [-0.41, 0.74], [-0.35, 0.79], [-0.28, 0.78], [-0.21, 0.87], [-0.11, 0.97], [0, 1], [0.1, 0.97], [0.17, 0.9], [0.23, 0.85], [0.3, 0.88], [0.36, 0.84], [0.43, 0.71], [0.51, 0.66], [0.6, 0.57], [0.69, 0.44], [0.79, 0.34], [0.86, 0.24], [0.94, 0.11], [1, 0]],
    column: [[-1, 0], [-0.9, 0.26], [-0.8, 0.5], [-0.72, 0.6], [-0.62, 0.66], [-0.52, 0.8], [-0.36, 0.94], [-0.12, 1], [0.12, 0.98], [0.32, 0.9], [0.46, 0.8], [0.56, 0.72], [0.66, 0.68], [0.76, 0.52], [0.88, 0.26], [1, 0]],
    tier: [[-1, 0], [-0.86, 0.24], [-0.74, 0.44], [-0.64, 0.5], [-0.54, 0.56], [-0.44, 0.72], [-0.3, 0.88], [-0.1, 1], [0.12, 0.97], [0.28, 0.86], [0.38, 0.73], [0.5, 0.67], [0.62, 0.6], [0.74, 0.42], [0.88, 0.2], [1, 0]],
    twin: [[-1, 0], [-0.84, 0.3], [-0.68, 0.6], [-0.56, 0.86], [-0.44, 1], [-0.3, 0.92], [-0.16, 0.72], [-0.04, 0.68], [0.1, 0.8], [0.24, 0.9], [0.38, 0.84], [0.52, 0.64], [0.7, 0.4], [0.86, 0.2], [1, 0]],
    dome: [[-1, 0], [-0.88, 0.3], [-0.72, 0.6], [-0.52, 0.82], [-0.28, 0.96], [0, 1], [0.26, 0.96], [0.48, 0.84], [0.66, 0.62], [0.84, 0.32], [1, 0]],
    hill: [[-1, 0], [-0.82, 0.36], [-0.62, 0.7], [-0.42, 0.9], [-0.12, 1], [0.24, 0.98], [0.5, 0.88], [0.7, 0.66], [0.86, 0.36], [1, 0]],
  };

  /**
   * A snow-capped shan-shui peak with faceted rock.
   * Ridges drop from every crown and shoulder of the silhouette, valleys (gullies) from every notch.
   * The face left of a ridge turns to the sun (lit), the face right of it is in shadow.
   * Snow: a cap on the crowns, streaks down the gullies, a thin line down the sunlit side of
   * the ridges, a few shelves. Then hemp-fibre strokes in the bare rock and a warm rim.
   */
  function peak(P, pk, base, pal) {
    const W = P.w, HH = P.h, d = P.buf.d;
    const flip = pk.f ? -1 : 1;
    let ctrl = PROF[pk.p || 'tier'].map(([u, v]) => [pk.x + u * flip * pk.hw, base - v * pk.H]);
    if (flip < 0) ctrl.reverse();
    const sp = K.spline(ctrl, 6);
    sp.push([pk.x + pk.hw, base + 60], [pk.x - pk.hw, base + 60]);
    const m = new Uint8Array(W * HH);
    P.poly(sp, null, { rec: m });
    const x0 = Math.max(1, Math.floor(pk.x - pk.hw - 2)), x1 = Math.min(W - 2, Math.ceil(pk.x + pk.hw + 2));
    const top = new Int16Array(W).fill(HH);
    let sx = pk.x, sy = HH;
    for (let x = x0; x <= x1; x++) {
      for (let y = 0; y < HH; y++) if (m[y * W + x]) { top[x] = y; break; }
      if (top[x] < sy) { sy = top[x]; sx = x; }
    }
    const R = PX.rng(pk.seed || Math.round(pk.x * 7 + pk.H * 13));
    const Hn = Math.max(1, base - sy);
    // creases from the silhouette's control points: crowns/shoulders → ridges, notches → valleys
    const creases = [];
    for (let i = 1; i < ctrl.length - 1; i++) {
      const [px, py] = ctrl[i], pl = ctrl[i - 1][1], pr = ctrl[i + 1][1];
      const isMax = py <= pl && py <= pr, isMin = py >= pl && py >= pr;
      const steepness = (base - py) / pk.H;
      if (!isMax && !isMin) continue;
      if (steepness < 0.2) continue;
      const out = (px - sx) / pk.hw; // lean outward from the summit as it descends
      creases.push({ x: px, y: py + (isMax ? 0 : 1), k: out * 0.45 + (R() - 0.5) * 0.12, ridge: isMax, ph: R() * 6 });
    }
    if (!creases.some((c) => c.ridge)) creases.push({ x: sx, y: sy, k: 0.1, ridge: true, ph: 0 });
    const cx = (c, y) => c.x + (y - c.y) * c.k + Math.sin(y * 0.27 + c.ph) * 0.9;
    const plane = (x, y) => {
      let L = null, Rr = null, dl = 1e9, dr = 1e9;
      for (const c of creases) {
        if (y < c.y - 1) continue;
        const xc = cx(c, y), dd = x - xc;
        if (dd >= 0 && dd < dl) { dl = dd; L = c; }
        if (dd < 0 && -dd < dr) { dr = -dd; Rr = c; }
      }
      if (Rr && Rr.ridge) return dr < 1.5 ? 0 : L && !L.ridge && dl < 2 ? 1 : 0;
      if (L && L.ridge) return dl < 1.5 ? 1 : 2;
      if (!L && !Rr) return x < sx ? 0 : 2;
      return 1;
    };
    // rock: what the snow cannot hold — the shadow side of every ridge, steep cliff bands, the cliff feet
    const rk = new Uint8Array(W * HH);
    const capD = 2 + pk.H * (pk.cap || 0.05);
    const rockK = pk.rock == null ? 1 : pk.rock;
    for (const c of creases) {
      if (!c.ridge) continue;
      let gapLeft = 3 + Math.floor(R() * 4);
      for (let y = Math.round(c.y + capD + 1); y < base; y++) {
        if (--gapLeft < 0) { gapLeft = R() < 0.25 ? -(2 + Math.floor(R() * 3)) : 0; }
        if (gapLeft < 0 && gapLeft > -5) { gapLeft--; if (gapLeft < -4) gapLeft = 6 + Math.floor(R() * 8); continue; }
        const xc = cx(c, y), wd = Math.min(pk.hw * 0.13, 1 + (y - c.y) * 0.05 * rockK) * (0.6 + 0.4 * Math.sin(y * 0.37 + c.ph));
        for (let q = 0; q < wd; q++) {
          const xx = Math.round(xc + 1 + q), i = y * W + xx;
          if (m[i]) rk[i] = 1;
        }
      }
    }
    const ck = new Uint8Array(W * HH); // cun strokes: drawn crisp, not undercut by snow
    const nStreak = Math.round((pk.hw * Hn * rockK) / 380);
    for (let s = 0; s < nStreak; s++) {
      const x = x0 + 3 + R() * (x1 - x0 - 6);
      const y0 = Math.round(sy + Hn * (0.1 + 0.62 * R()));
      const len = 6 + R() * Hn * 0.2, w0 = 1.2 + R() * 1.6, lean = (x < sx ? -1 : 1) * (0.35 + R() * 0.35);
      for (let k = 0; k < len; k++) {
        const y = y0 + k, wd = Math.max(1, Math.round(w0 * Math.sin(Math.PI * (k + 0.5) / len)));
        for (let q = 0; q < wd; q++) {
          const xx = Math.round(x + k * lean + q), i = y * W + xx;
          if (y < HH && m[i]) ck[i] = 1;
        }
      }
    }
    for (let x = x0; x <= x1; x++) {
      const rl = Math.round(base - Hn * (0.1 + 0.05 * Math.sin(x * 0.19 + pk.x)) * rockK);
      for (let y = rl; y < Math.min(HH, base + 60); y++) if (m[y * W + x]) rk[y * W + x] = 1;
    }
    // the crowns keep their snow
    for (let x = x0; x <= x1; x++) for (let y = top[x]; y < top[x] + capD && y < HH; y++) rk[y * W + x] = 0;
    // a few shelves of snow resting on the cliff bands
    const sn = new Uint8Array(W * HH);
    const nl = pk.ledges == null ? Math.max(1, Math.round(pk.H / 30)) : pk.ledges;
    for (let i = 0; i < nl; i++) {
      const y = Math.round(base - Hn * (0.06 + 0.3 * R()));
      let xa = -1, xb = -1;
      for (let x = x0; x <= x1; x++) if (m[y * W + x]) { if (xa < 0) xa = x; xb = x; }
      if (xa < 0 || xb - xa < 10) continue;
      const span = xb - xa;
      const ls = xa + Math.round(span * R() * 0.7), le = Math.min(xb, ls + Math.round(span * (0.1 + R() * 0.2)));
      P.poly([[ls, y + 1], [ls + 2, y - 1], [le, y - 1], [le - 1, y + 1], [ls + (le - ls) * 0.6, y + 2]], null, { rec: sn, clip: m });
    }
    for (let i = 0; i < sn.length; i++) if (sn[i]) rk[i] = 0;
    const ybot = Math.min(HH - 1, base + 60);
    const cRock = pal.rock.map((hx) => P.c(hx)), cSnow = pal.snow.map((hx) => P.c(hx));
    const cHi = P.c(pal.snowHi), cRim = P.c(pal.rim);
    const cGlow = pal.glow ? pal.glow.map((hx) => P.c(hx)) : null, glowY = pk.glowY != null ? pk.glowY : sy + Hn * (pk.glow || 0.42);
    const plMap = new Uint8Array(W * HH);
    for (let y = sy; y <= ybot; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (!m[i]) continue;
      let pl = plane(x, y);
      if (pl === 0 && x > sx + 1) pl = 1; // sunward facets beyond the crest only half-catch the light
      plMap[i] = pl;
      // alpenglow: the upper snow catches the last rose-gold light
      const gy2 = glowY + Math.sin(x * 0.11 + pk.x) * 3 + (x - sx) * 0.12;
      const gl = cGlow && (y < gy2 - 1 || (y < gy2 + 1 && ((x + y) & 1)));
      d[i] = rk[i] ? cRock[pl === 0 ? 1 : 2] : gl ? cGlow[pl] : cSnow[pl];
    }
    // rock edges: the sunward edge of each rock band catches light; snow overhangs its top
    for (let y = sy + 1; y < ybot; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (!rk[i] || !m[i]) continue;
      if (m[i - W] && !rk[i - W]) { d[i] = cSnow[Math.min(2, plMap[i] + 1)]; continue; }
      if (m[i - 1] && !rk[i - 1] && plMap[i] === 0) d[i] = cRock[0];
    }
    for (let y = sy; y <= ybot; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (!ck[i] || !m[i] || y < top[x] + capD) continue;
      d[i] = cRock[plMap[i] === 0 ? 1 : 2];
      if (!ck[i - W] && m[i - W] && !rk[i - W]) d[i - W] = cSnow[0] === d[i - W] ? cHi : d[i - W];
    }
    // hemp-fibre strokes in the bare rock
    const ns = Math.round((pk.hw * Hn) / (pk.strokes || 90));
    for (let s = 0; s < ns; s++) {
      let x = x0 + R() * (x1 - x0), y = sy + 5 + R() * (Hn - 5);
      const len = 3 + R() * 5;
      for (let k = 0; k < len; k++) {
        const xi = Math.round(x), yi = Math.round(y), i = yi * W + xi;
        if (xi < x0 || xi > x1 || yi >= HH || !m[i] || !rk[i]) break;
        d[i] = cRock[plMap[i] === 2 ? 3 : 2];
        y += 1; x += (xi < sx ? -0.25 : 0.25);
      }
    }
    // the silhouette: warm rim on the sunward side
    for (let x = x0; x <= x1; x++) {
      const y = top[x];
      if (y >= HH) continue;
      const i = y * W + x;
      if (plMap[i] === 0) d[i] = x <= sx ? cRim : cHi;
      else if (plMap[i] === 1 && top[x - 1] > y) d[i] = cHi;
    }
    return { m, top, sx, sy };
  }
  /** a thick blanket of snow over the top surface of everything painted in P, toned by which way each slope faces */
  function blanket(P, pal, o = {}) {
    const W = P.w, H = P.h, d = P.buf.d;
    const top = new Int16Array(W).fill(H);
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (d[y * W + x]) { top[x] = y; break; }
    const cHi = P.c(pal.hi), cL = P.c(pal.lit), cM = P.c(pal.mid), cS = P.c(pal.sh), cE = o.edge ? P.c(o.edge) : null;
    for (let x = 0; x < W; x++) {
      const t = top[x];
      if (t >= H) continue;
      const sl = (top[Math.min(W - 1, x + 2)] - top[Math.max(0, x - 2)]) / 4; // >0: falls away to the right (faces away from the sun)
      if (Math.abs(top[Math.min(W - 1, x + 1)] - t) > 6 && Math.abs(top[Math.max(0, x - 1)] - t) > 6) continue;
      const dep = Math.round((o.depth || 4) + Math.sin(x * 0.31) * 1.2 + Math.sin(x * 0.07 + 1) * 1.5 - Math.max(0, Math.abs(sl) - 2.5));
      for (let k = 0; k < Math.max(2, dep); k++) {
        const y = t + k;
        if (y >= H || !d[y * W + x]) break;
        const last = k >= Math.max(2, dep) - 1;
        d[y * W + x] = last ? cS : k === 0 ? (sl < -0.3 ? cHi : sl > 0.6 ? cM : cL) : sl > 0.6 ? cM : sl < -0.3 ? cL : (k < 2 ? cL : cM);
      }
      const yb = t + Math.max(2, dep);
      if (cE && yb < H && d[yb * W + x]) d[yb * W + x] = cE;
    }
  }

  /** settle snow on every upward-facing surface of what is painted in P (transparent elsewhere) */
  function snowify(P, pal, o = {}) {
    const W = P.w, H = P.h, d = P.buf.d;
    const out = new Uint32Array(d);
    const cHi = P.c(pal.hi), cL = P.c(pal.lit), cM = P.c(pal.mid), cS = P.c(pal.sh);
    const depth = o.depth || 2;
    for (let y = 1; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (!d[i] || d[i - W]) continue;
      const lE = x > 0 && d[i - 1] && !d[i - 1 - W];
      const rE = x < W - 1 && d[i + 1] && !d[i + 1 - W];
      if (!lE && !rE && o.noSpikes) continue;
      const leftEdge = x === 0 || !d[i - 1], rightEdge = x === W - 1 || !d[i + 1];
      const c0 = leftEdge ? cHi : rightEdge ? cS : cL;
      for (let k = 0; k < depth; k++) {
        const j = i + k * W;
        if (y + k >= H || !d[j]) break;
        out[j] = k === depth - 1 && depth > 1 ? (rightEdge ? cS : cM) : c0;
      }
      if (o.cap && lE && rE && y > 1) out[i - W] = c0;
    }
    d.set(out);
  }

  function blit(dst, src) {
    const s = src.buf.d, d = dst.buf.d;
    for (let i = 0; i < s.length; i++) if (s[i]) d[i] = s[i];
  }

  /** a soft snow clump (layered crescents, lit from the left) */
  function clump(P, x, y, rx, ry, pal) {
    const m = new Uint8Array(P.w * P.h);
    P.ellipse(x, y, rx, ry, pal.hi, { rec: m });
    P.ellipse(x + 1, y + 0.5, rx, ry, pal.lit, { clip: m });
    P.ellipse(x + 2, y + 1, rx - 0.5, ry, pal.mid, { clip: m, pat: (xx, yy) => yy >= y });
    P.rect(x - rx, Math.round(y + ry - 1), rx * 2 + 1, 1, pal.sh, { clip: m, pat: (xx) => xx > x - rx * 0.2 });
  }

  /** a lanceolate leaf as a polygon */
  function leaf(P, x, y, a, L, wd, col) {
    const ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca;
    P.poly([[x, y], [x + ca * L * 0.35 + nx * wd, y + sa * L * 0.35 + ny * wd], [x + ca * L, y + sa * L], [x + ca * L * 0.35 - nx * wd * 0.6, y + sa * L * 0.35 - ny * wd * 0.6]], col);
  }

  /** a bamboo culm with nodes and drooping, snow-laden leaf fans; returns clump centres */
  function bamboo(P, x, baseY, topY, o) {
    const pal = o.pal, th = o.th || 1, bend = o.bend || 0, R = PX.rng(o.seed || 1);
    const H = baseY - topY;
    const xAt = (y) => x + bend * Math.pow((baseY - y) / H, 2);
    const seg = o.seg || 7;
    for (let y = baseY; y >= topY; y--) {
      const cx = Math.round(xAt(y));
      P.rect(cx, y, th, 1, pal.culm);
      P.px(cx, y, pal.lit);
      if ((baseY - y + (o.phase || 0)) % seg === 0) { P.rect(cx, y, th + 1, 1, pal.node); P.px(cx, y - 1, pal.lit); }
    }
    const clumps = [];
    const leafY1 = baseY - H * (o.bare || 0.42);
    let side = o.side || (R() > 0.5 ? 1 : -1);
    for (let y = topY + 3; y < leafY1; y += (o.step || 9) * (0.8 + R() * 0.4)) {
      side = -side;
      const cx = xAt(y);
      const tw = (o.twig || 6) * (0.7 + R() * 0.6);
      const ex = cx + side * tw, ey = y + 1 + R() * 2;
      P.line(cx, y, ex, ey, pal.node);
      const nl = o.leaves || 5, L = o.leaf || 6, wd = o.wd || 1.2;
      for (let k = 0; k < nl; k++) {
        const a = Math.PI / 2 - side * (0.35 + (k / (nl - 1)) * 0.95); // fan hanging down & outward
        const col = pal.leaf[k === 0 ? 2 : k % 2 ? 1 : 0];
        leaf(P, ex, ey, a, L * (0.8 + R() * 0.4), wd, col);
      }
      clumps.push([ex + side * L * 0.25, ey]);
    }
    return clumps;
  }

  /** a pine of stacked cloud-pads, each pad carrying a thick load of snow (lit from the left) */
  function snowPine(P, x, gy, H, seed, pal, snow, o = {}) {
    const R = PX.rng(seed), W = P.w, d = P.buf.d;
    const lean = o.lean || 0;
    const wob = (R() - 0.5) * H * 0.12;
    const trunk = K.spline([[x, gy], [x + lean * H * 0.15 + wob, gy - H * 0.35], [x + lean * H * 0.38 - wob, gy - H * 0.7], [x + lean * H * 0.5, gy - H]], Math.max(8, Math.round(H / 2.5)));
    const th0 = Math.max(2, Math.round(H / 11));
    trunk.forEach(([tx, ty], i) => {
      const t = i / trunk.length, th = Math.max(1, Math.round(th0 * (1 - t * 0.75)));
      P.rect(Math.round(tx - th / 2), Math.round(ty), th, 2, pal.trunk);
      if (th > 1) P.px(Math.round(tx - th / 2), Math.round(ty), pal.bark);
    });
    const at = (t) => trunk[Math.min(trunk.length - 1, Math.round(t * (trunk.length - 1)))];
    const cHi = P.c(snow.hi), cL = P.c(snow.lit), cM = P.c(snow.mid), cS = P.c(snow.sh);
    const pad = (ox, py, rx, ry) => {
      ox = Math.round(ox); py = Math.round(py);
      const m = new Uint8Array(W * P.h);
      const lobes = [[0, 0, rx, ry], [-rx * 0.55, ry * 0.4, rx * 0.5, ry * 0.75], [rx * 0.58, ry * 0.3, rx * 0.5, ry * 0.8], [-rx * 0.2, -ry * 0.45, rx * 0.5, ry * 0.7], [rx * 0.3, -ry * 0.3, rx * 0.45, ry * 0.65]];
      for (const [a, b, rxx, ryy] of lobes) P.ellipse(ox + a, py + b, rxx, ryy, pal.dark, { rec: m });
      for (const [a, b, rxx, ryy] of lobes) P.ellipse(ox + a - 1, py + b - 1, rxx, ryy, pal.leaf, { clip: m });
      for (const [a, b, rxx, ryy] of lobes) P.ellipse(ox + a - 2, py + b - 1.5, rxx * 0.6, ryy * 0.6, pal.hi, { clip: m });
      const dep = Math.max(2, Math.round(ry * (o.load || 0.9)));
      const x0 = Math.floor(ox - rx * 1.3), x1 = Math.ceil(ox + rx * 1.3);
      for (let xx = x0; xx <= x1; xx++) {
        if (xx < 0 || xx >= W) continue;
        let yy = Math.max(0, Math.floor(py - ry * 2.5));
        while (yy < py + ry * 2 && !m[yy * W + xx]) yy++;
        if (yy >= py + ry * 2) continue;
        const u = (xx - ox) / (rx * 1.2);
        const dd = Math.max(1, Math.round(dep * (1 - Math.abs(u) * 0.55)));
        for (let q = 0; q < dd; q++) {
          const i = (yy + q) * W + xx;
          if (!m[i]) break;
          d[i] = q === dd - 1 ? (u > 0.25 ? cS : cM) : u < -0.4 ? cHi : u > 0.45 ? cS : cL;
        }
        if (dd > 1 && Math.abs(u) < 0.75 && yy > 0) d[(yy - 1) * W + xx] = u < -0.2 ? cHi : u > 0.4 ? cM : cL;
      }
      for (let xx = x0; xx <= x1; xx += 2) {
        if (xx < 0 || xx >= W) continue;
        let yy = Math.floor(py + ry * 2);
        while (yy > py - ry * 2 && !m[yy * W + xx]) yy--;
        if (m[yy * W + xx]) P.px(xx, yy + 1, pal.dark);
      }
    };
    // branches reach out sideways, each ending in a flat cloud of needles
    const nb = o.tiers || 5, pads = [];
    let side = o.side || (R() > 0.5 ? 1 : -1);
    for (let k = 0; k < nb; k++) {
      const t = 0.38 + (0.55 * k) / Math.max(1, nb - 1) + (R() - 0.5) * 0.05;
      const [bx, by] = at(t);
      const len = H * (o.spread || 0.3) * (1.25 - t * 0.7) * (0.8 + R() * 0.4);
      const ex = bx + side * len, ey = by - len * 0.12 - R() * 2;
      P.line(bx, by, (bx + ex) / 2, (by + ey) / 2 + 1, pal.trunk);
      P.line((bx + ex) / 2, (by + ey) / 2 + 1, ex, ey, pal.trunk);
      const rx = Math.max(3, len * 0.62), ry = Math.max(2, rx * 0.3);
      pads.push([ex - side * rx * 0.2, ey - ry * 0.4, rx, ry]);
      side = -side;
    }
    const [tx, ty] = at(1);
    pads.push([tx, ty - 1, Math.max(3, H * 0.11), Math.max(2, H * 0.04)]);
    pads.forEach(([a, b, rx, ry]) => pad(a, b, rx, ry));
  }


  /** thatched cottage under heavy snow. Returns windows, chimney top and extents. */
  function cottage(P, x, gy, o) {
    const c = C.hut, R = PX.rng(o.seed || 3);
    x = Math.round(x); gy = Math.round(gy);
    const half = Math.floor(o.w / 2), w = half * 2 + 1, wallH = o.wallH, roofH = o.roofH, over = o.over;
    const top = gy - wallH;
    const wins = [];
    let door = null;
    P.rect(x - half - 2, gy - 2, w + 4, 2, c.plinth);
    P.rect(x - half - 2, gy - 2, Math.round(w * 0.4), 1, c.plinthLit);
    P.rect(x - half, top, w, wallH - 2, c.wall);
    P.rect(x - half, top, Math.round(w * 0.2), wallH - 2, c.wallLit);
    P.rect(x + half - Math.round(w * 0.14), top, Math.round(w * 0.14) + 1, wallH - 2, c.wallSh);
    const wsc = Math.max(4, Math.round(wallH * 0.28));
    P.rect(x - half, gy - 2 - wsc, w, wsc, c.board);
    for (let bx = x - half; bx <= x + half; bx += 2) P.rect(bx, gy - 2 - wsc, 1, wsc, c.boardDk);
    P.rect(x - half, gy - 2 - wsc, w, 1, c.post);
    const bays = o.bays || 3;
    const winH = Math.max(3, Math.min(9, wallH - wsc - 7));
    for (let i = 0; i <= bays; i++) {
      const px = Math.round(x - half + (i * (w - 2)) / bays);
      P.rect(px, top, 2, wallH - 2, c.post);
      P.rect(px, top + 3, 1, wallH - 5, c.postLit);
      if (i < bays) {
        const bx0 = px + 3, bx1 = Math.round(x - half + ((i + 1) * (w - 2)) / bays) - 2;
        const bw = bx1 - bx0 + 1;
        if (i === Math.floor(bays / 2) && o.door !== false) {
          const dh = wallH - 5;
          P.rect(bx0 + 1, gy - 2 - dh, bw - 2, dh, c.door);
          P.rect(bx0, gy - 2 - dh, 1, dh, c.post); P.rect(bx0 + bw - 1, gy - 2 - dh, 1, dh, c.post);
          P.rect(Math.round(bx0 + bw / 2), gy - 1 - dh, 1, dh - 1, c.crack);
          wins.push({ x: Math.round(bx0 + bw / 2), y: gy - 1 - dh, w: 1, h: dh - 1, door: 1 });
          door = { x: bx0 + 1, y: gy - 2 - dh, w: bw - 2, h: dh };
        } else if (bw >= 3) {
          const ww = Math.min(bw, Math.max(4, Math.round(bw * 0.8)));
          const wx = bx0 + Math.floor((bw - ww) / 2), wy = top + 4;
          P.rect(wx - 1, wy - 1, ww + 2, winH + 2, c.post);
          P.rect(wx, wy, ww, winH, c.win);
          P.rect(wx, wy, ww, 1, c.winHi);
          for (let lx = wx + 1; lx < wx + ww; lx += 2) P.rect(lx, wy, 1, winH, c.lattice);
          for (let ly = wy + 2; ly < wy + winH; ly += 2) P.rect(wx, ly, ww, 1, c.lattice);
          P.rect(wx - 1, wy + winH + 1, ww + 2, 1, c.postLit);
          wins.push({ x: wx, y: wy, w: ww, h: winH });
        }
      }
    }
    P.rect(x - half, top, w, 1, c.post);
    P.rect(x - half, top + 1, w, 2, c.eaveSh, { pat: (xx, yy) => yy === top + 1 || (xx & 1) === 0 });
    // ---- roof: thick thatch under a heavy load of snow
    const ey = top;
    const eL = x - half - over, eR = x + half + over;
    const rhw = Math.round((half + over) * (o.ridge || 0.4));
    const ry = ey - roofH;
    const band = o.band || 3;
    for (let xx = eL; xx <= eR; xx++) {
      const lift = xx - eL < 2 || eR - xx < 2 ? 1 : 0;
      for (let k = 0; k < band; k++) {
        const yy = ey - band + k - lift;
        const lit = xx < x - half * 0.2;
        const col = k === band - 1 ? c.thDk : xx % 5 === 0 ? c.thDk : (xx & 1) ? (lit ? c.thLit : c.thMid) : (k === 0 ? c.thLit : c.thMid);
        P.px(xx, yy, col);
      }
      if ((xx * 7) % 5 < 2) P.px(xx, ey - lift, c.thDeep);
      if ((xx * 13) % 7 === 0) P.px(xx, ey + 1 - lift, c.thDk);
    }
    const sTop = ey - band;
    const body = K.spline([[eL - 1, sTop + 1], [eL + 1, sTop - 3], [x - rhw - 3, ry + 2], [x - rhw + 1, ry], [x + rhw - 1, ry], [x + rhw + 3, ry + 2], [eR - 1, sTop - 3], [eR + 1, sTop + 1]], 8);
    const sm = new Uint8Array(P.w * P.h);
    P.poly(body, c.snMid, { rec: sm });
    const hxL = x - half + 2, hxR = x + half - 2;
    P.poly([[x - rhw, ry - 2], [eL - 3, sTop + 2], [hxL, sTop + 2]], c.snHi, { clip: sm });
    P.poly([[x - rhw + 2, ry - 2], [hxL + 1, sTop + 2], [hxL + 3, sTop + 2]], c.snLit, { clip: sm });
    P.poly([[x + rhw, ry - 2], [hxR, sTop + 2], [eR + 3, sTop + 2]], c.snSh, { clip: sm });
    P.poly([[x - rhw + 1, ry - 2], [x + rhw - 1, ry - 2], [x + rhw + 1, ry + roofH * 0.42], [x - rhw - 1, ry + roofH * 0.42]], c.snLit, { clip: sm });
    P.rect(x - rhw - 1, ry, rhw * 2 + 3, 1, c.snHi, { clip: sm });
    // the lower slope rolls over toward the eave: one soft band of cooler snow
    P.poly([[hxL + 1, Math.round(ry + roofH * 0.72)], [hxR - 1, Math.round(ry + roofH * 0.72)], [hxR + 2, sTop + 1], [hxL - 2, sTop + 1]], c.snMid, { clip: sm });
    for (let xx = eL; xx <= eR; xx++) {
      P.px(xx, sTop, xx > hxR ? c.snDeep : c.snSh);
      if (Math.sin(xx * 1.7 + x) > 0.55) P.px(xx, sTop + 1, c.snSh);
    }
    P.px(eL - 1, sTop, c.snHi); P.px(eL - 2, sTop + 1, c.snLit);
    for (let k = 0; k < Math.round(w / 5); k++) {
      const ix = Math.round(eL + 2 + R() * (eR - eL - 4)), il = 1 + Math.floor(R() * 3);
      P.rect(ix, ey + 1, 1, il, c.ice);
      P.px(ix, ey + 1, c.snHi);
    }
    let chim = null;
    if (o.chimney) {
      const cx = x + Math.round(half * 0.55), cy0 = ry - 7, cy1 = ry + Math.round(roofH * 0.5);
      P.rect(cx - 1, cy0, 5, cy1 - cy0, c.clay);
      P.rect(cx - 1, cy0, 1, cy1 - cy0, c.clayLit);
      P.rect(cx + 3, cy0, 1, cy1 - cy0, c.clayDk);
      P.rect(cx - 2, cy0, 7, 1, c.clayDk);
      P.rect(cx - 2, cy0 - 2, 7, 2, c.snLit); P.px(cx - 2, cy0 - 2, c.snHi); P.px(cx + 4, cy0 - 1, c.snSh);
      P.rect(cx - 1, cy0 - 3, 5, 1, c.snHi);
      P.rect(cx - 2, cy1 - 1, 7, 2, c.snLit);
      chim = { x: cx + 1, y: cy0 - 3 };
    }
    return { windows: wins, chim, eL, eR, ry, top, door, rhw, x };
  }

  /** rammed-earth wall with thatch coping and snow; left end returns toward the sun */
  function earthWall(P, x0, x1, gy, hgt, ret) {
    const c = C.earth, sn = C.snowMid;
    const t = gy - hgt;
    P.rect(x0, t, x1 - x0 + 1, hgt, c.face);
    for (let y = t + 2; y < gy; y += 2) P.rect(x0, y, x1 - x0 + 1, 1, c.strata);
    P.rect(x1 - 1, t, 2, hgt, c.sh);
    if (ret) {
      P.poly([[x0 - ret, t - 2], [x0, t], [x0, gy], [x0 - ret, gy - 2]], c.lit);
      for (let y = t + 2; y < gy; y += 2) P.line(x0 - ret, y - 2, x0 - 1, y, c.ret);
      P.poly([[x0 - ret, t - 3], [x0, t - 1], [x0, t], [x0 - ret, t - 2]], c.cope);
      P.poly([[x0 - ret - 1, t - 5], [x0, t - 3], [x0, t - 1], [x0 - ret - 1, t - 3]], sn.hi);
    }
    P.rect(x0 - 1, t - 1, x1 - x0 + 3, 1, c.cope);
    for (let x = x0 - 1; x <= x1 + 1; x++) {
      const lump = Math.sin(x * 0.45) + Math.sin(x * 0.17) > 1.1 ? 1 : 0;
      P.rect(x, t - 3 - lump, 1, 2 + lump, sn.lit);
      P.px(x, t - 3 - lump, x < x0 + (x1 - x0) * 0.3 ? sn.hi : sn.lit);
      P.px(x, t - 1, (x & 3) === 0 ? sn.sh : sn.mid);
    }
    P.px(x1 + 1, t - 2, sn.sh); P.px(x1 + 1, t - 1, sn.sh);
  }

  /** the rustic gate (柴門): posts, stick doors (one ajar), a snowed-in thatch roof */
  function gate(P, x, gy, wd, hgt) {
    const c = C.hut;
    const l = x - Math.floor(wd / 2), r = l + wd - 1;
    P.rect(l, gy - hgt, 2, hgt, c.post); P.rect(l, gy - hgt + 2, 1, hgt - 2, c.postLit);
    P.rect(r - 1, gy - hgt, 2, hgt, c.post);
    P.rect(l + 2, gy - hgt + 2, wd - 4, hgt - 2, '#2a2030');
    for (let xx = l + 2; xx <= r - 2; xx++) {
      const ajar = xx > x + 1;
      if (ajar && (xx & 1)) continue;
      P.rect(xx, gy - hgt + 3, 1, hgt - 4, (xx & 1) ? '#7a5a40' : '#5a4030');
    }
    P.rect(l + 2, gy - hgt + 5, Math.floor(wd / 2) - 1, 1, '#3a2828');
    P.rect(l + 2, gy - 3, Math.floor(wd / 2) - 1, 1, '#3a2828');
    const rl = l - 3, rr = r + 3, ry = gy - hgt - 1;
    for (let xx = rl; xx <= rr; xx++) { P.px(xx, ry, c.thDk); P.px(xx, ry - 1, (xx % 3) ? c.thMid : c.thDk); }
    P.poly([[rl - 1, ry - 1], [rl + 2, ry - 5], [rr - 2, ry - 5], [rr + 1, ry - 1]], c.snLit);
    P.rect(rl + 2, ry - 6, rr - rl - 3, 1, c.snHi);
    P.poly([[rl - 1, ry - 1], [rl + 2, ry - 5], [rl + 4, ry - 5], [rl + 2, ry - 1]], c.snHi);
    P.poly([[rr - 3, ry - 5], [rr - 2, ry - 5], [rr + 1, ry - 1], [rr - 1, ry - 1]], c.snSh);
    P.rect(rl, ry - 1, rr - rl + 1, 1, c.snSh);
    P.px(rr + 1, ry - 1, c.snDeep);
    return { top: ry - 6 };
  }

  /** a gnarled red plum in full blossom; returns blossom positions (for petals) */
  function plumTree(P, x, gy, sc, flip, seed) {
    const L = new K.Painter(P.w, P.h);
    const R = PX.rng(seed);
    const pal = C.plum, f = flip;
    const tips = [];
    const limb = (pts, thick) => {
      const sp = K.spline(pts.map(([a, b]) => [x + a * sc * f, gy - b * sc]), 10);
      sp.forEach(([px, py], i) => {
        const t = Math.max(1, thick * (1 - (i / sp.length) * 0.7));
        L.rect(px - t / 2, py - t / 2, t, t, pal.bark);
        if (t >= 2) L.px(Math.round(px - t / 2), Math.round(py), pal.barkLit);
        if (i > sp.length * 0.3 && i % 3 === 0) tips.push([px, py]);
      });
      tips.push(sp[sp.length - 1]);
    };
    limb([[0, 0], [-2, 8], [1, 16], [-3, 24], [-9, 31]], 6);
    limb([[1, 16], [7, 22], [15, 27], [22, 35], [27, 42]], 3.5);
    limb([[-3, 24], [-1, 33], [4, 40], [2, 49]], 3);
    limb([[-9, 31], [-17, 35], [-24, 41], [-33, 43]], 3);
    limb([[-6, 28], [-13, 26], [-22, 30]], 2);
    limb([[15, 27], [20, 23], [29, 23]], 2);
    limb([[4, 40], [12, 46], [17, 52]], 2);
    limb([[-17, 35], [-15, 44], [-20, 50]], 1.5);
    limb([[-24, 41], [-30, 49], [-29, 55]], 1.5);
    snowify(L, C.snowMid, { depth: 1, cap: true });
    blit(P, L);
    const fl = [];
    for (const [tx, ty] of tips) {
      const n = 1 + Math.floor(R() * 3);
      for (let k = 0; k < n; k++) {
        const bx = Math.round(tx + (R() - 0.5) * 7), by = Math.round(ty + (R() - 0.6) * 6);
        const big = R() > 0.45;
        if (R() < 0.2) { P.px(bx, by, pal.bl[0]); P.px(bx, by - 1, pal.bl[1]); continue; }
        P.circle(bx, by, big ? 1.8 : 1.2, pal.bl[1]);
        P.px(bx - 1, by - 1, pal.bl[2]);
        if (big) { P.px(bx - 1, by, pal.bl[2]); P.px(bx, by - 1, pal.bl[3]); P.px(bx + 1, by + 1, pal.bl[0]); }
        P.px(bx, by, pal.eye);
        fl.push([bx, by]);
      }
    }
    return fl;
  }

  /** a bare winter tree: forked branches, snow along every upper edge */
  function bareTree(P, x, gy, H, seed, col) {
    const L = new K.Painter(P.w, P.h), R = PX.rng(seed);
    const br = (x0, y0, a, len, th, depth) => {
      const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len;
      for (let k = 0; k <= len; k++) {
        const t = k / len, xx = x0 + (x1 - x0) * t, yy = y0 + (y1 - y0) * t;
        L.rect(xx, yy, Math.max(1, Math.round(th)), 1, col || (th > 1.5 ? '#3a2c38' : '#4a3a48'));
      }
      if (depth <= 0) return;
      const n = 2 + (R() > 0.6 ? 1 : 0);
      for (let i = 0; i < n; i++) br(x1, y1, a + (i - (n - 1) / 2) * (0.5 + R() * 0.3) + (R() - 0.5) * 0.3, len * (0.62 + R() * 0.15), th * 0.6, depth - 1);
    };
    br(x, gy, -Math.PI / 2 + (R() - 0.5) * 0.2, H * 0.42, 2.4, 3);
    snowify(L, C.snowMid, { depth: 1 });
    blit(P, L);
  }

  /** draw a canvas in horizontal strips, sheared by a sway that grows with height above baseY */
  function swayDraw(ctx, cv, dx, dy, baseY, amp, t, ph, strip = 3, lean = 0) {
    const Hc = cv.height;
    for (let y = 0; y < Hc; y += strip) {
      const k = Math.max(0, (baseY - y) / baseY);
      const off = Math.round(((Math.sin(t * 0.9 + ph) * 0.7 + Math.sin(t * 2.1 + ph * 1.7) * 0.3) * amp + lean) * k * k);
      const hh = Math.min(strip, Hc - y);
      ctx.drawImage(cv, 0, y, cv.width, hh, dx + off, dy + y, cv.width, hh);
    }
  }

  /* ---------- red-crowned crane sprites (flying left), 3 wing frames ---------- */
  const CRANE = [
    ['...........kk......', '.........kkww......', '........kwww.......', '.......kwwww.......', '......wwwww........', '.ynnnnwwwwwwwllllll', 'r......ss..........', '...................', '...................'],
    ['...................', '...................', '......kkkwwww......', '.....kwwwwwwww.....', '.ynnnnwwwwwwwllllll', 'r.....wwwwss.......', '......kkk..........', '...................', '...................'],
    ['...................', '...................', '...................', '...................', '.ynnnnwwwwwwwllllll', 'r....wwwwwws.......', '.....kwwwws........', '......kwwwk........', '.......kkk.........'],
  ];

  /* ---------- 三顧茅廬 · the third visit to the thatched cottage ----------
     A small cast of sprites, drawn facing right (mirrored copies face left), feet on the last row.
     Liu Bei in gold with a black cap; Guan Yu in green, red-faced, long black beard, crescent blade;
     Zhang Fei in black with bristling whiskers and the serpent spear; the boy servant in blue;
     Zhuge Liang in a white crane cloak with black hem, silk scarf-cap and white feather fan. */
  const BRO = {
    lb: {
      stand: ['...h....', '..hhh...', '..hss...', '..hsss..', '..caab..', '.caaab..', '.caacss.', '.cttttb.', '.caaaab.', '.caaaab.', '.ccaabb.', '..k..k..'],
      bow: ['........', '........', '.....h..', '....hhh.', '...chss.', '..caass.', '.caaab..', '.cttttb.', '.caaaab.', '.caaaab.', '.ccaabb.', '..k..k..'],
    },
    gy: {
      stand: ['..hh....', '.hhhh...', '..hss...', '..hsss..', '..ceeb..', '.caeeb..', '.caeess.', '.cteetb.', '.caeaab.', '.caaaab.', '.ccaabb.', '..k..k..'],
      bow: ['........', '........', '....hh..', '...hhhh.', '...chss.', '..caess.', '.caaeeb.', '.ctteeb.', '.caaaab.', '.caaaab.', '.ccaabb.', '..k..k..'],
    },
    zf: {
      stand: ['..hh....', '.hhhh...', '.hhss...', '..hsse..', '..eeee..', '.cceeb..', '.caaass.', '.cttttb.', '.caaaab.', '.caaaab.', '.ccaabb.', '..k..k..'],
      bow: ['........', '........', '....hh..', '...hhss.', '..cheeee', '.caaass.', '.caaaab.', '.cttttb.', '.caaaab.', '.caaaab.', '.ccaabb.', '..k..k..'],
    },
  };
  for (const k in BRO) {
    const f = BRO[k], base = f.stand.slice(0, -2);
    f.walk1 = [...base, '.caaabb.', '.k....k.'];
    f.walk2 = [...base, '..caab..', '...kk...'];
  }
  const KM = {
    stand: ['..hhh...', '.hhhhh..', 'hhhss...', 'h.hsss..', '..caeff.', '.caaafff', '.caacfg.', '.ctttqb.', '.caaaab.', '.caaaab.', '.tttttt.', '..k..k..'],
    fan: ['..hhh.f.', '.hhhhfff', 'hhhssff.', 'h.hsssq.', '..caec..', '.caaac..', '.caaab..', '.ctttb..', '.caaaab.', '.caaaab.', '.tttttt.', '..k..k..'],
    bow: ['........', '........', '...hhh..', '..hhhhs.', '..chssf.', '.caaafff', '.caacfg.', '.ctttqb.', '.caaaab.', '.caaaab.', '.tttttt.', '..k..k..'],
  };
  KM.walk1 = [...KM.stand.slice(0, -2), '.ttttt..', '.k....k.'];
  KM.walk2 = [...KM.stand.slice(0, -2), '..tttt..', '...kk...'];
  const BOY = {
    stand: ['.h.h..', '.hhh..', '.hss..', '.hss..', '.caab.', 'caaas.', '.caab.', '.cabb.', '.k..k.'],
    bow: ['......', '......', '..h.h.', '..hhh.', '.chss.', 'caass.', '.caab.', '.cabb.', '.k..k.'],
    run1: ['..h.h.', '..hhh.', '..hss.', '..hss.', '.caab.', 'caaas.', '.caab.', '.caab.', 'k...k.'],
    run2: ['..h.h.', '..hhh.', '..hss.', '..hss.', '.caab.', 'caaas.', '.caab.', '..ab..', '..kk..'],
  };
  const WOOD = {
    walk1: ['.....hhh.....', '....hhhhh....', '.....hss.....', 'pppppaasppppp', 'n.n..aab..n.n', 'www..aab..www', 'wdw..aab..wdw', 'www..abb..www', '....a...b....', '....k...k....'],
    walk2: ['.....hhh.....', '....hhhhh....', '.....hss.....', 'pppppaasppppp', 'n.n..aab..n.n', 'www..aab..www', 'wdw..aab..wdw', 'www..abb..www', '.....ab......', '.....kk......'],
  };
  // horses drawn facing left
  const HORSE = {
    a: ['..ee.........', '.hhhm........', 'hhhhmm.......', 'hh..hmm......', '....hhssshhh.', '....hhssshhhd', '....bhhhhhhbd', '....l.l..l.ld', '....l.l..l.l.', '....k.k..k.k.'],
    b: ['.............', '..ee.........', '.hhhm........', 'hhhhmm.......', 'hh..hmssshhh.', '....hhssshhh.', '....bhhhhhhbd', '....l.l..l.ld', '....l.l..l.ld', '....k.k..k.k.'],
  };
  const CRANE_SIT = ['.r.......', 'yk.......', '.k.......', '.kk......', '..wwww...', '.wwwwwkk.', '..wwwwskk', '...wwww..', '....l.l..', '....l.l..'];
  const CAST = {
    lb: { h: '#1c1a26', s: '#f2c8a0', a: '#e0b058', b: '#a2703c', c: '#fbe2a0', t: '#b42a30', k: '#2a2026' },
    gy: { h: '#2a6a3e', s: '#c8342a', e: '#141018', a: '#3a8a4c', b: '#1e5434', c: '#7ab87a', t: '#d6a444', k: '#1a1620' },
    zf: { h: '#14121a', s: '#c48a68', e: '#14121a', a: '#4a4060', b: '#25202f', c: '#7a7092', t: '#b03030', k: '#14121a' },
    km: { h: '#2a2c40', s: '#f2d2b4', e: '#3a3038', a: '#eeecf4', b: '#a8aacc', c: '#ffffff', t: '#22202e', k: '#22202e', f: '#ffffff', g: '#b8bcd4', q: '#8a5a3a' },
    boy: { h: '#1c1a26', s: '#f2c8a0', a: '#5a78a8', b: '#3a4e78', c: '#8eaad0', k: '#22202e' },
    groom: { h: '#9a7a4a', s: '#e0b490', a: '#7a5a48', b: '#4e3a32', c: '#a07c62', t: '#3a2a26', k: '#2a2026' },
    wood: { h: '#c8a868', s: '#e0b490', a: '#5e5878', b: '#3e3a52', p: '#8a6a4a', w: '#7a5438', d: '#4a3024', n: '#f2eae6', k: '#2a2026' },
    dilu: { h: '#5c3a30', b: '#3a2420', m: '#16101a', e: '#3a2420', s: '#c8283a', l: '#4a2e28', k: '#16101a', d: '#16101a' },
    hare: { h: '#b4442e', b: '#6c2418', m: '#2a1414', e: '#8a2e1e', s: '#2a5a8a', l: '#8a3020', k: '#1e1418', d: '#2a1414' },
  };
  const mirror = (rows) => { const n = Math.max(...rows.map((r) => r.length)); return rows.map((r) => r.padEnd(n, '.').split('').reverse().join('')); };
  /** {frame: [facing right, facing left]} */
  const sheet = (frames, pal) => { const o = {}; for (const k in frames) o[k] = [PX.sprite(frames[k], pal), PX.sprite(mirror(frames[k]), pal)]; return o; };

  /**
   * A red-crowned crane flying close to the viewer (heading left), wing phase a in -1 (down) .. 1 (up).
   * Painted at native resolution with a dark keyline so it reads against snow and sky alike.
   */
  function bigCrane(a, S) {
    const Wd = Math.round(50 * S), Hd = Math.round(50 * S), cy = Math.round(Hd / 2);
    const p = new K.Painter(Wd, Hd);
    const X = (v) => (v + 2) * S, Y = (v) => cy + v * S;
    const k = '#1a1a26', wh = '#f8f6fc', sh = '#bcc0da';
    // a tapered wing: broad at the body, swept back, white primaries fingering at the tip, black secondaries
    const wing = (T, dx, col, sec) => {
      p.poly([[X(15 + dx), Y(-0.5)], [X(17 + dx), Y(T * 0.45)], [X(20 + dx), Y(T * 0.84)], [X(23 + dx), Y(T)], [X(27 + dx), Y(T * 0.97)], [X(29.5 + dx), Y(T * 0.78)], [X(29 + dx), Y(T * 0.42)], [X(29 + dx), Y(-0.5)]], col);
      for (const [a0, b0] of [[21.5, 0.92], [24, 1], [26.5, 0.98]]) p.line(X(a0 + dx), Y(T * b0), X(a0 - 1.2 + dx), Y(T * (b0 + 0.13)), col);
      if (sec) p.poly([[X(25.5 + dx), Y(-0.5)], [X(29 + dx), Y(-0.5)], [X(29 + dx), Y(T * 0.42)], [X(29.5 + dx), Y(T * 0.78)], [X(27.6 + dx), Y(T * 0.76)], [X(26.2 + dx), Y(T * 0.38)]], sec);
    };
    wing(-19 * a, 2, sh, '#2a2836');
    // legs trailing, the black bustle
    p.line(X(29), Y(1.2), X(46), Y(2.4), '#3a3644');
    p.line(X(44), Y(2.2), X(47), Y(1.6), '#3a3644');
    p.poly([[X(26), Y(-1.5)], [X(33), Y(-0.5)], [X(32), Y(2)], [X(26), Y(2)]], k);
    // body
    p.ellipse(X(22), Y(0), 7.5 * S, 2.6 * S, wh);
    p.ellipse(X(23), Y(1.2), 6.5 * S, 1.1 * S, sh);
    // neck stretched forward, black, with the white nape; red crown; pale bill
    for (let q = 0; q < Math.max(2, Math.round(1.6 * S)); q++) p.line(X(15), Y(-1) + q, X(5), Y(-2.2) + q, k);
    p.rect(X(1.5), Y(-3.4), Math.round(4 * S), Math.round(2.6 * S), k);
    p.rect(X(2.5), Y(-4.4), Math.round(2 * S), Math.max(1, Math.round(1 * S)), '#d8283a');
    p.rect(X(6), Y(-2.4), Math.max(1, Math.round(1.5 * S)), Math.max(1, Math.round(1 * S)), wh);
    p.rect(X(-1.5), Y(-2.3), Math.round(3.2 * S), Math.max(1, Math.round(0.8 * S)), '#d8c090');
    wing(-22 * a, 0, wh, k);
    // keyline
    const d = p.buf.d, out = new Uint32Array(d), kl = p.c('#3c3c5c');
    for (let y = 0; y < Hd; y++) for (let x = 0; x < Wd; x++) {
      const i = y * Wd + x;
      if (d[i]) continue;
      if ((x > 0 && d[i - 1]) || (x < Wd - 1 && d[i + 1]) || (y > 0 && d[i - Wd]) || (y < Hd - 1 && d[i + Wd])) out[i] = kl;
    }
    d.set(out);
    return p.canvas();
  }

  PX.define('longzhong', {
    prewarm: 3.7,
    pixelH: 240,
    minW: 190,
    seed: 208,
    build(s) {
      const { w, h, st } = s;
      const tall = h > w * 0.9;
      const pad = 14;
      const W = w + pad * 2;
      const cx = pad + Math.round(w / 2);
      const X = (d, dT) => Math.round(cx + (tall ? (dT == null ? d * 0.45 : dT) : d));
      const G = tall ? h - 92 : h - 70; // ground line of the hermitage terrace
      st.pad = pad; st.G = G; st.tall = tall;

      /* ---------- sky ---------- */
      const sky = new K.Painter(W, G);
      K.skyBands(sky, 0, G, C.sky, { curve: 0.9 });
      const sunX = X(-92, -30), sunY = G - Math.min(tall ? 132 : 104, Math.round(G * 0.56));
      [[74, '#80779a'], [56, '#9688a4'], [42, '#b09aaa'], [32, '#d2b4b2']].forEach(([r, c]) => {
        sky.ellipse(sunX, sunY + r * 0.1, r * 1.3 + 2, r * 0.72 + 2, c, { pat: (xx, yy) => ((xx + yy) & 1) === 0 });
        sky.ellipse(sunX, sunY + r * 0.1, r * 1.3, r * 0.72, c);
      });
      sky.circle(sunX, sunY, 25, C.sun[1]);
      sky.circle(sunX, sunY, 17, C.sun[2]);
      sky.circle(sunX, sunY, 12, C.sun[3]);
      sky.circle(sunX - 1, sunY - 1, 8, C.sun[4]);
      st.sunX = sunX; st.sunY = sunY;
      st.sky = sky.canvas();
      // long stratus bars (sprites, so they can drift), lit on the side of the sun
      const strat = (bars, tones) => {
        const p = new K.Painter(220, 16);
        for (const [x, y, len, th] of bars) {
          p.ellipse(x, y, len, th, tones[2]);
          p.ellipse(x - 3, y - 0.6, len - 4, th * 0.75, tones[1]);
          p.ellipse(x - 8, y - 1, len * 0.6, Math.max(0.8, th * 0.4), tones[0]);
        }
        return p.canvas();
      };
      st.clouds = [
        { cv: strat([[60, 8, 50, 2.2], [120, 10, 40, 1.6], [150, 6, 30, 1.4]], C.strat), x: X(-180, -70), y: sunY - 6, v: 1.2 },
        { cv: strat([[70, 7, 60, 2.6], [150, 9, 44, 1.8]], C.stratHi), x: X(40, 0), y: tall ? 40 : 22, v: 0.8 },
        { cv: strat([[50, 9, 34, 1.6], [110, 6, 46, 2], [180, 9, 26, 1.2]], C.stratHi), x: X(220, 60), y: tall ? 92 : 50, v: 1.0 },
        { cv: strat([[80, 8, 54, 1.8], [160, 10, 30, 1.2]], C.strat), x: X(-40, -10), y: sunY + 18, v: 1.5 },
      ];

      /* ---------- far range: pale peaks in the haze, the sun sinking into them ---------- */
      const yF = G - (tall ? 46 : 42);
      const pf = new K.Painter(W, G + 10);
      const farPk = tall
        ? [[-104, 50, 22, 'dome'], [-70, 64, 22, 'column'], [-40, 52, 24, 'tier', 1], [-4, 80, 22, 'column'], [36, 64, 24, 'dome'], [72, 88, 22, 'tier', 1], [106, 58, 24, 'dome']]
        : [[-280, 52, 26, 'dome'], [-234, 70, 22, 'column'], [-188, 50, 28, 'tier', 1], [-146, 60, 24, 'dome'], [-100, 80, 22, 'column'], [-52, 58, 26, 'tier'], [4, 92, 24, 'column', 1], [60, 70, 26, 'dome'], [114, 88, 22, 'tier'], [170, 60, 28, 'dome', 1], [222, 78, 24, 'column'], [274, 56, 26, 'tier']];
      const kH = Math.min(1, (G - 16 - 30) / (tall ? 162 : 138));
      farPk.forEach(([dx, H, hw, p, f], i) => peak(pf, { x: cx + dx, H: H * Math.min(1, kH * 1.1), hw, p, f, cap: 0.1, ledges: 1, seed: 30 + i }, yF, C.far));
      K.mistBand(pf, yF - 20, G + 10, C.mist[3], { a: 2, f: 0.05 });
      K.mistBand(pf, yF - 9, G + 10, C.mist[0], { a: 1.5, f: 0.08, ph: 2 });
      st.far = pf.canvas();

      /* ---------- the massif: a monumental central peak above the hermitage ---------- */
      const yM = G - (tall ? 18 : 16);
      const pm = new K.Painter(W, G + 10);
      const massif = tall
        ? [[-80, 100, 40, 'tier', 0, 61], [84, 110, 40, 'column', 1, 62], [-30, 128, 34, 'twin', 1, 63], [16, 162, 64, 'main', 0, 64]]
        : [[-218, 70, 50, 'dome', 0, 61], [-142, 96, 48, 'tier', 0, 62], [222, 78, 52, 'dome', 1, 63], [144, 104, 50, 'column', 1, 64], [-70, 116, 44, 'twin', 1, 65], [26, 138, 92, 'main', 0, 66]];
      let mainPk = null;
      massif.forEach(([dx, H, hw, p, f, sd], i) => {
        const last = i === massif.length - 1;
        if (last) K.mistBand(pm, yM - 40, yM + 20, C.mist[3], { a: 3, f: 0.05, ph: 2 });
        const r = peak(pm, { x: cx + dx, H: H * kH, hw, p, f, seed: sd, glow: 0.36 }, yM, last ? C.massif : C.massifFar);
        if (last) mainPk = r;
      });
      // a thread of mist drawn across the waist of the great peak
      const wy = Math.round(yM - (tall ? 62 : 52));
      K.mistBand(pm, wy, wy + 4, C.mist[3], { a: 1.5, f: 0.09, ph: 2, clip: mainPk.m });
      K.mistBand(pm, wy + 2, wy + 5, C.mist[0], { a: 1, f: 0.13, ph: 5, clip: mainPk.m });
      // a cold forest: tiny bare trees along the crowns of the great peak
      const TR = PX.rng(71);
      for (let i = 0; i < (tall ? 14 : 24); i++) {
        const tx = Math.round(mainPk.sx + (TR() - 0.5) * (tall ? 100 : 160));
        const ty = mainPk.top[tx];
        if (ty >= yM - 30 || ty <= mainPk.sy + 3) continue;
        const th = 2 + Math.floor(TR() * 3);
        pm.rect(tx, ty - th, 1, th, '#3c3a54');
        pm.px(tx - 1, ty - th + 1, '#3c3a54'); pm.px(tx + 1, ty - th + 2, '#3c3a54');
        pm.px(tx, ty - th - 1, C.massif.snowHi);
      }
      K.mistBand(pm, yM - 14, G + 10, C.mist[0], { a: 2.5, f: 0.045, ph: 1 });
      K.mistBand(pm, yM - 5, G + 10, C.mist[1], { a: 1.5, f: 0.09, ph: 4 });
      st.massif = pm.canvas();

      /* ---------- near hills framing the gorge the stream comes out of: darker, rockier, wooded ---------- */
      const yH = G - 6;
      const ph = new K.Painter(W, G + 14);
      const hills = tall
        ? [[100, 40, 54, 'hill', 1], [-84, 54, 48, 'tier'], [-12, 30, 40, 'dome', 1]]
        : [[164, 40, 100, 'hill', 1], [-228, 46, 64, 'dome'], [-142, 60, 72, 'tier'], [-26, 34, 56, 'dome', 1]];
      hills.forEach(([dx, H, hw, p, f], i) => peak(ph, { x: cx + dx, H, hw, p, f, cap: 0.1, ledges: 2, rock: 2.6, seed: 90 + i, strokes: 60 }, yH, C.hill));
      const topOf = (x) => { let y = 0; while (y < ph.h && !ph.buf.d[y * W + x]) y++; return y; };
      // a dark wood of pines along the left crests, a few on the right
      const PR = PX.rng(66);
      const woods = tall ? [[-130, -40, 7], [40, 70, 12]] : [[-290, -84, 8], [40, 120, 14]];
      for (const [a, b, step] of woods) {
        for (let dx = a; dx < b; dx += step * (0.7 + PR() * 0.6)) {
          const x = Math.round(cx + dx), ty = topOf(x);
          if (ty > yH - 4) continue;
          snowPine(ph, x + Math.round((PR() - 0.5) * 4), ty + 3 + Math.floor(PR() * 5), Math.round(7 + PR() * 14), Math.floor(PR() * 99), C.pineHill, C.snowMid, { lean: (PR() - 0.5) * 0.7, tiers: 2 + Math.floor(PR() * 3), spread: 0.3 + PR() * 0.16, side: PR() > 0.5 ? 1 : -1, load: 0.6 + PR() * 0.4 });
        }
      }
      K.mistBand(ph, yH - 2, G + 14, C.mist[2], { a: 1, f: 0.1, ph: 3 });
      st.hills = ph.canvas();

      /* ---------- bamboo grove behind the hermitage (sways) ---------- */
      const gv = new K.Painter(W, G + 2);
      st.groveClumps = [];
      const gx0 = X(14, -8), gx1 = X(224, 104);
      const GR = PX.rng(17);
      // the grove's massed canopy, settled with snow
      const canopy = new K.Painter(W, G + 2);
      for (let x = gx0; x < gx1; x += 6) {
        const rel = (x - gx0) / (gx1 - gx0);
        const tp = G - (tall ? 46 : 52) - Math.round(Math.sin(rel * Math.PI) * (tall ? 16 : 24)) - GR() * 6;
        canopy.ellipse(x, tp + 10, 7 + GR() * 4, 8 + GR() * 3, C.bam.leaf[0]);
        canopy.ellipse(x - 2, tp + 9, 5 + GR() * 3, 6, C.bam.leaf[1]);
      }
      snowify(canopy, C.snowMid, { depth: 2, cap: true, noSpikes: true });
      blit(gv, canopy);
      let gi = 0;
      for (let x = gx0; x < gx1; x += 7 + Math.floor(GR() * 6), gi++) {
        const rel = (x - gx0) / (gx1 - gx0);
        const top = G - (tall ? 54 : 60) - Math.round(Math.sin(rel * Math.PI) * (tall ? 18 : 26)) - Math.floor(GR() * 10);
        const cl = bamboo(gv, x, G - 12, top, { pal: C.bam, th: GR() > 0.6 ? 2 : 1, bend: -4 + GR() * 3, seed: 100 + gi, seg: 6 + (gi % 3), phase: gi * 3, step: 12, twig: 4, leaf: 7, wd: 1.4, leaves: 5, bare: 0.42 });
        cl.forEach(([a, b]) => { clump(gv, a, b, 3, 1.4, C.snowMid); st.groveClumps.push([a, b]); });
      }
      st.grove = gv.canvas();

      /* ---------- the valley floor: snowbound fields stepping down to the frozen stream ---------- */
      const pg = new K.Painter(W, h + 2);
      const v = C.vale, sl = C.sun_;
      const edgeY = (x) => G - 13 + Math.sin(x * 0.031) * 2.5 + Math.sin(x * 0.083 + 1) * 1.5;
      const back = [];
      for (let x = -2; x <= W + 2; x += 2) back.push([x, edgeY(x)]);
      pg.poly([...back, [W + 2, h + 4], [-2, h + 4]], v.mid);
      pg.poly([...back, ...back.map(([x, y]) => [x, y + 3]).reverse()], v.hi);
      pg.poly([...back.map(([x, y]) => [x, y + 3]), ...back.map(([x, y]) => [x, y + 6]).reverse()], v.lit);
      for (const [y0, col] of [[G + 26, '#a6a6cc'], [G + 46, '#9c9cc6']]) pg.rect(0, y0, W, h, col, { pat: (xx, yy) => yy > y0 || ((xx + yy) & 1) });
      const scPts = tall
        ? [[X(0, -38), G - 12], [X(0, -28), G - 5], [X(0, -56), G + 8], [X(0, -30), G + 26], [X(0, 0), G + 46], [X(0, -36), G + 72], [X(0, -14), h + 6]]
        : [[X(-74), G - 12], [X(-60), G - 6], [X(-96), G + 4], [X(-62), G + 18], [X(-16), G + 32], [X(-58), G + 50], [X(-14), h + 6]];
      const path = K.spline(scPts, 12);
      const wAt = (y) => 1.5 + Math.max(0, y - (G - 12)) * (tall ? 0.22 : 0.3);
      const streamAt = (y) => { let best = path[0]; for (const p of path) if (Math.abs(p[1] - y) < Math.abs(best[1] - y)) best = p; return best[0]; };
      // field banks: a lit lip of snow, a shaded face below; stubble rows in some fields
      const bank = (xa, xb, y, sag, side) => {
        const ctl = side < 0 ? [[xa, y - 2], [xa + (xb - xa) * 0.55, y + sag * 0.5], [xb, y + sag * 1.8]] : [[xa, y + sag * 1.8], [xa + (xb - xa) * 0.45, y + sag * 0.5], [xb, y - 2]];
        const pts = K.spline(ctl, Math.max(16, Math.round((xb - xa) / 2)));
        for (let i = 1; i < pts.length; i++) {
          const [ax, ay] = pts[i - 1], [bx2, by2] = pts[i];
          pg.line(ax, ay - 1, bx2, by2 - 1, v.hi);
          pg.line(ax, ay, bx2, by2, v.sh);
          pg.line(ax, ay + 1, bx2, by2 + 1, v.deep);
        }
        return pts;
      };
      const leftBanks = tall ? [[G + 3, 3], [G + 15, 4], [G + 30, 5]] : [[G + 1, 3], [G + 11, 4], [G + 23, 5], [G + 38, 6]];
      leftBanks.forEach(([y, sag], i) => {
        const xb = streamAt(y) - wAt(y) - 4;
        const pts = bank(-2, xb, y, sag, -1);
      });
      const rightBanks = tall ? [[G + 20, 3], [G + 38, 4]] : [[G + 17, 3], [G + 31, 4], [G + 48, 5]];
      rightBanks.forEach(([y, sag], i) => {
        const xa = streamAt(y) + wAt(y) + 4;
        const pts = bank(xa, W + 2, y, sag, 1);
      });
      // frozen stream: a winding ribbon widening toward the viewer
      const Lb = path.map(([x, y]) => [x - wAt(y), y]), Rb = path.map(([x, y]) => [x + wAt(y), y]);
      const streamM = new Uint8Array(W * pg.h);
      pg.poly([...Lb.map(([x, y]) => [x - 2 - (y - G) * 0.04, y]), ...Rb.map(([x, y]) => [x + 2 + (y - G) * 0.04, y]).reverse()], v.deep);
      pg.poly([...Lb, ...Rb.slice().reverse()], C.ice[1], { rec: streamM });
      for (let i = 6; i < path.length - 1; i += 3) {
        const [px, py] = path[i];
        const ww = wAt(py);
        pg.rect(px - ww * 0.2, py, Math.max(1, ww * 0.8), 1, C.ice[0], { clip: streamM });
      }
      pg.poly([...Lb, ...Lb.map(([x, y]) => [x + 1 + wAt(y) * 0.3, y]).reverse()], C.ice[2], { clip: streamM });
      st.leads = [];
      [0.3, 0.6, 0.86].forEach((f, k) => {
        const i = Math.floor(path.length * f), [px, py] = path[i], ww = wAt(py);
        const lw = Math.max(2, ww * 0.55), lx = px + ww * 0.1;
        pg.ellipse(lx, py, lw, 1 + k * 0.5, C.ice[3], { clip: streamM });
        pg.rect(lx - lw * 0.6, py - 1, lw * 1.1, 1, C.ice[4], { clip: streamM });
        st.leads.push({ x: Math.round(lx), y: Math.round(py), w: Math.round(lw) });
      });
      Rb.forEach(([x, y]) => { pg.px(Math.round(x) + 1, Math.round(y), v.hi); pg.px(Math.round(x) + 2, Math.round(y), v.lit); });
      Lb.forEach(([x, y]) => { pg.px(Math.round(x) - 2, Math.round(y), v.sh); });
      // bare winter trees standing in the fields
      const trees = tall ? [[-80, G + 4, 26, 3], [70, G + 22, 22, 4]] : [[-196, G + 2, 34, 3], [-150, G + 12, 26, 7], [184, G + 20, 30, 4]];
      for (const [dx, gy, H, sd] of trees) bareTree(pg, X(dx, dx), gy, H, sd);


      // a distant treeline along the valley's back edge, its feet in a bank of mist
      const TL = PX.rng(42);
      const tlEnd = X(-6, -34);
      for (let x = -2; x < tlEnd; x += 3 + Math.floor(TL() * 5)) {
        if (TL() < 0.18) { x += 6; continue; }
        const sz = Math.round((5 + TL() * 12) * (TL() < 0.25 ? 1.4 : 1));
        const kind = TL();
        if (kind < 0.25) bareTree(pg, x, Math.round(edgeY(x)) + 3, sz + 4, Math.floor(TL() * 999), '#6a6684');
        else snowPine(pg, x + Math.round(TL() * 2), Math.round(edgeY(x)) + 2 + Math.floor(TL() * 3), sz, Math.floor(TL() * 999), kind < 0.6 ? C.pineFar : C.pineFar2, C.snowMid, { lean: (TL() - 0.5) * 0.6, tiers: 2 + Math.floor(TL() * 2), spread: 0.3 + TL() * 0.2, side: TL() > 0.5 ? 1 : -1, load: 0.5 + TL() * 0.4 });
      }
      pg.poly([...back.filter(([x]) => x < tlEnd + 8).map(([x, y]) => [x, y + 1 + Math.sin(x * 0.2)]), [tlEnd + 8, edgeY(tlEnd) + 5], [-2, edgeY(0) + 5]], v.hi);
      // the terrace the hermitage stands on: a dry-stone retaining bank, its top still in sunlight
      const tx0 = X(2, -26), tTop = G - 2, tBot = G + 9;
      const stn = C.stone;
      pg.poly([[tx0 - 8, tBot], [tx0, tTop], [W + 2, tTop], [W + 2, tBot]], stn.face);
      pg.poly([[tx0 - 8, tBot], [tx0, tTop], [tx0 + 5, tTop], [tx0 - 2, tBot]], stn.lit);
      const SR2 = PX.rng(5);
      for (let y = tTop + 2; y < tBot; y += 3) {
        pg.rect(tx0, y, W, 1, stn.mortar, { pat: (xx) => xx > tx0 + 4 - (y - tTop) * 0.8 });
        for (let x = tx0 + 4 + SR2() * 5; x < W; x += 4 + SR2() * 5) { pg.rect(x, y + 1, 1, 2, stn.mortar); if (SR2() > 0.6) pg.rect(x + 1, y + 1, 2, 1, stn.lit2); }
      }
      pg.rect(tx0 + 2, tBot - 1, W, 1, stn.dark);
      pg.rect(tx0, G - 16, W, 14, sl.lit);
      pg.rect(tx0, G - 16, W, 2, sl.mid);
      for (let x = tx0 - 1; x < W; x++) {
        const lump = Math.sin(x * 0.37) + Math.sin(x * 0.13 + 2) > 1 ? 1 : 0;
        pg.px(x, tTop, sl.hi);
        pg.px(x, tTop + 1, lump ? sl.mid : sl.sh);
        if (lump) pg.px(x, tTop + 2, sl.sh);
      }
      pg.poly([[tx0 - 9, tBot], [tx0 - 1, tTop], [tx0 + 1, tTop], [tx0 - 6, tBot]], sl.hi);
      pg.poly([[tx0 - 10, tBot + 1], [W + 2, tBot + 1], [W + 2, tBot + 3], [tx0 - 14, tBot + 4]], v.sh);

      // the hermitage compound
      const Lh = tall
        ? { hut: 24, hw: 54, wallH: 20, roofH: 17, side: 0, sw: 0, wall0: -16, wall1: 64, gate: 0, plum: -42, pine: 58, pineS: 44, plumS: 0.8 }
        : w < 440
          ? { hut: 66, hw: 80, wallH: 24, roofH: 21, side: 0, sw: 0, wall0: -4, wall1: 128, gate: 22, plum: -26, pine: 118, pineS: 58, plumS: 1.05 }
          : { hut: 96, hw: 88, wallH: 25, roofH: 22, side: 180, sw: 42, wall0: 14, wall1: 206, gate: 44, plum: -6, pine: 146, pineS: 62, plumS: 1.15 };
      const hc = cx + Lh.hut, gyH = G - 9;
      const shadow = (x0, x1, y, len, lift) => pg.poly([[x0, y], [x1, y], [x1 + len, y - lift], [x0 + len * 0.6, y - lift]], sl.sh);
      shadow(hc - Lh.hw / 2, hc + Lh.hw / 2 + 8, G - 4, 46, 4);
      shadow(cx + Lh.pine - 3, cx + Lh.pine + 3, G - 13, 40, 2);
      snowPine(pg, cx + Lh.pine, G - 13, Lh.pineS, 11, C.pine, C.snowMid, { lean: 0.25, tiers: 5, spread: 0.32 });
      const side = Lh.sw ? cottage(pg, cx + Lh.side, G - 11, { w: Lh.sw, wallH: Math.round(Lh.wallH * 0.7), roofH: Math.round(Lh.roofH * 0.7), over: 5, bays: 2, seed: 9, door: false }) : { windows: [] };
      const hut = cottage(pg, hc, gyH, { w: Lh.hw, wallH: Lh.wallH, roofH: Lh.roofH, over: 9, bays: 3, chimney: true, seed: 4, band: 4 });
      st.windows = [...side.windows, ...hut.windows];
      st.chim = hut.chim;
      if (Lh.sw) for (let i = 0; i < 5; i++) pg.rect(cx + Lh.side + Lh.sw / 2 - 2, G - 16 + i, 6, 1, i % 2 ? '#5a3e30' : '#7a5440');
      earthWall(pg, cx + Lh.wall0, cx + Lh.wall1, G - 1, 8, 6);
      for (const wd of hut.windows) if (!wd.door) { pg.rect(wd.x - 2, G - 12, wd.w + 4, 1, '#ffe8c4'); pg.rect(wd.x, G - 11, wd.w, 1, '#f6d6bc'); }
      gate(pg, cx + Lh.gate, G - 1, 13, 13);
      for (let x = cx + Lh.wall0 + 6; x < cx + Lh.wall1; x += 15) { pg.ellipse(x, G, 6, 1.6, sl.hi); pg.ellipse(x + 2, G + 0.5, 5, 1.2, sl.lit); }
      pg.ellipse(cx + Lh.plum + 8, G + 2, 12, 1.5, C.vale.sh);
      st.flowers = plumTree(pg, cx + Lh.plum, G + 1, Lh.plumS, -1, 31);
      pg.rect(cx + Lh.plum - 4, G, 8, 1, C.plum.bark); pg.rect(cx + Lh.plum - 3, G - 1, 6, 1, C.plum.bark);
      pg.rect(cx + Lh.plum - 5, G + 1, 10, 1, C.sun_.hi);
      for (let k = 0; k < 7; k++) pg.px(cx + Lh.plum - 10 + k * 4 + (k % 2), G + 2 + (k % 3), C.plum.bl[k % 2 ? 1 : 2]);
      // bridge across the stream
      let bi = Math.floor(path.length * 0.5), bestK = 1e9;
      for (let i = Math.floor(path.length * 0.42); i < path.length * 0.66; i++) {
        const k = Math.abs(path[i + 3][0] - path[i - 3][0]) / Math.max(1, path[i + 3][1] - path[i - 3][1]);
        if (k < bestK) { bestK = k; bi = i; }
      }
      const [bx, by] = path[bi];
      const bw2 = Math.round(wAt(by) + 7), bL = Math.round(bx - bw2), bR = Math.round(bx + bw2), bY = Math.round(by - 1);
      const arch = (x) => -Math.round(2.4 * Math.sin(Math.PI * Math.min(1, Math.max(0, (x - bL) / (bR - bL)))));
      pg.rect(bL + 3, bY + 4, bR - bL - 2, 2, '#7484ac', { clip: streamM });
      for (const px of [bL + 2, bR - 2]) pg.rect(px, bY + 1 + arch(px), 1, 6, '#2a1e22');
      for (let x = bL; x <= bR; x++) {
        const a2 = arch(x), t = (x - bL) / (bR - bL);
        // the far rail: posts and a top rail with a line of snow on it
        if ((x - bL) % 5 === 0) pg.rect(x, bY - 6 + a2, 1, 4, '#3a2a2a');
        pg.px(x, bY - 6 + a2, t < 0.45 ? '#fff4ea' : v.hi);
        pg.px(x, bY - 5 + a2, '#4a3430');
        // deck: snow on top, planks, dark underside
        pg.px(x, bY - 2 + a2, t < 0.45 ? '#fff4ea' : v.hi);
        pg.px(x, bY - 1 + a2, t < 0.6 ? v.hi : v.lit);
        pg.px(x, bY + a2, (x - bL) % 3 === 0 ? '#3a2a28' : '#6a4a3a');
        pg.px(x, bY + 1 + a2, (x - bL) % 3 === 0 ? '#3a2a28' : '#5a3e34');
        pg.px(x, bY + 2 + a2, '#2e2024');
      }
      pg.px(bL - 1, bY - 1, v.hi); pg.px(bR + 1, bY - 1, v.sh);
      // a trodden track: bridge → gate (someone has come visiting through the snow)
      const fp = K.spline([[bR, bY - 1], [bR + 14, bY - 4], [cx + Lh.gate - 20, G + 5], [cx + Lh.gate, G + 1]], 40);
      fp.forEach(([x, y]) => { pg.rect(Math.round(x) - 2, Math.round(y), 4, 1, '#a2a2ca'); pg.px(Math.round(x) - 2, Math.round(y), '#c4c2de'); });
      fp.forEach(([x, y], i) => { if (i % 3 === 0) pg.px(Math.round(x) + ((i / 3) % 2 ? 1 : -1), Math.round(y), v.deep); });

      /* ---------- 三顧茅廬: the route the brothers walk, the door, the wall they pass behind ---------- */
      {
        const gX = cx + Lh.gate, D = hut.door, dX = D.x + (D.w >> 1);
        const wp = [];
        for (let x = bL - 8; x < bL; x += 2) wp.push([x, bY - 1]);
        for (let x = bL; x <= bR; x++) wp.push([x, bY - 2 + arch(x)]);
        for (const [x, y] of fp) if (x >= wp[wp.length - 1][0] - 0.5) wp.push([x, y]);
        wp.push([gX, G + 1]);
        const iGate = wp.length - 1;
        // through the gate, then behind the wall across the terrace to the cottage door
        wp.push([gX + 1, G - 2], [gX + 7, G - 7], [dX - 8, G - 11], [dX, G - 12]);
        const cum = [0];
        for (let i = 1; i < wp.length; i++) cum.push(cum[i - 1] + Math.hypot(wp[i][0] - wp[i - 1][0], wp[i][1] - wp[i - 1][1]));
        const dGate = cum[iGate], dDoor = cum[cum.length - 1];
        const SP = 26, SP2 = 24; // walking speeds (px/s): hurrying up the track, then across the terrace
        const T = { arrive: 2.3 };
        const dStart = Math.max(20, dGate - T.arrive * SP);
        // the boy servant: pops up at the gate, runs to fetch his master and slides the door open
        T.boyUp = 1.2; T.boyRun = 1.95;
        const dBoy0 = dGate + 3, dBoy1 = Math.max(dBoy0 + 4, dDoor - 10);
        T.boyAt = T.boyRun + (dBoy1 - dBoy0) / 70;
        T.doorOpen = T.boyAt + 0.05; T.kmIn = T.doorOpen + 0.4; T.boyIn = T.kmIn + 1.2;
        T.bow = T.kmIn + 0.15; T.bowEnd = T.bow + 0.95; T.kmBow = T.bow + 0.45; T.fan = T.kmBow + 0.8;
        T.go = T.fan + 1;
        T.aside = T.go + Math.max(0, dDoor - 22 - dGate) / SP2;
        T.allIn = T.go + (dDoor - (dGate - 18)) / SP2;
        T.kmOut = T.allIn + 0.3; T.doorClose = T.allIn + 0.5;
        const P = Math.max(12.5, T.doorClose + 3.4);
        // the wall strip the figures on the terrace pass behind (everything but the gate's opening)
        const gl = gX - 6, gr = gl + 12;
        const wallL = cx + Lh.wall0 - 1, wallR = cx + Lh.wall1 + 2;
        // two horses and their groom wait at the near end of the bridge; a woodcutter crosses the far fields
        const hy = bY + 2;
        const horses = [];
        if (bL - 30 > pad + 2) horses.push({ x: bL - 24, y: hy, pal: 'dilu', ph: 0 });
        if (bL - 46 > pad - 4) horses.push({ x: bL - 40, y: hy + 3, pal: 'hare', ph: 1.3 });
        const wcY = G + 24;
        const wcL = Math.round(streamAt(wcY) + wAt(wcY) + 16), wcR = Math.min(W - 120, wcL + 150);
        st.ev = {
          wp, cum, dGate, dDoor, dStart, SP, SP2, T, P, dBoy0, dBoy1, D, dX, gX, G,
          strips: [[wallL, gl + 1], [gr - 1, wallR]].filter(([a, b]) => b > a),
          perch: { x: hut.x - Math.round(hut.rhw * 0.5), y: hut.ry + 1 }, roof: { l: hut.eL, r: hut.eR, y: hut.ry },
          horses, groom: horses.length ? { x: bL - 9, y: bY } : null,
          wood: wcR - wcL > 40 ? { l: wcL, r: wcR, y: wcY } : null,
          wins: hut.windows.filter((wd) => !wd.door),
          eave: { l: hut.eL, r: hut.eR, y: hut.top - 3 },
        };
        st.W = W;
        st.cast = {
          lb: sheet(BRO.lb, CAST.lb), gy: sheet(BRO.gy, CAST.gy), zf: sheet(BRO.zf, CAST.zf),
          km: sheet(KM, CAST.km), boy: sheet(BOY, CAST.boy), groom: sheet(BRO.lb, CAST.groom), wood: sheet(WOOD, CAST.wood),
          dilu: sheet(HORSE, CAST.dilu), hare: sheet(HORSE, CAST.hare), crane: PX.sprite(CRANE_SIT, C.crane),
        };
        // the pair of cranes that sweep across close to the viewer as the scene arrives
        const S = PX.clamp(h / 82, 1.3, 2);
        st.bigCrane = [1, 0.55, -0.2, -0.9, -0.45, 0.35].map((a) => bigCrane(a, S));
      }
      st.mid = pg.canvas();

      /* ---------- foreground: a dark snowy bank with bamboo at the left, an old pine on rocks at the right ---------- */
      const pf2 = new K.Painter(W, h + 2);
      const fgc = C.fg;
      const rockMass = (pts) => {
        // layered crescents: lit rock hugging the sunward top edge, then mid, then the deep body
        const m = new Uint8Array(W * pf2.h);
        pf2.poly(pts, fgc.rockLit, { rec: m });
        pf2.poly(pts.map(([x, y]) => [x + 5, y + 13]), fgc.rockMid, { clip: m });
        pf2.poly(pts.map(([x, y]) => [x + 10, y + 24]), fgc.rock, { clip: m });
        // a few cracks running down the face
        const CR = PX.rng(pts.length * 7);
        for (let k = 0; k < 7; k++) {
          const [sx0, sy0] = pts[Math.floor(CR() * (pts.length - 3))];
          let x = sx0 + 4, y = sy0 + 7;
          for (let q = 0; q < 6 + CR() * 8; q++) { pf2.px(Math.round(x), Math.round(y), '#10141f', { clip: m }); y += 1; x += CR() < 0.3 ? 1 : 0; }
        }
        return m;
      };
      const lbPts = tall
        ? K.spline([[-2, h - 50], [24, h - 48], [46, h - 40], [64, h - 28], [80, h - 14], [92, h + 4]], 6)
        : K.spline([[-2, h - 60], [40, h - 58], [80, h - 51], [112, h - 41], [142, h - 29], [166, h - 15], [180, h + 4]], 6);
      rockMass([...lbPts.map(([x, y]) => [x + pad, y]), [-2, h + 4]]);
      const rrPts = tall
        ? K.spline([[W + 2, h - 66], [W - 20, h - 62], [W - 34, h - 48], [W - 46, h - 32], [W - 56, h - 16], [W - 64, h + 4]], 6)
        : K.spline([[W + 2, h - 76], [W - 28, h - 73], [W - 56, h - 63], [W - 80, h - 50], [W - 102, h - 36], [W - 122, h - 20], [W - 138, h + 4]], 6);
      rockMass([...rrPts, [W + 2, h + 4]]);
      // faceted boulders, lit faces turned to the sun
      const boulder = (x, y, r) => {
        const m = new Uint8Array(W * pf2.h);
        pf2.poly([[x - r, y + r * 0.5], [x - r * 0.7, y - r * 0.4], [x - r * 0.1, y - r * 0.7], [x + r * 0.6, y - r * 0.5], [x + r, y + r * 0.1], [x + r * 0.8, y + r * 0.7], [x - r * 0.6, y + r * 0.8]], fgc.rockMid, { rec: m });
        pf2.poly([[x - r, y + r * 0.5], [x - r * 0.7, y - r * 0.4], [x - r * 0.1, y - r * 0.7], [x - r * 0.2, y + r * 0.2], [x - r * 0.6, y + r * 0.8]], fgc.rockLit, { clip: m });
        pf2.poly([[x + r * 0.3, y - r * 0.1], [x + r * 0.6, y - r * 0.5], [x + r, y + r * 0.1], [x + r * 0.8, y + r * 0.7], [x + r * 0.2, y + r * 0.8]], fgc.rock, { clip: m });
      };
      const bould = tall ? [[W - 42, h - 36, 9], [W - 22, h - 56, 7], [pad + 48, h - 30, 7], [pad + 18, h - 44, 6]] : [[W - 78, h - 42, 12], [W - 54, h - 54, 10], [W - 26, h - 66, 8], [pad + 100, h - 32, 9], [pad + 72, h - 46, 8], [pad + 30, h - 58, 7]];
      for (const [x, y, r] of bould) boulder(x, y, r);
      blanket(pf2, C.snowFg, { depth: 8, edge: '#121622' });
      // dry grass poking through the snow
      const GR2 = PX.rng(77);
      for (let i = 0; i < (tall ? 26 : 50); i++) {
        const onLeft = i % 2 === 0;
        const pts = onLeft ? lbPts.map(([x, y]) => [x + pad, y]) : rrPts;
        const [gx, gy] = pts[Math.floor(GR2() * (pts.length - 2))];
        const hh = 3 + Math.floor(GR2() * 6), lean = GR2() > 0.5 ? 1 : -1;
        for (let k = 0; k < hh; k++) pf2.px(Math.round(gx) + (k > hh * 0.6 ? lean : 0), Math.round(gy) - k + 2, k === hh - 1 ? '#8a7466' : '#2e2632');
      }
      if (tall) snowPine(pf2, W - 6, h - 62, 58, 23, C.pineFg, C.snowFg, { lean: -0.35, tiers: 5, spread: 0.24, load: 0.9, side: 1 });
      else snowPine(pf2, W - 30, h - 74, 86, 23, C.pineFg, C.snowFg, { lean: -0.55, tiers: 6, spread: 0.34, load: 0.9 });
      // boulders breaking the snowline, each with its own cap
      const rocks = new K.Painter(W, h + 2);
      const crag = (x, y, r) => {
        const m = new Uint8Array(W * rocks.h);
        rocks.poly([[x - r, y + r], [x - r * 0.8, y - r * 0.2], [x - r * 0.3, y - r * 0.8], [x + r * 0.4, y - r * 0.7], [x + r, y - r * 0.1], [x + r * 1.1, y + r]], '#383e58', { rec: m });
        rocks.poly([[x - r, y + r], [x - r * 0.8, y - r * 0.2], [x - r * 0.3, y - r * 0.8], [x - r * 0.1, y + r * 0.1], [x - r * 0.4, y + r]], '#5c6282', { clip: m });
        rocks.poly([[x + r * 0.45, y - r * 0.2], [x + r, y - r * 0.1], [x + r * 1.1, y + r], [x + r * 0.3, y + r]], '#1e2436', { clip: m });
        rocks.line(x - r * 0.1, y + r * 0.1, x - r * 0.3, y + r, '#14182a', { clip: m });
      };
      const crags = tall ? [[pad + 60, h - 34, 6], [W - 46, h - 40, 7]] : [[pad + 122, h - 36, 8], [pad + 98, h - 44, 6], [W - 104, h - 34, 9], [W - 82, h - 46, 7]];
      for (const [x, y, r] of crags) crag(x, y, r);
      snowify(rocks, C.snowFg, { depth: 3, cap: true, noSpikes: true });
      blit(pf2, rocks);
      st.fg = pf2.canvas();

      // foreground bamboo clump (sways)
      const fb = new K.Painter(W, h + 2);
      st.fgClumps = [];
      const culms = tall ? [[2, 2, -2], [9, 2, 3], [17, 1, 9]] : [[3, 3, -4], [12, 3, 2], [22, 2, 8], [33, 2, 16], [46, 1, 26], [58, 1, 36]];
      culms.forEach(([dx, th, bend], i) => {
        const cl = bamboo(fb, pad + dx, h - 46 + (i % 3) * 3, -10 - (i % 2) * 6, { pal: i % 3 === 2 ? C.bamFg2 : C.bamFg, th, bend, seed: 300 + i, seg: 12 + (i * 3) % 5, phase: i * 7, step: 10 + (i % 3) * 2, twig: 8 + (i % 2) * 3, leaf: (tall ? 9 : 13) + (i % 3) * 1.5, wd: tall ? 1.8 : 2.3, leaves: 5 + (i % 2), bare: 0.36 + (i % 3) * 0.05, side: i % 2 ? 1 : -1 });
        cl.forEach(([a, b], k) => { if ((k * 7 + i * 3) % 5 < 2) return; const r = 2.5 + ((k + i) % 3) * 1.1; clump(fb, a, b, r, 1.3 + r * 0.12, C.snowFg); st.fgClumps.push([a, b]); });
      });
      st.fgBam = fb.canvas();

      st.edge = PX.silhouette(w, { color: s.ground, base: 4, amp: 2, freq: 0.05, seed: 31, tufts: 0.07, tuftH: 5 });

      /* ---------- particles ---------- */
      const FR = PX.rng(808);
      const mk = (n, v0, v1, amp) => Array.from({ length: n }, () => ({ x: FR() * (w + 20), y: FR() * (h + 20), v: v0 + FR() * (v1 - v0), a: amp * (0.5 + FR()), f: 0.6 + FR() * 1.2, p: FR() * 6.28, s: FR() < 0.4 ? 1 : 2 }));
      const area = w * h;
      st.snow = [mk(Math.round(area / 420), 5, 9, 2), mk(Math.round(area / 1000), 10, 16, 3), mk(Math.round(area / 3400), 20, 30, 5)];
      st.smoke = new PX.Particles(40);
      st.puffs = new PX.Particles(360);
      st.petals = new PX.Particles(70);
      st.streaks = new PX.Particles(140);
      st.breath = new PX.Particles(40);
      st.spark = new PX.Particles(40);
      st.aval = new PX.Particles(560);
      st.powder = new PX.Particles(220);
      st.cranes = { x: w * 0.72, y: tall ? G - 156 : G - 118, v: 5 };
      st.craneCv = CRANE.map((rows) => PX.sprite(rows, C.crane));
      st.mist = (() => {
        const p = new K.Painter(W * 2, 10);
        K.mistBand(p, 3, 10, C.mist[3], { a: 2, f: 0.07 });
        return p.canvas();
      })();
    },

    frame(s, t, dt) {
      const { ctx, w, h, st } = s;
      const pad = st.pad, G = st.G, E = st.ev, T = E.T, CS = st.cast;
      const sc = s.scroll || 0;
      const par = (q) => Math.round(-pad - s.mx * pad * q);
      const rnd = Math.random;

      /* ---- the event clock: 三顧茅廬 plays on a loop of E.P s, anchored to the arrival (ph = -1 while waiting) ---- */
      const lt = s.lt;
      const loop = lt < 0 ? 0 : Math.floor(lt / E.P);
      const ph = lt < 0 ? -1 : lt - loop * E.P;
      const phPrev = ph < 0 ? -1 : ph - dt;
      const crossed = (x) => phPrev < x && ph >= x;
      const inP = (a, b) => ph >= a && ph < b;
      // a gust off the mountain greets the arrival: it whips snow off the bamboo and the roof, and strips the plum
      const gust = ph < 0 ? 0 : ph < 0.15 ? ph / 0.15 : Math.max(0, 1 - (ph - 0.15) / 1.6);
      const windD = lt < 0 ? 0 : (loop + PX.smooth(PX.clamp(ph / 1.75, 0, 1))) * 130;

      ctx.drawImage(st.sky, par(0.06), 0);
      PX.glow(ctx, st.sunX + par(0.06), st.sunY, 24, '#fff0d8', 0.2 + Math.sin(t * 0.6) * 0.05);
      for (const c of st.clouds) {
        const span = w + pad * 2 + c.cv.width + 60;
        const x = ((c.x - t * c.v) % span + span) % span - c.cv.width - 30;
        ctx.drawImage(c.cv, Math.round(x + par(0.1) + pad), c.y);
      }
      const snowLayer = (L, col, size, q) => {
        ctx.fillStyle = col;
        const off = -s.mx * pad * q;
        for (const f of L) {
          const y = ((f.y + t * f.v) % (h + 20)) - 10;
          const x = ((f.x - t * f.v * 0.35 - windD * f.v / 12 + Math.sin(t * f.f + f.p) * f.a + off) % (w + 20) + (w + 20)) % (w + 20) - 10;
          const sz = size > 1 ? f.s : 1;
          ctx.fillRect(Math.round(x), Math.round(y), sz, sz);
        }
      };
      ctx.drawImage(st.far, par(0.18), Math.round(sc * 6));
      ctx.globalAlpha = 0.5;
      snowLayer(st.snow[0], '#eceaf6', 1, 0.2);
      ctx.globalAlpha = 1;
      // a pair of cranes crossing slowly before the massif
      const cr = st.cranes;
      cr.x -= cr.v * dt;
      if (cr.x < -70) { cr.x = w + 50; cr.y = (st.tall ? G - 166 : G - 124) + Math.random() * 24; }
      for (let i = 0; i < 2; i++) {
        const fr = Math.floor(t * 2.2 + i * 1.3) % 4;
        const cv = st.craneCv[fr === 3 ? 1 : fr];
        ctx.drawImage(cv, Math.round(cr.x + i * 24 + par(0.3) + pad), Math.round(cr.y + i * 8 + Math.sin(t * 0.8 + i) * 2));
      }
      ctx.drawImage(st.massif, par(0.3), Math.round(sc * 4));
      ctx.globalAlpha = 0.45;
      const mo = Math.round((t * 2) % (st.mist.width / 2));
      ctx.drawImage(st.mist, -mo, G - 42 + Math.round(sc * 4));
      ctx.globalAlpha = 1;
      ctx.drawImage(st.hills, par(0.45), Math.round(sc * 2));
      ctx.globalAlpha = 0.85;
      snowLayer(st.snow[1], '#f6f6fc', 1, 0.5);
      ctx.globalAlpha = 1;
      const gx = par(0.6), ox = gx;
      const flutter = Math.sin(t * 11) * gust;
      swayDraw(ctx, st.grove, gx, 0, G - 12, 1.4, t, 0.5, 3, -gust * 6 + flutter);
      ctx.drawImage(st.mid, gx, 0);
      for (let i = 0; i < st.windows.length; i++) {
        const wd = st.windows[i];
        const fl = Math.sin(t * 3.1 + i * 2.3) * 0.5 + Math.sin(t * 7.7 + i) * 0.3;
        if (fl > 0.35) { ctx.fillStyle = 'rgba(255,236,170,0.5)'; ctx.fillRect(wd.x + gx, wd.y, wd.w, wd.h); }
        else if (fl < -0.45) { ctx.fillStyle = 'rgba(140,60,20,0.22)'; ctx.fillRect(wd.x + gx, wd.y, wd.w, wd.h); }
        if (!wd.door) PX.glow(ctx, wd.x + gx + (wd.w >> 1), wd.y + (wd.h >> 1), 8, '#ffb460', 0.16 + fl * 0.05);
      }

      /* ===================== 三顧茅廬 · the third visit ===================== */
      const D = E.D;
      const at = (d) => {
        const wp = E.wp, cum = E.cum;
        d = PX.clamp(d, 0, cum[cum.length - 1]);
        let i = 1;
        while (i < cum.length - 1 && cum[i] < d) i++;
        const a = wp[i - 1], b = wp[i], f = (d - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]);
        return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
      };
      // sprites: [facing as drawn, mirrored]; anchor = bottom-centre (feet)
      const fig = (sp, fr, flip, x, y) => {
        const cv = sp[fr][flip ? 1 : 0];
        ctx.drawImage(cv, Math.round(x) + ox - (cv.width >> 1), Math.round(y) - cv.height + 1);
      };
      const shade = (x, y, n) => {
        ctx.fillStyle = 'rgba(64,66,128,0.4)';
        ctx.fillRect(Math.round(x) + ox - 2, Math.round(y), n, 1);
        ctx.fillStyle = 'rgba(64,66,128,0.2)';
        ctx.fillRect(Math.round(x) + ox - 2 + n, Math.round(y), 3, 1);
      };
      const breathe = (x, y, dir, n = 1) => {
        for (let k = 0; k < n; k++) st.breath.add({ x: x + ox, y, vx: dir * (3 + rnd() * 4) - gust * 20, vy: -3 - rnd() * 3, life: 0.8 + rnd() * 0.6, max: 1.4 });
      };

      // once the door shuts, the talk by lamplight (the Longzhong Plan): shadows on the window paper,
      // Liu Bei leaning in at the left window, Zhuge Liang and his fan at the right
      if (E.wins.length >= 2 && ph > T.doorClose + 0.3) {
        ctx.fillStyle = 'rgba(58,22,10,0.78)';
        const sil = (wd, face, fan) => {
          const hx = wd.x + ox + Math.round(wd.w * (face > 0 ? 0.35 : 0.65)), hy = wd.y + Math.max(1, wd.h - 7);
          const lean = face > 0 ? Math.round(Math.sin(t * 1.3) * 0.6 + 0.4) : 0;
          ctx.fillRect(hx - 1 + lean, hy, 3, 3); ctx.fillRect(hx + lean, hy - 1, 1, 1);
          ctx.fillRect(hx - 3, hy + 3, 6, wd.y + wd.h - hy - 3);
          if (fan) { const fy = hy + (Math.floor(t * 2.6) % 2 ? -1 : 1); ctx.fillRect(hx + face * 3, fy, 2, 3); ctx.fillRect(hx + face * 2, fy + 3, 1, 2); }
        };
        sil(E.wins[0], 1, false);
        sil(E.wins[E.wins.length - 1], -1, true);
      }

      // the cottage door slides open on lamplight, then shuts again once everyone is inside
      const open = ph < 0 ? 0 : PX.clamp((ph - T.doorOpen) / 0.45, 0, 1) - PX.clamp((ph - T.doorClose) / 0.5, 0, 1);
      const gapW = Math.round(open * D.w);
      const gapX = D.x + ((D.w - gapW) >> 1);
      if (gapW > 0) {
        const x0 = gapX + ox;
        ctx.fillStyle = '#ffc664'; ctx.fillRect(x0, D.y, gapW, D.h);
        ctx.fillStyle = '#e08a3c'; ctx.fillRect(x0, D.y, gapW, 3);
        ctx.fillStyle = '#f2a84e'; ctx.fillRect(x0, D.y + 3, gapW, 2);
        ctx.fillStyle = '#fff0bc'; ctx.fillRect(x0, D.y + D.h - 3, gapW, 3);
        // a scroll painting on the back wall and an oil lamp on a low table
        const lx = E.dX + ox - 6;
        if (lx - 1 >= x0 && lx + 3 <= x0 + gapW) {
          ctx.fillStyle = '#5a3424'; ctx.fillRect(lx - 1, D.y + D.h - 6, 5, 1); ctx.fillRect(lx, D.y + D.h - 5, 1, 2); ctx.fillRect(lx + 2, D.y + D.h - 5, 1, 2);
          ctx.fillStyle = '#fffbe8'; ctx.fillRect(lx + 1, D.y + D.h - 9, 1, 3);
          ctx.fillStyle = '#ffffff'; ctx.fillRect(lx + 1, D.y + D.h - 10, 1, 1);
        }
        const px0 = E.dX + ox + 4;
        if (px0 >= x0 && px0 + 3 <= x0 + gapW) {
          ctx.fillStyle = '#c08a4a'; ctx.fillRect(px0, D.y + 4, 4, 8);
          ctx.fillStyle = '#fff4d8'; ctx.fillRect(px0 + 1, D.y + 5, 2, 6);
          ctx.fillStyle = '#6a5a6a'; ctx.fillRect(px0 + 1, D.y + 7, 2, 1); ctx.fillRect(px0 + 2, D.y + 8, 1, 2);
        }
        ctx.fillStyle = '#7a5440';
        ctx.fillRect(x0 - 1, D.y, 1, D.h); ctx.fillRect(x0 + gapW, D.y, 1, D.h);
        PX.glow(ctx, E.dX + ox, D.y + Math.round(D.h * 0.6), Math.round(10 + 12 * open), '#ffb460', 0.45 * open);
      }

      // the crane on the ridge, startled into the air when the door opens
      {
        const pr = E.perch, cv0 = CS.crane;
        if (ph < T.doorOpen) {
          const bob = Math.sin(t * 1.3) > 0.85 ? 1 : 0;
          ctx.drawImage(cv0, 0, 0, cv0.width, 4, pr.x + ox - 4, pr.y - cv0.height + 1 + bob, cv0.width, 4);
          ctx.drawImage(cv0, 0, 4, cv0.width, cv0.height - 4, pr.x + ox - 4, pr.y - cv0.height + 5, cv0.width, cv0.height - 4);
        } else {
          const u = ph - T.doorOpen;
          const x = pr.x - 12 * u - 14 * u * u, y = pr.y - 6 - 16 * u - 3 * u * u;
          if (x + ox > -24 && y > -12) {
            const fr = Math.floor(u * (u < 0.8 ? 10 : 6)) % 4;
            ctx.drawImage(st.craneCv[fr === 3 ? 1 : fr], Math.round(x + ox - 9), Math.round(y - 5));
          }
        }
      }

      // the three brothers: up the track to the gate, bows, then through the gate and across the terrace to the door
      const bros = [];
      for (let i = 0; i < 3; i++) {
        const id = ['lb', 'gy', 'zf'][i];
        const off = i * 9, dS = E.dStart - off, dG = E.dGate - off;
        let d = dS, fr = 'stand', jig = 0;
        if (ph >= 0 && ph < T.arrive) { d = dS + (dG - dS) * (ph / T.arrive); fr = 'walk'; }
        else if (ph >= T.arrive && ph < T.go) {
          d = dG;
          const b0 = T.bow + (i === 2 ? 0.4 : i * 0.12), b1 = T.bowEnd - (i === 2 ? 0.2 : 0);
          if (ph >= b0 && ph < b1) fr = 'bow';
          else if (i === 2 && (ph < T.bow + 0.4 || ph > T.fan + 0.3)) {
            // Zhang Fei cannot stand still: he stamps in the snow and rattles his spear
            const st2 = Math.floor(ph * 7) % 2;
            fr = st2 ? 'walk1' : 'walk2'; jig = st2;
            if (crossed(T.arrive + 0.3) || crossed(T.fan + 0.6)) breathe(at(d)[0] + 3, at(d)[1] - 9, 1, 3);
          }
        } else if (ph >= T.go) {
          d = dG + (ph - T.go) * E.SP2;
          fr = 'walk';
          if (d >= E.dDoor) continue;
        }
        if (fr === 'walk') fr = ['walk1', 'stand', 'walk2', 'stand'][Math.floor(d / 3.5) % 4];
        // they line up abreast on the snowy lip before the gate (whatever the track's slope), and file in from there
        const Lx = E.gX - off, Ly = E.G + 1;
        let x, y;
        if (ph >= T.go && d < E.dGate) { x = E.gX - (E.dGate - d); y = Ly; }
        else if (ph >= T.arrive && ph < T.go) { x = Lx; y = Ly; }
        else {
          [x, y] = at(d);
          const k = ph < 0 || ph >= T.arrive ? 0 : PX.smooth(PX.clamp((ph - (T.arrive - 0.7)) / 0.7, 0, 1));
          x += (Lx - x) * k; y += (Ly - y) * k;
        }
        bros.push({ id, i, d, x, y, fr, jig, back: d > E.dGate + 0.5 });
      }
      const weapon = (b) => {
        if (b.i === 0) return;
        const x = Math.round(b.x) + ox + 3, fy = Math.round(b.y) - b.jig;
        if (b.i === 1) { // the Green Dragon Crescent Blade
          const top = fy - 18;
          ctx.fillStyle = '#6a4630'; ctx.fillRect(x, top + 2, 1, 16);
          ctx.fillStyle = '#eef2fa'; ctx.fillRect(x + 1, top, 1, 6); ctx.fillRect(x + 2, top + 1, 1, 4); ctx.fillRect(x, top + 1, 1, 1);
          ctx.fillStyle = '#8a98b8'; ctx.fillRect(x + 3, top + 2, 1, 2); ctx.fillRect(x + 2, top + 5, 1, 1);
          ctx.fillStyle = '#d02a3a'; ctx.fillRect(x - 1, top + 5, 1, 3);
        } else { // the eighteen-foot serpent spear
          const top = fy - 19;
          ctx.fillStyle = '#4a3426'; ctx.fillRect(x, top + 4, 1, 15);
          ctx.fillStyle = '#e4eaf4'; ctx.fillRect(x, top, 1, 1); ctx.fillRect(x + 1, top + 1, 1, 1); ctx.fillRect(x, top + 2, 1, 1); ctx.fillRect(x - 1, top + 3, 1, 1);
          ctx.fillStyle = '#d02a3a'; ctx.fillRect(x - 1, top + 4, 1, 2); ctx.fillRect(x + 1, top + 4, 1, 2);
        }
      };

      // Zhuge Liang: steps into the lit doorway, bows, beckons with his feather fan, stands aside to let them in
      let km = null;
      if (ph >= T.kmIn && ph < T.kmOut) {
        const u = PX.clamp((ph - T.kmIn) / 0.35, 0, 1), v2 = PX.clamp((ph - T.aside) / 0.4, 0, 1);
        const x = E.dX + Math.round((1 - u) * (D.w >> 1) + v2 * Math.max(2, (D.w >> 1) - 5));
        let fr = 'stand';
        if (u < 1 || (v2 > 0 && v2 < 1)) fr = Math.floor(ph * 8) % 2 ? 'walk1' : 'walk2';
        else if (inP(T.kmBow, T.kmBow + 0.8)) fr = 'bow';
        else if (inP(T.fan, T.go + 0.4)) fr = Math.floor((ph - T.fan) / 0.18) % 2 ? 'stand' : 'fan';
        else if (Math.floor(ph * 1.5) % 4 === 0) fr = 'fan';
        km = { x, y: D.y + D.h - 1, fr };
      }
      // the boy servant: pops up at the gate, bows, races off to fetch his master and slides the door open
      let boy = null;
      if (ph >= T.boyUp && ph < T.boyIn) {
        if (ph < T.boyRun) boy = { x: E.gX + 1, y: E.G - 2, fr: inP(T.boyUp + 0.3, T.boyUp + 0.6) ? 'bow' : 'stand', flip: true };
        else {
          const dd = Math.min(E.dBoy1, E.dBoy0 + (ph - T.boyRun) * 70);
          const [x, y] = at(dd);
          const running = dd < E.dBoy1;
          boy = { x, y, fr: running ? (Math.floor(ph * 12) % 2 ? 'run1' : 'run2') : 'stand', flip: !running && ph > T.kmIn };
        }
      }

      if (km && gapW > 0) {
        ctx.save();
        ctx.beginPath(); ctx.rect(gapX + ox, D.y, gapW, D.h); ctx.clip();
        fig(CS.km, km.fr, true, km.x, km.y);
        ctx.restore();
      }
      if (boy) fig(CS.boy, boy.fr, boy.flip, boy.x, boy.y);
      const back = bros.filter((b) => b.back).sort((a, b) => b.d - a.d);
      for (const b of back) { fig(CS[b.id], b.fr, false, b.x, b.y - b.jig); weapon(b); }
      // the door slams open and the whole snow load avalanches off the front eave
      if (ph >= T.doorOpen && ph < T.doorOpen + 0.4) {
        const ev = E.eave, n = Math.round((520 * dt) / 0.4);
        for (let k = 0; k < n; k++) st.aval.add({ x: ev.l - 2 + rnd() * (ev.r - ev.l + 4), y: ev.y - rnd() * 6, vx: -4 + rnd() * 8, vy: 2 + rnd() * 18, life: 2, max: 2, sz: 2 + Math.floor(rnd() * 2.5) });
        // the slab breaking off the eave throws up a burst of powder at roof height
        for (let k = 0; k < n / 6; k++) st.powder.add({ x: ev.l + rnd() * (ev.r - ev.l), y: ev.y - 2 - rnd() * 6, vx: (rnd() - 0.5) * 30, vy: -6 - rnd() * 10, life: 0.8 + rnd() * 0.8, max: 1.6 });
      }
      if (st.aval.p.length) {
        st.aval.step(dt, (q) => {
          q.vy += 170 * dt;
          if (q.y >= E.G - 12) { q.life = 0; if (rnd() < 0.55) st.powder.add({ x: q.x, y: E.G - 13 - rnd() * 3, vx: (rnd() - 0.5) * 50, vy: -5 - rnd() * 12, life: 1 + rnd() * 1.2, max: 2.2 }); }
        });
        for (const q of st.aval.p) { ctx.fillStyle = q.sz > 2 ? '#fbf8fc' : q.sz > 1 ? '#eceaf6' : '#d4d4ea'; ctx.fillRect(Math.round(q.x) + ox, Math.round(q.y), q.sz, q.sz + 1); }
      }
      // whoever is on the terrace passes behind the wall: paint the wall back over their legs
      if (km || boy || back.length || st.aval.p.length) for (const [a, b] of E.strips) ctx.drawImage(st.mid, a, E.G - 12, b - a + 1, 12, a + ox, E.G - 12, b - a + 1, 12);
      if (open > 0) {
        // lamplight across the snow on the wall's coping
        ctx.fillStyle = `rgba(255,214,150,${(0.6 * open).toFixed(2)})`;
        ctx.fillRect(D.x + ox - 3, E.G - 12, D.w + 6, 2);
        ctx.fillStyle = `rgba(255,214,150,${(0.3 * open).toFixed(2)})`;
        ctx.fillRect(D.x + ox - 8, E.G - 12, 5, 1); ctx.fillRect(D.x + ox + D.w + 3, E.G - 12, 6, 1);
      }

      // the powder cloud billows up over the wall and slowly clears from the lit doorway
      if (st.powder.p.length) {
        st.powder.step(dt, (q) => { q.vx *= 1 - dt * 2; q.vy *= 1 - dt * 1.5; });
        for (const q of st.powder.p) {
          const age = 1 - q.life / q.max;
          ctx.fillStyle = `rgba(242,240,250,${age < 0.35 ? 0.85 : age < 0.7 ? 0.55 : 0.28})`;
          PX.disc(ctx, q.x + ox, q.y, 1 + Math.round(age * 5));
        }
      }

      // fresh footprints behind the brothers on the trodden track
      if (ph > 0) {
        const walked = Math.min(1, ph / T.arrive);
        ctx.fillStyle = '#6e70a6';
        for (let d = E.dStart - 18; d <= E.dGate; d += 3) {
          let on = false;
          for (let i = 0; i < 3 && !on; i++) { const dS = E.dStart - 9 * i, dG = E.dGate - 9 * i; on = d >= dS && d <= dS + (dG - dS) * walked - 2; }
          if (!on) continue;
          const [x, y] = at(d), j = Math.round(d / 3);
          ctx.fillRect(Math.round(x) + ox + (j % 2 ? 1 : -1), Math.round(y), 1, 1);
        }
      }

      // everything standing in the open snow, drawn back to front
      const front = [];
      if (E.groom) {
        const g = E.groom;
        front.push([g.y, () => {
          shade(g.x, g.y, 6);
          fig(CS.groom, Math.floor(t * 2.5) % 5 === 0 ? 'walk2' : 'stand', true, g.x, g.y);
        }]);
        if (rnd() < dt * 0.5) breathe(g.x - 4, g.y - 9, -1);
        for (const hz of E.horses) {
          front.push([hz.y, () => {
            const toss = gust > 0.45 ? Math.floor(t * 7 + hz.ph) % 2 : Math.sin(t * 0.7 + hz.ph * 3) > 0.9 ? 1 : 0;
            shade(hz.x - 2, hz.y, 12);
            fig(CS[hz.pal], toss ? 'b' : 'a', true, hz.x, hz.y);
            ctx.fillStyle = '#3a2a26';
            const mx = hz.x + 6, my = hz.y - 6 + toss, gx2 = g.x - 3, gy2 = g.y - 5;
            const n = Math.max(1, Math.abs(gx2 - mx));
            for (let k = 0; k <= n; k++) { const f = k / n; ctx.fillRect(Math.round(mx + (gx2 - mx) * f) + ox, Math.round(my + (gy2 - my) * f + Math.sin(f * Math.PI) * 1.5), 1, 1); }
          }]);
          if (rnd() < dt * 0.35 || (crossed(0.35 + hz.ph * 0.1))) breathe(hz.x + 7, hz.y - 7, 1, gust > 0.3 ? 4 : 2);
        }
      }
      if (E.wood) {
        const wd = E.wood, span = wd.r - wd.l, u = (t * 4) % (2 * span);
        const x = u < span ? wd.r - u : wd.l + (u - span), left = u < span;
        front.push([wd.y, () => {
          shade(x, wd.y, 8);
          fig(CS.wood, Math.floor(u / 3) % 2 ? 'walk1' : 'walk2', left, x, wd.y);
        }]);
        if (rnd() < dt * 0.6) breathe(x + (left ? -2 : 2), wd.y - 8, left ? -1 : 1);
      }
      for (const b of bros) if (!b.back) front.push([b.y, () => {
        shade(b.x, b.y, 7);
        fig(CS[b.id], b.fr, false, b.x, b.y - b.jig);
        weapon(b);
      }]);
      front.sort((a, b) => a[0] - b[0]);
      for (const [, fn] of front) fn();

      // a twinkle of light in the snow while the door stands open, and a burst when the master appears
      if (crossed(T.kmIn)) for (let k = 0; k < 14; k++) st.spark.add({ x: D.x - 14 + rnd() * (D.w + 28), y: E.G - 14 + rnd() * 6, vx: 0, vy: -2, life: 0.4 + rnd() * 0.8, max: 1.2 });
      if (open > 0.5 && rnd() < dt * 7) st.spark.add({ x: D.x - 18 + rnd() * (D.w + 36), y: E.G - 13 + rnd() * 3, vx: 0, vy: 0, life: 0.7, max: 0.7 });
      if (ph > 0 && ph < T.arrive && rnd() < dt * 4) { const [x, y] = at(E.dStart + (E.dGate - E.dStart) * (ph / T.arrive) - 2 - rnd() * 22); st.spark.add({ x: x + (rnd() - 0.5) * 6, y: y + 1, vx: 0, vy: 0, life: 0.6, max: 0.6 }); }

      for (let i = 0; i < st.leads.length; i++) {
        const ld = st.leads[i];
        const k = (t * 0.5 + i * 0.37) % 1;
        ctx.fillStyle = 'rgba(214,228,255,0.85)';
        ctx.fillRect(Math.round(ld.x - ld.w + k * ld.w * 2) + gx, ld.y, 2, 1);
      }
      if (st.chim) {
        if (Math.random() < dt * (open > 0 ? 11 : 5)) st.smoke.add({ x: st.chim.x, y: st.chim.y, vx: -1.5 - gust * 14, vy: -6 - Math.random() * 2, life: 7, max: 7 });
        st.smoke.step(dt, (q) => { q.vx -= dt * 1.1; q.vy *= 1 - dt * 0.08; });
        st.smoke.p.sort((a2, b2) => b2.life - a2.life);
        for (const q of st.smoke.p) {
          const age = 1 - q.life / q.max;
          const r = 1 + age * 3.5;
          const x = q.x + gx + Math.sin(t * 1.2 + q.max * 3 + age * 4) * age * 2;
          const a = age < 0.35 ? 0.8 : age < 0.65 ? 0.5 : 0.25;
          ctx.fillStyle = `rgba(160,154,184,${a})`;
          PX.disc(ctx, Math.round(x) + 1, Math.round(q.y) + 1, Math.round(r));
          ctx.fillStyle = `rgba(224,216,228,${a})`;
          PX.disc(ctx, Math.round(x), Math.round(q.y), Math.round(r));
        }
      }
      if (st.flowers.length) {
        if (Math.random() < dt * 0.8) {
          const [px0, py0] = st.flowers[Math.floor(Math.random() * st.flowers.length)];
          st.petals.add({ x: px0, y: py0, vx: -4 - Math.random() * 4, vy: 4 + Math.random() * 3, life: 8, max: 8, p: Math.random() * 6 });
        }
        // the gust strips the plum: a red flurry streams off downwind
        if (gust > 0.3 && ph < 1.2) for (let k = 0; k < 3; k++) if (rnd() < dt * 30) {
          const [px0, py0] = st.flowers[Math.floor(rnd() * st.flowers.length)];
          st.petals.add({ x: px0, y: py0, vx: -16 - rnd() * 22, vy: 2 + rnd() * 8, life: 6, max: 6, p: rnd() * 6 });
        }
      }
      st.petals.step(dt, (q) => { if (q.y > h) q.life = 0; q.vx += (-gust * 30 - q.vx) * dt * 0.3; });
      for (const q of st.petals.p) {
        ctx.fillStyle = Math.sin(t * 5 + q.p) > 0 ? C.plum.bl[2] : C.plum.bl[1];
        ctx.fillRect(Math.round(q.x + Math.sin(t * 2 + q.p) * 2) + gx, Math.round(q.y), 1, 1);
      }
      const fx = Math.round(-pad - s.mx * pad * 0.9), fyy = Math.round(-sc * 6);
      const puff = (src, ox2, oy, n) => {
        const [px0, py0] = src[Math.floor(Math.random() * src.length)];
        for (let k = 0; k < n; k++) st.puffs.add({ x: px0 + ox2 + (Math.random() - 0.5) * 4, y: py0 + oy, vx: (Math.random() - 0.5) * 6, vy: Math.random() * 4, life: 1.4 + Math.random(), max: 2.4, big: k < 2 });
      };
      if (st.groveClumps.length && Math.random() < dt * 0.35) puff(st.groveClumps, gx, 0, 6);
      if (st.fgClumps.length && Math.random() < dt * 0.3) puff(st.fgClumps, fx, fyy, 10);
      // the gust front sweeps right to left: every laden clump it passes dumps its snow
      if (ph >= 0 && ph < 1.4) {
        const front2 = (p) => st.W + 10 - ((p - 0.05) / 1.1) * (st.W + 40);
        const a = front2(ph), b = front2(Math.max(0, phPrev));
        const dump = (list, ox2, oy, n, big) => {
          for (let i = 0; i < list.length; i++) {
            const [px0, py0] = list[i];
            if (px0 <= a || px0 > b) continue;
            for (let k = 0; k < n; k++) st.puffs.add({ x: px0 + ox2 + (rnd() - 0.5) * 5, y: py0 + oy + (rnd() - 0.5) * 2, vx: -8 - rnd() * 24, vy: -3 + rnd() * 5, life: 1 + rnd() * 0.9, max: 1.9, big: k < big });
          }
        };
        dump(st.groveClumps, gx, 0, 10, 4);
        dump(st.fgClumps, fx, fyy, 16, 6);
        // ground drift: loose snow skating across the fields
        if (gust > 0.2) for (let k = 0; k < 4; k++) if (rnd() < dt * 30 * gust) st.puffs.add({ x: rnd() * (w + 60), y: G - 4 + rnd() * (h - G - 6), vx: -70 - rnd() * 60, vy: -1 - rnd() * 2, life: 0.6 + rnd() * 0.6, max: 1.2, big: false, g: 2 });
        // spindrift torn off the cottage ridge
        if (gust > 0.35) for (let k = 0; k < 3; k++) if (rnd() < dt * 18) st.puffs.add({ x: E.roof.l + rnd() * (E.roof.r - E.roof.l) + gx, y: E.roof.y - 1 + rnd() * 3, vx: -30 - rnd() * 30, vy: -6 + rnd() * 4, life: 0.7 + rnd() * 0.5, max: 1.2, big: false });
      }
      st.puffs.step(dt, (q) => { q.vy += (q.g == null ? 40 : q.g) * dt; q.vx *= 1 - dt; });
      for (const q of st.puffs.p) {
        const a = Math.min(1, q.life / 0.8);
        ctx.fillStyle = `rgba(236,236,248,${a.toFixed(2)})`;
        if (q.big && q.life > q.max - 0.6) PX.disc(ctx, q.x, q.y, 1.5);
        ctx.fillRect(Math.round(q.x), Math.round(q.y), 1, 1);
      }
      st.breath.step(dt, (q) => { q.vx *= 1 - dt * 2; });
      for (const q of st.breath.p) {
        const a = q.life / q.max;
        ctx.fillStyle = `rgba(240,240,252,${(a > 0.6 ? 0.8 : a > 0.3 ? 0.5 : 0.25)})`;
        ctx.fillRect(Math.round(q.x), Math.round(q.y), a > 0.5 ? 1 : 2, 1);
      }
      st.spark.step(dt);
      for (const q of st.spark.p) {
        const a = q.life / q.max, x = Math.round(q.x) + gx, y = Math.round(q.y);
        ctx.fillStyle = '#fffbe8';
        ctx.fillRect(x, y, 1, 1);
        if (a > 0.3 && a < 0.75) {
          ctx.fillStyle = 'rgba(255,226,160,0.8)';
          ctx.fillRect(x - 1, y, 1, 1); ctx.fillRect(x + 1, y, 1, 1); ctx.fillRect(x, y - 1, 1, 1); ctx.fillRect(x, y + 1, 1, 1);
        }
      }

      // as the master appears the low sun breaks through: shafts of gold fan out across the valley
      if (ph >= T.kmIn - 0.15 && ph < T.kmIn + 4.4) {
        const grow = PX.clamp((ph - (T.kmIn - 0.15)) / 0.55, 0, 1);
        const fade = 1 - PX.clamp(Math.ceil(((ph - (T.kmIn + 2.9)) / 1.4) * 4) / 4, 0, 1);
        const sx = st.sunX + par(0.06), sy = st.sunY, reach = (w + 30 - sx) * grow;
        PX.glow(ctx, sx, sy, Math.round(26 + 16 * grow), '#fff4dc', 0.5 * fade);
        const rays = [0.03, 0.11, 0.2, 0.31, 0.46];
        for (let r = 0; r < rays.length; r++) {
          const tn = Math.tan(rays[r] + Math.sin(t * 0.4 + r * 1.7) * 0.015);
          for (let dx = 8; dx < reach; dx += 3) {
            const y = sy + dx * tn, th = 1 + dx * (r % 2 ? 0.05 : 0.08);
            if (y - th > h) break;
            ctx.fillStyle = `rgba(255,228,176,${(0.15 * fade).toFixed(3)})`;
            ctx.fillRect(Math.round(sx + dx), Math.round(y - th / 2), 3, Math.round(th));
            ctx.fillStyle = `rgba(255,240,206,${(0.18 * fade).toFixed(3)})`;
            ctx.fillRect(Math.round(sx + dx), Math.round(y - th * 0.15), 3, Math.max(1, Math.round(th * 0.3)));
          }
        }
      }
      // the cranes' shadows race across the snow
      const craneU = (i) => (ph - 0.05 - i * 0.4) / 2.6;
      if (ph >= 0 && ph < 3.2) {
        const cw = st.bigCrane[0].width;
        ctx.fillStyle = 'rgba(64,66,132,0.22)';
        for (let i = 0; i < 2; i++) {
          const u = craneU(i);
          if (u < 0 || u > 1) continue;
          const x = w + 10 - u * (w + cw + 30), sy2 = Math.round(G + 22 + i * 8);
          ctx.fillRect(Math.round(x + cw * 0.35), sy2, Math.round(cw * 0.5), 2);
          ctx.fillRect(Math.round(x + cw * 0.45), sy2 + 2, Math.round(cw * 0.3), 1);
        }
      }
      ctx.drawImage(st.fg, fx, fyy);
      swayDraw(ctx, st.fgBam, fx, fyy, h - 40, 2.5, t, 2.2, 3, -gust * 11 + flutter * 2);
      snowLayer(st.snow[2], '#ffffff', 2, 1);
      // a pair of red-crowned cranes sweeps across the whole frame, close to the viewer
      if (ph >= 0 && ph < 3.2) {
        const cw = st.bigCrane[0].width, ch = st.bigCrane[0].height;
        for (let i = 0; i < 2; i++) {
          const u = craneU(i);
          if (u < 0 || u > 1) continue;
          const x = w + 10 - u * (w + cw + 30);
          const y = h * (0.3 + i * 0.1) + Math.sin(u * Math.PI) * h * 0.1;
          ctx.drawImage(st.bigCrane[Math.floor(ph * 11 + i * 3) % 6], Math.round(x), Math.round(y - ch / 2));
        }
      }

      // wind streaks: the gust, and the squall that whites out the valley between visits
      const squall = ph < 0 ? 0 : ph >= E.P - 0.7 ? Math.ceil(((ph - (E.P - 0.7)) / 0.7) * 4) / 4 : loop > 0 && ph < 0.6 ? Math.ceil((1 - ph / 0.6) * 4) / 4 : 0;
      const sRate = gust * 280 + squall * 220;
      const streak = (x) => st.streaks.add({ x, y: rnd() * h, vx: -220 - rnd() * 140, vy: 14 + rnd() * 12, life: 0.3 + rnd() * 0.3, max: 0.6, n: 4 + Math.floor(rnd() * 11) });
      for (let k = 0; k < 4; k++) if (rnd() < dt * sRate / 4) streak(rnd() * (w + 40));
      // the gust front: a wall of blown snow sweeping right to left across the valley
      if (ph >= 0 && ph < 1.3) {
        const fX = st.W + 10 - ((ph - 0.05) / 1.1) * (st.W + 40) + gx;
        for (let k = 0; k < 6; k++) if (rnd() < dt * 40) streak(fX + rnd() * 50);
      }
      st.streaks.step(dt, (q) => { if (q.x < -16) q.life = 0; });
      for (const q of st.streaks.p) {
        const x = Math.round(q.x), y = Math.round(q.y);
        ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(x, y, Math.ceil(q.n * 0.4), 1);
        ctx.fillStyle = 'rgba(238,238,250,0.5)'; ctx.fillRect(x + Math.ceil(q.n * 0.4), y, q.n - Math.ceil(q.n * 0.4), 1);
        ctx.fillStyle = 'rgba(112,114,170,0.35)'; ctx.fillRect(x + 1, y + 1, Math.ceil(q.n * 0.6), 1);
      }
      if (squall > 0) {
        ctx.fillStyle = `rgba(230,228,242,${(squall * 0.88).toFixed(2)})`;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(st.edge, 0, h - st.edge.height);
    },
  });
})();
