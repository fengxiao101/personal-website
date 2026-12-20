/* =====================================================================
   FLOOD — 水淹七軍 · The Flooding of the Seven Armies, Fancheng, AD 219
   An autumn storm; the Han has burst its banks. Fancheng stands half
   drowned against a break of cold light on the horizon; Yu Jin's camp is
   swallowed by the flood while a fleet under green banners rides the
   current toward the walls. Dark massifs pour torrents; bruised thunder-
   heads light from within; lightning reveals every rim.
   Key light: the pale break in the storm behind the city (upper right of
   the plain). Everything is lit on the side that faces it.
   ===================================================================== */
(function () {
  const K = PX.K;
  const C = {
    sky: ['#0d1124', '#11162d', '#161b36', '#1b213e', '#212746', '#282e4f', '#303757', '#3a415f', '#454d68', '#525b71', '#606b79', '#707b81'],
    gap: ['#6c7884', '#8a979a', '#adb8b0', '#d2d8c6', '#eeecd8', '#fffbea'],
    streakDark: '#2c3250', streakLit: '#b4c0ac',
    shelf: { dark: '#141830', base: '#1c2140', lit: '#2a3156', rim: '#3e4774', hi: '#7a84a4' },
    tower: ['#7a7ea8', '#4e5382', '#363a64', '#252848'],
    towerLit: ['#f2f2ff', '#bcbef0', '#8486c6', '#50528c'],
    scud: ['#6a7496', '#3e4468', '#2a2e4c', '#1e2240'],
    curtain: '#8898b2',
    far: { base: '#3d4b60', light: '#58697a', rim: '#8a9c9c', shadow: '#344158', stroke: '#35435a' },
    farMist: '#56687a',
    flank: { base: '#1b2333', light: '#2b3a4a', rim: '#3e5260', shadow: '#151b2a', stroke: '#131927' },
    flankMist: '#33445a',
    fall: ['#f0f6f2', '#b4c8c8', '#7890a0'],
    body: ['#5b6f7a', '#4b6170', '#3e5464', '#324857', '#283c4b', '#1f3140', '#182835', '#13202c', '#0f1a25'],
    foam: ['#7e929a', '#8ea2a6', '#a2b6b4', '#b6c8c2', '#ccdcd4', '#e4eee8'],
    lite: ['#7c929a', '#7e98a0', '#80a0a6', '#7a9ca4', '#6e929c', '#628892'],
    shade: ['#4c606e', '#405464', '#344858', '#2a3c4c', '#203242', '#192836', '#12202c', '#0d1822', '#0a131c'],
    wall: { face: '#2f2a37', faceD: '#27232f', strata: '#25212c', wet: '#1d1a25', bast: '#37313f', bastLit: '#5a5260', bastSh: '#231f2b', top: '#bfc4ae', merlon: '#27232f', merlonLit: '#8c8e86', side: '#5f5862', sideD: '#514b57', sideTop: '#b2b4a2' },
    arch: {
      stone: '#2a2836', stoneLit: '#686874', col: '#6a2a32', colDark: '#2a1820', wall: '#322e3c', wallLit: '#5a5662',
      beam: '#15131c', bracket: '#5a4c48', tile: '#262a3b', tileDark: '#1a1d2b', tileLit: '#57657a', eave: '#11131c',
      ridge: '#0d0f17', win: '#2e1e1c', winLit: '#4a2c24', shadow: '#0d0f17', door: '#15111a',
    },
    winGlow: '#ffb860',
    torch: ['#fff0b0', '#ffc860', '#ff8a3a'],
    wei: '#3b4a86', weiEdge: '#c8a050', weiDown: '#2e3a6c',
    shu: '#3a8a52', shuEdge: '#9ad08a',
    tent: { lit: '#c2b292', mid: '#867862', dark: '#4c4652', trim: '#34437a', door: '#1c1820', ridge: '#c8bca0' },
    wood: ['#2e2428', '#4a3a32', '#76604c', '#a08868'],
    boat: { hull: '#221c24', mid: '#352a30', strake: '#6e5242', rail: '#4e3c34', railLit: '#8a6c52', shield: '#2c6438', shieldLit: '#66ac6a', head: '#15121a' },
    barch: {
      stone: '#2a2230', stoneLit: '#6a5a5a', col: '#6e2a2e', colDark: '#2a1820', wall: '#3e3236', wallLit: '#6e5a52',
      beam: '#15121a', bracket: '#7a5e4c', tile: '#262a3b', tileDark: '#1a1d2b', tileLit: '#57657a', eave: '#11131c',
      ridge: '#0d0f17', win: '#2a1c1a', winLit: '#4a2c24', shadow: '#0d0f17', door: '#15111a',
    },
    crag: { base: '#0d131a', mid: '#151e26', lit: '#22323a', rim: '#4e6a70', crack: '#080c12' },
    willow: { trunk: '#100e14', bark: '#2e2a30', s: ['#17302a', '#24463a', '#3a644c', '#6a9468'] },
    rainFar: '#7c8cac', rainNear: '#c0cede',
    flash: '#dfe4ff',
  };

  /* ------------------------------------------------------------------ helpers */
  const rot = (pts, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
  };

  /** pixels on the silhouette edge of a canvas (top edges, optionally sides) → new canvas */
  function rimOf(cv, hex, sides) {
    const W = cv.width, H = cv.height;
    const a = cv.ctx.getImageData(0, 0, W, H).data;
    const out = new PX.Buf(W, H), c = PX.pack(hex);
    const op = (x, y) => (y < 0 ? 255 : x < 0 || x >= W || y >= H ? 0 : a[(y * W + x) * 4 + 3]);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!op(x, y)) continue;
      if (!op(x, y - 1) || (sides && (!op(x - 1, y) || !op(x + 1, y)))) out.d[y * W + x] = c;
    }
    return out.canvas();
  }

  /* a breaking wave crest drawn as layered crescents (海水 pattern). Light from upper right. */
  const CREST = [[-9, 0.3], [-6, -0.7], [-3.5, -2.1], [-1, -3.3], [1.5, -4.0], [3.6, -3.85], [5.1, -3.0], [5.7, -1.9], [5.2, -1.1], [4.3, -1.5], [3.7, -0.9], [4.6, 0.3]];
  function crest(P, m, cx, by, k, sy, T, R) {
    if (k < 0.95) {
      const hw = Math.max(1, Math.round(4.5 * k));
      P.rect(cx - hw, by - 1, hw * 2, 1, T.lite);
      P.rect(cx, by - 1, hw, 1, T.foam);
      if (k > 0.6) P.rect(cx + 1, by - 2, Math.max(1, hw - 2), 1, T.foam);
      return;
    }
    const sx = 1.1 * k, ky = k * sy;
    const pts = K.spline(CREST.map(([x, y]) => [cx + x * sx, by + y * ky]), 3);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    // trough shadow on the back of the wave
    P.ellipse(cx - 6 * sx, by + 0.5, 4.2 * sx, Math.max(1, 0.8 * k), T.shade);
    P.poly(pts, T.foam, { rec: m });
    const kk = Math.max(1, Math.round(k * 0.55));
    const off = (dx, dy, col) => P.poly(pts.map(([x, y]) => [x + dx, y + dy]), col, { clip: m });
    off(-kk, kk, T.lite);
    off(-2 * kk, Math.round(2.2 * kk), T.mid);
    off(-3 * kk - 1, Math.round(3.4 * kk) + 1, T.body);
    if (k >= 1.7) P.ellipse(cx + 4.4 * sx, by - 1.3 * ky, 0.8 * sx, 0.5 * ky, T.shade, { clip: m });
    // clear the mask for the next crest
    for (let y = Math.max(0, Math.floor(y0) - 1); y <= Math.min(P.h - 1, Math.ceil(y1) + 1); y++) for (let x = Math.max(0, Math.floor(x0) - 1); x <= Math.min(P.w - 1, Math.ceil(x1) + 1); x++) m[y * P.w + x] = 0;
    // foam claws off the curling lip, and spray
    if (k >= 1.25) {
      P.circle(cx + 6.1 * sx + R() * k, by - 2.3 * ky, Math.max(0.8, 0.5 * k), T.foam);
      P.circle(cx + 6.6 * sx + R() * k, by - 1.0 * ky, Math.max(0.6, 0.38 * k), T.foam);
      if (R() < 0.7) P.px(cx + 7.4 * sx + R() * 2 * k, by - 3.2 * ky - R() * k, T.foam);
      for (let i = 0; i < 2; i++) P.px(cx + (R() * 4 - 1) * sx, by - 4.6 * ky - R() * 2 * k, T.foam);
    }
    // foam lace running back along the base
    const n = 1 + Math.round(k);
    for (let i = 0; i < n; i++) {
      const lx = cx - (2 + R() * 7) * sx, ly = by + 1 + Math.floor(R() * (1 + k));
      P.rect(lx, ly, Math.max(2, Math.round((2 + R() * 4) * k)), 1, i === 0 ? T.lite : T.mid);
    }
    P.rect(cx + 2.5 * sx, by + 1, Math.max(2, Math.round(3 * k)), 1, T.foam);
  }

  /** a full-width water row (tileable): a body with a lit lip, crests along the top. 2 variants for churn. */
  function makeRow(f, k, H, seed) {
    const TW = 240;
    const T = {
      body: C.body[Math.min(C.body.length - 1, Math.round(f * (C.body.length - 1)))],
      shade: C.shade[Math.min(C.shade.length - 1, Math.round(f * (C.shade.length - 1)))],
      foam: C.foam[Math.min(C.foam.length - 1, Math.round(f * (C.foam.length - 1)))],
      lite: C.lite[Math.min(C.lite.length - 1, Math.round(f * (C.lite.length - 1)))],
    };
    T.mid = PX.rgb(PX.mix(T.body, T.lite, 0.45)).replace(/rgb\((\d+),(\d+),(\d+)\)/, (_, r, g, b) => '#' + [r, g, b].map((v) => (+v).toString(16).padStart(2, '0')).join(''));
    const ty = Math.ceil(5 * k * 1.25) + 3;
    const TH = ty + H;
    const R = PX.rng(seed);
    const crests = [];
    let x = R() * 20;
    const step = 17 * k + 14;
    while (x < TW - step * 0.4) {
      crests.push([Math.round(x), 0.75 + R() * 0.5, 0.85 + R() * 0.3]);
      x += step * (0.75 + R() * 0.85) + (R() < 0.22 ? step * 1.3 : 0);
    }
    const ripples = [];
    for (let i = 0; i < 10 + k * 4; i++) ripples.push([R() * TW, ty + 2 + Math.floor(R() * (3 + k * 4)), 2 + R() * 5 * k]);
    const tiles = [];
    for (let v = 0; v < 2; v++) {
      const P = new K.Painter(TW, TH);
      const m = new Uint8Array(TW * TH);
      const RV = PX.rng(seed * 7 + v * 131);
      P.rect(0, ty, TW, TH - ty, T.body);
      P.rect(0, ty, TW, 1, T.mid);
      for (const [rx, ry, rl] of ripples) {
        const xx = (rx + v * 3) % TW;
        P.rect(xx, ry, rl, 1, ry < ty + 3 ? T.lite : T.mid);
        if (xx + rl > TW) P.rect(xx - TW, ry, rl, 1, ry < ty + 3 ? T.lite : T.mid);
      }
      for (const [cx, ks, sy] of crests) for (const o of [-TW, 0, TW]) {
        const xx = cx + o;
        if (xx < -14 * k * ks || xx > TW + 14 * k * ks) continue;
        const RR = PX.rng(seed * 13 + cx * 7 + v * 977 + (o + TW));
        crest(P, m, xx, ty + 1, k * ks, sy, T, RR);
      }
      tiles.push(P.canvas());
    }
    return { tiles, ty, TW, k, T };
  }

  /**
   * A cumulonimbus: a column profile [[dy, halfW, shift], ...] (base → anvil top) edged with
   * cauliflower lobes, shaded in layered crescents toward the light (lx = +1 light from the right).
   */
  function thunderhead(W, H, ax, ay, prof, tones, lx, seed) {
    const P = new K.Painter(W, H), R = PX.rng(seed);
    const [hi, lt, md, sh] = tones;
    const m = new Uint8Array(W * H);
    const L = prof.map(([dy, hw, sx = 0]) => [ax + sx - hw, ay + dy]);
    const Rt = prof.map(([dy, hw, sx = 0]) => [ax + sx + hw, ay + dy]);
    P.poly([...L, ...Rt.slice().reverse()], null, { rec: m });
    const lobes = [];
    const edge = (pts, side) => {
      for (let i = 0; i + 1 < pts.length; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
        const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 9));
        for (let k = 0; k < n; k++) {
          const f = k / n, y = y0 + (y1 - y0) * f;
          if (y > ay - 6) continue;
          const top = i >= pts.length - 3;
          lobes.push([x0 + (x1 - x0) * f + side * (top ? 2 : 1), y, top ? 6 + R() * 4 : 8 + R() * 6]);
        }
      }
    };
    edge(L, -1); edge(Rt, 1);
    const [tlx, tly] = L[L.length - 1], [trx, try_] = Rt[Rt.length - 1];
    for (let x = tlx + 6; x < trx - 4; x += 8) lobes.push([x, tly + (try_ - tly) * ((x - tlx) / (trx - tlx)) + 2, 5 + R() * 4]);
    for (const [x, y, r] of lobes) P.circle(x, y, r, null, { rec: m });
    for (let i = (ay + 1) * W; i < m.length; i++) m[i] = 0; // flat base
    const fillAll = (dx, dy, col) => {
      P.poly([...L, ...Rt.slice().reverse()].map(([x, y]) => [x + dx, y + dy]), col, { clip: m });
      for (const [x, y, r] of lobes) P.circle(x + dx, y + dy, r, col, { clip: m });
    };
    fillAll(0, 0, hi);
    fillAll(-lx * 2, -1, lt);
    fillAll(-lx * 5, -2, md);
    fillAll(-lx * 11, -3, sh);
    // internal billows: crescents inside the body
    for (let i = 0; i < prof.length - 2; i++) {
      const [dy, hw, sx = 0] = prof[i];
      for (let k = 0; k < 2; k++) {
        const x = ax + sx + (R() - 0.3) * hw * 0.9 * lx, y = ay + dy - 4 - R() * 10, r = 7 + R() * 6;
        P.circle(x, y, r, md, { clip: m });
        P.circle(x - lx * 2, y - 1, r, sh, { clip: m });
      }
    }
    // shadowed flat base
    P.rect(0, ay - 2, W, 3, sh, { clip: m });
    return P.canvas();
  }

  /** a ridge tent (pitched, gable end toward the left), optionally tilted as it sinks */
  function tent(P, x, base, tw, th, ang, T) {
    const hw = tw / 2;
    const R = (pts) => rot(pts, x, base, ang);
    const at = (hh) => hw * (1 - hh / th) + 0.8;
    P.poly(R([[x - hw, base], [x - 0.8, base - th], [x + 0.8, base - th], [x + hw, base]]), T.mid);
    P.poly(R([[x + 0.3, base - th], [x + 0.8, base - th], [x + hw, base], [x + 0.3, base]]), T.lit);
    P.poly(R([[x - hw * 0.55, base], [x - 0.6, base - th + 1], [x - 0.2, base - th + 1], [x - hw * 0.3, base]]), T.dark);
    P.poly(R([[x - at(3), base - 3], [x + at(3), base - 3], [x + at(2), base - 2], [x - at(2), base - 2]]), T.trim);
    P.poly(R([[x - at(th * 0.62), base - th * 0.62], [x + at(th * 0.62), base - th * 0.62], [x + at(th * 0.62 - 1), base - th * 0.62 + 1], [x - at(th * 0.62 - 1), base - th * 0.62 + 1]]), T.trim);
    P.poly(R([[x + 1, base], [x + 2.5, base - th * 0.45], [x + 4, base]]), T.door);
    const [px, py] = R([[x, base - th - 3]])[0];
    const [qx, qy] = R([[x, base - th]])[0];
    P.line(qx, qy, px, py, T.door);
    P.px(px + 1, py, '#8a2e2e');
  }
  function tentOld(P, x, base, tw, th, ang, T) {
    const hx = tw / 2;
    const roof = rot([[x - hx + 2, base - th], [x + hx, base - th], [x + hx + 3, base - 2], [x - hx + 4, base - 2]], x, base, ang);
    const gable = rot([[x - hx - 1, base], [x - hx + 2, base - th], [x - hx + 5, base]], x, base, ang);
    const skirt = rot([[x - hx + 4, base - 3], [x + hx + 3, base - 3], [x + hx + 3, base], [x - hx + 4, base]], x, base, ang);
    P.poly(skirt, T.mid);
    P.poly(roof, T.lit);
    const rr = rot([[x - hx + 2, base - th], [x + hx, base - th], [x + hx + 1, base - th + 1], [x - hx + 2, base - th + 1]], x, base, ang);
    P.poly(rr, T.ridge);
    const eave = rot([[x - hx + 4, base - 3], [x + hx + 3, base - 3], [x + hx + 3, base - 2], [x - hx + 4, base - 2]], x, base, ang);
    P.poly(eave, T.trim);
    P.poly(gable, T.dark);
    const door = rot([[x - hx + 1.5, base], [x - hx + 2, base - th * 0.5], [x - hx + 2.6, base]], x, base, ang);
    P.poly(door, T.door);
  }

  /** a war boat (蒙衝/斗艦) facing right. Returns sprite + live banner/oar anchors */
  function makeBoat(L) {
    const u = L / 48;
    const big = L >= 30;
    const W = Math.round(L + 10), H = Math.round(40 * u) + 8;
    const P = new K.Painter(W, H);
    const B = H - 1, ox = 4;
    const X = (x) => ox + x;
    const hull = [[X(0), B - 10.5 * u], [X(4 * u), B - 8 * u], [X(L - 10 * u), B - 8 * u], [X(L - 2.5 * u), B - 11.5 * u], [X(L + 0.5), B - 12 * u], [X(L - 3 * u), B - 5 * u], [X(L - 9 * u), B + 0.5], [X(7 * u), B + 0.5], [X(1.5 * u), B - 5 * u]];
    const hm = new Uint8Array(W * H);
    P.poly(hull, C.boat.strake, { rec: hm });
    P.poly(hull.map(([x, y]) => [x - 0.6, y + Math.max(1, 1.6 * u)]), C.boat.mid, { clip: hm });
    P.poly(hull.map(([x, y]) => [x - 1, y + Math.max(2, 3.4 * u)]), C.boat.hull, { clip: hm });
    if (big) P.line(X(5 * u), B - Math.round(4 * u), X(L - 7 * u), B - Math.round(4 * u), C.boat.mid, { clip: hm });
    const deckY = Math.round(B - 8 * u);
    const pH = Math.max(2, Math.round(4 * u));
    const px0 = Math.round(X(5 * u)), px1 = Math.round(X(L - 11 * u));
    P.rect(px0, deckY - pH, px1 - px0, pH, C.boat.rail);
    P.rect(px0, deckY - pH, px1 - px0, 1, C.boat.railLit);
    const heads = [];
    if (big) {
      for (let x = px0 + 1; x < px1 - 1; x += 3) {
        P.rect(x, deckY - pH + 1, 2, pH - 1, C.boat.shield);
        P.px(x + 1, deckY - pH + 1, C.boat.shieldLit);
      }
      for (let x = px0 + 3; x < px1 - 2; x += 5) heads.push(x);
      for (const hx of heads) P.px(hx, deckY - pH - 1, C.boat.head);
    }
    const cx = Math.round(X(L * 0.38));
    const wins = [];
    const h1 = K.hall(P, cx, deckY - pH + 1, { w: Math.max(7, Math.round(17 * u)) | 1, wallH: Math.max(3, Math.round(6 * u)), roofH: Math.max(2, Math.round(4 * u)), pal: C.barch, sun: 1, bays: big ? 3 : 1, noBase: true, door: false });
    wins.push(...h1.windows);
    let top = h1.top;
    if (big) {
      const h2 = K.hall(P, cx, h1.roofY + 3, { w: Math.round(10 * u) | 1, wallH: Math.max(3, Math.round(4 * u)), roofH: Math.max(2, Math.round(4 * u)), pal: C.barch, sun: 1, bays: 1, noBase: true, door: false });
      wins.push(...h2.windows);
      top = h2.top;
    }
    // bow ram and stern sweep
    P.line(X(L + 0.5), B - 12 * u, X(L + 3 * u), B - 14 * u, C.boat.strake);
    P.line(X(0), B - 10.5 * u, X(-2 * u), B - 13 * u, C.boat.strake);
    const banners = [{ x: cx - 1, y: top - Math.round(11 * u), w: Math.max(3, Math.round(7 * u)), h: Math.max(2, Math.round(4.5 * u)), poleH: Math.round(11 * u) + 2, tail: 1 }];
    if (big) {
      banners.push({ x: Math.round(X(L - 9 * u)), y: deckY - pH - Math.round(10 * u), w: Math.round(4 * u) + 1, h: Math.round(3 * u) + 1, poleH: Math.round(10 * u) });
      banners.push({ x: Math.round(X(3 * u)), y: deckY - Math.round(14 * u), w: Math.round(4 * u) + 1, h: Math.round(3 * u) + 1, poleH: Math.round(9 * u) });
    }
    const oars = [];
    if (big) for (let x = X(9 * u); x < X(L - 14 * u); x += Math.max(3, 4 * u)) oars.push(Math.round(x));
    return { cv: P.canvas(), ox, B, H, W, banners, oars, wins, u, deckY, L };
  }

  /** a jagged lightning bolt with forks, drawn crisp */
  function boltCanvas(W, H, x0, y0, x1, y1, seed) {
    const P = new K.Painter(W, H);
    const R = PX.rng(seed);
    const path = (ax, ay, bx, by, segs, jag) => {
      const pts = [[ax, ay]];
      for (let i = 1; i < segs; i++) {
        const f = i / segs;
        pts.push([Math.round(ax + (bx - ax) * f + (R() - 0.5) * jag), Math.round(ay + (by - ay) * f + (R() - 0.5) * 3)]);
      }
      pts.push([bx, by]);
      return pts;
    };
    const main = path(x0, y0, x1, y1, Math.max(6, Math.round((y1 - y0) / 7)), 14);
    const forks = [];
    for (let i = 0; i < 3; i++) {
      const j = 1 + Math.floor(R() * (main.length - 3));
      const [ax, ay] = main[j];
      const dir = R() < 0.5 ? -1 : 1;
      const len = 14 + R() * 22;
      forks.push(path(ax, ay, ax + dir * len * 0.8, ay + len, 4, 8));
    }
    const stroke = (pts, col, wdt) => {
      for (let i = 0; i + 1 < pts.length; i++) for (let d = -wdt; d <= wdt; d++) P.line(pts[i][0] + d, pts[i][1], pts[i + 1][0] + d, pts[i + 1][1], col);
    };
    for (const f of forks) stroke(f, '#8c8ad6', 1);
    stroke(main, '#9c9ae0', 2);
    for (const f of forks) stroke(f, '#e8e8ff', 0);
    stroke(main, '#c8c8ff', 1);
    stroke(main, '#ffffff', 0);
    return P.canvas();
  }

  /* lightning timetable (cycle of 15s); prewarm lands 0.3s after the first strike */
  const CYCLE = 15;
  const STRIKES = [{ at: 2.0, b: 0 }, { at: 6.6, b: 1 }, { at: 6.95, b: 1 }, { at: 9.6, b: -1 }, { at: 12.4, b: 2 }];
  const envOf = (d) => (d < 0 ? 0 : d < 0.05 ? 1 : d < 0.1 ? 0.35 : d < 0.16 ? 0.95 : Math.exp(-(d - 0.16) * 5));

  PX.define('flood', {
    pixelH: 240,
    minW: 190,
    seed: 219,
    prewarm: 2.3,
    build(s) {
      const { w, h, st } = s;
      const tall = h > w * 0.9;
      const pad = 12, W = w + pad * 2;
      const X = (x) => x + pad;
      st.pad = pad;
      const hz = tall ? Math.round(h * 0.5) : Math.round(h * 0.56);
      st.hz = hz;
      const cityX = tall ? Math.round(w / 2) + 4 : Math.round(w * 0.6);
      const hw = tall ? 78 : Math.max(80, Math.min(104, Math.round(w * 0.19)));
      const gapX = cityX + (tall ? 18 : 34);
      const cityBase = hz + (tall ? 16 : 12);
      st.cityX = cityX; st.gapX = gapX; st.cityBase = cityBase;

      /* ---------------- sky ---------------- */
      const sky = new K.Painter(W, hz + 2);
      K.skyBands(sky, 0, hz + 2, C.sky, { curve: 1.15 });
      const gx = X(gapX);
      [[210, 56], [158, 40], [112, 27], [72, 16], [38, 8], [16, 3]].forEach(([rx, ry], i) => sky.ellipse(gx, hz - 10, rx * (tall ? 0.7 : 1), ry, C.gap[i], { pat: (x, y) => y <= hz + 1 }));
      st.rays = (() => { const r = new K.Painter(W, hz + 2); [[-2.2, 0.05], [-1.75, 0.035], [-1.3, 0.045], [-0.95, 0.03]].forEach(([a, wd]) => { const L = 400; r.poly([[gx, hz - 8], [gx + Math.cos(a - wd) * L, hz - 8 + Math.sin(a - wd) * L], [gx + Math.cos(a + wd) * L, hz - 8 + Math.sin(a + wd) * L]], '#e8ecd8'); }); return r.canvas(); })();
      // stratus lanes across the light
      const SRs = PX.rng(31);
      [[-120, -18, 70, 1.4], [30, -24, 90, 1.2], [-40, -9, 60, 1], [90, -13, 50, 1], [-170, -30, 60, 1.5], [150, -34, 70, 1.6]].forEach(([dx, dy, len, th]) => {
        sky.ellipse(gx + dx * (tall ? 0.6 : 1), hz + dy, len * (tall ? 0.6 : 1), th, C.streakDark);
      });
      [[-60, -15, 26], [60, -20, 22], [10, -6, 30]].forEach(([dx, dy, len]) => sky.ellipse(gx + dx * (tall ? 0.6 : 1), hz + dy, len * (tall ? 0.6 : 1), 0.8, C.streakLit));
      st.sky = sky.canvas();
      const shelfY = Math.round(hz * (tall ? 0.24 : 0.26));
      st.shelfY = shelfY;

      const mkCloud = (blobs, tones, light, bw, bh, ax, ay) => {
        const p = new K.Painter(bw, bh);
        K.cloud(p, ax, ay, blobs, tones, light);
        return p.canvas();
      };

      /* ---------------- storm masses under the shelf (sprites: normal + lightning-lit), lit toward the break ---------------- */
      const sc = tall ? 0.8 : 1.3;
      const sb = (list, k) => list.map(([x, y, r]) => [x * k, y * k, r * k]);
      const massA = sb([[0, 0, 14], [18, -3, 16], [36, 0, 13], [52, 3, 10], [64, 5, 7], [-18, 1, 12], [-34, 4, 9], [-46, 6, 6], [6, -18, 14], [24, -20, 14], [42, -12, 10], [-12, -16, 12], [-28, -10, 9], [12, -32, 12], [-4, -30, 10], [28, -30, 10], [10, -44, 9], [-14, -40, 7]], sc);
      const massB = sb([[0, 0, 12], [-16, -2, 13], [-32, 1, 10], [-44, 4, 7], [14, 2, 9], [26, 5, 6], [-6, -15, 12], [-22, -14, 10], [8, -12, 9], [-12, -27, 9], [2, -25, 8], [-26, -26, 6]], sc * 0.95);
      const stormT = ['#7c84aa', '#4a5180', '#30365c', null];
      const stormL = ['#f2f2ff', '#b8bcec', '#7c80c0', null];
      const A = [Math.round(150 * sc), Math.round(80 * sc), Math.round(66 * sc), Math.round(64 * sc)];
      const Bc = [Math.round(110 * sc), Math.round(66 * sc), Math.round(66 * sc), Math.round(52 * sc)];
      st.clouds = [
        { n: mkCloud(massA, stormT, [1, 0.5], ...A), l: mkCloud(massA, stormL, [1, 0.5], ...A), x: (tall ? Math.round(w * 0.2) : Math.round(w * 0.26)) - A[2], y: hz - (tall ? 52 : 34) - A[3], amp: 3, ph: 0 },
        { n: mkCloud(massB, stormT, [-1, 0.5], ...Bc), l: mkCloud(massB, stormL, [-1, 0.5], ...Bc), x: (tall ? Math.round(w * 0.86) : Math.round(w * 0.9)) - Bc[2], y: hz - (tall ? 62 : 40) - Bc[3], amp: 2, ph: 2 },
      ];

      /* ---------------- the shelf: a dark overcast whose scalloped underside catches the light ---------------- */
      const rolls = new K.Painter(W, hz + 2);
      const SR = PX.rng(31);
      const roll = (circles, tn, solidTop) => {
        const m = new Uint8Array(W * (hz + 2));
        for (const [x, y, r] of circles) rolls.circle(x, y, r, null, { rec: m });
        rolls.rect(0, 0, W, solidTop, null, { rec: m });
        rolls.rect(0, 0, W, solidTop, tn.base);
        for (const [x, y, r] of circles) rolls.circle(x, y, r, tn.rim, { clip: m });
        for (const [x, y, r] of circles) rolls.circle(x, y - 1, r, tn.lit, { clip: m });
        for (const [x, y, r] of circles) rolls.circle(x - 1, y - 3, r, tn.base, { clip: m });
        return m;
      };
      const chain = (x0, x1, y, r0, r1, wav) => {
        const out = [];
        for (let x = x0; x < x1;) {
          const r = r0 + SR() * (r1 - r0);
          out.push([x, y + Math.sin(x * 0.03 + 1) * wav + Math.sin(x * 0.071) * wav * 0.4, r]);
          x += r * 1.2;
        }
        return out;
      };
      const r1 = roll(chain(-14, W + 14, shelfY, 7, 16, 6), { base: C.shelf.base, lit: C.shelf.lit, rim: C.shelf.rim }, shelfY - 6);
      roll(chain(-14, W + 14, shelfY - 12, 6, 12, 4), { base: C.shelf.dark, lit: '#1b2040', rim: '#222848' }, shelfY - 16);
      
      // the scallops right over the break catch the most light
      for (let x = 0; x < W; x++) {
        if (Math.abs(x - gx) > 110) continue;
        for (let y = hz; y > 0; y--) if (r1[y * W + x]) { if (((x - gx) * 7) % 5 !== 0) rolls.px(x, y, C.shelf.hi); break; }
      }
      st.rolls = rolls.canvas();
      {
        const b = new PX.Buf(W, hz + 2), c = PX.pack('#8a92cc');
        for (let y = 0; y < hz + 1; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (r1[i] && !r1[i + W]) b.d[i] = c; }
        st.skyRim = b.canvas();
      }
      // scud: low ragged fragments sliding across the light
      const scudB = [[0, 0, 4], [6, -2, 5], [13, 0, 4], [19, 1, 3], [-5, 1, 3]];
      st.scud = [0, 1, 2].map((i) => ({ cv: mkCloud(scudB.map(([x, y, r]) => [x * (1 + i * 0.3), y, r * (1 + i * 0.2)]), C.scud, [1, 1], 50, 20, 12, 12), x: i * 170 + 40, y: hz - 30 - i * 9, v: 4 + i * 1.5 }));

      /* ---------------- rain curtains hanging from the cloud base ---------------- */
      const cur = new K.Painter(W, hz + 2);
      const curtains = tall ? [[0.1, 30], [0.62, 26], [0.88, 20]] : [[0.06, 40], [0.33, 30], [0.5, 22], [0.84, 36]];
      for (const [fx, wd] of curtains) {
        const x0 = X(Math.round(w * fx)), y0 = shelfY + 4, y1 = hz + 1, sl = (y1 - y0) * 0.32;
        cur.poly([[x0, y0], [x0 + wd, y0], [x0 + wd * 0.8 + sl, y1], [x0 - wd * 0.1 + sl, y1]], C.curtain);
      }
      st.curtain = cur.canvas();

      /* ---------------- far range: hazy, opening into a valley under the light ---------------- */
      const pf = new K.Painter(W, hz + 3);
      const fs = tall ? 0.55 : 1;
      const far = [[-270, 44, 30, 2], [-222, 56, 26, 2.2], [-176, 40, 30, 2], [-134, 30, 26, 1.9], [-96, 17, 26, 1.8], [-58, 9, 26, 1.7], [-18, 5, 30, 1.7], [26, 6, 26, 1.7], [66, 12, 24, 1.8], [104, 30, 28, 1.9], [146, 42, 26, 2.1], [190, 54, 30, 2.2], [236, 40, 28, 2], [280, 48, 26, 2.1]];
      const farL = far.filter((p) => p[0] < 0).map(([dx, ...r]) => [gx + dx * fs, r[0] * (tall ? 1.1 : 1), r[1] * fs, r[2]]);
      const farR = far.filter((p) => p[0] >= 0).map(([dx, ...r]) => [gx + dx * fs, r[0] * (tall ? 1.1 : 1), r[1] * fs, r[2]]);
      K.range(pf, farL, hz + 1, C.far, 1, { seed: 11, band: 4 });
      K.range(pf, farR, hz + 1, C.far, -1, { seed: 12, band: 4 });
      K.mistBand(pf, hz - 7, hz + 3, C.farMist, { a: 1.5, f: 0.05 });
      st.far = pf.canvas();
      st.farRim = rimOf(st.far, C.flash, false);

      /* ---------------- flank massifs with torrents ---------------- */
      const pm = new K.Painter(W, hz + 4);
      const L = tall
        ? [[X(2), 116, 24, 2.4, 0.1], [X(30), 88, 18, 2.5, 0.2], [X(54), 58, 17, 2.3], [X(74), 34, 16, 2]]
        : [[X(10), 104, 28, 2.4, 0.15], [X(44), 86, 22, 2.6, 0.25], [X(76), 64, 21, 2.4], [X(104), 44, 20, 2.2], [X(130), 26, 20, 2]];
      const Rr = tall
        ? [[X(w - 2), 104, 22, 2.4, -0.15], [X(w - 26), 72, 18, 2.4], [X(w - 46), 40, 16, 2.1]]
        : [[X(w - 8), 94, 26, 2.5, -0.2], [X(w - 38), 70, 21, 2.5], [X(w - 64), 46, 20, 2.3], [X(w - 86), 26, 18, 2]];
      const mL = K.range(pm, L, hz + 2, C.flank, 1, { seed: 21, band: 0, below: 3 });
      const mR = K.range(pm, Rr, hz + 2, C.flank, -1, { seed: 22, band: 0, below: 3 });
      const topAt = (m, x) => { x = Math.max(0, Math.min(W - 1, Math.round(x))); for (let y = 0; y < hz + 4; y++) if (m[y * W + x]) return y; return hz + 2; };
      // a haze band between the ranks of peaks
      K.mistBand(pm, hz - 8, hz + 4, C.flankMist, { a: 2, f: 0.07, ph: 1 });
      st.flank = pm.canvas();
      st.flankRim = rimOf(st.flank, C.flash, false);
      const torrentXs = tall ? [[X(16), mL, 1], [X(w - 14), mR, -1]] : [[X(27), mL, 1], [X(60), mL, 1], [X(w - 23), mR, -1]];
      st.torrents = torrentXs.map(([x, m, dir], i) => {
        const y0 = topAt(m, x) + 8;
        const xs = [];
        for (let y = y0; y < hz; y++) xs.push(Math.round(x + (y - y0) * 0.14 * dir + Math.sin(y * 0.18 + i * 2) * 0.7));
        return { y0, xs, w0: 2, w1: tall ? 4 : i === 0 ? 6 : 4, p: i * 2.3 };
      });

      /* ---------------- water rows ---------------- */
      const nRows = tall ? 14 : 12;
      st.rows = [];
      const wTop = hz + 1, wBot = h - 8;
      for (let i = 0; i < nRows; i++) {
        const f = i / (nRows - 1);
        const y = Math.round(wTop + (wBot - wTop) * Math.pow(f, 1.5));
        const k = 0.45 + 2.5 * Math.pow(f, 1.6);
        const row = makeRow(f, k, h - y + 8, 300 + i * 17);
        row.y = y; row.f = f;
        row.v = 3 + 26 * Math.pow(f, 1.2);
        row.bob = 0.3 + 1.5 * f;
        row.ph = i * 1.7;
        row.q = 1 + 5 * f;
        st.rows.push(row);
      }
      const rowAt = (y) => { let r = st.rows[0]; for (const rw of st.rows) if (rw.y <= y) r = rw; return r; };
      st.rowAt = rowAt;

      /* ---------------- the city of Fancheng ---------------- */
      const pc = new K.Painter(W, cityBase + 1);
      const cxp = X(cityX);
      const wallH = tall ? 19 : 22;
      const wy = cityBase - wallH;
      st.windows = [];
      st.torches = [];
      st.cityBanners = [];
      // back wall seen over the roofs (receding, hazier)
      const sideD = tall ? 20 : 28;
      const bwY = wy - (tall ? 9 : 12);
      K.wall(pc, cxp - hw + 12, cxp + hw + sideD - 2, () => bwY, 4, { face: '#2c2a3a', top: '#7c8688', merlon: '#2c2a3a', merlonLit: '#5a6270' });
      // halls inside
      const inner = tall
        ? [[-50, 24, 7, 6], [-12, 30, 8, 7], [44, 22, 6, 5]]
        : [[-70, 28, 8, 7], [-30, 36, 10, 8], [56, 26, 7, 6], [86, 20, 6, 5]];
      for (const [dx, hwid, wh, rh] of inner) {
        const r = K.hall(pc, cxp + dx, wy + 3, { w: hwid | 1, wallH: wh, roofH: rh, pal: C.arch, sun: 1, bays: Math.max(3, Math.round(hwid / 7)) | 1 });
        st.windows.push(...r.windows.filter((wd) => wd.y < wy - 1));
      }
      // the great hall gets an upper storey
      {
        const dx = tall ? -12 : -30, hwid = tall ? 30 : 36;
        const r = K.hall(pc, cxp + dx, wy + 3, { w: hwid | 1, wallH: tall ? 8 : 10, roofH: tall ? 7 : 8, pal: C.arch, sun: 1, bays: 5 });
        const r2 = K.hall(pc, cxp + dx, r.roofY + 4, { w: Math.round(hwid * 0.55) | 1, wallH: 5, roofH: 6, pal: C.arch, sun: 1, bays: 3, noBase: true, door: false });
        st.windows.push(...r2.windows);
      }
      // timber watchtower (望楼) with a lantern
      {
        const tx = cxp + (tall ? 30 : 34), tb0 = wy + 2, th = tall ? 30 : 36;
        for (const ddx of [-3, 3]) pc.line(tx + ddx, tb0, tx + ddx * 0.6, tb0 - th, C.wood[1]);
        for (let yy = tb0 - 4; yy > tb0 - th + 4; yy -= 7) { pc.line(tx - 3, yy, tx + 2, yy - 6, C.wood[1]); pc.line(tx + 3, yy, tx - 2, yy - 6, C.wood[0]); pc.rect(tx - 3, yy, 7, 1, C.wood[2]); }
        pc.rect(tx - 4, tb0 - th, 9, 2, C.wood[2]);
        const r = K.hall(pc, tx, tb0 - th, { w: 9, wallH: 3, roofH: 3, pal: C.arch, sun: 1, bays: 1, noBase: true, door: false });
        st.torches.push({ x: tx - pad, y: tb0 - th - 3, big: 1 });
        st.cityBanners.push({ x: tx - pad, y: r.top - 8, poleH: 8, w: 5, h: 3 });
      }
      // receding right side wall (lit face, toward the light)
      const rx0 = cxp + hw;
      pc.poly([[rx0, wy], [rx0 + sideD, wy - 7], [rx0 + sideD, cityBase - 5], [rx0, cityBase]], C.wall.side);
      for (let yy = wy + 3; yy < cityBase; yy += 3) pc.line(rx0, yy, rx0 + sideD, yy - Math.round(7 * (1 - (yy - wy) / (cityBase - wy) * 0.3)), C.wall.sideD);
      for (let x = 0; x <= sideD; x++) {
        const yy = Math.round(wy - (7 * x) / sideD);
        pc.px(rx0 + x, yy, C.wall.sideTop);
        if (x % 3 !== 2) { pc.px(rx0 + x, yy - 1, C.wall.merlon); pc.px(rx0 + x, yy - 2, C.wall.merlonLit); }
      }
      // front wall: rammed earth, battered, with strata, rain streaks, wet band and bastions
      const fx0 = cxp - hw, fx1 = cxp + hw;
      pc.rect(fx0, wy, fx1 - fx0 + 1, cityBase - wy, C.wall.face);
      pc.rect(fx0, wy + 1, fx1 - fx0 + 1, 4, '#3a3443');
      for (let yy = wy + 5; yy < cityBase; yy += 4) pc.rect(fx0, yy, fx1 - fx0 + 1, 1, C.wall.strata);
      const DR = PX.rng(77);
      for (let i = 0; i < hw / 3; i++) { const sx = fx0 + Math.floor(DR() * hw * 2); pc.rect(sx, wy + 2 + Math.floor(DR() * 4), 1, 3 + Math.floor(DR() * 8), C.wall.faceD); }
      pc.rect(fx0, cityBase - 4, fx1 - fx0 + 1, 4, C.wall.wet);
      pc.rect(fx0, wy, fx1 - fx0 + 1, 1, C.wall.top);
      for (let x = fx0; x <= fx1; x++) if ((x - fx0) % 3 !== 2) { pc.px(x, wy - 1, C.wall.merlon); pc.px(x, wy - 2, (x - fx0) % 3 === 1 ? C.wall.merlonLit : C.wall.merlon); }
      const bastion = (bx, bw, extra) => {
        const top = wy - extra;
        pc.rect(bx - bw / 2, top, bw, cityBase - top, C.wall.bast);
        for (let yy = top + 3; yy < cityBase; yy += 3) pc.rect(bx - bw / 2, yy, bw, 1, C.wall.strata);
        pc.rect(bx + bw / 2 - 1, top, 1, cityBase - top, C.wall.bastLit);
        pc.rect(bx - bw / 2, top, 1, cityBase - top, C.wall.bastSh);
        pc.rect(bx - bw / 2, cityBase - 4, bw - 2, 4, C.wall.wet);
        pc.rect(bx - bw / 2, top, bw, 1, C.wall.top);
        for (let x = Math.round(bx - bw / 2); x < bx + bw / 2; x++) if ((x & 1) === 0) { pc.px(x, top - 1, C.wall.merlon); pc.px(x, top - 2, C.wall.merlonLit); }
      };
      const bastionsAt = tall ? [-52, 52] : [-66, -34, 34, 66];
      st.splashPts = [];
      for (const d of bastionsAt) { bastion(cxp + d, 8, 1); st.splashPts.push(cityX + d); }
      bastion(fx0 + 4, 12, 3); bastion(fx1 - 4, 12, 3);
      st.splashPts.push(cityX - hw + 4, cityX + hw - 4);
      // the gate bastion, flat-topped gate passage (flooded) and the gate tower
      bastion(cxp, tall ? 26 : 30, 2);
      const gw = tall ? 9 : 12;
      st.gate = { x: cityX - gw / 2, w: gw };
      pc.rect(cxp - gw / 2, wy + 7, gw, cityBase - wy - 7, '#100e16');
      pc.rect(cxp - gw / 2 - 1, wy + 6, gw + 2, 1, C.wood[2]);
      pc.rect(cxp - gw / 2 - 1, wy + 7, gw + 2, 1, C.wood[0]);
      pc.rect(cxp - gw / 2, wy + 8, 1, cityBase - wy - 8, C.wood[1]);
      pc.rect(cxp + gw / 2 - 1, wy + 8, 1, cityBase - wy - 8, C.wood[1]);
      const g1 = K.hall(pc, cxp, wy - 2, { w: tall ? 31 : 37, wallH: 7, roofH: 7, pal: C.arch, sun: 1, bays: 5, noBase: true });
      const g2 = K.hall(pc, cxp, g1.roofY + 4, { w: tall ? 19 : 23, wallH: 5, roofH: 6, pal: C.arch, sun: 1, bays: 3, noBase: true, door: false });
      st.windows.push(...g1.windows, ...g2.windows);
      st.cityBanners.push({ x: cxp - pad, y: g2.top - 9, poleH: 10, w: 7, h: 4, tail: 1 });
      st.cityBanners.push({ x: g1.left - pad + 1, y: g1.eaveY - 8, poleH: 8, w: 4, h: 3 });
      st.cityBanners.push({ x: g1.right - pad - 1, y: g1.eaveY - 8, poleH: 8, w: 4, h: 3 });
      // corner towers
      for (const side of [-1, 1]) {
        const tx = side < 0 ? fx0 + 4 : fx1 - 4;
        const c1 = K.hall(pc, tx, wy - 4, { w: 15, wallH: 5, roofH: 5, pal: C.arch, sun: 1, bays: 3, noBase: true, door: false });
        const c2 = K.hall(pc, tx, c1.roofY + 3, { w: 9, wallH: 3, roofH: 4, pal: C.arch, sun: 1, bays: 1, noBase: true, door: false });
        st.windows.push(...c1.windows, ...c2.windows);
        st.cityBanners.push({ x: tx - pad, y: c2.top - 7, poleH: 7, w: 4, h: 3 });
      }
      for (const d of []) {
        const a = K.hall(pc, cxp + d, wy - 1, { w: 9, wallH: 3, roofH: 4, pal: C.arch, sun: 1, bays: 1, noBase: true, door: false });
        st.windows.push(...a.windows);
      }
      // torches along the parapet
      for (const d of (tall ? [-64, -22, 22, 64] : [-86, -50, -20, 20, 50, 86])) st.torches.push({ x: cityX + d, y: wy - 4 });
      st.city = pc.canvas();
      st.cityRim = rimOf(st.city, '#d6dcc4', false);
      st.cityFlash = rimOf(st.city, C.flash, false);
      st.cityWall = { x0: cityX - hw, x1: cityX + hw, y: cityBase, wy };
      // windows were painted dark; they glow live
      st.windows = st.windows.map((wd) => ({ ...wd, x: wd.x - pad }));

      /* ---------------- the drowned camp of the Seven Armies ---------------- */
      const mkCamp = (base, items) => {
        const P = new K.Painter(W, base + 1);
        for (const it of items) it(P, base);
        return P.canvas();
      };
      const stakes = (P, base, x0, x1, hgt, lean, seed) => {
        const R = PX.rng(seed);
        P.rect(X(x0), base - Math.round(hgt * 0.55), x1 - x0, 1, C.wood[1]);
        for (let x = x0; x < x1; x += 3) {
          const hh = hgt - 1 + Math.floor(R() * 3), ln = lean + (R() - 0.5) * 0.3;
          P.line(X(x), base, X(x) + ln * hh, base - hh, C.wood[1]);
          P.px(X(x) + ln * hh, base - hh, C.wood[2]);
        }
      };
      const fallenBanner = (P, base, x, len, ang, col) => {
        const ex = x + Math.cos(ang) * len, ey = base - Math.sin(ang) * len;
        P.line(X(x), base, X(ex), ey, C.wood[0]);
        const cl = [[X(ex), ey], [X(ex) + 5, ey + 1], [X(ex) + 4, ey + 6], [X(ex) - 1, ey + 5]];
        P.poly(rot(cl, X(ex), ey, -ang * 0.3), col);
        P.px(X(ex) + 4, ey + 1, C.weiEdge);
      };
      const camp = tall ? { x0: 4, x1: 96 } : { x0: Math.round(w * 0.08), x1: cityX - hw - 22 };
      const cw = camp.x1 - camp.x0;
      const cBack = hz + (tall ? 18 : 11), cFront = hz + (tall ? 30 : 25);
      st.campBack = { y: cBack, cv: mkCamp(cBack, [
        (P, b) => stakes(P, b, camp.x0, camp.x0 + cw * 0.9, 5, 0.1, 5),
        (P, b) => { for (let i = 0; i < (tall ? 3 : 4); i++) tent(P, X(camp.x0 + cw * (0.1 + i * (tall ? 0.3 : 0.24))), b + 3, 17, 13, (i % 2 ? 0.16 : -0.12), C.tent); },
        (P, b) => fallenBanner(P, b, camp.x0 + cw * 0.5, 13, 1.1, C.weiDown),
      ]) };
      st.campFront = { y: cFront, cv: mkCamp(cFront, [
        (P, b) => stakes(P, b, camp.x0 + cw * 0.4, camp.x0 + cw * 0.56, 8, -0.4, 9),
        (P, b) => { tent(P, X(camp.x0 + cw * 0.26), b + 5, 24, 18, -0.3, C.tent); tent(P, X(camp.x0 + cw * 0.62), b + 5, 21, 16, 0.32, C.tent); },
        (P, b) => {
          // a tilting timber lookout, half sunk
          const tx = X(camp.x0 + cw * 0.86), a = 0.28, th = 34;
          const pts = (dx, dy) => rot([[tx + dx, b - dy]], tx, b, a)[0];
          for (const ddx of [-4, 4]) { const [ax, ay] = pts(ddx, 0), [bx, by] = pts(ddx * 0.7, th); P.line(ax, ay, bx, by, C.wood[1]); }
          for (let yy = 4; yy < th - 4; yy += 8) { const [ax, ay] = pts(-4, yy), [bx, by] = pts(4, yy + 7); P.line(ax, ay, bx, by, C.wood[0]); }
          P.poly(rot([[tx - 7, b - th], [tx + 7, b - th], [tx + 7, b - th - 2], [tx - 7, b - th - 2]], tx, b, a), C.wood[2]);
          P.poly(rot([[tx - 9, b - th - 2], [tx + 9, b - th - 2], [tx + 4, b - th - 8], [tx - 4, b - th - 8]], tx, b, a), C.arch.tile);
          P.poly(rot([[tx, b - th - 2], [tx + 9, b - th - 2], [tx + 4, b - th - 8], [tx, b - th - 8]], tx, b, a), C.arch.tileLit);
          const [hx, hy] = pts(1, th + 1);
          P.px(hx, hy - 1, C.boat.head); P.px(hx, hy, C.boat.head);
          const [h2x, h2y] = pts(-2, th + 1);
          P.px(h2x, h2y, C.boat.head);
        },
        (P, b) => { fallenBanner(P, b, camp.x0 + cw * 0.12, 16, 0.6, C.weiDown); fallenBanner(P, b, camp.x0 + cw * 0.5, 12, 2.2, C.wei); },
      ]) };
      // survivors on the tent ridges
      st.campBanners = [{ x: camp.x0 + cw * 0.42, y: cBack - 16, poleH: 14, w: 5, h: 4, lean: 1 }, { x: camp.x0 + cw * 0.05, y: cBack - 13, poleH: 12, w: 4, h: 3 }];
      st.campRim = [rimOf(st.campBack.cv, C.flash, false), rimOf(st.campFront.cv, C.flash, false)];
      st.campFoam = [[camp.x0, camp.x1 - cw * 0.05, cBack], [camp.x0 + cw * 0.15, camp.x0 + cw * 0.9, cFront]];

      /* ---------------- the fleet under green banners ---------------- */
      const boatDefs = tall
        ? [[48, Math.round(w * 0.6), hz + 100, 0.9], [28, Math.round(w * 0.78), hz + 50, 0.6], [16, Math.round(w * 0.3), hz + 64, 0.5]]
        : [[60, Math.round(w * 0.42), hz + 76, 0.9], [36, Math.round(w * 0.52), hz + 46, 0.65], [22, Math.round(w * 0.58), hz + 29, 0.45], [14, cityX - hw - 4, hz + 19, 0.3]];
      st.boats = boatDefs.map(([L, x, y, f], i) => ({ ...makeBoat(L), x, y, f, ph: i * 1.9 }));
      st.boats.forEach((b) => { b.rim = rimOf(b.cv, C.flash, false); });

      /* ---------------- whirlpools and debris ---------------- */
      st.whirls = tall
        ? [{ x: w * 0.8, y: hz + 132, r: 15 }, { x: w * 0.45, y: hz + 36, r: 8 }]
        : [{ x: w * 0.82, y: hz + 60, r: 16 }, { x: w * 0.06 + 40, y: hz + 34, r: 9 }];
      const spr = (rows, map) => PX.sprite(rows, map);
      const wmap = { a: C.wood[3], b: C.wood[2], c: C.wood[1], d: C.wood[0], t: C.tent.lit, u: C.tent.mid, w: C.wei, e: C.weiEdge };
      const debrisSprites = [
        spr(['.aaaaaaaaab.', 'bccccccccccb', '.dddddddddd.'], wmap),
        spr(['..a.a.a.', 'bbbbbbbb', 'cdcdcdcd'], wmap),
        spr(['.tt..', 'tttu.', 'tuuuu', '.uuc.'], wmap),
        spr(['a.......', '.c......', '..c.....', '...cbbbb', '....dddd'], wmap),
        spr(['.ee.', 'ewwe', 'wwww', '.ww.'], wmap),
        spr(['.bb.', 'bccb', 'cddc'], wmap),
      ];
      const DRn = PX.rng(55);
      st.debris = [];
      for (let i = 0; i < (tall ? 9 : 12); i++) {
        const ri = 2 + Math.floor(DRn() * (st.rows.length - 3));
        st.debris.push({ cv: debrisSprites[i % debrisSprites.length], ri, x0: DRn() * (w + 60), ph: DRn() * 6 });
      }

      /* ---------------- lightning ---------------- */
      const BH = hz + 2;
      const bolts = tall
        ? [[0.74, 0.62, hz - 18], [0.22, 0.3, hz - 30], [0.48, 0.4, hz - 4]]
        : [[0.84, 0.78, hz - 20], [0.28, 0.24, hz - 36], [0.43, 0.4, hz - 2]];
      st.bolts = bolts.map(([a, b, y1], i) => boltCanvas(W, BH, X(Math.round(w * a)), shelfY + 2, X(Math.round(w * b)), y1, 900 + i * 31));
      st.boltAt = bolts.map(([a, b, y1]) => [Math.round(w * b), y1]);

      /* ---------------- foreground: a great breaking wave rearing at the near left (海水 stripes) ---------------- */
      {
        const GW = tall ? Math.min(98, Math.round(w * 0.5)) : Math.min(140, Math.round(w * 0.29)), GH = Math.round(GW * (tall ? 0.55 : 0.5));
        const SW = GW + 24, SH = GH + 16, ob = GH + 10;
        const pw = new K.Painter(SW, SH);
        const U = (fx, fy) => [4 + fx * GW, ob - fy * GH];
        const ctrl = [U(-0.1, -0.2), U(-0.1, 0.22), U(0.1, 0.34), U(0.28, 0.52), U(0.44, 0.74), U(0.56, 0.92), U(0.68, 1.0), U(0.8, 0.98), U(0.91, 0.88), U(0.97, 0.74), U(0.95, 0.62), U(0.9, 0.6), U(0.86, 0.68), U(0.8, 0.72), U(0.75, 0.64), U(0.74, 0.46), U(0.8, 0.24), U(0.93, 0.06), U(1.08, -0.2)];
        const shape = K.spline(ctrl, 6, true);
        const m = new Uint8Array(SW * SH);
        const G = { foam: '#dce8e2', foam2: '#98b2b4', lite: '#4a6c7a', mid: '#26404e', body: '#172a37', deep: '#0d1822', stripe: '#4c7080', stripe2: '#2c4a5a' };
        pw.poly(shape, G.foam, { rec: m });
        const off = (dx, dy, col) => pw.poly(shape.map(([x, y]) => [x + dx, y + dy]), col, { clip: m });
        off(-1, 2, G.foam2);
        off(-2, 4, G.lite);
        off(-4, 8, G.mid);
        off(-8, 17, G.body);
        off(-14, 42, G.deep);
        // stripes parallel to the back of the wave
        const back = K.spline(ctrl.slice(1, 8), 8);
        [[4, 9, G.stripe], [7, 15, G.stripe], [11, 22, G.stripe2], [16, 30, G.stripe2], [22, 40, G.stripe2]].forEach(([dx, dy, col]) => {
          for (let i = 0; i + 1 < back.length; i++) pw.line(back[i][0] - dx, back[i][1] + dy, back[i + 1][0] - dx, back[i + 1][1] + dy, col, { clip: m });
        });
        // the dark tube beneath the curl, foam streaming down the face
        const [tx, ty] = U(0.83, 0.62);
        pw.ellipse(tx, ty, GW * 0.05, GH * 0.07, G.deep, { clip: m });
        for (const [fx0, fy0, fx1, fy1] of [[0.76, 0.52, 0.82, 0.24], [0.8, 0.5, 0.88, 0.18], [0.79, 0.34, 0.92, 0.06]]) {
          const [x0, y0] = U(fx0, fy0), [x1, y1] = U(fx1, fy1);
          pw.line(x0, y0, x1, y1, G.foam2, { clip: m });
        }
        st.gwave = pw.canvas();
        st.gwaveRim = rimOf(st.gwave, C.flash, false);
        st.gw = { W: SW, H: SH, ob, GW, GH };
        // foam claws along the lip (drawn live) and the crest for spray
        st.claws = [];
        const lip = K.spline(ctrl.slice(6, 12), 6);
        lip.forEach(([x, y], i) => { if (i % 3 === 0 && i > 1) st.claws.push([Math.round(x), Math.round(y), i]); });
        st.crestPt = U(0.7, 1.0);
      }
      // broken stakes and a drowned Wei standard at the near right
      const ps = new K.Painter(w, h);
      const sx0 = tall ? w - 34 : w - 70;
      for (let i = 0; i < (tall ? 4 : 6); i++) {
        const x = sx0 + i * 5 + (i % 2) * 2, hh = 10 + ((i * 7) % 9), ln = (i % 3 - 1) * 0.25;
        const by = h - 12 + (i % 2);
        ps.line(x, by, x + ln * hh, by - hh, C.wood[0]);
        ps.line(x + 1, by, x + 1 + ln * hh, by - hh + 1, C.wood[1]);
        ps.px(x + ln * hh, by - hh, C.wood[2]);
      }
      st.stakes = ps.canvas();
      st.stakeFoam = [sx0 - 2, sx0 + (tall ? 22 : 32), h - 12];
      st.fgBanner = { x: sx0 + (tall ? 12 : 16), y: h - (tall ? 36 : 40), poleH: tall ? 26 : 30 };

      /* ---------------- rain: two tileable parallax layers ---------------- */
      const mkRain = (n, len, col, seed, sl) => {
        const T = 96, b = new PX.Buf(T, T), c = PX.pack(col), R = PX.rng(seed);
        for (let i = 0; i < n; i++) {
          const x0 = R() * T, y0 = R() * T, l = len[0] + Math.floor(R() * (len[1] - len[0]));
          for (let k = 0; k < l; k++) { const x = ((Math.round(x0 + k * sl) % T) + T) % T, y = (Math.round(y0 + k) % T + T) % T; b.d[y * T + x] = c; }
        }
        return b.canvas();
      };
      st.rainFar = mkRain(48, [3, 6], C.rainFar, 61, 0.35);
      st.rainNear = mkRain(14, [7, 12], C.rainNear, 62, 0.4);
      st.splash = new PX.Particles(80);
      st.spray = new PX.Particles(80);
      st.edge = PX.silhouette(w, { color: s.ground, base: 4, amp: 3, freq: 0.06, seed: 19, tufts: 0.45, tuftH: 8 });
    },

    frame(s, t, dt) {
      const { ctx, w, h, st } = s;
      const pad = st.pad, hz = st.hz;
      const par = (q) => Math.round(-s.mx * q);
      const sp = s.sp || 0;
      const yo = (q) => Math.round(sp * q);

      // lightning envelope
      const ph = ((t % CYCLE) + CYCLE) % CYCLE;
      let e = 0, bolt = -1, bd = 9;
      for (const S of STRIKES) {
        const d = ph - S.at;
        const v = envOf(d);
        if (v > e) e = v;
        if (S.b >= 0 && d >= 0 && d < 0.5 && d < bd) { bd = d; bolt = S.b; }
      }
      if (bolt >= 0 && envOf(bd) < 0.15) bolt = -1;

      /* sky */
      const skX = -pad + par(1), skY = yo(4);
      ctx.drawImage(st.sky, skX, skY);
      ctx.globalAlpha = 0.07 + Math.sin(t * 0.4) * 0.02;
      ctx.drawImage(st.rays, skX, skY);
      ctx.globalAlpha = 1;
      if (e > 0.01) {
        ctx.fillStyle = `rgba(160,170,228,${(e * 0.42).toFixed(3)})`;
        ctx.fillRect(0, 0, w, hz + skY);
      }
      for (const c of st.clouds) {
        const x = Math.round(c.x + Math.sin(t * 0.07 + c.ph) * c.amp) + par(1.5), y = c.y + yo(4);
        ctx.drawImage(c.n, x, y);
        if (e > 0.01) { ctx.globalAlpha = e * 0.75; ctx.drawImage(c.l, x, y); ctx.globalAlpha = 1; }
      }
      ctx.drawImage(st.rolls, skX, skY);
      if (e > 0.01) { ctx.globalAlpha = e * 0.7; ctx.drawImage(st.skyRim, skX, skY); ctx.globalAlpha = 1; }
      for (const c of st.scud) {
        const span = w + 120;
        const x = ((c.x + t * c.v) % span + span) % span - 60;
        ctx.drawImage(c.cv, Math.round(x) + par(2), c.y + yo(3));
      }
      ctx.globalAlpha = 0.13 + e * 0.15;
      ctx.drawImage(st.curtain, -pad + par(1.5) + Math.round(Math.sin(t * 0.2) * 3), yo(3));
      ctx.globalAlpha = 1;

      /* far range + bolt + massifs */
      const fX = -pad + par(2), fY = yo(3);
      ctx.drawImage(st.far, fX, fY);
      if (e > 0.01) { ctx.globalAlpha = e * 0.8; ctx.drawImage(st.farRim, fX, fY); ctx.globalAlpha = 1; }
      if (bolt >= 0) {
        const on = bd < 0.05 || (bd > 0.1 && bd < 0.5);
        if (on) {
          ctx.drawImage(st.bolts[bolt], fX, fY);
          const [bx, by] = st.boltAt[bolt];
          PX.glow(ctx, bx + par(2), by + fY, 9, '#dfe4ff', 0.7 * envOf(bd));
        }
      }
      const mX = -pad + par(3), mY = yo(2);
      ctx.drawImage(st.flank, mX, mY);
      if (e > 0.01) { ctx.globalAlpha = e * 0.8; ctx.drawImage(st.flankRim, mX, mY); ctx.globalAlpha = 1; }
      for (const tr of st.torrents) {
        const x0 = mX;
        const n = tr.xs.length;
        for (let i = 0; i < n; i++) {
          const y = tr.y0 + i, wd = Math.round(tr.w0 + (tr.w1 - tr.w0) * (i / n));
          const x = tr.xs[i] - (wd >> 1) + x0;
          for (let j = 0; j < wd; j++) {
            const p = ((y - t * 40 + j * 2 + tr.p * 7) % 8 + 8) % 8;
            ctx.fillStyle = j === wd - 1 ? C.fall[2] : j === 0 ? (p < 2 ? C.fall[1] : C.fall[2]) : p < 3 ? C.fall[0] : C.fall[1];
            ctx.fillRect(x + j, y + mY, 1, 1);
          }
        }
        const fy = tr.y0 + n - 1, fx = tr.xs[n - 1] + x0;
        ctx.fillStyle = 'rgba(214,228,228,0.5)';
        for (let i = 0; i < 4; i++) PX.disc(ctx, fx + Math.round(Math.sin(t * 1.7 + i * 2) * 2) + (i - 1.5) * 4, fy - 1 + mY - (i % 2), 2 + (i % 2));
        ctx.fillStyle = C.fall[0];
        ctx.fillRect(fx - tr.w1, fy + mY, tr.w1 * 2, 1);
      }

      /* water rows interleaved with everything that floats */
      const items = [];
      const cityQ = 3.5;
      items.push({ y: st.cityBase, d: () => {
        const cx = -pad + par(cityQ), cy = yo(2);
        ctx.drawImage(st.city, cx, cy);
        ctx.globalAlpha = 0.45 + e * 0.5;
        ctx.drawImage(st.cityRim, cx, cy);
        ctx.globalAlpha = 1;
        if (e > 0.01) { ctx.globalAlpha = e * 0.9; ctx.drawImage(st.cityFlash, cx, cy); ctx.globalAlpha = 1; }
        for (let i = 0; i < st.windows.length; i++) {
          const wd = st.windows[i];
          if (Math.sin(t * 2.1 + i * 1.9) + Math.sin(t * 5.3 + i) > 1.4) continue;
          ctx.fillStyle = C.winGlow;
          for (let lx = 0; lx < wd.w; lx += 2) for (let ly = 0; ly < wd.h; ly += 2) ctx.fillRect(wd.x + lx + par(cityQ), wd.y + ly + cy, 1, 1);
        }
        for (const b of st.cityBanners) PX.flag(ctx, b.x + par(cityQ), b.y + cy, b.w, b.h, t + b.x * 0.1, '#b08a3e', { pole: '#14121a', poleH: b.poleH, dir: 1, speed: 9, edge: '#e2c278', tail: !!b.tail });
        for (let i = 0; i < st.torches.length; i++) {
          const T = st.torches[i];
          const x = T.x + par(cityQ), y = T.y + cy;
          const fl = Math.sin(t * 13 + i * 2.7) + Math.sin(t * 7.1 + i);
          PX.glow(ctx, x, y, T.big ? 7 : 6, '#ff9a48', 0.55 + fl * 0.08);
          ctx.fillStyle = '#1a141a'; ctx.fillRect(x, y + 1, 1, 3);
          ctx.fillStyle = C.torch[2]; ctx.fillRect(x, y - 1, 1, 2);
          ctx.fillStyle = fl > 0 ? C.torch[0] : C.torch[1]; ctx.fillRect(x + (fl > 0.8 ? 1 : 0), y - 1, 1, 1);
        }
        // churning foam where the flood breaks against the wall
        const cw = st.cityWall;
        const gt = st.gate;
        ctx.fillStyle = C.body[2];
        ctx.fillRect(gt.x + par(cityQ), cw.y - 5 + cy, gt.w, 5);
        for (let x = 0; x < gt.w; x++) {
          ctx.fillStyle = ((x + Math.floor(t * 8)) % 4) < 2 ? C.foam[3] : C.lite[2];
          ctx.fillRect(gt.x + x + par(cityQ), cw.y - 5 + cy, 1, 1);
        }
        for (let x = cw.x0 - 2; x <= cw.x1 + 3; x++) {
          const v = Math.sin(x * 0.7 + t * 3) + Math.sin(x * 0.23 - t * 2.1) + Math.sin(x * 1.9 + t * 5) * 0.4;
          if (v < -0.4) continue;
          const xx = x + par(cityQ), yy = cw.y - 1 + cy;
          ctx.fillStyle = v > 0.9 ? C.foam[5] : v > 0.2 ? C.foam[3] : C.lite[2];
          ctx.fillRect(xx, yy, 1, 1);
          if (v > 0.9) { ctx.fillStyle = C.foam[4]; ctx.fillRect(xx, yy - 1 - (v > 1.6 ? 1 : 0), 1, 1 + (v > 1.6 ? 1 : 0)); }
        }
      } });
      const campItem = (c, rim, q) => ({ y: c.y, d: () => {
        ctx.drawImage(c.cv, -pad + par(q), yo(2));
        if (e > 0.01) { ctx.globalAlpha = e * 0.9; ctx.drawImage(rim, -pad + par(q), yo(2)); ctx.globalAlpha = 1; }
      } });
      items.push(campItem(st.campBack, st.campRim[0], 3));
      items.push(campItem(st.campFront, st.campRim[1], 3.5));
      items.push({ y: st.campBack.y + 0.5, d: () => {
        for (const b of st.campBanners) PX.flag(ctx, b.x + par(3), b.y + yo(2), b.w, b.h, t + b.x, C.wei, { pole: '#14121a', poleH: b.poleH, dir: 1, speed: 10, edge: C.weiEdge });
        for (const [x0, x1, y] of st.campFoam) for (let x = Math.round(x0); x <= x1; x++) {
          const v = Math.sin(x * 0.9 + t * 2.7) + Math.sin(x * 0.31 - t * 1.9);
          if (v < 0.1) continue;
          ctx.fillStyle = v > 1.1 ? C.foam[3] : C.lite[2];
          ctx.fillRect(x + par(3), y + yo(2) + (y === st.campFront.y ? 0 : -1), 1, 1);
        }
      } });
      for (const b of st.boats) items.push({ y: b.y, d: () => {
        const q = 1 + 5 * b.f;
        const bob = Math.round(Math.sin(t * 1.6 + b.ph) * (0.6 + b.f));
        const surge = Math.round(Math.sin(t * 0.22 + b.ph) * 3);
        const x = Math.round(b.x - b.W / 2) + surge + par(q), y = b.y - b.H + bob + yo(2);
        // oars sweep under the hull
        const stroke = Math.sin(t * 2.4 + b.ph);
        ctx.fillStyle = C.wood[1];
        for (const ox of b.oars) {
          const ax = x + ox, ay = y + b.B - Math.round(4 * b.u);
          const tip = ax - Math.round(stroke * 3 * b.u) - 2;
          for (let k = 0; k <= 5; k++) ctx.fillRect(Math.round(ax + ((tip - ax) * k) / 5), ay + k, 1, 1);
        }
        ctx.drawImage(b.cv, x, y);
        if (e > 0.01) { ctx.globalAlpha = e * 0.9; ctx.drawImage(b.rim, x, y); ctx.globalAlpha = 1; }
        for (let i = 0; i < b.wins.length; i++) {
          const wd = b.wins[i];
          if (Math.sin(t * 3 + i * 2 + b.ph) > 0.85) continue;
          ctx.fillStyle = C.winGlow;
          for (let lx = 0; lx < wd.w; lx += 2) ctx.fillRect(x + wd.x + lx, y + wd.y, 1, 1);
        }
        for (const bn of b.banners) PX.flag(ctx, x + bn.x, y + bn.y, bn.w, bn.h, t + b.ph + bn.x * 0.2, C.shu, { pole: '#16121a', poleH: bn.poleH, dir: 1, speed: 9, edge: C.shuEdge, tail: !!bn.tail });
        // bow wave and wake
        const bw = y + b.B;
        const k = Math.floor(t * 9 + b.ph * 3);
        ctx.fillStyle = C.foam[4];
        const bx = x + b.ox + b.L - Math.round(4 * b.u);
        ctx.fillRect(bx, bw - 1, Math.round(5 * b.u) + 1, 1);
        ctx.fillRect(bx + Math.round(3 * b.u) + (k % 2), bw - 2, 2, 1);
        if (b.L > 20) ctx.fillRect(bx + Math.round(5 * b.u) + (k % 3), bw - 3 - (k % 2), 1, 1);
        ctx.fillStyle = C.foam[2];
        for (let i = 0; i < 5; i++) {
          const wx = x + b.ox + Math.round(b.L * 0.8) - i * Math.round(8 * b.u) - ((k + i) % 3);
          ctx.fillRect(wx, bw - (i % 2), Math.max(2, Math.round(5 * b.u) - i), 1);
        }
      } });
      for (const wh of st.whirls) items.push({ y: wh.y, d: () => {
        const f = (wh.y - hz) / (h - hz), q = 1 + 5 * f;
        const cx = wh.x + par(q), cy = wh.y + yo(2), r = wh.r;
        ctx.fillStyle = C.shade[Math.min(8, Math.round(f * 8) + 1)];
        for (let y = -Math.ceil(r * 0.32); y <= Math.ceil(r * 0.32); y++) {
          const hwid = Math.round(r * Math.sqrt(Math.max(0, 1 - (y / (r * 0.32 + 0.5)) ** 2)));
          ctx.fillRect(Math.round(cx - hwid), cy + y, hwid * 2, 1);
        }
        for (let arm = 0; arm < 3; arm++) for (let k = 0; k < 1; k += 0.02) {
          const a = k * 5.5 + (arm * PX.TAU) / 3 - t * 2.4;
          const rr = r * (0.2 + 0.8 * k);
          ctx.fillStyle = k > 0.55 ? C.foam[3] : k > 0.25 ? C.lite[2] : C.shade[8];
          ctx.fillRect(Math.round(cx + Math.cos(a) * rr), Math.round(cy + Math.sin(a) * rr * 0.32), k > 0.6 && r > 12 ? 2 : 1, 1);
        }
        ctx.fillStyle = C.shade[8];
        ctx.fillRect(Math.round(cx - 1), cy, 3, 1);
      } });
      for (const d of st.debris) {
        const row = st.rows[d.ri];
        items.push({ y: row.y + 0.5, d: () => {
          const span = w + 60;
          const x = ((d.x0 + t * row.v * 1.1) % span + span) % span - 30 + par(row.q);
          const bob = Math.round(Math.sin(t * 1.5 + row.ph) * row.bob + Math.sin(t * 2.3 + d.ph) * 0.6);
          ctx.drawImage(d.cv, Math.round(x), row.y + bob - d.cv.height + 2 + yo(2));
        } });
      }
      items.sort((a, b) => a.y - b.y);

      ctx.fillStyle = C.body[0];
      ctx.fillRect(0, hz + yo(2), w, h - hz);
      const rows = st.rows;
      let ii = 0;
      for (let r = 0; r < rows.length; r++) {
        const row = rows[r];
        const tile = row.tiles[(Math.floor(t * 3 + row.ph) & 1)];
        const bob = Math.round(Math.sin(t * 1.5 + row.ph) * row.bob);
        const off = ((t * row.v + row.ph * 40) % row.TW + row.TW) % row.TW;
        const y = row.y - row.ty + bob + yo(2);
        for (let x = Math.round(off) - row.TW + par(row.q) - row.TW; x < w; x += row.TW) ctx.drawImage(tile, x, y);
        if (r === 2) {
          // cold glints under the break in the storm
          for (let i = 0; i < 14; i++) {
            const gy = hz + 2 + Math.floor((i * 5) % 11);
            const sprd = 20 + (gy - hz) * 7;
            const gx = st.gapX + Math.round(Math.sin(t * 0.9 + i * 2.3) * sprd) + par(1.5);
            const on = Math.sin(t * 3 + i * 1.7) > -0.2;
            if (!on) continue;
            ctx.fillStyle = i % 3 ? C.gap[3] : C.gap[4];
            ctx.fillRect(gx, gy + yo(2), 2 + (i % 4) * 2, 1);
          }
        }
        if (row.y > st.cityBase - 2 && row.f < 0.85) {
          // the light path: cold glitter laid down the flood from the break toward the viewer
          const n = 3 + Math.round(row.f * 5), sprd = 14 + row.f * 70;
          for (let i = 0; i < n; i++) {
            const ph2 = Math.sin(t * 2.6 + i * 1.9 + r * 0.7);
            if (ph2 < -0.3) continue;
            const gx = st.gapX + Math.round(Math.sin(t * 0.5 + i * 2.39 + r * 1.3) * sprd) + par(row.q);
            const gy = row.y + 2 + ((i * 3 + r) % 4) + bob + yo(2);
            ctx.fillStyle = `rgba(214,226,206,${(0.75 - row.f * 0.6).toFixed(2)})`;
            ctx.fillRect(gx, gy, 2 + Math.round((ph2 + 0.3) * (2 + row.f * 6)), 1);
          }
        }
        const next = r + 1 < rows.length ? rows[r + 1].y : 1e9;
        while (ii < items.length && items[ii].y < next) items[ii++].d();
      }
      while (ii < items.length) items[ii++].d();

      // spray where the flood slams the walls
      if (Math.random() < dt * 2.2) {
        const sx = st.splashPts[Math.floor(Math.random() * st.splashPts.length)];
        for (let i = 0; i < 9; i++) st.spray.add({ x: sx + (Math.random() - 0.5) * 8, y: st.cityBase - 1, vx: (Math.random() - 0.3) * 16, vy: -14 - Math.random() * 20, life: 0.7, max: 0.7 });
      }
      st.spray.step(dt, (q, d) => { q.vy += 50 * d; });
      ctx.fillStyle = C.foam[4];
      for (const q of st.spray.p) if (!q.fg) ctx.fillRect(Math.round(q.x) + par(cityQ), Math.round(q.y) + yo(2), 1, 1);
      // raindrop crowns on the near water
      const nsp = dt * 50;
      for (let i = 0; i < nsp + (Math.random() < nsp % 1 ? 1 : 0) - (nsp % 1); i++) {
        const f = Math.sqrt(Math.random());
        st.splash.add({ x: Math.random() * w, y: hz + 6 + f * (h - hz - 14), vx: 0, vy: 0, life: 0.14, max: 0.14, big: f > 0.6 });
      }
      st.splash.step(dt);
      ctx.fillStyle = 'rgba(210,226,230,0.75)';
      for (const q of st.splash.p) {
        const x = Math.round(q.x), y = Math.round(q.y);
        if (q.life > 0.07) ctx.fillRect(x, y, 1, 1);
        else { ctx.fillRect(x - 1, y, 1, 1); ctx.fillRect(x + 1, y, 1, 1); if (q.big) { ctx.fillRect(x - 2, y + 1, 1, 1); ctx.fillRect(x + 2, y + 1, 1, 1); } }
      }

      /* foreground */
      const gX = par(7), gY = yo(-6);
      ctx.drawImage(st.stakes, gX, gY);
      const [s0, s1, sy] = st.stakeFoam;
      for (let x = s0; x <= s1; x++) {
        const k = (x * 5 + Math.floor(t * 8)) % 6;
        if (k > 3) continue;
        ctx.fillStyle = k < 2 ? C.foam[5] : C.lite[5];
        ctx.fillRect(x + gX, sy + gY, 1, 1);
      }
      PX.flag(ctx, st.fgBanner.x + gX, st.fgBanner.y + gY, 7, 5, t, C.wei, { pole: '#120e14', poleH: st.fgBanner.poleH, dir: 1, speed: 11, edge: C.weiEdge, tail: true });
      {
        const g = st.gw;
        const gx0 = -6 + Math.round(Math.sin(t * 0.45) * 2) + gX, gy0 = h - g.ob + 4 + Math.round(Math.sin(t * 0.9) * 1.5) + gY;
        ctx.drawImage(st.gwave, gx0, gy0);
        if (e > 0.01) { ctx.globalAlpha = e * 0.7; ctx.drawImage(st.gwaveRim, gx0, gy0); ctx.globalAlpha = 1; }
        for (const [cx, cy, i] of st.claws) {
          const k = Math.floor(t * 6 + i) % 4;
          const x = gx0 + cx, y = gy0 + cy;
          ctx.fillStyle = '#eef6f0';
          ctx.fillRect(x, y - 1, 3, 2);
          ctx.fillRect(x + 2, y + 1, 2, 1);
          ctx.fillRect(x + 3 + (k > 1 ? 1 : 0), y + 2, 1, 1);
          if (k !== 3) ctx.fillRect(x + 4, y + 3 + (k & 1), 1, 1);
          ctx.fillStyle = '#b4cccc';
          ctx.fillRect(x + 1, y + 1, 1, 1);
          ctx.fillRect(x + 3, y + 3, 1, 1);
        }
        if (Math.random() < dt * 7) {
          const [cx, cy] = st.crestPt;
          st.spray.add({ x: gx0 + cx + (Math.random() - 0.5) * 20, y: gy0 + cy, vx: 18 + Math.random() * 20, vy: -10 - Math.random() * 12, life: 0.9, max: 0.9, fg: 1 });
        }
      }

      ctx.fillStyle = '#e6f0ea';
      for (const q of st.spray.p) if (q.fg) ctx.fillRect(Math.round(q.x), Math.round(q.y), q.life > 0.5 ? 2 : 1, 1);

      /* rain */
      const rain = (cv, v, sl, a) => {
        const T = cv.width;
        const oy = (t * v) % T, ox = (oy * sl) % T;
        ctx.globalAlpha = a;
        for (let y = Math.round(oy) - T; y < h; y += T) for (let x = Math.round(ox) - T + par(2); x < w; x += T) ctx.drawImage(cv, x, y);
        ctx.globalAlpha = 1;
      };
      rain(st.rainFar, 150, 0.35, 0.3 + e * 0.4);
      rain(st.rainNear, 260, 0.4, 0.4 + e * 0.4);
      if (e > 0.01) { ctx.fillStyle = `rgba(220,226,255,${(e * 0.1).toFixed(3)})`; ctx.fillRect(0, 0, w, h); }
      ctx.drawImage(st.edge, 0, h - st.edge.height);
    },
  });
})();
