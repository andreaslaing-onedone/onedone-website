/* The ONEdone home mountain for the website, drawn the way the app draws it
   (ported from App/OneDone/HomeMountains.swift and the sky life in Climb.swift).
   A Scene paints into a container: the sky, the stars / aurora / snow, four ridges with snow caps, shade and
   mist, and the ledge the steps stand on. With `extend` the range continues beyond the phone's screen. */
(function (global) {
  'use strict';
  const C = (r, g, b) => ({ r, g, b });
  const mix = (a, b, t) => C(a.r + (b.r - a.r) * t, a.g + (b.g - a.g) * t, a.b + (b.b - a.b) * t);
  const sc = (a, s) => C(a.r * s, a.g * s, a.b * s);
  const col = (c, a = 1) => 'rgba(' + Math.round(c.r * 255) + ',' + Math.round(c.g * 255) + ',' + Math.round(c.b * 255) + ',' + a + ')';
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const calm = global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  const L = (o) => Object.assign({ snowLines: [0.306, 0.326, -1, -1] }, o);
  const LIGHTS = {
    morning: L({ time: 'morning', top: C(.17, .22, .45), mid: C(.60, .52, .68), horizon: C(1, .80, .60), sunX: .23, sunY: .23, inBand: 1, sun: C(1, .88, .64), disc: 22, glow: 230,
      fromLeft: 1, shade: .42, shadeTint: C(.16, .12, .32), rock: C(.40, .34, .46), fog: C(1, .84, .74), snow: C(1, .93, .86), rim: C(1, .86, .62), rimAlpha: .75 }),
    day: L({ time: 'day', top: C(.10, .36, .80), mid: C(.36, .62, .93), horizon: C(.80, .90, .98), sunX: .86, sunY: .19, inBand: 0, sun: C(1, .99, .92), disc: 17, glow: 120,
      fromLeft: 0, shade: .24, shadeTint: C(.10, .18, .36), rock: C(.36, .43, .53), fog: C(.86, .93, 1), snow: C(1, 1, 1), rim: C(1, 1, 1), rimAlpha: .35 }),
    evening: L({ time: 'evening', top: C(.14, .10, .33), mid: C(.62, .28, .46), horizon: C(1, .56, .34), sunX: .80, sunY: .26, inBand: 1, sun: C(1, .66, .38), disc: 26, glow: 260,
      fromLeft: 0, shade: .45, shadeTint: C(.20, .08, .28), rock: C(.36, .22, .36), fog: C(1, .62, .50), snow: C(1, .80, .68), rim: C(1, .70, .45), rimAlpha: .8 }),
    night: L({ time: 'night', top: C(.015, .025, .07), mid: C(.04, .07, .16), horizon: C(.11, .16, .29), sunX: .86, sunY: .19, inBand: 0, sun: C(.92, .95, 1), disc: 14, glow: 110,
      fromLeft: 0, shade: .38, shadeTint: C(0, .02, .08), rock: C(.12, .15, .23), fog: C(.16, .22, .36), snow: C(.80, .86, .97), rim: C(.75, .82, 1), rimAlpha: .45 }),
    golden: L({ time: 'golden', top: C(.18, .15, .38), mid: C(.78, .46, .44), horizon: C(1, .74, .42), sunX: .26, sunY: .2, inBand: 1, sun: C(1, .82, .5), disc: 24, glow: 270,
      fromLeft: 1, shade: .44, shadeTint: C(.24, .1, .24), rock: C(.44, .31, .36), fog: C(1, .78, .6), snow: C(1, .88, .7), rim: C(1, .8, .5), rimAlpha: .85 }),
    aurora: L({ time: 'aurora', top: C(.01, .03, .05), mid: C(.03, .09, .11), horizon: C(.08, .2, .22), sunX: .5, sunY: .2, inBand: 0, sun: C(.5, 1, .75), disc: 0, glow: 0,
      fromLeft: 0, shade: .38, shadeTint: C(0, .03, .04), rock: C(.1, .15, .18), fog: C(.14, .3, .3), snow: C(.72, .9, .86), rim: C(.55, 1, .8), rimAlpha: .4 }),
    snow: L({ time: 'snow', top: C(.12, .15, .21), mid: C(.27, .32, .4), horizon: C(.5, .55, .62), sunX: .5, sunY: .24, inBand: 0, sun: C(1, 1, 1), disc: 0, glow: 220,
      fromLeft: 1, shade: .18, shadeTint: C(.1, .12, .18), rock: C(.3, .34, .4), fog: C(.7, .75, .82), snow: C(.94, .96, 1), rim: C(1, 1, 1), rimAlpha: .18,
      snowLines: [.5, .55, .66, -1] }),
  };

  /** A light between two others: night turning into morning as the day fills up. */
  function blend(a, b, t) {
    const o = {};
    for (const k in a) {
      const x = a[k], y = b[k];
      if (x && typeof x === 'object' && 'r' in x) o[k] = mix(x, y, t);
      else if (Array.isArray(x)) o[k] = x.map((v, i) => (v < 0 || y[i] < 0) ? (t < .5 ? v : y[i]) : v + (y[i] - v) * t);
      else if (typeof x === 'number') o[k] = x + (y - x) * t;
      else o[k] = t < .5 ? x : y;
    }
    o.stars = 1 - t; // the stars fade as the sun comes up
    return o;
  }

  // Far to near: x as a share of the screen width, y as a share of the band between the far summit (0) and the ledge (1).
  const SUMMIT_X = .667;
  const RIDGES = [
    [[-.05, .347], [.062, .306], [.149, .25], [.229, .285], [.323, .215], [.423, .264], [.51, .181], [.592, .104], [SUMMIT_X, 0], [.741, .111], [.801, .076], [.876, .167], [.958, .208], [1.057, .278]],
    [[-.05, .424], [.037, .368], [.129, .292], [.214, .347], [.284, .319], [.368, .382], [.453, .431], [.537, .396], [.627, .451], [.726, .41], [.821, .34], [.9, .285], [.98, .347], [1.057, .375]],
    [[-.05, .611], [.075, .535], [.179, .576], [.279, .486], [.378, .549], [.488, .618], [.587, .569], [.697, .632], [.801, .569], [.9, .521], [.995, .576], [1.057, .597]],
    [[-.05, .826], [.1, .743], [.229, .792], [.353, .722], [.478, .792], [.602, .847], [.726, .785], [.851, .826], [.95, .757], [1.057, .792]],
  ];
  const HAZE = [.58, .42, .26, .12], DEPTH = [1, .86, .70, .52];

  /** The app's seeded randomness (64-bit LCG), the same every time. */
  function seeded(seed) {
    let s = BigInt(seed);
    const M = (1n << 64n) - 1n;
    return () => { s = (s * 6364136223846793005n + 1442695040888963407n) & M; return Number(s >> 33n) / 2147483648; };
  }
  /** Rock instead of straight lines: two rounds of midpoint displacement; point i ends up at 4i. */
  function roughen(pts, seed) {
    const rng = seeded(seed);
    let cur = pts;
    for (let r = 0; r < 2; r++) {
      const out = [];
      for (let i = 0; i < cur.length - 1; i++) {
        const a = cur[i], b = cur[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        out.push(a);
        out.push([(a[0] + b[0]) / 2 + (rng() - .5) * len * .12, (a[1] + b[1]) / 2 + (rng() - .5) * len * .22]);
      }
      out.push(cur[cur.length - 1]);
      cur = out;
    }
    return cur;
  }
  /** One ridge across several screen widths. The middle one is the app's; the others vary it, lower to the left and
      higher to the right, so the range climbs on past the phone. */
  function ridgeAcross(k, t0, t1) {
    const src = RIDGES[k];
    if (t0 === 0 && t1 === 0) return src.map((p) => p.slice());
    const inner = src.filter((p) => p[0] >= 0 && p[0] < 1);
    const out = [];
    for (let t = t0; t <= t1; t++) {
      if (t === 0) { inner.forEach((p) => out.push([p[0], p[1]])); continue; }
      const r = seeded(500 + k * 97 + (t + 50) * 13), flip = t % 2 !== 0;
      const bias = (k === 0 ? -.075 : k === 1 ? -.04 : 0) * t;
      (flip ? inner.slice().reverse() : inner).forEach((p) => {
        let y = p[1] + (r() - .45) * .14 + bias;
        if (k === 0 && Math.abs(t) === 1 && y < .05 && t < 0) y = .05;
        out.push([t + (flip ? 1 - p[0] : p[0]), Math.max(-.6, Math.min(.92, y))]);
      });
    }
    out.sort((a, b) => a[0] - b[0]);
    out.unshift([t0 - .05, out[0][1] + .05]);
    out.push([t1 + 1.057, out[out.length - 1][1] + .05]);
    return out;
  }

  class Scene {
    /** el: a positioned container. opts: sky, extend (continue past the screen), screen() -> {x, y, w, h} inside el,
        vignette, life (animate the sky). */
    constructor(el, opts) {
      this.el = el;
      this.o = Object.assign({ sky: 'night', extend: false, screen: null, vignette: false, life: true }, opts || {});
      this.light = LIGHTS[this.o.sky] || LIGHTS.night;
      const mk = (cls) => { const c = document.createElement('canvas'); c.className = 'mtn-layer ' + cls; c.setAttribute('aria-hidden', 'true'); el.appendChild(c); return c; };
      this.cSky = mk('mtn-sky'); this.cLife = mk('mtn-life'); this.cAurora = mk('mtn-aurora'); this.cRidges = mk('mtn-ridges');
      this.visible = true; this.t0 = performance.now(); this.running = false;
      this.resize();
      if ('ResizeObserver' in global) new ResizeObserver(() => this.resize()).observe(el);
      if ('IntersectionObserver' in global) new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; this.kick(); }).observe(el);
    }
    setSky(name) { this.light = LIGHTS[name] || LIGHTS.night; this.paint(); }
    setLight(l) { this.light = l; this.paint(); }
    geo() {
      const W = this.el.clientWidth, H = this.el.clientHeight;
      const s = this.o.screen ? this.o.screen() : { x: 0, y: 0, w: W, h: H };
      const tall = s.h / Math.max(s.w, 1) >= 2;
      const top = s.y + s.h * (tall ? .50 : .56), ground = s.y + s.h * (tall ? .74 : .76);
      const t0 = this.o.extend ? Math.floor(-s.x / s.w) - 1 : 0, t1 = this.o.extend ? Math.ceil((W - s.x - s.w) / s.w) + 1 : 0;
      return { W, H, s, top, ground, span: ground - top, k: s.w / 402, t0, t1 };
    }
    resize() {
      const g = this.geo();
      if (!g.W || !g.H) return;
      const d = Math.min(global.devicePixelRatio || 1, 2);
      for (const c of [this.cSky, this.cLife, this.cAurora, this.cRidges]) { c.width = Math.round(g.W * d); c.height = Math.round(g.H * d); c.getContext('2d').setTransform(d, 0, 0, d, 0, 0); }
      this.g = g;
      this.ridges = [0, 1, 2, 3].map((k) => ridgeAcross(k, g.t0, g.t1));
      this.rough = this.ridges.map((r, k) => roughen(r, 7 + k * 13));
      this.prepLife();
      this.paint();
    }
    at(p) { const g = this.g; return [g.s.x + p[0] * g.s.w, g.top + p[1] * g.span]; }
    /** Highest points of the far ridge in container pixels (for landmark flags), highest first. */
    peaks() {
      const r = this.ridges[0], out = [];
      for (let i = 1; i < r.length - 1; i++) if (r[i][1] < r[i - 1][1] && r[i][1] < r[i + 1][1]) { const p = this.at(r[i]); out.push({ x: p[0], y: p[1], tile: Math.floor(r[i][0]) }); }
      return out.sort((a, b) => a.y - b.y);
    }
    paint() {
      if (!this.g) return;
      this.paintSky(); this.paintRidges(); this.paintLife(performance.now());
    }
    paintSky() {
      const g = this.g, l = this.light, ctx = this.cSky.getContext('2d'), s = g.s;
      ctx.clearRect(0, 0, g.W, g.H);
      const gr = ctx.createLinearGradient(0, s.y, 0, s.y + s.h);
      gr.addColorStop(0, col(l.top));
      gr.addColorStop(clamp01((g.top - s.y) * .62 / s.h), col(l.mid));
      gr.addColorStop(clamp01((g.top - s.y + g.span * .25) / s.h), col(l.horizon));
      gr.addColorStop(1, col(l.horizon));
      ctx.fillStyle = gr; ctx.fillRect(0, 0, g.W, g.H);
      const sx = s.x + s.w * l.sunX, sy = l.inBand >= .5 ? g.top + g.span * l.sunY : s.y + s.h * l.sunY;
      const night = l.time === 'night';
      if (l.glow > 1) {
        const a = night ? .2 : l.time === 'snow' ? .22 : .55, R = l.glow * g.k;
        const rg = ctx.createRadialGradient(sx, sy, 0, sx, sy, R);
        rg.addColorStop(0, col(l.sun, a)); rg.addColorStop(1, col(l.sun, 0));
        ctx.fillStyle = rg; ctx.fillRect(0, 0, g.W, g.H);
      }
      const d = l.disc * g.k;
      if (d > .5) { ctx.fillStyle = col(l.sun); ctx.beginPath(); ctx.arc(sx, sy, d, 0, 7); ctx.fill(); }
      if (night && d > .5) { ctx.fillStyle = col(mix(mix(l.top, l.mid, .5), l.sun, .14), .96); ctx.beginPath(); ctx.arc(sx - 6 * g.k, sy - 3 * g.k, d, 0, 7); ctx.fill(); }
    }
    paintRidges() {
      const g = this.g, l = this.light, ctx = this.cRidges.getContext('2d'), k1 = g.k;
      ctx.clearRect(0, 0, g.W, g.H);
      for (let k = 0; k < 4; k++) {
        const orig = this.ridges[k].map((p) => this.at(p)), rough = this.rough[k].map((p) => this.at(p)), haze = HAZE[k];
        const shape = new Path2D();
        shape.moveTo(-2, g.H); rough.forEach((p) => shape.lineTo(p[0], p[1])); shape.lineTo(g.W + 2, g.H); shape.closePath();
        ctx.fillStyle = col(mix(sc(l.rock, DEPTH[k]), l.fog, haze)); ctx.fill(shape);
        const foot = Math.max(...orig.map((p) => p[1])) + g.span * .5;
        ctx.save(); ctx.clip(shape);
        // a warm wash from the side the light comes from (per screen width, like on the phone)
        const wash = ctx.createLinearGradient(l.fromLeft >= .5 ? g.s.x : g.s.x + g.s.w, 0, g.s.x + g.s.w / 2, 0);
        wash.addColorStop(0, col(l.sun, .16 * (1 - haze))); wash.addColorStop(1, col(l.sun, 0));
        ctx.fillStyle = wash; ctx.fillRect(0, 0, g.W, g.H);
        // snow caps
        const line = l.snowLines[k];
        if (line > 0) {
          const rng = seeded(99 + k), ridge = this.ridges[k];
          ctx.fillStyle = col(mix(l.snow, l.fog, haze * .5));
          for (let i = 1; i < ridge.length - 1; i++) {
            if (!(ridge[i][1] < line && ridge[i][1] < ridge[i - 1][1] && ridge[i][1] < ridge[i + 1][1])) continue;
            const p = orig[i], d = (line - ridge[i][1]) * g.span * .55 + g.span * .035;
            ctx.beginPath(); ctx.moveTo(p[0] - 3 * d, p[1] - 40 * k1); ctx.lineTo(p[0] + 3 * d, p[1] - 40 * k1);
            for (let j = 0; j <= 12; j++) ctx.lineTo(p[0] + 3 * d - j * d / 2, p[1] + d * (j % 2 === 0 ? .8 : 1.15) + (rng() - .5) * d * .4);
            ctx.closePath(); ctx.fill();
          }
        }
        // the faces turned away from the light
        const n = orig.length, valley = (v) => v <= 0 || v >= n - 1 || (orig[v][1] >= orig[v - 1][1] && orig[v][1] >= orig[v + 1][1]);
        ctx.fillStyle = col(l.shadeTint, l.shade * (1 - haze * .6));
        for (let p = 1; p < n - 1; p++) {
          if (!(orig[p][1] < orig[p - 1][1] && orig[p][1] < orig[p + 1][1])) continue;
          let v = p;
          do { v += l.fromLeft >= .5 ? 1 : -1; } while (!valley(v));
          const a = Math.min(4 * p, 4 * v), b = Math.max(4 * p, 4 * v);
          let seg = rough.slice(a, b + 1);
          if (l.fromLeft < .5) seg = seg.reverse();
          const peak = rough[4 * p], low = rough[4 * v];
          ctx.beginPath(); ctx.moveTo(peak[0], peak[1]); seg.forEach((q) => ctx.lineTo(q[0], q[1]));
          ctx.lineTo(low[0] + (low[0] - peak[0]) * .15, foot); ctx.lineTo(peak[0] + (low[0] - peak[0]) * .32, foot); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
        // light catching the edges that face it
        if (k < 3) {
          ctx.beginPath();
          for (let i = 0; i < rough.length - 1; i++) {
            const a = rough[i], b = rough[i + 1];
            if (l.fromLeft >= .5 ? b[1] < a[1] : b[1] > a[1]) { ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
          }
          ctx.strokeStyle = col(l.rim, l.rimAlpha * (1 - haze * .7)); ctx.lineWidth = Math.max(.8, 1.1 * k1); ctx.stroke();
        }
        // mist in the valleys behind the next ridge (the middle screen's mean, so the band stays level)
        const mid = orig.filter((p) => p[0] >= g.s.x && p[0] <= g.s.x + g.s.w), m = (mid.length ? mid : orig);
        const mean = m.reduce((a, p) => a + p[1], 0) / m.length, y0 = mean + g.span * .035, y1 = y0 + g.span * .5;
        const mist = ctx.createLinearGradient(0, y0, 0, y1);
        mist.addColorStop(0, col(l.fog, 0)); mist.addColorStop(1, col(l.fog, .55 - k * .1));
        ctx.fillStyle = mist; ctx.fillRect(0, y0, g.W, y1 - y0);
      }
      // the ledge the steps stand on
      const rng = seeded(5), step = g.s.w / 24, rim = [];
      for (let x = Math.floor(-g.s.x / step) * step + g.s.x - step, i = 0; x <= g.W + step; x += step, i++) rim.push([x, g.ground + (rng() - .5) * 10 * k1 - Math.sin(i / 3) * 4 * k1]);
      const ledge = new Path2D(); ledge.moveTo(rim[0][0], g.H); rim.forEach((p) => ledge.lineTo(p[0], p[1])); ledge.lineTo(rim[rim.length - 1][0], g.H); ledge.closePath();
      const rock = sc(l.rock, .42), lg = ctx.createLinearGradient(0, g.ground, 0, g.ground + 160 * k1);
      lg.addColorStop(0, col(mix(rock, l.sun, .08))); lg.addColorStop(1, col(C(.05, .05, .06)));
      ctx.fillStyle = lg; ctx.fill(ledge);
      ctx.beginPath(); rim.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
      ctx.strokeStyle = col(l.rim, l.rimAlpha * .7); ctx.lineWidth = 1.5 * k1; ctx.stroke();
      if (this.o.vignette && (l.time === 'night' || l.time === 'aurora')) {
        const vg = ctx.createRadialGradient(g.W / 2, g.H * .52, g.W * .5, g.W / 2, g.H * .52, g.H * .72);
        vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)');
        ctx.fillStyle = vg; ctx.fillRect(0, 0, g.W, g.H);
      }
    }
    prepLife() {
      const g = this.g, area = Math.min(6, (g.W * g.H) / (g.s.w * g.s.h));
      const r = seeded(11), floorY = g.s.y + g.s.h * .74, n = Math.round(460 * area * .8);
      this.stars = [];
      for (let i = 0; i < n; i++) {
        let x = r() * g.W, y = r() * floorY;
        if (i % 3 === 0) { const t = r(); x = t * g.W; y = Math.max(0, g.s.y + g.s.h * (.5 - .42 * ((x - g.s.x) / g.s.w)) * .9 + (r() - .5) * 90 * g.k); if (y > floorY) y = r() * floorY; }
        const big = i % 19 === 0, tint = r();
        this.stars.push({ x, y, r: (big ? 1.4 + r() * .8 : .3 + r() * .7) * Math.max(.7, g.k), sp: .4 + r() * 1.6, ph: r() * 6.3, big, tw: i % 5 === 0 || big,
          light: (.15 + .5 * r()) * (.35 + .65 * (1 - y / (g.s.y + g.s.h * .95))), c: tint < .12 ? '255,230,199' : tint > .9 ? '209,230,255' : '255,255,255' });
      }
      const f = seeded(23); this.flakes = [];
      for (let i = 0; i < Math.round(140 * area); i++) this.flakes.push({ x: f() * g.W, y: f() * g.H, sp: (14 + f() * 26) * g.k, r: (.8 + f() * 1.8) * g.k, sw: f() * 6.3 });
      // a ready-made ray of light for each aurora tone
      this.rays = ['77,242,153', '64,204,217', '140,242,128'].map((c) => {
        const cv = document.createElement('canvas'); cv.width = 1; cv.height = 64;
        const x = cv.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 64);
        gr.addColorStop(0, 'rgba(' + c + ',1)'); gr.addColorStop(1, 'rgba(' + c + ',0)'); x.fillStyle = gr; x.fillRect(0, 0, 1, 64); return cv;
      });
      this.cAurora.style.filter = 'blur(' + Math.max(4, 9 * g.k) + 'px)';
    }
    paintLife(now) {
      const g = this.g, l = this.light, t = calm.matches ? 0 : (now - this.t0) / 1000;
      const ctx = this.cLife.getContext('2d'), ax = this.cAurora.getContext('2d');
      ctx.clearRect(0, 0, g.W, g.H); ax.clearRect(0, 0, g.W, g.H);
      const night = l.time === 'night' || l.time === 'aurora';
      const starA = night ? 1 : (l.stars || 0);
      if (starA > .02) {
        for (const s of this.stars) {
          const b = s.tw ? .55 + .45 * Math.sin(t * s.sp + s.ph) : 1;
          if (s.big) {
            const R = s.r * (3.5 + 1.5 * b), rg = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, R);
            rg.addColorStop(0, 'rgba(' + s.c + ',' + (.3 * b * starA) + ')'); rg.addColorStop(1, 'rgba(' + s.c + ',0)');
            ctx.fillStyle = rg; ctx.fillRect(s.x - R, s.y - R, R * 2, R * 2);
          }
          ctx.fillStyle = 'rgba(' + s.c + ',' + ((s.big ? .75 + .25 * b : s.light * b) * starA) + ')';
          ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill();
        }
      }
      if (l.time === 'aurora') {
        const step = 6 * g.k, w = 7 * g.k;
        for (let band = 0; band < 3; band++) {
          const base = g.s.y + g.s.h * (.14 + .09 * band), ray = this.rays[band];
          for (let x = -10; x < g.W + 10; x += step) {
            const kx = (x - g.s.x) / g.s.w;
            const top = base + (Math.sin(kx * 5 + t * .25 + band * 1.7) * 26 + Math.sin(kx * 13 - t * .4) * 8) * g.k;
            const len = (70 + 50 * Math.sin(kx * 9 + t * .5 + band)) * g.k;
            ax.globalAlpha = Math.max(0, .18 + .1 * Math.sin(kx * 7 - t * .6 + band * 2));
            ax.drawImage(ray, x - w / 2, top, w, len);
          }
        }
        ax.globalAlpha = 1;
      }
      if (l.time === 'snow') {
        ctx.fillStyle = '#fff';
        for (const f of this.flakes) {
          const y = ((f.y + t * f.sp) % (g.H + 10)) - 5, x = f.x + Math.sin(t * .7 + f.sw) * 10 * g.k;
          ctx.globalAlpha = .35 + .35 * (f.r / (2.6 * g.k)); ctx.beginPath(); ctx.arc(x, y, f.r, 0, 7); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      this.kick();
    }
    kick() {
      if (this.running || !this.visible || calm.matches || !this.o.life) return;
      const l = this.light, moving = l.time === 'night' || l.time === 'aurora' || l.time === 'snow' || (l.stars || 0) > .05;
      if (!moving) return;
      this.running = true;
      const loop = (now) => {
        this.running = false;
        if (!this.visible) return;
        if (!this.last || now - this.last > 33) { this.last = now; this.paintLife(now); } else this.kick();
      };
      requestAnimationFrame(loop);
    }
  }

  global.OneMountain = { Scene, LIGHTS, blend, SUMMIT_X };
})(window);
