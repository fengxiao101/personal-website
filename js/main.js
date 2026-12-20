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

  /* ---------- chapter title cards: a scroll unrolls the first time a chapter's scene appears ---------- */
  if (!PX.reduced && !SHOT && 'IntersectionObserver' in window) {
    $$('.chapter').forEach((ch) => {
      const scene = ch.querySelector('.scene');
      if (!scene) return;
      const no = ch.querySelector('.chapter-no .cjk');
      const title = ch.querySelector('h2');
      const place = ch.querySelector('.plaque-text b');
      const card = document.createElement('div');
      card.className = 'title-card';
      card.setAttribute('aria-hidden', 'true');
      card.innerHTML = '<span class="tc-no"></span><span class="tc-title"></span><span class="tc-place"></span>';
      card.children[0].textContent = no ? no.textContent : '';
      card.children[1].textContent = title ? title.textContent : '';
      card.children[2].textContent = place ? place.textContent : '';
      scene.appendChild(card);
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting && e.intersectionRatio > 0.55) { card.classList.add('play'); io.disconnect(); }
      }), { threshold: [0.55] });
      io.observe(scene);
    });
  }

  /* ---------- interludes: letterbox bars close in when they come into view ---------- */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('in-view', e.isIntersecting)), { threshold: 0.35 });
    $$('.interlude').forEach((el) => io.observe(el));
  }

  /* ---------- progress rail: a seal per chapter, dots for interludes ---------- */
  const rail = $('#rail');
  if (rail) {
    const nums = ['一', '二', '三', '四', '五', '六', '七'];
    let n = 0;
    const items = [{ id: 'top', label: 'The River', glyph: '江' }, { id: 'realm', label: 'The Realm', glyph: '圖' }];
    $$('main > section.chapter, main > section.interlude').forEach((sec) => {
      if (sec.classList.contains('interlude')) items.push({ id: sec.id, label: sec.querySelector('.interlude-caption b')?.textContent || '', dot: true });
      else items.push({ id: sec.id, label: sec.querySelector('h2')?.textContent || '', glyph: nums[n++] });
    });
    items.forEach((it) => {
      const a = document.createElement('a');
      a.href = '#' + it.id;
      if (it.dot) a.className = 'dot';
      a.textContent = it.glyph || '';
      const sp = document.createElement('span');
      sp.textContent = it.label;
      a.appendChild(sp);
      a.setAttribute('aria-label', it.label);
      rail.appendChild(a);
    });
    const links = $$('a', rail);
    const secs = items.map((it) => document.getElementById(it.id));
    const update = () => {
      const foot = document.querySelector('.footer');
      const overFooter = foot && foot.getBoundingClientRect().top < window.innerHeight * 0.6;
      rail.classList.toggle('on', window.scrollY > window.innerHeight * 0.5 && !overFooter);
      let cur = 0;
      secs.forEach((el, i) => { if (el && el.getBoundingClientRect().top < window.innerHeight * 0.45) cur = i; });
      links.forEach((a, i) => a.classList.toggle('active', i === cur));
    };
    window.addEventListener('scroll', update, { passive: true });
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
