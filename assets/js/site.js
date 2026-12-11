/* carved.irw — hero crop, archive drag, reveals.
   Hero rule: every number below is derived from the measured sticky stage.
   Nothing is expressed in vh/vw, so the hero survives being viewed
   inside a scaled frame (preview panes, embeds, phone browser chrome). */
(() => {
  'use strict';

  const $  = (s, r = document) => r.querySelector(s);
  const lerp  = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const smooth = t => t * t * (3 - 2 * t);           // smoothstep

  /* ── hero ──────────────────────────────────────────────── */
  const hero  = $('.hero');
  const stage = $('#stage');
  const nameEl = $('#name');

  // from the brief — desktop values, unchanged
  const REST = { left: .50, w: .30, h: .62, zoom: 1.42, crop: .54 };
  const BAND = { left: .00, w: .52, h: .32, zoom: 2.05, crop: .47 };
  const BAND_START = .40;   // red block begins to grow
  const NAME_START = .48;   // name slides in from the right
  const FIT  = .90;         // at rest the head sits whole inside its frame
  const HEAD_AR = 0.773;    // cutout width / height
  const NAME_CH = 4.15;     // width of "WAIRIUKO" in Anton, in em

  let sw = 0, sh = 0, range = 1, G = null;

  /* Geometry resolved against the stage's own proportions.
     A phone stage is tall and narrow: the floating head has to be sized
     off the width there, or it clips, and the band has to go full bleed. */
  function geom() {
    const narrow = sw < 760;
    const ihRest = Math.min(REST.h * FIT * sh, (narrow ? .72 : .95) * sw / HEAD_AR);
    const restW  = Math.max(REST.w, (ihRest * HEAD_AR * 1.12) / sw);
    return {
      ihRest,
      restW:  Math.min(restW, .88),
      bandW:  narrow ? 1 : BAND.w,
      restH:  Math.max(REST.h, (ihRest * 1.1) / sh),
      // the name is capped by the stage width too, so it can never run off
      nameW:  (narrow ? .88 : .56) * sw,
      nameFS: Math.min(sh * (narrow ? .17 : .176), (narrow ? .88 : .56) * sw / NAME_CH)
    };
  }

  function measure() {
    const r = stage.getBoundingClientRect();
    sw = r.width; sh = r.height;
    range = Math.max(1, hero.offsetHeight - sh);     // 1.5 screen heights
    G = geom();
    const pad = parseFloat(getComputedStyle(stage).getPropertyValue('--pad')) || 24;
    stage.style.setProperty('--stage', sh + 'px');
    nameEl.style.setProperty('--nfs', G.nameFS.toFixed(1) + 'px');
    nameEl.style.setProperty('--nw', G.nameW.toFixed(1) + 'px');
    nameEl.style.setProperty('--nl', (sw - pad - G.nameW).toFixed(1) + 'px');
    draw();
  }

  function draw() {
    const raw = clamp(-hero.getBoundingClientRect().top / range);
    const p = smooth(raw);

    const fw = lerp(G.restW, G.bandW, p) * sw;
    const fh = lerp(G.restH, BAND.h, p) * sh;
    const fx = lerp(REST.left, BAND.left, p) * sw - (fw / 2) * (1 - p);
    const fy = (sh - fh) / 2;

    const zoom = lerp(REST.zoom, BAND.zoom, p);
    const ih   = G.ihRest * (zoom / REST.zoom);            // displayed head height
    const crop = lerp(REST.crop, BAND.crop, p);            // point held at frame centre
    const iy   = fh / 2 - crop * ih;

    const bp = smooth(clamp((p - BAND_START) / (1 - BAND_START)));
    const np = clamp((p - NAME_START) / .34);

    const s = stage.style;
    s.setProperty('--fx', fx.toFixed(1) + 'px');
    s.setProperty('--fy', fy.toFixed(1) + 'px');
    s.setProperty('--fw', fw.toFixed(1) + 'px');
    s.setProperty('--fh', fh.toFixed(1) + 'px');
    s.setProperty('--ih', ih.toFixed(1) + 'px');
    s.setProperty('--iy', iy.toFixed(1) + 'px');
    s.setProperty('--bw', (bp * sw).toFixed(1) + 'px');
    s.setProperty('--bh', fh.toFixed(1) + 'px');
    s.setProperty('--ro', (1 - clamp(p / .16)).toFixed(3));

    nameEl.style.setProperty('--nx', ((1 - smooth(np)) * sw * .55).toFixed(1) + 'px');
    nameEl.style.setProperty('--no', np.toFixed(3));
  }

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { draw(); ticking = false; });
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', measure);
  addEventListener('orientationchange', () => setTimeout(measure, 120));
  if (document.fonts) document.fonts.ready.then(measure);
  measure();

  /* ── nav: out of the way going down, back on the way up ── */
  const nav = $('#nav');
  const tones = [...document.querySelectorAll('[data-tone]')];
  let last = scrollY;

  function navTone() {
    const y = nav.getBoundingClientRect().bottom - 6;
    let tone = 'bone';
    for (const el of tones) {
      const r = el.getBoundingClientRect();
      if (r.top <= y && r.bottom >= y) { tone = el.dataset.tone; break; }
    }
    nav.classList.toggle('nav--light', tone === 'dark');
  }

  addEventListener('scroll', () => {
    const y = scrollY;
    nav.classList.toggle('nav--hide', y > last && y > sh * .8);
    last = y;
    navTone();
  }, { passive: true });
  navTone();

  /* ── archive strip ─────────────────────────────────────── */
  // Stand-ins. Curation rule: one palette, one light, one distance —
  // twelve frames that agree beat thirty that do not.
  const FRAMES = [
    [62, 'Ngong Road',    '4:5'], [46, 'Studio test',   '3:2'], [54, 'Gi$h, night two', '4:5'],
    [70, 'CBD, 6am',      '2:3'], [50, 'Ambition BTS',  '3:2'], [58, 'Portrait, S.',    '4:5'],
    [44, 'Matatu',        '3:2'], [66, 'Step Up Kicks', '2:3'], [52, 'Rooftop',         '4:5'],
    [60, 'Untitled',      '3:4'], [48, 'Kibera, dusk',  '3:2'], [64, 'Self',            '2:3'],
    [56, 'Hands',         '4:5'], [50, 'Last frame',    '3:2']
  ];
  const AR = { '4:5': .8, '3:2': 1.5, '2:3': .667, '3:4': .75 };
  const track = $('#striptrack');

  track.innerHTML = FRAMES.map(([h, cap, ar], i) => {
    const hh = `clamp(150px, ${h}svh, ${Math.round(h * 8.2)}px)`;
    const n  = String(i + 1).padStart(2, '0');
    return `<li>
      <img src="assets/img/arc-${n}.webp" alt="${cap}" loading="lazy" decoding="async"
           style="--h:${hh}; --w:calc(${hh} * ${AR[ar]})">
      <span class="strip__cap">${n} · ${cap}</span>
    </li>`;
  }).join('');

  const strip = $('#strip');
  let down = false, startX = 0, startL = 0, moved = 0;
  strip.addEventListener('pointerdown', e => {
    down = true; moved = 0; startX = e.clientX; startL = strip.scrollLeft;
    strip.classList.add('drag');
  });
  const end = () => { down = false; strip.classList.remove('drag'); };
  strip.addEventListener('pointerup', end);
  strip.addEventListener('pointercancel', end);
  strip.addEventListener('pointerleave', end);
  strip.addEventListener('pointermove', e => {
    if (!down) return;
    const d = e.clientX - startX;
    moved = Math.abs(d);
    if (moved > 3) e.preventDefault();
    strip.scrollLeft = startL - d;
  });
  strip.addEventListener('click', e => { if (moved > 4) e.preventDefault(); });
  strip.addEventListener('wheel', e => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (e.deltaY === 0) return;
    const before = strip.scrollLeft;
    strip.scrollLeft += e.deltaY;
    if (strip.scrollLeft !== before) e.preventDefault();
  }, { passive: false });

  /* ── reveals ───────────────────────────────────────────── */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
})();
