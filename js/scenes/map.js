/* =====================================================================
   MAP — 天下三分 · The realm divided
   An old hand-coloured map: kingdom borders painted as bands of colour,
   concentric ripple lines along the coast that drift outward (palette-
   cycling style), rivers with flowing highlights, mountains as little
   ink glyphs, and banner pins for each chapter of the site.
   ===================================================================== */
(function () {
  const W = 280, H = 168;
  const C = {
    paper: '#f1e4c3', paper2: '#e8d8b0', paper3: '#dcc79a', stain: '#cdb486',
    ink: '#2b2420', ink2: '#5e4630', ink3: '#9c7b4f',
    sea: '#b9c9b4', sea2: '#9fb5a5', seaLine: '#6f8f86', seaDeep: '#8aa598',
    yellow: '#b8873a', yellowHi: '#e9c47a', river: '#4f7f8f', riverHi: '#a9d0d6',
    mtn: '#7a5e44', mtnHi: '#f6ead0', mtnDark: '#4b3a2c', tree: '#5b6e45', treeHi: '#8a9b62',
    wei: '#3f5f86', shu: '#5b8a4a', wu: '#a8432f', seal: '#8c2f25', gold: '#d9a441',
  };
  const coast = [[0.8, -0.02], [0.79, 0.07], [0.74, 0.12], [0.7, 0.17], [0.71, 0.22], [0.74, 0.25], [0.8, 0.26], [0.86, 0.29], [0.82, 0.33], [0.77, 0.36], [0.78, 0.42], [0.81, 0.47], [0.84, 0.5], [0.82, 0.55], [0.8, 0.62], [0.78, 0.7], [0.74, 0.77], [0.68, 0.83], [0.6, 0.88], [0.52, 0.92], [0.44, 0.95], [0.36, 0.98], [0.32, 1.04]];
  const rivers = {
    yellow: [[-0.02, 0.36], [0.1, 0.3], [0.17, 0.22], [0.22, 0.12], [0.28, 0.07], [0.36, 0.07], [0.4, 0.12], [0.41, 0.22], [0.41, 0.31], [0.47, 0.32], [0.53, 0.3], [0.6, 0.27], [0.66, 0.22], [0.705, 0.185]],
    wei: [[0.16, 0.37], [0.22, 0.365], [0.28, 0.355], [0.35, 0.34], [0.41, 0.31]],
    yangtze: [[-0.02, 0.62], [0.1, 0.63], [0.17, 0.6], [0.23, 0.57], [0.3, 0.56], [0.36, 0.54], [0.42, 0.56], [0.48, 0.585], [0.53, 0.57], [0.58, 0.55], [0.63, 0.52], [0.7, 0.5], [0.76, 0.49], [0.83, 0.5]],
    han: [[0.3, 0.42], [0.36, 0.44], [0.42, 0.47], [0.46, 0.52], [0.5, 0.575]],
  };
  // chapter pins (fractions of the map)
  // keyed by chapter id, in chapter order (the order sets the I–VI tags)
  const PINS = {
    about: [0.56, 0.2], //       Bronze Bird Terrace, Ye
    research: [0.48, 0.545], //  the river mists by Cao Cao's camp, opposite Red Cliffs (novel ch. 46)
    technical: [0.485, 0.315], // Hulao Pass
    leadership: [0.39, 0.5], //  Longzhong, by Xiangyang on the Han
    honors: [0.27, 0.37], //     Wuzhang Plains
    contact: [0.45, 0.6], //     Red Cliffs, south bank, upstream of the Han mouth (Xiakou)
  };
  const capitals = [[0.52, 0.38], [0.18, 0.55], [0.745, 0.515], [0.455, 0.335]];
  let here = null; // the chapter the traveller last went to

  const bn = PX.noise1(42);
  function region(fx, fy) {
    const jx = (PX.fbm(bn, fy * 7) - 0.5) * 0.22;
    const jy = (PX.fbm(bn, fx * 7 + 70) - 0.5) * 0.2;
    if (fx + jx < 0.355 + (fy - 0.5) * 0.12) return fy + jy < 0.425 ? 'wei' : 'shu';
    // Wei held Xiangyang and Longzhong south of the Han, so the Wei–Wu line dips south there
    const xiangyang = 0.09 * Math.exp(-(((fx - 0.4) / 0.07) ** 2));
    return fy + jy < 0.49 + Math.sin(fx * 14) * 0.015 + xiangyang ? 'wei' : 'wu';
  }

  PX.define('map', {
    fixedW: W, fixedH: H, minScale: 1, maxScale: 5, seed: 3, usesGlyphs: true,
    maxH: () => window.innerHeight * 0.64,
    box: (host) => host.closest('.map-wrap') || host.parentElement,
    boxPad: 90,
    build(s) {
      const st = s.st;
      const R = PX.rng(17);
      const P = (k) => PX.pack(C[k]);
      const b = new PX.Buf(W, H);

      // ---- land mask from the coast polygon (wobbled for an organic line)
      const mc = PX.canvas(W, H);
      const n1 = PX.noise1(5);
      mc.ctx.beginPath();
      mc.ctx.moveTo(-5, -5);
      const pts = [];
      for (let i = 0; i < coast.length - 1; i++) {
        const [ax, ay] = coast[i], [bx, by] = coast[i + 1];
        for (let k = 0; k < 8; k++) {
          const t = k / 8;
          const x = PX.lerp(ax, bx, t) * W, y = PX.lerp(ay, by, t) * H;
          const wob = (PX.fbm(n1, (i * 8 + k) * 0.35) - 0.5) * 6;
          pts.push([x + wob, y]);
        }
      }
      pts.push([coast[coast.length - 1][0] * W, H + 5]);
      for (const [x, y] of pts) mc.ctx.lineTo(x, y);
      mc.ctx.lineTo(-5, H + 5);
      mc.ctx.closePath();
      mc.ctx.fillStyle = '#000';
      mc.ctx.fill();
      const md = mc.ctx.getImageData(0, 0, W, H).data;
      const land = new Uint8Array(W * H);
      for (let i = 0; i < W * H; i++) land[i] = md[i * 4 + 3] > 127 ? 1 : 0;

      // ---- regions + distance to border (chamfer) for hand-coloured bands
      const reg = new Uint8Array(W * H); // 0 sea, 1 wei, 2 shu, 3 wu
      const map = { wei: 1, shu: 2, wu: 3 };
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (land[i]) reg[i] = map[region(x / W, y / H)];
      }
      const dist = new Float32Array(W * H).fill(99);
      const seaD = new Float32Array(W * H).fill(99);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x;
        const r = reg[i];
        const nb = [x > 0 ? reg[i - 1] : r, x < W - 1 ? reg[i + 1] : r, y > 0 ? reg[i - W] : r, y < H - 1 ? reg[i + W] : r];
        if (r && nb.some((v) => v !== r && v !== 0)) dist[i] = 0;
        if (r && nb.some((v) => v === 0)) dist[i] = Math.min(dist[i], 0);
        if (!r && nb.some((v) => v !== 0)) seaD[i] = 0;
      }
      const chamfer = (D, ok) => {
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          const i = y * W + x; if (!ok(i)) continue;
          if (x > 0) D[i] = Math.min(D[i], D[i - 1] + 1);
          if (y > 0) D[i] = Math.min(D[i], D[i - W] + 1);
          if (x > 0 && y > 0) D[i] = Math.min(D[i], D[i - W - 1] + 1.4);
          if (x < W - 1 && y > 0) D[i] = Math.min(D[i], D[i - W + 1] + 1.4);
        }
        for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {
          const i = y * W + x; if (!ok(i)) continue;
          if (x < W - 1) D[i] = Math.min(D[i], D[i + 1] + 1);
          if (y < H - 1) D[i] = Math.min(D[i], D[i + W] + 1);
          if (x < W - 1 && y < H - 1) D[i] = Math.min(D[i], D[i + W + 1] + 1.4);
          if (x > 0 && y < H - 1) D[i] = Math.min(D[i], D[i + W - 1] + 1.4);
        }
      };
      chamfer(dist, (i) => reg[i] !== 0);
      chamfer(seaD, (i) => reg[i] === 0);
      st.seaD = seaD;
      st.reg = reg;

      // ---- paint paper, land tints, coast
      const paperN = PX.noise2(9);
      const kc = { 1: PX.hex(C.wei), 2: PX.hex(C.shu), 3: PX.hex(C.wu) };
      const paper = PX.hex(C.paper), paper2 = PX.hex(C.paper2), stain = PX.hex(C.stain);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x;
        const r = reg[i];
        const fib = PX.fbm(paperN, x * 0.08, y * 0.08, 3);
        const edge = Math.min(x, y, W - 1 - x, H - 1 - y);
        let col;
        if (!r) {
          // sea: a soft wash, deeper away from the coast
          const d = seaD[i];
          col = d < 1.5 ? PX.hex(C.sea2) : PX.stip(Math.min(1, d / 40), x, y) ? PX.hex(C.seaDeep) : PX.hex(C.sea);
          if (fib > 0.62) col = PX.mix(col, paper, 0.35);
        } else {
          col = fib > 0.6 ? paper2 : paper;
          if (fib < 0.3 && PX.stip(0.4, x, y)) col = PX.mix(paper, stain, 0.5);
          const d = dist[i];
          const k = kc[r];
          // colour band hugging the border, fading inward (hand-tinted map)
          if (d < 1) col = PX.mix(k, [40, 30, 24], 0.15);
          else if (d < 2.5) col = PX.mix(col, k, 0.66);
          else if (d < 7) col = PX.stip(1 - (d - 2.5) / 4.5, x, y) ? PX.mix(col, k, 0.45) : PX.mix(col, k, 0.22);
          else col = PX.mix(col, k, 0.2);
        }
        // coastline in ink
        if (r && seaD[i] === 99 && [i - 1, i + 1, i - W, i + W].some((j) => j >= 0 && j < W * H && reg[j] === 0)) col = PX.hex(C.ink2);
        // aged vignette
        if (edge < 7 && PX.stip(1 - edge / 7, x, y)) col = PX.mix(col, PX.hex(C.ink3), 0.35);
        b.d[i] = PX.pack(col);
      }
      const base = b.canvas();
      const ctx = base.ctx;

      // ---- rivers (+ store their pixels in order for flow animation)
      st.flows = [];
      const drawRiver = (pts, col, hi, wd) => {
        const px = [];
        for (let i = 0; i < pts.length - 1; i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
          const len = Math.ceil(Math.hypot((bx - ax) * W, (by - ay) * H));
          for (let k = 0; k < len; k++) {
            const t = k / len;
            const x = Math.round(PX.lerp(ax, bx, t) * W + Math.sin((i * len + k) * 0.35) * 0.8);
            const y = Math.round(PX.lerp(ay, by, t) * H + Math.cos((i * len + k) * 0.27) * 0.6);
            if (px.length && px[px.length - 1][0] === x && px[px.length - 1][1] === y) continue;
            px.push([x, y]);
          }
        }
        ctx.fillStyle = PX.rgb(col);
        for (const [x, y] of px) ctx.fillRect(x, y, wd, wd);
        st.flows.push({ px, hi, wd });
      };
      drawRiver(rivers.wei, C.river, C.riverHi, 1);
      drawRiver(rivers.han, C.river, C.riverHi, 1);
      drawRiver(rivers.yellow, C.yellow, C.yellowHi, 2);
      drawRiver(rivers.yangtze, C.river, C.riverHi, 2);

      // ---- mountains (little ink peaks), forests
      const mtn = (x, y, sz) => {
        x = Math.round(x); y = Math.round(y);
        for (let r = 0; r < sz; r++) {
          ctx.fillStyle = PX.rgb(C.mtnHi);
          ctx.fillRect(x - r, y - sz + r + 1, r, 1);
          ctx.fillStyle = PX.rgb(C.mtn);
          ctx.fillRect(x, y - sz + r + 1, r + 1, 1);
        }
        ctx.fillStyle = PX.rgb(C.mtnDark);
        ctx.fillRect(x - sz + 1, y, sz * 2 - 1, 1);
        ctx.fillRect(x, y - sz + 1, 1, 1);
        if (sz >= 5) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1, y - sz + 2, 2, 1); ctx.fillRect(x, y - sz + 1, 1, 1); } // snow caps on the high peaks
      };
      const isLand = (x, y) => x >= 0 && y >= 0 && x < W && y < H && reg[Math.round(y) * W + Math.round(x)] !== 0;
      const nearRiver = (x, y) => st.flows.some((f) => f.px.some(([a, b2]) => Math.abs(a - x) < 4 && Math.abs(b2 - y) < 4));
      const ranges = [
        [0.12, 0.4, 0.36, 0.42, 22, 4], // Qinling
        [0.02, 0.4, 0.1, 0.9, 26, 5],   // western plateau
        [0.47, 0.08, 0.53, 0.27, 9, 4],  // Taihang
        [0.12, 0.66, 0.3, 0.86, 10, 3],  // Nanzhong hills
        [0.36, 0.68, 0.7, 0.86, 14, 3],  // southern hills
        [0.2, 0.42, 0.28, 0.5, 5, 3],    // Hanzhong
      ];
      const placed = [];
      for (const [x0, y0, x1, y1, n, sz] of ranges) {
        for (let i = 0; i < n; i++) {
          const x = R.range(x0, x1) * W, y = R.range(y0, y1) * H;
          if (!isLand(x, y) || !isLand(x - 4, y) || !isLand(x + 4, y)) continue;
          if (nearRiver(x, y)) continue;
          if (placed.some(([a, c]) => Math.abs(a - x) < 7 && Math.abs(c - y) < 5)) continue;
          placed.push([x, y]);
        }
      }
      placed.sort((a, b2) => a[1] - b2[1]).forEach(([x, y]) => mtn(x, y, R() > 0.6 ? 5 : 4));
      for (let i = 0; i < 70; i++) {
        const x = R.range(0.3, 0.78) * W, y = R.range(0.62, 0.95) * H;
        if (!isLand(x, y) || nearRiver(x, y) || placed.some(([a, c]) => Math.abs(a - x) < 5 && Math.abs(c - y) < 4)) continue;
        ctx.fillStyle = PX.rgb(C.tree);
        ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
        ctx.fillStyle = PX.rgb(C.treeHi);
        ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
      }

      // ---- Ordos sands inside the Yellow River loop
      for (let i = 0; i < 140; i++) {
        const x = Math.round(R.range(0.25, 0.4) * W), y = Math.round(R.range(0.09, 0.3) * H);
        if (!isLand(x, y) || nearRiver(x, y)) continue;
        ctx.fillStyle = PX.rgb(i % 3 ? C.paper3 : C.ink3);
        ctx.fillRect(x, y, 1, 1);
      }
      // ---- northern frontier wall
      ctx.fillStyle = PX.rgb(C.ink2);
      for (let x = Math.round(0.12 * W); x < Math.round(0.7 * W); x++) {
        const y = Math.round(H * 0.045 + Math.sin(x * 0.09) * 2 + Math.sin(x * 0.023) * 3);
        if (!isLand(x, y)) continue;
        ctx.fillRect(x, y, 1, 1);
        if (x % 3 === 0) ctx.fillRect(x, y - 1, 1, 1);
        if (x % 24 === 0) { ctx.fillRect(x - 1, y - 2, 3, 3); }
      }

      // ---- capitals (walled squares)
      for (const [fx, fy] of capitals) {
        const x = Math.round(fx * W), y = Math.round(fy * H);
        ctx.fillStyle = PX.rgb(C.ink);
        ctx.fillRect(x - 2, y - 2, 5, 5);
        ctx.fillStyle = PX.rgb(C.paper);
        ctx.fillRect(x - 1, y - 1, 3, 3);
        ctx.fillStyle = PX.rgb(C.seal);
        ctx.fillRect(x, y, 1, 1);
      }

      // ---- kingdom names in pixel calligraphy
      const name = (txt, fx, fy, col, size, outline) => {
        const g = PX.glyph(txt, { size, color: col, outline: outline || C.paper, threshold: 0.4 });
        ctx.drawImage(g, Math.round(fx * W - g.width / 2), Math.round(fy * H - g.height / 2));
      };
      name('魏', 0.33, 0.21, C.wei, 22);
      name('蜀', 0.19, 0.72, C.shu, 22);
      name('吳', 0.6, 0.72, C.wu, 22);
      name('長江', 0.63, 0.585, '#2f5f6f', 12);
      name('黃河', 0.67, 0.145, '#e9c47a', 12, C.ink);

      // ---- cartouche + compass + seal
      const cart = PX.glyph('天下三分', { size: 15, color: C.ink, vertical: true, gap: 1 });
      const cx0 = W - cart.width - 12, cy0 = 8;
      ctx.fillStyle = PX.rgb(C.paper);
      ctx.fillRect(cx0 - 3, cy0 - 3, cart.width + 6, cart.height + 6);
      ctx.fillStyle = PX.rgb(C.ink2);
      ctx.strokeStyle = PX.rgb(C.ink2);
      ctx.fillRect(cx0 - 3, cy0 - 3, cart.width + 6, 1);
      ctx.fillRect(cx0 - 3, cy0 + cart.height + 2, cart.width + 6, 1);
      ctx.fillRect(cx0 - 3, cy0 - 3, 1, cart.height + 6);
      ctx.fillRect(cx0 + cart.width + 2, cy0 - 3, 1, cart.height + 6);
      ctx.drawImage(cart, cx0, cy0);
      const sealG = PX.glyph('印', { size: 11, color: C.paper });
      const sx0 = cx0 - 2, sy0 = cy0 + cart.height + 8;
      ctx.fillStyle = PX.rgb(C.seal);
      ctx.fillRect(sx0, sy0, sealG.width + 3, sealG.height + 1);
      ctx.drawImage(sealG, sx0 + 1, sy0);
      // compass rose in the sea
      const cxr = Math.round(W * 0.9), cyr = Math.round(H * 0.82);
      const rose = PX.sprite([
        '.......r.......',
        '......rRr......',
        '......rRr......',
        '.....irRri.....',
        '.....i.R.i.....',
        '....i..R..i....',
        '.kkkk.iRi.kkkk.',
        'kKKKKKKoKKKKKKk',
        '.kkkk.iki.kkkk.',
        '....i..k..i....',
        '.....i.k.i.....',
        '.....ikkki.....',
        '......kKk......',
        '......kKk......',
        '.......k.......',
      ], { r: C.seal, R: '#c8473a', k: C.ink2, K: C.ink3, i: C.ink3, o: C.paper });
      ctx.drawImage(rose, cxr - 7, cyr - 7);
      const north = PX.glyph('北', { size: 10, color: C.ink });
      ctx.drawImage(north, cxr - Math.floor(north.width / 2), cyr - 21);

      st.base = base;

      // ---- prerender ripple frames (palette-cycle style)
      st.ripples = [];
      const line = PX.pack(C.seaLine);
      for (let f = 0; f < 8; f++) {
        const rb = new PX.Buf(W, H);
        for (let i = 0; i < W * H; i++) {
          if (reg[i]) continue;
          const d = seaD[i];
          if (d > 26) continue;
          const ph = (d - f * 0.75) % 6;
          const x = i % W, y = (i / W) | 0;
          if (ph >= 0 && ph < 1 && PX.stip(1 - d / 28, x, y)) rb.d[i] = line;
        }
        st.ripples.push(rb.canvas());
      }

      // ---- clouds that drift across with shadows
      st.clouds = [];
      for (let i = 0; i < 3; i++) {
        const cw = Math.round(R.range(20, 32)), ch = Math.round(R.range(6, 9));
        const cv = PX.cloud(R, cw, ch, PX.ramp(['#e8dcc0', '#f6efdc', '#fffaf0']), { lightX: -0.5, lightY: -0.9 });
        st.clouds.push({ cv, sh: PX.tint(cv, '#5e4630'), x: R() * W, y: R.range(10, H - 30), v: R.range(1.2, 2.4) });
      }

      // ---- chapter-number tags for the pins (tiny 3x5 pixel digits)
      const G = {
        1: ['.#.', '##.', '.#.', '.#.', '###'],
        2: ['##.', '..#', '.#.', '#..', '###'],
        3: ['##.', '..#', '.#.', '..#', '##.'],
        4: ['#.#', '#.#', '###', '..#', '..#'],
        5: ['###', '#..', '##.', '..#', '##.'],
        6: ['.##', '#..', '###', '#.#', '###'],
      };
      st.tags = ['1', '2', '3', '4', '5', '6'].map((num) => {
        const mk = (bg, fg, edge) => {
          const glyphs = num.split('').map((ch) => G[ch]);
          const tw = glyphs.reduce((a, g) => a + g[0].length, 0) + glyphs.length - 1;
          const cv = PX.canvas(tw + 4, 9);
          const c = cv.ctx;
          c.fillStyle = edge; c.fillRect(1, 0, tw + 2, 9); c.fillRect(0, 1, tw + 4, 7);
          c.fillStyle = bg; c.fillRect(1, 1, tw + 2, 7);
          c.fillStyle = fg;
          let ox = 2;
          for (const g of glyphs) {
            g.forEach((row, ry) => { for (let rx = 0; rx < row.length; rx++) if (row[rx] === '#') c.fillRect(ox + rx, 2 + ry, 1, 1); });
            ox += g[0].length + 1;
          }
          return cv;
        };
        return { cv: mk(C.paper, C.seal, C.ink), hot: mk(C.seal, C.paper, C.ink) };
      });

      // ---- boats on the Yangtze
      st.boats = [{ f: rivers.yangtze, t: 0.35, v: 0.006 }, { f: rivers.yangtze, t: 0.75, v: -0.004 }];

      // ---- travel routes: an inked path drawn from the last place visited
      // (where the traveller stands lives outside st, so it survives a rebuild on resize)
      st.route = null;
      PX.mapTravel = (key) => {
        const from = here && PINS[here] ? PINS[here] : capitals[3];
        s.st.route = { from, to: key, t: 0 };
        here = key;
      };

      // ---- position HTML pins and wire hover
      st.hover = null;
      document.querySelectorAll('[data-pin]').forEach((el) => {
        const p = PINS[el.dataset.pin];
        if (!p) return;
        if (el.classList.contains('pin')) {
          el.style.setProperty('--x', (p[0] * 100).toFixed(2));
          el.style.setProperty('--y', (p[1] * 100).toFixed(2));
        }
        if (!el._wired) {
          el._wired = true;
          const on = () => (s.st.hover = el.dataset.pin);
          const off = () => (s.st.hover = null);
          el.addEventListener('pointerenter', on);
          el.addEventListener('focus', on);
          el.addEventListener('pointerleave', off);
          el.addEventListener('blur', off);
        }
      });
    },

    frame(s, t, dt) {
      const { ctx, st } = s;
      ctx.drawImage(st.base, 0, 0);
      // ripples cycle at ~5 fps
      ctx.drawImage(st.ripples[Math.floor(t * 5) % st.ripples.length], 0, 0);
      // river flow highlights
      for (const f of st.flows) {
        const L = f.px.length;
        ctx.fillStyle = f.hi;
        for (let i = 0; i < L; i++) {
          if (((i - Math.floor(t * 9)) % 13 + 13) % 13 !== 0) continue;
          const [x, y] = f.px[i];
          ctx.fillRect(x, y, f.wd === 2 ? 2 : 1, 1);
        }
      }
      // boats
      for (const b of st.boats) {
        b.t += b.v * dt;
        if (b.t > 0.98) b.t = 0.05; if (b.t < 0.05) b.t = 0.98;
        const pts = b.f, seg = b.t * (pts.length - 1), i = Math.floor(seg), k = seg - i;
        const x = Math.round(PX.lerp(pts[i][0], pts[i + 1][0], k) * W), y = Math.round(PX.lerp(pts[i][1], pts[i + 1][1], k) * H);
        ctx.fillStyle = C.ink;
        ctx.fillRect(x - 1, y, 4, 1);
        ctx.fillStyle = C.wu;
        ctx.fillRect(x, y - 3, 2, 3);
      }
      // pins: flag on a pole with pulsing ring
      const keys = Object.keys(PINS);
      keys.forEach((k, idx) => {
        const [fx, fy] = PINS[k];
        const x = Math.round(fx * W), y = Math.round(fy * H);
        const hov = st.hover === k;
        const pulse = (t * 1.2 + idx * 0.37) % 1;
        const r = Math.round(2 + pulse * (hov ? 9 : 6));
        ctx.fillStyle = PX.rgb(C.seal, (1 - pulse) * (hov ? 0.9 : 0.55));
        ring(ctx, x, y, r);
        // pole + flag
        ctx.fillStyle = C.ink;
        ctx.fillRect(x, y - 9, 1, 10);
        ctx.fillRect(x - 1, y, 3, 1);
        PX.flag(ctx, x, y - 9, hov ? 6 : 5, hov ? 4 : 3, t + idx, hov ? C.gold : C.seal, { speed: 6, edge: hov ? '#fff1c0' : '#d4554a', tail: true });
        // a little parchment tag with the chapter's number
        const tag = st.tags[idx];
        ctx.drawImage(hov ? tag.hot : tag.cv, x - Math.floor(tag.cv.width / 2), y + 2);
      });
      // the traveller: a little gold seal bobbing over the last place visited
      if (here && PINS[here] && !st.route) {
        const x = Math.round(PINS[here][0] * W), y = Math.round(PINS[here][1] * H) - 16 - (Math.floor(t * 3) % 2);
        ctx.fillStyle = C.ink; ctx.fillRect(x - 2, y - 2, 5, 5); ctx.fillRect(x, y + 3, 1, 2);
        ctx.fillStyle = C.gold; ctx.fillRect(x - 1, y - 1, 3, 3);
        ctx.fillStyle = '#fff1c0'; ctx.fillRect(x - 1, y - 1, 1, 1);
      }
      // an inked route being drawn toward the chosen place
      if (st.route) {
        const r = st.route;
        r.t += dt;
        const [ax, ay] = r.from, [bx, by] = PINS[r.to];
        const x0 = ax * W, y0 = ay * H, x1 = bx * W, y1 = by * H;
        const mxp = (x0 + x1) / 2 + (y1 - y0) * 0.25, myp = (y0 + y1) / 2 - (x1 - x0) * 0.25;
        const p = Math.min(1, r.t / 0.85);
        const N = 60;
        for (let i = 0; i <= N * p; i++) {
          if (i % 3 === 2) continue; // dashed
          const u = i / N;
          const x = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mxp + u * u * x1;
          const y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * myp + u * u * y1;
          ctx.fillStyle = C.seal;
          ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
        }
        if (p >= 1) {
          const ring = Math.round(2 + ((r.t - 0.85) * 12) % 6);
          ctx.fillStyle = C.seal;
          ringPx(ctx, Math.round(x1), Math.round(y1), ring);
          if (r.t > 2.4) st.route = null;
        }
      }
      // drifting clouds + shadows
      for (const c of st.clouds) {
        c.x += c.v * dt;
        if (c.x > W + 10) { c.x = -c.cv.width - 10; c.y = 10 + Math.random() * (H - 40); }
        ctx.globalAlpha = 0.16;
        ctx.drawImage(c.sh, Math.round(c.x) + 8, Math.round(c.y) + 10);
        ctx.globalAlpha = 0.55;
        ctx.drawImage(c.cv, Math.round(c.x), Math.round(c.y));
        ctx.globalAlpha = 1;
      }
    },
  });

  function ringPx(ctx, cx, cy, r) { ring(ctx, cx, cy, r); }
  function ring(ctx, cx, cy, r) {
    let x = r, y = 0, e = 1 - r;
    const plot = (a, b) => ctx.fillRect(cx + a, cy + b, 1, 1);
    while (x >= y) {
      plot(x, y); plot(y, x); plot(-y, x); plot(-x, y); plot(-x, -y); plot(-y, -x); plot(y, -x); plot(x, -y);
      y++;
      if (e < 0) e += 2 * y + 1; else { x--; e += 2 * (y - x) + 1; }
    }
  }
})();
