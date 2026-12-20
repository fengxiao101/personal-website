/* =====================================================================
   III · 草船借箭 Borrowing arrows with straw boats
   The Long River at night, drowned in fog. Cao Cao's river camp is a
   ghost on the far bank — palisades, timber watchtowers, towering
   warships hung with lanterns. Out of the murk comes a line of straw
   boats: long low hulls lined with sheaves of straw, blue cloth over the
   arched cabins, a lantern at the masthead and a drum at the bow.
   Volleys arc out of the fog from the right and stick in the straw, so
   the boats slowly bristle with arrows as you watch.
   Key light: the veiled moon, upper right. Local light: warm lanterns.
   ===================================================================== */
(function () {
  const K = PX.K;
  const toHex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mixH = (a, b, t) => toHex(PX.mix(a, b, t));
  const haze = (pal, fog, t) => {
    const o = {};
    for (const k in pal) {
      const v = pal[k];
      o[k] = Array.isArray(v) ? v.map((c) => mixH(c, fog, t)) : typeof v === 'string' ? mixH(v, fog, t) : v;
    }
    return o;
  };

  const C = {
    sky: ['#090d1c', '#0c1122', '#0f1528', '#131a2f', '#171f37', '#1c2540', '#222b49', '#283253', '#2f3a5d', '#374368', '#404c72', '#4a5780'],
    halo: ['#1b2440', '#222c4a', '#2b3656', '#3a4768'],
    moon: ['#aeb8d0', '#d6deec', '#eef2f9', '#ffffff'],
    fogHigh: ['#4a5a80', '#333f62', '#2a3556'],
    fogBank: ['#8494b8', '#6a7aa2', '#5a6a94', '#4e5e88'],
    fogFeet: ['#9aa9c8', '#7d8db2', '#6a7aa2', '#5a6a94'],
    fogLow: ['#7787ae', '#5d6d96', '#4e5e88', '#43527c'],
    fogMid: ['#4b5a7e', '#364466', '#2d3a5a'],
    fogNear: ['#3c4a6c', '#2a3654', '#222c48'],
    water: ['#28334f', '#1e2842', '#172038', '#121a2f', '#0e1527', '#0b1120', '#090e1a'],
    campFar: { base: '#55658c', lit: '#62729a', dark: '#4e5e86', rim: '#7484aa' },
    campNear: { base: '#2a3554', lit: '#384464', dark: '#212a46', rim: '#56668c' },
    boat: {
      hullSh: '#120d12', hull: '#1f171c', hullMid: '#2c2025', wale: '#3f2e2c', waleLit: '#6a4e3e', rim: '#8f8ea6', seam: '#0d090d', bowLit: '#45333a',
      strawW: ['#7a4a1a', '#b87c2c', '#e8b04c', '#ffe292'],
      strawM: ['#5c4222', '#98743a', '#caa462', '#ead08e'],
      strawC: ['#4e3c24', '#86703f', '#b49a66', '#d8c696'],
      strawB: ['#2a2219', '#433627', '#64543a', '#857456'],
      tie: '#24170e', tieLit: '#7a5a30',
      cloth: ['#0d1329', '#182648', '#263c70', '#3d5994', '#7a92c2'],
      trim: '#c49a3c', trimR: '#8c2a22',
      wood: '#241b1f', woodLit: '#5e4c4c', rope: '#2e3046', ropeLit: '#4a4250',
      drum: ['#3e1212', '#7a221c', '#b23a28', '#e06a40'], head: ['#8c8068', '#d8ccaa'],
      inner: ['#7a3418', '#d0702c', '#ffc068'],
      fig: '#0c080b', figLit: '#3a3446',
      arrow: '#4a3e3a', arrowLit: '#8a7e76', fletch: '#e4dccb', fletchD: '#2a2228',
    },
    // arrows in flight: pale lit shafts, steel tips and white-and-red fletching, so a volley reads through the fog
    fly: { shaft: '#d6c39a', tip: '#f4f8ff', fletch: '#fff2d6', fletchD: '#c0402e' },
    flyTrail: [214, 224, 248],
    lamp: ['#3a1410', '#8c2418', '#d24a2a', '#f8a040', '#ffe2a0'],
    glow: '#ffb05a',
  };

  /* ---------- fog: long flat wisps with a moonlit upper-right rim ---------- */
  function wisp(P, x, y, len, th, tones, R, wrap) {
    const [hi, body, sh] = tones;
    const n = Math.max(3, Math.round(len / (th * 1.5)));
    const blobs = [];
    for (let i = 0; i < n; i++) {
      const f = (i / (n - 1)) * 2 - 1;
      const taper = Math.sqrt(Math.max(0.08, 1 - f * f * 0.9));
      const rx = th * (1.5 + R() * 0.8) * (0.55 + taper * 0.45);
      const ry = th * (0.5 + R() * 0.45) * taper;
      blobs.push([x + (f * len) / 2, y - ry * 0.35 + (R() - 0.5) * th * 0.25, rx, ry]);
    }
    const flat = y + Math.max(1, th * 0.3);
    const shifts = wrap ? [0, -wrap, wrap] : [0];
    const m = new Uint8Array(P.w * P.h);
    for (const s of shifts) for (const [bx, by, rx, ry] of blobs) P.ellipse(bx + s, by, rx, ry, null, { rec: m });
    for (let i = 0; i < m.length; i++) if (m[i] && Math.floor(i / P.w) > flat) m[i] = 0;
    const o = Math.max(1, th * 0.22);
    for (const s of shifts) for (const [bx, by, rx, ry] of blobs) P.ellipse(bx + s, by, rx, ry, hi, { clip: m });
    for (const s of shifts) for (const [bx, by, rx, ry] of blobs) P.ellipse(bx + s - o, by + o * 1.3, rx, ry, body, { clip: m });
    if (sh) for (const s of shifts) for (const [bx, by, rx, ry] of blobs) P.ellipse(bx + s - o * 2.2, by + o * 3.2, rx * 0.96, ry, sh, { clip: m });
  }
  /** a tileable strip of wisps: specs [[x, y, len, th], ...] */
  function fogTile(TW, TH, specs, tones, seed) {
    const P = new K.Painter(TW, TH);
    const R = PX.rng(seed);
    for (const [x, y, len, th] of specs) wisp(P, x, y, len, th, tones, R, TW);
    return P.canvas();
  }

  /** a tileable fog bank: rows of scallops, each row lit on top, fading out at the bottom */
  function bankTile(TW, TH, y0, tones, seed, o = {}) {
    const P = new K.Painter(TW, TH), R = PX.rng(seed);
    const rows = o.rows || 2;
    for (let r = 0; r < rows; r++) {
      const yy = y0 + r * (o.gap || 7);
      const t = [tones[Math.min(r, 3)], tones[Math.min(r + 1, 3)], tones[Math.min(r + 2, 3)]];
      const bumps = [];
      const step = (o.step || 16) * (1 + r * 0.25);
      for (let x = R() * step; x < TW - step * 0.4; x += step * (0.55 + R() * 0.5)) {
        const big = R() < 0.35 ? 1.6 : 1;
        const rx = (o.rx || 12) * (0.7 + R() * 0.6) * (1 + r * 0.2) * big, ry = (o.ry || 4) * (0.6 + R() * 0.7) * big;
        bumps.push([x, yy + R() * (o.jit || 3) + (big > 1 ? 1 : 0), rx, ry]);
      }
      const m = new Uint8Array(TW * TH);
      const each = (fn) => { for (const s of [-TW, 0, TW]) for (const b of bumps) fn(b[0] + s, b[1], b[2], b[3]); };
      each((x, y, rx, ry) => P.ellipse(x, y, rx, ry, null, { rec: m }));
      const base = yy + (o.ry || 4) * 0.6;
      P.rect(0, base, TW, TH, null, { rec: m });
      each((x, y, rx, ry) => P.ellipse(x, y, rx, ry, t[0], { clip: m }));
      P.rect(0, base, TW, TH, t[0], { clip: m });
      each((x, y, rx, ry) => P.ellipse(x - 2, y + 1.5, rx, ry, t[1], { clip: m }));
      P.rect(0, base + 1.5, TW, TH, t[1], { clip: m });
      each((x, y, rx, ry) => P.ellipse(x - 5, y + ry + 3, rx * 0.8, ry * 0.7, t[2], { clip: m, pat: (xx, yy2) => yy2 > y + ry * 0.5 }));
    }
    // the bank thins out toward the viewer: stepped alpha below a wavy, tileable line
    const fr = o.fade || 9, ph = R() * 6;
    const k1 = (2 * Math.PI) / TW;
    const d = P.buf.d;
    const steps = [0.72, 0.42, 0.18];
    for (let x = 0; x < TW; x++) {
      const wv = Math.sin(x * k1 * 3 + ph) * 0.5 + Math.sin(x * k1 * 7 + ph * 2) * 0.3 + Math.sin(x * k1 * 11) * 0.2;
      const y0 = TH - fr + Math.round(wv * fr * 0.35);
      for (let y = Math.max(0, y0); y < TH; y++) {
        const i = y * TW + x;
        if (!(d[i] >>> 24)) continue;
        const st = Math.min(3, Math.floor(((y - y0) / Math.max(1, TH - y0)) * 4));
        const a = st >= 3 ? 0 : steps[st];
        d[i] = (d[i] & 0x00ffffff) | (Math.round(255 * a) << 24) >>> 0;
      }
    }
    return P.canvas();
  }

  /* ---------- Cao Cao's river camp on the far bank ---------- */
  function hallPal(c, lit) {
    return {
      stone: c.base, stoneLit: c.lit, col: c.dark, colDark: c.dark, wall: c.base, wallLit: c.lit, beam: c.dark, bracket: c.lit,
      tile: c.base, tileDark: c.dark, tileLit: c.lit, eave: c.dark, ridge: c.dark, win: c.dark, winLit: lit || c.lit, shadow: c.dark, door: c.dark,
    };
  }
  function warship(P, x, by, len, c, lamps, flags, lit) {
    x = Math.round(x);
    const hl = Math.round(len / 2);
    // hull: raised stern (left) and bow (right)
    P.poly([[x - hl, by - 9], [x - hl + 6, by - 6], [x + hl - 8, by - 6], [x + hl + 2, by - 10], [x + hl - 4, by + 1], [x - hl + 3, by + 1]], c.base);
    P.poly([[x - hl, by - 9], [x - hl + 6, by - 6], [x + hl - 8, by - 6], [x + hl + 2, by - 10], [x + hl + 1, by - 8], [x + hl - 8, by - 4], [x - hl + 6, by - 4], [x - hl, by - 7]], c.lit);
    P.rect(x - hl + 4, by - 2, len - 8, 1, c.dark);
    // oar ports
    for (let ox = x - hl + 8; ox < x + hl - 8; ox += 4) P.px(ox, by - 3, c.dark);
    // three storeys of deckhouses (楼船)
    const pal = hallPal(c, lit);
    let gy = by - 6, wd = Math.round(len * 0.62) | 1;
    for (let i = 0; i < 3; i++) {
      const sc = len / 60;
      const r = K.hall(P, x - 2, gy, { w: wd, wallH: Math.round((i ? 4 : 5) * sc), roofH: Math.round((i === 2 ? 4 : 3) * sc), pal, sun: 1, noBase: true, door: false, bays: Math.max(3, Math.round(wd / 5)) | 1 });
      if (i < 2) P.rect(x - 2 - Math.floor(wd / 2) - 1, r.eaveY - 1, wd + 2, 1, c.rim);
      for (let lx = r.left + 2; lx < r.right - 1; lx += i === 0 ? 7 : 6) lamps.push({ x: lx, y: r.eaveY + 3, p: lamps.length * 1.7 });
      gy = r.roofY + 2;
      wd = Math.max(7, Math.round(wd * 0.68)) | 1;
    }
    // masts with yards
    for (const [mx, mh] of [[x + Math.round(hl * 0.55), Math.round(len * 0.95)], [x - Math.round(hl * 0.6), Math.round(len * 0.7)]]) {
      P.rect(mx, by - 6 - mh, 1, mh, c.dark);
      P.rect(mx - 4, by - 6 - mh + 4, 9, 1, c.dark);
      P.rect(mx - 3, by - 6 - mh + Math.round(mh * 0.45), 7, 1, c.dark);
      flags.push({ x: mx, y: by - 6 - mh });
    }
  }
  function watchtower(P, x, by, ht, c, lamps, lit) {
    x = Math.round(x);
    const top = by - 3 - ht;
    for (let y = top; y < by - 2; y++) {
      const k = (y - top) / ht;
      const hw = Math.round(2 + k * 2);
      P.px(x - hw, y, c.dark); P.px(x + hw, y, c.base);
    }
    // cross braces
    for (let s = 0; s < 2; s++) {
      const y0 = top + 3 + s * Math.round(ht * 0.45), y1 = y0 + Math.round(ht * 0.4);
      P.line(x - 2 - s, y0, x + 3 + s, y1, c.dark);
      P.line(x + 2 + s, y0, x - 3 - s, y1, c.dark);
    }
    P.rect(x - 4, top, 9, 1, c.lit);
    P.rect(x - 4, top + 1, 9, 1, c.dark);
    K.hall(P, x, top, { w: 7, wallH: 4, roofH: 3, over: 2, pal: hallPal(c, lit), sun: 1, noBase: true, door: false, bays: 2 });
    lamps.push({ x: x + 4, y: top + 1, p: x });
  }
  function camp(W, by, c, layout, o) {
    const P = new K.Painter(W, by + 1);
    const lamps = [], flags = [];
    // banner poles in the background
    for (const fx of layout.poles || []) {
      const ph = 22 + (fx % 3) * 5;
      P.rect(fx, by - 4 - ph, 1, ph, c.dark);
      P.rect(fx + 1, by - 3 - ph, 2, Math.round(ph * 0.42), c.base);
      P.rect(fx + 3, by - 3 - ph, 1, Math.round(ph * 0.3), c.base);
    }
    for (const t of layout.towers) watchtower(P, t[0], by, t[1], c, lamps, o.lit);
    // the bank and the palisade
    P.rect(0, by - 4, W, 5, c.dark);
    P.rect(0, by - 4, W, 1, c.base);
    const gates = layout.gates || [];
    for (let x = 0; x < W; x += 2) {
      if (gates.some((g) => Math.abs(x - g) < 7)) continue;
      const hh = 5 + ((x * 7) % 5 === 0 ? 2 : (x * 3) % 4 === 0 ? 1 : 0);
      P.rect(x, by - 4 - hh, 1, hh, c.base);
      P.px(x, by - 4 - hh, c.rim);
      if (x % 6 === 0) P.px(x + 1, by - 4 - hh + 1, c.dark);
    }
    P.rect(0, by - 7, W, 1, c.dark);
    for (const g of gates) { P.rect(g - 7, by - 16, 1, 12, c.dark); P.rect(g + 7, by - 16, 1, 12, c.dark); P.rect(g - 8, by - 16, 17, 1, c.lit); }
    for (const s of layout.ships) warship(P, s[0], by, s[1], c, lamps, flags, o.lit);
    return { cv: P.canvas(), lamps, flags };
  }

  /* ---------- a straw boat ----------
     Bow to the right, broadside to us. u = scale (1 ≈ 200px long). */
  function strawBoat(L, pal, o = {}) {
    const u = L / 200;
    const W = Math.round(232 * u + 16), H = Math.round(116 * u + 10);
    const P = new K.Painter(W, H);
    const cx = Math.round(W / 2 - 2 * u), wy = H - 2;
    const X = (a) => cx + a * u, Y = (b) => wy - b * u;
    const tiny = u < 0.4;
    // ----- sheer line (deck) -----
    const top = K.spline([[-104, 31], [-98, 30], [-89, 26], [-79, 17], [-62, 13], [-30, 11.5], [0, 11], [50, 12], [80, 14], [96, 18], [104, 23]].map(([a, b]) => [X(a), Y(b)]), 8);
    const deck = new Float32Array(W).fill(wy);
    for (let i = 0; i + 1 < top.length; i++) {
      const [x0, y0] = top[i], [x1, y1] = top[i + 1];
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) deck[x] = y0 + ((x - x0) / Math.max(0.001, x1 - x0)) * (y1 - y0);
    }
    const dk = (x) => deck[Math.max(0, Math.min(W - 1, Math.round(x)))];
    const lampX = X(52), stern = X(-94);
    const lamps = [{ x: Math.round(lampX), y: Math.round(Y(83)), big: 1, p: 0 }, { x: Math.round(X(-103)), y: Math.round(Y(55)), p: 2.1 }, { x: Math.round(X(102)), y: Math.round(Y(42)), p: 4.2 }];

    // ----- sheaves -----
    const sheaf = (x, base, hgt, ramp, seed) => {
      const hw = Math.max(1.2, 4.4 * u), waist = Math.max(0.8, 2.2 * u), bw = Math.max(1, 3.2 * u);
      const yT = base - hgt, yW = base - hgt * 0.5;
      const pts = [[x - bw, base], [x - waist, yW], [x - hw, yT + 2 * u], [x - hw * 0.6, yT], [x + hw * 0.6, yT], [x + hw, yT + 2 * u], [x + waist, yW], [x + bw, base]];
      const m = new Uint8Array(W * H);
      P.poly(pts, ramp[2], { rec: m });
      const d = hw * 2;
      P.poly(pts.map(([a, b]) => [a - d * 0.42, b + Math.max(1, u)]), ramp[1], { clip: m });
      P.poly(pts.map(([a, b]) => [a - d * 0.7, b + Math.max(1, u) * 2]), ramp[0], { clip: m });
      // straw grain: a few long strokes on the lit and mid planes
      if (!tiny) for (const f of [0.15, 0.55]) P.line(x + hw * f, yT + 2 * u, x + bw * f, base, ramp[f > 0.3 ? 3 : 2], { clip: m, pat: (xx, yy) => yy < yW - 1 || yy > yW + 2 });
      // bristling tips
      const pat = [2, 3, 1, 3, 2, 1, 2, 3];
      const x0 = Math.round(x - hw * 0.9), x1 = Math.round(x + hw * 0.9);
      for (let bx = x0; bx <= x1; bx++) {
        const len = Math.max(1, Math.round(pat[(bx + seed) & 7] * Math.max(0.5, u)));
        const col = bx >= x - 0.5 ? (bx > x + hw * 0.3 ? ramp[3] : ramp[2]) : ramp[1];
        P.rect(bx, Math.round(yT) - len, 1, len, col);
      }
      if (!tiny) {
        // a couple of loose straws flaring outward
        P.px(Math.round(x + hw) + 1, Math.round(yT) - 1, ramp[3]);
        P.px(Math.round(x - hw) - 1, Math.round(yT), ramp[1]);
        // the binding at the waist
        P.rect(Math.round(x - waist - 0.5), Math.round(yW), Math.round(waist * 2 + 1), Math.max(1, Math.round(1.4 * u)), pal.tie);
        P.px(Math.round(x + waist - 0.5), Math.round(yW), pal.tieLit);
      }
      return yT;
    };
    const rampFor = (x) => {
      const d = Math.min(Math.abs(x - lampX) / u, Math.abs(x - X(-103)) / u + 24, Math.abs(x - X(102)) / u + 26);
      return d < 24 ? pal.strawW : d < 44 ? pal.strawM : pal.strawC;
    };

    // back row (the far side of the boat), above the front row
    for (let a = 80, i = 0; a >= -70; a -= 6.2, i++) {
      const x = X(a);
      sheaf(x, dk(x) - 1 * u, (24 + ((i * 5) % 4)) * u, pal.strawB, i * 3);
    }

    // ----- mast, yard, furled sail, stays -----
    const mx = Math.round(X(38));
    const mw = Math.max(1, Math.round(1.6 * u));
    P.rect(mx, Y(108), mw, dk(mx) - Y(108), pal.wood);
    if (mw > 1) P.rect(mx + mw - 1, Y(108), 1, dk(mx) - Y(108), pal.woodLit);
    P.line(X(38), Y(107), X(103), Y(23), pal.rope);
    P.line(X(38), Y(107), X(-97), Y(32), pal.rope);
    P.rect(X(20), Y(98), 36 * u, Math.max(1, u), pal.wood);
    P.ellipse(X(36), Y(95.5), 15 * u, 2.6 * u, '#3a2c2c');
    P.ellipse(X(37), Y(96.5), 14 * u, 1.6 * u, '#6c5652', { pat: (xx, yy) => yy <= Y(96) });
    for (let a = 26; a <= 48; a += 7) P.rect(X(a), Y(98), 1, 4 * u, pal.rope);
    P.line(X(54), Y(98), X(54), Y(87), pal.rope);
    P.rect(X(53), Y(98), 3 * u, 1, pal.woodLit);
    P.px(mx, Y(108) - 1, pal.woodLit);

    // ----- cabin under blue cloth (arched mat roof seen from the side) -----
    const cl = pal.cloth;
    const cx0 = X(-36), cx1 = X(22);
    const cm = new Uint8Array(W * H);
    P.rect(cx0, Y(40), cx1 - cx0, Y(10) - Y(40), cl[2], { rec: cm });
    // folds of the hanging curtain, lit on their right edges
    for (let a = -34; a < 22; a += 5) {
      const fx = Math.round(X(a));
      P.rect(fx, Y(37), Math.max(1, Math.round(u)), Y(10) - Y(37), cl[1], { clip: cm });
      P.rect(fx + Math.max(1, Math.round(1.6 * u)), Y(37), 1, Y(10) - Y(37), cl[3], { clip: cm, pat: (xx, yy) => (yy & 1) === 0 || u > 0.8 });
    }
    // warm open doorway where the curtain is tied back
    const door = { x: Math.round(X(6)), y: Math.round(Y(36)), w: Math.max(1, Math.round(5 * u)), h: Math.round(Y(14) - Y(36)) };
    P.rect(door.x - 1, door.y, door.w + 2, door.h, cl[0]);
    P.rect(door.x, door.y + 1, door.w, door.h - 1, pal.inner[1]);
    P.rect(door.x, door.y + 1, Math.max(1, Math.round(door.w / 2)), door.h - 1, pal.inner[0]);
    P.poly([[door.x + door.w + 1, door.y], [door.x + door.w + 3 * u, door.y], [door.x + door.w + 1, door.y + door.h * 0.6]], cl[3]);
    // the arched roof cloth
    const roof = K.spline([[X(-41), Y(40)], [X(-38), Y(46)], [X(-30), Y(49)], [X(14), Y(49)], [X(23), Y(46)], [X(27), Y(40)]], 6);
    roof.push([X(27), Y(39)], [X(-41), Y(39)]);
    const rm = new Uint8Array(W * H);
    P.poly(roof, cl[1], { rec: rm });
    P.poly(roof.map(([a, b]) => [a - 2 * u, b + 2.2 * u]), cl[0], { clip: rm, pat: (xx) => xx < X(18) });
    P.poly(roof.map(([a, b]) => [a + 1.5 * u, b + 0]), cl[1], { clip: rm });
    // moonlit crown and the lit end of the roof (light from upper right)
    for (const [a, b] of roof.slice(0, -2)) { P.px(Math.round(a), Math.round(b), cl[4]); if (a > X(4)) P.px(Math.round(a), Math.round(b) + 1, cl[3]); }
    P.poly([[X(14), Y(49)], [X(23), Y(46)], [X(27), Y(40)], [X(20), Y(40)], [X(17), Y(45)]], cl[3], { clip: rm });
    // bamboo hoops under the cloth
    if (!tiny) for (let a = -32; a <= 16; a += 8) P.rect(X(a), Y(47), 1, 7 * u, cl[0], { clip: rm });
    // valance: gold trim and scalloped hem
    P.rect(X(-40), Y(39), 66 * u, Math.max(1, u), pal.trim);
    for (let a = -39; a < 25; a += 4.5) {
      P.ellipse(X(a) + 2 * u, Y(37.5), 2.3 * u, 2.3 * u, cl[3], { pat: (xx, yy) => yy >= Y(39) });
      P.px(X(a) + 2 * u, Y(35.6), pal.trim);
    }

    // ----- stern house and steering oar -----
    for (let a = -101; a <= -81; a += 4) P.rect(X(a), Y(37), Math.max(1, u * 0.8), dk(X(a)) - Y(37) + 1, pal.wood);
    P.rect(X(-102), Y(37), 22 * u, Math.max(1, u), pal.woodLit);
    const sh = K.spline([[X(-102), Y(37)], [X(-99), Y(43)], [X(-90), Y(45)], [X(-83), Y(41)], [X(-81), Y(37)]], 5);
    P.poly(sh, cl[1]);
    P.poly(sh.map(([a, b]) => [a - 2 * u, b + 2 * u]), cl[0], { pat: (xx, yy) => yy < Y(37) });
    for (const [a, b] of sh) P.px(Math.round(a), Math.round(b), a > X(-92) ? cl[4] : cl[3]);
    P.rect(X(-102), Y(37), 22 * u, Math.max(1, u * 0.8), pal.trim);
    P.rect(X(-104), Y(60), Math.max(1, u), Y(31) - Y(60), pal.wood);
    P.rect(X(-105), Y(60), 4 * u, 1, pal.woodLit);
    P.line(X(-102), Y(28), X(-114), Y(1), pal.wood);
    P.line(X(-101), Y(28), X(-113), Y(1), pal.woodLit);

    // ----- hull -----
    const hull = [...top, [X(98), Y(10)], [X(89), Y(0)], [X(-92), Y(0)], [X(-101), Y(7)]];
    const hm = new Uint8Array(W * H);
    P.poly(hull, pal.hull, { rec: hm });
    P.poly([[X(84), Y(15)], [X(104), Y(23)], [X(98), Y(10)], [X(89), Y(0)], [X(80), Y(0)]], pal.bowLit, { clip: hm });
    P.rect(0, Y(4.5), W, 5 * u + 1, pal.hullSh, { clip: hm });
    for (let x = 0; x < W; x++) {
      const d = deck[x];
      if (d >= wy) continue;
      for (let k = Math.round(d + 1.5 * u); k <= Math.round(d + 4.5 * u); k++) P.px(x, k, pal.wale, { clip: hm });
      P.px(x, Math.round(d + 1.5 * u), pal.waleLit, { clip: hm });
      if (!tiny) for (const off of [7.5, 10.5]) P.px(x, Math.round(d + off * u), pal.seam, { clip: hm });
    }
    // the painted eye on the bow
    if (!tiny) {
      const ex = Math.round(X(92)), ey = Math.round(dk(X(92)) + 4.5 * u);
      P.ellipse(ex, ey, 2.4 * u, 1.6 * u, '#d8d0bc');
      P.ellipse(ex + 0.5 * u, ey, 1.1 * u, 1.1 * u, '#140c10');
      P.px(ex - Math.round(2.6 * u), ey, '#8c2a22'); P.px(ex + Math.round(2.6 * u), ey - 1, '#8c2a22');
    }
    // oar ports
    if (!tiny) for (const a of [-52, -28, 26, 50]) P.rect(X(a), dk(X(a)) + 6 * u, 2, 1, pal.seam);

    // ----- front row of straw -----
    const sTop = new Float32Array(W).fill(H), sBot = new Float32Array(W).fill(0);
    for (let a = 79, i = 0; a >= -68; a -= 7.4, i++) {
      const x = X(a);
      const hgt = (17 + ((i * 7) % 5)) * u;
      const yT = sheaf(x, dk(x) + 3 * u, hgt, rampFor(x), i * 5 + 1);
      for (let xx = Math.round(x - 4 * u); xx <= Math.round(x + 4 * u); xx++) if (xx >= 0 && xx < W) { sTop[xx] = Math.min(sTop[xx], yT); sBot[xx] = dk(xx); }
    }
    // bamboo poles and lashing rope
    for (let a = -63; a <= 76; a += 27) {
      const x = Math.round(X(a));
      P.rect(x, sTop[x] - 5 * u, 1, dk(x) - sTop[x] + 5 * u, pal.wood);
      P.px(x, sTop[x] - 5 * u, pal.woodLit);
    }
    for (let x = Math.round(X(-70)); x <= Math.round(X(81)); x++) {
      const y = Math.round(dk(x) - 8 * u);
      if (x % 3 !== 2) P.px(x, y, pal.tie);
    }
    // gunwale rail over the straw butts, moonlit
    for (let x = Math.round(X(-74)); x <= Math.round(X(84)); x++) {
      const d = Math.round(dk(x));
      P.rect(x, d - Math.max(1, Math.round(u)), 1, Math.max(2, Math.round(2 * u)), pal.wale);
      P.px(x, d - Math.max(1, Math.round(u)), pal.rim);
    }
    // gunwale rim on the bow and stern beyond the straw
    for (const [a0, a1] of [[-104, -74], [84, 104]]) for (let x = Math.round(X(a0)); x <= Math.round(X(a1)); x++) P.px(x, Math.round(dk(x)), pal.rim);

    // ----- the war drum at the bow, the drummer, the bow lantern pole -----
    const drum = { x: Math.round(X(92)), y: Math.round(Y(31)) };
    if (!tiny) {
      P.line(X(89), dk(X(89)), X(92), Y(25), pal.wood);
      P.line(X(98), dk(X(98)), X(95), Y(25), pal.wood);
      const dr = pal.drum, dX = X(95), dY = Y(30), ry = 6.4 * u, rx = 2.6 * u, len = 5 * u;
      // barrel body (bulging), seen three-quarter with its head toward the bow
      P.ellipse(dX - len, dY, rx, ry, dr[0]);
      P.rect(dX - len, dY - ry - 0.5 * u, len, ry * 2 + u, dr[1]);
      P.rect(dX - len, dY - ry - 0.5 * u, len, 2 * u, dr[3]);
      P.rect(dX - len, dY + ry - 2 * u, len, 2.5 * u, dr[0]);
      P.rect(dX - len, dY - ry + 1.5 * u, len, 2 * u, dr[2]);
      for (let k = 0; k < len; k += 2) { P.px(dX - len + k, dY - ry + 0.5 * u, pal.trim); P.px(dX - len + k, dY + ry - 1, pal.trim); }
      P.ellipse(dX, dY, rx, ry, dr[0]);
      P.ellipse(dX + 0.5 * u, dY, rx - 0.6 * u, ry - 0.8 * u, pal.head[0]);
      P.ellipse(dX + 1 * u, dY - 0.6 * u, rx - 1.2 * u, ry - 1.8 * u, pal.head[1]);
      // drummer (tiny silhouette)
      const fx = Math.round(X(83)), fy = Math.round(dk(X(83)));
      P.rect(fx - 1, fy - 10 * u, 3 * u, 8 * u, pal.fig);
      P.rect(fx - 1 + Math.round(2 * u), fy - 10 * u, 1, 6 * u, pal.figLit);
      P.rect(fx - 0.5, fy - 13 * u, 2.4 * u, 2.6 * u, pal.fig);
      P.rect(fx - 1.5, fy - 13.8 * u, 4 * u, Math.max(1, u * 0.8), pal.fig);
      P.rect(fx - 1, fy - 2 * u, 1, 2 * u, pal.fig); P.rect(fx + 1.4 * u, fy - 2 * u, 1, 2 * u, pal.fig);
    }
    P.rect(X(101), Y(46), Math.max(1, u), dk(X(101)) - Y(46), pal.wood);
    P.rect(X(100), Y(46), 4 * u, 1, pal.woodLit);

    return {
      cv: P.canvas(), u, W, H, cx, wy, lamps, door, drum, sTop, sBot,
      sx0: Math.round(X(-66)), sx1: Math.round(X(78)),
      oars: [-52, -28, 26, 50].map((a) => ({ x: Math.round(X(a)), y: Math.round(dk(X(a)) + 6 * u) })),
      flag: { x: mx, y: Math.round(Y(108)) },
      drummer: { x: Math.round(X(83)), y: Math.round(dk(X(83)) - 9 * u) },
    };
  }

  /** a darkened, flipped copy of the boat for its reflection */
  function reflection(b, rows, tint, a) {
    const r = PX.canvas(b.W, rows);
    for (let d = 0; d < rows; d++) r.ctx.drawImage(b.cv, 0, b.wy - 1 - d, b.W, 1, 0, d, b.W, 1);
    r.ctx.globalCompositeOperation = 'source-atop';
    r.ctx.fillStyle = PX.rgb(tint, a);
    r.ctx.fillRect(0, 0, b.W, rows);
    return r;
  }

  // arrow trail colours, one per depth and step back along the trail (built once, not per pixel)
  const TRAIL = [0.45, 0.75, 1].map((dim) => Array.from({ length: 23 }, (_, k) => `rgba(${C.flyTrail.join(',')},${(0.5 * (1 - k / 23) * dim).toFixed(2)})`));

  /* ---------- arrows ---------- */
  function drawFlyArrow(ctx, x, y, dx, dy, len, col) {
    // (x, y) = tip; (dx, dy) unit vector toward the tail
    for (let i = 0; i <= len; i++) {
      const ax = Math.round(x + dx * i), ay = Math.round(y + dy * i);
      ctx.fillStyle = i === 0 ? col.tip : i >= len - 2 ? (i === len ? col.fletchD : col.fletch) : col.shaft;
      ctx.fillRect(ax, ay, 1, 1);
      if (i >= len - 2) { ctx.fillStyle = col.fletch; ctx.fillRect(ax + (Math.abs(dy) > 0.7 ? 1 : 0), ay - (Math.abs(dy) > 0.7 ? 0 : 1), 1, 1); }
    }
  }
  function drawArrow(ctx, x, y, dx, dy, len, col) {
    // (x, y) = tip; (dx, dy) unit vector pointing back toward the tail
    ctx.fillStyle = col.shaft;
    let px = -99, py = -99;
    for (let i = 0; i <= len; i++) {
      const ax = Math.round(x + dx * i), ay = Math.round(y + dy * i);
      if (ax === px && ay === py) continue;
      px = ax; py = ay;
      if (i >= len - 1) {
        ctx.fillStyle = col.fletch;
        ctx.fillRect(ax, ay, 1, 1);
        ctx.fillStyle = col.fletchD;
        ctx.fillRect(ax + (Math.abs(dy) > 0.7 ? 1 : 0), ay + (Math.abs(dy) > 0.7 ? 0 : 1), 1, 1);
        ctx.fillStyle = col.shaft;
      } else ctx.fillRect(ax, ay, 1, 1);
    }
  }

  PX.define('fog', {
    prewarm: 2.3,
    pixelH: 200,
    minW: 180,
    seed: 208,
    build(s) {
      const { w, h, st } = s;
      const tall = h > w * 0.9;
      const pad = 16;
      const W = w + pad * 2;
      st.pad = pad;
      const yF = tall ? Math.round(h * 0.45) : Math.round(h * 0.5);
      st.yF = yF;
      const A = (f) => Math.round(pad + w * f);

      /* ---------- sky with the veiled moon ---------- */
      const sky = new K.Painter(W, yF + 1);
      K.skyBands(sky, 0, yF + 1, C.sky, { curve: 0.9 });
      const mX = tall ? A(0.62) : A(0.7), mY = tall ? yF - 56 : Math.round(yF * 0.33);
      st.moon = { x: mX - pad, y: mY };
      [[40, 0], [30, 1], [21, 2], [14, 3]].forEach(([r, i]) => sky.circle(mX, mY, r, C.halo[i]));
      sky.circle(mX, mY, 9, C.moon[0]);
      sky.circle(mX + 1, mY - 1, 8, C.moon[1]);
      sky.circle(mX + 2, mY - 2, 5, C.moon[2]);
      sky.px(mX - 3, mY + 2, C.moon[0]); sky.px(mX - 1, mY + 4, C.moon[0]); sky.px(mX + 2, mY + 1, C.moon[1]);
      st.sky = sky.canvas();

      /* ---------- the far bank: two rows of camp in fog ---------- */
      const lit1 = '#7c7a8c', lit2 = '#c89a5e';
      const farLay = {
        towers: [[A(0.08), 22], [A(0.31), 26], [A(0.6), 24], [A(0.95), 28]],
        ships: [[A(0.2), 38], [A(0.47), 44], [A(0.78), 40]],
        poles: [A(0.04), A(0.36), A(0.55), A(0.7), A(0.88)],
        gates: [A(0.4)],
      };
      const campFar = camp(W, yF - 8, C.campFar, farLay, { lit: lit1 });
      st.campFar = campFar.cv;
      const nearLay = tall
        ? { towers: [[A(0.1), 30], [A(0.92), 34]], ships: [[A(0.3), 54], [A(0.84), 60]], poles: [A(0.02), A(0.5)], gates: [A(0.57)] }
        : { towers: [[A(0.04), 30], [A(0.3), 34], [A(0.56), 28], [A(0.73), 32]], ships: [[A(0.15), 56], [A(0.62), 58], [A(0.86), 82]], poles: [A(0.24), A(0.41), A(0.52), A(0.74)], gates: [A(0.35), A(0.97)] };
      const campNear = camp(W, yF, C.campNear, nearLay, { lit: lit2 });
      st.campNear = campNear.cv;
      st.campLamps = campNear.lamps;
      st.campFlags = campNear.flags;

      /* ---------- fog layers (tileable strips) ---------- */
      const TW = 400;
      st.fog = {
        high: { cv: fogTile(TW, 64, [[40, 26, 150, 5.5], [230, 40, 120, 4.6], [330, 16, 80, 3.4], [140, 54, 80, 3.4]], C.fogHigh, 3), y: mY - 32, v: 2.2, q: 0.1 },
        bank: { cv: bankTile(TW, 44, 14, C.fogBank, 4, { rows: 2, gap: 9, rx: 18, ry: 7, step: 30, jit: 4, fade: 8 }), y: yF - 44, v: 1.4, q: 0.2, a: 0.92 },
        feet: { cv: bankTile(TW, 38, 12, C.fogFeet, 5, { rows: 2, gap: 8, rx: 15, ry: 6, step: 26, jit: 3, fade: 16 }), y: yF - 18, v: 3, q: 0.3, a: 0.88 },
        low: { cv: bankTile(TW, 48, 12, C.fogLow, 6, { rows: 2, gap: 10, rx: 16, ry: 6, step: 28, jit: 4, fade: 24 }), y: yF + (tall ? 6 : 2), v: 5, q: 0.45, a: 0.85 },
        mid: { cv: fogTile(TW, 24, [[150, 12, 120, 3.2], [350, 13, 60, 2.4]], C.fogMid, 7), y: 0, v: 8, q: 0.6 },
        near: { cv: fogTile(TW, 30, [[110, 16, 150, 4], [330, 17, 70, 3]], C.fogNear, 8), y: h - (tall ? 26 : 20), v: 12, q: 0.9 },
      };

      /* ---------- water ---------- */
      const wp = new K.Painter(w, h - yF);
      K.skyBands(wp, 0, h - yF, C.water, { curve: 0.8 });
      st.water = wp.canvas();

      /* ---------- the straw boats at three depths ---------- */
      const near = C.boat;
      const midPal = haze(near, '#3a4768', 0.34);
      const farPal = haze(near, '#55658a', 0.62);
      const mk = (L, pal, x, wl, q, ph, depth, n0) => {
        const b = strawBoat(L, pal);
        b.x = Math.round(x); b.wl = Math.round(wl); b.q = q; b.ph = ph; b.depth = depth; b.stuck = [];
        b.refl = reflection(b, Math.min(b.wy, Math.round(b.H * 0.7)), '#0c1224', depth === 2 ? 0.55 : 0.4);
        b.cap = depth === 2 ? 150 : depth === 1 ? 70 : 26;
        b.acol = depth === 2 ? { shaft: near.arrow, fletch: near.fletch, fletchD: near.fletchD } : { shaft: pal.arrow, fletch: pal.fletch, fletchD: pal.fletchD };
        b.alen = Math.max(2, Math.round(8 * b.u + 1));
        const R = PX.rng(100 + depth * 7 + Math.round(x));
        // volleys land in clumps: a few impact zones along the straw
        b.clusters = [0.12, 0.38, 0.62, 0.86].map((f) => Math.round(b.sx0 + (f + (R() - 0.5) * 0.1) * (b.sx1 - b.sx0)));
        for (let i = 0; i < n0; i++) stick(b, R, { x: pickX(b, R, i % 4) });
        b.stuck0 = b.stuck.slice(); // how the boat looks before the volleys start
        b.fly = depth === 2 ? C.fly : haze(C.fly, depth === 1 ? '#3a4768' : '#55658a', depth === 1 ? 0.25 : 0.55);
        b.hit = -9;
        return b;
      };
      const pickX = (b, R, c) => Math.round(b.clusters[c] + (R() + R() + R() - 1.5) * 14 * b.u);
      st.pickX = pickX;
      const stick = (b, R, at) => {
        let x = at ? at.x : Math.round(b.sx0 + R() * (b.sx1 - b.sx0));
        x = Math.max(b.sx0, Math.min(b.sx1, x));
        const y0 = b.sTop[x] - 1, y1 = b.sBot[x] - 3 * b.u;
        const y = at && at.y != null ? Math.max(y0, Math.min(y1, at.y)) : y0 + Math.pow(R(), 1.4) * Math.max(1, y1 - y0);
        const a = at && at.a != null ? Math.max(0.3, Math.min(0.85, at.a)) : 0.42 + R() * 0.2;
        const arr = { x, y: Math.round(y), dx: Math.cos(a), dy: -Math.sin(a), len: b.alen - (R() < 0.4 ? 1 : 0) - (R() < 0.2 ? 1 : 0) };
        if (b.stuck.length >= b.cap) b.stuck[Math.floor(R() * b.stuck.length)] = arr;
        else b.stuck.push(arr);
      };
      st.stick = stick;
      if (tall) {
        st.boats = [
          mk(40, farPal, w * 0.12, yF + 16, 0.5, 1, 0, 6),
          mk(44, farPal, w * 0.86, yF + 20, 0.5, 2, 0, 6),
          mk(100, midPal, w * 0.33, yF + 58, 0.7, 3, 1, 22),
          mk(176, near, w * 0.47, h - 38, 1, 0, 2, 38),
        ];
      } else {
        const L = Math.min(250, Math.round(w * 0.48));
        st.boats = [
          mk(46, farPal, w * 0.13, yF + 17, 0.5, 1, 0, 6),
          mk(52, farPal, w * 0.57, yF + 15, 0.5, 2, 0, 7),
          mk(60, farPal, w * 0.92, yF + 20, 0.5, 4, 0, 8),
          mk(Math.round(L * 0.54), midPal, w * 0.74, yF + 40, 0.7, 3, 1, 26),
          mk(L, near, w * 0.38, h - 33, 1, 0, 2, 45),
        ];
      }
      st.fog.mid.y = (tall ? yF + 50 : yF + 33);
      st.focusX = Math.round(w * 0.4); // phones: keep the near straw boat in the middle

      /* ---------- foreground reeds and the bottom edge ---------- */
      const RH = tall ? 80 : 100;
      const rp = new K.Painter(w, RH);
      const RR = PX.rng(44);
      const ground = s.ground;
      const gHex = toHex(ground);
      const reedRim = mixH(gHex, '#6a7aa0', 0.35), reedMid = mixH(gHex, '#3a4868', 0.45), plume = '#9aa6c0', plumeD = '#5a6684';
      // low mud banks in the corners, rim-lit by the moon
      const bank = (pts, side) => {
        const sp = K.spline(pts.map(([x, y]) => [x, RH - y]), 6);
        sp.push(side < 0 ? [-2, RH + 2] : [w + 2, RH + 2]);
        if (side < 0) sp.unshift([-2, RH + 2]); else sp.unshift([w + 2, RH + 2]);
        const m = new Uint8Array(w * RH);
        rp.poly(sp, gHex, { rec: m });
        for (const [x, y] of sp) if (y < RH - 1) { rp.px(Math.round(x), Math.round(y), reedRim, { clip: m }); }
      };
      const reed = (bx, hh, ln, i) => {
        const pts = [];
        for (let k = 0; k <= hh; k++) pts.push([bx + ln * Math.pow(k / hh, 2) * hh * 0.3, RH - 1 - k]);
        for (const [x, y] of pts) rp.px(Math.round(x), Math.round(y), gHex);
        for (const [x, y] of pts.slice(Math.round(hh * 0.35))) if ((Math.round(y) + i) % 4 !== 0) rp.px(Math.round(x) + (ln < 0 ? -1 : 1), Math.round(y), reedMid);
        // long arching leaf blades
        for (let k = 0; k < 3; k++) {
          const [lx, ly] = pts[Math.round(hh * (0.15 + k * 0.2))];
          const d = (i + k) % 2 ? 1 : -1, L = 6 + RR() * 8;
          const bl = K.spline([[lx, ly], [lx + d * L * 0.5, ly - L * 0.6], [lx + d * L, ly - L * 0.45]], 6);
          for (const [x, y] of bl) rp.px(Math.round(x), Math.round(y), gHex);
          const [ex, ey] = bl[bl.length - 2];
          rp.px(Math.round(ex), Math.round(ey) - 1, reedMid);
        }
        // feathery plume, drooping with the wind
        if (RR() < 0.75) {
          const [tx, ty] = pts[pts.length - 1];
          const dr = ln < 0 ? -1 : 1;
          for (let k = 0; k < 7; k++) {
            const px = Math.round(tx + dr * (k * 0.6)), py = Math.round(ty - 1 + k * 0.9);
            rp.px(px, py, plumeD); rp.px(px + dr, py, k < 4 ? plume : plumeD);
            if (k % 2) rp.px(px - dr, py + 1, plumeD);
          }
        }
      };
      const clump = (x0, n, hmax, lean, spread) => {
        for (let i = 0; i < n; i++) reed(x0 + (i / n) * spread + RR() * 2, hmax * (0.4 + RR() * 0.6), lean * (0.4 + RR()), i);
      };
      if (tall) {
        bank([[-2, 12], [10, 11], [22, 7], [34, 3], [44, 0]], -1);
        clump(0, 6, 46, 1, 22);
        bank([[w + 2, 9], [w - 12, 7], [w - 24, 2], [w - 32, 0]], 1);
        clump(w - 18, 5, 36, -1, 16);
      } else {
        bank([[-2, 22], [14, 21], [30, 17], [46, 11], [62, 5], [80, 1], [96, 0]], -1);
        clump(-2, 13, 86, 1, 48);
        clump(40, 4, 34, 1, 16);
        bank([[w + 2, 14], [w - 16, 12], [w - 34, 7], [w - 52, 2], [w - 64, 0]], 1);
        clump(w - 30, 8, 52, -1, 28);
      }
      st.reeds = rp.canvas();
      st.edge = PX.silhouette(w, { color: ground, base: 3, amp: 2, freq: 0.05, seed: 31, tufts: 0.35, tuftH: 7 });

      /* ---------- live state ---------- */
      st.arrows = [];
      st.bits = new PX.Particles(260);
      st.rings = [];
      st.flashes = [];
      st.nextVolley = null; // in arrival time (s.lt)
      st.vn = 0;
      st.launch = -9;
      st.queue = [];
      st.R = PX.rng(77);
      st.trickle = 0.4;
    },

    frame(s, t, dt) {
      const { ctx, w, h, st } = s;
      const pad = st.pad, yF = st.yF;
      const par = (q) => Math.round(-pad - s.mx * pad * q);
      const sc = s.scroll || 0;
      const R = st.R;

      /* sky, moon, high fog */
      ctx.drawImage(st.sky, par(0.05), 0);
      const fogLayer = (f, y) => {
        const tw = f.cv.width;
        let x = -(((t * f.v) % tw) + tw) % tw + par(f.q) + pad;
        x -= tw;
        if (f.a) ctx.globalAlpha = f.a;
        for (; x < w; x += tw) ctx.drawImage(f.cv, Math.round(x), Math.round(y));
        ctx.globalAlpha = 1;
      };
      fogLayer(st.fog.high, st.fog.high.y);
      ctx.drawImage(st.campFar, par(0.18), 0);
      fogLayer(st.fog.bank, st.fog.bank.y);
      const cx = par(0.28);
      ctx.drawImage(st.campNear, cx, Math.round(sc * 2));
      // camp lanterns and pennants, dim through the fog; they flare in alarm when the drums start
      const lt = s.lt;
      const alarm = lt >= 0 ? PX.clamp(lt / 0.4, 0, 1) : 0;
      for (const L of st.campLamps) {
        const on = Math.sin(t * 1.3 + L.p) + Math.sin(t * (4.7 + alarm * 6) + L.p * 2) > -1.4 + alarm * 0.6;
        if (!on) continue;
        if (alarm > 0) {
          ctx.fillStyle = `rgba(255,150,70,${(0.12 * alarm).toFixed(3)})`;
          PX.disc(ctx, L.x + cx, L.y, 6);
          ctx.fillStyle = '#ffd890';
          ctx.fillRect(L.x + cx, L.y - 1, 1, 1);
        }
        ctx.fillStyle = 'rgba(255,180,100,0.1)';
        PX.disc(ctx, L.x + cx, L.y, 3);
        ctx.fillStyle = 'rgba(255,190,110,0.2)';
        ctx.fillRect(L.x + cx - 1, L.y - 1, 3, 3);
        ctx.fillStyle = '#e8a860';
        ctx.fillRect(L.x + cx, L.y, 1, 1);
      }
      for (let i = 0; i < st.campFlags.length; i++) {
        const f = st.campFlags[i];
        PX.flag(ctx, f.x + cx, f.y + 1, 5, 2, t + i, '#4a3a58', { dir: -1, speed: 3, phase: i });
      }

      /* water, with a faint reflection of the bank */
      ctx.drawImage(st.water, 0, yF);
      ctx.globalAlpha = 0.28;
      PX.reflect(ctx, s.cv, yF, Math.min(h, yF + 30), w, t, { amp: 1, freq: 0.7, speed: 1.2 });
      ctx.globalAlpha = 1;
      // moon glitter
      const mx = st.moon.x + par(0.05) + pad;
      for (let i = 0; i < 26; i++) {
        const yy = yF + 3 + Math.floor(Math.pow(i / 26, 1.25) * (h - yF - 6));
        const ph = Math.sin(t * 1.6 + i * 2.3) * 0.5 + 0.5;
        const len = Math.max(1, Math.round((ph * 0.8 + 0.2) * (3 + i * 0.5)));
        ctx.fillStyle = ph > 0.65 ? 'rgba(220,230,250,0.55)' : 'rgba(150,168,210,0.35)';
        ctx.fillRect(Math.round(mx + Math.sin(t * 0.9 + i * 1.7) * (2 + i * 0.3) - len / 2), yy, len, 1);
      }
      // drifting ripple lines
      for (let i = 0; i < 14; i++) {
        const yy = yF + 6 + i * Math.round((h - yF) / 14);
        const xx = Math.round(((i * 131 + t * (2 + (i % 3))) % (w + 60)) - 30);
        ctx.fillStyle = 'rgba(90,110,150,0.35)';
        ctx.fillRect(xx, yy, 6 + (i % 4) * 5, 1);
      }

      fogLayer(st.fog.feet, st.fog.feet.y);

      /* volleys: the drums start the moment the painting comes into view, and Cao Cao's archers answer */
      if (s.arrived) {
        s.arrived = false;
        st.arrows.length = 0; st.queue.length = 0; st.rings.length = 0; st.flashes.length = 0;
        for (const b of st.boats) b.stuck = b.stuck0.slice();
        st.vn = 0; st.nextVolley = null;
      }
      if (lt >= 0) {
        if (st.nextVolley == null) st.nextVolley = lt < 0.3 ? 0.3 : lt + 0.2;
        if (lt >= st.nextVolley) {
          // the first three volleys come thick and fast, then a big one every few
          const big = st.vn < 3 || st.vn % 3 === 0;
          const n = big ? 44 + Math.floor(R() * 18) : 18 + Math.floor(R() * 10);
          const spread = big ? 0.45 : 0.9;
          for (let i = 0; i < n; i++) st.queue.push(lt + R() * spread);
          st.launch = lt;
          st.vn++;
          st.nextVolley = lt + (st.vn < 3 ? 1.5 : 3 + R() * 1.6);
          st.vc = Math.floor(R() * 4);
        }
        st.trickle -= dt;
        if (st.trickle < 0) { st.queue.push(lt); st.trickle = 0.4 + R() * 0.7; }
      }
      for (let i = st.queue.length - 1; i >= 0; i--) {
        if (st.queue[i] > lt) continue;
        st.queue.splice(i, 1);
        const r = R();
        const bs = st.boats;
        const nearB = bs[bs.length - 1], midB = bs[bs.length - 2];
        const b = r < 0.55 ? nearB : r < 0.8 ? midB : r < 0.93 ? bs[Math.floor(R() * (bs.length - 2))] : null;
        let tx, ty, depth, k;
        if (b) {
          const lx = Math.max(b.sx0, Math.min(b.sx1, st.pickX(b, R, R() < 0.75 ? st.vc || 0 : Math.floor(R() * 4))));
          const ly = Math.round(b.sTop[lx] - 1 + Math.pow(R(), 1.4) * Math.max(1, b.sBot[lx] - b.sTop[lx] - 3 * b.u));
          tx = b.x - b.cx + lx; ty = b.wl - b.wy + ly; depth = b.depth; k = b.u;
          st.arrows.push({ b, lx, ly });
        } else {
          tx = w * (0.1 + R() * 0.7); ty = yF + 20 + R() * (h - yF - 30); depth = 2; k = 0.9;
          st.arrows.push({ b: null });
        }
        const a = st.arrows[st.arrows.length - 1];
        // loosed from the fog bank on the right, high enough that the arc shows
        const x0 = w - 16 + R() * 46, y0 = yF - 24 - R() * 20;
        const sp = 135 + 75 * Math.min(1, k);
        const T = Math.max(0.7, (x0 - tx) / sp);
        const g = 150 * Math.max(0.5, Math.min(1.1, k));
        Object.assign(a, { x0, y0, tx, ty, T, g, vx: (tx - x0) / T, vy0: (ty - y0 - 0.5 * g * T * T) / T, age: 0, depth, len: Math.max(3, Math.round(9 * Math.min(1.1, k) + 2)) });
        if (x0 < w) st.flashes.push({ x: x0, y: y0, age: 0, c: '#ffd890' });
      }

      // a hit jolts the boat down a pixel
      const bob = (b) => Math.round(Math.sin(t * 1.1 + b.ph) * (b.depth === 2 ? 1 : 0.6)) + (lt - b.hit >= 0 && lt - b.hit < 0.09 && b.depth > 0 ? 1 : 0);
      const sway = (b) => Math.round(Math.sin(t * 0.23 + b.ph) * 2 * b.q - s.mx * 4 * b.q);

      const drawFlying = (depth) => {
        for (const a of st.arrows) {
          if (a.depth !== depth || a.age >= a.T) continue;
          const pos = (ag) => [a.x0 + a.vx * ag, a.y0 + a.vy0 * ag + 0.5 * a.g * ag * ag];
          const [x, y] = pos(a.age);
          const vy = a.vy0 + a.g * a.age, vl = Math.hypot(a.vx, vy);
          const col = a.b ? a.b.fly : C.fly;
          // a long silver streak along the path behind the arrow
          const ts = TRAIL[depth];
          for (let k = 1; k <= 22; k++) {
            const ag = a.age - k * 0.0065;
            if (ag < 0) break;
            const [qx, qy] = pos(ag);
            ctx.fillStyle = ts[k];
            ctx.fillRect(Math.round(qx - (a.vx / vl) * a.len), Math.round(qy - (vy / vl) * a.len), 1, 1);
          }
          drawFlyArrow(ctx, x, y, -a.vx / vl, -vy / vl, a.len, col);
        }
      };

      const drawBoat = (b) => {
        const ox = b.x - b.cx + sway(b), oy = b.wl - b.wy + bob(b);
        // reflection: rippled rows
        const rh = b.refl.height;
        for (let d = 0; d < rh; d++) {
          if (d % 4 === 3) continue;
          const off = Math.round(Math.sin(d * 0.8 + t * 2) * (0.5 + d * 0.06));
          ctx.globalAlpha = d < rh * 0.4 ? 0.55 : 0.32;
          ctx.drawImage(b.refl, 0, d, b.W, 1, ox + off, b.wl + 1 + d, b.W, 1);
        }
        ctx.globalAlpha = 1;
        // lantern columns on the water
        for (const L of b.lamps) {
          const span = Math.min(h - b.wl - 1, Math.round((b.wy - L.y) * 0.95));
          for (let r = 0; r < span; r++) {
            if (((r + Math.floor(t * 5 + L.p)) % 5) > 2) continue;
            const f = 1 - r / span;
            const wv = Math.round(Math.sin(r * 0.5 + t * 2.4 + L.p) * (0.5 + r * 0.08));
            const len = Math.max(1, Math.round((L.big ? 3 : 2) * b.u * (0.6 + f * 0.7) + (r % 3 === 0 ? 1 : 0)));
            ctx.fillStyle = r % 2 ? `rgba(255,200,110,${(0.5 * f + 0.1).toFixed(2)})` : `rgba(240,140,60,${(0.45 * f + 0.1).toFixed(2)})`;
            ctx.fillRect(ox + L.x + wv - Math.floor(len / 2), b.wl + 2 + r, len, 1);
          }
        }
        // oars
        if (b.depth > 0) for (let i = 0; i < b.oars.length; i++) {
          const o = b.oars[i];
          const sw = Math.sin(t * 1.4 + i * 0.6);
          const ex = o.x - 12 * b.u + sw * 4 * b.u, ey = b.wy + 1;
          const n = Math.max(Math.abs(ex - o.x), Math.abs(ey - o.y));
          ctx.fillStyle = '#2e2428';
          for (let k = 0; k <= n; k++) ctx.fillRect(Math.round(ox + o.x + ((ex - o.x) * k) / n), Math.round(oy + o.y + ((ey - o.y) * k) / n), 1, 1);
          if (sw < -0.6) { ctx.fillStyle = 'rgba(170,190,225,0.6)'; ctx.fillRect(Math.round(ox + ex - 2), b.wl + 1, 4, 1); }
        }
        ctx.drawImage(b.cv, ox, oy);
        // moonlit wavelets lapping along the waterline
        if (b.depth > 0) {
          const x0 = ox + b.cx - Math.round(90 * b.u), x1 = ox + b.cx + Math.round(88 * b.u);
          for (let x = x0; x < x1; x += 3) {
            const v = Math.sin(x * 0.7 + t * 3) + Math.sin(x * 0.23 - t * 1.7);
            if (v > 0.6) { ctx.fillStyle = v > 1.2 ? 'rgba(170,186,220,0.7)' : 'rgba(120,136,180,0.55)'; ctx.fillRect(x, b.wl, v > 1.2 ? 3 : 2, 1); }
          }
        }
        // door glow
        const fl = 0.75 + 0.25 * Math.sin(t * 9 + b.ph) * Math.sin(t * 5.3);
        ctx.fillStyle = `rgba(255,192,104,${(0.55 * fl).toFixed(2)})`;
        ctx.fillRect(ox + b.door.x + Math.floor(b.door.w / 2), oy + b.door.y + 2, Math.max(1, Math.ceil(b.door.w / 2)), b.door.h - 3);
        // pennant at the masthead (wind from the right)
        if (b.depth > 0) PX.flag(ctx, ox + b.flag.x, oy + b.flag.y - 1, Math.round(9 * b.u) + 2, Math.max(2, Math.round(3 * b.u)), t + b.ph, b.depth === 2 ? '#a8322a' : '#6a4a5a', { pole: '#241b1f', poleH: 2, dir: -1, speed: 4, tail: true, edge: b.depth === 2 ? '#e0a040' : null });
        // the drummer's arm
        if (b.depth === 2) {
          const drumming = lt >= 0;
          const up = Math.floor(t * (drumming ? 9 : 4)) % 2 === 0;
          // the boom of the war drum, rolling out over the water
          if (drumming) {
            const bx = ox + b.drum.x, by = oy + b.drum.y;
            for (let k = 0; k < 3; k++) {
              const ph = ((lt * 2.4 + k / 3) % 1);
              const rr = 3 + ph * 30 * b.u;
              const al = (1 - ph) * 0.55 * (lt < 6 ? 1 : 0.5);
              ctx.fillStyle = `rgba(255,214,150,${al.toFixed(3)})`;
              for (let an = 0; an < 28; an++) {
                const A = (an / 28) * Math.PI * 2;
                if (an % 2 && ph > 0.5) continue;
                ctx.fillRect(Math.round(bx + Math.cos(A) * rr), Math.round(by + Math.sin(A) * rr * 0.55), 1, 1);
              }
            }
          }
          ctx.fillStyle = C.boat.fig;
          const dx = ox + b.drummer.x + 2, dy = oy + b.drummer.y;
          if (up) { ctx.fillRect(dx, dy - 3, 1, 3); ctx.fillRect(dx + 1, dy - 4, 1, 1); ctx.fillStyle = '#6a4e3e'; ctx.fillRect(dx + 2, dy - 5, 1, 1); }
          else { ctx.fillRect(dx, dy, 3, 1); ctx.fillStyle = '#6a4e3e'; ctx.fillRect(dx + 3, dy, 2, 1); }
        }
        // arrows stuck in the straw
        for (const a of b.stuck) drawArrow(ctx, ox + a.x, oy + a.y, a.dx, a.dy, a.len, b.acol);
        // lanterns
        for (const L of b.lamps) {
          const f = 0.8 + 0.2 * Math.sin(t * 11 + L.p) * Math.sin(t * 6.3 + L.p * 1.7);
          const lx = ox + L.x, ly = oy + L.y;
          const big = b.u > 0.7 ? (L.big ? 2 : 1) : 0;
          if (L.big) PX.glow(ctx, lx, ly + 1, 30 * b.u + 4, C.glow, 0.22 * f);
          PX.glow(ctx, lx, ly + 1, (L.big ? 13 : 9) * b.u + 2, C.glow, 0.45 * f * (b.depth === 0 ? 0.6 : 1));
          const lp = C.lamp;
          if (big === 2) {
            ctx.fillStyle = lp[0]; ctx.fillRect(lx - 1, ly - 3, 3, 1); ctx.fillRect(lx - 1, ly + 4, 3, 1);
            ctx.fillStyle = lp[1]; ctx.fillRect(lx - 2, ly - 2, 5, 6);
            ctx.fillStyle = lp[2]; ctx.fillRect(lx - 1, ly - 2, 3, 6);
            ctx.fillStyle = f > 0.85 ? lp[4] : lp[3]; ctx.fillRect(lx, ly - 1, 1, 4); ctx.fillStyle = lp[3]; ctx.fillRect(lx + 1, ly, 1, 2);
            ctx.fillStyle = lp[2]; ctx.fillRect(lx, ly + 5, 1, 2);
          } else if (big === 1) {
            ctx.fillStyle = lp[1]; ctx.fillRect(lx - 1, ly - 1, 3, 4);
            ctx.fillStyle = f > 0.85 ? lp[4] : lp[3]; ctx.fillRect(lx, ly, 1, 2);
            ctx.fillStyle = lp[0]; ctx.fillRect(lx - 1, ly - 2, 3, 1);
          } else {
            ctx.fillStyle = lp[2]; ctx.fillRect(lx, ly, 1, 2);
            ctx.fillStyle = lp[4]; ctx.fillRect(lx, ly, 1, 1);
          }
        }
      };

      // advance flying arrows; on landing they stick (or splash)
      for (let i = st.arrows.length - 1; i >= 0; i--) {
        const a = st.arrows[i];
        a.age += dt;
        if (a.age < a.T) continue;
        st.arrows.splice(i, 1);
        if (a.b) {
          const vy = a.vy0 + a.g * a.T, vl = Math.hypot(a.vx, vy);
          st.stick(a.b, R, { x: a.lx, y: a.ly, a: Math.atan2(vy, -a.vx) });
          const b = a.b;
          if (b.depth > 0) {
            const hx = b.x - b.cx + a.lx + Math.round(Math.sin(t * 0.23 + b.ph) * 2 * b.q - s.mx * 4 * b.q), hy = b.wl - b.wy + a.ly;
            for (let k = 0; k < (b.depth === 2 ? 6 : 3); k++) st.bits.add({ x: hx, y: hy, vx: -8 - R() * 30, vy: -16 - R() * 22, life: 0.45 + R() * 0.3, b: b.depth, c: R() < 0.5 ? '#ffe292' : '#b08840' });
            st.flashes.push({ x: hx, y: hy, age: 0, c: '#fff4d0' });
            b.hit = lt;
          }
        } else st.rings.push({ x: a.tx, y: a.ty, age: 0 });
      }

      const boats = st.boats;
      const nFar = boats.length - 2;
      for (let i = 0; i < nFar; i++) drawBoat(boats[i]);
      drawFlying(0);
      fogLayer(st.fog.low, st.fog.low.y);
      drawBoat(boats[nFar]);
      drawFlying(1);
      fogLayer(st.fog.mid, st.fog.mid.y);
      // splashes
      for (let i = st.rings.length - 1; i >= 0; i--) {
        const r = st.rings[i];
        r.age += dt;
        if (r.age > 0.7) { st.rings.splice(i, 1); continue; }
        const rr = 1 + r.age * 9;
        ctx.fillStyle = `rgba(170,190,225,${(0.7 - r.age).toFixed(2)})`;
        ctx.fillRect(Math.round(r.x - rr), Math.round(r.y), Math.round(rr * 2), 1);
        if (r.age < 0.25) ctx.fillRect(Math.round(r.x), Math.round(r.y - 2 - r.age * 8), 1, 2);
      }
      drawBoat(boats[nFar + 1]);
      drawFlying(2);
      st.bits.step(dt, (q) => { q.vy += 80 * dt; });
      for (const q of st.bits.p) { ctx.fillStyle = q.c; ctx.fillRect(Math.round(q.x), Math.round(q.y), 1, 1); }
      // thwack: a small star where each arrow bites into the straw (and a glint where it's loosed)
      for (let i = st.flashes.length - 1; i >= 0; i--) {
        const f = st.flashes[i];
        f.age += dt;
        if (f.age > 0.12) { st.flashes.splice(i, 1); continue; }
        const X = Math.round(f.x), Y = Math.round(f.y), big = f.age < 0.06;
        ctx.fillStyle = f.c;
        ctx.fillRect(X, Y, 1, 1);
        if (big) { ctx.fillRect(X - 1, Y, 3, 1); ctx.fillRect(X, Y - 1, 1, 3); }
        else { ctx.fillRect(X - 2, Y, 1, 1); ctx.fillRect(X + 2, Y, 1, 1); ctx.fillRect(X, Y - 2, 1, 1); ctx.fillRect(X, Y + 2, 1, 1); }
      }

      fogLayer(st.fog.near, st.fog.near.y);
      ctx.drawImage(st.reeds, Math.round(-s.mx * 5), h - st.reeds.height);
      ctx.drawImage(st.edge, 0, h - st.edge.height);
    },
  });
})();
