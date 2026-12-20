/* =====================================================================
   ART KIT — the "art bible" in code.
   Rules every scene follows:
   • Clean, flat colour clusters. Shapes are designed (polygons, splines,
     discs) and rasterised crisply — never noise fields or speckle.
   • 3–5 tone ramps per material, hue-shifted (cool shadows, warm lights).
   • One key light per scene; lit planes, rim lines and cast shadows all
     agree with it. Dither only in narrow sky-band transitions.
   • Shading by layered crescents: draw a shape in its light tone, then
     the same shape offset away from the light in mid, then in shadow.
   ===================================================================== */
(function () {
  'use strict';
  const K = (PX.K = {});

  /* ---------------- painter: crisp raster primitives ---------------- */
  class Painter {
    constructor(w, h) {
      this.w = w | 0; this.h = h | 0;
      this.buf = new PX.Buf(this.w, this.h);
      this.cache = {};
      this.clip = null;
    }
    c(hex) { return this.cache[hex] || (this.cache[hex] = PX.pack(hex)); }
    _span(y, x0, x1, col, o) {
      if (y < 0 || y >= this.h) return;
      x0 = Math.max(0, x0); x1 = Math.min(this.w - 1, x1);
      const clip = o.clip || this.clip, rec = o.rec, pat = o.pat, d = this.buf.d, W = this.w;
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (clip && !clip[i]) continue;
        if (pat && !pat(x, y)) continue;
        if (rec) rec[i] = 1;
        if (col != null) d[i] = col;
      }
    }
    /** crisp scanline polygon fill. pts: [[x,y],...] */
    poly(pts, hex, o = {}) {
      const col = hex == null ? null : this.c(hex);
      let minY = Infinity, maxY = -Infinity;
      for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
      const y0 = Math.max(0, Math.ceil(minY - 0.5)), y1 = Math.min(this.h - 1, Math.floor(maxY - 0.5));
      const xs = [];
      for (let y = y0; y <= y1; y++) {
        const sy = y + 0.5;
        xs.length = 0;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const yi = pts[i][1], yj = pts[j][1];
          if ((yi > sy) !== (yj > sy)) xs.push(pts[i][0] + ((sy - yi) * (pts[j][0] - pts[i][0])) / (yj - yi));
        }
        xs.sort((a, b) => a - b);
        for (let k = 0; k + 1 < xs.length; k += 2) this._span(y, Math.ceil(xs[k] - 0.5), Math.floor(xs[k + 1] - 0.5), col, o);
      }
      return this;
    }
    rect(x, y, w, h, hex, o = {}) {
      const col = hex == null ? null : this.c(hex);
      for (let j = Math.round(y); j < Math.round(y + h); j++) this._span(j, Math.round(x), Math.round(x + w) - 1, col, o);
      return this;
    }
    ellipse(cx, cy, rx, ry, hex, o = {}) {
      const col = hex == null ? null : this.c(hex);
      if (rx <= 0 || ry <= 0) return this;
      for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
        const t = (y + 0.5 - cy) / ry;
        if (Math.abs(t) > 1) continue;
        const hw = rx * Math.sqrt(1 - t * t);
        this._span(y, Math.round(cx - hw), Math.round(cx + hw) - 1, col, o);
      }
      return this;
    }
    circle(cx, cy, r, hex, o) { return this.ellipse(cx, cy, r, r, hex, o); }
    px(x, y, hex, o = {}) { return this.rect(x, y, 1, 1, hex, o); }
    line(x0, y0, x1, y1, hex, o = {}) {
      x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
      let err = dx + dy;
      const col = this.c(hex);
      for (;;) {
        this._span(y0, x0, x0, col, o);
        if (x0 === x1 && y0 === y1) break;
        const e2 = 2 * err;
        if (e2 >= dy) { err += dy; x0 += sx; }
        if (e2 <= dx) { err += dx; y0 += sy; }
      }
      return this;
    }
    /** a mask (coverage) for a shape, for clipping later planes */
    mask(drawFn) {
      const m = new Uint8Array(this.w * this.h);
      drawFn(m);
      return m;
    }
    canvas() { return this.buf.canvas(); }
  }
  K.Painter = Painter;

  /** Catmull–Rom spline through control points → dense point list */
  K.spline = function (pts, seg = 8, closed = false) {
    const out = [];
    const n = pts.length;
    const P = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
    const last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      for (let s = 0; s < seg; s++) {
        const t = s / seg, t2 = t * t, t3 = t2 * t;
        out.push([
          0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
        ]);
      }
    }
    if (!closed) out.push(pts[n - 1]);
    return out;
  };

  /* ---------------- sky: flat bands with 2-row dithered seams ---------------- */
  K.skyBands = function (P, top, bottom, ramp, o = {}) {
    const n = ramp.length;
    const H = bottom - top;
    for (let y = top; y < bottom; y++) {
      let f = ((y - top) / H) * (n - 1);
      if (o.curve) f = Math.pow((y - top) / H, o.curve) * (n - 1);
      const i = Math.min(n - 1, Math.floor(f));
      const frac = f - i;
      // solid band, except a thin checker seam at the top of each band
      const useNext = frac > 0.86 && i < n - 1;
      for (let x = 0; x < P.w; x++) {
        const c = useNext && ((x + y) & 1) ? ramp[i + 1] : ramp[i];
        P.buf.d[y * P.w + x] = P.c(c);
      }
    }
  };

  /* ---------------- clouds: layered crescents ---------------- */
  /** blobs: [[dx, dy, r], ...] relative to (x, y). tones: [highlight, light, mid, shadow]. light: [lx, ly] unit-ish */
  K.cloud = function (P, x, y, blobs, tones, light = [1, -1]) {
    const [hi, lt, md, sh] = tones;
    const m = new Uint8Array(P.w * P.h);
    for (const [dx, dy, r] of blobs) P.circle(x + dx, y + dy, r, null, { rec: m });
    const flatY = y + Math.max(...blobs.map((b) => b[1] + b[2] * 0.45));
    const clip = new Uint8Array(m.length);
    for (let i = 0; i < m.length; i++) clip[i] = m[i] && Math.floor(i / P.w) <= flatY ? 1 : 0; // flat bottom
    const off = (k) => [-light[0] * k, -light[1] * k];
    for (const [dx, dy, r] of blobs) P.circle(x + dx, y + dy, r, hi, { clip });
    let [ox, oy] = off(1);
    for (const [dx, dy, r] of blobs) P.circle(x + dx + ox, y + dy + oy, r, lt, { clip });
    [ox, oy] = off(2.4);
    for (const [dx, dy, r] of blobs) P.circle(x + dx + ox, y + dy + oy, r * 0.92, md, { clip });
    // shadow band along the flat underside
    if (sh) for (let yy = flatY - 2; yy <= flatY; yy++) P.rect(x - 400, yy, 800, 1, sh, { clip });
    return clip;
  };

  /** a long scalloped band of cloud (a sea of cloud), tileable across width */
  K.cloudSea = function (P, yTop, yBot, tones, rng, o = {}) {
    const [hi, lt, md] = tones;
    const bumps = [];
    for (let x = -10; x < P.w + 10; x += o.step || 9) bumps.push([x + rng() * 4, yTop + rng() * (o.jit || 5), (o.r || 7) + rng() * (o.rj || 5)]);
    const clip = new Uint8Array(P.w * P.h);
    for (const [bx, by, r] of bumps) P.circle(bx, by, r, null, { rec: clip });
    P.rect(0, yTop, P.w, yBot - yTop, null, { rec: clip });
    for (const [bx, by, r] of bumps) P.circle(bx, by, r, hi, { clip });
    P.rect(0, yTop + 2, P.w, yBot, null, {});
    for (const [bx, by, r] of bumps) P.circle(bx - 1, by + 1.5, r, lt, { clip });
    for (const [bx, by, r] of bumps) P.circle(bx - 2, by + 4, r, md, { clip });
    P.rect(0, yTop + (o.r || 7) + 4, P.w, yBot - yTop, md, { clip });
  };

  /* ---------------- mountains: karst towers, lit on one side ---------------- */
  /**
   * peaks: [[x, height, halfWidth, p?], ...] in absolute coords; baseY: ground line.
   * pal: {base, light, rim, shadow, stroke, haze?}  sun: +1 light from right, -1 from left.
   * Returns the coverage mask of the range.
   */
  K.range = function (P, peaks, baseY, pal, sun = 1, o = {}) {
    const all = new Uint8Array(P.w * P.h);
    const R = PX.rng(o.seed || 7);
    // base fill (all peaks + a low connecting band)
    const band = o.band == null ? 6 : o.band;
    P.rect(0, baseY - band, P.w, band + (o.below || 2), pal.base, { rec: all });
    for (const pk of peaks) {
      const [cx, H, hw, p = 2.3, lean = 0] = pk;
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const t = -1 + (2 * i) / 24;
        const u = Math.abs(t);
        const y = baseY - H * Math.pow(Math.max(0, 1 - Math.pow(u, p)), 1 / p);
        pts.push([cx + t * hw + lean * (1 - u) * H * 0.15, y]);
      }
      pts.push([cx + hw, baseY + 2], [cx - hw, baseY + 2]);
      pk._pts = pts;
      P.poly(pts, pal.base, { rec: all });
    }
    // lit plane on the sun side of each peak + rim line + brush strokes (cun) on the shadow side
    for (const pk of peaks) {
      const [cx, H, hw, p = 2.3, lean = 0] = pk;
      const m = new Uint8Array(P.w * P.h);
      P.poly(pk._pts, null, { rec: m });
      const plane = [];
      const steps = 12;
      for (let i = 0; i <= steps; i++) {
        const v = i / steps; // 0 top → 1 base
        const y = baseY - H * (1 - v);
        const wob = Math.sin(v * 7 + cx) * hw * 0.08;
        plane.push([cx + sun * hw * (0.05 + v * 0.18) + wob + lean * (1 - v) * H * 0.15, y]);
      }
      plane.push([cx + sun * (hw + 4), baseY + 2], [cx + sun * (hw + 4), baseY - H - 4]);
      P.poly(plane, pal.light, { clip: m });
      if (pal.shadow) {
        // a narrow shadow plane hugging the far edge
        const sp = [];
        for (let i = 0; i <= steps; i++) {
          const v = i / steps;
          const y = baseY - H * (1 - v) * 0.92;
          sp.push([cx - sun * hw * (0.55 + v * 0.3), y]);
        }
        sp.push([cx - sun * (hw + 4), baseY + 2], [cx - sun * (hw + 4), baseY - H]);
        P.poly(sp, pal.shadow, { clip: m });
      }
      // vertical cun strokes
      if (pal.stroke) {
        const n = Math.max(1, Math.round(hw / 5));
        for (let s = 0; s < n; s++) {
          const sx = cx - sun * hw * (0.1 + 0.7 * R());
          const sy = baseY - H * (0.2 + 0.6 * R());
          const len = H * (0.15 + 0.25 * R());
          for (let k = 0; k < len; k++) P.px(Math.round(sx + Math.sin(k * 0.3) * 0.8), Math.round(sy + k), pal.stroke, { clip: m });
        }
      }
      // rim light along the sun-side top edge
      if (pal.rim) {
        for (const [x, y] of pk._pts.slice(0, 25)) {
          const sideOK = sun > 0 ? x >= cx - hw * 0.05 : x <= cx + hw * 0.05;
          if (sideOK && y < baseY - 2) P.px(Math.round(x), Math.round(y), pal.rim, { clip: all });
        }
      }
    }
    return all;
  };

  /** flat horizontal mist band with a softly waving top, laid over the feet of a range */
  K.mistBand = function (P, yTop, yBot, hex, o = {}) {
    const pts = [];
    for (let x = -4; x <= P.w + 4; x += 4) pts.push([x, yTop + Math.sin(x * (o.f || 0.05) + (o.ph || 0)) * (o.a || 2) + Math.sin(x * 0.13) * 1]);
    pts.push([P.w + 4, yBot], [-4, yBot]);
    P.poly(pts, hex, o);
  };

  /* ---------------- Han architecture ---------------- */
  /**
   * A hall with columns, lattice windows, bracket sets and a hipped tile roof.
   * (x, gy) = centre of the ground line. o: {w, wallH, roofH, over, pal, sun, bays, door, lit}
   * pal: {stone, stoneLit, col, colDark, wall, wallLit, beam, bracket, tile, tileDark, tileLit, eave, ridge, win, winLit}
   * Returns {top, left, right, windows:[...]} (windows = positions to flicker)
   */
  K.hall = function (P, x, gy, o) {
    const pal = o.pal, sun = o.sun || 1;
    const w = o.w | 0, half = Math.floor(w / 2), wallH = o.wallH, roofH = o.roofH, over = o.over == null ? Math.max(2, Math.round(w * 0.12)) : o.over;
    const bays = o.bays || Math.max(3, Math.round(w / 6)) | 1;
    const wins = [];
    x = Math.round(x); gy = Math.round(gy);
    // stylobate (stone base) with steps
    if (!o.noBase) {
      P.rect(x - half - 2, gy - 2, w + 4, 2, pal.stone);
      P.rect(x - half - 2, gy - 2, w + 4, 1, pal.stoneLit);
      P.rect(x - 2, gy - 2, 5, 2, pal.stoneLit);
      gy -= 2;
    }
    const top = gy - wallH;
    // wall/infill between columns: lit and shadow halves
    P.rect(x - half, top, w, wallH, pal.wall);
    P.rect(sun > 0 ? x : x - half, top, half + 1, wallH, pal.wallLit);
    // columns, lattice windows, central door
    for (let i = 0; i <= bays; i++) {
      const cx = Math.round(x - half + (i * w) / bays);
      P.rect(cx, top, 1, wallH, pal.col);
      if (i < bays) {
        const bx0 = cx + 1, bx1 = Math.round(x - half + ((i + 1) * w) / bays) - 1;
        const bw = bx1 - bx0;
        if (bw >= 2 && wallH >= 4) {
          const isDoor = o.door !== false && i === Math.floor(bays / 2);
          const wy = isDoor ? top + 1 : top + Math.floor(wallH * 0.25);
          const wh = isDoor ? wallH - 1 : Math.max(1, Math.floor(wallH * 0.45));
          P.rect(bx0, wy, bw, wh, isDoor ? pal.door || pal.colDark : pal.win);
          if (!isDoor && wh >= 2) for (let lx = bx0; lx < bx0 + bw; lx += 2) for (let ly = wy; ly < wy + wh; ly += 2) P.px(lx, ly, pal.winLit);
          if (!isDoor) wins.push({ x: bx0, y: wy, w: bw, h: wh });
        }
      }
    }
    // beam + bracket sets (dougong) under the eaves
    P.rect(x - half - 1, top - 1, w + 2, 1, pal.beam);
    for (let bx = x - half; bx <= x + half; bx += 3) { P.px(bx, top - 2, pal.bracket); P.px(bx + 1, top - 2, pal.bracket); }
    // hipped roof
    const ry = top - 2 - roofH;
    const eL = x - half - over, eR = x + half + over;
    const rhw = Math.max(2, Math.round((half + over) * (o.ridge == null ? 0.52 : o.ridge)));
    const roof = [[x - rhw, ry], [x + rhw, ry], [eR + 1, top - 3], [eR + 1, top - 2], [eL - 1, top - 2], [eL - 1, top - 3]];
    const rm = new Uint8Array(P.w * P.h);
    P.poly(roof, pal.tile, { rec: rm });
    // lit half of the roof
    P.poly([[x, ry], [x + sun * (rhw + 1), ry], [sun > 0 ? eR + 2 : eL - 2, top - 2], [x, top - 2]], pal.tileLit, { clip: rm });
    // tile courses: vertical runnels
    for (let tx = eL; tx <= eR; tx += 2) P.rect(tx, ry + 1, 1, roofH, pal.tileDark, { clip: rm, pat: (xx) => ((xx - x) * sun) < 0 || (xx & 1) === 0 });
    // eave line with end-tile dots, underside shadow, lifted corners
    P.rect(eL - 1, top - 3, eR - eL + 3, 1, pal.eave);
    for (let tx = eL; tx <= eR; tx += 2) P.px(tx, top - 3, pal.tileLit);
    P.rect(x - half - 1, top - 2, w + 2, 1, pal.shadow || pal.beam);
    P.px(eL - 2, top - 4, pal.eave); P.px(eR + 2, top - 4, pal.eave);
    // ridge with chiwen-like ends
    P.rect(x - rhw - 1, ry - 1, rhw * 2 + 3, 1, pal.ridge);
    P.px(x - rhw - 1, ry - 2, pal.ridge); P.px(x - rhw - 2, ry - 3, pal.ridge);
    P.px(x + rhw + 1, ry - 2, pal.ridge); P.px(x + rhw + 2, ry - 3, pal.ridge);
    return { top: ry - 3, roofY: ry, eaveY: top - 3, left: eL, right: eR, windows: wins };
  };

  /** multi-storey watchtower / que: stacked halls narrowing upward */
  K.tower = function (P, x, gy, o) {
    let w = o.w, y = gy;
    const wins = [];
    let r;
    for (let i = 0; i < o.tiers; i++) {
      r = K.hall(P, x, y, { ...o, w, wallH: o.wallH || Math.max(3, Math.round(w * 0.45)), roofH: Math.max(2, Math.round(w * 0.22)), noBase: i > 0 || o.noBase, door: i === 0 && o.door !== false ? undefined : false, bays: Math.max(1, Math.round(w / 5)) });
      wins.push(...r.windows);
      // balcony rail between storeys
      if (i < o.tiers - 1) { P.rect(x - Math.floor(w / 2), r.eaveY - 1, w, 1, o.pal.beam); }
      y = r.roofY + 2;
      w = Math.max(5, Math.round(w * (o.taper || 0.74))) | 1;
    }
    return { top: r.top, windows: wins };
  };

  /** crenellated rammed-earth wall whose top follows fn(x); face shaded, parapet lit */
  K.wall = function (P, x0, x1, fn, thick, pal) {
    for (let x = Math.round(x0); x <= Math.round(x1); x++) {
      const t = Math.round(fn(x));
      P.rect(x, t, 1, thick, pal.face);
      P.px(x, t, pal.top);
      if (x % 3 !== 2) { P.px(x, t - 1, pal.merlon); P.px(x, t - 2, x % 3 === 0 ? pal.merlonLit || pal.merlon : pal.merlon); }
      if (pal.band && thick > 3) P.px(x, t + Math.floor(thick / 2), pal.band);
    }
  };

  /* ---------------- vegetation ---------------- */
  /** a pine painted as tiers of flattened pads with layered-crescent shading */
  K.pine = function (P, x, gy, size, seed, pal, o = {}) {
    const R = PX.rng(seed);
    const lean = o.lean == null ? (R() - 0.5) * 0.8 : o.lean;
    const sun = o.sun || 1;
    let tx = x, ty = gy;
    const pads = [];
    const H = size;
    for (let i = 0; i < H; i++) {
      tx += lean * 0.55 + Math.sin(i * 0.5 + seed) * 0.35;
      ty -= 1;
      const th = i < H * 0.35 ? 2 : 1;
      P.rect(Math.round(tx), Math.round(ty), th, 1, pal.trunk);
      if (th === 2) P.px(Math.round(tx) + (sun > 0 ? 1 : 0), Math.round(ty), pal.bark);
      if (i > H * 0.35 && (i % Math.max(3, Math.round(H / 5)) === 0 || i === H - 1)) pads.push([tx, ty, 1 - i / H]);
    }
    for (const [px, py, lowness] of pads) {
      const rx = Math.max(3, Math.round(size * (0.2 + lowness * 0.28) * (0.8 + R() * 0.4)));
      const ry = Math.max(2, Math.round(rx * 0.38));
      const ox = Math.round(px + (R() - 0.5) * size * 0.35);
      P.line(px, py, ox, py, pal.trunk);
      P.ellipse(ox, py - ry + 1, rx, ry, pal.hi);
      P.ellipse(ox - sun * 1, py - ry + 2, rx, ry, pal.leaf);
      P.ellipse(ox - sun * 2, py - ry + 3, rx - 1, ry - 1, pal.dark, { pat: (xx, yy) => yy >= py - ry + 2 });
    }
  };

  /** a five-petal blossom (2–3px), for plum and peach */
  K.blossom = function (P, x, y, pal, big) {
    P.px(x, y - 1, pal[1]); P.px(x - 1, y, pal[1]); P.px(x + 1, y, pal[1]); P.px(x, y + 1, pal[1]);
    if (big) { P.px(x - 1, y - 1, pal[2]); P.px(x + 1, y + 1, pal[0]); P.px(x + 1, y - 1, pal[2]); P.px(x - 1, y + 1, pal[0]); }
    P.px(x, y, pal[3]);
  };

  /* ---------------- banner sprite (waving cloth) is drawn live via PX.flag ---------------- */

  /** Layout helper: return a scene-local x for a design x that is anchored to an edge or the centre. */
  K.anchor = (w) => ({ c: (dx) => Math.round(w / 2 + dx), l: (dx) => Math.round(dx), r: (dx) => Math.round(w - dx) });
})();
