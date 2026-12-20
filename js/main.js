/* =====================================================================
   Page behaviour: mount scenes, pixel glyphs, nav, reveals, curtain.
   ===================================================================== */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const params = new URLSearchParams(location.search);
  const SHOT = params.has('shot'); // used by the screenshot tool: skip curtain

  /* ---------- pixel calligraphy ---------- */
  function renderGlyphs() {
    $$('[data-glyph]').forEach((el) => {
      const c = PX.glyph(el.dataset.glyph, {
        size: +el.dataset.size || 16,
        color: el.dataset.color,
        vertical: el.hasAttribute('data-vertical'),
        shadow: el.dataset.shadow,
        outline: el.dataset.outline,
        gap: el.dataset.gap ? +el.dataset.gap : undefined,
      });
      // size = native pixels × --gs (an integer CSS var, overridable per breakpoint)
      if (!el.style.getPropertyValue('--gs')) el.style.setProperty('--gs', +el.dataset.gs || 3);
      c.style.width = `calc(${c.width}px * var(--gs))`;
      c.style.height = `calc(${c.height}px * var(--gs))`;
      c.setAttribute('aria-hidden', 'true');
      el.replaceChildren(c);
    });
  }
  renderGlyphs();
  const fontsReady = document.fonts
    ? Promise.race([
        Promise.all([
          document.fonts.load('900 16px "Noto Serif TC"', '滾長江天下印'),
          document.fonts.load('700 16px "Pixelify Sans"'),
        ]),
        new Promise((r) => setTimeout(r, 2500)),
      ]).catch(() => {})
    : Promise.resolve();
  fontsReady.then(() => {
    renderGlyphs();
    PX.bootIcons && PX.bootIcons();
    PX.live.forEach((s) => s.def.usesGlyphs && ((s.cw = 0), s.resize()));
  });

  /* ---------- faint cloud-scroll (雲紋) motif for chapter backgrounds ---------- */
  (function motif() {
    const c = PX.canvas(32, 32);
    const x = c.ctx;
    x.fillStyle = 'rgba(241,228,198,0.03)';
    // two interlocking pixel spirals
    const spiral = (cx, cy, dir) => {
      let a = 0, r = 0.5;
      for (let i = 0; i < 46; i++) {
        a += 0.42 * dir; r += 0.11;
        x.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 1, 1);
      }
    };
    spiral(8, 8, 1);
    spiral(24, 24, -1);
    x.fillRect(13, 13, 6, 1);
    x.fillRect(13, 18, 6, 1);
    document.documentElement.style.setProperty('--motif', `url(${c.toDataURL()})`);
  })();

  /* ---------- scenes ---------- */
  const scenes = $$('[data-scene]').map((el) => PX.mount(el)).filter(Boolean);
  PX.start();
  const hero = scenes.find((s) => s.host.id === 'top');

  /* ---------- nav ---------- */
  const nav = $('#nav');
  const toggle = $('#navToggle');
  const links = $('#navLinks');
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    links.classList.toggle('open', open);
  });
  links.addEventListener('click', (e) => {
    if (e.target.closest('a')) {
      toggle.setAttribute('aria-expanded', 'false');
      links.classList.remove('open');
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && links.classList.contains('open')) {
      toggle.setAttribute('aria-expanded', 'false');
      links.classList.remove('open');
      toggle.focus();
    }
  });

  const sections = $$('main > section[id]');
  const navA = $$('.nav-links a');
  function onScroll() {
    const y = window.scrollY;
    nav.classList.toggle('scrolled', y > 40);
    if (hero) hero.scroll = Math.min(1, y / Math.max(1, hero.ch));
    // scroll progress of each visible scene: -1 (entering at the bottom) … 1 (leaving at the top)
    const vh = window.innerHeight;
    for (const s of scenes) {
      if (!s.visible) continue;
      const r = s.host.getBoundingClientRect();
      s.sp = PX.clamp((vh / 2 - (r.top + r.height / 2)) / ((vh + r.height) / 2), -1, 1);
    }
    let cur = null;
    for (const s of sections) if (s.getBoundingClientRect().top < window.innerHeight * 0.4) cur = s.id;
    navA.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + cur));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- reveals ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !PX.reduced && !SHOT) {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      }),
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
    );
    reveals.forEach((el, i) => {
      // tiny stagger among siblings
      const sib = el.parentElement ? Array.from(el.parentElement.children).indexOf(el) : 0;
      el.style.transitionDelay = Math.min(sib, 6) * 70 + 'ms';
      io.observe(el);
    });
  } else reveals.forEach((el) => el.classList.add('in'));

  /* ---------- curtain ---------- */
  const curtain = $('#curtain');
  function openCurtain() {
    if (!curtain || curtain.classList.contains('open')) return;
    curtain.classList.add('open');
    setTimeout(() => curtain.remove(), 900);
    // hero text reveals after the curtain lifts
    $$('.hero .reveal').forEach((el, i) => setTimeout(() => el.classList.add('in'), 250 + i * 120));
  }
  let seen = false;
  try { seen = !!sessionStorage.getItem('seen-curtain'); } catch (e) {}
  if (SHOT || PX.reduced || seen) {
    curtain && curtain.remove();
    $$('.hero .reveal').forEach((el) => el.classList.add('in'));
  } else {
    try { sessionStorage.setItem('seen-curtain', '1'); } catch (e) {}
    fontsReady.then(() => setTimeout(openCurtain, 700));
    ['keydown', 'pointerdown', 'wheel', 'touchstart'].forEach((ev) => window.addEventListener(ev, openCurtain, { once: true, passive: true }));
  }

  /* ---------- handscroll unroll: each chapter painting opens from the centre as you scroll to it ----------
     Scrubbed by scroll position (not a timed animation), so scrolling back up rolls it closed again.
     The rollers are siblings of the scene so the clip doesn't hide them. */
  const unrolls = PX.reduced || SHOT ? [] : $$('.chapter > .scene').map((scene) => {
    const sec = scene.parentElement;
    const rl = document.createElement('span'), rr = document.createElement('span');
    rl.className = 'roller l'; rr.className = 'roller r';
    rl.setAttribute('aria-hidden', 'true'); rr.setAttribute('aria-hidden', 'true');
    sec.prepend(rl, rr);
    sec.classList.add('unroll');
    return { scene, sec, last: -1 };
  });
  function updateUnrolls() {
    const vh = window.innerHeight;
    for (const u of unrolls) {
      const r = u.scene.getBoundingClientRect();
      // closed while the painting's top edge sits at the bottom of the screen, fully open by 40% of the way up
      let v = PX.clamp((vh - r.top) / (vh * 0.6), 0, 1);
      v = Math.round(v * 20) / 20; // stepped, like the rest of the pixel motion
      if (v === u.last) continue;
      u.last = v;
      u.sec.style.setProperty('--u', v);
      u.sec.style.setProperty('--sh', u.scene.offsetHeight + 'px');
      u.sec.classList.toggle('open', v >= 1);
    }
  }
  window.addEventListener('scroll', updateUnrolls, { passive: true });
  window.addEventListener('resize', () => { unrolls.forEach((u) => (u.last = -1)); updateUnrolls(); });
  updateUnrolls();

  /* ---------- journey rail: a seal per stop, and a boat that sails down the cord as you read ---------- */
  const rail = $('#rail');
  if (rail) {
    const nums = ['一', '二', '三', '四', '五', '六', '七'];
    let n = 0;
    const items = [{ id: 'top', label: 'The River', glyph: '江' }, { id: 'realm', label: 'The Map', glyph: '圖' }];
    $$('main > section.chapter').forEach((sec) => {
      const title = sec.querySelector('h2')?.textContent || '';
      const place = sec.querySelector('.plaque-text b')?.textContent;
      items.push({ id: sec.id, label: place ? `${title} · ${place}` : title, glyph: nums[n++] });
    });
    items.forEach((it) => {
      const a = document.createElement('a');
      a.href = '#' + it.id;
      a.textContent = it.glyph;
      const sp = document.createElement('span');
      sp.textContent = it.label;
      a.appendChild(sp);
      a.setAttribute('aria-label', it.label);
      rail.appendChild(a);
    });
    const boat = document.createElement('i');
    boat.className = 'rail-boat';
    boat.setAttribute('aria-hidden', 'true');
    rail.appendChild(boat);
    const links = $$('a', rail);
    const secs = items.map((it) => document.getElementById(it.id));
    const update = () => {
      const vh = window.innerHeight, line = vh * 0.45;
      const foot = document.querySelector('.footer');
      const overFooter = foot && foot.getBoundingClientRect().top < vh * 0.6;
      rail.classList.toggle('on', window.scrollY > vh * 0.5 && !overFooter);
      const tops = secs.map((el) => (el ? el.getBoundingClientRect().top : Infinity));
      let cur = 0;
      tops.forEach((t, i) => { if (t < line) cur = i; });
      links.forEach((a, i) => a.classList.toggle('active', i === cur));
      // the boat sits between this stop's seal and the next, by how far through this stop the reader is
      const next = Math.min(cur + 1, links.length - 1);
      const f = next === cur ? 0 : PX.clamp((line - tops[cur]) / Math.max(1, tops[next] - tops[cur]), 0, 1);
      const y0 = links[cur].offsetTop + links[cur].offsetHeight / 2;
      const y1 = links[next].offsetTop + links[next].offsetHeight / 2;
      boat.style.transform = `translateY(${Math.round(y0 + (y1 - y0) * f)}px) scale(1.4)`;
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- a pixel brush cursor (fine pointers only) ---------- */
  if (window.matchMedia && matchMedia('(pointer: fine)').matches && PX.icon) {
    const c = PX.canvas(32, 32);
    c.ctx.imageSmoothingEnabled = false;
    c.ctx.drawImage(PX.icon('brush'), 0, 0, 32, 32);
    document.body.style.cursor = `url(${c.toDataURL()}) 4 28, auto`;
  }

  /* ---------- map travel: ink a route across the map before journeying ---------- */
  $$('a[data-pin]').forEach((a) => a.addEventListener('click', (e) => {
    if (!PX.mapTravel || PX.reduced) return;
    const map = scenes.find((sc) => sc.def === PX.defs.map);
    if (!map || !map.visible) return;
    e.preventDefault();
    PX.mapTravel(a.dataset.pin);
    const target = document.querySelector(a.getAttribute('href'));
    setTimeout(() => target && target.scrollIntoView({ behavior: 'smooth' }), 950);
  }));

  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();
})();
