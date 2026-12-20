/* =====================================================================
   Guqin ambience — synthesised in the browser, no audio files.
   Karplus–Strong plucked strings on a pentatonic (gong) scale, played
   as a slow random walk, with a generated reverb and a faint wind bed.
   Off by default; the speaker button in the nav toggles it.
   ===================================================================== */
(function () {
  let ctx, master, verb, running = false, timer, windSrc;
  // D gong mode pentatonic: D E F# A B, across two-and-a-bit octaves
  const SCALE = [146.83, 164.81, 185.0, 220.0, 246.94, 293.66, 329.63, 369.99, 440.0, 493.88, 587.33];
  const bufCache = {};

  function pluckBuffer(freq, bright) {
    const key = freq + ':' + bright;
    if (bufCache[key]) return bufCache[key];
    const sr = ctx.sampleRate, len = Math.floor(sr * 4.5);
    const buf = ctx.createBuffer(1, len, sr);
    const d = buf.getChannelData(0);
    const N = Math.round(sr / freq);
    const ring = new Float32Array(N);
    for (let i = 0; i < N; i++) ring[i] = (Math.random() * 2 - 1) * (i < N * bright ? 1 : 0.3);
    let idx = 0, prev = 0;
    const decay = 0.9965;
    for (let i = 0; i < len; i++) {
      const cur = ring[idx];
      const nxt = ring[(idx + 1) % N];
      const v = decay * 0.5 * (cur + nxt);
      ring[idx] = v;
      // a touch of body resonance + the soft attack of a fingertip
      const env = Math.min(1, i / (sr * 0.004));
      d[i] = (cur * 0.8 + prev * 0.2) * env;
      prev = cur;
      idx = (idx + 1) % N;
    }
    return (bufCache[key] = buf);
  }

  function impulse(seconds) {
    const sr = ctx.sampleRate, len = Math.floor(sr * seconds);
    const b = ctx.createBuffer(2, len, sr);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    return b;
  }

  function play(freq, when, vol, bright) {
    const src = ctx.createBufferSource();
    src.buffer = pluckBuffer(freq, bright);
    // gentle pitch slide, like a finger gliding on a qin string (吟猱)
    if (Math.random() < 0.35) {
      src.playbackRate.setValueAtTime(1, when + 0.25);
      src.playbackRate.linearRampToValueAtTime(1 + (Math.random() > 0.5 ? 0.03 : -0.02), when + 0.9);
      src.playbackRate.linearRampToValueAtTime(1, when + 1.6);
    }
    const g = ctx.createGain();
    g.gain.value = vol;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2400;
    src.connect(lp).connect(g);
    g.connect(master);
    g.connect(verb);
    src.start(when);
  }

  let pos = 4;
  function phrase() {
    if (!running) return;
    const now = ctx.currentTime + 0.05;
    const n = 1 + Math.floor(Math.random() * 3);
    let t = now;
    for (let i = 0; i < n; i++) {
      pos = Math.max(0, Math.min(SCALE.length - 1, pos + [-2, -1, -1, 1, 1, 2, 0][Math.floor(Math.random() * 7)]));
      play(SCALE[pos], t, 0.32, 0.6);
      if (Math.random() < 0.25 && pos >= 3) play(SCALE[pos - 3], t + 0.02, 0.18, 0.4); // open-string drone below
      if (Math.random() < 0.15) play(SCALE[pos] * 2, t + 0.6, 0.12, 0.9); // a harmonic (泛音)
      t += 0.35 + Math.random() * 0.6;
    }
    timer = setTimeout(phrase, (t - now) * 1000 + 1600 + Math.random() * 2600);
  }

  function windBed() {
    const sr = ctx.sampleRate, len = sr * 6;
    const b = ctx.createBuffer(1, len, sr);
    const d = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3; }
    const src = ctx.createBufferSource();
    src.buffer = b;
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 500;
    bp.Q.value = 0.6;
    const g = ctx.createGain();
    g.gain.value = 0.05;
    const lfo = ctx.createOscillator();
    const lg = ctx.createGain();
    lfo.frequency.value = 0.07;
    lg.gain.value = 0.03;
    lfo.connect(lg).connect(g.gain);
    src.connect(bp).connect(g).connect(master);
    src.start();
    lfo.start();
    return src;
  }

  function start() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
      verb = ctx.createConvolver();
      verb.buffer = impulse(3.2);
      const vg = ctx.createGain();
      vg.gain.value = 0.55;
      verb.connect(vg).connect(master);
    }
    ctx.resume();
    running = true;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.7, ctx.currentTime + 1.2);
    if (!windSrc) windSrc = windBed();
    phrase();
  }
  function stop() {
    running = false;
    clearTimeout(timer);
    if (ctx) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
    }
  }

  function init() {
    const btn = document.getElementById('sound');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const on = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', String(on));
      btn.title = on ? 'Silence the guqin' : 'Play guqin ambience';
      PX.soundIcon && PX.soundIcon(on);
      on ? start() : stop();
    });
  }
  // scripts load at the end of <body>, so the button already exists
  init();
})();
