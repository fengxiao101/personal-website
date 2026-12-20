/* =====================================================================
   I · 銅雀臺 Bronze Bird Terrace — Ye, AD 214, a clear spring morning
   (Bronze Bird finished 210, Metal Tiger 213, Ice Well 214: all three stand by 214)
   Composed by hand from the art kit (js/art.js). Key light: the morning
   sun, upper LEFT. Back to front: clear blue sky bands, puffy cumulus,
   the blue Taihang range, green hills, the hazy roofs of Ye, the three
   rammed-earth terraces (Metal Tiger · Bronze Bird · Ice Well) joined by
   covered flying galleries on timber trestles, the palace wall with a
   pair of que gate-towers, a lawn of spring trees, a marble balustrade
   on the Zhang, the water, and two willows framing the view.
   Animated: banners, the bronze bird's glint, swallows, willow strands,
   catkins, water shimmer, drifting clouds, a pleasure barge, walkers.
   ===================================================================== */
(function () {
  const K = PX.K;
  const C = {
    // early-morning ramp: soft violet-blue zenith → pale lilac → cream → warm gold at the horizon
    sky: ['#6474aa', '#717fb0', '#808ab4', '#9196b7', '#a4a1b7', '#b7abb3', '#c9b5ad', '#d9bea6', '#e6c59f', '#efcb98', '#f5d196', '#f8d89a', '#fadfa6'],
    cloud: ['#fff4dc', '#f8dcbc', '#dcbcbc', '#a49cba'],
    cloudFar: ['#fbe8cc', '#ecd2bc', '#cdb8bf', '#ada6bf'],
    taihang: { base: '#a4a2c0', light: '#d6c2c0', rim: '#fde8c4', shadow: '#9192b6', stroke: '#9898ba' },
    hillA: { base: '#9ea4ac', light: '#c8c0a8', rim: '#f6e2b4', shadow: '#8a8fa8', stroke: '#9096aa' },
    hillB: { base: '#8a9886', light: '#b4b48e', rim: '#ead8a0', shadow: '#78849a', stroke: '#7c8a8e' },
    mist: ['#e6d8c4', '#dcd2c0', '#d0cab6', '#ece0c8'],
    haze: {
      stone: '#d4cabe', stoneLit: '#f0e4cc', col: '#b89a98', colDark: '#a08c9c', wall: '#cec6c0', wallLit: '#ece0cc',
      beam: '#9692aa', bracket: '#a0a0b0', tile: '#9894ae', tileDark: '#8a86a4', tileLit: '#c4b8ba', eave: '#7e7c9c',
      ridge: '#7a7896', win: '#aca4b0', winLit: '#c8bcbc', shadow: '#8c88a6', door: '#a49cac',
    },
    hazeTree: ['#d4ceaa', '#b8bc9c', '#a2aa94', '#94988e'],
    earth: { top: '#fbe6bc', lit: '#f4d498', light: '#d8ac78', mid: '#b08c7e', dark: '#8a6e7a', deep: '#63526c', strLit: '#f8dca6', str: '#b4865e', hole: '#4e3e56', dado: '#7c6474' },
    stone: ['#fff6e2', '#e6d8c4', '#bcb0aa', '#86809a'],
    arch: {
      stone: '#bfb0a8', stoneLit: '#faecd2', col: '#c63c2a', colDark: '#6a1e24', wall: '#c8bac2', wallLit: '#fdf0d8',
      beam: '#363248', bracket: '#4a8a84', tile: '#68668a', tileDark: '#4c4a6a', tileLit: '#c2aeae', eave: '#2a2740',
      ridge: '#262238', win: '#7c3428', winLit: '#e8a064', shadow: '#3c344e', door: '#5c2620',
    },
    gold: ['#6e4a20', '#b8822c', '#eeb84a', '#fff2b0'],
    timber: ['#43303a', '#74504a', '#ac7656'],
    lawn: ['#d6cc86', '#a8aa6a', '#848c5e', '#5e6a5c'],
    lawnShade: '#76806a',
    tree: ['#e4d68a', '#a8ac68', '#768656', '#4c5c50'],
    peach: ['#fff0e2', '#f6c0bc', '#dc909c', '#a06680'],
    wallPal: { face: '#f6e6c8', faceSh: '#d4c0b4', plinth: '#c49a74', plinthSh: '#987c78', pil: '#e6d4bc' },
    bark: ['#2a2028', '#47362e', '#8a6c50'],
    swallow: '#1e2036', swallowThroat: '#c8463a',
    water: '#c4bcc4', wHi: '#fff6e0', wMid: '#e8dcc8', wDeep: '#7a80a4',
    navy: '#2a3c78', red: '#c8372d',
    rim: '#ffdca0',
  };

  /* -------------------------------------------------------------- helpers */
  /** layered-crescent blob mass lit from the upper left */
  function crescents(P, blobs, tones, o = {}) {
    const m = new Uint8Array(P.w * P.h);
    for (const [x, y, r] of blobs) P.circle(x, y, r, null, { rec: m });
    const clip = o.clip ? m.map((v, i) => v && o.clip[i]) : m;
    const [hi, lt, md, dk] = tones;
    for (const [x, y, r] of blobs) P.circle(x, y, r, hi, { clip });
    for (const [x, y, r] of blobs) P.circle(x + 1, y + 1, r, lt, { clip });
    for (const [x, y, r] of blobs) P.circle(x + 2.2, y + 2.2, r * 0.94, md, { clip });
    if (dk) for (const [x, y, r] of blobs) P.circle(x + 3.4, y + 3.6, r * 0.8, dk, { clip, pat: (xx, yy) => yy > y + r * 0.1 });
    return m;
  }

  const rgb = (hex) => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];

  /**
   * Morning rim light: every opaque pixel whose LEFT or TOP neighbour is empty
   * (an edge facing the low sun in the upper left) is pushed toward warm gold.
   * Needs a 2px-thick body behind the edge so thin poles/strands don't turn gold.
   */
  function rimLight(cv, o = {}) {
    const W = cv.width, H = cv.height;
    const g = cv.getContext('2d');
    const id = g.getImageData(0, 0, W, H), d = id.data, src = new Uint8ClampedArray(d);
    const [rr, rg, rb] = rgb(o.color || C.rim);
    const kL = o.left == null ? 0.65 : o.left, kT = o.top == null ? 0.55 : o.top;
    const x0 = o.x0 || 0, x1 = o.x1 == null ? W : o.x1, yMax = o.yMax == null ? H : o.yMax;
    const A = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : src[(y * W + x) * 4 + 3]);
    for (let y = 1; y < yMax; y++) for (let x = Math.max(1, x0); x < x1; x++) {
      const i = (y * W + x) * 4;
      if (src[i + 3] < 200) continue;
      let k = 0;
      if (A(x - 1, y) < 80 && A(x + 1, y) > 200) k = kL;
      else if (A(x, y - 1) < 80 && A(x, y + 1) > 200) k = kT;
      if (!k) continue;
      d[i] = src[i] + (rr - src[i]) * k; d[i + 1] = src[i + 1] + (rg - src[i + 1]) * k; d[i + 2] = src[i + 2] + (rb - src[i + 2]) * k;
    }
    g.putImageData(id, 0, 0);
    return cv;
  }

  /** a drifting wisp of morning mist: a flat lozenge with stepped, tapered ends */
  function wisp(len, th, hex, hi) {
    const p = new K.Painter(len, th + 1);
    for (let y = 0; y < th; y++) {
      const inset = Math.round(Math.pow(Math.abs((y + 0.5) / th - 0.5) * 2, 1.4) * len * 0.22) + (y === 0 ? 3 : 0);
      p.rect(inset, y + 1, len - inset * 2 - (y === 0 ? 4 : 0), 1, y === 0 && hi ? hi : hex);
    }
    return p.canvas();
  }

  /** white marble balustrade whose bottom sits on row y (occupies y-3..y-1) */
  function rail(P, x0, x1, y, o = {}) {
    x0 = Math.round(x0); x1 = Math.round(x1);
    const S = C.stone;
    P.rect(x0, y - 3, x1 - x0 + 1, 1, S[0]);
    for (let x = x0; x <= x1; x += 3) { P.px(x, y - 2, S[0]); P.px(x + 1, y - 2, S[2]); }
    if (!o.open) P.rect(x0, y - 1, x1 - x0 + 1, 1, S[1]);
  }

  /** one stepped rammed-earth tier (台) with battered sides, strata, coping and balustrade */
  function tier(P, x, yB, hB, hT, H, o = {}) {
    const E = C.earth;
    const yT = yB - H;
    const b = Math.max(2, Math.round(hB * 0.1)), bt = Math.max(2, Math.round(hT * 0.1));
    const m = new Uint8Array(P.w * P.h);
    P.poly([[x - hT, yT], [x + hT + 1, yT], [x + hB + 1, yB], [x - hB, yB]], E.lit, { rec: m });
    P.poly([[x - hT + bt, yT], [x + hT - bt + 1, yT], [x + hB - b + 1, yB], [x - hB + b, yB]], E.light, { clip: m });
    // the shadow side: a broad mid plane on the right half of the face, then the dark bevel
    P.poly([[x + Math.round(hT * 0.45), yT], [x + hT - bt + 1, yT], [x + hB - b + 1, yB], [x + Math.round(hB * 0.5), yB]], E.mid, { clip: m });
    P.poly([[x + hT - bt + 1, yT], [x + hT + 1, yT], [x + hB + 1, yB], [x + hB - b + 1, yB]], E.dark, { clip: m });
    // strata
    for (let y = yT + 3, n = 0; y < yB - 1; y += 3, n++) {
      const f = (y - yT) / H;
      const xL = x - (hT - bt) - f * (hB - b - (hT - bt));
      const xM = x + hT * 0.45 + f * (hB * 0.5 - hT * 0.45);
      const xR = x + (hT - bt) + f * (hB - b - (hT - bt));
      for (let xx = Math.floor(x - hB - 1); xx <= x + hB + 1; xx++) {
        if (!m[y * P.w + xx]) continue;
        if (n % 2 && ((xx * 7 + y) % 11) === 0) continue; // broken strata lines
        P.px(xx, y, xx < xL ? E.strLit : xx > xR ? E.deep : xx > xM ? E.dark : E.str);
      }
      if (n % 3 === 1 && o.holes !== false) for (let xx = Math.round(xL) + 3; xx < xR - 2; xx += 6) P.px(xx, y - 1, E.hole);
    }
    // dado shadow at the foot, coping on top, cast shadow under the coping
    P.rect(x - hB, yB - 2, hB * 2 + 2, 2, E.dado, { clip: m });
    P.rect(x - hT, yT, hT * 2 + 2, 1, C.stone[0]);
    P.rect(x - hT + 1, yT + 1, hT * 2, 1, E.deep, { clip: m, pat: (xx) => xx > x - hT + bt });
    P.rect(x - hT + 1, yT + 1, bt - 1, 1, E.str, { clip: m });
    if (!o.noRail) rail(P, x - hT, x + hT + 1, yT);
    return yT;
  }

  /** a straight flight of white stone steps */
  function stairs(P, x, yB, yT, hwB, hwT) {
    const S = C.stone;
    for (let y = yT; y < yB; y++) {
      const f = (y - yT) / (yB - yT), hw = Math.round(hwT + (hwB - hwT) * f);
      const tread = (y - yT) % 2 === 0;
      P.rect(x - hw, y, hw * 2 + 1, 1, tread ? S[0] : S[2]);
      P.rect(x + Math.round(hw * 0.3), y, hw - Math.round(hw * 0.3) + 1, 1, tread ? S[1] : S[3]);
      P.px(x - hw - 1, y, S[0]); P.px(x - hw - 2, y, S[2]);
      P.px(x + hw + 1, y, S[1]); P.px(x + hw + 2, y, S[3]);
    }
  }

  /** a covered flying gallery (飛閣) on timber trestles */
  function gallery(P, xa, xb, yD, yG, piers) {
    const A = C.arch, T = C.timber;
    xa = Math.round(xa); xb = Math.round(xb);
    for (const px of piers) {
      P.rect(px, yD + 1, 2, yG - yD, T[0]);
      P.rect(px, yD + 1, 1, yG - yD, T[1]);
      P.px(px, yD + 1, T[2]);
      // knee braces under the deck
      for (let k = 1; k <= 3; k++) { P.px(px - k, yD + 1 + (4 - k), T[0]); P.px(px + 1 + k, yD + 1 + (4 - k), T[0]); }
    }
    // a single tie beam halfway down
    if (piers.length > 1) P.rect(piers[0], Math.round((yD + yG) / 2), piers[piers.length - 1] - piers[0] + 2, 1, T[0]);
    // deck
    P.rect(xa, yD, xb - xa + 1, 1, C.stone[1]);
    P.rect(xa, yD + 1, xb - xa + 1, 1, A.beam);
    // open railing + red posts
    P.rect(xa, yD - 1, xb - xa + 1, 1, C.stone[0]);
    for (let x = xa; x <= xb; x++) if ((x - xa) % 4 === 0) P.rect(x, yD - 5, 1, 5, A.col);
    for (let x = xa + 2; x <= xb; x += 4) P.px(x, yD - 2, C.stone[0]);
    // roof: shadow under eave, eave, two tile courses, ridge
    P.rect(xa, yD - 5, xb - xa + 1, 1, A.shadow);
    P.rect(xa - 1, yD - 6, xb - xa + 3, 1, A.eave);
    for (let x = xa - 1; x <= xb + 1; x += 2) P.px(x, yD - 6, A.tileLit);
    P.rect(xa, yD - 7, xb - xa + 1, 1, A.tile);
    for (let x = xa; x <= xb; x += 2) P.px(x, yD - 7, A.tileDark);
    P.rect(xa, yD - 8, xb - xa + 1, 1, A.tileLit);
    P.rect(xa, yD - 9, xb - xa + 1, 1, A.ridge);
  }

  /** the gilded bronze bird finial (facing left, wings raised) */
  const BIRD = [
    '..h..........h..',
    '..hG........Gg..',
    '...GG......GGd..',
    '...gGG....GGgd..',
    '.h..gGG..GGgd...',
    'hGG..gGGGGgd....',
    '.dGGGGGGGgggd...',
    '...dgGGGgg.dgd..',
    '....ddgd....ddd.',
    '......d.......d.',
  ];
  function drawBird(P, x, y) {
    const map = { h: C.gold[3], G: C.gold[2], g: C.gold[1], d: C.gold[0] };
    BIRD.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (map[row[i]]) P.px(x + i, y + j, map[row[i]]); });
  }

  /** the bird blazing with sunlight (same pattern, white-hot palette) */
  function drawBirdHot(ctx, x, y) {
    const map = { h: '#ffffff', G: '#fffbe0', g: '#ffe68a', d: '#d8a040' };
    BIRD.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (map[row[i]]) { ctx.fillStyle = map[row[i]]; ctx.fillRect(x + i, y + j, 1, 1); } });
  }

  /**
   * The bronze bird come alive, seen from above as it flies (facing right): spread 'M' wings,
   * crested head, long phoenix tail streamers, all in the gilt ramp with a dark outline so it
   * reads against both the bright sky and the pale terraces. dy = wingtip lift (−up, +down).
   * Returns [facing right, facing left].
   */
  function mkGoldBird(dy) {
    const P = new K.Painter(42, 30), cx = 21, cy = 14;
    const G0 = C.gold[0], G1 = C.gold[1], G2 = C.gold[2], G3 = C.gold[3];
    // phoenix tail: a short fan and two long streamers that curl behind
    P.poly([[cx - 4, cy], [cx - 9, cy - 1], [cx - 11, cy + 1], [cx - 9, cy + 3], [cx - 4, cy + 2]], G1);
    P.rect(cx - 9, cy, 4, 1, G2);
    const curl = (pts, col, tipCol) => pts.forEach(([x, y], i) => P.px(cx + x, cy + y, i >= pts.length - 2 ? tipCol : col));
    curl([[-11, 0], [-12, 0], [-13, -1], [-14, -1], [-15, -1], [-16, 0], [-17, 1], [-18, 1], [-19, 0], [-20, -1]], G2, G3);
    curl([[-11, 2], [-12, 3], [-13, 3], [-14, 4], [-15, 5], [-16, 5], [-17, 5], [-18, 4]], G1, G3);
    for (const sd of [-1, 1]) {
      const tip = [cx + sd * 18, cy + dy], elb = [cx + sd * 9, cy + Math.round(dy * 0.55) - 2];
      const wing = [[cx + sd, cy - 1], elb, tip, [cx + sd * 11, cy + 2 + Math.round(dy * 0.55)], [cx + sd * 3, cy + 2]];
      P.poly(wing, G1);
      P.poly(wing.map(([x, y], i) => [x, i < 3 ? y : y - 1]), G2);
      // lit leading edge and feather notches on the trailing edge
      const seg = (a, b) => { const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); for (let i = 0; i <= n; i++) P.px(Math.round(a[0] + ((b[0] - a[0]) * i) / n), Math.round(a[1] + ((b[1] - a[1]) * i) / n), G3); };
      seg([cx + sd, cy - 1], elb); seg(elb, tip);
      for (let k = 10; k <= 17; k += 2) P.px(cx + sd * k, cy + 1 + Math.round(dy * (k / 18)) + (dy < 0 ? 1 : 0), G0);
    }
    // body
    P.ellipse(cx, cy + 1, 5, 1.6, G2);
    P.rect(cx - 4, cy + 2, 8, 1, G1);
    P.rect(cx - 3, cy, 5, 1, G3);
    // head with a swept crest, eye and beak
    P.circle(cx + 7, cy, 2.2, G2);
    P.px(cx + 6, cy - 1, G3); P.px(cx + 7, cy - 2, G3);
    P.px(cx + 5, cy - 3, G3); P.px(cx + 4, cy - 4, G3); P.px(cx + 3, cy - 5, G2); P.px(cx + 6, cy - 3, G2);
    P.px(cx + 8, cy - 1, '#2a1a10');
    P.px(cx + 10, cy, '#d8701e'); P.px(cx + 11, cy, '#d8701e'); P.px(cx + 10, cy + 1, '#a04a18');
    // dark outline around the whole silhouette
    const cv = P.canvas(), g = cv.getContext('2d'), W = cv.width, H = cv.height;
    const id = g.getImageData(0, 0, W, H), d = id.data, a0 = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) a0[i] = d[i * 4 + 3] > 0 ? 1 : 0;
    const oc = rgb('#3c2410');
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (a0[i]) continue;
      if ((x > 0 && a0[i - 1]) || (x < W - 1 && a0[i + 1]) || (y > 0 && a0[i - W]) || (y < H - 1 && a0[i + W])) { d[i * 4] = oc[0]; d[i * 4 + 1] = oc[1]; d[i * 4 + 2] = oc[2]; d[i * 4 + 3] = 255; }
    }
    g.putImageData(id, 0, 0);
    const fl = PX.canvas(W, H);
    fl.ctx.scale(-1, 1); fl.ctx.drawImage(cv, -W, 0);
    return [cv, fl];
  }

  /** a great Wei banner: navy field, gold hem, the character 魏, red flame-tongues below */
  function mkBanner(bw, bh, size) {
    const c = PX.canvas(bw, bh + 3), g = c.ctx;
    g.fillStyle = '#22306a'; g.fillRect(0, 0, bw, bh);
    g.fillStyle = '#2e4086'; g.fillRect(0, 1, Math.ceil(bw * 0.45), bh - 1);
    g.fillStyle = C.gold[2]; g.fillRect(0, 0, bw, 1); g.fillRect(bw - 1, 0, 1, bh); g.fillRect(0, bh - 1, bw, 1);
    g.fillStyle = C.red;
    for (let x = 0; x < bw; x++) g.fillRect(x, bh, 1, x % 3 === 1 ? 3 : x % 3 === 0 ? 2 : 1);
    const gl = PX.glyph('魏', { size, weight: 700, color: '#fff2cc', threshold: 0.5 });
    g.drawImage(gl, Math.round((bw - 1 - gl.width) / 2), Math.round((bh - gl.height) / 2) + 1);
    return c;
  }

  /* little people, drawn as pixel sprites (all lit from the upper left) */
  const SPR = {
    // seen from behind, climbing the stair
    cao: [ '.k.', 'kkk', 'Rrr', 'Rrd', 'Rrr', 'd.d'],
    guardB: [ '.p.', 'kkk', 'Aad', 'Aad', 'aaa', 'k.k'],
    offB: [ 'kk.', 'kkk', 'Bbd', 'Bbd', 'Bbb', 'd.d'],
    // seen from the front, standing guard
    guardF: [ '.p.', 'kfk', 'Aaa', 'Aad', 'aaa', 'k.k'],
    robe: [ '..k..', 'RRrrr', 'RRrrd', '.Rrr.', '.Rrr.', '.rrd.'],
    // a mounted archer galloping right (two leg frames)
    riderA: [
      '.....k....',
      '....Eew...',
      '....EeQw..',
      '.t.hHehh.H',
      'tthHHHhhhh',
      '..hhhhhh..',
      '..l..l.l.l',
      '.l....l...',
    ],
    riderB: [
      '.....k....',
      '....Eew...',
      '....EeQw..',
      '...hHehh.H',
      '.tthHHhhhh',
      't.hhhhhh..',
      '...ll.ll..',
      '...l..l...',
    ],
  };
  const PAL = {
    k: '#1e1a26', R: '#e0503a', r: '#b0302a', d: '#5a1a22', p: '#d83a2a', A: '#5c5a78', a: '#3a3650', f: '#e8b48c',
    B: '#7a86ae', b: '#4e5a86', t: '#2a1c1c', h: '#5a3428', H: '#8a5a3a', l: '#3a2420', w: '#c89a5a', Q: '#f4e8d0', E: '#e0503a', e: '#b0302a',
  };
  const sprCache = {};
  function spr(name, recolor) {
    const key = name + (recolor ? JSON.stringify(recolor) : '');
    return sprCache[key] || (sprCache[key] = PX.sprite(SPR[name], Object.assign({}, PAL, recolor || {})));
  }

  /** a dotted pixel ring (drumbeat / shockwave) */
  function ring(ctx, x, y, r, sq) {
    const n = Math.max(12, Math.round(r * 6.28));
    for (let k = 0; k < n; k++) {
      if (k % 3 === 2) continue;
      const a = (k / n) * 6.2832;
      ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * sq), 1, 1);
    }
  }
  const ease = (k) => 1 - (1 - k) * (1 - k) * (1 - k);

  /** a puffy spring tree on the lawn */
  function puffTree(P, x, gy, r, tones, seed, shadow) {
    const R = PX.rng(seed);
    if (shadow) { P.ellipse(x + r * 1.9, gy + 0.5, r * 2.3, 1.2, shadow); P.rect(x, gy, Math.round(r * 3.6), 1, shadow); }
    P.rect(x, gy - Math.round(r * 1.2), 1, Math.round(r * 1.2) + 1, C.bark[1]);
    P.px(x + 1, gy, C.bark[0]);
    const cy = gy - r * 1.5;
    const blobs = [[x, cy, r]];
    for (let i = 0; i < 4; i++) blobs.push([x + (R() - 0.5) * r * 1.6, cy + (R() - 0.3) * r * 0.9, r * (0.5 + R() * 0.3)]);
    crescents(P, blobs, tones);
  }

  /* -------------------------------------------------------------- willows */
  /** one hanging tassel of willow leaves: a slim teardrop, lit on its left edge */
  function tassel(P, x, y, len, wd, drift, T) {
    const L = [], Rr = [];
    for (let k = 0; k <= len; k++) {
      const v = k / len, ww = Math.max(0.5, wd * Math.pow(1 - v, 0.6)), dx = drift * v * v + Math.sin(v * 5 + x) * 0.6;
      L.push([x + dx - ww, y + k]); Rr.push([x + dx + ww + 1, y + k]);
    }
    const m = new Uint8Array(P.w * P.h);
    P.poly([...L, ...Rr.reverse()], T.dk, { rec: m });
    // lit left half
    const mid = L.map(([xx, yy], i) => [xx + wd * 0.9 * Math.pow(1 - i / len, 0.6) + 0.5, yy]);
    P.poly([...L, ...mid.slice().reverse()], T.md, { clip: m });
    for (let k = 0; k < len; k++) {
      const [lx0, ly] = L[k];
      if ((k + (x | 0)) % 3 === 0) P.px(Math.round(lx0), ly, T.lt, { clip: m });
      if ((k + (x | 0)) % 7 === 2) P.px(Math.round(lx0), ly, T.hi, { clip: m });
      if ((k + (x | 0)) % 5 === 1) P.px(Math.round(Rr[len - k][0]) - 1, ly, T.deep, { clip: m });
    }
    const tip = L[len];
    P.px(Math.round(tip[0] + wd * 0.2), tip[1], T.lt);
  }

  function buildWillow(w, h, side, tall, big, seed) {
    const R = PX.rng(seed);
    const sc = (big ? 1 : tall ? 0.75 : 0.64) * (tall ? 0.62 : 1);
    const bw = Math.min(w, Math.round(150 * sc));
    const ox = side < 0 ? 0 : w - bw;
    const X = (e) => (side < 0 ? e : bw - 1 - e); // edge-distance → local x
    const reach = bw - 4;
    const back = new K.Painter(bw, h), mid = new K.Painter(bw, h), front = new K.Painter(bw, h);
    const B = C.bark;
    const Tb = { deep: '#1e2630', dk: '#263236', md: '#34443c', lt: '#4a5a44', hi: '#647050' };
    const Tf = { deep: '#283238', dk: '#34443e', md: '#4c6046', lt: '#80904e', hi: '#d8c878' };
    const crownY = tall ? h * 0.08 : h * 0.1;
    // trunk: a solid tapering limb rising from the bottom corner
    const limb = (ctrl, t0, t1) => {
      const sp = K.spline(ctrl, 14);
      const Lp = [], Rp = [], lit = [];
      for (let i = 0; i < sp.length; i++) {
        const a = sp[Math.max(0, i - 1)], b = sp[Math.min(sp.length - 1, i + 1)];
        let nx = -(b[1] - a[1]), ny = b[0] - a[0];
        const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
        const t = (t0 + (t1 - t0) * (i / (sp.length - 1))) / 2;
        Lp.push([sp[i][0] - nx * t, sp[i][1] - ny * t]); Rp.push([sp[i][0] + nx * t, sp[i][1] + ny * t]);
        lit.push([sp[i][0] - nx * t * 0.2, sp[i][1] - ny * t * 0.2]);
      }
      // make sure "L" is the left (lit) side
      const flip = Lp[0][0] > Rp[0][0];
      const left = flip ? Rp : Lp, right = flip ? Lp : Rp;
      const m = new Uint8Array(mid.w * mid.h);
      mid.poly([...left, ...right.slice().reverse()], B[1], { rec: m });
      mid.poly([...left, ...lit.slice().reverse()], B[2], { clip: m });
      for (let i = 0; i < right.length; i++) mid.px(Math.round(right[i][0] - 0.5), Math.round(right[i][1]), B[0], { clip: m });
      for (let i = 6; i < sp.length - 4; i += 9) { mid.px(Math.round(sp[i][0]), Math.round(sp[i][1]), B[0], { clip: m }); mid.px(Math.round(sp[i][0]) - 1, Math.round(sp[i][1]) - 1, B[2], { clip: m }); }
    };
    const E = (pts) => pts.map(([e, y]) => [X(e), y]);
    limb(E([[-3, h + 6], [11, h * 0.84], [5, h * 0.64], [15, h * 0.44], [11 + 6 * sc, h * 0.26], [24 * sc + 2, -8]]), big ? 15 : 11, 5);
    // root flare
    mid.poly(E([[-4, h], [18, h], [10, h - 8], [2, h - 12]]).map(([x, y]) => [x, y]), B[1]);
    limb(E([[12, h * 0.36], [34 * sc, h * 0.24], [64 * sc, h * 0.16], [reach * 0.78, h * 0.15]]), 4, 1.5);
    limb(E([[16 * sc + 3, h * 0.22], [44 * sc, h * 0.08], [80 * sc, h * 0.03]]), 3.5, 1.5);
    // crown: a dense, scalloped canopy that droops toward the branch tips
    const line = (v) => crownY * (0.15 + 1.9 * Math.pow(v, 1.6));
    const clumps = [], topMass = [];
    for (let e = -2; e < reach; e += 4 + R() * 2) {
      const v = Math.max(0, e / reach);
      clumps.push([X(e), line(v) - R() * crownY * 0.5, (4 + R() * 3.5) * (1 - 0.35 * v) * (tall ? 0.85 : 1)]);
    }
    for (let e = -4; e < reach * 0.7; e += 6) topMass.push([X(e), -6 + R() * crownY * 0.5 * (1 - e / reach), 9 + R() * 4]);
    crescents(back, [...topMass, ...clumps.map(([x, y, r]) => [x, y - 2, r + 1.5])], [Tb.lt, Tb.md, Tb.dk, Tb.deep]);
    // back tassels (deep shade), then front tassels (lit)
    const Lmax = (tall ? h * 0.42 : h * 0.6) * (big ? 1 : 0.82);
    const tassels = [];
    for (let e = 0; e < reach; e += 2.5 + R() * 3) {
      const v = e / reach;
      const len = Math.round(Lmax * (1 - 0.7 * v) * (0.35 + R() * 0.65));
      tassels.push([X(e), line(v) + R() * 4 - 2, len, R() < 0.55]);
    }
    for (const [x, y, len, f] of tassels) if (!f) tassel(back, x, y, len, 1.6 + R() * 1.4, (R() - 0.3) * 4 * -side, Tb);
    crescents(mid, clumps.filter((_, i) => i % 3 !== 1).map(([x, y, r]) => [x, y, r * 0.75]), [Tf.lt, Tf.md, Tf.dk, Tf.deep]);
    for (const [x, y, len, f] of tassels) if (f) tassel(front, x, y + 1, len, 1.3 + R() * 1.5, (R() - 0.3) * 4 * -side, Tf);
    // a few long single strands that hang lower than the rest
    for (let i = 0; i < 14; i++) {
      const e = R() * reach * 0.8, x0 = X(e), y0 = Math.round(line(e / reach) + R() * 6), L = Math.round(Lmax * (0.7 + R() * 0.45) * (1 - 0.5 * e / reach));
      for (let k = 0; k < L; k++) {
        if (k > L - 6 && (k & 1)) continue;
        const x = Math.round(x0 + Math.sin(k * 0.1 + i) * 0.7);
        front.px(x, y0 + k, k % 3 ? Tf.md : Tf.lt);
        if (k % 6 === 1) front.px(x - 1, y0 + k, Tf.lt);
      }
    }
    return { back: back.canvas(), mid: rimLight(mid.canvas(), { left: 0.5, top: 0.45 }), front: rimLight(front.canvas(), { left: 0.4, top: 0.3 }), ox, bw, clumps: clumps.map(([x, y]) => [x + ox, Math.max(2, y + 8)]), ph: R() * 6 };
  }

  /* -------------------------------------------------------------- scene */
  PX.define('terrace', {
    prewarm: 2.75, // still frame (reduced motion): the bronze bird in flight trailing gold, banners up, sparrows bursting
    pixelH: 200,
    minW: 190,
    seed: 210,
    usesGlyphs: true, // the 魏 banners are rasterised from Noto Serif TC
    build(s) {
      const { w, h, st } = s;
      const tall = h > w * 0.9;
      const pad = 14, W = w + pad * 2, cx = Math.round(W / 2);
      // foot of the terraces (on short canvases keep enough sky above for the bird finial)
      const G = tall ? h - 84 : Math.max(h - 64, Math.min(h - 30, 118));
      const Wy = G + 20; // water line
      const fx = cx + (tall ? 4 : Math.min(36, Math.round(w * 0.07)));
      const sd = tall ? 94 : Math.min(150, Math.round(w * 0.31));
      const lx = fx - sd, rx = fx + sd;
      Object.assign(st, { pad, G, Wy, tall });

      /* ---------- sky ---------- */
      const sky = new K.Painter(W, h);
      K.skyBands(sky, 0, Wy + 2, C.sky, { curve: 0.8 });
      st.sky = sky.canvas();
      // the low morning sun sits in the upper left, half behind the big willow;
      // two sets of slanting shafts fan out from it and cross-fade slowly
      const sunX = Math.round(pad + (tall ? w * 0.4 : w * 0.355)), sunY = tall ? 24 : 44;
      st.sun = { x: sunX, y: sunY };
      const mkRays = (set) => {
        const r = new K.Painter(W, Wy);
        set.forEach(([a, wd]) => {
          const L = 900;
          r.poly([[sunX, sunY], [sunX + Math.cos(a - wd) * L, sunY + Math.sin(a - wd) * L], [sunX + Math.cos(a + wd) * L, sunY + Math.sin(a + wd) * L]], '#ffe4a8');
        });
        return r.canvas();
      };
      st.rays = mkRays([[-0.32, 0.02], [-0.08, 0.03], [0.16, 0.024], [0.42, 0.034], [0.7, 0.028], [1.0, 0.03], [2.2, 0.03]]);
      st.rays2 = mkRays([[-0.2, 0.026], [0.04, 0.02], [0.29, 0.03], [0.56, 0.022], [0.85, 0.034], [1.3, 0.026], [1.9, 0.03]]);

      /* ---------- clouds ---------- */
      const mkCloud = (blobs, tones, scale = 1) => {
        const bw = Math.round(130 * scale), bh = Math.round(56 * scale);
        const p = new K.Painter(bw, bh);
        K.cloud(p, bw * 0.3, bh * 0.66, blobs.map(([x, y, r]) => [x * scale, y * scale, r * scale]), tones, [-1, -1]);
        return p.canvas();
      };
      const skyTop = G - 120;
      st.clouds = [
        { cv: mkCloud([[0, 0, 6], [9, -5, 8], [20, -3, 7], [30, 1, 5]], C.cloudFar, 0.9), x: cx - 60, y: skyTop + (tall ? -40 : 34), v: 0.6 },
        { cv: mkCloud([[0, 0, 10], [13, -9, 14], [30, -12, 15], [46, -4, 12], [60, 2, 8], [-12, 3, 7]], C.cloud, 1), x: cx + 70, y: skyTop + (tall ? -16 : -6), v: 1.1 },
        { cv: mkCloud([[0, 0, 7], [10, -6, 10], [22, -4, 9], [33, 0, 6], [-8, 2, 5]], C.cloud, 0.9), x: cx - 250, y: skyTop + (tall ? 20 : 38), v: 1.5 },
        { cv: mkCloud([[0, 0, 5], [8, -4, 7], [17, -1, 5]], C.cloud, 0.8), x: cx - 140, y: skyTop + (tall ? -60 : -20), v: 2.0 },
        { cv: mkCloud([[0, 0, 9], [14, -6, 12], [30, -3, 10], [44, 1, 7], [-10, 3, 6]], C.cloudFar, 1.1), x: cx + 200, y: skyTop + (tall ? 50 : 56), v: 0.8 },
        { cv: mkCloud([[0, 0, 8], [12, -7, 11], [26, -9, 12], [40, -3, 9], [52, 1, 6], [-9, 2, 6]], C.cloud, 1), x: cx + 300, y: skyTop + (tall ? -70 : 0), v: 1.3 },
        { cv: mkCloud([[0, 0, 4], [6, -3, 5], [13, -1, 4]], C.cloudFar, 0.8), x: cx - 330, y: skyTop + (tall ? -86 : 6), v: 1.8 },
      ];

      /* ---------- Taihang range (far blue) + green hills ---------- */
      const ph = new K.Painter(W, G + 4);
      const far = [[-286, 44, 36, 1.4], [-236, 64, 34, 1.5, 0.15], [-178, 48, 36, 1.4], [-128, 74, 34, 1.5, 0.2], [-70, 52, 38, 1.4], [-14, 42, 34, 1.35], [42, 58, 36, 1.45], [100, 78, 34, 1.5, -0.15], [158, 54, 36, 1.4], [214, 68, 34, 1.5], [270, 48, 36, 1.4]];
      K.range(ph, far.map(([dx, ...r]) => [cx + dx, ...r]), G - 6, C.taihang, -1, { seed: 11, band: 6 });
      K.mistBand(ph, G - 22, G + 4, C.mist[0], { a: 2, f: 0.05 });
      const hillsA = [[-290, 26, 46, 1.6], [-210, 34, 52, 1.7], [-130, 22, 44, 1.6], [-56, 30, 50, 1.7], [24, 20, 46, 1.6], [100, 32, 52, 1.7], [176, 24, 46, 1.6], [250, 30, 50, 1.7]];
      K.range(ph, hillsA.map(([dx, ...r]) => [cx + dx + 12, ...r]), G - 2, C.hillA, -1, { seed: 12, band: 4 });
      K.mistBand(ph, G - 10, G + 4, C.mist[1], { a: 1.5, f: 0.07, ph: 2 });
      st.hills = ph.canvas();

      /* ---------- the hazy roofs of Ye ---------- */
      const pcity = new K.Painter(W, G + 4);
      const hillsB = [[-300, 14, 60, 1.5], [-180, 18, 66, 1.6], [-60, 12, 56, 1.5], [60, 16, 64, 1.6], [190, 13, 60, 1.5], [300, 17, 60, 1.6]];
      K.range(pcity, hillsB.map(([dx, ...r]) => [cx + dx, ...r]), G + 2, C.hillB, -1, { seed: 13, band: 3 });
      const RC = PX.rng(77);
      for (let x = 4; x < W; x += 6 + Math.floor(RC() * 7)) {
        if (RC() < 0.3) { crescents(pcity, [[x, G - 4, 2.5 + RC() * 1.5], [x + 2, G - 3, 2]], C.hazeTree); continue; }
        const hw = 7 + 2 * Math.floor(RC() * 3);
        K.hall(pcity, x, G - 1 + Math.floor(RC() * 2), { w: hw, wallH: 2 + Math.floor(RC() * 2), roofH: 2, pal: C.haze, sun: -1, noBase: true, door: false, bays: 2, over: 1 });
      }
      K.mistBand(pcity, G - 3, G + 4, C.mist[2], { a: 1, f: 0.11, ph: 4 });
      st.city = rimLight(pcity.canvas(), { left: 0.3, top: 0.25 });

      /* ---------- drifting morning mist: flat wisps between the hills, the city and the terraces ---------- */
      const RM = PX.rng(404);
      st.wisps = [];
      for (let i = 0; i < Math.round(W / 30); i++) {
        const back = i % 2 === 0;
        st.wisps.push({
          cv: wisp(Math.round(50 + RM() * 90), back ? 4 + Math.floor(RM() * 3) : 3 + Math.floor(RM() * 2), back ? C.mist[1] : C.mist[3], back ? C.mist[3] : '#fff2da'),
          x: RM() * W, y: back ? G - 18 + Math.round(RM() * 8) : G - 6 + Math.round(RM() * 4), v: (back ? 1.2 : 2) * (0.6 + RM() * 0.6), back,
        });
      }

      /* ---------- the three terraces + flying galleries ---------- */
      const pa = new K.Painter(W, G + 4);
      const A = C.arch;
      st.flags = [];
      st.walkers = [];
      // tier 1 of all three
      const cT1 = tier(pa, fx, G, 58, 52, 30);
      const sT1 = [lx, rx].map((x) => tier(pa, x, G, 42, 37, 24));
      // corner pavilions on the Bronze Bird's first tier — galleries land here
      // flying galleries
      const yD = G - 35;
      const mkGallery = (sx, dir) => {
        const xa = dir < 0 ? sx + 26 : fx + 45;
        const xb = dir < 0 ? fx - 45 : sx - 26;
        const g0 = dir < 0 ? sx + 43 : fx + 59, g1 = dir < 0 ? fx - 60 : sx - 44;
        const piers = [];
        const n = Math.max(1, Math.round((g1 - g0) / 15));
        for (let i = 0; i <= n; i++) piers.push(Math.round(g0 + ((g1 - g0) * i) / n));
        gallery(pa, xa, xb, yD, G, piers.filter((p) => p >= g0 && p <= g1));
        // a small pavilion in the middle of each gallery
        const mx = Math.round((xa + xb) / 2);
        if (xb - xa > 34) K.hall(pa, mx, yD, { w: 13, wallH: 5, roofH: 4, pal: A, sun: -1, noBase: true, door: false, bays: 3 });
        st.walkers.push({ xa: xa + 2, xb: xb - 2, y: yD - 1, ph: dir * 3 + sx * 0.1 });
      };
      mkGallery(lx, -1);
      mkGallery(rx, 1);
      // tier 2 of all three
      const cT2 = tier(pa, fx, cT1, 40, 36, 20);
      const sT2 = [lx, rx].map((x, i) => tier(pa, x, sT1[i], 28, 25, 13, { holes: false }));
      // front staircases
      stairs(pa, fx, G, cT1 + 1, 8, 6);
      stairs(pa, fx, cT1 - 1, cT2 + 1, 5, 4);
      for (const x of [lx, rx]) stairs(pa, x, G, sT1[0] + 1, 5, 4);
      // corner pavilions on the central first tier (the galleries arrive here)
      for (const sx of [-1, 1]) {
        const px = fx + sx * 46;
        K.hall(pa, px, cT1, { w: 11, wallH: 8, roofH: 5, pal: A, sun: -1, door: false, bays: 3 });
      }
      // Bronze Bird: three storeys with balconies, crowned by the bird
      const h1 = K.hall(pa, fx, cT2, { w: 57, wallH: 11, roofH: 8, pal: A, sun: -1, bays: 9 });
      const h2 = K.hall(pa, fx, h1.roofY + 4, { w: 39, wallH: 8, roofH: 7, pal: A, sun: -1, bays: 7, noBase: true, door: false });
      rail(pa, fx - 22, fx + 22, h1.roofY + 4);
      const h3 = K.hall(pa, fx, h2.roofY + 4, { w: 23, wallH: 6, roofH: 6, pal: A, sun: -1, bays: 5, noBase: true, door: false });
      rail(pa, fx - 13, fx + 13, h2.roofY + 4);
      // gilded ridge ends
      for (const r of [h1, h2, h3]) {
        const half = Math.round((r.right - r.left) / 2 * 0.52);
        pa.px(fx - half - 2, r.roofY - 3, C.gold[2]); pa.px(fx + half + 2, r.roofY - 3, C.gold[1]);
      }
      pa.rect(fx, h3.roofY - 5, 1, 5, C.gold[0]);
      pa.px(fx - 1, h3.roofY - 2, C.gold[1]); pa.px(fx + 1, h3.roofY - 2, C.gold[0]);
      const birdX = fx - 7, birdY = h3.roofY - 14;
      // the finial is drawn live (not baked) so it can leave its perch and fly
      {
        const fp = new K.Painter(16, 10);
        drawBird(fp, 0, 0);
        st.finial = rimLight(fp.canvas(), { left: 0.3, top: 0.3 });
      }
      st.bird = { x: birdX, y: birdY };
      // Metal Tiger (left): hall + a tall tower behind its right shoulder
      {
        const t = K.tower(pa, lx + 12, sT2[0], { w: 13, tiers: 3, pal: A, sun: -1, taper: 0.74, door: false });
        const a = K.hall(pa, lx - 3, sT2[0], { w: 37, wallH: 9, roofH: 7, pal: A, sun: -1, bays: 7 });
        K.hall(pa, lx - 3, a.roofY + 4, { w: 21, wallH: 5, roofH: 5, pal: A, sun: -1, bays: 3, noBase: true, door: false });
        st.flags.push({ x: lx + 12, y: t.top - 9, c: C.navy, big: 1 });
      }
      // Ice Well (right): double-eaved hall and a small well-house
      {
        const a = K.hall(pa, rx + 2, sT2[1], { w: 41, wallH: 9, roofH: 7, pal: A, sun: -1, bays: 7 });
        const b = K.hall(pa, rx + 2, a.roofY + 4, { w: 27, wallH: 6, roofH: 6, pal: A, sun: -1, bays: 5, noBase: true, door: false });
        rail(pa, rx - 12, rx + 16, a.roofY + 4);
        K.hall(pa, rx - 30, sT1[1], { w: 9, wallH: 5, roofH: 4, pal: A, sun: -1, door: false, bays: 1 });
        st.flags.push({ x: rx + 2, y: b.top - 10, c: C.red, big: 1 });
      }
      st.flags.push({ x: fx - 30, y: h1.roofY - 6, c: C.red, big: 1 }, { x: fx + 30, y: h1.roofY - 6, c: C.navy, big: 1 });
      st.arch = rimLight(pa.canvas());

      /* ---------- the inauguration feast (AD 210): props for the timed moment ---------- */
      st.fx = fx; st.cT1 = cT1; st.cT2 = cT2;
      st.drum = { x: fx, y: cT2 - 8 };
      // great Wei banners: bare poles at first, hoisted from the centre outward on arrival
      const bnBig = mkBanner(15, 16, 12), bnSm = mkBanner(14, 15, 11);
      st.banners = [
        { x: fx - 38, base: cT2, H: 27, cv: bnBig, d: 0.15 },
        { x: fx + 38, base: cT2, H: 27, cv: bnBig, d: 0.15 },
        { x: fx - 52, base: cT1, H: 24, cv: bnSm, d: 0.4 },
        { x: fx + 52, base: cT1, H: 24, cv: bnSm, d: 0.4 },
        { x: lx - 35, base: sT1[0], H: 23, cv: bnSm, d: 0.65 },
        { x: rx + 35, base: sT1[1], H: 23, cv: bnSm, d: 0.65 },
      ].map((b, i) => Object.assign(b, { ph: i * 1.3 }));
      // halberd guards lining the central stair
      st.guards = [];
      for (const sx of [-1, 1]) {
        st.guards.push({ x: fx + sx * 11, y: cT1 - 1, sx }, { x: fx + sx * 8, y: cT1 - 11, sx }, { x: fx + sx * 9, y: cT2 - 2, sx });
      }
      // sparrows perched along the three eaves of the Bronze Bird — they burst when the bird blazes
      const bx = birdX + 7, by = birdY + 5;
      // (on short, narrow canvases the finial can sit at the very top edge: keep the blaze's centre on screen)
      const gy0 = Math.max(by - 2, 5);
      st.glintAt = { x: bx, y: gy0 };
      const ray = (set) => {
        const r = new K.Painter(W, G + 4);
        set.forEach(([a, wd]) => r.poly([[bx, gy0], [bx + Math.cos(a - wd) * 700, gy0 + Math.sin(a - wd) * 700], [bx + Math.cos(a + wd) * 700, gy0 + Math.sin(a + wd) * 700]], '#fff0b8'));
        return r.canvas();
      };
      st.bRays = ray([[-2.9, 0.035], [-2.35, 0.025], [-1.85, 0.03], [-1.3, 0.035], [-0.78, 0.025], [-0.25, 0.035], [0.18, 0.03], [0.5, 0.035], [2.65, 0.035], [2.95, 0.03]]);
      st.bRays2 = ray([[-2.62, 0.025], [-2.1, 0.035], [-1.57, 0.02], [-1.05, 0.03], [-0.5, 0.03], [0.02, 0.03], [0.34, 0.025], [0.8, 0.03], [2.35, 0.03], [2.8, 0.025], [3.12, 0.03]]);
      const ctrl = [[bx, by + 16], [bx + w * 0.08, by + 1], [bx + w * 0.2, by - 2], [bx + w * 0.29, by + 12], [bx + w * 0.24, by + 30], [bx + w * 0.1, by + 27], [bx - w * 0.08, by + 13], [bx - w * 0.26, by + 2], [bx - w * 0.42, by - 14], [bx - w * 0.62, by - 44]];
      st.fpath = K.spline(ctrl, 10);
      // the bronze bird's flight: lift off left past the sun, swoop low across the front of the three
      // terraces, climb on the right and glide back down onto its perch (one circuit of the terrace)
      {
        const lo = Math.max(26, G - 60 - by); // the low pass skims the galleries, against the far hills
        const fc = [[bx, by], [bx - w * 0.07, by - 5], [bx - w * 0.21, by + 3], [bx - w * 0.31, by + lo * 0.45], [bx - w * 0.2, by + lo * 0.9],
          [bx, by + lo], [bx + w * 0.2, by + lo * 0.88], [bx + w * 0.31, by + lo * 0.42], [bx + w * 0.2, by - 1], [bx + w * 0.07, by - 6], [bx, by]];
        const pts = K.spline(fc.map(([x, y]) => [x, Math.max(9, y)]).map((p, i, a) => (i === 0 || i === a.length - 1 ? [bx, by] : p)), 12);
        const cum = [0];
        for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
        st.flight = { pts, cum, L: cum[cum.length - 1] };
      }
      st.gold = [-11, -5, 6, -5].map((dy) => mkGoldBird(dy));
      st.sparks = new PX.Particles(220);
      const RF = PX.rng(1210);
      st.sparrows = [];
      const halls = [h1, h2, h3];
      const nSp = w > 300 ? 22 : 14;
      for (let i = 0; i < nSp; i++) {
        const hh = halls[i % 3];
        const x0 = Math.round(hh.left + 2 + RF() * (hh.right - hh.left - 4)), y0 = hh.eaveY - 1;
        const a = -Math.PI / 2 + (x0 - fx) * 0.05 + (RF() - 0.5) * 0.9;
        st.sparrows.push({ x0, y0, dx: Math.cos(a), dy: Math.sin(a), D: 10 + RF() * 14, dl: RF() * 0.3 + (i % 3) * 0.04, r: 3 + RF() * (w > 300 ? 15 : 8), a: RF() * 6.28, w: (RF() < 0.5 ? -1 : 1) * (1.2 + RF() * 1.6), ph: RF() * 4 });
      }

      /* ---------- palace wall, que gate-towers, lawn, balustrade ---------- */
      const pf = new K.Painter(W, Wy + 1);
      const WP = C.wallPal;
      const qd = tall ? 60 : 72;
      // lawn first (so trees and walls sit on it)
      pf.rect(0, G + 9, W, Wy - G - 9, C.lawn[1]);
      pf.rect(0, G + 9, W, 1, C.lawn[3]);
      pf.rect(0, G + 10, W, 1, C.lawn[2]);
      for (let x = 2, r = 0; x < W; x += 7, r++) { const y = G + 12 + (r % 2) * 2; pf.px(x, y, C.lawn[0]); pf.px(x + 1, y + 1, C.lawn[2]); }
      // a white stone road from the gate to the water stair
      pf.poly([[fx - 6, G + 9], [fx + 7, G + 9], [fx + 10, Wy - 3], [fx - 9, Wy - 3]], C.stone[1]);
      pf.poly([[fx + 2, G + 9], [fx + 7, G + 9], [fx + 10, Wy - 3], [fx + 3, Wy - 3]], C.stone[2]);
      // the wall
      const wallSeg = (x0, x1) => {
        x0 = Math.max(0, Math.round(x0)); x1 = Math.min(W - 1, Math.round(x1));
        if (x1 <= x0) return;
        const wd = x1 - x0 + 1;
        pf.rect(x0, G - 2, wd, 12, WP.face);
        pf.rect(x0, G - 1, wd, 1, WP.faceSh);
        pf.rect(x0, G + 7, wd, 3, WP.plinth);
        pf.rect(x0, G + 9, wd, 1, WP.plinthSh);
        for (let x = x0 + 6; x < x1; x += 16) { pf.rect(x, G, 1, 7, WP.pil); pf.rect(x + 1, G, 1, 7, WP.faceSh); }
        // tiled coping
        pf.rect(x0, G - 3, wd, 1, A.eave);
        for (let x = x0; x <= x1; x += 2) pf.px(x, G - 3, A.tileLit);
        pf.rect(x0, G - 4, wd, 1, A.tile);
        pf.rect(x0, G - 5, wd, 1, A.ridge);
      };
      // trees behind the wall line (their crowns rise over it)
      const RT = PX.rng(31);
      const treeSpots = tall ? [-36, 40, -86, 90] : [-40, 44, -100, -126, -188, -214, 102, 130, 188, 222, -250, 252];
      treeSpots.forEach((dx, i) => {
        const x = fx + dx;
        if (x < -10 || x > W + 10) return;
        puffTree(pf, x, G + 2, 5 + RT() * 3, i % 3 === 1 ? C.peach : C.tree, 40 + i);
      });
      wallSeg(0, W - 1);
      // central gatehouse: a flat-topped passage under a small hall
      pf.rect(fx - 5, G, 11, 10, WP.faceSh);
      pf.rect(fx - 4, G + 1, 9, 9, '#3a3042');
      pf.rect(fx - 4, G + 1, 9, 1, C.timber[1]);
      pf.rect(fx + 2, G + 2, 3, 8, '#2a2234');
      K.hall(pf, fx, G - 5, { w: tall ? 19 : 25, wallH: 5, roofH: 4, pal: A, sun: -1, noBase: true, door: false, bays: 3 });
      // que: rammed-earth piers topped with two-storey towers
      for (const sx of [-1, 1]) {
        const qx = fx + sx * qd;
        const yT = tier(pf, qx, G + 10, 10, 9, 20, { noRail: true });
        K.tower(pf, qx, yT, { w: 17, tiers: 2, pal: A, sun: -1, taper: 0.7, door: false, noBase: true });
        st.flags.push({ x: qx + sx * 9, y: yT - 18, c: sx < 0 ? C.red : C.navy, front: 1 });
        // the pier's long morning shadow lies across the lawn to the right
        pf.poly([[qx + 12, G + 10], [qx + 36, G + 10], [qx + 32, G + 12], [qx + 10, G + 12]], C.lawnShade);
        pf.rect(qx + 12, G + 10, 20, 1, C.lawn[3]);
      }
      // lawn trees in front of the wall
      const front = tall ? [-28, 32] : [-32, 36, -150, 152, -234, 236];
      front.forEach((dx, i) => {
        const x = fx + dx;
        if (x < -6 || x > W + 6) return;
        puffTree(pf, x, G + 13, 4 + RT() * 2, i % 2 ? C.peach : C.tree, 90 + i, C.lawn[3]);
      });
      // the archery ground (ch. 56): a red silk battle-robe hung from a willow, an archery butt below it
      {
        const tx = fx + (w > 300 ? 122 : 50);
        const T = C.bark, gy = G + 14;
        pf.rect(tx, G - 7, 1, gy - G + 7, T[1]); pf.rect(tx + 1, G - 2, 1, gy - G + 2, T[0]);
        // the bough the robe hangs from, reaching left
        for (let k = 0; k < 7; k++) pf.px(tx - k, G - 7 + Math.floor(k / 3), T[1]);
        const Tw = { deep: '#283238', dk: '#34443e', md: '#4c6046', lt: '#80904e', hi: '#d8c878' };
        crescents(pf, [[tx, G - 10, 4], [tx + 4, G - 8, 3], [tx - 4, G - 9, 3]], [Tw.hi, Tw.lt, Tw.md, Tw.dk]);
        for (const [sx, L] of [[-6, 6], [-3, 8], [2, 9], [5, 6], [7, 4]]) for (let k = 0; k < L; k++) if (k < L - 1 || L > 6) pf.px(tx + sx, G - 7 + k, k % 3 ? Tw.md : Tw.lt);
        // archery butt on legs
        const ax0 = tx + 6, ay0 = G + 4;
        pf.px(ax0 - 1, ay0 + 5, T[0]); pf.px(ax0 - 2, ay0 + 6, T[0]); pf.px(ax0 + 5, ay0 + 5, T[0]); pf.px(ax0 + 6, ay0 + 6, T[0]);
        pf.rect(ax0, ay0, 5, 5, '#f4e8d0'); pf.rect(ax0 + 1, ay0 - 1, 3, 7, '#f4e8d0');
        pf.rect(ax0 + 1, ay0 + 1, 3, 3, C.red); pf.px(ax0 + 2, ay0 + 2, '#2a2234');
        pf.rect(ax0 + 4, ay0 + 1, 1, 4, '#c8b49a');
        pf.poly([[tx - 4, gy + 1], [tx + 20, gy + 1], [tx + 18, gy + 2], [tx - 2, gy + 2]], C.lawnShade);
        st.arch_g = { tx, robeX: tx - 5, robeY: G - 5, butt: { x: ax0 + 2, y: ay0 + 2 }, lane: G + 13 };
      }
      // balustrade along the water, with a landing stair at the road
      pf.rect(0, Wy - 3, W, 3, C.stone[1]);
      pf.rect(0, Wy - 3, W, 1, C.stone[0]);
      pf.rect(0, Wy - 1, W, 1, C.stone[3]);
      for (let x = 3; x < W; x += 7) pf.px(x, Wy - 2, C.stone[2]);
      rail(pf, 0, fx - 12, Wy - 3);
      rail(pf, fx + 12, W - 1, Wy - 3);
      for (let y = Wy - 3; y < Wy; y++) pf.rect(fx - 11 + (y - Wy + 3), y, 22 - 2 * (y - Wy + 3), 1, (y & 1) ? C.stone[2] : C.stone[0]);
      st.front = rimLight(pf.canvas(), { left: 0.5, top: 0.4 });

      /* ---------- the barge ---------- */
      st.barge = PX.sprite([
        '......tttttt......',
        '....tTTTTTTTTt....',
        '.....cwwwwwwc.....',
        '.....cwrrrrwc.....',
        '.....cwwwwwwc.....',
        'hHHHHHHHHHHHHHHHHh',
        '.hhhhhhhhhhhhhhhh.',
        '...hhhhhhhhhhhh...',
      ], { t: A.tile, T: A.tileLit, c: A.col, w: C.wallPal.face, r: '#7c3428', H: '#a87056', h: '#4a3430' });
      st.bargeX = w * 0.28;

      /* ---------- willows ---------- */
      st.willows = [buildWillow(w, h, -1, tall, true, 5), buildWillow(w, h, 1, tall, false, 9)];
      st.catkins = new PX.Particles(36);

      /* ---------- swallows ---------- */
      const RS = PX.rng(8);
      st.swallows = [];
      for (let i = 0; i < (tall ? 4 : 6); i++) {
        st.swallows.push({ x0: RS() * w, y0: (i < 2 ? Wy - 8 : G - 40 - RS() * (tall ? 90 : 60)), v: (RS() < 0.6 ? 1 : -1) * (18 + RS() * 16), A: 4 + RS() * 8, f: 0.6 + RS() * 0.8, ph: RS() * 6 });
      }

      st.edge = PX.silhouette(w, { color: s.ground, base: 5, amp: 3, freq: 0.06, seed: 21, tufts: 0.45, tuftH: 7 });
    },

    frame(s, t, dt) {
      const { ctx, w, h, st } = s;
      const pad = st.pad, G = st.G, Wy = st.Wy;
      const sc = s.scroll || s.sp || 0;
      const par = (q) => Math.round(-pad - s.mx * pad * q);

      const skx = par(0.04);
      ctx.drawImage(st.sky, skx, 0);
      // the low sun: stepped warm halo rings, then the disc
      const sx0 = st.sun.x + skx, sy0 = st.sun.y;
      const br = Math.sin(t * 0.5) * 2;
      ctx.fillStyle = 'rgba(255,214,158,0.13)'; PX.disc(ctx, sx0, sy0, 96 + br);
      ctx.fillStyle = 'rgba(255,220,164,0.16)'; PX.disc(ctx, sx0, sy0, 62 + br);
      ctx.fillStyle = 'rgba(255,228,176,0.22)'; PX.disc(ctx, sx0, sy0, 36);
      ctx.fillStyle = 'rgba(255,232,180,0.35)'; PX.disc(ctx, sx0, sy0, 19);
      ctx.fillStyle = '#ffe9b8'; PX.disc(ctx, sx0, sy0, 11);
      ctx.fillStyle = '#fff8e2'; PX.disc(ctx, sx0, sy0, 9);
      // slanting shafts, two sets breathing out of phase
      const ra = 0.09 + Math.sin(t * 0.35) * 0.04;
      ctx.globalAlpha = ra; ctx.drawImage(st.rays, skx, 0);
      ctx.globalAlpha = 0.13 - ra + 0.09; ctx.drawImage(st.rays2, skx, 0);
      ctx.globalAlpha = 1;

      const drawCloud = (c) => {
        const span = w + pad * 2 + c.cv.width + 60;
        const x = ((c.x + t * c.v) % span + span) % span - c.cv.width - 30;
        ctx.drawImage(c.cv, Math.round(x + par(0.08) + pad), Math.round(c.y + sc * 4));
      };
      drawCloud(st.clouds[0]); drawCloud(st.clouds[6]); drawCloud(st.clouds[4]); drawCloud(st.clouds[3]); drawCloud(st.clouds[5]);
      ctx.drawImage(st.hills, par(0.12), Math.round(sc * 6));
      drawCloud(st.clouds[1]); drawCloud(st.clouds[2]);
      const drawWisps = (back, q) => {
        for (const m of st.wisps) {
          if (m.back !== back) continue;
          const span = w + pad * 2 + m.cv.width;
          const x = ((m.x + t * m.v) % span + span) % span - m.cv.width;
          ctx.drawImage(m.cv, Math.round(x + par(q) + pad), Math.round(m.y + sc * 5));
        }
      };
      ctx.globalAlpha = 0.85; drawWisps(true, 0.16); ctx.globalAlpha = 1;
      ctx.drawImage(st.city, par(0.2), Math.round(sc * 5));
      ctx.globalAlpha = 0.9; drawWisps(false, 0.26); ctx.globalAlpha = 1;
      // the shafts carry on faintly through the morning haze over the city
      ctx.globalAlpha = 0.05; ctx.drawImage(st.rays, skx, 0); ctx.globalAlpha = 1;

      // far swallows (behind the terraces)
      const drawSwallows = (near) => {
        for (let i = 0; i < st.swallows.length; i++) {
          const b = st.swallows[i];
          if ((i < 2) !== near) continue;
          const span = w + 60;
          const x = (((b.x0 + b.v * t) % span) + span) % span - 30;
          const y = b.y0 + Math.sin(t * b.f + b.ph) * b.A + Math.sin(t * b.f * 2.3 + b.ph * 2) * b.A * 0.4;
          const dir = b.v > 0 ? 1 : -1;
          const flap = Math.sin(t * 1.3 + b.ph) > 0.2 ? Math.floor(t * 12 + i) % 3 : 1;
          swallow(ctx, Math.round(x), Math.round(y), flap, dir);
        }
      };
      drawSwallows(false);

      const ax = par(0.32), ay = Math.round(sc * 3);
      ctx.drawImage(st.arch, ax, ay);
      // walkers on the galleries
      ctx.fillStyle = '#2c283a';
      for (const wk of st.walkers) {
        const span = wk.xb - wk.xa;
        if (span < 6) continue;
        const u = (Math.sin(t * 0.12 + wk.ph) * 0.5 + 0.5) * span;
        const x = Math.round(wk.xa + u) + ax;
        ctx.fillRect(x, wk.y - 3 + ay, 1, 3);
        ctx.fillStyle = '#c23a2a'; ctx.fillRect(x, wk.y - 2 + ay, 1, 1); ctx.fillStyle = '#2c283a';
      }
      /* ---------- the inauguration feast: a timed moment keyed to arrival (s.lt) ----------
         0.0  the great drum sounds three times (rings roll out from the hall)
         0.15 Wei banners are hoisted, centre pair first, and snap open
         0.1  Cao Cao climbs the stair under his yellow canopy with guards and officials
         2.0  as he reaches the hall the bronze bird blazes; living sparrows burst from the eaves
         2.3  the archery contest: a red-clad Cao kinsman hits the butt, a green-clad general the robe
         ~6   the flock has wheeled away; settle, and replay every 12 s while on screen */
      const lt = s.lt, on = lt >= 0, ev = on ? lt % 12 : -1;
      const GL = 2.0;
      const env = on ? (ev < GL ? Math.pow(PX.clamp((ev - (GL - 0.45)) / 0.45, 0, 1), 2) : Math.max(0, 1 - (ev - GL) / 1.2)) : 0;

      // drumbeats
      if (on) for (const b0 of [0, 0.35, 0.7]) {
        const k = (ev - b0) / 1.1;
        if (k < 0 || k >= 1) continue;
        const r = 3 + 58 * ease(k), dx = st.drum.x + ax, dy = st.drum.y + ay;
        ctx.fillStyle = `rgba(255,246,214,${(0.95 * (1 - k)).toFixed(2)})`; ring(ctx, dx, dy, r, 0.45); ring(ctx, dx, dy - 1, r, 0.45);
        ctx.fillStyle = `rgba(214,140,52,${(0.8 * (1 - k)).toFixed(2)})`; ring(ctx, dx, dy + 1, Math.max(1, r - 1.5), 0.45);
      }

      // halberd guards lining the stair (they lift their halberds as Cao Cao passes)
      const caoY = on ? st.G - 6 - 22.5 * ev : 1e9;
      for (const g of st.guards) {
        const x = g.x + ax, y = g.y + ay;
        const up = Math.abs(caoY - g.y) < 7 ? 2 : 0;
        ctx.drawImage(spr('guardF'), x - 1, y - 5);
        const hx = x + (g.sx > 0 ? 2 : -2);
        ctx.fillStyle = '#4a3a34'; ctx.fillRect(hx, y - 8 - up, 1, 9);
        ctx.fillStyle = up ? '#fffbe6' : '#d8d4e4'; ctx.fillRect(hx, y - 10 - up, 1, 2); ctx.fillRect(hx - g.sx, y - 8 - up, 1, 1);
      }

      // the procession up the central stair (emerges from behind the gatehouse roof, enters the hall):
      // two halberdiers abreast, Cao Cao in red under the yellow canopy, its bearer, two officials abreast
      if (on) {
        const V = 22.5, troop = [[0, -3, 'guardB', -1], [0, 1, 'guardB', 1], [1, -1, 'cao'], [2, -1, 'offB'], [3, -3, 'offB'], [3, 1, 'offB']];
        let caoTop = null;
        for (const [row, dx, k, hal] of troop) {
          const fy = st.G - 16 + [0, 10, 17, 24][row] - V * ev;
          if (fy < st.cT2 - 2 || fy > st.G) continue;
          const x = st.fx + dx + ax, y = Math.round(fy) - 5 + ay - (Math.floor(ev * 8 + row + dx) & 1);
          ctx.drawImage(spr(k), x, y);
          if (hal) {
            const hx = x + (hal > 0 ? 3 : -1);
            ctx.fillStyle = '#4a3a34'; ctx.fillRect(hx, y - 3, 1, 8); ctx.fillStyle = '#d8d4e4'; ctx.fillRect(hx, y - 5, 1, 2);
          }
          if (k === 'cao') caoTop = y;
          if (row === 2 && caoTop != null) {
            // the bearer holds the 華蓋 canopy over Cao Cao
            const x0 = st.fx - 1 + ax, cy = caoTop - 4;
            ctx.fillStyle = '#4a3a34'; ctx.fillRect(x0 + 3, cy + 2, 1, y - cy);
            ctx.fillStyle = '#6e4a20'; ctx.fillRect(x0 - 3, cy + 1, 9, 1); ctx.fillRect(x0, cy - 3, 3, 1);
            ctx.fillStyle = '#e8a83a'; ctx.fillRect(x0 - 3, cy, 9, 1); ctx.fillRect(x0 - 2, cy - 1, 7, 1); ctx.fillRect(x0 - 1, cy - 2, 5, 1);
            ctx.fillStyle = '#fff0a8'; ctx.fillRect(x0 - 2, cy - 1, 2, 1); ctx.fillRect(x0 - 1, cy - 2, 1, 1);
            ctx.fillStyle = C.red; for (let q = -3; q <= 5; q += 2) ctx.fillRect(x0 + q, cy + 2, 1, 1);
          }
        }
      }

      // the bronze bird comes alive: it leaves the roof at the blaze, flies one circuit of the terrace
      // trailing gold, and glides back onto its perch
      const TO = GL, LAND = GL + 4.4;
      let fb = null;
      if (on && ev >= TO && ev < LAND) {
        const F = st.flight, f = (ev - TO) / (LAND - TO), dd = 0.4 * PX.smooth(f) + 0.6 * f;
        const at = (q) => {
          const Lq = q * F.L;
          let i = 1;
          while (i < F.cum.length - 1 && F.cum[i] < Lq) i++;
          const k = (Lq - F.cum[i - 1]) / Math.max(1e-6, F.cum[i] - F.cum[i - 1]), a = F.pts[i - 1], b = F.pts[i];
          return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
        };
        const p = at(dd), p2 = at(Math.min(1, dd + 0.012));
        // flapping, then a long glide with wings spread for the landing
        const fr = f > 0.86 ? 1 : f > 0.62 && f < 0.7 ? 1 : Math.floor(ev * 11) % 4;
        const trail = [];
        for (let k = 1; k <= 14; k++) { const q = dd - k * 0.0045; if (q <= 0) break; trail.push(at(q)); }
        fb = { x: p[0], y: p[1], dir: p2[0] >= p[0] ? 0 : 1, fr, f, trail };
        // gold sparks shed from the wings (a burst as it shakes free of the roof)
        const burst = ev - TO < 0.22;
        let n = dt * (burst ? 300 : 110);
        while (n > 0) {
          if (n < 1 && Math.random() > n) break;
          n--;
          const a = Math.random() * 6.283, v = burst ? 22 + Math.random() * 30 : 3 + Math.random() * 6;
          st.sparks.add({ x: p[0] + (Math.random() - 0.5) * 8, y: p[1] + (Math.random() - 0.5) * 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7 + 4, life: 0.35 + Math.random() * 0.7 });
        }
      }
      st.sparks.step(dt, (q) => { q.vy += 16 * dt; q.vx *= 0.96; });

      // the bronze bird catches the sun
      {
        const b = st.bird, bx = b.x + ax, by = b.y + ay;
        const cyc = (t % 4.2) / 4.2;
        if (!fb) { ctx.drawImage(st.finial, bx, by); PX.glow(ctx, bx + 7, by + 5, 6 + Math.round(Math.sin(t * 2) * 1), '#ffe08a', 0.22); }
        const busy = on && ev > GL - 1 && ev < LAND + 0.8;
        if (cyc < 0.16 && !busy) {
          const k = Math.sin((cyc / 0.16) * Math.PI);
          const L = Math.round(1 + k * 5), sx = bx + 2, sy = by + 1;
          ctx.fillStyle = '#fffbe6';
          ctx.fillRect(sx - L, sy, L * 2 + 1, 1);
          ctx.fillRect(sx, sy - L, 1, L * 2 + 1);
          if (L > 3) { ctx.fillStyle = 'rgba(255,240,170,0.7)'; ctx.fillRect(sx - 1, sy - 1, 3, 3); ctx.fillStyle = '#ffffff'; ctx.fillRect(sx, sy, 1, 1); }
        } else if (!busy) {
          // a slow glimmer travels along the wings
          const p = Math.floor(t * 6) % 16;
          ctx.fillStyle = '#fffbe6';
          ctx.fillRect(bx + p, by + Math.max(0, 5 - Math.abs(p - 7)), 1, 1);
        }
        if (env > 0) {
          // the blaze: rays fan across the sky, stepped halo, the bird white-hot, a four-point star
          const gx = st.glintAt.x + ax, gy = st.glintAt.y + ay;
          const sw = 0.5 + 0.5 * Math.sin(ev * 3);
          ctx.globalAlpha = 0.6 * env * (0.4 + 0.6 * sw); ctx.drawImage(st.bRays, ax, ay);
          ctx.globalAlpha = 0.6 * env * (1 - 0.6 * sw); ctx.drawImage(st.bRays2, ax, ay);
          ctx.globalAlpha = 1;
          PX.glow(ctx, gx, gy, Math.round(10 + 30 * env), '#ffe8a0', env);
          if (env > 0.35 && !fb) drawBirdHot(ctx, bx, by);
        }
        // golden shockwave as the bird blazes
        if (on && ev >= GL && ev < GL + 1.1) {
          const k = (ev - GL) / 1.1;
          ctx.fillStyle = `rgba(255,226,140,${(0.9 * (1 - k)).toFixed(2)})`;
          ring(ctx, st.glintAt.x + ax, st.glintAt.y + ay, 6 + 120 * ease(k), 0.55);
        }
      }

      // sparrows: perched on the eaves, then bursting out and wheeling across the sky as one flock
      const drawSparrows = (flying) => {
        const T = on ? ev - GL : -1, path = st.fpath, n = path.length - 1;
        const u = PX.clamp(T / 4.4, 0, 1) * n, i0 = Math.min(n - 1, Math.floor(u)), fu = u - i0;
        const cxF = path[i0][0] + (path[i0 + 1][0] - path[i0][0]) * fu, cyF = path[i0][1] + (path[i0 + 1][1] - path[i0][1]) * fu;
        for (let i = 0; i < st.sparrows.length; i++) {
          const q = st.sparrows[i];
          const tau = T - q.dl;
          if (tau < 0) {
            if (flying) continue;
            ctx.fillStyle = '#3a2a30';
            ctx.fillRect(q.x0 + ax, q.y0 + ay, 2, 1); ctx.fillRect(q.x0 + ax + (i & 1), q.y0 + ay - 1, 1, 1);
            continue;
          }
          if (T > 5.4 || !flying) continue;
          const e = ease(Math.min(1, tau / 0.55)), bl = PX.smooth(PX.clamp((tau - 0.25) / 1.1, 0, 1));
          const br = 1 + 0.35 * Math.sin(T * 2.3 + q.a);
          const ox = Math.cos(q.a + T * q.w) * q.r * br, oy = Math.sin(q.a + T * q.w) * q.r * 0.55 * br;
          const x = PX.lerp(q.x0 + q.dx * q.D * e, cxF + ox, bl), y = PX.lerp(q.y0 + q.dy * q.D * e, cyF + oy, bl);
          // a sunlit under-edge keeps the flock legible over dark willow canopy as well as pale sky
          const fr = Math.floor(t * 16 + q.ph * 3);
          PX.bird(ctx, x + ax, y + ay + 1, fr, '#ffe6a4');
          PX.bird(ctx, x + ax, y + ay, fr, '#33242c');
        }
      };
      drawSparrows(false);
      // the flying bird, its halo and trail of sparks, and the flash as it lands (over the willows)
      const drawGoldBird = () => {
        for (const q of st.sparks.p) {
          const big = q.life > 0.6;
          ctx.fillStyle = big ? '#fff2b0' : q.life > 0.28 ? '#ffc840' : '#c8862c';
          ctx.fillRect(Math.round(q.x + ax), Math.round(q.y + ay), big ? 2 : 1, big ? 2 : 1);
        }
        // a comet-trail of light along the path just flown
        if (fb) for (const [k, [tx, ty]] of fb.trail.entries()) {
          ctx.fillStyle = k < 4 ? 'rgba(255,246,200,0.85)' : k < 9 ? 'rgba(255,214,110,0.6)' : 'rgba(232,168,60,0.35)';
          ctx.fillRect(Math.round(tx + ax), Math.round(ty + ay), k < 6 ? 2 : 1, 1);
        }
        if (fb) {
          const x = Math.round(fb.x + ax), y = Math.round(fb.y + ay);
          PX.glow(ctx, x, y, 15, '#ffe08a', 0.6);
          ctx.drawImage(st.gold[fb.fr][fb.dir], x - 21, y - 14);
        }
        if (on && ev >= LAND && ev < LAND + 0.7) {
          const k = (ev - LAND) / 0.7, gx = st.glintAt.x + ax, gy = st.glintAt.y + ay + 2, L = Math.round(2 + 12 * (1 - k));
          PX.glow(ctx, gx, gy, Math.round(6 + 10 * (1 - k)), '#ffe8a0', 1 - k);
          ctx.fillStyle = '#fff6d0'; ctx.fillRect(gx - L, gy, L * 2 + 1, 1); ctx.fillRect(gx, gy - (L >> 1), 1, L + 1);
          ctx.fillStyle = `rgba(255,226,140,${(0.85 * (1 - k)).toFixed(2)})`; ring(ctx, gx, gy, 4 + 34 * ease(k), 0.5);
        }
      };
      // the four-point star of the blaze (drawn over the willows: it is light, not a thing); it rides
      // on the bird once it has left the roof
      const drawStar = () => {
        if (env <= 0) return;
        const gx = Math.round(fb ? fb.x + ax : st.glintAt.x + ax), gy = Math.round(fb ? fb.y + ay : st.glintAt.y + ay);
        const Lh = Math.round(3 + 34 * env), Lv = Math.round(2 + 20 * env), Ld = Math.round(9 * env);
        ctx.fillStyle = '#ffe9a0';
        ctx.fillRect(gx - Lh, gy, Lh * 2 + 1, 1); ctx.fillRect(gx, gy - Lv, 1, Lv * 2 + 1);
        for (let k = 1; k <= Ld; k++) { ctx.fillRect(gx - k, gy - k, 1, 1); ctx.fillRect(gx + k, gy - k, 1, 1); ctx.fillRect(gx - k, gy + k, 1, 1); ctx.fillRect(gx + k, gy + k, 1, 1); }
        ctx.fillStyle = '#ffffff';
        const c = Math.round(Lh * 0.4), cv = Math.round(Lv * 0.4);
        ctx.fillRect(gx - c, gy, c * 2 + 1, 1); ctx.fillRect(gx, gy - cv, 1, cv * 2 + 1);
        if (env > 0.5) { ctx.fillRect(gx - 1, gy - 1, 3, 3); ctx.fillRect(gx - c, gy - 1, 1, 3); ctx.fillRect(gx + c, gy - 1, 1, 3); }
      };

      for (const f of st.flags) {
        if (f.front) continue;
        PX.flag(ctx, f.x + ax, f.y + ay, f.big ? 7 : 5, f.big ? 4 : 3, t + f.x * 0.05, f.c, { pole: '#3a2c2c', poleH: f.big ? 12 : 16, dir: 1, speed: 5, edge: '#e8b44a', tail: !!f.big });
      }
      // the great Wei banners
      for (const b of st.banners) {
        const x = b.x + ax, base = b.base + ay, top = base - b.H, cv = b.cv, bw = cv.width, bh = cv.height;
        ctx.fillStyle = '#3a2c2c'; ctx.fillRect(x, top, 1, b.H);
        ctx.fillStyle = C.gold[1]; ctx.fillRect(x - 1, top, 3, 1); ctx.fillStyle = C.gold[3]; ctx.fillRect(x, top - 2, 1, 2);
        const k = on ? PX.clamp((lt - b.d) / 0.45, 0, 1) : 0;
        const uf = on ? PX.clamp((lt - b.d - 0.42) / 0.28, 0, 1) : 0;
        if (uf <= 0) {
          // furled bundle riding up the pole
          const fh = Math.round(bh * 0.6), yb = Math.round(top + 1 + (1 - ease(k)) * (b.H - fh - 2));
          ctx.fillStyle = '#22306a'; ctx.fillRect(x + 1, yb, 2, fh);
          ctx.fillStyle = C.gold[2]; ctx.fillRect(x + 1, yb, 2, 1); ctx.fillRect(x + 1, yb + (fh >> 1), 2, 1);
          ctx.fillStyle = C.red; ctx.fillRect(x + 1, yb + fh, 1, 2);
          continue;
        }
        const since = lt - b.d - 0.7;
        const amp = 1.2 + (since < 1.5 ? 1.6 * Math.max(0, 1 - since / 1.5) : 0);
        const ncol = Math.max(2, Math.ceil(uf * bw));
        for (let i = 0; i < ncol; i++) {
          const wave = Math.round(Math.sin(t * 5 - i * 0.7 + b.ph) * Math.min(amp, i * 0.3));
          ctx.drawImage(cv, i, 0, 1, bh, x + 1 + i, top + 1 + wave, 1, bh);
        }
        if (since > 0 && since < 0.35) {
          // it snaps open: a spark of gold at the fly
          ctx.fillStyle = Math.floor(since * 20) & 1 ? '#fff6c8' : C.gold[2];
          ctx.fillRect(x + bw + 2, top, 1, 1); ctx.fillRect(x + bw + 3, top + 4, 1, 1); ctx.fillRect(x + bw + 2, top + bh - 3, 1, 1);
        }
      }

      const fxo = par(0.5), fyo = Math.round(sc * 2);
      ctx.drawImage(st.front, fxo, fyo);
      for (const f of st.flags) {
        if (!f.front) continue;
        PX.flag(ctx, f.x + fxo, f.y + fyo, 6, 4, t + f.x * 0.05, f.c, { pole: '#3a2c2c', poleH: 14, dir: 1, speed: 5, edge: '#e8b44a', tail: true });
      }

      // the archery contest on the lawn
      {
        const A = st.arch_g, wide = w > 300, v = wide ? 96 : 72;
        const start = A.tx - (wide ? 150 : 100);
        const shots = [
          { s: 2.3, tgt: [A.butt.x, A.butt.y], pal: null },
          { s: 3.55, tgt: [A.robeX, A.robeY + 3], pal: { E: '#7cb06a', e: '#3c6a44' } },
        ];
        const shootX = A.tx - (wide ? 62 : 40);
        let robeKick = 0;
        for (const sh of shots) {
          const tShoot = sh.s + (shootX - start) / v, tHit = tShoot + 0.24;
          if (on && ev >= tHit && ev - tHit < 3) robeKick += sh.tgt[0] === A.robeX ? Math.exp(-(ev - tHit) * 2.2) * Math.sin((ev - tHit) * 13) * 2.2 : 0;
        }
        // the red silk robe on the willow bough
        const sway = Math.round(Math.sin(t * 1.4) * 0.6 + robeKick);
        ctx.drawImage(spr('robe'), A.robeX - 2 + sway + fxo, A.robeY + fyo);
        for (const sh of shots) {
          const tShoot = sh.s + (shootX - start) / v, tHit = tShoot + 0.24;
          const [gx, gy] = [sh.tgt[0] + fxo, sh.tgt[1] + fyo];
          const isRobe = sh.tgt[0] === A.robeX;
          // the rider
          const rx = start + v * (ev - sh.s);
          if (on && ev >= sh.s && rx < st.pad + w + 4) {
            const fr = Math.floor(ev * 11) & 1;
            const X = Math.round(rx) + fxo, Y = A.lane - 7 + fyo - fr;
            ctx.drawImage(spr(fr ? 'riderB' : 'riderA', sh.pal), X, Y);
            ctx.fillStyle = 'rgba(244,226,190,0.75)';
            for (let k = 0; k < 3; k++) { const dd = ((ev * 6 + k) % 3); ctx.fillRect(X - 2 - Math.round(dd * 3), A.lane + fyo - Math.round(dd), 2 - (dd > 2 ? 1 : 0), 1); }
          }
          // the arrow in flight, with a bright streak behind it
          if (on && ev >= tShoot && ev < tHit) {
            const k = (ev - tShoot) / 0.24;
            const sx0 = shootX + 8 + fxo, sy0 = A.lane - 6 + fyo;
            const ax2 = Math.round(sx0 + (gx - sx0) * k), ay2 = Math.round(sy0 + (gy - sy0) * k - Math.sin(k * Math.PI) * 3);
            ctx.fillStyle = 'rgba(255,248,220,0.6)'; ctx.fillRect(ax2 - 14, ay2, 10, 1);
            ctx.fillStyle = 'rgba(255,248,220,0.3)'; ctx.fillRect(ax2 - 22, ay2, 8, 1);
            ctx.fillStyle = '#2a1c1c'; ctx.fillRect(ax2 - 5, ay2, 5, 1);
            ctx.fillStyle = '#f4f0ff'; ctx.fillRect(ax2, ay2, 1, 1);
            ctx.fillStyle = '#e8483a'; ctx.fillRect(ax2 - 5, ay2 - 1, 1, 1); ctx.fillRect(ax2 - 5, ay2 + 1, 1, 1);
          }
          // stuck fast in the mark
          if (on && ev >= tHit && ev < 11.8) {
            const ox = isRobe ? sway : 0;
            ctx.fillStyle = '#2a1c1c'; ctx.fillRect(gx - 4 + ox, gy, 4, 1);
            ctx.fillStyle = '#e8483a'; ctx.fillRect(gx - 5 + ox, gy - 1, 1, 1); ctx.fillRect(gx - 5 + ox, gy + 1, 1, 1);
            const k = (ev - tHit) / 0.3;
            if (k < 1) {
              const L = Math.round(2 + 4 * (1 - k));
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(gx - L + ox, gy, L * 2 + 1, 1); ctx.fillRect(gx + ox, gy - L, 1, L * 2 + 1);
            }
          }
        }
      }

      /* ---------- water ---------- */
      PX.reflect(ctx, s.cv, Wy, h, w, t, { amp: 1.4, freq: 0.7, speed: 1.3 });
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = C.water;
      ctx.fillRect(0, Wy, w, h - Wy);
      ctx.globalCompositeOperation = 'source-over';
      // the river holds the warm sky near the bank and cools toward the viewer
      ctx.fillStyle = 'rgba(240,206,150,0.16)';
      ctx.fillRect(0, Wy, w, h - Wy);
      ctx.fillStyle = 'rgba(70,70,126,0.26)';
      ctx.fillRect(0, Wy + Math.round((h - Wy) * 0.4), w, h);
      ctx.fillStyle = 'rgba(60,56,110,0.2)';
      ctx.fillRect(0, Wy + Math.round((h - Wy) * 0.7), w, h);
      ctx.fillStyle = 'rgba(52,46,84,0.55)';
      ctx.fillRect(0, Wy, w, 1);
      for (let i = 0; i < 22; i++) {
        const yy = Wy + 3 + i * 3 + (i % 2);
        if (yy >= h) break;
        const sp = 3 + (i % 4);
        const xx = Math.round(((i * 89 + t * sp) % (w + 50)) - 25);
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255,240,206,0.7)' : 'rgba(226,214,214,0.45)';
        ctx.fillRect(xx, yy, 6 + (i % 5) * 4, 1);
        ctx.fillRect(xx + 30 + (i % 3) * 11, yy, 3 + (i % 3), 1);
      }
      // the sun's path on the water: golden dashes under the sun that shimmer and break up
      {
        const px0 = st.sun.x + skx;
        for (let y = Wy + 2, k = 0; y < h - 4; y += 2, k++) {
          const ph = Math.sin(t * 2.4 + k * 1.7);
          if (ph < -0.2) continue;
          const half = 2 + Math.round((y - Wy) * 0.16) + Math.round(ph * 2);
          const jx = Math.round(Math.sin(k * 2.3 + t * 1.1) * 2);
          ctx.fillStyle = ph > 0.6 ? 'rgba(255,246,214,0.85)' : 'rgba(255,224,150,0.55)';
          ctx.fillRect(px0 - half + jx, y, half * 2, 1);
        }
      }
      // sun glitter: crisp twinkles, densest on the left (toward the sun)
      for (let i = 0; i < 26; i++) {
        const gx = Math.round(Math.pow((i * 0.618) % 1, 1.6) * w);
        const gy = Wy + 2 + ((i * 37) % Math.max(4, h - Wy - 8));
        const ph = Math.sin(t * 3 + i * 2.7);
        if (ph < 0.55) continue;
        ctx.fillStyle = ph > 0.85 ? '#fffbe8' : '#ffe6a8';
        ctx.fillRect(gx, gy, ph > 0.85 ? 3 : 2, 1);
        if (ph > 0.9) ctx.fillRect(gx + 1, gy - 1, 1, 3);
      }
      // the barge
      {
        st.bargeX += 2.2 * dt;
        if (st.bargeX > w + 30) st.bargeX = -30;
        const bx = Math.round(st.bargeX), by = Wy + Math.round((h - Wy) * 0.28) - 6 + Math.round(Math.sin(t * 1.5) * 0.5);
        ctx.globalAlpha = 0.35;
        ctx.save(); ctx.scale(1, -1); ctx.drawImage(st.barge, bx, -(by + 16)); ctx.restore();
        ctx.globalAlpha = 1;
        ctx.drawImage(st.barge, bx, by);
        ctx.fillStyle = 'rgba(255,244,220,0.7)';
        const wk = Math.floor(t * 3) % 3;
        ctx.fillRect(bx - 4 - wk * 2, by + 7, 3, 1);
        ctx.fillRect(bx - 9 - wk * 2, by + 8, 2, 1);
      }
      drawSwallows(true);

      // the blaze warms the whole view for a moment
      if (env > 0.02) { ctx.fillStyle = `rgba(255,224,150,${(0.2 * env).toFixed(3)})`; ctx.fillRect(0, 0, w, h); }

      /* ---------- willows (strands sheared by the breeze) ---------- */
      const willowsDone = () => { drawSparrows(true); drawGoldBird(); drawStar(); };
      const wx = Math.round(-s.mx * 4), wy = Math.round(-sc * 8);
      for (const wl of st.willows) {
        const shear = (cv, amp, ph) => {
          for (let y = 0; y < h; y += 2) {
            const k = Math.min(1, Math.max(0, y / (h * 0.55)));
            const off = Math.round((Math.sin(t * 1.2 + y * 0.035 + ph) * 1.5 + Math.sin(t * 0.45 + ph) * 1.2 + 0.8) * k * amp);
            ctx.drawImage(cv, 0, y, wl.bw, 2, wl.ox + wx + off, y + wy, wl.bw, 2);
          }
        };
        shear(wl.back, 1.2, wl.ph + 1);
        ctx.drawImage(wl.mid, wl.ox + wx + Math.round(Math.sin(t * 0.5 + wl.ph) * 0.6), wy);
        shear(wl.front, 1.6, wl.ph);
      }
      // drifting catkins (柳絮)
      if (Math.random() < dt * 2.5) {
        const wl = st.willows[Math.random() < 0.6 ? 0 : 1];
        const [cx0, cy0] = wl.clumps[Math.floor(Math.random() * wl.clumps.length)];
        st.catkins.add({ x: cx0 + wx, y: cy0 + 6, vx: 4 + Math.random() * 6, vy: 2 + Math.random() * 3, life: 14, p: Math.random() * 6 });
      }
      st.catkins.step(dt, (q) => { q.vy += Math.sin(t * 1.5 + q.p) * dt * 2; if (q.y > Wy || q.x > w + 4) q.life = 0; });
      for (const q of st.catkins.p) {
        ctx.fillStyle = Math.sin(t * 4 + q.p) > 0.3 ? '#fff6dc' : '#e8dcc0';
        ctx.fillRect(Math.round(q.x + Math.sin(t * 2 + q.p) * 2), Math.round(q.y), 1, 1);
      }
      willowsDone();
      ctx.drawImage(st.edge, 0, h - st.edge.height);
    },
  });

  /** a swallow: swept wings, forked tail. dir +1 flies right. */
  function swallow(ctx, x, y, f, dir) {
    const p = (dx, dy) => ctx.fillRect(x + dx * dir, y + dy, 1, 1);
    ctx.fillStyle = C.swallow;
    p(0, 0); p(1, 0); p(-1, 0); p(2, 0);
    p(-2, -1); p(-3, -1); p(-2, 1); p(-3, 1); // forked tail
    if (f === 0) { p(0, -1); p(-1, -2); p(-2, -3); p(1, -1); }
    else if (f === 1) { p(0, -1); p(-1, -1); p(-2, -2); p(0, 1); p(-1, 1); }
    else { p(0, 1); p(-1, 2); p(-2, 3); p(1, 1); }
    ctx.fillStyle = C.swallowThroat; p(2, 1);
  }
})();
