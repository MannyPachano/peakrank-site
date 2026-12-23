/*
 * The animated sky behind the hero.
 *
 * Ported from .claude/mail/in/033-ref/animated-background.html with the drawing
 * logic unchanged. What changed for the real site:
 *   - the draft's preview control panel, its clock label and the sample hero
 *     text are gone;
 *   - the canvas fills the hero rather than the viewport, so it is sized from
 *     its own box;
 *   - seasons follow the visitor's date instead of cycling every 28 seconds;
 *   - the sun and moon are hit tested against the canvas box;
 *   - the loop stops while the hero is off screen or the tab is hidden.
 *
 * Plain JavaScript in public/ on purpose: one cached file for all 40 pages,
 * loaded with defer so it cannot delay the first paint. It mounts itself into
 * the .stars element every hero already carries, so no page or partial needed
 * editing. Where there is no .stars element nothing happens and the hero keeps
 * its plain background.
 *
 * Clouds fade out as they drift behind the hero's words, and the sun dims
 * there, so white text never sits on white (045).
 *
 * prefers-reduced-motion draws one still frame and no easter eggs, which the
 * ported logic honours through its `reduce` flag.
 */
(function () {
  var host = document.querySelector(".page-header .stars, .hero .stars, .stars");
  if (!host) return;
  host.innerHTML = '<canvas id="pr-sky" aria-hidden="true"></canvas>';
  host.classList.add("stars--live");

  /*
   * The note goes on the hero itself, not inside .stars. .stars is absolutely
   * positioned over the whole hero, so a child of it can only ever sit on top
   * of the copy. As the hero's own last child the note can be absolute in the
   * bottom corner on a wide screen and static, under everything, on a phone.
   */
  var heroEl = host.closest(".page-header, .hero") || host.parentElement;
  var noteEl = document.createElement("p");
  noteEl.className = "sky-note";
  noteEl.id = "pr-sky-note";
  noteEl.setAttribute("role", "status");
  heroEl.appendChild(noteEl);
  document.documentElement.classList.add("sky-on");

  /* One line for anyone who opens the console. */
  console.log("Built by hand by Manny Pachano. Type peak on the homepage.");

  {
  const c = document.getElementById('pr-sky'), x = c.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = id => document.getElementById(id);
  let W = 0, H = 0;
  const TAU = Math.PI * 2;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpC = (a, b, t) => a.map((v, i) => Math.round(lerp(v, b[i], t)));
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const rgb = a => `rgb(${a})`;
  const rgba = (a, al) => `rgba(${a},${al})`;

  const SEASONS = ['winter', 'spring', 'summer', 'autumn'];
  const NIGHT = {
    winter: {top: [6, 15, 31], bot: [16, 34, 62], glow: [111, 175, 232], ga: .10, m: ['#13294a', '#0c1b31', '#071222']},
    spring: {top: [6, 15, 31], bot: [14, 36, 58], glow: [120, 200, 170], ga: .08, m: ['#142c48', '#0c1d30', '#081423']},
    summer: {top: [8, 15, 33], bot: [36, 30, 50], glow: [255, 138, 61], ga: .14, m: ['#1b2744', '#111a31', '#0a1224']},
    autumn: {top: [7, 14, 30], bot: [30, 30, 46], glow: [255, 160, 92], ga: .11, m: ['#1a2640', '#10192c', '#0a1222']},
  };
  const DAY = {
    winter: {top: [27, 64, 108], bot: [128, 164, 200], m: ['#4b6788', '#33506f', '#1f3550']},
    spring: {top: [22, 76, 128], bot: [126, 182, 212], m: ['#4a7079', '#33555f', '#213b45']},
    summer: {top: [18, 80, 140], bot: [158, 196, 220], m: ['#566a84', '#3c4f69', '#27384f']},
    autumn: {top: [30, 68, 112], bot: [176, 172, 178], m: ['#68646f', '#4b4b5c', '#30354a']},
  };
  const SUN = {winter: [7.3, 17.5], spring: [6.8, 19.6], summer: [6.3, 20.6], autumn: [7.2, 18.9]};

  let season = {cur: 'winter', next: 'winter', mix: 1, mode: 'date', t: 0};
  const CYCLE_SEASON = 28;
  function seasonByDate() { const m = new Date().getMonth(); return m < 2 || m == 11 ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'autumn'; }
  season.cur = season.next = seasonByDate();

  function clockHours() { const d = new Date(); return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600; }
  let timeMode = 'clock', tod = clockHours(), todTarget = null, todSpeed = 0;

  let stars = [], wind = [], parts = [], clouds = [], shoot = null, acc = 0;
  let summit = {x: 0, y: 0}, camp = {x: 0, y: 0};
  const eggs = {};
  let t = 0, last = performance.now();
  let visible = true, onScreen = true, running = false;
  /* One way into the loop, so it is never started twice. */
  function kick() { if (reduce) { frame(performance.now()); return; } if (running) return; running = true; requestAnimationFrame(frame); }
  let sunPos = null, moonPos = null;

  function ridgeY(i, px) {
    const u = px / W, base = [0.60, 0.70, 0.81][i] * H;
    let y = base + Math.sin(u * 6.1 + i * 1.3) * H * .032 + Math.sin(u * 13.7 + i * 2.1) * H * .016 + Math.sin(u * 31 + i * 4) * H * .006;
    if (i === 0) y -= H * .17 * Math.exp(-(((u - .72) / .085) ** 2)) + H * .06 * Math.exp(-(((u - .55) / .06) ** 2));
    if (i === 1) y -= H * .05 * Math.exp(-(((u - .28) / .1) ** 2));
    return y;
  }
  function slope(i, px) { return (ridgeY(i, px + 2) - ridgeY(i, px - 2)) / 4; }

  function makeCloud() {
    const w = rnd(160, 300), h = w * .42, cv = document.createElement('canvas');
    cv.width = w; cv.height = h; const g = cv.getContext('2d');
    for (let i = 0; i < 9; i++) {
      const cx = rnd(w * .18, w * .82), cy = rnd(h * .45, h * .7), r = rnd(h * .22, h * .42) * (1 - Math.abs(cx / w - .5) * .9);
      const rg = g.createRadialGradient(cx, cy - r * .2, 0, cx, cy, r);
      rg.addColorStop(0, 'rgba(255,255,255,.95)'); rg.addColorStop(.7, 'rgba(240,246,252,.75)'); rg.addColorStop(1, 'rgba(230,238,248,0)');
      g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
    }
    const sh = g.createLinearGradient(0, h * .55, 0, h); sh.addColorStop(0, 'rgba(150,170,195,0)'); sh.addColorStop(1, 'rgba(150,170,195,.35)');
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = sh; g.fillRect(0, 0, w, h);
    return cv;
  }
  /*
   * Where the hero's words are, in canvas pixels. Each block is measured by its
   * text rather than its box, so the empty half of a wide heading stays sky.
   */
  let words = [], shade = null;
  function readWords() {
    const o = c.getBoundingClientRect(), r = document.createRange();
    words = []; shade = null;
    if (!heroEl) return;
    heroEl.querySelectorAll('h1, p:not(.sky-note), li, .ghost').forEach(el => {
      if (el.closest('.card')) return;
      r.selectNodeContents(el); const b = r.getBoundingClientRect();
      if (b.width && b.height) words.push([b.left - o.left, b.top - o.top, b.right - o.left, b.bottom - o.top]);
    });
    /* A soft dark shape under the words, drawn once at an eighth of the size.
       Only the shadow lands on it: the rectangles themselves are off its edge. */
    if (!words.length || !W || !H) return;
    shade = document.createElement('canvas'); shade.width = Math.ceil(W / 8); shade.height = Math.ceil(H / 8);
    const g = shade.getContext('2d'); g.shadowColor = 'rgb(6,15,31)'; g.shadowBlur = 14; g.shadowOffsetX = 5000;
    for (const w of words) g.fillRect(w[0] / 8 - 4 - 5000, w[1] / 8 - 4, (w[2] - w[0]) / 8 + 8, (w[3] - w[1]) / 8 + 8);
  }
  /* 0 where a shape touches the words, 1 once it is `soft` pixels clear. */
  function clearOf(l, tp, rt, b, soft) {
    let d = soft;
    for (const w of words) d = Math.min(d, Math.hypot(Math.max(w[0] - rt, l - w[2], 0), Math.max(w[1] - b, tp - w[3], 0)));
    return smooth(0, soft, d);
  }
  function newWind(init) { return {x: init ? rnd(-W, W) : rnd(-W * .6, -100), y: rnd(H * .08, H * .7), len: rnd(120, 320), sp: rnd(18, 40), a: rnd(.04, .09), amp: rnd(6, 18), ph: rnd(0, TAU)}; }
  function resize() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = c.clientWidth; H = c.clientHeight;
    c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
    readWords();
    stars = Array.from({length: Math.round(W * H / 2600)}, () => ({x: rnd(0, W), y: rnd(0, H * .78), r: Math.random() < .08 ? rnd(1.1, 1.8) : rnd(.3, 1), a: rnd(.35, 1), sp: rnd(.4, 1.6), ph: rnd(0, TAU), warm: Math.random() < .15}));
    wind = Array.from({length: 12}, () => newWind(true));
    clouds = Array.from({length: Math.max(4, Math.round(W / 260))}, () => ({img: makeCloud(), x: rnd(-200, W), y: rnd(H * .06, H * .34), s: rnd(.55, 1.15), sp: rnd(6, 14)}));
    let best = 0;
    for (let px = W * .6; px < W * .85; px += 2) if (!best || ridgeY(0, px) < ridgeY(0, best)) best = px;
    summit = {x: best, y: ridgeY(0, best)};
    camp = {x: best - W * .085, y: ridgeY(0, best - W * .085)};
  }

  function note(msg) { const n = $('pr-sky-note'); n.textContent = msg; n.classList.add('show'); clearTimeout(note.h); note.h = setTimeout(() => n.classList.remove('show'), 7000); }

  const PRESET = {sunrise: s => SUN[s][0] + .25, day: () => 13, sunset: s => SUN[s][1] - .2, night: () => 22.5};
  function goTime(h, secs = 3) { todTarget = h; const dist = (h - tod + 24) % 24; todSpeed = Math.max(dist / secs, .5); }
  function sunState() {
    const s = season, [r0, s0] = SUN[s.cur], [r1, s1] = SUN[s.next];
    const rise = lerp(r0, r1, s.mix), set = lerp(s0, s1, s.mix);
    let e;
    if (tod >= rise && tod <= set) e = Math.sin(Math.PI * (tod - rise) / (set - rise));
    else { const nl = 24 - (set - rise), q = ((tod - set + 24) % 24) / nl; e = -Math.sin(Math.PI * q); }
    const dp = clamp((tod - rise) / (set - rise), -.1, 1.1);
    const nq = ((tod - set + 24) % 24) / (24 - (set - rise));
    return {e, dp, nq, rise, set};
  }

  const PHASE = (((Date.now() / 864e5 - 10962.7586) / 29.530588853) % 1 + 1) % 1;

  const DAY_EGGS = ['banner', 'hikers', 'balloons', 'geese', 'glider', 'plane', 'rainbow', 'solar'];
  const TEXT = {
    hikers: 'A group of hikers is heading for the summit to plant the #1 flag.',
    banner: 'A plane towing a #1 on Google banner.',
    balloons: 'Hot air balloons drifting with the wind.',
    geese: 'Geese flying south in a V.',
    glider: 'A paraglider riding the wind off the ridge.',
    plane: 'A plane passing high overhead.',
    rainbow: 'A passing shower, then a rainbow.',
    solar: 'Solar eclipse. The moon slides in front of the sun and the day goes dark for a moment.',
    headlamps: 'Night hikers with headlamps, climbing for the sunrise.',
    campfire: 'Someone made camp on the ridge tonight.',
    meteors: 'Meteor shower. Bits of comet dust burning up as Earth passes through them.',
    aurora: 'Northern lights. Particles from the sun lighting up the upper atmosphere.',
    comet: 'A comet is crossing the sky. You found one of the rare ones.',
    lunar: 'Lunar eclipse. Earth passes between the sun and the moon, and the moon turns copper red.',
  };
  let lastLight = 1;
  const dayLight = () => lastLight;
  function start(k, quiet) {
    const isDay = DAY_EGGS.includes(k), light = dayLight();
    if (!quiet && isDay && light < .6) { timeMode = 'fixed'; setActive('time', 'day'); goTime(PRESET.day(), 2.5); setTimeout(() => start(k), 2800); return; }
    if (!quiet && !isDay && light > .4) { timeMode = 'fixed'; setActive('time', 'night'); goTime(PRESET.night(), 2.5); setTimeout(() => start(k), 2800); return; }
    const S = {t0: t};
    if (k === 'hikers' || k === 'headlamps') { S.n = 5 + Math.floor(Math.random() * 3); S.x0 = summit.x - W * .23; S.v = clamp(W * .009, 7, 13); S.gap = clamp(W * .011, 10, 16); }
    if (k === 'balloons') S.list = Array.from({length: 1 + Math.floor(Math.random() * 3)}, (_, i) => ({x: -60 - i * rnd(120, 260), y: rnd(H * .16, H * .38), s: rnd(.7, 1.15), ph: rnd(0, TAU), sp: rnd(14, 22), col: [['#ff8a3d', '#f4efe6'], ['#2f5f93', '#f4efe6'], ['#ff8a3d', '#1d3a5f']][i % 3], burn: 0}));
    if (k === 'geese') { S.dir = Math.random() < .5 ? 1 : -1; S.y = rnd(H * .12, H * .26); S.n = 9; }
    if (k === 'glider') { S.x = W * .5; S.y = H * .2; }
    if (k === 'banner') { S.dir = Math.random() < .5 ? 1 : -1; S.y = rnd(H * .1, H * .2); }
    if (k === 'plane') { S.y = rnd(H * .06, H * .14); S.dir = Math.random() < .5 ? 1 : -1; S.trail = []; }
    if (k === 'meteors') S.len = quiet === 'calendar' ? 1e9 : 22;
    eggs[k] = S;
    if (!quiet) note(TEXT[k]);
  }
  function stop(k) { delete eggs[k]; }

  function hiker(hx, gy, h, phase, moving, col, lamp) {
    const sw = moving ? Math.sin(phase) * .45 : 0;
    const hipY = gy - h * .46, shX = hx + h * .1, shY = gy - h * .86;
    x.strokeStyle = col; x.fillStyle = col; x.lineCap = 'round'; x.lineWidth = Math.max(1.2, h * .14);
    x.beginPath();
    x.moveTo(hx, hipY); x.lineTo(hx + Math.sin(sw) * h * .46, gy - (moving ? Math.max(0, Math.cos(phase)) * h * .06 : 0));
    x.moveTo(hx, hipY); x.lineTo(hx - Math.sin(sw) * h * .46, gy - (moving ? Math.max(0, -Math.cos(phase)) * h * .06 : 0));
    x.moveTo(hx, hipY); x.lineTo(shX, shY); x.stroke();
    x.beginPath(); x.arc(shX + h * .06, shY - h * .16, h * .13, 0, TAU); x.fill();
    x.fillRect(hx - h * .26, shY + h * .02, h * .24, h * .32);
    x.lineWidth = Math.max(.8, h * .07); x.beginPath();
    const pa = moving ? Math.sin(phase + 1.2) * .25 : .1;
    x.moveTo(shX + h * .1, shY + h * .2); x.lineTo(shX + h * .32 + Math.sin(pa) * h * .3, gy); x.stroke();
    if (lamp) {
      const lx = shX + h * .16, ly = shY - h * .18;
      const bg = x.createRadialGradient(lx, ly, 0, lx, ly, h * 1.7);
      bg.addColorStop(0, 'rgba(255,236,170,.45)'); bg.addColorStop(1, 'rgba(255,236,170,0)');
      x.fillStyle = bg; x.beginPath(); x.moveTo(lx, ly); x.arc(lx, ly, h * 1.7, -.3, .3); x.fill();
      x.fillStyle = '#fff3c4'; x.beginPath(); x.arc(lx, ly, Math.max(1, h * .1), 0, TAU); x.fill();
    }
  }
  function flag(fx, fy, h, raise, col) {
    const ph = h * 2.6 * raise, fw = h * 2.3, fh = h * 1.25, top = fy - ph;
    x.strokeStyle = col; x.lineWidth = Math.max(1, h * .1); x.beginPath(); x.moveTo(fx, fy); x.lineTo(fx, top); x.stroke();
    if (raise < .35) return;
    const wave = u => h * .12 * Math.sin(t * 5 - u * 4) * u;
    x.fillStyle = '#ff8a3d'; x.beginPath(); x.moveTo(fx, top);
    for (let i = 0; i <= 10; i++) { const u = i / 10; x.lineTo(fx + u * fw, top + wave(u)); }
    for (let i = 10; i >= 0; i--) { const u = i / 10; x.lineTo(fx + u * fw, top + fh + wave(u)); }
    x.fill();
    x.save(); x.globalAlpha *= smooth(.35, .8, raise);
    x.fillStyle = '#0b1a2f'; x.font = `800 ${Math.round(fh * .78)}px "Roboto Slab", Georgia, serif`; x.textBaseline = 'middle'; x.textAlign = 'center';
    x.fillText('#1', fx + fw * .5, top + fh * .53 + wave(.5)); x.restore();
  }
  function bannerPlane(E, light) {
    const p = (t - E.t0) / 38; if (p >= 1) { stop('banner'); return; }
    const dir = E.dir, px = dir > 0 ? W * (-.25 + 1.5 * p) : W * (1.25 - 1.5 * p), py = E.y + Math.sin(t * .8) * 4;
    const a = smooth(.08, .5, light); x.save(); x.globalAlpha = a;
    // plane
    x.fillStyle = '#e8eef7'; x.beginPath(); x.ellipse(px, py, 13, 3.6, 0, 0, TAU); x.fill();
    x.fillRect(px - 2, py - 10, 5, 20); x.fillRect(px - dir * 11, py - 6, 2.5, 7);
    x.fillStyle = '#ff8a3d'; x.fillRect(px + dir * 6 - 1.5, py - 2, 3, 2);
    // tow line and banner
    const bw = 150, bh = 26, bx0 = px - dir * 30;
    x.strokeStyle = 'rgba(230,235,245,.8)'; x.lineWidth = .8; x.beginPath(); x.moveTo(px - dir * 12, py); x.lineTo(bx0, py); x.stroke();
    const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push([bx0 - dir * u * bw, py - bh / 2 + Math.sin(t * 6 - u * 7) * 2.5 * u]); }
    x.fillStyle = '#f7f2e8'; x.beginPath(); pts.forEach(([a1, b1], i) => i ? x.lineTo(a1, b1) : x.moveTo(a1, b1)); for (let i = 16; i >= 0; i--) x.lineTo(pts[i][0], pts[i][1] + bh); x.fill();
    x.fillStyle = '#0b1a2f'; x.font = '700 14px Roboto, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const mid = pts[8]; x.fillText('#1 on Google', mid[0], mid[1] + bh / 2 + 1);
    x.fillStyle = '#ff8a3d'; x.fillRect(Math.min(pts[16][0], pts[0][0]) - (dir > 0 ? 0 : 0), pts[dir > 0 ? 16 : 16][1], 3, bh);
    x.restore();
  }
  function bird(bx, by, s, flap, col) {
    const w = Math.sin(flap) * s * .55;
    x.strokeStyle = col; x.lineWidth = Math.max(1, s * .18); x.lineCap = 'round';
    x.beginPath(); x.moveTo(bx - s, by - w); x.quadraticCurveTo(bx - s * .45, by - w * .2 - s * .15, bx, by); x.quadraticCurveTo(bx + s * .45, by - w * .2 - s * .15, bx + s, by - w); x.stroke();
  }
  function balloon(b, al) {
    const r = clamp(H * .03, 14, 30) * b.s, bx = b.x, by = b.y + Math.sin(t * .6 + b.ph) * 6;
    x.save(); x.globalAlpha = al;
    x.save(); x.beginPath();
    x.moveTo(bx, by + r * 1.25); x.bezierCurveTo(bx - r * .5, by + r * .9, bx - r * 1.05, by + r * .35, bx - r, by - r * .15);
    x.arc(bx, by - r * .15, r, Math.PI, 0); x.bezierCurveTo(bx + r * 1.05, by + r * .35, bx + r * .5, by + r * .9, bx, by + r * 1.25); x.closePath(); x.clip();
    for (let i = -3; i < 3; i++) { x.fillStyle = b.col[(i + 3) % 2]; x.fillRect(bx + i * r / 3, by - r * 1.3, r / 3 + .5, r * 2.7); }
    const sh = x.createLinearGradient(bx - r, 0, bx + r, 0); sh.addColorStop(0, 'rgba(255,255,255,.18)'); sh.addColorStop(.6, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.28)');
    x.fillStyle = sh; x.fillRect(bx - r * 1.2, by - r * 1.3, r * 2.4, r * 2.7);
    x.restore();
    x.strokeStyle = 'rgba(30,30,40,.75)'; x.lineWidth = .8; x.beginPath();
    x.moveTo(bx - r * .32, by + r * 1.12); x.lineTo(bx - r * .2, by + r * 1.55); x.moveTo(bx + r * .32, by + r * 1.12); x.lineTo(bx + r * .2, by + r * 1.55); x.stroke();
    x.fillStyle = '#5b3b23'; x.fillRect(bx - r * .22, by + r * 1.55, r * .44, r * .3);
    if (b.burn > 0) { const fg = x.createRadialGradient(bx, by + r * 1.3, 0, bx, by + r * 1.3, r * .5); fg.addColorStop(0, `rgba(255,190,90,${b.burn})`); fg.addColorStop(1, 'rgba(255,190,90,0)'); x.fillStyle = fg; x.fillRect(bx - r * .5, by + r * .8, r, r); }
    x.restore();
  }

  /* 034: the hero copy sits in the left 55%. Snow and leaves crossing it at full
     strength made the headline hard to read, so they are halved over that band
     and fade back to full across the next 10% rather than stepping. */
  function textDim(px) {
    return 0.5 + 0.5 * smooth(W * 0.55, W * 0.65, px);
  }

  function spawn(s, light) {
    if (s === 'winter') return {k: 'snow', x: rnd(-50, W), y: -10, r: rnd(.8, 2.6), vy: rnd(14, 38), ph: rnd(0, TAU), a: rnd(.5, .9)};
    if (s === 'autumn') return {k: 'leaf', x: rnd(-80, W * .8), y: -10, s: rnd(3.5, 6.5), vy: rnd(16, 30), rot: rnd(0, TAU), vr: rnd(-1.6, 1.6), ph: rnd(0, TAU), col: ['#ff8a3d', '#e56a1a', '#c9852f', '#a8552a', '#d9a13a'][Math.floor(Math.random() * 5)], a: rnd(.55, .9)};
    if (s === 'spring' && light > .5) return {k: 'petal', x: rnd(-80, W * .8), y: -10, s: rnd(2.5, 4), vy: rnd(12, 22), rot: rnd(0, TAU), vr: rnd(-2, 2), ph: rnd(0, TAU), a: rnd(.6, .9)};
    if ((s === 'spring' || s === 'summer') && light < .3) return {k: 'fly', x: rnd(0, W), y: rnd(H * .58, H * .97), ph: rnd(0, TAU), sp: rnd(.3, .8), life: 0, max: rnd(5, 10)};
    return null;
  }
  function rate(s, light) { return {winter: 18, autumn: 6, spring: 5, summer: light < .3 ? 4 : 0}[s]; }

  function frame(now) {
    const dt = Math.min((now - last) / 1000, .05); last = now; t += dt;

    if (season.mode === 'auto') { season.t += dt; if (season.t > CYCLE_SEASON) { season.t = 0; setSeason(SEASONS[(SEASONS.indexOf(season.next) + 1) % 4]); } }
    if (season.mix < 1) season.mix = Math.min(1, season.mix + dt / 4);
    if (season.mix >= 1) season.cur = season.next;
    const sc = season.cur, sn = season.next, m = season.mix;

    if (todTarget !== null) { const dist = (todTarget - tod + 24) % 24, step = todSpeed * dt; if (dist <= step || dist > 23.95) { tod = todTarget; todTarget = null; } else tod = (tod + step) % 24; }
    else if (timeMode === 'clock') tod = clockHours();
    else if (timeMode === 'cycle') tod = (tod + dt * 24 / 80) % 24;
    const sun = sunState();
    let eclDark = 0, eclP = -1;
    if (eggs.solar) { eclP = (t - eggs.solar.t0) / 18; if (eclP >= 1) stop('solar'); else eclDark = smooth(.3, .47, eclP) * (1 - smooth(.53, .7, eclP)); }
    const light = smooth(-.1, .16, sun.e) * (1 - .88 * eclDark);
    lastLight = light;
    const twi = Math.exp(-((sun.e / .13) ** 2)) * (1 - eclDark);
    const gust = (Math.sin(t * .25) + Math.sin(t * .11 + 1)) * .5;

    // sky
    const NA = NIGHT[sc], NB = NIGHT[sn], DA = DAY[sc], DB = DAY[sn];
    let top = lerpC(lerpC(NA.top, NB.top, m), lerpC(DA.top, DB.top, m), light);
    let bot = lerpC(lerpC(NA.bot, NB.bot, m), lerpC(DA.bot, DB.bot, m), light);
    bot = lerpC(bot, [242, 132, 82], twi * .55); top = lerpC(top, [58, 52, 96], twi * .35);
    if (eggs.rainbow) { const rp = t - eggs.rainbow.t0, grey = smooth(0, 3, rp) * (1 - smooth(9, 13, rp)); top = lerpC(top, [70, 84, 100], grey * .45 * light); bot = lerpC(bot, [130, 140, 150], grey * .45 * light); }
    let g = x.createLinearGradient(0, 0, 0, H * .85);
    g.addColorStop(0, rgb(top)); g.addColorStop(1, rgb(bot));
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    const gc = lerpC(NA.glow, NB.glow, m), ga = lerp(NA.ga, NB.ga, m) * (1 - light);
    let rg = x.createRadialGradient(W * .7, H * .85, 0, W * .7, H * .85, Math.max(W, H) * .7);
    rg.addColorStop(0, rgba(gc, ga)); rg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = rg; x.fillRect(0, 0, W, H);

    // stars
    const starA = (1 - light) * (1 - twi * .5);
    if (starA > .02) for (const s of stars) {
      s.x += (2 + gust * 2) * dt * .6; if (s.x > W + 2) s.x = -2;
      const tw = reduce ? 1 : .55 + .45 * Math.sin(t * s.sp + s.ph);
      x.globalAlpha = s.a * tw * starA; x.fillStyle = s.warm ? '#ffd56b' : '#e8eef7';
      x.beginPath(); x.arc(s.x, s.y, s.r, 0, TAU); x.fill();
    }
    x.globalAlpha = 1;

    // sun
    sunPos = null;
    if (sun.e > -.12) {
      const sx = W * (.42 + .52 * sun.dp), sy = H * (.66 - .52 * Math.max(sun.e, -.2)), sr = clamp(Math.min(W, H) * .032, 18, 34);
      sunPos = {x: sx, y: sy, r: sr};
      const col = lerpC([255, 244, 214], [255, 170, 100], twi);
      rg = x.createRadialGradient(sx, sy, sr * .5, sx, sy, sr * 7);
      rg.addColorStop(0, rgba(col, .45 * (1 - eclDark))); rg.addColorStop(1, rgba(col, 0)); x.fillStyle = rg; x.fillRect(sx - sr * 7, sy - sr * 7, sr * 14, sr * 14);
      if (eggs.solar && eclDark > .5) {
        const cg = x.createRadialGradient(sx, sy, sr * .95, sx, sy, sr * 3.2);
        cg.addColorStop(0, `rgba(235,240,255,${.9 * eclDark})`); cg.addColorStop(.25, `rgba(200,215,255,${.3 * eclDark})`); cg.addColorStop(1, 'rgba(200,215,255,0)');
        x.fillStyle = cg; x.beginPath(); x.arc(sx, sy, sr * 3.2, 0, TAU); x.fill();
      }
      x.globalAlpha = eggs.solar ? 1 : .25 + .75 * clearOf(sx - sr, sy - sr, sx + sr, sy + sr, 40);
      x.fillStyle = rgb(col); x.beginPath(); x.arc(sx, sy, sr, 0, TAU); x.fill(); x.globalAlpha = 1;
      if (eggs.solar) { const off = (eclP - .5) * 5.2 * sr; x.fillStyle = rgb(lerpC(top, [8, 12, 22], .75)); x.beginPath(); x.arc(sx + off, sy - off * .12, sr * 1.03, 0, TAU); x.fill(); }
    }

    // moon (real phase)
    moonPos = null;
    if (sun.e < .1) {
      const ma = 1 - smooth(-.05, .1, sun.e);
      const mx = W * (.5 + .44 * sun.nq), my = H * (.42 - .3 * Math.sin(Math.PI * sun.nq)), mr = clamp(Math.min(W, H) * .026, 14, 26);
      moonPos = {x: mx, y: my, r: mr};
      let ecl = 0; if (eggs.lunar) { const p = (t - eggs.lunar.t0) / 16; if (p >= 1) stop('lunar'); else ecl = smooth(0, .3, p) * (1 - smooth(.7, 1, p)); }
      x.globalAlpha = ma * (eggs.lunar ? 1 : .15 + .85 * clearOf(mx - mr, my - mr, mx + mr, my + mr, 40));
      rg = x.createRadialGradient(mx, my, mr * .8, mx, my, mr * 4.5);
      rg.addColorStop(0, ecl > .05 ? `rgba(190,80,45,${.12 + .1 * ecl})` : 'rgba(232,238,247,.12)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = rg; x.fillRect(mx - mr * 5, my - mr * 5, mr * 10, mr * 10);
      x.save(); x.beginPath(); x.arc(mx, my, mr, 0, TAU); x.clip();
      const dark = 'rgb(24,38,62)', lit = rgb(lerpC([238, 232, 214], [176, 74, 40], ecl));
      x.fillStyle = dark; x.fillRect(mx - mr, my - mr, mr * 2, mr * 2);
      x.fillStyle = lit;
      if (eggs.lunar) { x.beginPath(); x.arc(mx, my, mr, 0, TAU); x.fill(); }
      else {
        const waxing = PHASE < .5, k = Math.cos(PHASE * TAU);
        x.beginPath(); x.arc(mx, my, mr, -Math.PI / 2, Math.PI / 2, !waxing); x.closePath(); x.fill();
        x.fillStyle = k > 0 ? dark : lit; x.beginPath(); x.ellipse(mx, my, Math.abs(k) * mr + .01, mr, 0, 0, TAU); x.fill();
      }
      x.fillStyle = 'rgba(120,110,100,.16)';
      [[.3, -.25, .18], [-.2, .3, .14], [.1, .45, .1], [-.35, -.1, .12]].forEach(([a, b, r]) => { x.beginPath(); x.arc(mx + a * mr, my + b * mr, r * mr, 0, TAU); x.fill(); });
      if (ecl > 0) { x.fillStyle = `rgba(60,12,6,${.35 * ecl})`; x.fillRect(mx - mr, my - mr, mr * 2, mr * 2); }
      x.restore(); x.globalAlpha = 1;
      if (ecl > 0) { x.fillStyle = `rgba(3,8,18,${.2 * ecl})`; x.fillRect(0, 0, W, H); }
    }
    if (eclDark > .2) { for (const s of stars) { if (s.r < 1) continue; x.globalAlpha = s.a * eclDark * .8; x.fillStyle = '#e8eef7'; x.beginPath(); x.arc(s.x, s.y, s.r, 0, TAU); x.fill(); } x.globalAlpha = 1; }

    // night sky eggs
    if (!reduce && !shoot && light < .3 && Math.random() < dt / 14) shoot = {x: rnd(W * .1, W * .7), y: rnd(H * .05, H * .35), l: 0};
    if (shoot) { shoot.l += dt; const p = shoot.l / .9, sx = shoot.x + p * 260, sy = shoot.y + p * 110;
      const lg = x.createLinearGradient(sx - 90, sy - 38, sx, sy); lg.addColorStop(0, 'rgba(232,238,247,0)'); lg.addColorStop(1, `rgba(232,238,247,${.7 * (1 - p) * (1 - light)})`);
      x.strokeStyle = lg; x.lineWidth = 1.3; x.beginPath(); x.moveTo(sx - 90, sy - 38); x.lineTo(sx, sy); x.stroke(); if (p >= 1) shoot = null; }
    if (eggs.meteors) {
      const E = eggs.meteors; if (t - E.t0 > E.len) stop('meteors');
      E.q = E.q || []; if (!reduce && Math.random() < dt * 2.4) E.q.push({x: W * .28 + rnd(-50, 50), y: H * .1 + rnd(-30, 30), a: rnd(.25, 1.25), l: 0, len: rnd(60, 150)});
      for (let i = E.q.length - 1; i >= 0; i--) { const q = E.q[i]; q.l += dt * 1.6; const d = q.l * 420, qx = q.x + Math.cos(q.a) * d, qy = q.y + Math.sin(q.a) * d, al = Math.max(0, 1 - q.l) * (1 - light);
        const mg = x.createLinearGradient(qx - Math.cos(q.a) * q.len, qy - Math.sin(q.a) * q.len, qx, qy); mg.addColorStop(0, 'rgba(232,238,247,0)'); mg.addColorStop(1, `rgba(255,240,200,${.85 * al})`);
        x.strokeStyle = mg; x.lineWidth = 1.2; x.beginPath(); x.moveTo(qx - Math.cos(q.a) * q.len, qy - Math.sin(q.a) * q.len); x.lineTo(qx, qy); x.stroke(); if (q.l >= 1) E.q.splice(i, 1); }
    }
    if (eggs.comet) { const p = (t - eggs.comet.t0) / 26; if (p >= 1) stop('comet'); else {
      const cx = W * (-.1 + 1.2 * p), cy = H * (.1 + .08 * p), f = Math.sin(Math.PI * p) * (1 - light);
      const tg = x.createLinearGradient(cx, cy, cx - 200, cy - 44); tg.addColorStop(0, `rgba(180,225,255,${.6 * f})`); tg.addColorStop(1, 'rgba(180,225,255,0)');
      x.strokeStyle = tg; x.lineWidth = 3.5; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx, cy); x.quadraticCurveTo(cx - 100, cy - 14, cx - 200, cy - 44); x.stroke();
      x.lineWidth = 1.2; x.strokeStyle = `rgba(255,230,200,${.35 * f})`; x.beginPath(); x.moveTo(cx, cy); x.quadraticCurveTo(cx - 80, cy - 30, cx - 150, cy - 70); x.stroke();
      x.fillStyle = `rgba(235,248,255,${.95 * f})`; x.beginPath(); x.arc(cx, cy, 2.6, 0, TAU); x.fill(); } }
    if (eggs.aurora) { const p = (t - eggs.aurora.t0) / 32; if (p >= 1) stop('aurora'); else { const f = Math.sin(Math.PI * p) * (1 - light);
      x.save(); x.globalCompositeOperation = 'lighter';
      for (let b = 0; b < 3; b++) { x.beginPath();
        for (let px = 0; px <= W; px += 14) { const yy = H * (.28 + b * .06) + Math.sin(px * .004 + t * .35 + b * 1.7) * H * .05 + Math.sin(px * .011 + t * .2) * H * .015; px ? x.lineTo(px, yy) : x.moveTo(px, yy); }
        x.lineTo(W, H * .62); x.lineTo(0, H * .62); x.closePath();
        const ag = x.createLinearGradient(0, H * .22, 0, H * .62), col = b === 1 ? '90,220,200' : b === 2 ? '150,110,230' : '80,230,140';
        ag.addColorStop(0, `rgba(${col},0)`); ag.addColorStop(.3, `rgba(${col},${(b === 2 ? .05 : .11) * f})`); ag.addColorStop(1, `rgba(${col},0)`); x.fillStyle = ag; x.fill(); }
      for (let px = 0; px < W; px += 9) { const a = Math.max(0, Math.sin(px * .02 + t * .7) * Math.sin(px * .0047 + t * .3)) * .05 * f; if (a < .004) continue;
        const yy = H * .3 + Math.sin(px * .004 + t * .35) * H * .05, rgx = x.createLinearGradient(0, yy - H * .12, 0, yy + H * .1);
        rgx.addColorStop(0, 'rgba(80,230,140,0)'); rgx.addColorStop(.6, `rgba(80,230,140,${a})`); rgx.addColorStop(1, 'rgba(80,230,140,0)'); x.fillStyle = rgx; x.fillRect(px, yy - H * .12, 3, H * .22); }
      x.restore(); } }

    // clouds
    for (const cl of clouds) {
      cl.x += (cl.sp + gust * 6) * dt; if (cl.x > W + 40) { cl.x = -cl.img.width * cl.s - rnd(20, 200); cl.y = rnd(H * .06, H * .34); }
      /* The drawn cloud starts a little inside its image. */
      const cw = cl.img.width * cl.s, ch = cl.img.height * cl.s;
      const seen = clearOf(cl.x + cw * .1, cl.y + ch * .1, cl.x + cw * .9, cl.y + ch, 90);
      if (seen < .01) continue;
      x.globalAlpha = (light > .4 ? .2 + .55 * light : .12) * seen;
      if (light <= .4) x.filter = 'brightness(0.45)';
      x.drawImage(cl.img, cl.x, cl.y, cl.img.width * cl.s, cl.img.height * cl.s);
      x.filter = 'none';
    }
    x.globalAlpha = 1;

    // day sky eggs
    if (eggs.rainbow) { const rp = t - eggs.rainbow.t0; if (rp > 48) stop('rainbow'); else {
      if (rp < 13) { const ra = smooth(0, 2, rp) * (1 - smooth(10, 13, rp)); x.strokeStyle = `rgba(210,225,240,${.35 * ra})`; x.lineWidth = 1; x.beginPath();
        for (let i = 0; i < 160; i++) { const rx = ((i * 97.3 + t * 260) % (W + 200)) - 100, ry = ((i * 53.7 + t * 640) % (H + 40)) - 20; x.moveTo(rx, ry); x.lineTo(rx - 5 - gust * 4, ry + 16); } x.stroke(); }
      const ra = smooth(9, 16, rp) * (1 - smooth(38, 48, rp)) * light;
      if (ra > 0) { const cx = W * .74, cy = H * .98, R = Math.min(W * .5, H * .62);
        ['255,80,80', '255,160,60', '255,230,90', '110,210,110', '90,160,255', '110,100,220', '170,110,220'].forEach((col, i) => { x.strokeStyle = `rgba(${col},${.17 * ra})`; x.lineWidth = R * .018; x.beginPath(); x.arc(cx, cy, R - i * R * .018, Math.PI * 1.05, Math.PI * 1.95); x.stroke(); });
        x.strokeStyle = `rgba(255,255,255,${.05 * ra})`; x.lineWidth = R * .1; x.beginPath(); x.arc(cx, cy, R - R * .18, Math.PI * 1.05, Math.PI * 1.95); x.stroke(); } } }
    if (eggs.banner) { if (light < .08) stop('banner'); else bannerPlane(eggs.banner, light); }
    if (eggs.plane) { const E = eggs.plane, p = (t - E.t0) / 22; if (p >= 1.6) stop('plane'); else {
      const px = E.dir > 0 ? W * (-.05 + 1.1 * p) : W * (1.05 - 1.1 * p), py = E.y + p * 10;
      if (p < 1) E.trail.push({x: px, y: py, t});
      for (let i = 1; i < E.trail.length; i++) { const a = E.trail[i - 1], b = E.trail[i], age = t - b.t, al = Math.max(0, .5 - age / 24) * light; if (al <= 0) continue;
        x.strokeStyle = `rgba(255,255,255,${al})`; x.lineWidth = 1.2 + age * .35; x.beginPath(); x.moveTo(a.x, a.y + Math.sin(age + i * .05) * age * .2); x.lineTo(b.x, b.y + Math.sin(age + i * .05) * age * .2); x.stroke(); }
      if (p < 1) { x.fillStyle = `rgba(235,240,248,${light})`; x.beginPath(); x.ellipse(px, py, 4, 1.4, 0, 0, TAU); x.fill(); x.fillRect(px - 1, py - 3, 2, 6); } } }
    if (eggs.geese) { const E = eggs.geese, p = (t - E.t0) / 30; if (p >= 1 || light < .08) stop('geese'); else {
      const lx = E.dir > 0 ? W * (-.1 + 1.25 * p) : W * (1.1 - 1.25 * p), ly = E.y + Math.sin(t * .5) * 6, s = clamp(W * .005, 4, 7);
      for (let i = 0; i < E.n; i++) { const side = i % 2 ? 1 : -1, rank = Math.ceil(i / 2); bird(lx - E.dir * rank * s * 3.2, ly + side * rank * s * 2.2 + Math.sin(t * 1.2 + i) * 1.5, s, t * 7 + i * .55, `rgba(20,28,40,${.85 * Math.max(light, .3)})`); } } }
    if (eggs.balloons) { const E = eggs.balloons; let alive = 0;
      for (const b of E.list) { b.x += (b.sp + gust * 4) * dt; b.y -= dt * 1.2; if (Math.random() < dt * .25) b.burn = 1; b.burn = Math.max(0, b.burn - dt * 1.5); if (b.x < W + 80) { alive++; balloon(b, smooth(.08, .5, light)); } }
      if (!alive || light < .08) stop('balloons'); }
    if (eggs.glider && light < .08) stop('glider');
    if (eggs.glider) { const E = eggs.glider; E.x += (16 + gust * 8) * dt; E.y += Math.sin(t * .4) * dt * 8 + dt * 2; if (E.x > W + 60) stop('glider'); else {
      const s = clamp(W * .012, 10, 16), sway = Math.sin(t * .9) * .15;
      x.save(); x.globalAlpha = smooth(.08, .5, light); x.translate(E.x, E.y); x.rotate(sway);
      x.fillStyle = '#ff8a3d'; x.beginPath(); x.ellipse(0, 0, s * 1.6, s * .45, 0, Math.PI, 0); x.fill();
      x.strokeStyle = 'rgba(229,106,26,.9)'; x.lineWidth = .8; x.beginPath(); for (let i = -2; i <= 2; i++) { x.moveTo(i * s * .55, 0); x.lineTo(i * s * .55, -s * .45 * Math.sqrt(Math.max(0, 1 - (i * .34) ** 2))); } x.stroke();
      x.strokeStyle = 'rgba(30,35,45,.6)'; x.lineWidth = .6; x.beginPath(); x.moveTo(-s * 1.45, 0); x.lineTo(0, s * 1.5); x.lineTo(s * 1.45, 0); x.moveTo(-s * .5, 0); x.lineTo(0, s * 1.5); x.lineTo(s * .5, 0); x.stroke();
      x.fillStyle = '#1b2433'; x.beginPath(); x.arc(0, s * 1.62, s * .2, 0, TAU); x.fill(); x.restore(); } }

    // wind
    if (!reduce) for (const w of wind) {
      w.x += (w.sp * (1.2 + gust)) * dt; if (w.x > W + 50) Object.assign(w, newWind(false));
      x.strokeStyle = `rgba(220,232,245,${w.a * (.6 + .4 * (gust + 1) / 2) * (1 - light * .4)})`; x.lineWidth = 1; x.beginPath();
      for (let i = 0; i <= 20; i++) { const px = w.x + i / 20 * w.len, py = w.y + Math.sin(px * .01 + w.ph + t * .6) * w.amp; i ? x.lineTo(px, py) : x.moveTo(px, py); }
      x.stroke();
    }

    // summer heat shimmer
    const heat = ((sc === 'summer' ? 1 - m : 0) + (sn === 'summer' ? m : 0)) * Math.max(light, .25);
    if (heat > .01) { x.save(); x.globalAlpha = .05 * heat;
      for (let i = 0; i < 4; i++) { const yy = H * .55 + i * H * .035 + Math.sin(t * 1.3 + i) * 3;
        const hg = x.createLinearGradient(0, yy - 20, 0, yy + 20); hg.addColorStop(0, 'rgba(255,160,92,0)'); hg.addColorStop(.5, 'rgba(255,160,92,.8)'); hg.addColorStop(1, 'rgba(255,160,92,0)');
        x.fillStyle = hg; x.beginPath(); x.moveTo(0, yy); for (let px = 0; px <= W; px += 20) x.lineTo(px, yy + Math.sin(px * .02 + t * 2 + i) * 4); x.lineTo(W, yy + 20); x.lineTo(0, yy + 20); x.fill(); }
      x.restore(); }

    // mountains with life on the back ridge
    const cap = (sc === 'winter' ? 1 - m : 0) + (sn === 'winter' ? m : 0);
    for (let i = 0; i < 3; i++) {
      const nc = lerpC(hex(NIGHT[sc].m[i]), hex(NIGHT[sn].m[i]), m), dc = lerpC(hex(DAY[sc].m[i]), hex(DAY[sn].m[i]), m);
      let col = lerpC(nc, dc, light); col = lerpC(col, [120, 80, 90], twi * .18 * (1 - i * .3));
      x.fillStyle = rgb(col); x.beginPath(); x.moveTo(0, H);
      for (let px = 0; px <= W + 8; px += 8) x.lineTo(px, ridgeY(i, px)); x.lineTo(W, H); x.fill();
      if (cap > .02) { x.strokeStyle = `rgba(240,245,252,${(.22 - i * .06) * cap})`; x.lineWidth = 1.6; x.beginPath(); for (let px = 0; px <= W + 8; px += 8) { const yy = ridgeY(i, px); px ? x.lineTo(px, yy) : x.moveTo(px, yy); } x.stroke(); }
      if (i === 0) ridgeLife(dt, light);
    }

    // left scrim keeps hero text readable by day
    if (light > .05) { const sg = x.createLinearGradient(0, 0, W * .7, 0); sg.addColorStop(0, `rgba(6,15,31,${.42 * light})`); sg.addColorStop(1, 'rgba(6,15,31,0)'); x.fillStyle = sg; x.fillRect(0, 0, W * .7, H);
      if (shade) { x.globalAlpha = .5 * light; x.drawImage(shade, 0, 0, W, H); x.globalAlpha = 1; } }

    // particles
    if (!reduce) { acc += lerp(rate(sc, light), rate(sn, light), m) * dt * (W / 1440);
      while (acc > 1) { acc--; const s = season.mix < 1 && Math.random() > m ? sc : sn, p = spawn(s, light); if (p) { p.season = s; p.fade = 1; parts.push(p); } } }
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      if (p.season !== sn || (p.k === 'fly' && light > .4) || (p.k === 'petal' && light < .3)) { p.fade -= dt / 2.5; if (p.fade <= 0) { parts.splice(i, 1); continue; } }
      if (p.k === 'snow') { p.y += p.vy * dt; p.x += (10 + gust * 22) * dt + Math.sin(t + p.ph) * .3; x.globalAlpha = p.a * p.fade * textDim(p.x); x.fillStyle = '#eef3fa'; x.beginPath(); x.arc(p.x, p.y, p.r, 0, TAU); x.fill(); if (p.y > H + 5) parts.splice(i, 1); }
      else if (p.k === 'leaf' || p.k === 'petal') { p.y += p.vy * dt; p.x += (30 + gust * 40) * dt + Math.sin(t * 1.2 + p.ph) * .8; p.rot += p.vr * dt;
        x.save(); x.globalAlpha = p.a * p.fade * (p.k === 'leaf' ? textDim(p.x) : 1); x.translate(p.x, p.y); x.rotate(p.rot); x.scale(1, .55 + .45 * Math.sin(t * 2 + p.ph));
        x.fillStyle = p.k === 'leaf' ? p.col : '#ffe4ec'; x.beginPath(); x.moveTo(-p.s, 0); x.quadraticCurveTo(0, -p.s * .7, p.s, 0); x.quadraticCurveTo(0, p.s * .7, -p.s, 0); x.fill();
        if (p.k === 'leaf') { x.strokeStyle = 'rgba(80,40,20,.5)'; x.lineWidth = .6; x.beginPath(); x.moveTo(-p.s, 0); x.lineTo(p.s, 0); x.stroke(); }
        x.restore(); if (p.y > H + 10 || p.x > W + 20) parts.splice(i, 1); }
      else if (p.k === 'fly') { p.life += dt; p.x += Math.sin(t * p.sp + p.ph) * .4 + gust * 6 * dt; p.y += Math.cos(t * p.sp * 1.3 + p.ph) * .3;
        const a = p.fade * Math.sin(Math.PI * p.life / p.max) * (.5 + .5 * Math.sin(t * 3 + p.ph));
        const fg = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, 6); fg.addColorStop(0, `rgba(255,213,107,${a})`); fg.addColorStop(1, 'rgba(255,213,107,0)');
        x.globalAlpha = 1; x.fillStyle = fg; x.fillRect(p.x - 6, p.y - 6, 12, 12); if (p.life > p.max) parts.splice(i, 1); }
    }
    x.globalAlpha = 1;
    scheduler(dt, light);
    if (!reduce && visible) requestAnimationFrame(frame); else running = false;
  }

  function ridgeLife(dt, light) {
    const h = clamp(H * .016, 7, 13);
    const sil = rgb(lerpC([8, 14, 26], [18, 28, 44], light));
    for (const k of ['hikers', 'headlamps']) {
      const E = eggs[k]; if (!E) continue;
      const lamp = k === 'headlamps', el = t - E.t0, L = summit.x - E.x0;
      if ((lamp && light > .85) || (!lamp && light < .1)) { stop(k); continue; }
      let allThere = true;
      const fadeOut = E.done ? clamp(1 - (t - E.done) / 3, 0, 1) : 1;
      for (let j = 0; j < E.n; j++) {
        const stopAt = L - j * E.gap * .75 - (j ? h * .7 : 0);
        const d = Math.min(stopAt, el * E.v - j * E.gap);
        if (d < 0) { allThere = false; continue; }
        const moving = d < stopAt; if (moving) allThere = false;
        const hx = E.x0 + d, gy = ridgeY(0, hx), steep = Math.abs(clamp(slope(0, hx), -1.2, 1.2));
        x.globalAlpha = clamp(d / 30, 0, 1) * fadeOut;
        hiker(hx, gy + 1, h, el * (6 - steep * 1.5) - j * .9, moving, sil, lamp);
      }
      x.globalAlpha = 1;
      const leadAt = L / E.v;
      if (!lamp && el > leadAt) { x.globalAlpha = fadeOut; flag(summit.x + h * .2, summit.y + 1, h, smooth(0, 2.5, el - leadAt), sil); x.globalAlpha = 1; }
      if (allThere && !E.done) E.done = t + 9;
      if (E.done && t > E.done + 3) stop(k);
    }
    if (eggs.campfire) {
      const E = eggs.campfire, el = t - E.t0;
      if (el > 45 && !E.out) E.out = t; if (E.out && t > E.out + 4) { stop('campfire'); return; }
      const f = smooth(0, 3, el) * (E.out ? clamp(1 - (t - E.out) / 4, 0, 1) : 1) * (1 - light);
      const cx = camp.x, cy = camp.y;
      x.globalAlpha = f; x.fillStyle = sil;
      [[-h * 2.6, 1], [-h * 4.7, .85]].forEach(([o, s]) => { const tx = cx + o, ty = ridgeY(0, tx); x.beginPath(); x.moveTo(tx - h * 1.1 * s, ty + 1); x.lineTo(tx, ty - h * 1.2 * s); x.lineTo(tx + h * 1.1 * s, ty + 1); x.fill(); });
      const tx = cx - h * 2.6, ty = ridgeY(0, tx); x.fillStyle = `rgba(255,190,110,${.4 * f})`; x.beginPath(); x.moveTo(tx - h * .3, ty); x.lineTo(tx, ty - h * .7); x.lineTo(tx + h * .3, ty); x.fill();
      const fl = .75 + .25 * Math.sin(t * 11) * Math.sin(t * 7.3);
      const fg = x.createRadialGradient(cx, cy - h * .3, 0, cx, cy - h * .3, h * 5);
      fg.addColorStop(0, `rgba(255,170,80,${.55 * fl * f})`); fg.addColorStop(1, 'rgba(255,140,60,0)'); x.fillStyle = fg; x.fillRect(cx - h * 5, cy - h * 5.3, h * 10, h * 10);
      x.fillStyle = `rgba(255,210,120,${f})`; x.beginPath(); x.moveTo(cx - h * .32, cy); x.quadraticCurveTo(cx - h * .1, cy - h * .9 * fl, cx, cy - h * 1.1 * fl); x.quadraticCurveTo(cx + h * .15, cy - h * .7 * fl, cx + h * .32, cy); x.fill();
      E.sp = E.sp || []; if (Math.random() < dt * 6) E.sp.push({x: cx, y: cy - h * .8, vx: rnd(-6, 6), vy: rnd(-22, -12), l: 0});
      for (let i = E.sp.length - 1; i >= 0; i--) { const s = E.sp[i]; s.l += dt; s.x += (s.vx + 8) * dt; s.y += s.vy * dt; x.fillStyle = `rgba(255,190,90,${(1 - s.l / 1.6) * f})`; x.fillRect(s.x, s.y, 1.4, 1.4); if (s.l > 1.6) E.sp.splice(i, 1); }
      x.globalAlpha = 1;
    }
  }

  let nextEgg = 7;
  function scheduler(dt, light) {
    if (reduce) return;
    nextEgg -= dt; if (nextEgg > 0) return;
    nextEgg = rnd(35, 70);
    const pool = light > .6 ? ['hikers', 'hikers', 'balloons', 'plane', 'banner', 'glider'] : light < .3 ? ['headlamps', 'campfire', 'campfire', 'comet', 'aurora'] : [];
    if (light > .6) { const mo = new Date().getMonth(); if ([2, 3, 9, 10].includes(mo)) pool.push('geese', 'geese'); else pool.push('geese'); if (season.next === 'spring') pool.push('rainbow'); }
    const free = pool.filter(k => !eggs[k]);
    if (free.length && Math.random() < .7) start(free[Math.floor(Math.random() * free.length)], true);
  }
  const SHOWERS = [[0, 3, 4, 'the Quadrantids'], [3, 21, 22, 'the Lyrids'], [4, 5, 6, 'the Eta Aquariids'], [7, 11, 13, 'the Perseids'], [9, 20, 22, 'the Orionids'], [10, 16, 18, 'the Leonids'], [11, 13, 15, 'the Geminids']];
  const TURNS = [[2, 20, 'Spring equinox today. Day and night are about the same length.'], [5, 21, 'Summer solstice today. The longest day of the year.'], [8, 22, 'Fall equinox today. Day and night are about the same length.'], [11, 21, 'Winter solstice today. Tonight is the longest night of the year.']];
  function calendar() {
    const d = new Date(), mo = d.getMonth(), day = d.getDate();
    const sh = SHOWERS.find(([mm, a, b]) => mm === mo && day >= a && day <= b);
    const turn = TURNS.find(([mm, dd]) => mm === mo && Math.abs(dd - day) <= 1);
    setTimeout(() => {
      if (turn) note(turn[2]);
      else if (sh && dayLight() < .3) { start('meteors', 'calendar'); note('Meteor shower tonight: ' + sh[3] + ' peak around now.'); }
      else if (Math.abs(PHASE - .5) < .02 && dayLight() < .3) note('Full moon tonight.');
    }, 2500);
  }

  function setSeason(s) { if (s === season.next) return; season.cur = season.next; season.next = s; season.mix = 0; }

  function hit(p, e) {
    if (!p) return false;
    const r = c.getBoundingClientRect();
    return Math.hypot(e.clientX - r.left - p.x, e.clientY - r.top - p.y) < p.r + 12;
  }
  c.style.pointerEvents = 'none';
  const hoverHost = c.closest('.page-header') || c.closest('section') || c.parentElement;
  addEventListener('mousemove', e => { hoverHost.style.cursor = hit(sunPos, e) || hit(moonPos, e) ? 'pointer' : ''; });
  addEventListener('click', e => { if (e.target.closest('a,button,input,textarea,select,summary,label')) return; if (hit(sunPos, e) && !eggs.solar) start('solar'); else if (hit(moonPos, e) && !eggs.lunar) start('lunar'); });
  let typed = ''; addEventListener('keydown', e => { typed = (typed + e.key.toLowerCase()).slice(-4); if (typed === 'peak') start('meteors'); });



  addEventListener('resize', resize);
  if (typeof ResizeObserver === 'function') new ResizeObserver(resize).observe(c);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) visible = false;
    else { visible = onScreen; last = performance.now(); kick(); }
  });

  /* Nothing is drawn while the hero is scrolled past, so the rest of a long page
     costs nothing to read. */
  if (typeof IntersectionObserver === 'function') {
    new IntersectionObserver(es => {
      onScreen = es[0].isIntersecting;
      visible = onScreen && !document.hidden;
      if (visible) { last = performance.now(); kick(); }
    }, {rootMargin: '120px'}).observe(c);
  }

  resize();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(readWords);
  calendar();
  kick();
  }
})();
