/* =====================================================================
   V · 赤壁 Red Cliffs — winter, AD 208
   A moment, not a still. Under a cold moon Cao Cao's tower-ships lie
   chained bow to stern ("the moon is bright, the stars are few; crows
   and magpies fly south" — crows circle the moon). After ~2s of viewing
   "all at once a great south-east wind arose": gusts streak across the
   sky, every banner flips, Huang Gai's fire ships with blue-dragon
   banners ignite and drive in, and the blaze leaps from ship to ship.
   Then the fires die down, the night dips to dark, and the moonlit
   river returns for the next wind (it loops; scrolling back to the
   painting after the wind has passed starts it again from the calm).
   Painted with the art kit (js/art.js): flat sky bands, a designed
   moon, karst hills with the northern camp, a faceted cliff mass that
   is prerendered moonlit and fire-lit and crossfaded, and authored Han
   louchuan tower-ships prerendered in a night and a burning palette.
   Flames are a full-resolution heat buffer (the classic "Doom fire")
   mapped to a few flat colour bands.
   Key light: the moon (upper centre) → the fire (below-left of the cliff).
   ===================================================================== */
(function () {
  const K = PX.K;
  const C = {
    skyN: ['#080716', '#0b0a1d', '#0f0d25', '#14112e', '#1a1537', '#21193f', '#2a1e47', '#33234d', '#3e2950'],
    skyF: ['#0a0716', '#100a1c', '#180d20', '#241122', '#341522', '#4a1a22', '#64221f', '#82301c', '#a43f1c'],
    moonN: { halo: ['#141330', '#1a183b', '#221f48'], hi: '#fdfbff', body: '#e6e2f3', shade: '#bdb5d8', mare: '#a9a1c9' },
    moonF: { halo: ['#2a0d16', '#38121b', '#4a1820'], hi: '#ffd090', body: '#ec9a5e', shade: '#c8683e', mare: '#b45634' },
    streakN: ['#4c4680', '#26224a'], streakF: ['#b04c2a', '#4a1820'],
    farAN: { base: '#221b3a', light: '#2c2449', rim: '#7068a6', shadow: '#1c1632' },
    farAF: { base: '#3a1622', light: '#4c1d24', rim: '#a8421f', shadow: '#2e121c' },
    farBN: { base: '#16111f', light: '#1e1729', rim: '#3d3458', shadow: '#110d19' },
    farBF: { base: '#1c0a10', light: '#281015', rim: '#c04a1e', shadow: '#14070c' },
    mistN: '#2e2548', mistF: '#4c1c22',
    tentN: ['#3a3152', '#564a74'], tentF: ['#4a1c1c', '#b0501e'],
    fmastN: '#120e1a', fmastF: '#14080c',
    // the cliffs: faceted red sandstone. ramp is light → dark: [lit facet, front ×4, shadow, deep]
    cliffN: {
      ramp: ['#a8444f', '#863445', '#66243a', '#4f1c32', '#311028', '#1f061a'],
      rim: '#e6a6ac', rimSide: '#bc5c66', ledge: '#a24a56', under: null, crack: '#16050f', outline: '#1a0716',
      panel: '#66243a', panelLip: '#863445', panelSh: '#1c0716',
      pine: { trunk: '#0c060a', bark: '#26141f', hi: '#4a5878', leaf: '#232a40', dark: '#11131c' },
    },
    cliffF: {
      ramp: ['#ffa040', '#f07a2a', '#cc4c1e', '#a8381c', '#5a1814', '#300a10'],
      rim: '#7a2a1e', rimSide: '#ffb050', ledge: null, under: '#ffc060', crack: '#1c060a', outline: '#1a060a',
      panel: '#cc4c1e', panelLip: '#f07a2a', panelSh: '#5a1814', fire: true,
      pine: { trunk: '#0e0608', bark: '#2a100e', hi: '#6a2a1c', leaf: '#2c1214', dark: '#170a0c' },
    },
    archN: { stone: '#3a2232', stoneLit: '#8a7090', col: '#6a2430', colDark: '#2a121c', wall: '#3a2638', wallLit: '#5a4058', beam: '#120c16', bracket: '#7a4a52', tile: '#2a2640', tileDark: '#1c1a2e', tileLit: '#4e4a6e', eave: '#100c16', ridge: '#0e0a14', win: '#2a1418', winLit: '#ffc070', shadow: '#100c16', door: '#1a1018' },
    archF: { stone: '#2a0e12', stoneLit: '#c0501e', col: '#3a1010', colDark: '#1a080a', wall: '#2a0e12', wallLit: '#5a1c16', beam: '#0e0608', bracket: '#7a2a1a', tile: '#1e0c10', tileDark: '#140808', tileLit: '#6a2418', eave: '#0c0507', ridge: '#0a0406', win: '#3a1008', winLit: '#ffc860', shadow: '#0c0507', door: '#140608' },
    wallN: { face: '#2e1a2a', top: '#8a6a88', merlon: '#22121e', merlonLit: '#9a7a98', band: '#261622' },
    wallF: { face: '#2a0e12', top: '#c0501e', merlon: '#1a080a', merlonLit: '#e0702a', band: '#220a0e' },
    // Han louchuan, front row: night (moonlit) and burning
    shipN: {
      hull: '#2a1b27', hullDk: '#160e1a', hullLit: '#3e2a36', plank: '#1c1320', wale: '#5e1e2c', waleLit: '#94363f', rail: '#c8c0e6', oar: '#100a14', eye: '#d8d0e8', pupil: '#100a14',
      wall: '#4a1e2c', wallDk: '#2c1220', wallLit: '#7a3440', post: '#22101a', port: '#0b070e', portLit: '#f09a48', parapet: '#22161f', merlonLit: '#a8a0cc',
      shield: '#6a5444', shieldLit: '#b49a7a', shieldAlt: '#5a2028', eave: '#110c16', tile: '#2c2840', tileLit: '#5e5a84', win: '#3a1a16', winLit: '#ffb860', winHi: '#ffe4a6',
      mast: '#110b14', sail: ['#2a1e2e', '#43303e', '#604650', '#83645e', '#a88878'], sailRim: '#cfc4e6', sailWarm: '#8c5440', batten: '#180f18', rope: '#2a2234',
      chain: '#6a668e', chainHi: '#d4d0f2', chainDk: '#1a1626',
    },
    shipF: {
      hull: '#110a0e', hullDk: '#0a0508', hullLit: '#2a1010', plank: '#0a0508', wale: '#3a0e10', waleLit: '#7a2014', rail: '#ff8a3a', oar: '#0b0507', eye: '#ffd06a', pupil: '#0a0508',
      wall: '#260c10', wallDk: '#18070a', wallLit: '#7a2a16', post: '#4a1612', port: '#ffb044', portLit: '#ffd070', parapet: '#18080a', merlonLit: '#ff9a3a',
      shield: '#3a1812', shieldLit: '#e8702a', shieldAlt: '#2a0c0e', eave: '#0c0507', tile: '#1c0c10', tileLit: '#7a2a1a', win: '#3a1008', winLit: '#ffd06a', winHi: '#fff0b0',
      mast: '#0a0507', sail: ['#0b0507', '#100709', '#140a0d', '#1a0c0f', '#22100f'], sailRim: '#ff7a2a', sailWarm: null, batten: '#2a1010', rope: '#1a0a0c',
      chain: '#3a1810', chainHi: '#ff9a3a', chainDk: '#120607',
    },
    // second row, further off: a hazy silhouette in the river mist, a few lamps
    backN: {
      hull: '#2a2240', hullDk: '#2a2240', hullLit: '#2a2240', plank: '#262038', wale: '#30284a', waleLit: '#3a3256', rail: '#5a5282', oar: '#262038', eye: '#5a5282', pupil: '#262038',
      wall: '#2e2646', wallDk: '#2a2240', wallLit: '#3a3256', post: '#30284a', port: '#262038', portLit: '#c08a50', parapet: '#2a2240', merlonLit: '#4e4676',
      shield: '#30284a', shieldLit: '#3a3256', shieldAlt: '#2e2646', eave: '#262038', tile: '#2c2444', tileLit: '#3e365c', win: '#34284a', winLit: '#c8904e', winHi: '#d8a060',
      mast: '#241e36', sail: ['#2c2444', '#332a4c', '#3a3156', '#40375e', '#463e66'], sailRim: '#5c5486', sailWarm: null, batten: '#2a2240', rope: '#2a2240',
      chain: '#3e3658', chainHi: '#5e5684', chainDk: '#262038',
    },
    backF: {
      hull: '#2a1016', hullDk: '#2a1016', hullLit: '#2a1016', plank: '#221014', wale: '#3a141a', waleLit: '#4a1a1c', rail: '#d0602a', oar: '#200c10', eye: '#e07a3a', pupil: '#200c10',
      wall: '#34121a', wallDk: '#2a0e14', wallLit: '#46181c', post: '#46181c', port: '#e88a3a', portLit: '#ffb04a', parapet: '#260e14', merlonLit: '#d06a2a',
      shield: '#3a141a', shieldLit: '#a84a24', shieldAlt: '#2e1016', eave: '#200a10', tile: '#2a1016', tileLit: '#5a2018', win: '#3a1210', winLit: '#ffb04a', winHi: '#ffc860',
      mast: '#1c0a0e', sail: ['#240e13', '#2a1016', '#2e1218', '#34141a', '#3a161c'], sailRim: '#d0602a', sailWarm: null, batten: '#3a161a', rope: '#24100f',
      chain: '#2a1410', chainHi: '#c06030', chainDk: '#1a0a0c',
    },
    weiFlag: '#5a1424', weiEdge: '#c8302a',
    dragon: '#1e4a80', dragonHi: '#5a8cc0', dragonTrim: '#e0c060',
    smoke: '#1e1018', smokeLit: '#5a2420',
    reedLitN: '#4a4270', reedLitF: '#c8581e',
  };
  // flat fire bands: [min heat, colour, alpha]
  const BANDS = [[0.22, '#6e1a1a', 200], [0.32, '#a8261c', 255], [0.45, '#d8441c', 255], [0.58, '#f07a2a', 255], [0.7, '#ffb02a', 255], [0.82, '#ffe08a', 255], [0.93, '#fffbe8', 255]];
  const tri = (x) => Math.abs(((x % 2) + 2) % 2 - 1); // 0..1 triangle wave, period 2
  // the loop: calm → wind → blaze (held HOLD s once every ship burns) → fires die → dip to dark (DIP s) → calm
  const FLIP = 0.9;
  const HOLD = 7, DIP = 1.2, CALM_AGAIN = 3;
  function restart(st, t, fadeIn) {
    st.c0 = t;
    st.fadeIn = fadeIn;
    st.flipAt = CALM_AGAIN; // a longer moonlit calm on every pass after the first
    st.wind = 1;
    st.gustDone = false;
    st.gusts.length = 0;
    st.burnS = 0;
    st.heat.fill(0);
    st.embers.p.length = 0;
    st.smoke.p.length = 0;
    for (const fs of st.fireShips) fs.x = fs.x0;
  }

  /* ---------------- a Han tower-ship (louchuan), bow to the right ---------------- */
  // sun: the side the key light comes from (+1 right, -1 left). small: a far, hazy silhouette.
  function paintShip(P, G, sh, pal, sun, small) {
    const r = Math.round;
    const { x, wy, L, k } = sh;
    const D = r(7 * k), H1 = r(7 * k), H2 = r(6 * k);
    const hallPal = { stone: pal.wall, stoneLit: pal.rail, col: pal.post, colDark: pal.wallDk, wall: pal.wall, wallLit: pal.wallLit, beam: pal.eave, bracket: pal.post, tile: pal.tile, tileDark: pal.eave, tileLit: pal.tileLit, eave: pal.eave, ridge: pal.eave, win: pal.win, winLit: pal.winLit, shadow: pal.eave, door: pal.wallDk };
    const geo = { spots: [], flags: [], lanterns: [] };
    const t1x0 = x + r(L * 0.14), t1x1 = x + L - r(L * 0.2);
    const top1 = wy - D - H1;
    const t2x0 = x + r(L * 0.25), t2x1 = x + r(L * 0.67);
    const top2 = top1 - 2 - H2;
    const S = pal.sail; // sail ramp, dark → light
    const litness = (g) => (sun > 0 ? 1 - g : g); // 1 on the edge that faces the light

    // ---- masts and battened lug sails (rig layer)
    const masts = sh.flagship
      ? [[0.28, 50, 0.25, top2 - 1], [0.8, 38, 0.2, top1 - 3], [0.07, 27, 0.13, top1 - 5]]
      : [[0.28, 45, 0.23, top2 - 1], [0.8, 35, 0.19, top1 - 3]];
    const mtops = [];
    masts.forEach(([u, mh, sw0, yb], mi) => {
      const mx = x + r(L * u), yt = wy - D - r(mh * k), sw = Math.max(6, r(L * sw0));
      mtops.push([mx, yt]);
      G.rect(mx, yt - 3, 1, wy - D - yt + 3, pal.mast);
      G.px(mx, yt - 4, pal.sailRim);
      const Hs = yb - yt;
      const yard = [mx - sw * 0.72, yt - sw * 0.22];
      const leech = K.spline([yard, [mx - sw * 0.98, yt + Hs * 0.32], [mx - sw * 1.02, yt + Hs * 0.68], [mx - sw * 0.86, yb]], 6);
      const pts = [[mx + 2, yt + 1], ...leech, [mx - sw * 0.4, yb + 1], [mx + 2, yb]];
      const m = new Uint8Array(G.w * G.h);
      G.poly(pts, null, { rec: m });
      // battens fan out: steeper near the head, flat at the foot
      const n = Math.max(3, r(Hs / (small ? 3.5 : 5)));
      const bat = [];
      for (let i = 0; i <= n; i++) bat.push({ y: yt + 1 + ((Hs - 1) * i) / n, lift: (sw * 0.22 + 1) * Math.pow(1 - i / n, 1.4) });
      const by = (b, xx) => b.y - b.lift * PX.clamp((mx + 2 - xx) / sw, 0, 1.1);
      // each panel bellies out between its battens: its upper part turns up to the moon, its lower part
      // turns down into shade; the edge facing the light is brighter; the foot panel catches the deck lamps
      for (let yy = yt - r(sw * 0.3); yy <= yb + 1; yy++) for (let xx = mx - sw - 2; xx <= mx + 3; xx++) {
        if (xx < 0 || yy < 0 || xx >= G.w || yy >= G.h || !m[yy * G.w + xx]) continue;
        let i = 0;
        while (i < n && yy >= by(bat[i + 1], xx)) i++;
        const a = by(bat[i], xx), b = i < n ? by(bat[i + 1], xx) : yb + 1;
        const f = (yy - a) / Math.max(1, b - a), Lt = litness((mx + 2 - xx) / sw);
        let col;
        if (small) col = Lt < 0.3 ? S[1] : S[2];
        else {
          let kk = f < 0.34 ? 3 : f < 0.72 ? 2 : 1;
          if (Lt > 0.7) kk++;
          else if (Lt < 0.22) kk--;
          col = S[PX.clamp(kk, 0, 4)];
          if (i === n - 1 && f > 0.4 && kk <= 2 && pal.sailWarm) col = pal.sailWarm;
        }
        G.px(xx, yy, col);
      }
      for (let i = 1; i < n; i++) for (let xx = mx - sw - 2; xx <= mx + 2; xx++) G.px(xx, r(by(bat[i], xx)), pal.batten, { clip: m });
      // moon rim down the lit edge of the sail
      for (let yy = yt; yy <= yb; yy++) {
        let e = -1;
        if (sun > 0) { for (let xx = mx + 2; xx >= mx - sw - 2; xx--) if (m[yy * G.w + xx]) { e = xx; break; } }
        else for (let xx = mx - sw - 2; xx <= mx + 2; xx++) if (m[yy * G.w + xx]) { e = xx; break; }
        if (e >= 0 && (!small || (yy & 1))) G.px(sun > 0 ? Math.min(e, mx + 1) : e, yy, pal.sailRim);
      }
      // yard rim (light from above), luff spar, foot boom
      G.line(r(yard[0]), r(yard[1]), mx + 2, yt + 1, pal.sailRim);
      G.line(r(yard[0]), r(yard[1]) + 1, mx + 2, yt + 2, pal.mast);
      G.rect(mx + 2, yt + 1, 1, Hs, pal.mast);
      G.rect(mx - r(sw * 0.86), yb, r(sw * 0.86) + 3, 1, pal.batten);
      if (sun > 0 || small) for (const [lx, ly] of leech) G.px(r(lx), r(ly), small ? S[1] : pal.batten, {});
      geo.spots.push({ x0: mx - r(sw * 0.8), x1: mx, y: yb - 1, d: 0.5 + mi * 0.3 });
      if (mi < 2) geo.flags.push({ x: mx, y: yt - 3 - (mi ? 4 : 6), big: mi === 0 && sh.flagship ? 1 : 0, m: mi });
      // a signal lantern hung from the main yard
      if (mi === 0 && !small) geo.lanterns.push({ x: r(yard[0]) + 1, y: r(yard[1]) + 1, s: 1 });
    });
    if (!small) G.line(mtops[1][0], mtops[1][1], x + L + 4, wy - D - 6, pal.rope);

    // ---- hull: a curved sheer sweeping up to a high stern and an up-turned prow
    const sheer = (xx) => {
      const u = (xx - x) / L;
      return wy - D - r(13 * k * Math.pow(Math.max(0, 0.22 - u) / 0.22, 1.7) + 9 * k * Math.pow(Math.max(0, u - 0.8) / 0.2, 1.7));
    };
    const hm = new Uint8Array(P.w * P.h);
    const top = [];
    for (let xx = x - 3; xx <= x + L + 4; xx++) top.push([xx, sheer(xx)]);
    P.poly([...top, [x + L + 4, sheer(x + L + 4) + 2], [x + L - 7, wy + 1], [x + 5, wy + 1], [x - 1, wy - 3], [x - 3, sheer(x - 3) + 4]], pal.hull, { rec: hm });
    const seamY = wy - r(D * 0.45);
    for (let xx = x - 3; xx <= x + L + 4; xx++) {
      const ty = sheer(xx);
      P.px(xx, ty + 1, pal.waleLit, { clip: hm }); P.px(xx, ty + 2, pal.wale, { clip: hm });
      if (!small) {
        P.px(xx, ty + 3, pal.hullLit, { clip: hm });
        if (seamY > ty + 4) P.px(xx, seamY, pal.plank, { clip: hm });
        P.rect(xx, wy - 2, 1, 3, pal.hullDk, { clip: hm });
      }
      P.px(xx, ty, pal.rail, { clip: hm });
    }
    // end planes: stern transom and bow cheek turned from the light, with a lit edge where they meet the side
    P.poly([[x - 4, sheer(x - 3)], [x + 1, sheer(x + 1) + 1], [x + 2, wy - 2], [x - 1, wy - 3]], pal.hullDk, { clip: hm });
    P.poly([[x + L + 5, sheer(x + L + 4) + 1], [x + L + 1, sheer(x + L + 1) + 3], [x + L - 5, wy + 1], [x + L - 2, wy + 1]], pal.hullDk, { clip: hm });
    if (!small) {
      P.line(x + 2, sheer(x + 2) + 2, x + 3, wy - 2, pal.hullLit, { clip: hm });
      P.line(x + L + 1, sheer(x + L + 1) + 3, x + L - 4, wy, pal.hullLit, { clip: hm });
      // painted bow eye and oars dipping into the river
      const ey = sheer(x + L - 4) + 4;
      P.rect(x + L - 5, ey, 3, 2, pal.eye); P.px(x + L - 4, ey, pal.pupil); P.px(x + L - 4, ey + 1, pal.pupil);
      for (let ox = x + 13; ox < x + L - 11; ox += 3) {
        P.px(ox, wy - 3, pal.port);
        P.line(ox, wy - 2, ox - 2, wy + 1, pal.oar);
      }
      // stern gallery: a little roofed cabin on the high poop, its window lit
      const sy = sheer(x + 3);
      P.rect(x, sy - 4, 7, 4, pal.wall); P.rect(x + 1, sy - 3, 2, 2, pal.winLit); P.px(x + 1, sy - 3, pal.winHi); P.rect(x + 4, sy - 3, 2, 2, pal.win);
      P.rect(x - 1, sy - 5, 9, 1, pal.eave); P.rect(x, sy - 6, 7, 1, pal.tile); P.rect(x + 1, sy - 6, 5, 1, pal.tileLit); P.px(x - 2, sy - 6, pal.eave); P.px(x + 8, sy - 6, pal.eave);
    }
    P.px(x + L + 5, sheer(x + L + 4) - 1, pal.rail);
    // stern and bow lantern posts
    const ly = sheer(x - 2) - 5;
    P.rect(x - 3, ly, 1, 5, pal.mast);
    geo.lanterns.push({ x: x - 3, y: ly + 1 });
    if (!small) {
      const by2 = sheer(x + L + 2) - 4;
      P.rect(x + L + 2, by2, 1, 4, pal.mast);
      geo.lanterns.push({ x: x + L + 2, y: by2 + 1 });
    }

    // ---- first storey: lacquered battlemented deck-house with arrow ports (some lamplit)
    P.rect(t1x0, top1, t1x1 - t1x0, H1, pal.wall);
    P.rect(t1x0, top1, t1x1 - t1x0, 1, pal.wallLit);
    P.rect(t1x0, top1 + H1 - 2, t1x1 - t1x0, 2, pal.wallDk);
    for (let px = t1x0; px <= t1x1; px += 5) P.rect(px, top1, 1, H1, pal.post);
    if (!small) for (let px = t1x0 + 2, j = 0; px < t1x1 - 1; px += 5, j++) {
      const lit = (j * 7 + (x >> 2)) % 3 !== 0;
      P.rect(px, top1 + 2, 2, 2, lit ? pal.portLit : pal.port);
      if (lit) P.px(px, top1 + 2, pal.winHi);
    }
    P.rect(t1x0 - 1, top1 - 1, t1x1 - t1x0 + 2, 1, pal.parapet);
    for (let q = t1x0 - 1; q <= t1x1; q += 2) P.px(q, top1 - 2, pal.merlonLit);
    // ---- second storey: lattice windows glowing under a skirt eave
    P.rect(t2x0, top2, t2x1 - t2x0, H2, pal.wall);
    P.rect(t2x0, top2 + H2 - 1, t2x1 - t2x0, 1, pal.wallDk);
    for (let px = t2x0; px <= t2x1; px += 4) P.rect(px, top2, 1, H2, pal.post);
    for (let px = t2x0 + 1, j = 0; px < t2x1 - 1; px += 4, j++) {
      const lit = !small || j % 2 === 0;
      const dim = !small && (j * 5 + (x >> 3)) % 4 === 0;
      for (let yy = top2 + 1; yy < top2 + H2 - 1; yy++) P.rect(px, yy, 3, 1, lit && !dim ? pal.winLit : pal.win);
      if (lit && !dim && !small) { P.rect(px, top2 + 1, 3, 1, pal.winHi); P.rect(px, top2 + H2 - 2, 3, 1, pal.portLit); }
    }
    P.rect(t2x0 - 2, top2 - 1, t2x1 - t2x0 + 4, 1, pal.eave);
    P.rect(t2x0 - 1, top2 - 2, t2x1 - t2x0 + 2, 1, pal.tile);
    for (let q = t2x0 - 1; q <= t2x1; q += 2) P.px(q, top2 - 2, pal.tileLit);
    P.px(t2x0 - 3, top2 - 2, pal.eave); P.px(t2x1 + 2, top2 - 2, pal.eave);
    // ---- command pavilion on top (a Han hall from the kit)
    const pw = sh.flagship ? 15 : small ? 7 : 11;
    const hh = K.hall(P, x + r(L * 0.47), top2 - 2, { w: pw, wallH: sh.flagship ? 5 : small ? 2 : 4, roofH: sh.flagship ? 5 : small ? 3 : 4, pal: hallPal, sun, bays: 3, door: false, noBase: true });
    if (sh.flagship) K.tower(P, x + r(L * 0.12), top1 - 1, { w: 7, tiers: 2, pal: hallPal, sun, door: false, noBase: true });
    // ---- shields along the bulwark, moonlit on top
    if (!small) for (let q = x + r(L * 0.1); q < x + L - r(L * 0.14); q += 3) {
      const qy = sheer(q) - 2;
      P.rect(q, qy, 2, 2, (q / 3) % 2 < 1 ? pal.shield : pal.shieldAlt);
      P.px(q + (sun > 0 ? 1 : 0), qy, pal.shieldLit);
    }
    else P.rect(x + 2, wy - D - 1, L - 6, 1, pal.parapet);
    geo.spots.unshift({ x0: x + 1, x1: x + L - 2, y: wy - D - 3, d: 0 }, { x0: t1x0, x1: t1x1, y: top1 - 3, d: 0.25 });
    geo.spots.push({ x0: t2x0, x1: t2x1, y: hh.top, d: 0.9 });
    geo.x0 = x - 6; geo.x1 = x + L + 6;
    return geo;
  }

  /** an iron chain sagging between two points: ring and bar links, moonlit along the top */
  function chain(P, xa, ya, xb, yb, sag, pal) {
    const n = Math.max(2, Math.round(Math.abs(xb - xa)));
    for (let j = 0; j <= n; j++) {
      const t = j / n;
      const x = Math.round(PX.lerp(xa, xb, t)), y = Math.round(PX.lerp(ya, yb, t) + sag * 4 * t * (1 - t));
      const ph = j % 3;
      if (ph === 0) { P.px(x, y - 1, pal.chainHi); P.px(x, y + 1, pal.chainDk); }
      else if (ph === 1) { P.px(x, y, pal.chainHi); P.px(x, y + 1, pal.chainDk); }
      else P.px(x, y, pal.chain);
    }
    // ring-bolts where the chain is made fast
    for (const [bx, byy] of [[xa, ya], [xb, yb]]) { P.rect(Math.round(bx), Math.round(byy) - 1, 2, 2, pal.chain); P.px(Math.round(bx), Math.round(byy) - 1, pal.chainHi); }
  }

  PX.define('redcliffs', {
    prewarm: 12,
    pixelH: 210, minW: 190, seed: 208, usesGlyphs: true,
    build(s) {
      const { w, h, st } = s;
      const r = Math.round;
      const tall = h > w;
      const hz = r(h * (tall ? 0.48 : 0.55));
      st.hz = hz;
      st.tall = tall;
      // the fixed site nav covers the top 64 CSS px; when the finale card is in view the scene's top is also
      // scrolled off by up to ~100 CSS px, so keep the moon and the carving below both
      const hidden = typeof innerHeight === 'number' ? PX.clamp((s.ch || 0) - innerHeight, 0, 100) : 0;
      st.safe = Math.ceil((64 + hidden) / s.scale) + 4;

      /* ---------- sky: night and fire-lit, flat bands ---------- */
      const skyN = new K.Painter(w, hz + 1), skyF = new K.Painter(w, hz + 1);
      K.skyBands(skyN, 0, hz + 1, C.skyN, { curve: 0.9 });
      K.skyBands(skyF, 0, hz + 1, C.skyF, { curve: 0.8 });
      st.skyN = skyN.canvas(); st.skyF = skyF.canvas();

      // the moon — a designed disc with flat halo rings
      const mr = tall ? 10 : 8;
      st.moon = { x: r(w * (tall ? 0.4 : 0.43)), y: Math.max(r(tall ? hz * 0.4 : hz * 0.3), st.safe + mr + 3), r: mr };
      const mkMoon = (pal) => {
        const S = (mr + 18) * 2, c = S / 2;
        const p = new K.Painter(S, S);
        p.circle(c, c, mr + 17, pal.halo[0]);
        p.circle(c, c, mr + 10, pal.halo[1]);
        p.circle(c, c, mr + 4, pal.halo[2]);
        const m = new Uint8Array(S * S);
        p.circle(c, c, mr, pal.hi, { rec: m });
        p.circle(c + 1, c + 1, mr, pal.body, { clip: m });
        p.circle(c + 3, c + 3, mr * 0.95, pal.shade, { clip: m });
        p.circle(c + 1, c + 1, mr * 0.78, pal.body, { clip: m });
        [[-2.5, -1.5, 3.2, 2.2], [-0.5, 0.5, 2, 1.6], [3, 1.5, 1.6, 2.4], [0.5, 4.5, 1.4, 0.9]].forEach(([dx, dy, rx, ry]) => p.ellipse(c + dx * mr / 8, c + dy * mr / 8, rx * mr / 8, ry * mr / 8, pal.mare, { clip: m }));
        return p.canvas();
      };
      st.moonN = mkMoon(C.moonN); st.moonF = mkMoon(C.moonF);
      // long stratus streaks drifting across the moon
      const R = PX.rng(208);
      const mkStreak = (len, pal) => {
        const p = new K.Painter(len + 4, 5);
        // three stacked runs, each shorter: a tapered wisp lit on top
        p.rect(2 + r(len * 0.18), 1, r(len * 0.5), 1, pal[0]);
        p.rect(2, 2, len, 1, pal[1]);
        p.rect(2 + r(len * 0.06), 2, r(len * 0.62), 1, pal[0]);
        p.rect(2 + r(len * 0.3), 3, r(len * 0.55), 1, pal[1]);
        return p.canvas();
      };
      st.streaks = [[0.9, 7, 64], [-0.6, 13, 44], [0.2, -16, 36], [1.6, 22, 52], [-1.4, -6, 30]].map(([fx, dy, len], i) => ({
        n: mkStreak(len, C.streakN), f: mkStreak(len, C.streakF), x: st.moon.x + fx * 50 - len / 2, y: st.moon.y + dy, v: 1 + (i % 3) * 0.6,
      }));
      // stars: hand-sparse, a few bright four-pointed ones, none inside the halo
      st.stars = [];
      for (let i = 0; i < w * 0.3; i++) {
        const x = r(R() * w), y = r(Math.pow(R(), 1.4) * hz * 0.7);
        if (Math.hypot(x - st.moon.x, y - st.moon.y) < mr + 22) continue;
        st.stars.push({ x, y, p: R() * 9, big: R() < 0.12 });
      }

      /* ---------- the north bank: hazy hills, Cao Cao's camp, a forest of masts ---------- */
      const farA = [[0.03, 28, 30], [0.15, 38, 26, 1.9], [0.29, 24, 34], [0.42, 33, 28], [0.56, 22, 36], [0.7, 31, 30], [0.84, 42, 30, 2], [0.98, 30, 30]];
      const farB = [[-0.02, 12, 34], [0.13, 16, 28], [0.3, 10, 36], [0.47, 17, 30], [0.64, 12, 36], [0.8, 18, 30], [0.97, 11, 34]];
      st.campFires = [];
      const paintFar = (pa, pb, mist, tent, fmast, fire) => {
        const p = new K.Painter(w, hz + 2);
        const am = K.range(p, farA.map(([f, H, hw, pp = 1.6]) => [w * f, H, hw, pp]), hz, pa, -1, { seed: 3, band: 6 });
        const topA = (x) => { x = PX.clamp(r(x), 0, w - 1); for (let y = 0; y < hz + 2; y++) if (am[y * w + x]) return y; return hz; };
        const RA = PX.rng(31);
        // Cao Cao's camp spreads over the hills: rows of fires on the slopes
        for (let x = 3; x < w - 3; x += 2 + r(RA() * 5)) {
          const ty = topA(x);
          if (ty > hz - 8) { RA(); RA(); continue; }
          const y = ty + 3 + r(RA() * Math.min(14, hz - 12 - ty));
          if (!fire) st.campFires.push({ x, y, p: RA() * 6, dim: 1 });
          else RA();
        }
        for (const f of [0.15, 0.84]) {
          const tx = r(w * f), ty = topA(tx);
          K.tower(p, tx, ty + 2, { w: 5, tiers: 2, pal: fire ? C.archF : C.archN, sun: -1, door: false, noBase: true, taper: 0.8 });
        }
        K.mistBand(p, hz - 13, hz + 2, mist, { a: 2, f: 0.05 });
        const bm = K.range(p, farB.map(([f, H, hw]) => [w * f, H, hw, 1.4]), hz, pb, -1, { seed: 4, band: 4 });
        const topB = (x) => { x = PX.clamp(r(x), 0, w - 1); for (let y = 0; y < hz + 2; y++) if (bm[y * w + x]) return y; return hz; };
        const RR = PX.rng(77);
        // tents in rows on the bank, palisade, two watchtowers
        for (let x = 4; x < w - 4; x += 3 + r(RR() * 4)) {
          const y = topB(x);
          if (y > hz - 4 || RR() < 0.3) continue;
          p.poly([[x - 1.5, y + 3], [x + 0.5, y], [x + 2.5, y + 3]], tent[0]);
          p.poly([[x + 0.5, y], [x + 2.5, y + 3], [x + 0.5, y + 3]], tent[1]);
          if (!fire && RR() < 0.5) st.campFires.push({ x: x + 3, y: y + 2, p: RR() * 6 });
          else RR();
        }
        for (const f of [0.22, 0.6]) {
          const tx = r(w * f), ty = topB(tx);
          K.tower(p, tx, ty + 1, { w: 5, tiers: 2, pal: fire ? C.archF : C.archN, sun: -1, door: false, noBase: true, taper: 0.8 });
          if (!fire) st.campFires.push({ x: tx, y: ty - 3, p: 2, tower: 1 });
        }
        // a forest of distant masts: the rest of the fleet, miles of it
        for (let x = 2; x < w; x += 4 + r(RR() * 5)) {
          const mh = 9 + r(RR() * 9);
          p.rect(x, hz - mh, 1, mh, fmast);
          if (RR() < 0.6) p.rect(x - 2, hz - mh + 2, 2, r(mh * 0.45), fmast);
          p.rect(x - 3, hz - 2, 8, 2, fmast);
        }
        return p.canvas();
      };
      st.farN = paintFar(C.farAN, C.farBN, C.mistN, C.tentN, C.fmastN, false);
      st.farF = paintFar(C.farAF, C.farBF, C.mistF, C.tentF, C.fmastF, true);

      /* ---------- the Red Cliffs: a faceted mass, moonlit and fire-lit ---------- */
      const cw = r(PX.clamp(w * 0.3 + 10, 66, 150));
      const X0 = w - cw, Y0 = Math.max(r(tall ? h * 0.17 : h * 0.1), st.safe);
      st.X0 = X0; st.cw = cw;
      const U = (u) => X0 + u * cw, V = (v) => Y0 + v * (hz + 1 - Y0);
      const map = (pts) => pts.map(([u, v]) => [U(u), V(v)]);
      const B12 = [[0.27, 0.12], [0.3, 0.2], [0.29, 0.34], [0.34, 0.46], [0.31, 0.6], [0.29, 0.72], [0.33, 0.84], [0.3, 1.02]];
      const B23 = [[0.63, 0.1], [0.61, 0.24], [0.65, 0.4], [0.62, 0.56], [0.6, 0.72], [0.64, 0.84], [0.62, 1.02]];
      // each pillar: outline, strata (bottom v of each block), vertical joints (u), a shade offset, fissures
      const pillars = [
        { // back pillar, set furthest in, stepping down to the right then rising at the edge
          pts: [[0.63, 0.1], [0.7, 0.06], [0.77, 0.09], [0.82, 0.16], [0.9, 0.13], [0.97, 0.05], [1.2, 0.07], [1.2, 1.02], ...B23.slice().reverse().slice(0, -1)],
          blocks: [0.27, 0.5, 0.71, 1.02], seams: [0.77, 0.92, 1.06], shade: 1,
          cracks: [[[0.85, 0.2], [0.83, 0.33], [0.86, 0.48]], [[0.94, 0.58], [0.92, 0.76], [0.95, 0.98]]],
        },
        { // middle pillar: the tallest, carrying the carved face
          pts: [[0.27, 0.12], [0.31, 0.06], [0.36, 0.05], [0.41, -0.02], [0.45, 0.0], [0.5, 0.04], [0.56, 0.03], [0.6, 0.08], [0.63, 0.1], ...B23.slice(1), ...B12.slice(1).reverse()],
          blocks: [0.66, 0.84, 1.02], seams: [0.47], seamFrom: 0.64, shade: 0,
          cracks: [[[0.57, 0.66], [0.55, 0.84], [0.57, 1.0]]],
        },
        { // front buttress with an overhanging brow, stepping down into the river
          pts: [[-0.02, 0.17], [0.05, 0.11], [0.13, 0.09], [0.21, 0.1], [0.27, 0.12], ...B12.slice(1), [-0.13, 1.02], [-0.11, 0.95], [-0.04, 0.91], [-0.02, 0.84], [-0.06, 0.72], [0.0, 0.6], [0.04, 0.46], [0.0, 0.34], [0.03, 0.24]],
          blocks: [0.33, 0.58, 0.8, 1.02], seams: [0.09, 0.2], shade: 0,
          cracks: [[[0.17, 0.14], [0.16, 0.26], [0.19, 0.4]], [[0.21, 0.63], [0.19, 0.76], [0.21, 0.9]]],
        },
      ];
      const gsize = tall ? 14 : 16;
      st.glyphN = PX.glyph('赤壁', { size: gsize, vertical: true, color: '#a8303a', gap: 2 });
      st.glyphLip = PX.glyph('赤壁', { size: gsize, vertical: true, color: '#d88a96', gap: 2 });
      st.glyphSh = PX.glyph('赤壁', { size: gsize, vertical: true, color: '#1a0612', gap: 2 });
      st.glyphF = PX.glyph('赤壁', { size: gsize, vertical: true, color: '#ffbe5a', shadow: '#5a1410', gap: 2 });
      st.glyphPos = { x: r(U(0.46) - st.glyphN.width / 2 + 1), y: Math.max(r(V(tall ? 0.13 : 0.11)), st.safe + 3) };
      const gp = st.glyphPos, gw = st.glyphN.width, gh = st.glyphN.height;
      const paintCliff = (pal) => {
        const P = new K.Painter(w, hz + 2);
        const d = P.buf.d;
        const all = new Uint8Array(P.w * P.h);
        const ramp = pal.ramp, last = ramp.length - 1;
        const tone = (i) => ramp[PX.clamp(i, 0, last)];
        const vOf = (y) => (y - Y0) / (hz + 1 - Y0);
        pillars.forEach((pl, pi) => {
          const m = new Uint8Array(P.w * P.h);
          P.poly(map(pl.pts), null, { rec: m });
          const RS = PX.rng(31 + pi * 17);
          const lv = [Math.min(...pl.pts.map((p) => p[1])), ...pl.blocks];
          // joints kink at every ledge: a straight segment per block
          const seams = pl.seams.map((u) => lv.map(() => u + (RS() - 0.5) * 0.035));
          const nCol = seams.length + 1;
          const cdv = [], quad = [];
          for (let c = 0; c < nCol; c++) {
            cdv.push(c === 0 ? 0 : (RS() - 0.5) * 0.04);
            quad.push(pl.blocks.map(() => { const fl = RS() < 0.5, a = 0.06 + RS() * 0.08, z = 0.2 + RS() * 0.16; return { lt: fl ? z : a, lb: fl ? a : z, st: 0.2 + RS() * 0.14, sb: 0.26 + RS() * 0.16, lip: RS() < 0.55, t: 1 + (RS() < 0.45 ? 1 : 0) + (c === nCol - 1 && pi === 0 ? 1 : 0) }; }));
          }
          const seamX = (sj, v) => {
            const L = seams[sj];
            let j = 0;
            while (j < lv.length - 2 && v > lv[j + 1]) j++;
            const f = PX.clamp((v - lv[j]) / Math.max(0.001, lv[j + 1] - lv[j]), 0, 1);
            return U(PX.lerp(L[j], L[j + 1], f));
          };
          for (let y = 0; y < P.h; y++) {
            let rx0 = -1, rx1 = -1;
            for (let x = 0; x < P.w; x++) if (m[y * P.w + x]) { if (rx0 < 0) rx0 = x; rx1 = x; }
            if (rx0 < 0) continue;
            const v = vOf(y);
            const jointed = !(pl.seamFrom && v < pl.seamFrom);
            const sx = jointed ? seams.map((_, sj) => seamX(sj, v)) : [];
            // light falls more steeply on the upper cliff; the foot sinks into shadow (night) or blazes (fire)
            const vs = pal.fire ? (v > 0.62 ? -1 : v < 0.3 ? 1 : 0) : v > 0.84 ? 1 : 0;
            for (let x = rx0; x <= rx1; x++) {
              const i = y * P.w + x;
              if (!m[i]) continue;
              let c = 0;
              while (c < sx.length && x >= sx[c]) c++;
              const xl = c === 0 ? rx0 : Math.max(rx0, sx[c - 1]), xr = c === sx.length ? rx1 : Math.min(rx1, sx[c]);
              const vv = v - cdv[c];
              let b = 0;
              while (b < pl.blocks.length - 1 && vv > pl.blocks[b]) b++;
              const yt = V((b ? pl.blocks[b - 1] : lv[0]) + cdv[c]), yb = V(pl.blocks[b] + cdv[c]);
              const g = PX.clamp((y - yt) / Math.max(1, yb - yt), 0, 1);
              const q = quad[c][b];
              const f = (x - xl) / Math.max(1, xr - xl);
              // three planes per buttress: lit (faces the moon), front, turned away; each block's foot a step darker
              const sh = pl.shade + vs + (g > 0.7 ? 1 : 0);
              const litW = jointed ? PX.lerp(q.lt, q.lb, g) : 0.14 + 0.08 * g, shW = jointed ? PX.lerp(q.st, q.sb, g) : 0.22;
              const plane = f < litW ? 0 : f > 1 - shW ? 4 : 2;
              let col = tone(plane + sh);
              // the arris between the lit and the front plane catches a line of light
              if (plane === 0 && jointed && (x + 1 - xl) / Math.max(1, xr - xl) >= litW && g < 0.85) col = pal.rimSide;
              // strata: some blocks carry a lit lip along their top edge (the underside, under fire)
              const ry = y - Math.round(yt), rb = Math.round(yb) - y;
              if (q.lip && b > 0 && ry === 0 && plane < 4) col = pal.ledge || tone(plane + sh + 2);
              else if (q.lip && pal.under && b < pl.blocks.length - 1 && rb === 1 && plane < 4) col = pal.under;
              d[i] = P.c(col);
            }
          }
          // joints: dark cracks down the seams (broken, not ruled)
          seams.forEach((L, sj) => {
            for (let b = 0; b + 1 < lv.length; b++) {
              if (RS() < 0.3) continue;
              const v0 = Math.max(lv[b], pl.seamFrom || 0), v1 = lv[b + 1];
              if (v1 <= v0) continue;
              for (let y = r(V(v0)) + 2; y < r(V(v1)) - 1; y++) P.px(r(seamX(sj, vOf(y))) - 1, y, pal.crack, { clip: m });
            }
          });
          // fissures: a dark groove with a lit far wall
          for (const ck of pl.cracks) {
            const cp = map(ck);
            for (let i = 0; i + 1 < cp.length; i++) {
              P.line(cp[i][0] + 1, cp[i][1], cp[i + 1][0] + 1, cp[i + 1][1], tone(0), { clip: m });
              P.line(cp[i][0], cp[i][1], cp[i + 1][0], cp[i + 1][1], pal.crack, { clip: m });
            }
          }
          // moonlit rims along the top and the moon-facing side; a dark outline on the far side
          const E = (x, y) => x < 0 || y < 0 || x >= P.w || y >= P.h || !m[y * P.w + x];
          const rims = [];
          for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) {
            if (!m[y * P.w + x]) continue;
            if (E(x, y - 1)) rims.push([x, y, pal.rim], [x, y + 1, pal.ledge || tone(3)]);
            else if (E(x - 1, y) && vOf(y) < 0.97 && pi > 0) rims.push([x, y, pal.rimSide]);
            else if (E(x + 1, y) && x < P.w - 1) rims.push([x, y, pal.outline]);
          }
          for (const [x, y, c] of rims) if (m[y * P.w + x]) d[y * P.w + x] = P.c(c);
          for (let i = 0; i < m.length; i++) if (m[i]) all[i] = 1;
        });
        // the dressed face of the carving: a recessed panel, its upper-left lip in shadow, lower-right wall lit
        const px0 = gp.x - 2, py0 = gp.y - 2, pw = gw + 4, ph = gh + 3;
        P.rect(px0, py0, pw, ph, pal.panel, { clip: all });
        P.rect(px0, py0, pw, 1, pal.panelSh, { clip: all }); P.rect(px0, py0, 1, ph, pal.panelSh, { clip: all });
        P.rect(px0 + 1, py0 + 1, pw - 1, 1, tone(3), { clip: all });
        P.rect(px0, py0 + ph, pw + 1, 1, pal.panelLip, { clip: all }); P.rect(px0 + pw, py0, 1, ph + 1, pal.panelLip, { clip: all });
        const topAt = (x) => { x = PX.clamp(r(x), 0, w - 1); for (let y = 0; y < P.h; y++) if (all[y * w + x]) return y; return hz; };
        // boulders at the foot, layered crescents lit from the left
        [[-0.16, 0.985, 5, 3], [-0.06, 0.995, 4, 2.5], [0.36, 0.995, 3, 2]].forEach(([u, v, rx, ry]) => {
          const bx = U(u), by = V(v);
          P.ellipse(bx, by, rx, ry, tone(0));
          P.ellipse(bx + 1, by + 0.5, rx - 0.5, ry, tone(2));
          P.ellipse(bx + 2, by + 1.5, rx - 1.5, ry - 0.5, tone(4));
        });
        return { P, all, topAt };
      };
      const finishCliff = (cl, pal, arch, wallPal) => {
        const { P, topAt } = cl;
        // a watch-post of the allies on the back summit: rampart, tower
        const tx = r(U(0.8)), ty = topAt(tx);
        K.wall(P, U(0.68), U(0.96), (x) => Math.max(topAt(x), ty - 1), 3, wallPal);
        const tw = K.tower(P, tx, ty, { w: 7, tiers: 2, pal: arch, sun: -1, door: false, noBase: true });
        // pines clinging to the brow, leaning out over the river
        [[0.07, 14, 3, -1.1], [0.2, 10, 5, -0.5], [0.99, 13, 6, -0.4]].forEach(([u, sz, sd, ln]) => K.pine(P, r(U(u)), topAt(U(u)) + 2, tall ? sz + 3 : sz, sd, pal.pine, { lean: ln, sun: -1 }));
        return { cv: P.canvas(), tower: { x: tx, y: tw.top } };
      };
      const cN = finishCliff(paintCliff(C.cliffN), C.cliffN, C.archN, C.wallN), cF = finishCliff(paintCliff(C.cliffF), C.cliffF, C.archF, C.wallF);
      st.cliffN = cN.cv; st.cliffF = cF.cv; st.wuTower = cN.tower;

      /* ---------- the chained fleet ---------- */
      const fleetEnd = X0 - r(cw * 0.13) - 5;
      const gap = w > 420 ? 16 : 14;
      const L0 = PX.clamp(r(w * 0.25), 58, 84);
      const n = Math.max(2, r((fleetEnd + L0 * 0.3 + 11) / (L0 + 11)));
      const L = Math.max(54, Math.floor((fleetEnd + L0 * 0.3 - (n - 1) * gap) / n));
      const xs = fleetEnd - n * L - (n - 1) * gap;
      const k = PX.clamp((L / 60) * (tall ? 1.3 : 1), 1, 1.35);
      st.ships = [];
      for (let i = 0; i < n; i++) st.ships.push({ x: xs + i * (L + gap), wy: hz, L, k, flagship: i === Math.floor(n / 2) });
      st.fleetR = xs + n * (L + gap) - gap;
      // the second row, further off, sitting in the gaps
      st.back = [];
      const Lb = r(L * 0.6);
      for (let i = 0; i <= n; i++) {
        const cx = xs + i * (L + gap) - gap / 2 - (i === n ? 4 : 0);
        if (cx - Lb / 2 > X0 - 4) continue;
        st.back.push({ x: r(cx - Lb / 2), wy: hz - 2, L: Lb, k: k * 0.62 });
      }
      const mkLayer = () => new K.Painter(w, hz + 2);
      const fleetN = mkLayer(), fleetF = mkLayer(), rigN = mkLayer(), rigF = mkLayer(), backN = mkLayer(), backF = mkLayer();
      st.back.forEach((sh) => {
        const g = paintShip(backN, backN, sh, C.backN, -1, true);
        paintShip(backF, backF, sh, C.backF, 1, true);
        Object.assign(sh, g);
      });
      st.ships.forEach((sh) => {
        const sun = sh.x + sh.L / 2 < st.moon.x ? 1 : -1;
        const g = paintShip(fleetN, rigN, sh, C.shipN, sun, false);
        paintShip(fleetF, rigF, sh, C.shipF, 1, false);
        Object.assign(sh, g);
      });
      // iron chains and boarding planks, bow to stern
      for (let i = 0; i + 1 < st.ships.length; i++) {
        const a = st.ships[i], b = st.ships[i + 1];
        const D = r(7 * k);
        for (const [P, pal] of [[fleetN, C.shipN], [fleetF, C.shipF]]) {
          chain(P, a.x + a.L + 3, hz - D - 4, b.x - 2, hz - D - 4, 4, pal);
          chain(P, a.x + a.L - 1, hz - 3, b.x + 1, hz - 3, 2, pal);
        }
      }
      for (let i = 0; i + 1 < st.back.length; i++) {
        const a = st.back[i], b = st.back[i + 1];
        for (const [P, pal] of [[backN, C.backN], [backF, C.backF]]) chain(P, a.x + a.L + 1, a.wy - 4, b.x, b.wy - 5, 4, pal);
      }
      st.fleetN = fleetN.canvas(); st.fleetF = fleetF.canvas();
      st.rigN = rigN.canvas(); st.rigF = rigF.canvas();
      st.backN = backN.canvas(); st.backF = backF.canvas();

      /* ---------- fire: full-resolution heat buffer over the fleet band ---------- */
      st.fy0 = Math.max(0, hz - r(h * (tall ? 0.3 : 0.46)));
      st.fw = w;
      st.fh = hz + 6 - st.fy0;
      st.heat = new Uint8Array(st.fw * st.fh);
      st.fireImg = new ImageData(st.fw, st.fh);
      st.fire32 = new Uint32Array(st.fireImg.data.buffer);
      st.fireCv = PX.canvas(st.fw, st.fh);
      st.MAX = 30;
      st.pal = [];
      for (let i = 0; i <= st.MAX; i++) {
        let c = 0;
        for (const [min, col, a] of BANDS) if (i >= min * st.MAX) c = PX.pack(col, a);
        st.pal.push(c);
      }
      st.acc = 0;

      /* ---------- Huang Gai's fire ships: brushwood under oiled cloth, blue-dragon banners ---------- */
      const mkFS = (q) => {
        const fs = new K.Painter(32, 22);
        // a battened lug sail bellied by the wind (they sail leftward), moon-rimmed on its leading edge
        const sm = new Uint8Array(32 * 22);
        fs.poly([[19, 3], [27, 1], [29.5, 7], [28.5, 13], [19, 13]], q.sail[1], { rec: sm });
        for (let y = 3; y < 13; y++) {
          const f = ((y - 3) % 3) / 3;
          fs.rect(19, y, 11, 1, f < 0.34 ? q.sail[2] : f > 0.66 ? q.sail[0] : q.sail[1], { clip: sm });
        }
        for (let y = 6; y < 13; y += 3) fs.rect(19, y, 11, 1, q.batten, { clip: sm });
        fs.rect(27, 1, 3, 13, q.sail[0], { clip: sm });
        fs.line(19, 3, 27, 1, q.rim);
        fs.rect(19, 0, 1, 16, q.mast);
        // the cargo: brushwood and reeds soaked in oil, lashed under cloth in rounded bales
        [[8, 14, 4.6, 3], [14, 13, 4.8, 3.6], [21, 14, 4, 2.8]].forEach(([bx, by, rx, ry]) => {
          fs.ellipse(bx, by, rx, ry, q.cloth[0]);
          fs.ellipse(bx + 0.8, by + 0.8, rx, ry, q.cloth[1]);
          fs.ellipse(bx + 1.6, by + 1.6, rx - 1, ry - 1, q.cloth[2]);
        });
        for (const cx of [6, 10, 14, 18, 22]) fs.rect(cx, 11, 1, 5, q.cord);
        // brushwood ends bristling out of the bales
        [[3, 12, 1, -1], [4, 11, 0, -1], [11, 10, 0, -1], [17, 10, 1, -1], [24, 12, 1, -1], [25, 13, 1, 0]].forEach(([tx, ty, dx, dy]) => { fs.px(tx, ty, q.twig); fs.px(tx + dx, ty + dy, q.twig); });
        // hull with a dragon-head ram at the bow
        fs.poly([[5, 21], [26, 21], [30, 17], [30, 15], [4, 15], [2, 13], [3, 17]], q.hull);
        fs.poly([[1, 14], [0, 11], [2, 9], [5, 10], [6, 13], [4, 15]], q.hull);
        fs.px(2, 9, q.rim); fs.px(3, 9, q.rim);
        fs.px(2, 10, q.eye); fs.px(0, 12, q.tongue);
        fs.rect(4, 15, 26, 1, q.rail);
        fs.rect(6, 18, 21, 1, q.plank);
        return fs.canvas();
      };
      st.fsN = mkFS({ sail: ['#4a3a44', '#6a5458', '#8e7468'], rim: '#d6ccec', batten: '#211720', mast: '#16101a', cloth: ['#6a6080', '#3e3448', '#2a2232'], twig: '#9a7a4a', cord: '#16101a', hull: '#1c1420', rail: '#8a82a8', plank: '#120c16', eye: '#e0c060', tongue: '#b8302a' });
      st.fsF = mkFS({ sail: ['#140809', '#1a0c0e', '#2a1210'], rim: '#ff8a3a', batten: '#3a1410', mast: '#0e0608', cloth: ['#ffd070', '#f07a2a', '#8a2414'], twig: '#ffe08a', cord: '#3a0e0a', hull: '#140a0e', rail: '#ff8a3a', plank: '#0a0507', eye: '#ffd06a', tongue: '#ff8a3a' });
      st.fireShips = [];
      for (let i = 0; i < 3; i++) st.fireShips.push({ x: X0 + cw * (0.2 + i * 0.32), y: hz + 4 + i * 3, p: R() * 6, stop: st.fleetR + 4 + i * 11 });
      for (const fs of st.fireShips) fs.x0 = fs.x;

      // ignition order: right to left, after the wind turns
      const order = st.ships.map((sh, i) => i).sort((a, b) => st.ships[b].x - st.ships[a].x);
      order.forEach((idx, rank) => (st.ships[idx].ignAt = 0.7 + rank * 0.75));
      st.back.forEach((b) => {
        let best = st.ships[0];
        for (const sh of st.ships) if (Math.abs(sh.x + sh.L / 2 - (b.x + b.L / 2)) < Math.abs(best.x + best.L / 2 - (b.x + b.L / 2))) best = sh;
        b.ignAt = best.ignAt + 0.6;
      });
      st.flipAt = FLIP; // seconds after the painting comes into view before the south-east wind arises
      // seconds after the wind turns until every ship is fully alight
      st.blazeAt = Math.max(...st.ships.map((sh) => sh.ignAt), ...st.back.map((b) => b.ignAt)) + 1.4;
      st.c0 = 0; // start of the current pass, in scene time
      st.wind = 1;

      st.embers = new PX.Particles(200);
      st.smoke = new PX.Particles(90);
      st.gusts = [];
      st.crows = [0, 1, 2, 3, 4].map((i) => ({ a: i * 1.25, rr: 1 + (i % 2) * 0.35, f: i * 0.7 }));

      /* ---------- the near bank: a dark shore and reed beds framing the corners ---------- */
      st.groundCss = PX.rgb(s.ground);
      const gc = '#' + s.ground.map((v) => v.toString(16).padStart(2, '0')).join('');
      const fg = new K.Painter(w, h);
      const bank = (side) => {
        const e = side < 0 ? 0 : w;
        const reach = w * (tall ? 0.42 : 0.3);
        const pts = K.spline([[e, h - (tall ? 70 : 44)], [e - side * reach * 0.25, h - (tall ? 56 : 34)], [e - side * reach * 0.6, h - 16], [e - side * reach, h - 6], [e - side * reach * 1.3, h - 3]], 6);
        pts.push([e - side * reach * 1.3, h + 1], [e, h + 1]);
        fg.poly(pts, gc);
        return pts;
      };
      st.lipL = bank(-1); st.lipR = bank(1);
      st.fg = fg.canvas();
      st.edge = PX.silhouette(w, { color: s.ground, base: 4, amp: 2, freq: 0.06, seed: 21, tufts: 0.25, tuftH: 5 });
      st.reeds = [];
      const RR = PX.rng(5);
      const topFg = (x) => { const img = fg.buf.d; x = PX.clamp(r(x), 0, w - 1); for (let y = hz; y < h; y++) if (img[y * w + x] >>> 24) return y; return h - 4; };
      for (let x = 0; x < w; x += 1 + r(RR() * 2)) {
        const edge = Math.min(x, w - x) / (w * (tall ? 0.42 : 0.3));
        if (edge > 1.15 && RR() < 0.85) continue;
        const base = topFg(x);
        const hgt = (tall ? 14 : 10) + RR() * (edge < 1 ? (1 - edge) * (tall ? 40 : 30) + 6 : 5);
        st.reeds.push({ x, y: base + 1, h: hgt, p: RR() * 6, plume: RR() < 0.55, lean: (RR() - 0.5) * 2 });
      }
    },

    frame(s, t, dt) {
      const { ctx, w, h, st } = s;
      const hz = st.hz;
      const mxp = s.mx || 0, sp = s.sp || 0;
      // ---- the loop clock
      // Scrolling back to the painting after the wind has passed starts again from the calm night.
      // the calm night holds until the painting is in view; then the wind turns within a second
      if (!PX.reduced) {
        if (s.arrived) {
          s.arrived = false;
          if (t - st.c0 > st.flipAt) restart(st, t, false);
          st.c0 = t; st.flipAt = FLIP;
        } else if (s.lt < 0) st.c0 = t;
      }
      // never dip before 13 s, so reduced-motion still frames (prewarm 12) catch the blaze
      const dipAt = Math.max(13, st.flipAt + st.blazeAt + HOLD);
      if (t - st.c0 > dipAt + DIP) restart(st, t, true);
      const lt = t - st.c0;
      // the fires die down over the last few seconds before the dip
      const dying = PX.clamp((lt - (dipAt - 3)) / (3 + DIP), 0, 1);
      // ---- the wind turns
      const since = lt - st.flipAt;
      const turned = since > 0;
      st.wind += ((turned ? -1 : 1) - st.wind) * Math.min(1, dt * 2.2);
      if (turned && !st.gustDone) {
        st.gustDone = true;
        for (let i = 0; i < 34; i++) {
          const water = i % 4 === 0;
          st.gusts.push({ x: w + Math.random() * w * 0.9, y: water ? hz + 3 + Math.random() * (h - hz) * 0.5 : Math.random() * hz * 0.85, len: 8 + Math.random() * 22, v: 110 + Math.random() * 100, water });
        }
      }
      const burnOf = (sh) => (turned ? PX.clamp((since - sh.ignAt) / 1.4, 0, 1) : 0);
      let burning = 0;
      for (const sh of st.ships) burning += burnOf(sh);
      const burn = st.ships.length ? burning / st.ships.length : 0;
      st.burnS = (st.burnS || 0) + (burn - (st.burnS || 0)) * Math.min(1, dt * 1.5);
      const B = st.burnS;
      const flick = 0.86 + Math.sin(t * 7) * 0.07 + Math.sin(t * 13.7) * 0.05;

      /* ---- sky ---- */
      ctx.drawImage(st.skyN, 0, 0);
      if (B > 0.003) { ctx.globalAlpha = Math.min(1, B * 1.25); ctx.drawImage(st.skyF, 0, 0); ctx.globalAlpha = 1; }
      const sa = Math.max(0, 1 - B * 1.5);
      if (sa > 0) {
        ctx.globalAlpha = sa;
        const ox = Math.round(-mxp * 1);
        for (const sr of st.stars) {
          const tw = Math.sin(t * 1.3 + sr.p);
          if (tw < -0.6) continue;
          ctx.fillStyle = tw > 0.3 ? '#e0dcf6' : '#8c86b8';
          ctx.fillRect(sr.x + ox, sr.y, 1, 1);
          if (sr.big && tw > 0.2) {
            ctx.fillStyle = '#5a5488';
            ctx.fillRect(sr.x + ox - 1, sr.y, 1, 1); ctx.fillRect(sr.x + ox + 1, sr.y, 1, 1);
            ctx.fillRect(sr.x + ox, sr.y - 1, 1, 1); ctx.fillRect(sr.x + ox, sr.y + 1, 1, 1);
          }
        }
        ctx.globalAlpha = 1;
      }
      // the moon, reddening behind the smoke
      const M = st.moon;
      const mx = M.x + Math.round(-mxp * 2), my = M.y + Math.round(sp * 3);
      const mo = st.moonN.width / 2;
      ctx.drawImage(st.moonN, mx - mo, my - mo);
      if (B > 0.003) { ctx.globalAlpha = Math.min(1, B * 1.4); ctx.drawImage(st.moonF, mx - mo, my - mo); ctx.globalAlpha = 1; }
      // streaks of cloud drift with the wind
      for (const sk of st.streaks) {
        sk.x += st.wind * sk.v * dt * (turned ? 3 : 1);
        const span = w + sk.n.width + 40;
        const x = ((sk.x + 20) % span + span) % span - sk.n.width - 20;
        ctx.drawImage(st.burnS > 0.4 ? sk.f : sk.n, Math.round(x - mxp * 2), Math.round(sk.y + sp * 3));
      }
      // crows circle the moon three times — and scatter when the fire comes
      const flee = turned ? since : 0;
      for (const c of st.crows) {
        const a = c.a + t * 0.55;
        let bx = mx + Math.cos(a) * (M.r + 14) * c.rr, by = my + Math.sin(a) * (M.r + 6) * 0.55 * c.rr - 2;
        if (flee > 0) { bx -= flee * flee * 18 + flee * 10; by -= flee * 8 + Math.sin(c.f + flee * 3) * 3; }
        if (bx < -6) continue;
        PX.bird(ctx, bx, by, Math.floor(t * (flee ? 9 : 5) + c.f * 3), '#07060e', false);
      }
      // gust streaks when the south-east wind arrives
      for (let i = st.gusts.length - 1; i >= 0; i--) {
        const gu = st.gusts[i];
        gu.x -= gu.v * dt;
        if (gu.x + gu.len < 0) { st.gusts.splice(i, 1); continue; }
        const gx = Math.round(gu.x), gy = Math.round(gu.y), gl = Math.round(gu.len);
        ctx.fillStyle = gu.water ? 'rgba(200,170,200,0.28)' : 'rgba(214,196,232,0.32)';
        ctx.fillRect(gx + 2, gy, gl, 1);
        ctx.fillStyle = gu.water ? 'rgba(230,210,230,0.5)' : 'rgba(240,228,255,0.6)';
        ctx.fillRect(gx, gy, 3, 1);
        if (!gu.water) ctx.fillRect(gx + gl, gy - 1, 2, 1);
      }
      // smoke plumes, leaning with the wind, lit from below
      if (B > 0.02 && Math.random() < dt * 26 * B) {
        const sh = st.ships[Math.floor(Math.random() * st.ships.length)];
        if (burnOf(sh) > 0.2) {
          const s2 = sh.spots[Math.floor(Math.random() * sh.spots.length)];
          st.smoke.add({ x: PX.lerp(s2.x0, s2.x1, Math.random()), y: s2.y - 26, vx: 0, vy: -6 - Math.random() * 4, life: 9, max: 9, r: 2 + Math.random() * 2 });
        }
      }
      st.smoke.step(dt, (q, d) => { q.r += d * 1.7; q.vx = st.wind * 7; });
      for (const q of st.smoke.p) {
        const a = q.life / q.max;
        const lo = q.y > hz - (st.tall ? 70 : 60);
        ctx.fillStyle = PX.rgb(lo ? C.smokeLit : C.smoke, (lo ? 0.5 : 0.42) * Math.min(1, a * 1.4));
        PX.disc(ctx, q.x, q.y, q.r);
      }

      /* ---- the north bank and its camp ---- */
      const fx = Math.round(-mxp * 1);
      ctx.drawImage(st.farN, fx, 0);
      if (B > 0.003) { ctx.globalAlpha = Math.min(1, B * 1.2); ctx.drawImage(st.farF, fx, 0); ctx.globalAlpha = 1; }
      for (const cf of st.campFires) {
        if (Math.sin(t * 4 + cf.p) > 0.75) continue;
        ctx.fillStyle = cf.tower ? '#ffd27a' : cf.dim ? '#c86a2a' : '#ff9a2a';
        ctx.fillRect(cf.x + fx, cf.y, 1, 1);
      }

      /* ---- second row of ships ---- */
      ctx.drawImage(st.backN, 0, 0);
      ctx.fillStyle = '#e0a060';
      for (const b of st.back) for (const ln of b.lanterns) if (Math.sin(t * 3 + ln.x) > -0.8) ctx.fillRect(ln.x, ln.y + 2, 1, 1);
      for (const b of st.back) {
        const a = burnOf(b);
        if (a <= 0) continue;
        const x0 = Math.max(0, b.x0), x1 = Math.min(w, b.x1);
        if (x1 <= x0) continue;
        ctx.globalAlpha = a;
        ctx.drawImage(st.backF, x0, 0, x1 - x0, hz + 2, x0, 0, x1 - x0, hz + 2);
        ctx.globalAlpha = 1;
      }

      /* ---- the cliffs, dark then fire-lit ---- */
      ctx.drawImage(st.cliffN, 0, 0);
      if (B > 0.003) { ctx.globalAlpha = Math.min(1, B * 1.4) * flick; ctx.drawImage(st.cliffF, 0, 0); ctx.globalAlpha = 1; }
      // the allies' watch-post lantern and banner on the summit
      const wt = st.wuTower;
      PX.glow(ctx, wt.x, wt.y + 6, 5, '#ffb060', 0.5 * (1 - B * 0.6));
      PX.flag(ctx, wt.x, wt.y - 6, Math.max(1, Math.round(5 * Math.abs(st.wind))), 3, t + 1, '#b8302a', { dir: st.wind < 0 ? -1 : 1, speed: 8, edge: '#ffcf7a', pole: '#140a10', poleH: 7 });

      /* ---- the fleet: night version, burning version crossfaded ship by ship ---- */
      ctx.drawImage(st.fleetN, 0, 0);
      const fw = Math.max(1, Math.round(5 * Math.abs(st.wind))), fdir = st.wind < 0 ? -1 : 1;
      for (const sh of st.ships) {
        const a = burnOf(sh);
        sh.a = a;
        if (a > 0) {
          const x0 = Math.max(0, sh.x0), x1 = Math.min(w, sh.x1);
          ctx.globalAlpha = a;
          ctx.drawImage(st.fleetF, x0, 0, x1 - x0, hz + 2, x0, 0, x1 - x0, hz + 2);
          ctx.globalAlpha = 1;
        }
        // stern lanterns until the fire takes the ship
        if (a < 1) for (const ln of sh.lanterns) {
          const fl = 0.85 + Math.sin(t * 5.3 + ln.x * 1.7) * 0.1 + Math.sin(t * 11 + ln.x) * 0.05;
          PX.glow(ctx, ln.x, ln.y + 3, ln.s ? 4 : 5, '#ffb060', 0.5 * (1 - a) * fl);
          if (ln.s) { ctx.fillStyle = '#18101a'; ctx.fillRect(ln.x, ln.y, 1, 2); }
          ctx.fillStyle = '#d8402e'; ctx.fillRect(ln.x, ln.y + 2, 1, 2);
          ctx.fillStyle = fl > 0.88 ? '#ffe0a0' : '#ffb060'; ctx.fillRect(ln.x, ln.y + 2, 1, 1);
        }
      }
      ctx.drawImage(st.rigN, 0, 0);

      /* ---- fire ships: drift in under sail, then ignite and drive on the wind ---- */
      for (const fs of st.fireShips) {
        if (turned) fs.x += (fs.stop - fs.x) * Math.min(1, dt * 0.42);
        else fs.x -= dt * 1.2;
      }

      /* ---- fire simulation (30 Hz) ---- */
      st.acc += dt;
      const W = st.fw, H = st.fh, heat = st.heat, MAX = st.MAX;
      const wind = st.wind;
      while (st.acc > 1 / 30) {
        st.acc -= 1 / 30;
        const ignite = (x0, x1, y, strength) => {
          const yy = y - st.fy0;
          if (yy < 1 || yy >= H) return;
          for (let cx = Math.max(0, x0); cx <= Math.min(W - 1, x1); cx++) {
            // separate tongues of flame with gaps between them
            const tongue = Math.sin(cx * 0.45 + t * 1.7) * 0.6 + Math.sin(cx * 0.16 - t * 1.1) * 0.4;
            if (tongue < 0.05) { heat[yy * W + cx] = 0; continue; }
            const hot = MAX - ((Math.random() * 3) | 0) - (tongue < 0.35 ? 8 : 0);
            heat[yy * W + cx] = Math.random() < 0.9 * strength ? hot : heat[yy * W + cx] >> 1;
          }
        };
        if (turned) {
          for (const sh of st.ships.concat(st.back)) {
            const age = since - sh.ignAt;
            if (age < 0) continue;
            const strength = Math.min(1, age / 1.2) * (sh.wy < hz ? 0.75 : 1) * (1 - dying * 0.85);
            for (const s2 of sh.spots) if (age > s2.d * 1.4) ignite(s2.x0, s2.x1, s2.y, strength);
          }
          for (const fs of st.fireShips) ignite(Math.round(fs.x) - 8, Math.round(fs.x) + 8, fs.y - 11, 0.85 * (1 - dying * 0.85));
        }
        for (let y = 1; y < H; y++) {
          for (let x = 0; x < W; x++) {
            const src = y * W + x;
            const p = heat[src];
            if (p === 0) { heat[src - W] = 0; continue; }
            const rr = (Math.random() * 4) | 0;
            // mostly straight up (coherent tongues), leaning with the wind now and then
            const shift = rr === 0 ? (wind < 0 ? -1 : 1) : rr === 3 && Math.random() < 0.3 ? (wind < 0 ? 1 : -1) : 0;
            let dst = src - W + shift;
            if (dst < 0) dst = 0;
            const decay = (Math.random() < 0.6 ? 1 : 0) + (Math.random() < 0.12 ? 1 : 0);
            heat[dst] = p > decay ? p - decay : 0;
          }
        }
      }
      const f32 = st.fire32, pal = st.pal;
      for (let i = 0; i < W * H; i++) f32[i] = pal[heat[i]];
      st.fireCv.ctx.putImageData(st.fireImg, 0, 0);
      ctx.drawImage(st.fireCv, 0, st.fy0);
      // masts and battened sails stand black against the flames
      for (const sh of st.ships) {
        if (!(sh.a > 0)) continue;
        const x0 = Math.max(0, sh.x0 - 14), x1 = Math.min(w, sh.x1);
        ctx.globalAlpha = sh.a;
        ctx.drawImage(st.rigF, x0, 0, x1 - x0, hz + 2, x0, 0, x1 - x0, hz + 2);
        ctx.globalAlpha = 1;
      }
      // Wei banners at the mastheads — they flip when the wind turns
      for (const sh of st.ships) for (const f of sh.flags) {
        const big = f.big;
        PX.flag(ctx, f.x, f.y, big ? fw + 2 : f.m ? Math.max(1, fw - 1) : fw, big ? 4 : 3, t + sh.x * 0.1 + f.m, sh.a > 0.6 ? '#2a0c10' : C.weiFlag, { dir: fdir, speed: 9, edge: sh.a > 0.6 ? '#ff7a2a' : C.weiEdge, pole: C.shipN.mast, poleH: big ? 6 : 4, tail: !!big });
      }

      // embers riding the updraft
      if (B > 0.02) for (let i = 0; i < 4; i++) if (Math.random() < dt * 34 * B) {
        const sh = st.ships[Math.floor(Math.random() * st.ships.length)];
        if (!(sh.a > 0.1)) continue;
        const s2 = sh.spots[Math.floor(Math.random() * sh.spots.length)];
        st.embers.add({ x: PX.lerp(s2.x0, s2.x1, Math.random()), y: s2.y - 8 - Math.random() * 24, vx: 0, vy: -10 - Math.random() * 16, life: 2 + Math.random() * 3, max: 5, p: Math.random() * 6 });
      }
      st.embers.step(dt, (q) => { q.vx = st.wind * 12 + Math.sin(t * 3 + q.p) * 5; });
      for (const q of st.embers.p) {
        const a = q.life / q.max;
        ctx.fillStyle = a > 0.6 ? '#ffe08a' : a > 0.3 ? '#ff8a1f' : '#a8261c';
        ctx.fillRect(Math.round(q.x), Math.round(q.y), 1, 1);
      }

      /* ---- the river: mirror, tint, flat depth bands, authored glints ---- */
      PX.reflect(ctx, s.cv, hz, h, w, t, { amp: 2, freq: 0.9, speed: 2.6 });
      ctx.globalCompositeOperation = 'multiply';
      const tint = PX.mix(PX.hex('#6c6694'), PX.hex('#a85a46'), Math.min(1, B * 1.2));
      ctx.fillStyle = PX.rgb(tint);
      ctx.fillRect(0, hz, w, h - hz);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(7,6,13,0.22)';
      ctx.fillRect(0, hz + 1, w, h - hz);
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = 'rgba(7,6,13,0.14)';
        ctx.fillRect(0, hz + Math.round((h - hz) * (0.18 + i * 0.2)), w, h);
      }
      // the mirror breaks into strips: a dark gap every few rows, wider with distance from the far bank
      ctx.fillStyle = 'rgba(7,6,13,0.45)';
      for (let y = hz + 3, gp = 4; y < h; y += gp, gp = Math.min(9, gp + 0.35)) ctx.fillRect(0, Math.round(y), w, 1);
      ctx.fillStyle = `rgba(150,140,200,${0.22 * (1 - B)})`;
      ctx.fillRect(0, hz, w, 1);
      // slow ripple dashes
      for (let i = 0; i < 16; i++) {
        const yy = hz + 3 + i * 5;
        if (yy >= h) break;
        const xx = Math.round(((i * 97 + t * (3 + (i % 3)) * -st.wind) % (w + 40) + w + 40) % (w + 40) - 20);
        ctx.fillStyle = B > 0.5 ? 'rgba(255,140,60,0.35)' : 'rgba(150,140,210,0.3)';
        ctx.fillRect(xx, yy, 8 + (i % 4) * 5, 1);
      }
      // moonpath
      if (B < 0.95) {
        for (let i = 0; i < 22; i++) {
          const yy = hz + 2 + Math.floor(Math.pow(i / 22, 1.25) * (h - hz) * 0.75);
          const spread = 3 + i * 0.9;
          const ph = Math.sin(t * 2.2 + i * 2.1) * 0.5 + 0.5;
          const len = Math.max(1, Math.round((ph * 0.7 + 0.3) * spread));
          ctx.fillStyle = ph > 0.6 ? `rgba(236,232,250,${0.85 * (1 - B)})` : `rgba(150,144,200,${0.7 * (1 - B)})`;
          ctx.fillRect(Math.round(mx + Math.sin(t * 1.6 + i * 3.3) * spread * 0.4 - len / 2), yy, len, 1);
        }
      }
      // the burning river
      if (B > 0.02) {
        ctx.fillStyle = `rgba(255,110,30,${(0.06 + Math.sin(t * 9) * 0.02) * B})`;
        ctx.fillRect(0, hz, w, Math.round((h - hz) * 0.45));
        for (let i = 0; i < 34; i++) {
          const yy = hz + 3 + Math.floor(Math.pow(i / 34, 1.2) * (h - hz - 8));
          const xx = Math.round((i * 71 + Math.sin(t * 2 + i) * 6) % st.fleetR);
          if (Math.sin(t * 5 + i * 1.7) < 1 - B * 1.4) continue;
          ctx.fillStyle = i % 3 ? '#ff8a1f' : '#ffc23d';
          ctx.fillRect(xx, yy, 2 + (i % 4), 1);
        }
      }

      /* ---- fire ships on the water, with their own reflections ---- */
      const fsa = turned ? PX.clamp(since / 0.8, 0, 1) : 0;
      for (const fs of st.fireShips) {
        const x = Math.round(fs.x) - 14, top = fs.y - 21;
        const bob = Math.round(Math.sin(t * 2 + fs.p) * 0.6);
        for (const [cv, a] of [[st.fsN, 1], [st.fsF, fsa]]) {
          if (a <= 0) continue;
          ctx.globalAlpha = a * 0.3;
          ctx.save(); ctx.scale(1, -1); ctx.drawImage(cv, x, -(fs.y * 2 - top + bob) + 1); ctx.restore();
          ctx.globalAlpha = a;
          ctx.drawImage(cv, x, top + bob);
        }
        ctx.globalAlpha = 1;
        // the flames on board stand in front of the sail
        if (fsa > 0) {
          const fx0 = Math.max(0, x - 6), fx1 = Math.min(w, x + 34), fy1 = fs.y - 10 + bob, fyt = Math.max(st.fy0, fy1 - 46);
          if (fx1 > fx0 && fy1 > fyt) ctx.drawImage(st.fireCv, fx0, fyt - st.fy0, fx1 - fx0, fy1 - fyt, fx0, fyt, fx1 - fx0, fy1 - fyt);
        }
        // blue-dragon banner at the masthead, long pennant
        PX.flag(ctx, x + 19, top + bob - 3, fw + 2, 4, t * 1.2 + fs.p, C.dragon, { dir: fdir, speed: 10, edge: C.dragonHi, trim: C.dragonTrim, tail: true, pole: '#1a1218', poleH: 4 });
        // a wake when they drive in
        if (turned && Math.abs(fs.stop - fs.x) > 6) {
          ctx.fillStyle = 'rgba(230,210,220,0.55)';
          ctx.fillRect(x + 30, fs.y, 4 + Math.round(Math.sin(t * 8 + fs.p) + 1), 1);
          ctx.fillRect(x - 1, fs.y - 1, 2, 1);
        }
      }

      /* ---- carved characters (after the reflection so they never mirror) ---- */
      ctx.drawImage(st.glyphSh, st.glyphPos.x - 1, st.glyphPos.y - 1);
      ctx.drawImage(st.glyphLip, st.glyphPos.x + 1, st.glyphPos.y + 1);
      ctx.drawImage(st.glyphN, st.glyphPos.x, st.glyphPos.y);
      if (B > 0.003) { ctx.globalAlpha = Math.min(1, B * 1.3) * flick; ctx.drawImage(st.glyphF, st.glyphPos.x, st.glyphPos.y); ctx.globalAlpha = 1; }

      /* ---- near bank and reeds, in the page colour, rimmed by moon then fire ---- */
      const gx = Math.round(-mxp * 3), gy = Math.round(-sp * 4);
      ctx.drawImage(st.fg, gx, gy);
      const lit = B > 0.4 ? C.reedLitF : C.reedLitN;
      ctx.fillStyle = PX.rgb(lit, B > 0.4 ? 0.55 * flick : 0.7);
      for (const pts of [st.lipL, st.lipR]) for (let i = 0; i < pts.length - 2; i += 1) ctx.fillRect(Math.round(pts[i][0]) + gx, Math.round(pts[i][1]) + gy, 1, 1);
      for (const rd of st.reeds) {
        const sway = Math.sin(t * 2 + rd.p) * 1.2 + st.wind * 2 + rd.lean;
        const bx = rd.x + gx, by = rd.y + gy;
        ctx.fillStyle = st.groundCss;
        let tx = bx, ty = by;
        for (let j = 0; j < rd.h; j++) {
          const f = j / rd.h;
          tx = Math.round(bx + sway * f * f);
          ty = by - j;
          ctx.fillRect(tx, ty, 1, 1);
        }
        if (rd.plume) {
          const d = sway >= 0 ? 1 : -1;
          ctx.fillRect(tx, ty - 1, 1, 1);
          ctx.fillRect(tx + d, ty, 2 * d > 0 ? 2 : 1, 1);
          ctx.fillRect(tx + d * 2, ty + 1, 1, 2);
          ctx.fillStyle = PX.rgb(lit, B > 0.4 ? 0.8 * flick : 0.9);
          ctx.fillRect(tx, ty - 1, 1, 1);
          ctx.fillRect(tx + d, ty, 1, 1);
        }
      }
      ctx.drawImage(st.edge, 0, h - st.edge.height);

      /* ---- the night passes: a stepped dip to the page colour between passes ---- */
      const dip = Math.max(PX.clamp((lt - dipAt) / DIP, 0, 1), st.fadeIn ? PX.clamp(1 - lt / DIP, 0, 1) : 0);
      if (dip > 0) {
        ctx.fillStyle = PX.rgb(s.ground, Math.ceil(dip * 6) / 6);
        ctx.fillRect(0, 0, w, h);
      }
    },
  });
})();
