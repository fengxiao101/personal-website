/* =====================================================================
   PX — a tiny procedural pixel-art engine
   ---------------------------------------------------------------------
   Every image on this site is painted here, in code, at low resolution
   and scaled up by an integer factor so each "pixel" stays crisp.
   Nothing here is site-specific: scenes live in js/scenes/*.js and
   register themselves with PX.define(name, { build, frame, ... }).
   ===================================================================== */
(function () {
  'use strict';
  const PX = (window.PX = {});

  /* ---------- math ---------- */
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => t * t * (3 - 2 * t);
  PX.clamp = clamp;
  PX.lerp = lerp;
  PX.smooth = smooth;
  PX.TAU = Math.PI * 2;

  /** Deterministic RNG (mulberry32) so scenes repaint identically on resize. */
  PX.rng = function (seed) {
    let a = seed >>> 0;
    const r = function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    r.range = (a, b) => a + (b - a) * r();
    r.int = (a, b) => Math.floor(a + (b - a + 1) * r());
    r.pick = (arr) => arr[Math.floor(r() * arr.length)];
    return r;
  };

  /* ---------- noise ---------- */
  PX.noise1 = function (seed) {
    const r = PX.rng(seed);
    const v = new Float32Array(512);
    for (let i = 0; i < 512; i++) v[i] = r();
    return (x) => {
      const i = Math.floor(x);
      const f = x - i;
      return lerp(v[i & 511], v[(i + 1) & 511], smooth(f));
    };
  };
  PX.noise2 = function (seed) {
    const r = PX.rng(seed);
    const v = new Float32Array(256 * 256);
    for (let i = 0; i < v.length; i++) v[i] = r();
    return (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y);
      const fx = smooth(x - xi), fy = smooth(y - yi);
      const a = v[(yi & 255) * 256 + (xi & 255)];
      const b = v[(yi & 255) * 256 + ((xi + 1) & 255)];
      const c = v[((yi + 1) & 255) * 256 + (xi & 255)];
      const d = v[((yi + 1) & 255) * 256 + ((xi + 1) & 255)];
      return lerp(lerp(a, b, fx), lerp(c, d, fx), fy);
    };
  };
  PX.fbm = function (n, x, y, oct = 4) {
    let s = 0, a = 0.5, f = 1, norm = 0;
    for (let i = 0; i < oct; i++) {
      s += a * (y === undefined ? n(x * f) : n(x * f, y * f));
      norm += a;
      a *= 0.5;
      f *= 2;
    }
    return s / norm;
  };

  /* ---------- colour ---------- */
  PX.hex = function (h) {
    if (Array.isArray(h)) return h;
    h = h.replace('#', '');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  };
  PX.mix = (a, b, t) => {
    a = PX.hex(a); b = PX.hex(b);
    return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  };
  PX.rgb = (c, a) => {
    c = PX.hex(c);
    return a == null
      ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`
      : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  };
  PX.ramp = (list) => list.map(PX.hex);
  /** pack [r,g,b] into a little-endian ABGR uint32 for ImageData buffers */
  PX.pack = (c, a = 255) => {
    c = PX.hex(c);
    return ((a << 24) | ((c[2] & 255) << 16) | ((c[1] & 255) << 8) | (c[0] & 255)) >>> 0;
  };

  /* ---------- ordered dithering ---------- */
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  PX.bayer = (x, y) => B4[((y & 3) << 2) | (x & 3)];
  /** Pick a colour from a ramp for value v (0..1) with a Bayer dither between steps. */
  PX.pick = (ramp, v, x, y) => {
    const f = clamp(v, 0, 0.99999) * (ramp.length - 1);
    const i = f | 0;
    return f - i > PX.bayer(x, y) ? ramp[i + 1] : ramp[i];
  };
  /** true with probability-ish a, but as an ordered stipple (for "alpha" in pixel art) */
  PX.stip = (a, x, y) => a > PX.bayer(x, y);

  /* ---------- canvases & buffers ---------- */
  PX.canvas = function (w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, w | 0);
    c.height = Math.max(1, h | 0);
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    c.ctx = ctx;
    return c;
  };

  /** Fast per-pixel buffer. Colours are packed uint32 (see PX.pack). */
  class Buf {
    constructor(w, h) {
      this.w = w | 0;
      this.h = h | 0;
      this.img = new ImageData(Math.max(1, this.w), Math.max(1, this.h));
      this.d = new Uint32Array(this.img.data.buffer);
    }
    set(x, y, c) {
      x |= 0; y |= 0;
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
      this.d[y * this.w + x] = c;
    }
    get(x, y) {
      x |= 0; y |= 0;
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0;
      return this.d[y * this.w + x];
    }
    rect(x, y, w, h, c) {
      for (let j = y | 0; j < (y + h) | 0; j++) for (let i = x | 0; i < (x + w) | 0; i++) this.set(i, j, c);
    }
    canvas() {
      const cv = PX.canvas(this.w, this.h);
      cv.ctx.putImageData(this.img, 0, 0);
      return cv;
    }
  }
  PX.Buf = Buf;

  /** quick sprite: rows of chars + map {char: hex}; '.' or ' ' are transparent */
  PX.sprite = function (rows, map) {
    const h = rows.length, w = Math.max(...rows.map((r) => r.length));
    const b = new Buf(w, h);
    const pm = {};
    for (const k in map) pm[k] = PX.pack(map[k]);
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (pm[ch] !== undefined) b.set(x, y, pm[ch]);
      }
    });
    return b.canvas();
  };

  /** recolour a sprite canvas to a flat colour (for silhouettes / reflections) */
  PX.tint = function (src, hex) {
    const c = PX.canvas(src.width, src.height);
    c.ctx.drawImage(src, 0, 0);
    c.ctx.globalCompositeOperation = 'source-in';
    c.ctx.fillStyle = PX.rgb(hex);
    c.ctx.fillRect(0, 0, c.width, c.height);
    return c;
  };

  /* =====================================================================
     Landscape generators
     ===================================================================== */

  /** Karst-style peak heights (rounded, steep-sided domes like Guilin / gorge peaks). */
  PX.karst = function (w, rng, o) {
    const hts = new Float32Array(w);
    const n = PX.noise1(Math.floor(rng() * 1e6));
    for (let x = 0; x < w; x++) hts[x] = (o.floor || 0) + PX.fbm(n, x * (o.floorFreq || 0.03)) * (o.floorAmp || 6);
    const count = o.count;
    for (let i = 0; i < count; i++) {
      const c = ((i + 0.15 + rng() * 0.7) / count) * w;
      const hw = lerp(o.minW, o.maxW, rng());
      const H = lerp(o.minH, o.maxH, rng());
      const p = (o.p || 2.2) + rng() * 1.4;
      const lean = (rng() - 0.5) * (o.lean || 0.4);
      for (let x = Math.floor(c - hw); x <= Math.ceil(c + hw); x++) {
        if (x < 0 || x >= w) continue;
        let u = (x - c) / hw;
        u = u < 0 ? u * (1 + lean) : u * (1 - lean);
        u = Math.abs(u);
        if (u >= 1) continue;
        const y = H * Math.pow(1 - Math.pow(u, p), 1 / p);
        if (y > hts[x]) hts[x] = y;
      }
    }
    return hts;
  };

  /** Rolling ridge heights from fbm noise. */
  PX.ridge = function (w, seed, o) {
    const n = PX.noise1(seed);
    const hts = new Float32Array(w);
    for (let x = 0; x < w; x++) hts[x] = (o.base || 0) + PX.fbm(n, x * o.freq + (o.off || 0), undefined, o.oct || 4) * o.amp;
    return hts;
  };

  /**
   * Paint a mountain layer into a canvas of size w x baseY.
   * c: {base, dark, light, rim, haze}  (hex)
   * o: {sun: -1|1 (light from left/right), hazeH, texture, seed, rimW}
   */
  PX.mountains = function (w, H, baseY, hts, c, o = {}) {
    const b = new Buf(w, H);
    const base = PX.pack(c.base), dark = PX.pack(c.dark || c.base), light = PX.pack(c.light || c.base);
    const rim = PX.pack(c.rim || c.light || c.base), haze = PX.pack(c.haze || c.base);
    const hazeH = o.hazeH || 12;
    const sun = o.sun || 1;
    const tex = PX.noise2(o.seed || 3);
    for (let x = 0; x < w; x++) {
      const top = Math.round(baseY - hts[x]);
      const dh = (hts[Math.min(w - 1, x + 1)] - hts[Math.max(0, x - 1)]) * -sun; // >0 => faces the light
      for (let y = Math.max(0, top); y < Math.min(H, baseY + (o.under || 0)); y++) {
        const d = y - top;
        let col = base;
        // facing light vs. shadow
        if (dh > 0.6) col = d < (o.rimW || 2) ? rim : PX.stip(0.55 - d * 0.04, x, y) ? light : base;
        else if (dh < -0.6) col = PX.stip(0.65, x, y) ? dark : base;
        else if (d === 0) col = PX.stip(0.5, x, y) ? light : base;
        // vertical striation texture of karst rock
        if (o.texture !== false && d > 2) {
          const tv = tex(x * 0.35, y * 0.06);
          if (tv > 0.68) col = dark;
          else if (tv < 0.18 && dh > -0.6) col = light;
        }
        // atmospheric haze toward the base (mist at the feet of mountains)
        const hz = (y - (baseY - hazeH)) / hazeH;
        if (hz > 0 && PX.stip(hz, x, y)) col = haze;
        b.d[y * w + x] = col;
      }
    }
    return b.canvas();
  };

  /** Dithered vertical sky with an optional radial glow. Returns canvas. */
  PX.sky = function (w, h, ramp, glow) {
    const b = new Buf(w, h);
    const packed = ramp.map((c) => PX.pack(c));
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let v = y / Math.max(1, h - 1);
        if (glow) {
          const dx = (x - glow.x) / glow.rx, dy = (y - glow.y) / glow.ry;
          v += glow.amt * Math.exp(-(dx * dx + dy * dy));
        }
        const f = clamp(v, 0, 0.99999) * (packed.length - 1);
        const i = f | 0;
        b.d[y * w + x] = f - i > PX.bayer(x, y) ? packed[i + 1] : packed[i];
      }
    }
    return b.canvas();
  };

  /** A soft pixel cloud: union of discs, lit from one side. c = [shadow, mid, light, highlight?] */
  PX.cloud = function (rng, w, h, c, o = {}) {
    const b = new Buf(w, h);
    const blobs = [];
    const n = o.blobs || Math.max(4, Math.round(w / 6));
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const r = h * (0.25 + 0.3 * Math.sin(t * Math.PI)) * (0.7 + rng() * 0.6);
      blobs.push({ x: t * w, y: h - r * (o.flat ? 0.6 : 0.9) - 1, r });
    }
    const pc = c.map((x) => PX.pack(x));
    const lx = o.lightX == null ? -0.5 : o.lightX, ly = o.lightY == null ? -0.8 : o.lightY;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let inside = false, best = 0;
        for (const bl of blobs) {
          const dx = x - bl.x, dy = y - bl.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < bl.r) {
            inside = true;
            const lit = (-(dx * lx + dy * ly) / bl.r + 1) * 0.5; // 0..1 toward light
            const edge = d / bl.r;
            const v = lit * 0.85 + edge * 0.15;
            if (v > best) best = v;
          }
        }
        if (!inside) continue;
        // flat bottom
        if (o.flat && y > h - 2) best *= 0.6;
        // clean bands (no dither inside small objects), with a thin dithered seam only
        const f = PX.clamp(best, 0, 0.9999) * pc.length;
        let i = f | 0;
        if (f - i > 0.82 && PX.bayer(x, y) > 0.5 && i < pc.length - 1) i++;
        b.d[y * w + x] = pc[i];
      }
    return b.canvas();
  };

  /** horizontal mist strip with stippled alpha, tileable horizontally */
  PX.mist = function (w, h, hex, seed, density = 0.5, o = {}) {
    const b = new Buf(w, h);
    const n = PX.noise2(seed);
    const p = PX.pack(hex);
    for (let y = 0; y < h; y++) {
      const vy = Math.sin((y / h) * Math.PI); // fade top & bottom
      for (let x = 0; x < w; x++) {
        // tileable: blend noise sampled at x and x-w
        const fx = x / w;
        const n1 = PX.fbm(n, x * (o.fx || 0.04), y * (o.fy || 0.18), 3);
        const n2 = PX.fbm(n, (x - w) * (o.fx || 0.04), y * (o.fy || 0.18), 3);
        const v = lerp(n1, n2, fx) * vy * density * 2 - (o.cut || 0.2);
        if (PX.stip(v, x, y)) b.d[y * w + x] = p;
      }
    }
    return b.canvas();
  };

  /** Soft mist: the same tileable noise, but as a few quantised alpha levels
   *  (banded, painterly) instead of a stipple. */
  PX.mistSoft = function (w, h, hex, seed, density = 0.5, o = {}) {
    const img = new ImageData(w, h);
    const d = img.data;
    const n = PX.noise2(seed);
    const c = PX.hex(hex);
    const levels = o.levels || 4;
    for (let y = 0; y < h; y++) {
      const vy = Math.sin((y / h) * Math.PI);
      for (let x = 0; x < w; x++) {
        const fx = x / w;
        const n1 = PX.fbm(n, x * (o.fx || 0.04), y * (o.fy || 0.18), 3);
        const n2 = PX.fbm(n, (x - w) * (o.fx || 0.04), y * (o.fy || 0.18), 3);
        let v = (lerp(n1, n2, fx) * vy * density * 2 - (o.cut || 0.2)) / (1 - (o.cut || 0.2));
        v = clamp(v, 0, 1);
        const q = Math.floor(v * levels) / levels; // banded
        const i = (y * w + x) * 4;
        d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = Math.round(q * (o.max || 0.85) * 255);
      }
    }
    const cv = PX.canvas(w, h);
    cv.ctx.putImageData(img, 0, 0);
    return cv;
  };

  /* =====================================================================
     Han-dynasty architecture kit
     Han roofs are straighter than later Ming/Qing roofs: hipped,
     with only a slight lift at the eaves, deep overhangs, visible
     bracket sets, and tall rammed-earth platforms.
     ===================================================================== */

  /** Hipped roof. (cx, y) = ridge centre top. */
  PX.roof = function (ctx, cx, y, halfW, rh, col, o = {}) {
    cx = Math.round(cx); y = Math.round(y);
    const ridgeHalf = Math.max(1, Math.round(halfW * (o.ridge || 0.55)));
    ctx.fillStyle = PX.rgb(col);
    for (let r = 0; r < rh; r++) {
      const t = rh <= 1 ? 1 : r / (rh - 1);
      const hw = Math.round(lerp(ridgeHalf, halfW, Math.pow(t, o.curve || 1)));
      ctx.fillRect(cx - hw, y + r, hw * 2 + 1, 1);
    }
    // ridge line + ridge-end ornaments (chiwen-like little horns)
    ctx.fillRect(cx - ridgeHalf - 1, y - 1, ridgeHalf * 2 + 3, 1);
    ctx.fillRect(cx - ridgeHalf - 1, y - 2, 1, 1);
    ctx.fillRect(cx + ridgeHalf + 1, y - 2, 1, 1);
    // slight lift at eave corners
    if (o.lift !== false) {
      ctx.fillRect(cx - halfW - 1, y + rh - 2, 1, 1);
      ctx.fillRect(cx + halfW + 1, y + rh - 2, 1, 1);
    }
    if (o.hi) {
      // lit edge along the eave & ridge
      ctx.fillStyle = PX.rgb(o.hi);
      ctx.fillRect(cx - ridgeHalf - 1, y - 1, ridgeHalf * 2 + 3, 1);
      if (o.hiSide === 1 || o.hiSide == null) ctx.fillRect(cx, y + rh - 1, halfW + 1, 1);
      if (o.hiSide === -1) ctx.fillRect(cx - halfW, y + rh - 1, halfW + 1, 1);
    }
    if (o.shadow) {
      ctx.fillStyle = PX.rgb(o.shadow);
      ctx.fillRect(cx - halfW + 1, y + rh, halfW * 2 - 1, 1);
    }
  };

  /**
   * A hall: body with pillars under a hipped roof. Returns {top, windows:[]}
   * (x, groundY) = centre bottom.
   */
  PX.hall = function (ctx, x, groundY, w, bodyH, c, o = {}) {
    x = Math.round(x); groundY = Math.round(groundY);
    const half = Math.floor(w / 2);
    const top = groundY - bodyH;
    const wins = [];
    ctx.fillStyle = PX.rgb(c.body);
    ctx.fillRect(x - half, top, half * 2 + 1, bodyH);
    // pillars
    if (c.pillar) {
      ctx.fillStyle = PX.rgb(c.pillar);
      const n = o.bays || Math.max(2, Math.round(w / 5));
      for (let i = 0; i <= n; i++) {
        const px = Math.round(x - half + (i * (half * 2)) / n);
        ctx.fillRect(px, top, 1, bodyH);
      }
    }
    // lit windows / doors between pillars
    if (c.win && bodyH >= 3) {
      const n = o.bays || Math.max(2, Math.round(w / 5));
      for (let i = 0; i < n; i++) {
        const cx0 = Math.round(x - half + ((i + 0.5) * (half * 2)) / n);
        if (o.winChance != null && (o.rng ? o.rng() : Math.random()) > o.winChance) continue;
        const wy = top + Math.max(1, Math.floor(bodyH / 3));
        wins.push({ x: cx0, y: wy, w: 1, h: Math.max(1, Math.min(2, bodyH - 2)) });
      }
    }
    // bracket band (dougong) as a dotted line under the eaves
    if (c.bracket) {
      ctx.fillStyle = PX.rgb(c.bracket);
      for (let i = x - half; i <= x + half; i += 2) ctx.fillRect(i, top, 1, 1);
    }
    const rh = o.roofH || Math.max(2, Math.round(w * 0.22));
    const over = o.overhang == null ? 2 : o.overhang;
    PX.roof(ctx, x, top - rh, half + over, rh, c.roof, { hi: c.roofHi, hiSide: o.hiSide, shadow: c.eaveShadow, ridge: o.ridge });
    return { top: top - rh - 2, windows: wins };
  };

  /** Multi-storey Han watchtower (望樓) — tiers with balconies and roofs. */
  PX.tower = function (ctx, x, groundY, w, tiers, c, o = {}) {
    let y = groundY;
    let ww = w;
    const wins = [];
    for (let i = 0; i < tiers; i++) {
      const bh = o.tierH || Math.max(3, Math.round(w * 0.45));
      const r = PX.hall(ctx, x, y, ww, bh, c, { roofH: Math.max(2, Math.round(ww * 0.25)), overhang: 2, hiSide: o.hiSide, bays: Math.max(1, Math.round(ww / 4)), rng: o.rng, winChance: o.winChance });
      wins.push(...r.windows);
      y = r.top + 1;
      ww = Math.max(3, Math.round(ww * (o.taper || 0.78)));
      if (ww % 2 === 0) ww++;
    }
    return { top: y, windows: wins };
  };

  /** Crenellated wall segment between x0..x1 whose top follows fn(x). */
  PX.wall = function (ctx, x0, x1, topFn, thick, c) {
    for (let x = Math.round(x0); x <= Math.round(x1); x++) {
      const t = Math.round(topFn(x));
      ctx.fillStyle = PX.rgb(c.wall);
      ctx.fillRect(x, t, 1, thick);
      if (x % 2 === 0) ctx.fillRect(x, t - 1, 1, 1);
      if (c.hi) {
        ctx.fillStyle = PX.rgb(c.hi);
        ctx.fillRect(x, x % 2 === 0 ? t - 1 : t, 1, 1);
      }
    }
  };

  /** Chinese pine with flat, layered canopy pads. */
  PX.pine = function (ctx, x, y, size, rng, c, o = {}) {
    // trunk: a wandering line upward
    const lean = o.lean == null ? (rng() - 0.5) * 1.2 : o.lean;
    let tx = x, ty = y;
    const pts = [];
    ctx.fillStyle = PX.rgb(c.trunk);
    for (let i = 0; i < size; i++) {
      tx += lean * 0.6 + Math.sin(i * 0.7 + rng() * 2) * 0.5;
      ty -= 1;
      ctx.fillRect(Math.round(tx), Math.round(ty), 1, 1);
      if (i > size * 0.3 && i % Math.max(2, Math.round(size / 5)) === 0) pts.push([tx, ty, i / size]);
    }
    pts.push([tx, ty, 1]);
    // pads
    for (const [px, py, t] of pts) {
      const pw = Math.round((1.2 - t * 0.6) * size * 0.45 * (0.7 + rng() * 0.6));
      const ph = Math.max(2, Math.round(pw * 0.32));
      const ox = Math.round(px + (rng() - 0.5) * size * 0.35);
      // branch to pad
      ctx.fillStyle = PX.rgb(c.trunk);
      const steps = Math.abs(ox - px);
      for (let s = 0; s <= steps; s++) ctx.fillRect(Math.round(lerp(px, ox, s / Math.max(1, steps))), Math.round(py), 1, 1);
      for (let j = 0; j < ph; j++) {
        const rowHalf = Math.round(pw * Math.sqrt(1 - Math.pow((j - ph * 0.55) / ph, 2)) * 0.5);
        ctx.fillStyle = PX.rgb(j === 0 && c.hi ? c.hi : j < 2 && c.mid ? c.mid : c.leaf);
        ctx.fillRect(ox - rowHalf, Math.round(py) - ph + j + 1, rowHalf * 2 + 1, 1);
      }
      if (c.hi && o.hiSide) {
        ctx.fillStyle = PX.rgb(c.hi);
        ctx.fillRect(o.hiSide > 0 ? ox + Math.round(pw * 0.2) : ox - Math.round(pw * 0.45), Math.round(py) - ph + 1, Math.round(pw * 0.25), 1);
      }
    }
  };

  /** Waving banner on a pole. dir = +1 blows right, -1 left. */
  PX.flag = function (ctx, x, y, w, h, t, col, o = {}) {
    x = Math.round(x); y = Math.round(y);
    const dir = o.dir || 1;
    if (o.pole) {
      ctx.fillStyle = PX.rgb(o.pole);
      ctx.fillRect(x, y, 1, o.poleH || h + 4);
    }
    for (let i = 0; i < w; i++) {
      const wave = Math.round(Math.sin(t * (o.speed || 6) - i * 0.9 + (o.phase || 0)) * Math.min(1.2, i * 0.35));
      ctx.fillStyle = PX.rgb(i === w - 1 && o.edge ? o.edge : col);
      const hh = o.tail ? Math.max(1, h - Math.floor((i / w) * (h * 0.5))) : h;
      ctx.fillRect(x + dir * (i + 1), y + wave, 1, hh);
      if (o.trim && i % 2 === 0) {
        ctx.fillStyle = PX.rgb(o.trim);
        ctx.fillRect(x + dir * (i + 1), y + wave + hh, 1, 1);
      }
    }
  };

  /** Bird in flight, 4-frame wingbeat. */
  PX.bird = function (ctx, x, y, frame, col, big) {
    x = Math.round(x); y = Math.round(y);
    ctx.fillStyle = PX.rgb(col);
    const f = frame & 3;
    if (!big) {
      ctx.fillRect(x, y, 1, 1);
      if (f === 0) { ctx.fillRect(x - 1, y - 1, 1, 1); ctx.fillRect(x + 1, y - 1, 1, 1); ctx.fillRect(x - 2, y - 2, 1, 1); ctx.fillRect(x + 2, y - 2, 1, 1); }
      else if (f === 1 || f === 3) { ctx.fillRect(x - 2, y - 1, 2, 1); ctx.fillRect(x + 1, y - 1, 2, 1); }
      else { ctx.fillRect(x - 1, y, 1, 1); ctx.fillRect(x + 1, y, 1, 1); ctx.fillRect(x - 2, y + 1, 1, 1); ctx.fillRect(x + 2, y + 1, 1, 1); }
    } else {
      // crane/goose with neck
      ctx.fillRect(x - 1, y, 4, 1);
      ctx.fillRect(x - 3, y - 1, 2, 1);
      ctx.fillRect(x + 3, y + 1, 2, 1);
      if (f === 0) { ctx.fillRect(x, y - 1, 1, 1); ctx.fillRect(x - 1, y - 2, 1, 1); ctx.fillRect(x - 2, y - 3, 1, 1); ctx.fillRect(x + 1, y - 1, 1, 1); ctx.fillRect(x + 2, y - 2, 1, 1); }
      else if (f === 1 || f === 3) { ctx.fillRect(x - 1, y - 1, 1, 1); ctx.fillRect(x - 3, y, 2, 1); ctx.fillRect(x + 2, y - 1, 2, 1); }
      else { ctx.fillRect(x, y + 1, 1, 1); ctx.fillRect(x - 1, y + 2, 1, 1); ctx.fillRect(x + 1, y + 1, 1, 1); ctx.fillRect(x + 2, y + 2, 1, 1); }
    }
  };

  /** Mirror everything above `hz` into rows hz..y1 with a wobbling displacement. */
  PX.reflect = function (ctx, cv, hz, y1, w, t, o = {}) {
    const amp = o.amp == null ? 2 : o.amp;
    const span = Math.max(1, y1 - hz);
    for (let y = hz; y < y1; y++) {
      const d = y - hz;
      const sy = hz - 1 - Math.round(d * (o.squash || 1));
      if (sy < 0) break;
      const k = d / span;
      const off = Math.round(Math.sin(y * (o.freq || 0.9) + t * (o.speed || 2.2)) * amp * (0.3 + k));
      ctx.drawImage(cv, 0, sy, w, 1, off, y, w, 1);
    }
  };

  /** A stippled fade band (rows tall) toward `hex`; dir 1 = opaque at bottom, -1 = at top. */
  PX.fade = function (w, rows, hex, dir = 1) {
    const b = new Buf(w, rows);
    const c = PX.pack(hex);
    for (let y = 0; y < rows; y++) {
      const a = dir > 0 ? (y + 1) / rows : 1 - y / rows;
      for (let x = 0; x < w; x++) if (PX.stip(a, x, y)) b.d[y * w + x] = c;
    }
    return b.canvas();
  };

  /** Rammed-earth platform with horizontal strata (台). (cx, groundY) bottom centre. */
  PX.platform = function (ctx, cx, groundY, halfW, hgt, c, o = {}) {
    cx = Math.round(cx); groundY = Math.round(groundY);
    const steps = o.steps || 1;
    const batter = o.batter == null ? 0.18 : o.batter; // sloped sides
    for (let y = 0; y < hgt; y++) {
      const yy = groundY - y;
      const hw = Math.round(halfW - y * batter - Math.floor((y / hgt) * steps) * (o.stepIn || 3));
      const strata = (y % (o.band || 3)) === 0;
      ctx.fillStyle = PX.rgb(strata ? c.dark : c.base);
      ctx.fillRect(cx - hw, yy, hw * 2 + 1, 1);
      // lit side
      ctx.fillStyle = PX.rgb(strata ? c.base : c.light);
      if (o.sun === -1) ctx.fillRect(cx - hw, yy, Math.max(1, Math.round(hw * 0.5)), 1);
      else ctx.fillRect(cx + Math.round(hw * 0.5), yy, Math.max(1, hw - Math.round(hw * 0.5) + 1), 1);
      if (c.edge) { ctx.fillStyle = PX.rgb(c.edge); ctx.fillRect(o.sun === -1 ? cx - hw : cx + hw, yy, 1, 1); }
    }
    const topHalf = Math.round(halfW - hgt * batter - (steps - 1) * (o.stepIn || 3));
    if (c.top) { ctx.fillStyle = PX.rgb(c.top); ctx.fillRect(cx - topHalf, groundY - hgt, topHalf * 2 + 1, 1); }
    // white stone balustrade along the edge of every tier
    if (c.rail) {
      for (let st = 1; st <= steps; st++) {
        const y = st === steps ? hgt : Math.round((st / steps) * hgt);
        const yy = groundY - y;
        const hw = Math.round(halfW - y * batter - (st === steps ? steps - 1 : st) * (o.stepIn || 3));
        ctx.fillStyle = PX.rgb(c.rail);
        ctx.fillRect(cx - hw, yy - 2, hw * 2 + 1, 1);
        for (let x = cx - hw; x <= cx + hw; x += 3) ctx.fillRect(x, yy - 1, 1, 1);
        if (c.railD) { ctx.fillStyle = PX.rgb(c.railD); ctx.fillRect(cx - hw, yy, hw * 2 + 1, 1); }
      }
    }
    return { top: groundY - hgt, half: topHalf };
  };

  /**
   * A solid terrain silhouette along the bottom of a scene, in the page
   * colour, so the painting ends in a clean, organic edge (not a dither band).
   * o: {base (rows), amp, freq, seed, tufts (grass/reeds), lip (hex for a lit top edge)}
   */
  PX.silhouette = function (w, o) {
    const base = o.base || 8, amp = o.amp == null ? 4 : o.amp;
    const H = base + amp + 14;
    const b = new Buf(w, H);
    const n = PX.noise1(o.seed || 1);
    const c = PX.pack(o.color), lip = o.lip ? PX.pack(o.lip) : null;
    const R = PX.rng(o.seed || 1);
    for (let x = 0; x < w; x++) {
      const top = Math.round(H - base - PX.fbm(n, x * (o.freq || 0.03)) * amp * 2 + amp * 0.5);
      for (let y = top; y < H; y++) b.d[y * w + x] = c;
      if (lip && top < H) b.d[top * w + x] = lip;
      // two rows of dither only, hugging the edge
      if (top - 1 >= 0 && PX.stip(0.5, x, top - 1)) b.d[(top - 1) * w + x] = c;
      if (o.tufts && R() < o.tufts) {
        const th = 2 + Math.floor(R() * (o.tuftH || 5));
        const lean = R() > 0.5 ? 1 : -1;
        for (let k = 0; k < th; k++) b.set(x + (k > th * 0.6 ? lean : 0), top - 1 - k, c);
      }
    }
    return b.canvas();
  };

  /** filled disc on integer pixels */
  PX.disc = function (ctx, cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy);
    const rr = r * r;
    for (let y = -Math.ceil(r); y <= Math.ceil(r); y++) {
      if (rr - y * y < 0) continue;
      const hw = Math.floor(Math.sqrt(rr - y * y));
      ctx.fillRect(cx - hw, cy + y, hw * 2 + 1, 1);
    }
  };

  /** A crisp, stepped glow: three flat concentric discs instead of a soft blur. */
  PX.glow = function (ctx, x, y, r, hex, strength = 0.5) {
    const c = PX.hex(hex);
    const steps = [[1, 0.25], [0.66, 0.35], [0.36, 0.5]];
    for (const [k, a] of steps) {
      ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${(a * strength).toFixed(3)})`;
      PX.disc(ctx, x, y, Math.max(1, Math.round(r * k)));
    }
  };

  /** Simple particle pool. */
  PX.Particles = class {
    constructor(max) { this.p = []; this.max = max; }
    add(o) { if (this.p.length < this.max) this.p.push(o); }
    step(dt, fn) {
      const p = this.p;
      for (let i = p.length - 1; i >= 0; i--) {
        const q = p[i];
        q.life -= dt;
        if (q.life <= 0) { p[i] = p[p.length - 1]; p.pop(); continue; }
        q.x += q.vx * dt; q.y += q.vy * dt;
        if (fn) fn(q, dt);
      }
    }
  };

  /* =====================================================================
     Calligraphy glyphs: rasterise CJK text at tiny sizes and threshold
     the antialiasing away, so system/web serif fonts become pixel type.
     ===================================================================== */
  PX.CJK_FONT = '"Noto Serif TC", "Songti TC", "STSong", "Songti SC", "SimSun", "PMingLiU", serif';
  PX.glyph = function (text, o = {}) {
    const size = o.size || 16;
    const font = `${o.weight || 900} ${size}px ${o.font || PX.CJK_FONT}`;
    const chars = Array.from(text);
    const gap = o.gap == null ? 1 : o.gap;
    const pad = o.outline ? 2 : 1;
    const mc = PX.canvas(4, 4);
    mc.ctx.font = font;
    const cellW = o.vertical ? size : null;
    const widths = chars.map((ch) => Math.ceil(mc.ctx.measureText(ch).width));
    let W, H;
    if (o.vertical) { W = size + pad * 2; H = chars.length * (size + gap) - gap + pad * 2; }
    else { W = widths.reduce((a, b) => a + b, 0) + gap * (chars.length - 1) + pad * 2; H = Math.ceil(size * 1.15) + pad * 2; }
    const c = PX.canvas(W, H);
    const ctx = c.ctx;
    ctx.font = font;
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#000';
    let cx = pad;
    chars.forEach((ch, i) => {
      if (o.vertical) {
        const mw = widths[i];
        ctx.fillText(ch, pad + Math.round((cellW - mw) / 2), pad + i * (size + gap) + Math.round(size * 0.88));
      } else {
        ctx.fillText(ch, cx, pad + Math.round(size * 0.9));
        cx += widths[i] + gap;
      }
    });
    // threshold
    const img = ctx.getImageData(0, 0, W, H);
    const d = img.data;
    const thr = (o.threshold == null ? 0.42 : o.threshold) * 255;
    const col = PX.hex(o.color || '#f1e4c6');
    const mask = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) mask[i] = d[i * 4 + 3] > thr ? 1 : 0;
    const out = new ImageData(W, H);
    const od = out.data;
    const put = (i, c3) => { od[i * 4] = c3[0]; od[i * 4 + 1] = c3[1]; od[i * 4 + 2] = c3[2]; od[i * 4 + 3] = 255; };
    if (o.outline) {
      const oc = PX.hex(o.outline);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (mask[i]) continue;
        if ((x > 0 && mask[i - 1]) || (x < W - 1 && mask[i + 1]) || (y > 0 && mask[i - W]) || (y < H - 1 && mask[i + W])) put(i, oc);
      }
    }
    if (o.shadow) {
      const sc = PX.hex(o.shadow);
      for (let y = H - 1; y > 0; y--) for (let x = W - 1; x > 0; x--) {
        const i = y * W + x;
        if (!mask[i] && mask[i - W - 1] && od[i * 4 + 3] === 0) put(i, sc);
      }
    }
    for (let i = 0; i < W * H; i++) if (mask[i]) put(i, col);
    ctx.clearRect(0, 0, W, H);
    ctx.putImageData(out, 0, 0);
    return c;
  };

  /* =====================================================================
     Scene runtime
     ===================================================================== */
  PX.defs = {};
  PX.define = (name, def) => (PX.defs[name] = def);
  PX.reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  PX.live = [];

  class Scene {
    constructor(host, def) {
      this.host = host;
      this.def = def;
      this.cv = document.createElement('canvas');
      this.cv.className = 'px-canvas';
      this.cv.setAttribute('aria-hidden', 'true');
      host.prepend(this.cv);
      this.ctx = this.cv.getContext('2d', { alpha: !!def.alpha });
      this.t = def.t0 || 0;
      this.visible = false;
      // Arrival clock: scene time when the painting was properly scrolled into view (null until then).
      // s.lt = seconds since arrival, or -1 while waiting. Scenes key their big moment to s.lt.
      this.arrive = PX.reduced ? 0 : null;
      this.lt = -1;
      this.mx = 0; this.my = 0; this.tmx = 0; this.tmy = 0;
      this.scroll = 0;
      this.st = {}; // scene state
      // Painting a scene is the expensive part, so it waits until the reader scrolls near it (see PX.mount).
      this.ready = false;
      this.resize();
    }
    /** paint the scene for the first time (idempotent) */
    ensure() {
      if (this.ready) return;
      this.ready = true;
      this.resize();
    }
    resize() {
      const d = this.def;
      const box = d.box ? d.box(this.host) : d.fixedW ? this.host.parentElement : this.host;
      const r = box.getBoundingClientRect();
      const cw = Math.max(1, Math.round(r.width - (d.boxPad || 0))), ch = Math.max(1, Math.round(r.height));
      let scale = Math.round(ch / (d.pixelH || 200));
      if (d.fixedW) {
        scale = Math.floor(cw / d.fixedW);
        if (d.maxH) scale = Math.min(scale, Math.floor(d.maxH() / d.fixedH));
      }
      scale = clamp(scale, d.minScale || 2, d.maxScale || 6);
      if (!d.fixedW) while (scale > (d.minScale || 2) && cw / scale < (d.minW || 160)) scale--;
      if (!this.ready) {
        // not painted yet: only reserve the space a fixed-size scene will take, so nothing jumps later
        if (d.fixedW) { this.host.style.width = d.fixedW * scale + 'px'; this.host.style.height = d.fixedH * scale + 'px'; }
        return;
      }
      if (this.cw === cw && this.ch === ch && this.scale === scale) return;
      this.cw = cw; this.ch = ch; this.scale = scale;
      this.w = Math.ceil(cw / scale);
      this.h = Math.ceil(ch / scale);
      // Narrow landscape banners (phones): paint a wider scene and show only part of it, so the
      // framing trees and banks at either edge fall off-screen instead of covering the view.
      // The window centres on the scene's subject (st.focusX, set in build) or else the middle.
      const artMinW = d.artMinW == null ? 420 : d.artMinW;
      const widened = !d.fixedW && this.h <= this.w * 0.9 && this.w < artMinW;
      if (widened) this.w = artMinW;
      if (d.fixedW) {
        this.w = d.fixedW; this.h = d.fixedH;
        this.host.style.width = this.w * scale + 'px';
        this.host.style.height = this.h * scale + 'px';
      }
      this.cv.width = this.w;
      this.cv.height = this.h;
      this.cv.style.width = this.w * scale + 'px';
      this.cv.style.height = this.h * scale + 'px';
      this.ctx.imageSmoothingEnabled = false;
      this.st = {};
      this.rng = PX.rng(d.seed || 1);
      // the colour of the page below this scene, so the scene can end in it seamlessly
      const sec = this.host.closest('.chapter') || this.host.parentElement;
      const bgc = sec ? getComputedStyle(sec).backgroundColor : '';
      const m = bgc && bgc.match(/\d+/g);
      this.ground = m && m.length >= 3 && !(m.length === 4 && +m[3] === 0) ? [+m[0], +m[1], +m[2]] : PX.hex('#14111c');
      d.build && d.build(this);
      let left = 0;
      if (widened) {
        const fx = typeof this.st.focusX === 'number' ? this.st.focusX : this.w / 2;
        left = clamp(Math.round(cw / 2 - fx * scale), cw - this.w * scale, 0);
      }
      this.cv.style.left = left ? left + 'px' : '';
      // Still frames (reduced motion) should catch each scene mid-moment:
      // run the simulation forward silently before the first paint.
      if (PX.reduced && d.prewarm) {
        this.t = d.t0 || 0; // rebuilt (resize, fonts): simulate from the start again, not on top of the last run
        for (let i = 0; i < d.prewarm * 30; i++) { this.t += 1 / 30; this.lt = this.t - this.arrive; d.frame(this, this.t, 1 / 30); }
      }
      this.draw(0);
    }
    draw(dt) {
      this.mx += (this.tmx - this.mx) * Math.min(1, dt * 2.5);
      this.my += (this.tmy - this.my) * Math.min(1, dt * 2.5);
      this.ctx.imageSmoothingEnabled = false;
      this.lt = this.arrive == null ? -1 : this.t - this.arrive;
      this.def.frame(this, this.t, dt);
    }
  }
  PX.Scene = Scene;

  PX.mount = function (host) {
    const def = PX.defs[host.dataset.scene];
    if (!def) return null;
    const s = new Scene(host, def);
    PX.live.push(s);
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting && !s.visible) s.entered = true; // scrolled (back) into view
        s.visible = e.isIntersecting;
        if (s.visible) s.ensure(); // on screen: paint now
      }), { rootMargin: '120px' });
      io.observe(host);
      // About a screen ahead: paint it while the browser is idle, so it's ready before the reader gets there.
      if (!def.eager) {
        const idle = window.requestIdleCallback || ((f) => setTimeout(f, 60));
        const pre = new IntersectionObserver((es) => {
          if (!es.some((e) => e.isIntersecting)) return;
          pre.disconnect();
          idle(() => s.ensure(), { timeout: 700 });
        }, { rootMargin: '100% 0px 100% 0px' });
        pre.observe(host);
      }
      // arrival: once about a third of the painting (or of the screen, for tall ones) is showing.
      // Leaving the screen entirely re-arms it, so the moment plays again on the way back.
      if (!PX.reduced) {
        const th = []; for (let i = 0; i <= 20; i++) th.push(i / 20);
        const io2 = new IntersectionObserver((es) => es.forEach((e) => {
          const need = Math.min(e.boundingClientRect.height, window.innerHeight) * 0.33;
          if (e.isIntersecting && need > 0 && e.intersectionRect.height >= need) {
            if (s.arrive == null) { s.arrive = s.t; s.arrived = true; }
          } else if (!e.isIntersecting) s.arrive = null;
        }), { threshold: th });
        io2.observe(host);
      }
    } else { s.visible = true; s.arrive = 0; }
    if (def.eager || !('IntersectionObserver' in window)) s.ensure();
    return s;
  };

  let last = 0, running = false;
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    for (const s of PX.live) {
      if (!s.visible || !s.ready || PX.paused) continue;
      s.t += dt;
      s.draw(dt);
    }
    requestAnimationFrame(tick);
  }
  PX.start = function () {
    if (running) return;
    running = true;
    if (PX.reduced) return; // static frames only
    requestAnimationFrame((n) => { last = n; tick(n); });
  };

  // (paintings used to drift with the mouse; that was distracting, so s.mx / s.my stay 0 and only scroll moves them)
  let rz;
  window.addEventListener('resize', () => {
    clearTimeout(rz);
    rz = setTimeout(() => PX.live.forEach((s) => s.resize()), 120);
  });
})();
