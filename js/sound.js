/* =====================================================================
   Background music — a real guzheng recording, looped.
   "Lotus Pond (Loop)" from "Chinese Game Music" by BiteMe Games
   (https://bitemegames.itch.io/chinese-game-music), CC0 1.0: free to use,
   no attribution required. Compressed to AAC in assets/audio/.
   Off by default; the speaker button in the nav toggles it. The file is
   only fetched the first time someone turns the music on.
   ===================================================================== */
(function () {
  const SRC = 'assets/audio/lotus-pond-loop.m4a';
  const LOOP_SECONDS = 64; // length of the original loop, before AAC padding
  const VOLUME = 0.6;
  let ctx, master, buffer, source, loading = null, on = false;

  function load() {
    if (!loading) {
      loading = fetch(SRC)
        .then((r) => { if (!r.ok) throw new Error('audio ' + r.status); return r.arrayBuffer(); })
        .then((data) => new Promise((res, rej) => ctx.decodeAudioData(data, res, rej)))
        .then((b) => (buffer = b))
        .catch((e) => { loading = null; throw e; });
    }
    return loading;
  }

  function startLoop() {
    if (source || !buffer) return;
    source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    // AAC adds a little silence before and after the music. Some browsers trim it while
    // decoding and some don't, so loop over exactly the original 64 seconds, skipping the
    // encoder's lead-in (2112 frames) only when it is still there. That keeps the loop seamless.
    const extra = buffer.duration - LOOP_SECONDS;
    const lead = extra > 0.001 ? Math.min(extra, 2112 / buffer.sampleRate) : 0;
    source.loopStart = lead;
    source.loopEnd = lead + Math.min(LOOP_SECONDS, buffer.duration - lead);
    source.connect(master);
    source.start(0, lead);
  }

  function fade(to, seconds) {
    const t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(master.gain.value, t);
    master.gain.linearRampToValueAtTime(to, t + seconds);
  }

  function start() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
    }
    ctx.resume();
    load().then(() => {
      if (!on) return; // turned off again while it was loading
      startLoop();
      fade(VOLUME, 1.5);
    }).catch(() => setButton(false));
  }

  function stop() {
    if (!ctx) return;
    fade(0, 0.8);
  }

  let btn;
  function setButton(state) {
    on = state;
    btn.setAttribute('aria-pressed', String(state));
    btn.title = state ? 'Mute the guzheng' : 'Play guzheng music';
    PX.soundIcon && PX.soundIcon(state);
  }

  function init() {
    btn = document.getElementById('sound');
    if (!btn) return;
    btn.title = 'Play guzheng music';
    btn.addEventListener('click', () => {
      setButton(!on);
      on ? start() : stop();
    });
  }
  // scripts load at the end of <body>, so the button already exists
  init();
})();
