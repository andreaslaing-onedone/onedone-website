/* Home page: the live phone in the hero (add a task, the steps climb out of the phone), the mountain that opens up
   from the phone as you scroll, the skies, and the small things (reveal on scroll, drag the screenshots). */
(() => {
  'use strict';
  const M = window.OneMountain;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (s, r = document) => r.querySelector(s);
  // Page texts: the German page sets window.HOME_TEXT before this script; English is the default.
  const TX = window.HOME_TEXT || {};
  const tx = (k, d) => (TX[k] != null ? TX[k] : d);
  const fmt = (n) => n.toLocaleString(tx('locale', 'en-US')) + ' m';
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const seg = (p, a, b) => clamp01((p - a) / (b - a));
  const ease = (t) => 1 - Math.pow(1 - t, 3);

  const svg = (d, extra = '') => '<svg viewBox="0 0 24 24" aria-hidden="true" ' + extra + '>' + d + '</svg>';
  const I = {
    gear: svg('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/><circle cx="12" cy="12" r="6.6"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    timer: svg('<circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.4 1.6M10 2.8h4"/>'),
    dots: svg('<circle cx="12" cy="12" r="8.5"/><circle cx="8" cy="12" r=".6"/><circle cx="12" cy="12" r=".6"/><circle cx="16" cy="12" r=".6"/>'),
    refresh: svg('<path d="M19.5 12a7.5 7.5 0 0 1-13 5.1M4.5 12a7.5 7.5 0 0 1 13-5.1"/><path d="M17.8 3.6v3.5h-3.5M6.2 20.4v-3.5h3.5"/>'),
    check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    mtn: svg('<path d="M2 19l7-11 4 6 3-4 6 9z" fill="currentColor" stroke="none"/>'),
    today: svg('<circle cx="5" cy="7" r="2.2"/><path d="M4 7l.8.8 1.5-1.6"/><circle cx="5" cy="16" r="2.2"/><path d="M10 7h10M10 16h10"/>'),
    plan: svg('<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v3.5M16 3v3.5M8 14h1M12 14h1M16 14h1"/>'),
    grow: svg('<path d="M20 4C9 4 4 9 4 15c0 2 .6 3.6 1.5 5 1-5 4.5-8.5 9-10.5-3.6 2.7-6 6.2-7 10.5C17 20 20 13 20 4z" fill="currentColor" stroke="none"/>'),
    signal: '<svg viewBox="0 0 18 12" aria-hidden="true"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>',
    wifi: '<svg viewBox="0 0 16 12" aria-hidden="true"><path d="M8 11.5l2.2-2.6a3.4 3.4 0 0 0-4.4 0z"/><path d="M3.6 6.9a6.6 6.6 0 0 1 8.8 0l-1.3 1.5a4.6 4.6 0 0 0-6.2 0z"/><path d="M1.2 4.1a10 10 0 0 1 13.6 0L13.5 5.6a8 8 0 0 0-11 0z"/></svg>',
    battery: '<svg viewBox="0 0 27 13" aria-hidden="true"><rect x=".5" y=".5" width="23" height="12" rx="3.5" fill="none" stroke="currentColor" opacity=".45"/><rect x="2.5" y="2.5" width="19" height="8" rx="2" class="charge"/><rect x="24.5" y="4.5" width="2" height="4" rx="1" opacity=".45"/></svg>',
  };
  const BUDDY = '<svg viewBox="0 0 40 60" aria-hidden="true"><g fill="none" stroke="#f4f6fb" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
    '<path class="arm-l" d="M20 29 L11 38"/><path class="arm-r" d="M20 29 L29 38"/><path d="M20 25 V43"/><path d="M20 43 L13 58"/><path d="M20 43 L27 58"/></g>' +
    '<path d="M17 4 q2-4 5-1" fill="none" stroke="#0b0f1a" stroke-width="1.6" stroke-linecap="round"/>' +
    '<circle cx="20" cy="14" r="11" fill="#fff" stroke="#0b0f1a" stroke-width="1.6"/>' +
    '<g class="eyes-open"><ellipse cx="16" cy="13" rx="2.3" ry="2.7" fill="#fff" stroke="#0b0f1a" stroke-width="1.1"/><ellipse cx="24" cy="13" rx="2.3" ry="2.7" fill="#fff" stroke="#0b0f1a" stroke-width="1.1"/>' +
    '<circle cx="16.6" cy="13.6" r="1.25" fill="#0b0f1a"/><circle cx="24.6" cy="13.6" r="1.25" fill="#0b0f1a"/><path d="M16.5 19 q3.5 3 7 0" fill="none" stroke="#0b0f1a" stroke-width="1.5" stroke-linecap="round"/></g>' +
    '<g class="eyes-shut" fill="none" stroke="#0b0f1a" stroke-width="1.5" stroke-linecap="round"><path d="M13.8 14 q2.2 1.8 4.4 0"/><path d="M21.8 14 q2.2 1.8 4.4 0"/><path d="M18 19.5h4"/></g></svg>';

  const BASE = [{ t: tx('run', 'Go for a run'), m: 10, x: 188, y: 752, w: 336 }, { t: tx('emails', 'Answer emails'), m: 5, x: 230, y: 705, w: 300 }];
  const stepHTML = (s, extra = '') => '<div class="step ' + extra + '" style="--x:' + s.x + ';--y:' + s.y + ';--w:' + s.w + '"><span class="ck">' + I.check + '</span><span class="tx">' + esc(s.t) + '</span><span class="m">+' + s.m + ' m</span></div>';
  const buddyHTML = (s, sleep) => '<div class="buddy' + (sleep ? '' : ' awake') + '" style="--bx:' + (s.x - s.w / 2 + 24) + ';--by:' + (s.y - 27) + '"><div class="hop">' + BUDDY + '<span class="zz">z<i>z</i></span><span class="bubble"></span></div></div>';
  const flagHTML = (s) => '<div class="top-flag" style="--fx:' + (s.x + s.w / 2 - 34) + ';--fy:' + (s.y - 27) + '"><svg viewBox="0 0 30 50" aria-hidden="true"><path d="M3 50V3" stroke="#d6dbe4" stroke-width="2.2"/><path d="M4 4l24 8-24 8z" fill="#4ddb8c"/></svg></div>';

  /** The app's start screen over the mountain: top bar, the tasks waiting, the ONE task, the next summit, the tab bar. */
  function ui(el, o) {
    o = Object.assign({ one: tx('report', 'Write the report'), height: 2850, peak: 'Zugspitze', goal: 2962, steps: true, sleep: false }, o);
    const top = BASE[1];
    el.innerHTML =
      '<div class="island"></div>' +
      '<div class="status"><b>9:41</b><span class="st-r">' + I.signal + I.wifi + I.battery + '</span></div>' +
      '<div class="topbar"><span class="g gear">' + I.gear + '</span><span class="g gadd">' + I.plus + '</span><span class="g pair">' + I.timer + I.dots + '</span></div>' +
      '<div class="wait w1">' + tx('gym', 'Gym at 6 pm') + '</div><div class="wait w2">' + tx('bank', 'Call the bank') + '</div>' +
      '<div class="one"><small>' + tx('oneTag', 'ONE TASK · +10 METRES') + '</small><div class="one-row"><i class="ring"></i><b class="one-text">' + esc(o.one) + '</b>' + I.refresh + '</div></div>' +
      '<div class="summit"><svg class="pole" viewBox="0 0 20 30" aria-hidden="true"><path d="M2 30V3" stroke="#fff" stroke-width="1.6" opacity=".9"/><path d="M2 3l15 5-15 5z" fill="#4ddb8c"/></svg>' +
      '<span class="badge"><b>' + I.mtn + '<span class="h">' + fmt(o.height) + '</span></b><small class="to">' + o.peak + ' · ' + fmt(Math.max(0, o.goal - o.height)) + '</small></span></div>' +
      (o.steps ? BASE.map((s) => stepHTML(s)).join('') + flagHTML(top) + buddyHTML(top, o.sleep) : '') +
      '<div class="tabs"><span class="on">' + I.today + '<em>' + tx('today', 'Today') + '</em></span><span>' + I.plan + '<em>' + tx('plan', 'Plan') + '</em></span><span>' + I.grow + '<em>' + tx('grow', 'Grow') + '</em></span></div>';
  }

  /** Position of el inside an ancestor, in layout pixels (transforms ignored). */
  function rectIn(el, anc) {
    let x = 0, y = 0, n = el;
    while (n && n !== anc) {
      x += n.offsetLeft; y += n.offsetTop;
      n = n.offsetParent;
      if (n && n !== anc) { x += n.clientLeft; y += n.clientTop; }
      if (!n) { const a = anc.getBoundingClientRect(), b = el.getBoundingClientRect(); return { x: b.left - a.left, y: b.top - a.top, w: el.offsetWidth, h: el.offsetHeight }; }
    }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight };
  }

  // ---------- 1. Hero ----------
  (() => {
    const heroEl = $('#hero'), stage = $('#stage'), phone = $('#hero-phone'), screen = phone.querySelector('.screen');
    const layer = $('#steps'), form = $('#adder'), input = $('#task-in'), hint = $('#adder-hint'), status = $('#climb-status');
    const PEAK = 'Zugspitze', GOAL = 2962;
    const IDEAS = TX.ideas || ['Write the report', 'Call grandma', 'Pack the bag', 'Practise Spanish', 'Water the plants', 'Book the dentist', 'Read 10 pages', 'Stretch 5 minutes', 'Clean the desk'];
    let max = 6, start = GOAL - 60, done = [], idea = 0, busy = false, pt = 1;
    ui(screen.querySelector('.ui'), { steps: false, height: start });
    const uiEl = screen.querySelector('.ui'), oneText = uiEl.querySelector('.one-text'), ring = uiEl.querySelector('.ring');
    const hEl = uiEl.querySelector('.summit .h'), toEl = uiEl.querySelector('.summit .to');
    const phoneScene = new M.Scene(screen.querySelector('.scene'), { sky: 'night', vignette: true });
    const bgScene = new M.Scene($('#hero-scene'), { sky: 'night', extend: true, screen: () => rectIn(screen, heroEl) });

    const slot = (i) => ({ x: 258 + 60 * (i - 1), y: 705 - 46 * i, w: 236 });
    layer.innerHTML = BASE.map((s) => stepHTML(s, 'base')).join('') + flagHTML(BASE[1]) + buddyHTML(BASE[1], true);
    const buddy = layer.querySelector('.buddy'), flag = layer.querySelector('.top-flag');

    function place() {
      const r = rectIn(screen, stage);
      pt = r.w / 402;
      layer.style.left = r.x + 'px'; layer.style.top = r.y + 'px';
      layer.style.setProperty('--pt', pt + 'px');
      // as many steps as fit before the edge of the window
      const room = innerWidth - 10 - (stage.getBoundingClientRect().left + r.x);
      let n = 0;
      while (n < 8 && (slot(n + 1).x + 118) * pt <= room) n++;
      const was = max;
      max = Math.max(3, n);
      if (max !== was && !done.length) { start = GOAL - 10 * max + 4; showHeight(start, false); }
      heroEl.style.setProperty('--cx', (r.x + stage.offsetLeft + r.w / 2) + 'px');
      heroEl.style.setProperty('--cy', (r.y + stage.offsetTop + r.h * .55) + 'px');
    }
    function showHeight(h, animate) {
      const left = Math.max(0, GOAL - h);
      toEl.textContent = left ? PEAK + ' · ' + fmt(left) : PEAK + ' · summit!';
      const from = parseInt(hEl.textContent.replace(/\D/g, ''), 10) || h;
      if (!animate || calm.matches) { hEl.textContent = fmt(h); return; }
      const t0 = performance.now();
      (function run(t) { const k = Math.min(1, (t - t0) / 650); hEl.textContent = fmt(Math.round(from + (h - from) * ease(k))); if (k < 1) requestAnimationFrame(run); })(t0);
    }
    function light() {
      const t = done.length / max, l = M.blend(M.LIGHTS.night, M.LIGHTS.morning, t);
      phoneScene.setLight(l); bgScene.setLight(l);
    }
    function moveBuddy(s, jump) {
      buddy.style.setProperty('--bx', s.x - s.w / 2 + 24); buddy.style.setProperty('--by', s.y - 27);
      flag.style.setProperty('--fx', s.x + s.w / 2 - 34); flag.style.setProperty('--fy', s.y - 27);
      if (jump && !calm.matches) { buddy.classList.remove('jump'); void buddy.offsetWidth; buddy.classList.add('jump'); }
    }
    function pop(text, el) {
      if (calm.matches) return;
      const b = document.createElement('span'); b.className = 'pop'; b.textContent = text;
      el.appendChild(b); b.addEventListener('animationend', () => b.remove());
    }
    function edgeFlash(y) {
      if (calm.matches) return;
      const f = document.createElement('i'); f.className = 'edge-flash'; f.style.setProperty('--y', y);
      layer.appendChild(f); f.addEventListener('animationend', () => f.remove());
    }
    function confetti() {
      if (calm.matches) return;
      const colors = ['#3ee06a', '#ffd54a', '#ff7a59', '#7cc4ff', '#ffffff', '#e8650a'];
      for (let i = 0; i < 44; i++) {
        const c = document.createElement('i'); c.className = 'confetti';
        const a = Math.random() * Math.PI - Math.PI, v = 60 + Math.random() * 110;
        c.style.setProperty('--x', Math.cos(a) * v + 'px'); c.style.setProperty('--y', Math.sin(a) * v - 30 + 'px');
        c.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg'); c.style.background = colors[i % colors.length];
        c.style.animationDelay = Math.random() * .12 + 's';
        buddy.appendChild(c); c.addEventListener('animationend', () => c.remove());
      }
    }
    function nextIdea() {
      const used = new Set(done.map((d) => d.t.toLowerCase()));
      for (let k = 0; k < IDEAS.length; k++) { const c = IDEAS[(idea + k) % IDEAS.length]; if (!used.has(c.toLowerCase())) { idea = (idea + k) % IDEAS.length; return c; } }
      return IDEAS[idea % IDEAS.length];
    }
    function setFull(full) {
      form.classList.toggle('full', full);
      input.disabled = full;
      input.placeholder = full ? tx('full', 'Summit! Buddy made it.') : tx('ph', 'Add a task, or just tap +');
      form.querySelector('button').setAttribute('aria-label', full ? tx('restart', 'Start over') : tx('addLabel', 'Add the task and tick it off'));
      hint.textContent = full ? tx('hintFull', 'Tap the button to start over.') : done.length ? tx('hintMore', 'Nice. One more?') : tx('hint', 'Add a task. Buddy climbs a step.');
    }
    function add(text) {
      if (busy) return;
      if (done.length >= max) return reset();
      const suggestion = nextIdea(), t = text.trim() || suggestion;
      if (t === suggestion) idea++;
      busy = true;
      oneText.textContent = t; ring.classList.add('tick');
      buddy.classList.add('awake');
      setTimeout(() => {
        const i = done.length + 1, s = Object.assign(slot(i), { t, m: 10 });
        done.push(s);
        layer.insertAdjacentHTML('beforeend', stepHTML(s, 'new'));
        const el = layer.lastElementChild;
        el.style.setProperty('--fx', (201 - s.x) * pt + 'px'); el.style.setProperty('--fy', (242 - s.y) * pt + 'px');
        if (s.x + s.w / 2 > 402) setTimeout(() => edgeFlash(s.y), 160);
        ring.classList.remove('tick');
        oneText.textContent = done.length >= max ? tx('top', 'You reached the top') : nextIdea();
        const last = done.length >= max;
        setTimeout(() => {
          moveBuddy(s, true); pop('+10 m', el);
          showHeight(start + done.length * 10, true);
          light();
          if (last) { buddy.classList.add('cheer'); buddy.querySelector('.bubble').textContent = PEAK + '!'; confetti(); }
          busy = false;
        }, calm.matches ? 0 : 420);
        status.textContent = t + tx('srDone', ' done, plus 10 metres.') + (last ? tx('srSummit', ' Buddy reached the summit.') : tx('srStep', ' Buddy climbs a step.'));
        setFull(last);
      }, calm.matches ? 0 : 360);
    }
    function reset() {
      done = []; idea = 0;
      layer.querySelectorAll('.step.new').forEach((e) => e.remove());
      buddy.classList.remove('cheer', 'awake'); moveBuddy(BASE[1], false);
      oneText.textContent = tx('report', 'Write the report');
      showHeight(start, false); light(); setFull(false);
      status.textContent = tx('restarted', 'Started over.');
      input.focus();
    }
    form.addEventListener('submit', (e) => { e.preventDefault(); add(input.value); input.value = ''; });
    place();
    addEventListener('resize', () => { place(); bgScene.resize(); });
    addEventListener('load', () => { place(); bgScene.resize(); });
    if (document.fonts) document.fonts.ready.then(() => { place(); bgScene.resize(); });
  })();

  // ---------- 2. The mountain opens up from the phone ----------
  (() => {
    if (!$('#climb')) return;
    const sec = $('#climb'), stage = $('#zoom-stage'), phone = $('#zoom-phone'), screen = phone.querySelector('.screen');
    const dim = $('#zoom-dim'), marks = $('#marks'), caps = [...sec.querySelectorAll('.zc')];
    ui(screen.querySelector('.ui'), { steps: true, height: 2850 });
    const scene = new M.Scene($('#zoom-scene'), { sky: 'golden', extend: true, screen: () => rectIn(screen, stage) });
    const NAMES = TX.names || { '-2': 'Eiffel Tower · 330 m', '-1': 'Burj Khalifa · 828 m', 0: 'Zugspitze · 2,962 m', 1: 'Mont Blanc · 4,806 m', 2: 'Mount Everest · 8,849 m' };
    function layout() {
      const r = rectIn(phone, stage);
      Object.assign(dim.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
      scene.resize();
      const W = stage.clientWidth, seen = {}, placed = [];
      marks.innerHTML = '';
      scene.peaks().sort((a, b) => (a.tile === 0 ? -1 : b.tile === 0 ? 1 : 0)).forEach((p) => {
        if (seen[p.tile] || !(p.tile in NAMES) || p.x < 40 || p.x > W - 40 || placed.some((x) => Math.abs(x - p.x) < 190)) return;
        seen[p.tile] = 1; placed.push(p.x);
        const m = document.createElement('div');
        m.className = 'mark' + (p.tile === 0 ? ' home' : '') + (p.x > W * .62 ? ' left' : '');
        m.style.left = p.x + 'px'; m.style.top = p.y + 'px';
        m.innerHTML = '<svg viewBox="0 0 20 30" aria-hidden="true"><path d="M2 30V3" stroke="#fff" stroke-width="1.6"/><path d="M2 3l15 5-15 5z" fill="#4ddb8c"/></svg><span>' + NAMES[p.tile] + '</span>';
        marks.appendChild(m);
      });
      tick();
    }
    let queued = false;
    function tick() {
      queued = false;
      const r = sec.getBoundingClientRect(), total = sec.offsetHeight - innerHeight;
      const p = calm.matches ? 1 : clamp01(-r.top / Math.max(1, total));
      const s0 = innerWidth < 640 ? 1.16 : 1.5, s1 = innerWidth < 640 ? 1 : 1.14;
      stage.style.transform = 'scale(' + (s0 - (s0 - s1) * ease(seg(p, 0, .7))) + ')';
      dim.style.opacity = 1 - seg(p, .06, .42);
      phone.style.opacity = 1 - seg(p, .32, .58);
      marks.style.opacity = seg(p, .55, .82);
      const idx = p < .3 ? 0 : p < .62 ? 1 : 2;
      caps.forEach((c, i) => c.classList.toggle('on', i === idx));
    }
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(tick); } }, { passive: true });
    addEventListener('resize', layout);
    addEventListener('load', layout);
    layout();
  })();

  // ---------- 3. Skies ----------
  (() => {
    const sec = $('#skies'), sceneEl = $('#skies-scene'), screen = $('#skies-phone .screen');
    if (!sec) return;  // the 1.6 home page has no skies section
    ui(screen.querySelector('.ui'), { steps: true, height: 2850 });
    const scene = new M.Scene(sceneEl, { sky: 'night', extend: true, screen: () => rectIn(screen, sec) });
    let timer = 0;
    sec.addEventListener('click', (e) => {
      const b = e.target.closest('.sw');
      if (!b || b.classList.contains('on')) return;
      sec.querySelectorAll('.sw').forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
      sec.dataset.sky = b.dataset.sky;
      sceneEl.classList.add('fade');
      clearTimeout(timer);
      timer = setTimeout(() => { scene.setSky(b.dataset.sky); sceneEl.classList.remove('fade'); }, calm.matches ? 0 : 260);
    });
    addEventListener('load', () => scene.resize());
  })();

  // ---------- Sections fade in as they come into view ----------
  (() => {
    const els = document.querySelectorAll('.reveal');
    if (calm.matches || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('in')); return; }
    const io = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
    els.forEach((el) => io.observe(el));
  })();

  // ---------- Drag the App Store screenshots sideways with the mouse ----------
  (() => {
    const g = $('.shots');
    if (!g) return;
    let x0 = 0, s0 = 0, down = false, moved = false;
    g.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = false; x0 = e.clientX; s0 = g.scrollLeft; g.classList.add('grab'); });
    addEventListener('pointermove', (e) => { if (!down) return; const d = e.clientX - x0; if (Math.abs(d) > 4) moved = true; g.scrollLeft = s0 - d; });
    addEventListener('pointerup', () => { down = false; g.classList.remove('grab'); });
    g.addEventListener('click', (e) => { if (moved) e.preventDefault(); }, true);
    g.addEventListener('dragstart', (e) => e.preventDefault());
  })();
})();
