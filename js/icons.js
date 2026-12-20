/* =====================================================================
   Pixel icons, war-banner emblems and the moon-gate portrait placeholder.
   Icons: <span class="icon" data-icon="brush"></span>
   Banners: <article class="campaign" data-emblem="tiger"> … <canvas class="emblem">
   ===================================================================== */
(function () {
  const PAL = {
    k: '#1a1420', w: '#f1e4c6', g: '#e8b44a', G: '#a8742a', r: '#c8372d', R: '#8a2420',
    b: '#8a5a3a', B: '#5a3a28', s: '#c9d2d8', S: '#7f8a94', j: '#5b8a4a', J: '#3a5a30',
    u: '#4f7f8f', y: '#fff1b0', p: '#e89aa8',
  };
  const ICONS = {
    brush: [
      '................', '.............kk.', '............kbbk', '...........kbBk.', '..........kbBk..', '.........kbBk...',
      '........kbBk....', '.......kbBk.....', '......kgGk......', '.....kwwk.......', '....kwwwk.......', '...kwwwk........',
      '..kwwkk.........', '..kkk...........', '.kk.............', '................',
    ],
    sword: [
      '..............k.', '.............ksk', '............ksSk', '...........ksSk.', '..........ksSk..', '.........ksSk...',
      '........ksSk....', '...k...ksSk.....', '...kk.ksSk......', '....kgGSk.......', '.....kGk........', '....kbkgk.......',
      '...kbk.kk.......', '..kbk...........', '.krk............', '..k.............',
    ],
    fan: [
      '.....kkkkkk.....', '...kkwwwwwwkk...', '..kwwwwwwwwwwk..', '.kwwgwwwwwwgwwk.', '.kwwwgwwwwgwwwk.', 'kwwwwwgwwgwwwwwk',
      'kwwwwwwggwwwwwwk', '.kwwwwwggwwwwwk.', '..kkwwwggwwwkk..', '....kkkbbkkk....', '.......kbk......', '.......kbk......',
      '.......kbk......', '......krRrk.....', '.......krk......', '........k.......',
    ],
    scroll: [
      '................', '..kk........kk..', '.kbbkkkkkkkkbbk.', '.kbBwwwwwwwwBbk.', '.kbBwkkwkkkwBbk.', '.kbBwwwwwwwwBbk.',
      '.kbBwkkkwkkwBbk.', '.kbBwwwwwwwwBbk.', '.kbBwkkwkkkwBbk.', '.kbBwwwwwwwwBbk.', '.kbBwwwwwrrwBbk.', '.kbBwwwwwrrwBbk.',
      '.kbbkkkkkkkkbbk.', '..kk........kk..', '................', '................',
    ],
    compass: [
      '.....kkkkkk.....', '...kkggggggkk...', '..kggGkkkkGggk..', '.kgGkwwwwwwkGgk.', '.kgkwwwwrwwwkgk.', 'kgGkwwwwrrwwkGgk',
      'kgkwwwwkrwwwwkgk', 'kgkwwwwkkwwwwkgk', 'kgkwwwwSkwwwwkgk', 'kgGkwwSSwwwwkGgk', '.kgkwwwSwwwwkgk.', '.kgGkwwwwwwkGgk.',
      '..kggGkkkkGggk..', '...kkggggggkk...', '.....kkkkkk.....', '................',
    ],
    abacus: [
      '................', 'kkkkkkkkkkkkkkkk', 'kbBBBBBBBBBBBBbk', 'kBSrSSSrSSSSrSBk', 'kBSrSrSrSSrSrSBk', 'kBkkkkkkkkkkkkBk',
      'kBSSSrSSSrSSSSBk', 'kBSrSrSrSrSrSSBk', 'kBrrSrrrSrSrrrBk', 'kBrrrrSrrrrrSrBk', 'kBrSrrSrSrrSrrBk', 'kbBBBBBBBBBBBBbk',
      'kkkkkkkkkkkkkkkk', '.kk..........kk.', '................', '................',
    ],
    lute: [
      '.........kk.....', '........kbbk....', '.......kbbk.....', '.......kbk......', '.......kGk......', '......kgGk......',
      '......kgGk......', '.....kkgGkk.....', '....kgggGgggk...', '...kgggwGwgggk..', '...kggwwGwwggk..', '..kgggwwGwwgggk.',
      '..kgggwwGwwgggk.', '..kggggrrrggggk.', '...kggggggggk...', '....kkkkkkkk....',
    ],
    tea: [
      '................', '.....w...w......', '......w...w.....', '.....w...w......', '................', '..kkkkkkkkkkk...',
      '..kwwwwwwwwwkkk.', '..kjjjjjjjjjk.k.', '..kwwjwwwjwwk.k.', '..kwwwwwwwwwkkk.', '...kwwwwwwwk....', '....kwwwwwk.....',
      '..kkkkkkkkkkk...', '..kSSSSSSSSSk...', '...kkkkkkkkk....', '................',
    ],
    // a cinnabar seal impression: cream border and the character 文 (writing, language)
    seal: [
      '................', '.kkkkkkkkkkkkkk.', 'krrrrrrrrrrrrrrk', 'krwwwwwwwwwwwwrk', 'krwrrrrrrrrrrwrk', 'krwrrrrwwrrrrwrk',
      'krwrwwwwwwwwrwrk', 'krwrrwrrrrwrrwrk', 'krwrrrwrrwrrrwrk', 'krwrrrrwwrrrrwrk', 'krwrrrwrrwrrrwrk', 'krwrwwrrrrwwrwrk',
      'krwrrrrrrrrrrwrk', 'krwwwwwwwwwwwwrk', 'krrrrrrrrrrrrrrk', '.kkkkkkkkkkkkkk.',
    ],
    // a letter: cream envelope closed with a cinnabar seal
    letter: [
      '................', '................', '................', 'kkkkkkkkkkkkkkkk', 'kkwwwwwwwwwwwwkk', 'kwkwwwwwwwwwwkwk',
      'kwwkwwwwwwwwkwwk', 'kwwwkwwrrwwkwwwk', 'kwwwwkrrrrkwwwwk', 'kwwwwwrRRrwwwwwk', 'kwwwwwwrrwwwwwwk', 'kwwwwwwwwwwwwwwk',
      'kwwwwwwwwwwwwwwk', 'kkkkkkkkkkkkkkkk', '................', '................',
    ],
    // LinkedIn's "in", cut as a cinnabar seal
    linkedin: [
      '................', '.kkkkkkkkkkkkkk.', 'krrrrrrrrrrrrrrk', 'krrwwrrrrrrrrrrk', 'krrwwrrrrrrrrrrk', 'krrrrrrrrrrrrrrk',
      'krrwwrrwwwwwrrrk', 'krrwwrrwwrwwwrrk', 'krrwwrrwwrrwwrrk', 'krrwwrrwwrrwwrrk', 'krrwwrrwwrrwwrrk', 'krrwwrrwwrrwwrrk',
      'krrwwrrwwrrwwrrk', 'kRRRRRRRRRRRRRRk', '.kkkkkkkkkkkkkk.', '................',
    ],
    lantern: [
      '.......kk.......', '......kbbk......', '.....kkkkkk.....', '....kRRRRRRk....', '...krrrrrrrrk...', '..krrryyyyrrrk..',
      '..krryyyyyyrrk..', '..krRryyyyrRrk..', '..krryyyyyyrrk..', '..krrryyyyrrrk..', '...krrrrrrrrk...', '....kRRRRRRk....',
      '.....kkkkkk.....', '......kggk......', '......kgGk......', '.......kk.......',
    ],
    horse: [
      '................', '...........kk...', '..........kbbk..', '.........kbbbbk.', '........kbbkbbk.', '..kkk..kbbk.kk..',
      '.kBBBkkbbbk.....', 'kBbbbbbbbbk.....', 'kbbBbbbbbbbk....', '.kkbbbbbbbbk....', '...kbbkkkkbbk...', '...kbk.....kbk..',
      '..kbk.......kbk.', '..kk.........kk.', '................', '................',
    ],
    sound: [
      '................', '......k.........', '.....kk.....k...', '....kwk...k..k..', 'kkkkwwk..k.k..k.', 'kwwwwwk...k.k.k.',
      'kwwwwwk...k.k.k.', 'kwwwwwk...k.k.k.', 'kwwwwwk...k.k.k.', 'kkkkwwk..k.k..k.', '....kwk...k..k..', '.....kk.....k...',
      '......k.........', '................', '................', '................',
    ],
    mute: [
      '................', '......k.........', '.....kk.........', '....kwk.........', 'kkkkwwk..k...k..', 'kwwwwwk...k.k...',
      'kwwwwwk....k....', 'kwwwwwk...k.k...', 'kwwwwwk..k...k..', 'kkkkwwk.........', '....kwk.........', '.....kk.........',
      '......k.........', '................', '................', '................',
    ],
  };
  const cache = {};
  PX.icon = function (name, recolor) {
    const key = name + (recolor || '');
    if (cache[key]) return cache[key];
    const rows = ICONS[name] || ICONS.scroll;
    const pal = recolor ? { ...PAL, k: recolor, w: recolor } : PAL;
    return (cache[key] = PX.sprite(rows, pal));
  };
  function mountIcons(root = document) {
    root.querySelectorAll('[data-icon]').forEach((el) => {
      const c = PX.icon(el.dataset.icon);
      const cv = PX.canvas(16, 16);
      cv.ctx.drawImage(c, 0, 0);
      cv.setAttribute('aria-hidden', 'true');
      el.replaceChildren(cv);
    });
  }
  PX.mountIcons = mountIcons;

  /* ---------- sound button icon ---------- */
  function soundIcon(on) {
    const el = document.querySelector('.sound-icon');
    if (!el) return;
    const cv = PX.canvas(16, 16);
    cv.ctx.drawImage(PX.icon(on ? 'sound' : 'mute', '#f1e4c6'), 0, 0);
    el.replaceChildren(cv);
  }
  PX.soundIcon = soundIcon;

  /* =====================================================================
     War banners (牙旗 — toothed banners) for project cards.
     ===================================================================== */
  const EMBLEMS = {
    tiger: ['虎', '#a8432f'], moon: ['月', '#3f5f86'], cloud: ['月', '#3f5f86'], crane: ['月', '#3f5f86'], fire: ['火', '#b8432f'], dragon: ['龍', '#2f6b5a'], phoenix: ['鳳', '#c0782a'],
    tortoise: ['玄', '#5a4a7a'], horse: ['馬', '#7a4e2a'], mountain: ['山', '#4f6a34'], wave: ['水', '#24707a'],
    star: ['星', '#34386e'], gate: ['門', '#7a2a3a'],
    // project emblems: twin 雙 (digital twins), tree 木 (GradTree), cell 胞 (single-cell omics), teach 教 (tutorials)
    twin: ['雙', '#3f5f86'], tree: ['木', '#4f6a34'], cell: ['胞', '#a8432f'], teach: ['教', '#c0782a'],
  };
  const banners = [];
  let bannerIndex = 0;
  function buildBanner(card) {
    const cv = card.querySelector('canvas.emblem');
    if (!cv) return;
    const host = cv.parentElement;
    const S = 2; // banners are painted at double resolution so the emblem glyph stays legible
    const W = Math.max(80, Math.floor(host.clientWidth / S)), H = Math.floor(host.clientHeight / S);
    cv.width = W; cv.height = H;
    cv.style.width = W * S + 'px';
    cv.style.height = H * S + 'px';
    const [ch, col] = EMBLEMS[card.dataset.emblem] || EMBLEMS.tiger;
    // the cloth, pre-rendered flat; waved column by column at draw time
    const cw = 50, chh = 58;
    const cloth = PX.canvas(cw + 6, chh + 6);
    const c = cloth.ctx;
    const dark = PX.mix(col, '#000', 0.4), lite = PX.mix(col, '#fff', 0.16);
    c.fillStyle = PX.rgb(col);
    c.fillRect(0, 0, cw, chh);
    c.fillStyle = PX.rgb(lite);
    c.fillRect(0, 0, cw, 2);
    c.fillStyle = PX.rgb(dark);
    c.fillRect(0, chh - 2, cw, 2);
    // gold border
    c.fillStyle = '#e8b44a';
    c.fillRect(4, 4, cw - 8, 2); c.fillRect(4, chh - 6, cw - 8, 2); c.fillRect(4, 4, 2, chh - 10); c.fillRect(cw - 6, 4, 2, chh - 10);
    c.fillStyle = PX.rgb(PX.mix('#e8b44a', col, 0.5));
    c.fillRect(8, 8, 2, 2); c.fillRect(cw - 10, 8, 2, 2); c.fillRect(8, chh - 10, 2, 2); c.fillRect(cw - 10, chh - 10, 2, 2);
    // teeth along the fly edge and the foot (牙旗)
    for (let y = 0; y < chh - 2; y += 8) { c.fillStyle = PX.rgb((y / 8) % 2 ? '#e8b44a' : dark); c.fillRect(cw, y + 2, 4, 4); c.fillRect(cw + 4, y + 3, 2, 2); }
    for (let x = 0; x < cw; x += 8) { c.fillStyle = PX.rgb((x / 8) % 2 ? '#e8b44a' : dark); c.fillRect(x + 2, chh, 4, 4); c.fillRect(x + 3, chh + 4, 2, 2); }
    const g = PX.glyph(ch, { size: 30, color: '#f6ead0', shadow: PX.rgb(dark), threshold: 0.45 });
    // three silhouettes, in turn: toothed standard, swallowtail, tall pennant
    const shape = card.dataset.shape || ['toothed', 'swallow', 'pennant'][bannerIndex++ % 3];
    c.globalCompositeOperation = 'destination-out';
    if (shape === 'swallow') {
      // cut a V into the foot of the banner
      for (let y = 0; y < 18; y++) { const half = Math.round((18 - y) * 0.9); c.fillRect(Math.round(cw / 2) - half, chh + 6 - y, half * 2, 1); }
    } else if (shape === 'pennant') {
      // taper the lower third to a point
      for (let y = Math.round(chh * 0.62); y < chh + 6; y++) {
        const k = (y - chh * 0.62) / (chh * 0.38 + 6);
        const keep = Math.round(cw * (1 - k) * 0.5);
        c.fillRect(0, y, Math.round(cw / 2) - keep, 1);
        c.fillRect(Math.round(cw / 2) + keep, y, cw + 6, 1);
      }
    }
    c.globalCompositeOperation = 'source-over';
    c.drawImage(g, Math.round((cw - g.width) / 2), Math.round((chh * (shape === 'pennant' ? 0.85 : 1) - g.height) / 2) + 1);
    // per-column opaque extent, so wave shading never paints outside the cloth
    const cd = c.getImageData(0, 0, cloth.width, cloth.height).data;
    const ext = [];
    for (let x = 0; x < cloth.width; x++) {
      let a = -1, b2 = -1;
      for (let y = 0; y < cloth.height; y++) if (cd[(y * cloth.width + x) * 4 + 3] > 0) { if (a < 0) a = y; b2 = y; }
      ext.push([a, b2]);
    }
    banners.push({ ext, card, cv, ctx: cv.getContext('2d'), cloth, W, H, phase: Math.random() * 6, speed: 1, visible: false });
  }
  function drawBanner(b, t) {
    const { ctx, W, H, cloth } = b;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, W, H);
    const px = Math.round(W / 2 - cloth.width / 2 + 2), py = Math.max(10, Math.round((H - cloth.height) / 2) + 2);
    // ground shadow, pole, crossbar, finial
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(px - 10, H - 4, cloth.width + 16, 2);
    ctx.fillStyle = '#2a1d16';
    ctx.fillRect(px - 4, py - 4, 2, H);
    ctx.fillRect(px - 4, py - 3, cloth.width - 2, 2);
    ctx.fillStyle = '#6b4a2a';
    ctx.fillRect(px - 4, py - 4, cloth.width - 2, 1);
    ctx.fillStyle = '#e8b44a';
    ctx.fillRect(px - 6, py - 8, 6, 2); ctx.fillRect(px - 4, py - 12, 2, 4);
    ctx.fillStyle = '#c8372d';
    ctx.fillRect(px - 6, py - 6, 2, 4); ctx.fillRect(px, py - 6, 2, 4); // tassels
    // waving cloth: each column offset vertically & shaded by slope
    for (let x = 0; x < cloth.width; x++) {
      const amp = Math.min(4, x * 0.12);
      const y0 = Math.sin(t * 2.6 * b.speed - x * 0.18 + b.phase) * amp;
      const y1 = Math.sin(t * 2.6 * b.speed - (x + 1) * 0.18 + b.phase) * amp;
      ctx.drawImage(cloth, x, 0, 1, cloth.height, px + x, py + Math.round(y0), 1, cloth.height);
      const slope = y1 - y0;
      const [ea, eb] = b.ext[x];
      if (Math.abs(slope) > 0.3 && ea >= 0 && x < cloth.width - 7) {
        ctx.fillStyle = slope > 0 ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.08)';
        ctx.fillRect(px + x, py + Math.round(y0) + ea, 1, Math.max(0, eb - ea - 4));
      }
    }
  }

  /* =====================================================================
     Portrait placeholder: a moon gate in a garden wall, bamboo and a
     plum branch beyond, petals drifting. Replace with your own image.
     ===================================================================== */
  PX.define('portrait', {
    fixedW: 64, fixedH: 80, minScale: 2, maxScale: 6, seed: 9,
    box: (host) => host.parentElement,
    build(s) {
      const { st } = s;
      const W = 64, H = 80, R = PX.rng(12);
      st.sky = PX.sky(W, H, PX.ramp(['#141428', '#1f2142', '#2c3561', '#3d4a7a', '#55607f']), { x: 40, y: 22, rx: 30, ry: 30, amt: 0.3 });
      st.bamboo = [];
      for (let i = 0; i < 7; i++) st.bamboo.push({ x: Math.round(R.range(4, 60)), c: R() > 0.5 ? '#2f4a3a' : '#1f3328', p: R() * 6, nodes: Math.round(R.range(7, 11)) });
      // wall with the round opening
      const wall = new PX.Buf(W, H);
      const cx = 32, cy = 40, r = 25;
      const wc = PX.pack('#2a2339'), wl = PX.pack('#3a3050'), wd = PX.pack('#1a1624'), rim = PX.pack('#8a7a9a');
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d < r) continue;
        let c = (y % 6 === 0 || (x + (Math.floor(y / 6) % 2) * 6) % 12 === 0) ? wd : wc;
        if (d < r + 1.2) c = rim;
        else if (d < r + 3) c = PX.stip(0.5, x, y) ? wl : wc;
        if (y > H - 6) c = PX.stip(0.6, x, y) ? wd : wc;
        wall.d[y * W + x] = c;
      }
      st.wall = wall.canvas();
      st.petals = new PX.Particles(16);
    },
    frame(s, t, dt) {
      const { ctx, st } = s;
      ctx.drawImage(st.sky, 0, 0);
      ctx.fillStyle = 'rgba(255,246,224,0.15)';
      PX.disc(ctx, 42, 24, 9);
      ctx.fillStyle = '#f1e4c6';
      PX.disc(ctx, 42, 24, 6);
      ctx.fillStyle = '#d8c9a8';
      ctx.fillRect(40, 22, 2, 1); ctx.fillRect(44, 26, 1, 1);
      for (const b of st.bamboo) {
        const sway = Math.sin(t * 0.9 + b.p) * 1.5;
        for (let y = 0; y < 80; y++) {
          const k = 1 - y / 80;
          const x = Math.round(b.x + sway * k * k);
          ctx.fillStyle = y % b.nodes === 0 ? '#4f6b58' : b.c;
          ctx.fillRect(x, y, 2, 1);
          if (y % b.nodes === 2 && y < 60) { ctx.fillStyle = '#2f4a3a'; ctx.fillRect(x + 2, y, 3, 1); ctx.fillRect(x + 4, y + 1, 2, 1); }
        }
      }
      ctx.drawImage(st.wall, 0, 0);
      // roof-tile coping along the top of the garden wall
      ctx.fillStyle = '#1f2026';
      ctx.fillRect(0, 0, 64, 5);
      ctx.fillStyle = '#3a3c44';
      for (let x = 0; x < 64; x += 3) ctx.fillRect(x, 1, 2, 3);
      ctx.fillStyle = '#5a5e68';
      for (let x = 0; x < 64; x += 3) ctx.fillRect(x, 1, 1, 1);
      ctx.fillStyle = '#121216';
      ctx.fillRect(0, 5, 64, 1);
      // plum branch across the opening, reaching past it onto the wall
      ctx.fillStyle = '#1a1210';
      for (let x = 0; x < 50; x++) ctx.fillRect(x, Math.round(61 - x * 0.45 + Math.sin(x * 0.3)), 1, x < 20 ? 2 : 1);
      const blossoms = [[3, 59], [8, 57], [14, 54], [20, 51], [26, 49], [31, 46], [36, 44], [41, 41], [46, 39], [24, 52], [33, 48]];
      for (const [bx, by] of blossoms) {
        ctx.fillStyle = '#e89aa8';
        ctx.fillRect(bx - 1, by, 3, 1); ctx.fillRect(bx, by - 1, 1, 3);
        ctx.fillStyle = '#fff1f0';
        ctx.fillRect(bx, by, 1, 1);
      }
      if (Math.random() < dt * 0.8) st.petals.add({ x: 20 + Math.random() * 24, y: 44, vx: -1 + Math.random() * 3, vy: 3 + Math.random() * 3, life: 12, max: 12, p: Math.random() * 6 });
      st.petals.step(dt, (q) => { if (q.y > 80) q.life = 0; });
      for (const q of st.petals.p) { ctx.fillStyle = '#e89aa8'; ctx.fillRect(Math.round(q.x + Math.sin(t * 2 + q.p) * 2), Math.round(q.y), 1, 1); }
    },
  });

  /* ---------- boot ---------- */
  function boot() {
    mountIcons();
    soundIcon(document.getElementById('sound')?.getAttribute('aria-pressed') === 'true');
    document.querySelectorAll('.campaign').forEach(buildBanner);
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        const b = banners.find((x) => x.card === e.target);
        if (b) b.visible = e.isIntersecting;
      }), { rootMargin: '100px' });
      banners.forEach((b) => io.observe(b.card));
    } else banners.forEach((b) => (b.visible = true));
    banners.forEach((b) => {
      b.card.addEventListener('pointerenter', () => (b.speed = 2.2));
      b.card.addEventListener('pointerleave', () => (b.speed = 1));
    });
    let last = performance.now(), acc = 0, T = 0;
    banners.forEach((b) => drawBanner(b, 0));
    if (PX.reduced) return;
    (function loop(now) {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now; acc += dt; T += dt;
      if (acc > 1 / 12) { // stepped at 12 fps, like sprite animation
        acc = 0;
        for (const b of banners) if (b.visible) drawBanner(b, T);
      }
      requestAnimationFrame(loop);
    })(last);
    let rz;
    window.addEventListener('resize', () => {
      clearTimeout(rz);
      rz = setTimeout(() => { banners.length = 0; document.querySelectorAll('.campaign').forEach(buildBanner); banners.forEach((b) => { b.visible = true; drawBanner(b, T); }); }, 150);
    });
  }
  PX.bootIcons = boot;
})();
