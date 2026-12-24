/* =====================================================================
   Background music — a real guzheng recording, looped.
   "Lotus Pond (Loop)" from "Chinese Game Music" by BiteMe Games
   (https://bitemegames.itch.io/chinese-game-music), CC0 1.0: free to use,
   no attribution required. Compressed to AAC in assets/audio/.

   Use the browser's native media player here instead of fetching and decoding
   the track with Web Audio. Mobile Safari requires playback to begin directly
   from a user gesture and can leave an AudioContext suspended/interrupted when
   the actual source is started later, after an asynchronous fetch. Calling
   HTMLMediaElement.play() during the tap is the reliable path on mobile.
   ===================================================================== */
(function () {
  'use strict';

  const SRC = 'assets/audio/lotus-pond-loop.m4a';
  const VOLUME = 0.6;
  let audio = null;
  let on = false;
  let playAttempt = 0;
  let btn;

  function player() {
    if (audio) return audio;

    audio = new Audio();
    audio.src = SRC;
    audio.loop = true;
    audio.preload = 'none';
    audio.volume = VOLUME;

    // A phone call, app switch, or browser policy can stop mobile playback.
    // Reflect that in the control so the next tap starts it again.
    audio.addEventListener('pause', () => {
      if (on) setButton(false);
    });
    audio.addEventListener('error', () => {
      if (on) setButton(false, 'Music could not be loaded');
    });

    return audio;
  }

  function start() {
    const currentAttempt = ++playAttempt;
    const media = player();
    media.preload = 'auto';

    // Keep play() in this synchronous call stack: start() is invoked directly
    // by the button's click handler, which satisfies mobile autoplay policies.
    let result;
    try {
      result = media.play();
    } catch (error) {
      setButton(false, 'Tap again to play music');
      return;
    }

    // Older browsers return undefined; modern browsers return a Promise.
    if (result && typeof result.catch === 'function') {
      result.catch(() => {
        if (currentAttempt === playAttempt) setButton(false, 'Tap again to play music');
      });
    }
  }

  function stop() {
    playAttempt++;
    if (audio) audio.pause();
  }

  function setButton(state, label) {
    on = state;
    const text = label || (state ? 'Mute the guzheng' : 'Play guzheng music');
    btn.setAttribute('aria-pressed', String(state));
    btn.title = text;
    const sr = btn.querySelector('.sr');
    if (sr) sr.textContent = text;
    PX.soundIcon && PX.soundIcon(state);
  }

  function init() {
    btn = document.getElementById('sound');
    if (!btn) return;

    setButton(false);
    btn.addEventListener('click', () => {
      const next = !on;
      setButton(next);
      if (next) start();
      else stop();
    });
  }

  // Scripts load at the end of <body>, so the button already exists.
  init();
})();
