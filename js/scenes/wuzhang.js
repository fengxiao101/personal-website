/* =====================================================================
   IV · 五丈原 Wuzhang Plains — an autumn night, AD 234
   "A great red star with angular rays streamed from the north-east to
   the south-west and fell into the Shu camp."
   Composed by hand from the art kit (js/art.js): banded indigo night,
   a designed Milky Way with star clouds and a dust lane, a crescent moon
   (the key light, low in the west), three layered Qinling ranges with
   moonlit rims, a loess tableland with fluted cliffs and alluvial fans,
   the lantern-lit Shu camp around a rammed-earth command terrace and its
   ring of life-lamps, Sima Yi's far fires across the Wei, a golden grass
   field combed by the wind, and silvergrass framing the foreground.
   The red star waits in the north-east, then falls into the camp; on
   impact the sky flashes red and the main life-lamp gutters out.
   ===================================================================== */
(function () {
  'use strict';
  const K = PX.K;

  const C = {
    sky: ['#0b0d1f', '#0e1128', '#111530', '#151a3a', '#1a1f44', '#20254e', '#272b58', '#2f3262', '#39396c', '#454175', '#54497e'],
    band: '#9a9ce0', bandWarm: '#d8a8c8', dust: '#05061a',
    stars: ['#fff6e0', '#d6dcff', '#ffe2b8', '#a8b0e0', '#7078b0'],
    moon: ['#fff6dc', '#e6d8b4', '#b8a888'], halo: ['#262a58', '#2e3064'],
    far: { base: '#363870', light: '#43448a', rim: '#a49ad0' },
    mid: { base: '#24265a', light: '#303170', rim: '#8478b8' },
    near: { base: '#191a42', light: '#222354', rim: '#5e5496' },
    mist: ['#3e3e76', '#2e2f66', '#22234e'],
    plain: ['#141329', '#18172f', '#1d1b36'], river: ['#262a5a', '#353a72', '#c8c4ee'],
    poplar: '#0f0e22',
    top: ['#30273f', '#3e2f4c', '#56384a', '#784646', '#a05c4c'],
    cliff: { lit: '#4a3c60', end: '#5c4c74', mid: '#33294a', dark: '#271e3a', gully: '#1e1630', strataL: '#3e3254', strataM: '#2a2140', rim: '#a08cbc', warm: '#d08a5a', talus: '#211a33', talusHi: '#2f2645', fan: '#3c3152', shade: '#1f182f', shadeLit: '#2a2140' },
    earth: { face: '#5a3c48', faceLit: '#7a4e50', strata: '#4a3040', top: '#9a6250', topLit: '#c47c5a', step: '#e8a070' },
    tent: { roof: '#3a3052', roofLit: '#544a72', ridge: '#6a6090', gable: '#2a2240', door: '#ffb35c', lroof: '#a86a44', lroofLit: '#d0904e', lridge: '#f0c070', lgable: '#7a4436', ldoor: '#fff0c0' },
    wood: { dark: '#17111f', lit: '#5a4870', cabin: '#2a2034', win: '#ffb35c', tile: '#2a2238', tileLit: '#4e4268', eave: '#100c18' },
    stake: ['#1a1424', '#4a3c5c', '#120e1c'],
    cmd: { roof: '#f0cc90', roofSh: '#c08c5c', ridge: '#5a3030', trim: '#a8402e', body: '#ffd89a', curtain: '#8a3a2e', figure: '#2a1420' },
    red: ['#fff4e0', '#ffd0a0', '#ff7a4a', '#ff3b2f', '#b8203a', '#6a1430'],
    flame: ['#fff2c8', '#ffd38a', '#ff9a4a', '#c8502e'],
    banner: ['#a8323a', '#c88a3a', '#7a2a3a'],
    field: { far: '#33283e', mid: '#3c2a34', near: '#422d2c', tuft: '#56392e', wave: '#6e4c34', waveHi: '#9a6c3c' },
    fg: { ground: '#0f0c1c', rim: '#2e2650' },
    leaf: { body: ['#0d0a17', '#171126', '#231b38'], rim: '#4a3f6e', rimDim: '#251d3a' },
    gold: { body: ['#120d18', '#3a2420', '#6a4426', '#9a6a30'], rim: '#c8903c', tip: '#f0c878' },
    plume: ['#4e4676', '#857aae', '#c0b4e0', '#f0eaff'],
    leaves: ['#e0a040', '#c8642e', '#f0c060', '#a8402e'],
  };

  // the star's night, in seconds from the moment the painting comes into view:
  // the Dipper lights star by star, the red star flares, then (T0) it falls; it "drops three times and
  // rises twice" (三投再起) over the camp before the last impact puts out the life-lamp. Loops every PER.
  const T0 = 1.0, F1 = 0.95, B1 = 0.42, B2 = 0.3, FALL = F1 + B1 + B2, PER = 11;
  // the Northern Dipper (北斗), whose seven lamps Zhuge Liang lit to pray for his life
  const DIPPER = [[0, 0], [0, 8], [-9, 10], [-10, 3], [-18, 1], [-25, -1], [-32, 3]];
  const NF = 7; // grass sway frames

  /* ---------- a layered silhouette range: smooth skyline, one lit plane per peak, moonlit rim ---------- */
  function ridge(P, list, cx, baseY, pal, o = {}) {
    const vk = o.vk || 0.6;
    const pk = list.map(([dx, hh]) => ({ x: cx + dx, h: hh }));
    const key = [];
    for (let i = 0; i < pk.length; i++) {
      const a = pk[i];
      if (i > 0) {
        const b = pk[i - 1];
        const vx = (a.x + b.x) / 2 + (b.h - a.h) * 0.12;
        const vh = Math.min(a.h, b.h) * vk;
        key.push({ x: b.x + (vx - b.x) * 0.45, y: baseY - (b.h - (b.h - vh) * (0.34 + 0.14 * Math.sin(i * 2.3))) });
        key.push({ x: vx, y: baseY - vh, v: 1 });
        key.push({ x: a.x - (a.x - vx) * 0.5, y: baseY - (a.h - (a.h - vh) * (0.52 + 0.14 * Math.cos(i * 1.7))) });
      }
      key.push({ x: a.x, y: baseY - a.h, p: 1 });
    }
    const SEG = 5;
    const sky = K.spline(key.map((q) => [q.x, q.y]), SEG);
    const all = new Uint8Array(P.w * P.h);
    P.poly([...sky, [sky[sky.length - 1][0], baseY + 6], [sky[0][0], baseY + 6]], pal.base, { rec: all });
    let lastV = 0;
    for (let i = 0; i < key.length; i++) {
      if (key[i].v) lastV = i;
      if (!key[i].p) continue;
      const pkp = key[i], v = key[lastV];
      const H = baseY - pkp.y;
      const px0 = pkp.x, py0 = pkp.y;
      const slope = sky.slice((i === 0 ? 0 : lastV) * SEG, i * SEG + 1);
      const spine = [[px0 + 1, py0 + H * 0.2], [px0 - 0.5, py0 + H * 0.42], [px0 + 2, py0 + H * 0.66], [px0 + 3.5, baseY + 6]];
      const gully = i === 0 ? [[px0 - 80, baseY + 6]] : [[v.x - 1, baseY + 6], [v.x + 2, v.y + (baseY - v.y) * 0.45]];
      P.poly([...gully, ...slope, ...spine], pal.light, { clip: all });
      if (pal.hi) P.poly([...slope.slice(Math.floor(slope.length * 0.5)), [px0 - 0.5, py0 + H * 0.25], [slope[Math.floor(slope.length * 0.5)][0] + 2, slope[Math.floor(slope.length * 0.5)][1] + 3]], pal.hi, { clip: all });
    }
    // moonlit rim: every skyline pixel on a slope that faces the moon (rising to the right), plus the crowns
    for (let k = 0; k + 1 < sky.length; k++) {
      const [x0, y0] = sky[k], [x1, y1] = sky[k + 1];
      if (y1 < y0 - 0.15 && (y0 - y1) / Math.max(0.01, x1 - x0) > 0.42) P.line(x0, y0, x1, y1, pal.rim, { clip: all });
    }
    return all;
  }

  /* ---------- camp pieces ---------- */
  // a ridge tent seen from the side: pitched roof, gable end toward the moon, door slit glowing
  function tent(P, x, by, big, lit) {
    const T = C.tent;
    const roof = lit ? T.lroof : T.roof, roofLit = lit ? T.lroofLit : T.roofLit, rdg = lit ? T.lridge : T.ridge, gab = lit ? T.lgable : T.gable;
    const hw = big ? 6 : 4, hh = big ? 5 : 3;
    const m = new Uint8Array(P.w * P.h);
    P.poly([[x - hw + 2.5, by - hh], [x + hw - 1.5, by - hh], [x + hw + 0.5, by], [x - hw + 0.5, by]], roof, { rec: m });
    P.poly([[x - hw + 2.5, by - hh], [x + hw - 1.5, by - hh], [x + hw - 1.5, by - hh + 1.4], [x - hw + 1.6, by - hh + 1.4]], roofLit, { clip: m });
    P.rect(x - hw + 3, by - hh, 2 * hw - 4, 1, rdg);
    // gable (west end)
    P.poly([[x - hw + 2.5, by - hh], [x - hw + 0.5, by], [x - hw + 4.5, by]], gab);
    P.px(x - hw + 2, by - 1, lit ? T.ldoor : T.door);
    if (big) P.px(x - hw + 2, by - 2, lit ? T.ldoor : T.door);
  }

  function watchtower(P, x, by, H) {
    const Wd = C.wood;
    const y0 = by - H;
    for (let y = y0; y <= by; y++) {
      const k = (by - y) / H;
      const l = Math.round(x - 4 + k * 1.4), r = Math.round(x + 4 - k * 1.4);
      P.px(l, y, Wd.lit); P.px(l + 1, y, Wd.dark); P.px(r, y, Wd.dark);
    }
    const bays = H > 16 ? 2 : 1;
    for (let b = 0; b < bays; b++) {
      const ya = y0 + 1 + Math.round((b * H) / bays), yb = y0 + Math.round(((b + 1) * H) / bays);
      const ka = (by - ya) / H, kb = (by - yb) / H;
      P.line(x - 3 + ka * 1.4, ya, x + 3 - kb * 1.4, yb, Wd.dark);
      P.line(x + 3 - ka * 1.4, ya, x - 3 + kb * 1.4, yb, Wd.dark);
      P.rect(x - 3, ya - 1, 7, 1, Wd.dark);
    }
    P.rect(x - 4, y0 - 4, 9, 4, Wd.cabin);
    P.rect(x - 4, y0 - 4, 1, 4, Wd.lit);
    P.rect(x - 2, y0 - 3, 5, 2, Wd.win);
    P.px(x, y0 - 3, Wd.cabin); P.px(x, y0 - 2, Wd.cabin);
    P.rect(x - 5, y0, 11, 1, Wd.dark);
    const rm = new Uint8Array(P.w * P.h);
    P.poly([[x - 2, y0 - 8], [x + 3, y0 - 8], [x + 7, y0 - 5], [x - 6, y0 - 5]], Wd.tile, { rec: rm });
    P.poly([[x - 2, y0 - 8], [x + 0.5, y0 - 8], [x + 0.5, y0 - 5], [x - 6, y0 - 5]], Wd.tileLit, { clip: rm });
    P.rect(x - 6, y0 - 5, 13, 1, Wd.eave);
    P.px(x - 7, y0 - 6, Wd.eave); P.px(x + 7, y0 - 6, Wd.eave);
    P.rect(x - 2, y0 - 9, 6, 1, Wd.eave);
    return { lantern: [x + 6, y0 - 4], flag: [x, y0 - 9] };
  }

  /* ---------- the red star with angular rays (drawn live) ---------- */
  function redStar(ctx, x, y, L, a, rot) {
    x = Math.round(x); y = Math.round(y);
    const R = C.red;
    ctx.globalAlpha = a;
    PX.glow(ctx, x, y, Math.round(L * 1.6), R[3], 0.5);
    const ray = (dx, dy, len, thick) => {
      for (let k = 1; k <= len; k++) {
        const f = k / len;
        ctx.fillStyle = f < 0.25 ? R[1] : f < 0.5 ? R[2] : f < 0.8 ? R[3] : R[4];
        ctx.fillRect(x + dx * k, y + dy * k, 1, 1);
        if (thick && f < 0.45) {
          ctx.fillStyle = f < 0.2 ? R[2] : R[3];
          ctx.fillRect(x + dx * k + dy, y + dy * k + dx, 1, 1);
          ctx.fillRect(x + dx * k - dy, y + dy * k - dx, 1, 1);
        }
      }
    };
    const l2 = Math.max(2, Math.round(L * 0.55));
    if (rot) {
      // the flare: long rays swing onto the diagonals
      ray(1, 1, Math.round(L * 0.8), 1); ray(-1, -1, Math.round(L * 0.8), 1); ray(1, -1, Math.round(L * 0.8), 1); ray(-1, 1, Math.round(L * 0.8), 1);
      ray(0, -1, l2, 0); ray(0, 1, l2, 0); ray(-1, 0, l2, 0); ray(1, 0, l2, 0);
    } else {
      ray(0, -1, L, 1); ray(0, 1, L, 1); ray(-1, 0, L, 1); ray(1, 0, L, 1);
      ray(1, 1, l2, 0); ray(-1, -1, l2, 0); ray(1, -1, l2, 0); ray(-1, 1, l2, 0);
    }
    ctx.fillStyle = R[2]; ctx.fillRect(x - 2, y - 1, 5, 3); ctx.fillRect(x - 1, y - 2, 3, 5);
    ctx.fillStyle = R[1]; ctx.fillRect(x - 1, y - 1, 3, 3);
    ctx.fillStyle = R[0]; ctx.fillRect(x, y - 1, 1, 3); ctx.fillRect(x - 1, y, 3, 1);
    ctx.globalAlpha = 1;
  }

  /* ---------- foreground grass clumps: designed fans of blades, pre-rendered at NF wind poses ---------- */
  function makeClump(type, size, seed) {
    const R = PX.rng(seed);
    const S = type === 's';
    const nb = S ? 8 + Math.round(size / 14) : 7 + Math.round(size / 7);
    const blades = [];
    for (let i = 0; i < nb; i++) {
      const f = i / (nb - 1);
      const ang = -0.8 + f * 1.35 + (R() - 0.5) * 0.14;
      const centre = 1 - Math.min(1, Math.abs(ang + 0.12) / 0.8);
      blades.push({
        ang: ang * 0.7, len: size * (S ? 0.45 + 0.5 * centre : 0.45 + 0.55 * centre) * (0.8 + R() * 0.35),
        curv: ang * (S ? 1.0 : 0.75) + (ang < 0 ? -0.1 : 0.1), droop: S ? 0.35 + R() * 0.3 : 0.1 + R() * 0.15,
        bx: (f - 0.5) * size * 0.12, lit: ang < 0.2, head: !S && R() < 0.3,
      });
    }
    // back blades (facing away from the moon) first, lit ones over them
    blades.sort((a, b) => b.ang - a.ang);
    const plumes = [];
    if (S) {
      const np = 2 + Math.round(size / 30);
      for (let i = 0; i < np; i++) plumes.push({ ang: -0.25 + (i / Math.max(1, np - 1)) * 0.45 + (R() - 0.5) * 0.08, len: size * (0.9 + R() * 0.18), bx: (R() - 0.5) * size * 0.08, hl: Math.round(size * (0.16 + R() * 0.05)), sd: R() * 10 });
    }
    const cw = Math.round(size * 1.8 + 18), ch = Math.round(size * 1.15 + 8);
    const ox = Math.round(cw * 0.6), oy = ch - 2;
    const frames = [];
    for (let fr = 0; fr < NF; fr++) {
      const bend = 0.18 - (fr / (NF - 1)) * 0.95; // + leans east, − leans west (wind from the east)
      const P = new K.Painter(cw, ch);
      const path = (b, s) => {
        const L = b.len;
        return [ox + b.bx + Math.sin(b.ang) * L * s + b.curv * L * s * s + bend * L * 0.42 * s * s * s, oy - Math.cos(b.ang) * L * s + b.droop * L * s * s * s - Math.abs(bend) * L * 0.08 * s * s];
      };
      for (const b of blades) {
        const n = Math.ceil(b.len * 1.5);
        // rim pass (moon side, one pixel west), then the body
        if (b.lit) for (let k = Math.floor(n * 0.3); k <= n; k++) {
          const [x, y] = path(b, k / n);
          P.px(Math.round(x) - 1, Math.round(y), S ? C.leaf.rim : C.gold.rim);
        }
        for (let k = 0; k <= n; k++) {
          const s = k / n;
          const [x, y] = path(b, s);
          let col;
          if (S) col = C.leaf.body[s < 0.4 ? 0 : s < 0.75 ? 1 : 2];
          else col = b.lit && s > 0.93 ? C.gold.tip : C.gold.body[s < 0.35 ? 0 : s < 0.6 ? 1 : s < 0.85 ? 2 : 3];
          P.px(Math.round(x), Math.round(y), col);
          if (s < (S ? 0.75 : 0.45)) P.px(Math.round(x) + 1, Math.round(y), S ? C.leaf.body[s < 0.4 ? 0 : 1] : C.gold.body[0]);
        }
        if (b.head) {
          const [x, y] = path(b, 1);
          P.rect(Math.round(x) - 1, Math.round(y) - 1, 2, 3, C.gold.body[3]);
          P.px(Math.round(x) - 1, Math.round(y) - 1, C.gold.tip);
        }
      }
      for (const p of plumes) {
        const L = p.len;
        const pp = (s) => [ox + p.bx + Math.sin(p.ang) * L * s + bend * L * 0.5 * s * s * s, oy - Math.cos(p.ang) * L * s + Math.abs(bend) * L * 0.1 * s * s];
        const n = Math.ceil(L * 1.3);
        for (let k = 0; k <= n; k++) {
          const s = k / n, [x, y] = pp(s);
          P.px(Math.round(x), Math.round(y), s < 0.6 ? C.leaf.body[0] : C.leaf.body[2]);
        }
        // the plume: a nodding panicle combed downwind — a spine with short strands, moonlit on top
        const [hx, hy] = pp(1);
        const hl = p.hl;
        const tip = [hx + (bend * 0.9 - 0.5) * hl, hy + hl * (0.6 - bend * 0.2)];
        const midp = [hx + (bend * 0.7 - 0.15) * hl * 0.6, hy + hl * 0.1];
        const curve = K.spline([[hx, hy], midp, tip], 6);
        curve.forEach(([x, y], k) => {
          if (k % 2 || k > curve.length - 3) return;
          const u = k / (curve.length - 1);
          const sl = Math.round(4 * (1 - u * 0.6));
          for (let j = 1; j <= sl; j++) P.px(Math.round(x + (bend - 0.6) * j * 0.8), Math.round(y + j * 0.7 + 0.5), C.plume[0]);
        });
        curve.forEach(([x, y]) => P.px(Math.round(x), Math.round(y), C.plume[1]));
        curve.forEach(([x, y], k) => { if (k < curve.length * 0.6) P.px(Math.round(x), Math.round(y) - 1, C.plume[2]); });
        P.px(Math.round(hx), Math.round(hy) - 1, C.plume[3]);
      }
      frames.push(P.canvas());
    }
    return { frames, ox, oy };
  }

  PX.define('wuzhang', {
    prewarm: 1.65,
    pixelH: 200,
    minW: 190,
    seed: 234,
    build(s) {
      const { w, h, st } = s;
      const tall = h > w * 0.9;
      st.tall = tall;
      const pad = 10, W = w + pad * 2, cx = Math.round(W / 2);
      const yT = Math.round(h * (tall ? 0.58 : 0.6));
      const dT = 16, yF = yT + dT, cH = tall ? 32 : 24, yB = yF + cH;
      const fx = pad + Math.round(w * (tall ? 0.56 : 0.56));
      const xL = pad + Math.round(w * (tall ? 0.06 : 0.17));
      const xR = fx + Math.round(w * (tall ? 0.42 : 0.36));
      Object.assign(st, { pad, W, yT, yF, yB, fx, xL, xR, tall, cH });
      st.focusX = fx - pad; // phones: keep the camp in the middle

      /* ---------------- sky: bands, Milky Way, stars, moon ---------------- */
      const sk = new K.Painter(W, yT + 6);
      K.skyBands(sk, 0, yT + 6, C.sky, { curve: 1.1 });
      const skyCv = sk.canvas();
      // Milky Way: three nested flat bands + star clouds + a dust lane, painted opaque then laid on with alpha
      const mwPts = (tall
        ? [[-0.15, -0.05], [0.22, 0.24], [0.5, 0.56], [0.78, 0.86], [1.15, 1.1]]
        : [[-0.04, -0.1], [0.28, 0.2], [0.56, 0.52], [0.82, 0.85], [1.06, 1.12]]).map(([a, b]) => [pad + a * w, b * yT]);
      const line = K.spline(mwPts, 24);
      const hw0 = tall ? 15 : 19;
      const nrm = line.map((p, i) => {
        const q = line[Math.min(line.length - 1, i + 1)], r = line[Math.max(0, i - 1)];
        const dx = q[0] - r[0], dy = q[1] - r[1], l = Math.hypot(dx, dy) || 1;
        return [-dy / l, dx / l];
      });
      const bandPoly = (f, wob, ph, off = 0) => {
        const A = [], B = [];
        line.forEach(([x, y], i) => {
          const u = i / line.length;
          const hw = hw0 * f * (0.65 + 0.45 * Math.sin(u * Math.PI)) * (1 + wob * Math.sin(i * 0.23 + ph) + wob * 0.6 * Math.sin(i * 0.61 + ph * 2));
          const o = off * hw0 * Math.sin(i * 0.11 + ph);
          A.push([x + nrm[i][0] * (hw + o), y + nrm[i][1] * (hw + o)]);
          B.push([x - nrm[i][0] * (hw - o), y - nrm[i][1] * (hw - o)]);
        });
        return [...A, ...B.reverse()];
      };
      const layerOn = (drawFn, hex, alpha) => {
        const p = new K.Painter(W, yT + 6);
        drawFn(p, hex);
        skyCv.ctx.globalAlpha = alpha;
        skyCv.ctx.drawImage(p.canvas(), 0, 0);
        skyCv.ctx.globalAlpha = 1;
      };
      layerOn((p, c) => p.poly(bandPoly(1, 0.12, 0), c), C.band, 0.07);
      layerOn((p, c) => p.poly(bandPoly(0.66, 0.18, 1.3, 0.12), c), C.band, 0.08);
      layerOn((p, c) => p.poly(bandPoly(0.36, 0.25, 2.1, 0.2), c), C.band, 0.1);
      const clumps = [0.16, 0.3, 0.41, 0.55, 0.68, 0.8].map((u, k) => {
        const i = Math.floor(u * (line.length - 1));
        return { x: line[i][0] + nrm[i][0] * (k % 2 ? 4 : -3), y: line[i][1] + nrm[i][1] * (k % 2 ? 4 : -3), r: (tall ? 5 : 7) + (k % 3) * 2, i };
      });
      layerOn((p, c) => clumps.forEach((q) => { p.ellipse(q.x, q.y, q.r * 1.3, q.r * 0.8, c); p.ellipse(q.x + 2, q.y - 1, q.r * 0.7, q.r * 0.45, c); }), C.band, 0.09);
      layerOn((p, c) => clumps.filter((q, k) => k % 2 === 0).forEach((q) => p.ellipse(q.x - 1, q.y + 1, q.r * 0.6, q.r * 0.35, c)), C.bandWarm, 0.1);
      layerOn((p, c) => {
        const A = [], B = [];
        line.forEach(([x, y], i) => {
          const u = i / line.length;
          if (u < 0.12 || u > 0.92) return;
          const o = hw0 * (0.12 + 0.18 * Math.sin(i * 0.09 + 0.8));
          const wd = 1.2 + 1.8 * Math.max(0, Math.sin(i * 0.17 + 1.1)) + Math.sin(u * Math.PI) * 1.2;
          A.push([x + nrm[i][0] * (o + wd), y + nrm[i][1] * (o + wd)]);
          B.push([x + nrm[i][0] * (o - wd), y + nrm[i][1] * (o - wd)]);
        });
        p.poly([...A, ...B.reverse()], c);
      }, C.dust, 0.38);
      // stars: clustered in the star clouds, strewn along the band, scattered elsewhere, thinning toward the horizon
      const sp = new K.Painter(W, yT + 6);
      const SR = PX.rng(4321);
      st.twinkle = [];
      const gauss = () => (SR() + SR() + SR() - 1.5) / 1.5;
      for (const q of clumps) {
        const n = 9 + Math.floor(q.r);
        for (let k = 0; k < n; k++) {
          const x = Math.round(q.x + gauss() * q.r * 1.5), y = Math.round(q.y + gauss() * q.r * 1.0);
          const r = SR();
          sp.px(x, y, r < 0.12 ? C.stars[1] : r < 0.45 ? C.stars[3] : C.stars[4]);
        }
      }
      for (let i = 0; i < line.length; i += 3) {
        const [x, y] = line[i];
        const o = gauss() * hw0 * 0.9;
        sp.px(Math.round(x + nrm[i][0] * o), Math.round(y + nrm[i][1] * o), SR() < 0.3 ? C.stars[1] : C.stars[3]);
      }
      const nField = Math.round((W * yT) / 260);
      for (let k = 0; k < nField; k++) {
        const x = Math.round(SR() * W), y = Math.round(Math.pow(SR(), 1.5) * (yT - 20));
        const r = SR();
        if (r < 0.06) st.twinkle.push({ x, y, c: SR() < 0.5 ? C.stars[0] : C.stars[1], p: SR() * 6, big: SR() < 0.35 });
        else sp.px(x, y, r < 0.3 ? C.stars[2] : r < 0.6 ? C.stars[3] : C.stars[4]);
      }
      skyCv.ctx.drawImage(sp.canvas(), 0, 0);
      // crescent moon low in the west — the key light
      const mx = pad + Math.round(w * (tall ? 0.2 : 0.12)), my = Math.round(yT * (tall ? 0.42 : 0.5));
      st.moon = [mx, my];
      const mp = new K.Painter(W, yT + 6);
      const mr = tall ? 6 : 7;
      mp.circle(mx, my, mr + 9, C.halo[0]);
      mp.circle(mx, my, mr + 4, C.halo[1]);
      skyCv.ctx.globalAlpha = 0.55; skyCv.ctx.drawImage(mp.canvas(), 0, 0); skyCv.ctx.globalAlpha = 1;
      const mo = new K.Painter(W, yT + 6);
      const m1 = new Uint8Array(W * (yT + 6)), m2 = new Uint8Array(W * (yT + 6));
      mo.circle(mx, my, mr, null, { rec: m1 });
      mo.circle(mx + mr * 0.5, my - mr * 0.42, mr * 0.95, null, { rec: m2 });
      const cres = m1.map((v, i) => (v && !m2[i] ? 1 : 0));
      mo.circle(mx, my, mr, C.moon[2], { clip: cres });
      mo.circle(mx - 0.6, my + 0.6, mr, C.moon[1], { clip: cres });
      mo.circle(mx - 1.3, my + 1.2, mr - 0.5, C.moon[0], { clip: cres });
      skyCv.ctx.drawImage(mo.canvas(), 0, 0);
      st.sky = skyCv;

      /* ---------------- Qinling ranges: three flat silhouettes, hazier with distance ---------------- */
      const rangeLayer = (list, pal, vk, mist, mistTop, mistA, glow) => {
        const p = new K.Painter(W, yT + 8);
        const m = ridge(p, list, cx, yT + 2, pal, { vk });
        if (mist) K.mistBand(p, yT - mistTop, yT + 8, mist, { a: mistA || 2, f: 0.05 });
        if (glow) {
          // the camp's warmth on the haze above it: stepped flat ellipses
          p.ellipse(fx, yT + 2, Math.min(170, w * 0.42), 13, '#2a2250', { clip: m });
          p.ellipse(fx, yT + 2, Math.min(110, w * 0.28), 9, '#35284f', { clip: m });
          p.ellipse(fx, yT + 2, Math.min(60, w * 0.16), 6, '#46304e', { clip: m });
        }
        return p.canvas();
      };
      const sc = tall ? 1.15 : 0.9;
      const S = (arr) => arr.map(([dx, hh]) => [dx, Math.round(hh * sc)]);
      st.far = rangeLayer(S([[-350, 30], [-300, 40], [-252, 33], [-204, 44], [-160, 38], [-116, 54], [-74, 47], [-30, 68], [10, 58], [52, 84], [92, 68], [130, 78], [176, 60], [222, 72], [270, 54], [318, 62], [366, 44]]), C.far, 0.72, C.mist[0], 18, 2);
      st.mid = rangeLayer(S([[-360, 24], [-298, 34], [-232, 27], [-166, 40], [-100, 33], [-40, 50], [24, 42], [90, 60], [152, 48], [216, 56], [286, 42], [350, 34]]), C.mid, 0.66, C.mist[1], 10, 1.5);
      st.near = rangeLayer(S([[-350, 15], [-272, 22], [-196, 16], [-120, 24], [-40, 18], [42, 22], [122, 17], [204, 26], [286, 19], [366, 15]]), C.near, 0.66, C.mist[2], 5, 1, true);

      // long moonlit stratus drifting across the far range
      st.clouds = [[-0.3, 34, 70], [0.12, 48, 96], [0.38, 26, 54], [0.7, 40, 84]].map(([u, dy, len], k) => {
        const p = new K.Painter(len + 8, 7);
        const m = new Uint8Array((len + 8) * 7);
        p.ellipse(len / 2 + 4, 4, len / 2, 2, '#34356e', { rec: m });
        p.ellipse(len / 2 + 2, 3, len / 2 - 4, 1.6, '#4a4886', { clip: m });
        p.ellipse(len / 2 - 2, 2.6, len / 2 - 12, 1.1, '#6c66a6', { clip: m });
        p.rect(0, 5, len + 8, 2, '#2c2c60', { clip: m });
        return { cv: p.canvas(), x: pad + (u + 0.3) * w, y: yT - Math.round(dy * (tall ? 1.4 : 1)), v: 1.2 + k * 0.5 };
      });

      /* ---------------- plain + the Wei river (left, under the moon) ---------------- */
      const pl = new K.Painter(W, h);
      pl.rect(0, yT, W, h - yT, C.plain[1]);
      pl.rect(0, yT, W, 3, C.plain[2]);
      const riv = K.spline([[-4, yT + 9], [mx - 30, yT + 7], [mx + 6, yT + 9], [xL - 10, yT + 6], [xL + 20, yT + 5]], 10);
      const rivA = riv.map(([x, y], i) => [x, y - 1.2 - (i / riv.length) * 0.4]);
      const rivB = riv.map(([x, y], i) => [x, y + 1.6 - (i / riv.length) * 1.2]).reverse();
      pl.poly([...rivA, ...rivB], C.river[0]);
      pl.poly([...rivA, ...rivA.map(([x, y]) => [x, y + 1]).reverse()], C.river[1]);
      for (let x = 2; x < xL - 8; x += 5 + ((x * 7) % 4)) {
        const by = yT + 13 + ((x * 3) % 3);
        pl.rect(x, by - 3, 1, 3, C.poplar); pl.px(x + 1, by - 2, C.poplar);
      }
      for (let x = xR + 24; x < W; x += 6 + ((x * 7) % 5)) {
        const by = yT + 10 + ((x * 3) % 4);
        pl.rect(x, by - 3, 1, 3, C.poplar); pl.px(x - 1, by - 2, C.poplar);
      }
      st.plain = pl.canvas();
      st.river = { y: yT + 8 };
      st.wei = [];
      for (let k = 0; k < 9; k++) st.wei.push([Math.round(pad + 4 + ((k * 37) % Math.max(20, xL - pad - 26))), yT + 2 + ((k * 5) % 3), k * 1.3]);
      if (xR < W - 30) for (let k = 0; k < 5; k++) st.wei.push([xR + 28 + ((k * 23) % Math.max(10, W - xR - 34)), yT + 3 + (k % 2), k * 2.1]);

      /* ---------------- the loess tableland ---------------- */
      const P = new K.Painter(W, h);
      const CL = C.cliff;
      const tbl = new Uint8Array(W * h);
      const ravs = [fx - Math.round(w * (tall ? 0.28 : 0.25)), fx + Math.round(w * (tall ? 0.26 : 0.25))].filter((x) => x > xL + 16 && x < xR - 14);
      const lipY = (x) => {
        let y = yF + 1;
        for (const r of ravs) { const d = x - r; if (d > -9 && d < 6) y = Math.max(y, Math.round(yF + 1 + (d < 0 ? (9 + d) * 0.85 : (6 - d) * 1.3))); }
        return y;
      };
      const outline = [[xL + 2, yT], [xR - 2, yT], [xR + 1, yT + 3], [xR + 4, yF - 1], [xR + 8, yF + 6], [xR + 13, yF + 9], [xR + 17, yB - 4], [xR + 24, yB + 3],
        [xL - 26, yB + 3], [xL - 22, yB - 3], [xL - 17, yF + 12], [xL - 13, yF + 9], [xL - 8, yF + 7], [xL - 6, yF + 2], [xL - 3, yF - 3], [xL - 1, yT + 4]];
      P.poly(outline, CL.mid, { rec: tbl });
      // west end face (toward the moon): brightest plane, a ledge, a switchback path
      P.poly([[xL - 1, yT + 3], [xL - 3, yF - 3], [xL - 6, yF + 2], [xL - 8, yF + 7], [xL - 13, yF + 9], [xL - 17, yF + 12], [xL - 22, yB - 3], [xL - 26, yB + 3], [xL - 8, yB + 3], [xL - 4, yF + 1]], CL.end, { clip: tbl });
      P.poly([[xL - 4, yF + 1], [xL - 8, yB + 3], [xL - 14, yB + 3], [xL - 7, yF + 6]], CL.lit, { clip: tbl });
      P.line(xL - 13, yF + 9, xL - 7, yF + 9, CL.dark, { clip: tbl });
      st.path = [[xL - 40, yB + 5], [xL - 14, yB], [xL - 19, yF + 13], [xL - 8, yF + 8], [xL - 5, yF + 2], [xL - 2, yT + 4], [xL + 6, yT + 6]];
      for (let k = 0; k + 1 < st.path.length; k++) P.line(st.path[k][0], st.path[k][1], st.path[k + 1][0], st.path[k + 1][1], '#7c6a92');
      // east end face (away from the moon): in shade, one dim facet
      P.poly([[xR + 1, yT + 3], [xR + 4, yF - 1], [xR + 8, yF + 6], [xR + 13, yF + 9], [xR + 17, yB - 4], [xR + 24, yB + 3], [xR + 2, yB + 3], [xR - 1, yF + 1]], CL.shade, { clip: tbl });
      P.poly([[xR + 4, yF - 1], [xR + 8, yF + 6], [xR + 6, yB + 3], [xR + 2, yB + 3]], CL.shadeLit, { clip: tbl });
      // fluted front face: irregular gullies widen downward; each column's moon-facing side is lit
      const R = PX.rng(77);
      const gx = [];
      for (let x = xL + 3 + Math.round(R() * 4); x < xR - 4; x += 13 + Math.round(R() * 14)) if (!ravs.some((r) => Math.abs(x - r) < 12)) gx.push(x);
      gx.push(...ravs.map((r) => r - 1));
      gx.sort((a, b) => a - b);
      const litM = new Uint8Array(W * h), gulM = new Uint8Array(W * h);
      const fans = [];
      gx.forEach((g, i) => {
        const g2 = gx[i + 1] || xR - 1;
        const isR = ravs.some((r) => Math.abs(g + 1 - r) < 1);
        const top = isR ? lipY(g) : yF + 1 + [0, 4, 1, 7, 2][i % 5];
        const wd = isR ? 4 : 1 + (i % 3);
        const span = g2 - g;
        P.poly([[g + 1, top], [g + 2 + span * 0.32, yF + 1], [g + 3 + span * 0.42 + wd, yB + 3], [g + 2 + wd, yB + 3]], CL.lit, { clip: tbl, rec: litM });
        if (span > 18) P.poly([[g + span * 0.55, yF + 4], [g + span * 0.62, yF + 2], [g + span * 0.66, yB - 6], [g + span * 0.58, yB - 3]], CL.lit, { clip: tbl, rec: litM });
        P.poly([[g2 - 3, yF + 1], [g2 - 0.5, yF + 1], [g2 - 2.5 - wd, yB + 3], [g2 - 6 - wd, yB + 3]], CL.dark, { clip: tbl });
        const short = !isR && i % 4 === 2;
        if (short) P.poly([[g, top], [g + 1.5, top], [g + 2.5, yF + cH * 0.55], [g + 0.5, yF + cH * 0.55 + 3]], CL.gully, { clip: tbl, rec: gulM });
        else { P.poly([[g - (isR ? 1 : 0), top], [g + 1.5, top], [g + 3 + wd, yB + 3], [g - 2 - wd, yB + 3]], CL.gully, { clip: tbl, rec: gulM }); fans.push([g + 0.5, wd]); }
      });
      for (let y = yF + 5; y < yB; y += 4 + ((y * 7) % 2)) {
        for (let x = xL - 4; x < xR; x++) {
          const i = y * W + x;
          if (!tbl[i] || gulM[i] || (x * 3 + y * 5) % 37 > 26) continue;
          P.px(x, y, litM[i] ? CL.strataL : CL.strataM);
        }
      }
      for (let x = xL - 30; x < xR + 26; x += 7 + ((x * 13) % 5)) {
        const r = 3 + ((x * 7) % 4);
        P.ellipse(x, yB + 2, r + 2, r * 0.7, CL.talus);
        P.ellipse(x - 1, yB + 1, r, r * 0.5, CL.talusHi, { pat: (xx, yy) => yy < yB + 1 });
      }
      for (const [g, wd] of fans) {
        const fw = 6 + wd * 2;
        P.poly([[g, yB - 5], [g + fw, yB + 4], [g - fw, yB + 4]], CL.talusHi);
        P.poly([[g, yB - 5], [g + 0.5, yB + 4], [g - fw, yB + 4]], CL.fan);
        P.px(Math.round(g), yB - 5, CL.gully);
      }
      // top surface: moonlit loess with stepped warm pools of camp light
      const topM = new Uint8Array(W * h);
      P.poly([[xL + 2, yT], [xR - 2, yT], [xR + 1, yT + 3], [xR + 3, yF - 1], [xR - 1, yF + 1], [xL - 5, yF + 1], [xL - 3, yF - 3], [xL - 1, yT + 3]], C.top[0], { rec: topM });
      for (const r of ravs) {
        P.poly([[r - 9, yF + 1], [r - 1, lipY(r - 1)], [r + 6, yF + 1], [r + 2, yF - 2], [r - 4, yF - 2]], CL.gully);
        P.poly([[r, lipY(r)], [r + 6, yF + 1], [r + 3, yF - 1]], CL.lit);
      }
      P.rect(0, yT, W, 1, C.top[1], { clip: topM });
      P.ellipse(fx, yT + 10, Math.min(100, w * 0.34), 8, C.top[1], { clip: topM });
      P.ellipse(fx, yT + 10, 48, 6, C.top[2], { clip: topM });
      P.ellipse(fx, yT + 11, 28, 4.5, C.top[3], { clip: topM });
      const fires = [[xL + (tall ? 22 : 34), yT + 11], [fx - (tall ? 36 : 54), yT + 8], [fx + (tall ? 40 : 60), yT + 10]].filter(([x]) => x > xL + 8 && x < xR - 6);
      for (const [x, y] of fires) { P.ellipse(x, y + 1, 10, 2.5, C.top[2], { clip: topM }); P.ellipse(x, y + 1, 5, 1.5, C.top[3], { clip: topM }); }
      st.fires = fires;
      // lip: moonlit rim, warm near the camp lights, notched by gully heads and ravines
      for (let x = xL - 4; x < xR; x++) {
        if (lipY(x) > yF + 1) continue;
        const warm = Math.abs(x - fx) < 30 || fires.some(([f]) => Math.abs(x - f) < 6);
        P.px(x, yF + 1, warm ? CL.warm : CL.rim, { clip: tbl });
        P.px(x, yF + 2, CL.dark, { clip: tbl });
      }
      gx.forEach((g) => { if (lipY(g) <= yF + 1) { P.rect(g - 1, yF + 1, 3, 1, CL.gully); P.px(g, yF + 2, CL.gully); P.px(g + 2, yF + 1, CL.dark); } });
      P.line(xL - 1, yT + 3, xL - 3, yF - 3, CL.rim);
      P.line(xL - 3, yF - 3, xL - 5, yF + 1, CL.rim);
      P.rect(xL, yT, 3, 1, CL.rim);

      /* ---------------- the camp ---------------- */
      const pH = 18; // half-width of the command terrace
      st.doors = [];
      const clear = (x, y) => Math.abs(x - fx) < pH + 6 || fires.some(([f, fy]) => Math.abs(x - f) < 7 && Math.abs(y - fy) < 5) || ravs.some((r) => y > yT + 11 && Math.abs(x - r) < 9);
      const TR = PX.rng(5);
      for (const [row, by, step, big] of [[0, yT + 4, 13, 0], [1, yT + 9, 17, 1], [2, yT + 14, 20, 1]]) {
        for (let x = xL + 9 + row * 5; x < xR - 6; x += step + Math.round(TR() * 5)) {
          if (clear(x, by)) continue;
          const lit = TR() < 0.75 - Math.abs(x - fx) / (w * 0.8);
          tent(P, x, by, big, lit);
          st.doors.push([x - (big ? 3 : 1), by - (big ? 2 : 1), big ? 2 : 1, TR() * 6]);
        }
      }
      // the command terrace (將臺): rammed earth with strata, steps down to the gate
      const tTop = yT + 2, tFace = yT + 8, tBase = yT + 13;
      P.poly([[fx - pH, tFace], [fx + pH, tFace], [fx + pH + 2, tBase], [fx - pH - 2, tBase]], C.earth.face);
      P.poly([[fx - pH, tFace], [fx - pH + 7, tFace], [fx - pH + 5, tBase], [fx - pH - 2, tBase]], C.earth.faceLit);
      for (let y = tFace + 2; y < tBase; y += 2) P.rect(fx - pH - 1, y, pH * 2 + 2, 1, C.earth.strata, { pat: (x) => (x + y) % 11 < 8 });
      P.poly([[fx - pH + 1, tTop], [fx + pH - 1, tTop], [fx + pH, tFace], [fx - pH, tFace]], C.earth.top);
      P.ellipse(fx, tFace - 2, pH - 4, 2.5, C.earth.topLit);
      P.rect(fx - pH, tFace, pH * 2, 1, C.earth.step);
      for (let k = 0; k < 3; k++) { P.rect(fx - 4 - k, tFace + 1 + k * 2, 9 + k * 2, 1, C.earth.step); P.rect(fx - 4 - k, tFace + 2 + k * 2, 9 + k * 2, 1, C.earth.face); }
      // command tent (中軍帳): wide canopy, open front, warm interior with a seated figure
      const cm = C.cmd, cby = tTop + 2;
      const rmk = new Uint8Array(W * h);
      P.poly([[fx - 5, cby - 11], [fx + 6, cby - 11], [fx + 12, cby - 5], [fx + 12, cby - 4], [fx - 11, cby - 4], [fx - 11, cby - 5]], cm.roof, { rec: rmk });
      P.poly([[fx + 1, cby - 11], [fx + 6, cby - 11], [fx + 13, cby - 4], [fx + 1, cby - 4]], cm.roofSh, { clip: rmk });
      P.rect(fx - 5, cby - 12, 11, 1, cm.ridge);
      P.px(fx - 6, cby - 13, cm.ridge); P.px(fx + 6, cby - 13, cm.ridge);
      for (let x = fx - 11; x <= fx + 12; x++) P.px(x, cby - 4, x % 2 ? cm.trim : cm.ridge);
      P.rect(fx - 9, cby - 3, 19, 3, cm.curtain);
      P.rect(fx - 5, cby - 3, 11, 3, cm.body);
      P.rect(fx - 9, cby - 3, 1, 3, C.tent.lgable);
      P.rect(fx, cby - 3, 1, 3, cm.figure); P.px(fx - 1, cby - 1, cm.figure); P.px(fx + 1, cby - 1, cm.figure);
      P.px(fx, cby - 4, cm.figure);
      st.tentTop = cby - 12;
      // the ring of life-lamps on the terrace, before the tent
      st.lamps = [];
      const NL = 14, ly = tFace - 2.5;
      for (let k = 0; k < NL; k++) {
        const a = (k / NL) * Math.PI * 2;
        st.lamps.push([Math.round(fx + Math.cos(a) * (pH - 6)), Math.round(ly + Math.sin(a) * 1.6), k * 1.7]);
      }
      st.lamps.sort((a, b) => a[1] - b[1]);
      st.main = [fx, Math.round(ly)];
      st.pH = pH;
      // palisade along the lip, with a gate before the terrace
      const gate = (x) => Math.abs(x - fx) < pH - 2;
      for (let x = xL - 2; x < xR + 2; x++) {
        if (gate(x) || lipY(x) > yF + 1) continue;
        if ((x - xL) % 2 === 0) {
          const hgt = 3 + ((x * 5) % 3 === 0 ? 1 : 0);
          P.rect(x, yF + 1 - hgt, 1, hgt, C.stake[0]);
          P.px(x, yF + 1 - hgt, C.stake[1]);
        }
        P.px(x, yF - 1, C.stake[2]);
      }
      // watchtowers: the west corner, the two gate towers, one to the east
      st.towers = [];
      const tws = [[xL + 6, yF, tall ? 20 : 22], [fx - pH - 1, yF, 17], [fx + pH + 2, yF, 17]];
      if (fx + (tall ? 58 : 96) < xR - 8) tws.push([fx + (tall ? 58 : 96), yT + 6, 18]);
      if (!tall && fx - 108 > xL + 26) tws.push([fx - 108, yT + 6, 18]);
      for (const [x, by, H] of tws) st.towers.push(watchtower(P, x, by, H));
      st.banners = [];
      for (const t of st.towers) st.banners.push({ x: t.flag[0], y: t.flag[1] - 6, c: C.banner[0], n: 4, h: 3, ph: t.flag[0] * 0.3 });
      st.banners.push({ x: fx - 6, y: tTop - 24, c: C.banner[0], n: 8, h: 5, ph: 0, tall: 14, tail: 1 });
      st.banners.push({ x: fx + 9, y: tTop - 21, c: C.banner[1], n: 7, h: 4, ph: 1.4, tall: 12, tail: 1 });
      for (let x = xL + 26, k = 0; x < xR - 10; x += 34 + ((k * 7) % 11), k++) if (Math.abs(x - fx) > pH + 10) st.banners.push({ x, y: yT - 4 + (k % 2) * 3, c: C.banner[k % 3], n: 4, h: 3, ph: k, tall: 9 });
      st.camp = P.canvas();
      // a band of ground mist at the foot of the cliffs
      const ms = new K.Painter(W + 80, 14);
      K.mistBand(ms, 3, 14, '#3a3870', { a: 2, f: 0.0785 });
      K.mistBand(ms, 7, 14, '#4a4680', { a: 1.5, f: 0.157, ph: 2 });
      st.mist = ms.canvas();

      /* ---------------- golden grass field between the cliffs and us ---------------- */
      const fyTop = yB + 3;
      const fd = new K.Painter(W, h);
      fd.rect(0, fyTop, W, h - fyTop, C.field.near);
      fd.rect(0, fyTop, W, 4, C.field.far);
      fd.rect(0, fyTop + 4, W, 5, C.field.mid);
      // the field's far edge: a designed fringe of seed-heads against the mist
      for (let x = 0; x < W; x += 2) {
        const hh = 1 + ((x * 7) % 5 === 0 ? 2 : (x * 3) % 4 === 0 ? 1 : 0);
        fd.rect(x - ((x * 5) % 3 === 0 ? 1 : 0), fyTop - hh, 1, hh, C.field.far);
      }
      // long flat dashes of lighter grass, as brushwork
      for (let r = 0; r < 6; r++) {
        const y = fyTop + 6 + r * 4;
        for (let x = (r * 17) % 23; x < W; x += 20 + ((x + r * 7) % 13)) fd.rect(x, y, 6 + ((x * 3 + r) % 9), 1, r < 1 ? C.field.mid : C.field.tuft);
      }
      st.waves = [];
      for (let k = 0; k < 9; k++) st.waves.push({ x: (k * 97) % W, y: fyTop + 5 + ((k * 5) % 22), rx: 14 + ((k * 7) % 16), v: 10 + (k % 4) * 3 });
      st.field = fd.canvas();
      st.fyTop = fyTop;

      /* ---------------- foreground ---------------- */
      const fg = new K.Painter(w, h);
      const gTop = K.spline(tall
        ? [[-4, h - 52], [w * 0.15, h - 46], [w * 0.4, h - 34], [w * 0.62, h - 31], [w * 0.85, h - 42], [w + 4, h - 52]]
        : [[-4, h - 34], [w * 0.12, h - 28], [w * 0.32, h - 15], [w * 0.55, h - 11], [w * 0.78, h - 15], [w * 0.92, h - 26], [w + 4, h - 34]], 10);
      fg.poly([...gTop, [w + 4, h + 2], [-4, h + 2]], C.fg.ground);
      for (let i = 0; i + 1 < gTop.length; i++) fg.line(gTop[i][0], gTop[i][1], gTop[i + 1][0], gTop[i + 1][1], C.fg.rim);
      const gy = (x) => {
        for (let i = 0; i + 1 < gTop.length; i++) if (gTop[i + 1][0] >= x) return gTop[i][1] + ((x - gTop[i][0]) / (gTop[i + 1][0] - gTop[i][0] || 1)) * (gTop[i + 1][1] - gTop[i][1]);
        return h - 20;
      };
      const FR = PX.rng(31);
      for (let x = 0; x < w; x += 1 + Math.floor(FR() * 2)) {
        const y0 = Math.round(gy(x));
        const hh = 1 + Math.floor(FR() * 4);
        const lean = FR() < 0.7 ? -1 : 0;
        for (let k = 0; k < hh; k++) fg.px(x + (k >= 2 ? lean : 0), y0 - k, k === hh - 1 ? C.leaf.rim : C.fg.ground);
      }
      st.fgGround = fg.canvas();
      const spec = tall
        ? [['g', 34, -8, 11], ['s', 96, 4, 12], ['g', 40, 22, 13], ['s', 58, 40, 14], ['g', 24, 60, 25], ['g', 20, w * 0.5, 15], ['g', 28, w - 52, 17], ['s', 54, w - 38, 18], ['g', 38, w - 18, 27], ['s', 86, w + 2, 19], ['g', 30, w + 8, 20]]
        : [['g', 40, -6, 11], ['s', 94, 6, 12], ['g', 44, 26, 13], ['s', 56, 46, 14], ['g', 28, 66, 21], ['g', 18, 86, 25], ['g', 18, w * 0.36, 22], ['g', 16, w * 0.64, 16], ['g', 24, w - 106, 23], ['s', 56, w - 86, 17], ['g', 40, w - 64, 26], ['s', 100, w - 30, 19], ['g', 46, w - 12, 27], ['g', 30, w + 4, 20]];
      st.clumps = spec.map(([type, size, x, seed]) => {
        const c = makeClump(type, size, seed);
        return { ...c, x: Math.round(x), y: Math.round(gy(Math.max(0, Math.min(w - 1, x)))) + 3, ph: seed * 0.37 };
      });
      st.leaves = new PX.Particles(36);
      st.sparks = new PX.Particles(160);
      st.edge = PX.silhouette(w, { color: s.ground, base: 3, amp: 2, freq: 0.06, seed: 234, tufts: 0.3, tuftH: 6 });

      // the star waits in the north-east
      st.S0 = [Math.round(w * (tall ? 0.8 : 0.85)), Math.round(yT * (tall ? 0.22 : 0.2))];
    },

    frame(s, t, dt) {
      const { ctx, w, h, st } = s;
      const { pad, yT, yF, fx, W } = st;
      const mxp = s.mx || 0, sp = s.sp || 0;
      const ox = (q) => Math.round(-pad - mxp * pad * q);
      const oy = (q) => Math.round(sp * q);

      /* --- star timeline (keyed to arrival: s.lt is -1 until the painting is in view) --- */
      const lt = s.lt;
      const cyc = lt < 0 ? -1 : lt % PER; // time within this pass
      const cycle = lt < 0 ? -1 : Math.floor(lt / PER);
      const ph = lt < 0 ? -9 : cyc - T0; // time since the star let go
      const falling = ph >= 0 && ph < FALL;
      const since = lt < 0 ? -9 : ph - FALL; // time since the last impact (negative before)
      let starA = 1;
      if (ph >= 0 && ph < FALL + 4.4) starA = 0;
      else if (ph >= FALL + 4.4 && ph < FALL + 5.8) starA = (ph - FALL - 4.4) / 1.4;
      // the flare before the fall: the star swells and trembles
      const pre = lt < 0 ? 0 : PX.clamp((cyc - 0.25) / (T0 - 0.25), 0, 1) * (ph < 0 ? 1 : 0);

      /* --- sky --- */
      const so = ox(0.08), syo = oy(2);
      ctx.drawImage(st.sky, so, syo);
      for (const q of st.twinkle) {
        const v = Math.sin(t * 1.7 + q.p) + Math.sin(t * 3.1 + q.p * 2);
        const x = q.x + so, y = q.y + syo;
        ctx.fillStyle = q.c;
        ctx.fillRect(x, y, 1, 1);
        if (q.big && v > -0.2) {
          ctx.globalAlpha = v > 0.9 ? 0.85 : 0.45;
          ctx.fillRect(x - 1, y, 1, 1); ctx.fillRect(x + 1, y, 1, 1); ctx.fillRect(x, y - 1, 1, 1); ctx.fillRect(x, y + 1, 1, 1);
          ctx.globalAlpha = 1;
        }
      }
      // autumn geese crossing the Milky Way
      const gx = w + 40 - ((t * 7 + 60) % (w + 160));
      for (let i = 0; i < 7; i++) {
        const side = i % 2 ? 1 : -1, q = Math.ceil(i / 2);
        PX.bird(ctx, gx + q * 5, yT * 0.34 + side * q * 2.4 + Math.sin(t + i) * 0.4, Math.floor(t * 5 + i * 0.7), '#090a1a', false);
      }
      const S = [st.S0[0] + so + pad, st.S0[1] + syo];
      // the Dipper: its seven stars catch one by one, and the figure is inked between them
      {
        const k = st.tall ? 1.5 : 2;
        const ox0 = S[0] - Math.round(14 * k), oy0 = S[1] + Math.round(3 * k);
        const P = DIPPER.map(([x, y]) => [Math.round(ox0 + x * k), Math.round(oy0 + y * k)]);
        const lit = (i) => (cyc < 0 ? 0 : PX.clamp((cyc - 0.05 - i * 0.1) / 0.12, 0, 1));
        // the figure fades after the impact, as if the heavens went dim
        const fade = since < 0 ? 1 : PX.clamp(1 - since / 2.5, 0.25, 1);
        for (let i = 0; i + 1 < P.length; i++) {
          const a = Math.min(lit(i), lit(i + 1)) * fade * 0.45;
          if (a <= 0.01) continue;
          const [x0, y0] = P[i], [x1, y1] = P[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
          ctx.fillStyle = `rgba(232,190,110,${a.toFixed(3)})`;
          for (let j = 1; j < n; j += 2) ctx.fillRect(Math.round(x0 + ((x1 - x0) * j) / n), Math.round(y0 + ((y1 - y0) * j) / n), 1, 1);
        }
        for (let i = 0; i < P.length; i++) {
          const a = lit(i), [x, y] = P[i];
          ctx.fillStyle = '#9a96c8'; ctx.fillRect(x, y, 1, 1);
          if (a <= 0) continue;
          const flash = PX.clamp(1 - (cyc - 0.05 - i * 0.1) / 0.35, 0, 1);
          ctx.globalAlpha = a * fade;
          PX.glow(ctx, x, y, 3 + Math.round(flash * 3), '#ffd890', 0.5);
          ctx.fillStyle = '#fff4d8'; ctx.fillRect(x, y, 1, 1);
          ctx.fillStyle = '#ffd890'; ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3);
          if (flash > 0.3) { ctx.fillRect(x - 2, y, 1, 1); ctx.fillRect(x + 2, y, 1, 1); ctx.fillRect(x, y - 2, 1, 1); ctx.fillRect(x, y + 2, 1, 1); }
          ctx.globalAlpha = 1;
        }
      }
      if (starA > 0) {
        const jit = pre > 0.4 ? Math.round(Math.sin(t * 40) * pre * 1.5) : 0;
        if (pre > 0) PX.glow(ctx, S[0], S[1], Math.round(10 + pre * 16), '#ff3b2f', 0.35 * pre);
        redStar(ctx, S[0] + jit, S[1], Math.round(8 + Math.sin(t * 2.2) * 1.5 + pre * 7), starA, pre > 0.35 && Math.floor(t * 12) % 2 === 0);
      }

      /* --- ranges, plain, far fires --- */
      ctx.drawImage(st.far, ox(0.15), oy(3));
      for (const c of st.clouds) {
        const span = W + c.cv.width;
        const x = ((c.x - t * c.v) % span + span) % span - c.cv.width;
        ctx.drawImage(c.cv, Math.round(x + ox(0.2)), c.y + oy(3));
      }
      ctx.drawImage(st.mid, ox(0.25), oy(4));
      ctx.drawImage(st.near, ox(0.35), oy(5));
      const po = ox(0.4), pyo = oy(6);
      ctx.drawImage(st.plain, po, pyo);
      for (let i = 0; i < 6; i++) {
        const v = Math.sin(t * 2 + i * 2.3);
        if (v < -0.3) continue;
        ctx.fillStyle = v > 0.5 ? C.river[2] : '#8a86c0';
        ctx.fillRect(Math.round(st.moon[0] - 10 + i * 4 + Math.sin(t * 0.7 + i) * 2) + po, st.river.y - 1 + (i % 2) + pyo, 2 + ((i * 3) % 4), 1);
      }
      for (const [x, y, p] of st.wei) {
        const v = Math.sin(t * 2.1 + p) + Math.sin(t * 5.3 + p);
        ctx.fillStyle = v > 1.2 ? '#ffc070' : '#b8704a';
        ctx.fillRect(x + po, y + pyo, 1, 1);
      }

      /* --- the camp --- */
      const co = ox(0.55), cyo = oy(8);
      ctx.drawImage(st.camp, co, cyo);
      for (const [x, y, hh, p] of st.doors) {
        const v = Math.sin(t * 3 + p) + Math.sin(t * 7.3 + p * 2);
        if (v > 1.5) { ctx.fillStyle = '#fff6d8'; ctx.fillRect(x + co, y + cyo, 1, hh); }
        else if (v < -1.6) { ctx.fillStyle = '#a85a38'; ctx.fillRect(x + co, y + cyo, 1, hh); }
      }
      for (const tw of st.towers) {
        const [lx, ly] = tw.lantern;
        PX.glow(ctx, lx + co, ly + 1 + cyo, 4, '#ff9a4a', 0.5);
        ctx.fillStyle = '#d8402e'; ctx.fillRect(lx + co, ly + cyo, 1, 2);
        ctx.fillStyle = '#ffd38a'; ctx.fillRect(lx + co, ly + 1 + cyo, 1, 1);
      }
      for (let f = 0; f < st.fires.length; f++) {
        const [x, y] = st.fires[f];
        const X = x + co, Y = y + cyo;
        for (let k = 0; k < 26; k++) {
          const u = k / 26;
          ctx.fillStyle = `rgba(150,142,196,${(0.3 * (1 - u)).toFixed(3)})`;
          ctx.fillRect(Math.round(X - u * u * 16 + Math.sin(k * 0.45 - t * 2 + f) * (0.5 + u * 1.5)), Y - 3 - k, 1 + (k > 12 ? 1 : 0), 1);
        }
        PX.glow(ctx, X, Y - 1, 7, '#ff9a4a', 0.45);
        const fl = Math.floor(t * 9 + f * 3) % 3;
        ctx.fillStyle = C.flame[3]; ctx.fillRect(X - 1, Y - 1, 3, 1);
        ctx.fillStyle = C.flame[2]; ctx.fillRect(X - 1 + (fl === 2 ? 1 : 0), Y - 2, 2, 1);
        ctx.fillStyle = C.flame[1]; ctx.fillRect(X + (fl === 1 ? -1 : 0), Y - 3, 1, 1 + (fl === 0 ? 1 : 0));
      }
      for (const b of st.banners) PX.flag(ctx, b.x + co, b.y + cyo, b.n, b.h, t, b.c, { pole: '#17111f', poleH: b.tall || 12, dir: -1, speed: 5, phase: b.ph, edge: '#e8b44a', tail: !!b.tail });
      // sentries pacing the palisade, torch-bearers climbing the switchback
      for (let k = 0; k < 2; k++) {
        const span = 36, base = k ? fx + 26 : fx - 26 - span;
        const u = (t * 0.06 + k * 0.5) % 2, pos = u < 1 ? u : 2 - u;
        const x = Math.round(base + pos * span) + co, y = yF - 2 + cyo;
        ctx.fillStyle = '#0e0a16'; ctx.fillRect(x, y - 3, 1, 3);
        PX.glow(ctx, x, y - 4, 3, '#ff9a4a', 0.35);
        ctx.fillStyle = '#ffd38a'; ctx.fillRect(x + (u < 1 ? 1 : -1), y - 4, 1, 1);
      }
      {
        const pth = st.path;
        let tot = 0; const seg = [];
        for (let k = 0; k + 1 < pth.length; k++) { const l = Math.hypot(pth[k + 1][0] - pth[k][0], pth[k + 1][1] - pth[k][1]); seg.push(l); tot += l; }
        for (let j = 0; j < 3; j++) {
          let d = (t * 2.2 + (j * tot) / 3) % tot, k = 0;
          while (k < seg.length - 1 && d > seg[k]) { d -= seg[k]; k++; }
          const u = Math.min(1, d / seg[k]);
          const x = Math.round(pth[k][0] + (pth[k + 1][0] - pth[k][0]) * u) + co, y = Math.round(pth[k][1] + (pth[k + 1][1] - pth[k][1]) * u) + cyo;
          ctx.fillStyle = '#0e0a16'; ctx.fillRect(x, y - 2, 1, 2);
          PX.glow(ctx, x, y - 3, 3, '#ff9a4a', 0.4);
          ctx.fillStyle = '#ffd38a'; ctx.fillRect(x, y - 3, 1, 1);
        }
      }

      /* --- the life-lamps --- */
      let mainOn = 1, mainFlare = 0;
      if (since >= 0 && since < 0.35) mainFlare = 1 - since / 0.35;
      else if (since >= 0.35 && since < 3.8) mainOn = since > 3.3 ? (Math.sin(t * 30) > 0 ? 1 : 0) : 0;
      const ringDim = since >= 0 && since < 3.8 ? 0.55 : 1;
      const [mlx, mly] = st.main;
      PX.glow(ctx, mlx + co, mly + cyo - 1, 18, '#ff9a4a', 0.3 * (mainOn ? 1 : 0.4) + 0.25 * mainFlare);
      for (const [x, y, p] of st.lamps) {
        const v = Math.sin(t * 5 + p) + Math.sin(t * 11 + p * 1.3);
        const X = x + co, Y = y + cyo;
        ctx.fillStyle = 'rgba(255,170,90,0.28)'; ctx.fillRect(X - 1, Y - 2, 3, 3);
        ctx.fillStyle = '#3a1e1e'; ctx.fillRect(X, Y, 1, 1);
        ctx.globalAlpha = ringDim;
        ctx.fillStyle = v > 1 ? C.flame[0] : v > -0.8 ? C.flame[1] : C.flame[2];
        ctx.fillRect(X, Y - 1, 1, 1);
        if (v > 0.4) { ctx.fillStyle = C.flame[2]; ctx.fillRect(X, Y - 2, 1, 1); }
        ctx.globalAlpha = 1;
      }
      {
        const X = mlx + co, Y = mly + cyo;
        ctx.fillStyle = '#3a1e1e'; ctx.fillRect(X - 1, Y, 3, 1);
        ctx.fillStyle = '#6a3a2a'; ctx.fillRect(X, Y - 1, 1, 1);
        if (mainOn) {
          const fl = Math.floor(t * 8) % 4;
          const hh = 3 + (fl === 1 ? 1 : 0) + Math.round(mainFlare * 4);
          PX.glow(ctx, X, Y - 3, 6 + mainFlare * 6, '#ffd38a', 0.55);
          ctx.fillStyle = C.flame[2]; ctx.fillRect(X - (mainFlare > 0.3 ? 1 : 0), Y - 1 - hh, 1 + (mainFlare > 0.3 ? 2 : 0), hh);
          ctx.fillStyle = C.flame[1]; ctx.fillRect(X, Y - hh, 1, hh - 1);
          ctx.fillStyle = C.flame[0]; ctx.fillRect(X, Y - hh + 1, 1, Math.max(1, hh - 3));
        } else {
          ctx.fillStyle = 'rgba(200,190,230,0.5)';
          for (let k = 0; k < 7; k++) ctx.fillRect(X + Math.round(Math.sin(t * 2 + k * 0.8) * (k * 0.4)), Y - 2 - k, 1, 1);
          ctx.fillStyle = '#ff5a3c'; ctx.fillRect(X, Y - 1, 1, 1);
        }
      }

      /* --- the people on the terrace ---
         Zhuge Liang kneels before his life-lamp, fan in hand; two halberdiers stand guard. As the star
         lands, Wei Yan bursts onto the terrace (in the novel his rush is what knocks the lamp out);
         Zhuge Liang sinks down, Wei Yan drops to his knees, and torch-bearers run in from the camp. */
      {
        const X0 = mlx + co, Y0 = mly + cyo + 1;
        const fig = (x, y, rows) => { for (const [dx, dy, c, ww, hh] of rows) { ctx.fillStyle = c; ctx.fillRect(x + dx, y + dy, ww || 1, hh || 1); } };
        // guards at the terrace corners
        for (const sd of [-1, 1]) {
          const gx = X0 + sd * (st.pH - 3), alert = since >= 0 && since < 4.5;
          fig(gx, Y0, [[0, -4, '#140e1c', 1, 4], [0, -5, '#c89070'], [0, -6, '#2a1e30'], [sd, -3, '#140e1c'], [sd * 2, alert ? -9 : -8, '#5a4a62', 1, 7], [sd * 2, alert ? -10 : -9, '#d8d0e0']]);
        }
        // Zhuge Liang: white robe, dark scholar's cap, feather fan
        const zx = X0 - 4;
        if (since >= 0.5 && since < 3.8) {
          fig(zx - 2, Y0, [[0, -1, '#e8e4f0', 4, 1], [-1, -1, '#c89070'], [-2, -1, '#20182a']]);
        } else {
          const fan = Math.floor(t * 2.4) % 2;
          fig(zx, Y0, [[-1, -1, '#e8e4f0', 3, 1], [-1, -2, '#d6d0e6', 3, 1], [0, -3, '#e8e4f0', 2, 1], [0, -4, '#c89070'], [0, -5, '#20182a'], [-1, -5, '#20182a'], [2, fan ? -3 : -4, '#f4f4ff'], [3, fan ? -4 : -5, '#f4f4ff']]);
        }
        // Wei Yan: dark armour, red plume, running in from the right
        const run = 0.9;
        if (since > -run && since < 3.8) {
          const u = PX.clamp((since + run) / run, 0, 1);
          const wx = Math.round(X0 + st.pH + 4 - u * (st.pH - 1)), step = Math.floor(t * 12) % 2;
          if (u < 1) fig(wx, Y0, [[0, -4, '#2a1a22', 2, 3], [step ? -1 : 1, -1, '#2a1a22'], [step ? 1 : 0, -1, '#2a1a22'], [0, -5, '#c89070'], [0, -6, '#3a2a30', 2, 1], [1, -7, '#e0402e'], [2, -8, '#e0402e'], [-1, -3, '#8a8296', 1, 1]]);
          else fig(wx, Y0, [[0, -2, '#2a1a22', 2, 2], [-1, -1, '#2a1a22'], [-1, -3, '#c89070'], [-1, -4, '#3a2a30'], [0, -5, '#e0402e']]);
        }
        // torch-bearers converge on the tent after the impact
        if (since >= 0.2 && since < 4.2) {
          const u = PX.smooth(PX.clamp((since - 0.2) / 2.2, 0, 1)), fade = PX.clamp((4.2 - since) / 0.8, 0, 1);
          for (let j = 0; j < 8; j++) {
            const sd = j % 2 ? 1 : -1, d0 = 34 + (j >> 1) * 16, d1 = st.pH + 4 + (j >> 1) * 4;
            const x = Math.round(X0 + sd * (d0 + (d1 - d0) * u)), y = Math.round(st.yF + cyo - 2 - (j >> 1) % 2);
            const bob = Math.floor(t * 10 + j) % 2;
            ctx.globalAlpha = fade;
            ctx.fillStyle = '#0e0a16'; ctx.fillRect(x, y - 3 + bob, 1, 3);
            PX.glow(ctx, x - sd, y - 5, 3, '#ff9a4a', 0.45);
            ctx.fillStyle = '#ffd38a'; ctx.fillRect(x - sd, y - 5 + bob, 1, 1);
            ctx.globalAlpha = 1;
          }
        }
      }

      /* --- the falling star: a long fall, then two rebounds over the camp, then the last impact --- */
      const I = [fx + co + 1, st.tentTop + 4 + cyo];
      const k = st.tall ? 1 : 1.3;
      const P1 = [I[0] + Math.round(20 * k), I[1]], P2 = [I[0] + Math.round(8 * k), I[1]];
      const Cc = [S[0] - (S[0] - P1[0]) * 0.15, S[1] + (P1[1] - S[1]) * 0.05];
      const head = (u) => {
        if (u < F1) {
          const p = u / F1, e = 0.3 * p + 0.7 * p * p, A = (1 - e) * (1 - e), B = 2 * e * (1 - e), D = e * e;
          return [A * S[0] + B * Cc[0] + D * P1[0], A * S[1] + B * Cc[1] + D * P1[1]];
        }
        if (u < F1 + B1) { const p = (u - F1) / B1; return [P1[0] + (P2[0] - P1[0]) * p, P1[1] - 18 * k * 4 * p * (1 - p)]; }
        const p = Math.min(1, (u - F1 - B1) / B2); return [P2[0] + (I[0] - P2[0]) * p, P2[1] - 8 * k * 4 * p * (1 - p)];
      };
      if (!st.trail || ph < 0 || (st.trail.length && st.trail[st.trail.length - 1][2] > ph)) st.trail = [];
      if (falling) {
        const [hx, hy] = head(ph);
        st.trail.push([hx, hy, ph]);
        while (st.trail.length && ph - st.trail[0][2] > 0.42) st.trail.shift();
        const p = Math.min(1, ph / F1), e = 0.3 * p + 0.7 * p * p;
        ctx.fillStyle = `rgba(170,30,60,${(0.05 + 0.14 * e).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
        // the tail, from the head's recent path: thick and white-hot near the head, thin and dark red behind
        const tr = st.trail;
        for (let i = 1; i < tr.length; i++) {
          const [x0, y0] = tr[i - 1], [x1, y1] = tr[i];
          const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
          for (let j = 0; j < n; j++) {
            const u = j / n, f = 1 - (ph - (tr[i - 1][2] + (tr[i][2] - tr[i - 1][2]) * u)) / 0.42;
            const X = Math.round(x0 + (x1 - x0) * u), Y = Math.round(y0 + (y1 - y0) * u);
            if (f > 0.45 && (i + j) % 3 === 0) { ctx.fillStyle = 'rgba(255,70,70,0.08)'; ctx.fillRect(X - 3, Y - 3, 7, 7); }
            if (f > 0.25) { ctx.fillStyle = C.red[f > 0.7 ? 4 : 5]; ctx.fillRect(X - 1, Y - 1, 3, 3); }
            ctx.fillStyle = f > 0.88 ? C.red[1] : f > 0.62 ? C.red[2] : f > 0.32 ? C.red[3] : C.red[4];
            const th = f > 0.55 ? 2 : 1;
            ctx.fillRect(X, Y, th, th);
            if (f > 0.92) { ctx.fillStyle = C.red[0]; ctx.fillRect(X, Y, 1, 1); }
          }
        }
        redStar(ctx, hx, hy, ph < F1 ? 6 + Math.round((1 - e) * 3) : 5, 1, Math.floor(t * 14) % 2 === 0);
        // it sheds sparks as it goes
        if (dt > 0) for (let j = 0; j < 3; j++) st.sparks.add({ x: hx + (Math.random() - 0.5) * 3, y: hy + (Math.random() - 0.5) * 3, vx: (Math.random() - 0.3) * 14, vy: Math.random() * 10 - 4, life: 0.5 + Math.random() * 0.5, max: 1 });
        // a smaller crash at each rebound
        for (const [at, P] of [[F1, P1], [F1 + B1, P2]]) {
          const d = ph - at;
          if (d < 0 || d > 0.3) continue;
          if (st.lastTouch !== cycle * 10 + at) {
            st.lastTouch = cycle * 10 + at;
            for (let j = 0; j < 14; j++) { const an = Math.PI + Math.random() * Math.PI, v = 8 + Math.random() * 20; st.sparks.add({ x: P[0], y: P[1], vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.7, life: 0.6 + Math.random() * 0.5, max: 1.1 }); }
          }
          const fl = 1 - d / 0.3;
          ctx.fillStyle = `rgba(255,60,60,${(0.22 * fl).toFixed(3)})`;
          ctx.fillRect(0, 0, w, h);
          const rr = Math.round(3 + d * 60);
          ctx.fillStyle = `rgba(255,160,110,${(0.6 * fl).toFixed(3)})`;
          for (let an = 0; an < 40; an++) { const A = (an / 40) * Math.PI * 2; ctx.fillRect(Math.round(P[0] + Math.cos(A) * rr), Math.round(P[1] + 5 + Math.sin(A) * rr * 0.22), 1, 1); }
          PX.glow(ctx, P[0], P[1] + 2, 8, '#ff3b2f', 0.5 * fl);
        }
      }
      if (since >= 0 && since < 2.6) {
        if (st.lastImpact !== cycle) {
          st.lastImpact = cycle;
          for (let k2 = 0; k2 < 40; k2++) {
            const a = Math.PI + Math.random() * Math.PI, v = 10 + Math.random() * 34;
            st.sparks.add({ x: I[0], y: I[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7, life: 1 + Math.random() * 0.8, max: 1.8 });
          }
        }
        const fl = Math.max(0, 1 - since / 0.8);
        if (fl > 0) {
          ctx.fillStyle = `rgba(255,60,60,${(0.5 * fl * fl).toFixed(3)})`;
          ctx.fillRect(0, 0, w, h);
          // a pillar of red light stands up out of the tent
          const pw = Math.max(1, Math.round(4 * fl));
          ctx.fillStyle = `rgba(255,90,70,${(0.55 * fl).toFixed(3)})`;
          ctx.fillRect(I[0] - pw, 0, pw * 2 + 1, I[1]);
          ctx.fillStyle = `rgba(255,220,190,${(0.7 * fl).toFixed(3)})`;
          ctx.fillRect(I[0], 0, 1, I[1]);
          for (let r2 = 0; r2 < 2; r2++) {
            const rr = Math.round(4 + (since - r2 * 0.12) * 90);
            if (rr < 4) continue;
            ctx.fillStyle = `rgba(255,160,110,${(0.7 * fl * (r2 ? 0.6 : 1)).toFixed(3)})`;
            for (let a = 0; a < 90; a++) {
              const an = (a / 90) * Math.PI * 2;
              ctx.fillRect(Math.round(I[0] + Math.cos(an) * rr), Math.round(I[1] + 6 + Math.sin(an) * rr * 0.22), 2, 1);
            }
          }
        }
        PX.glow(ctx, I[0], I[1] + 2, Math.round(18 * (1 - since / 2.6)) + 2, '#ff3b2f', 0.6 * (1 - since / 2.6));
        // embers drift up from where it fell
        if (since < 2 && Math.random() < dt * 14) st.sparks.add({ x: I[0] + (Math.random() - 0.5) * 10, y: I[1], vx: (Math.random() - 0.5) * 4, vy: -10 - Math.random() * 10, life: 1.4, max: 1.4, up: 1 });
      }
      st.sparks.step(dt, (q, d) => { if (!q.up) q.vy += 14 * d; });
      for (const q of st.sparks.p) {
        ctx.fillStyle = q.life > q.max * 0.6 ? C.red[1] : q.life > q.max * 0.3 ? C.red[2] : C.red[4];
        ctx.fillRect(Math.round(q.x), Math.round(q.y), 1, 1);
      }

      /* --- ground mist, golden field with wind waves --- */
      const mo = Math.round((t * 2.5) % 80);
      ctx.globalAlpha = 0.5;
      ctx.drawImage(st.mist, co - mo, st.yB - 7 + cyo);
      ctx.globalAlpha = 1;
      const fo = ox(0.7), fyo = oy(10);
      ctx.drawImage(st.field, fo, fyo);
      const gust = since >= 0 && since < 2 ? Math.max(0, 1 - since / 2) * 0.5 : 0;
      for (const wv of st.waves) {
        const span = W + 80;
        const cx0 = ((wv.x - t * (wv.v + gust * 40)) % span + span) % span - 40 + fo;
        const y = wv.y + fyo;
        const rx = wv.rx * (1 + gust);
        ctx.fillStyle = C.field.wave;
        ctx.fillRect(Math.round(cx0 - rx), y, Math.round(rx * 2), 1);
        ctx.fillRect(Math.round(cx0 - rx * 0.6), y - 1, Math.round(rx * 1.2), 1);
        ctx.fillStyle = C.field.waveHi;
        ctx.fillRect(Math.round(cx0 - rx * 0.45), y - 1, Math.round(rx * 0.7), 1);
        ctx.fillRect(Math.round(cx0 - rx * 0.2), y - 2, Math.round(rx * 0.35), 1);
      }

      /* --- foreground: ground, wind-combed grass, blowing leaves --- */
      const fgx = Math.round(-mxp * 4), fgy = oy(12);
      ctx.drawImage(st.fgGround, fgx, fgy);
      const wind = (x) => PX.clamp(0.42 + 0.26 * Math.sin(t * 1.15 - x * 0.035) + 0.12 * Math.sin(t * 2.4 - x * 0.09 + 1) + gust, 0, 1);
      for (const c of st.clumps) {
        const fi = Math.round(wind(c.x + c.ph * 3) * (NF - 1));
        ctx.drawImage(c.frames[fi], c.x - c.ox + fgx, c.y - c.oy + fgy);
      }
      if (Math.random() < dt * (2.2 + gust * 10)) {
        st.leaves.add({ x: w + 3, y: yT - 30 + Math.random() * (h - yT + 10), vx: -(16 + Math.random() * 18), vy: 2 + Math.random() * 5, life: 18, max: 18, p: Math.random() * 6, c: C.leaves[Math.floor(Math.random() * 4)] });
      }
      st.leaves.step(dt, (q, d) => { q.x -= gust * 30 * d; if (q.x < -4 || q.y > h) q.life = 0; });
      for (const q of st.leaves.p) {
        const fr = Math.floor(t * 8 + q.p) % 4;
        const X = Math.round(q.x), Y = Math.round(q.y + Math.sin(t * 2.5 + q.p) * 3);
        ctx.fillStyle = q.c;
        if (fr === 0) ctx.fillRect(X, Y, 2, 1);
        else if (fr === 1) { ctx.fillRect(X, Y, 1, 1); ctx.fillRect(X + 1, Y + 1, 1, 1); }
        else if (fr === 2) ctx.fillRect(X, Y, 1, 2);
        else ctx.fillRect(X, Y, 1, 1);
      }
      ctx.drawImage(st.edge, 0, h - st.edge.height);
    },
  });
})();
