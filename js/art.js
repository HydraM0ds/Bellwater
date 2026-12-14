/* Scene art. A painted plate (canvas) above the story for key places, and small portraits for the cast.
   Plates are registered in data/plates.js as functions (K, S) => void that draw with the toolkit K below,
   in logical units: K.H is always 170, K.W follows the column's width. One plate animates at a time
   (fog, water, lamps, motes); with reduced motion it is drawn once. */
(() => {
  const R = window.RPG;
  const C = {
    deep: '#0b1311', panel: '#111c19', panel2: '#16241f', line: '#24372f', mute: '#8d9b93', ink: '#e0e4d7',
    verd: '#74bea5', verdDim: '#3e6e5f', bronze: '#d6a062', bronzeDim: '#7d5c37', blood: '#d9735f',
    sil: '#0a110f', sil2: '#121d1a', sil3: '#1b2a25', fog: '196,212,202', warm: '232,170,100', cold: '150,200,185',
  };
  const hash = n => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
  const noise = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hash(i) * (1 - u) + hash(i + 1) * u; };
  const rng = s => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function toolkit(g, W, H, t) {
    const K = { g, W, H, t, C, cx: W / 2, rng, noise, hash };
    K.fill = (c) => { g.fillStyle = c; };
    K.rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    K.poly = (pts, c, close = true) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (close) g.closePath(); g.fillStyle = c; g.fill(); };
    K.line = (x1, y1, x2, y2, c, w = 1, a = 1) => { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.globalAlpha = 1; };
    K.circle = (x, y, r, c, a = 1) => { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; };
    K.sky = (stops) => { const gr = g.createLinearGradient(0, 0, 0, H); stops.forEach(([p, c]) => gr.addColorStop(p, c)); g.fillStyle = gr; g.fillRect(0, 0, W, H); };
    K.glow = (x, y, r, rgb, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
    K.flick = (seed, amt = 0.25) => 1 - amt + amt * noise(t * 3 + seed * 17);
    // a lamp: hot core and a flickering halo
    K.lamp = (x, y, r = 2, rgb = C.warm, a = 0.55, seed = x) => { const f = K.flick(seed); K.glow(x, y, r * 9 * f, rgb, a * f); K.circle(x, y, r, `rgb(${rgb})`); };
    K.stars = (n, ymax, seed = 3) => { const r = rng(seed); for (let i = 0; i < n; i++) { const x = r() * W, y = r() * ymax, tw = 0.3 + 0.7 * noise(t * 0.8 + i); K.circle(x, y, r() < 0.15 ? 1.1 : 0.6, C.ink, 0.25 * tw); } };
    // drifting fog bank: rolling top edge, fading down
    K.fog = (y, thick, a, speed = 1, seed = 1, rgb = C.fog) => {
      const h = Math.min(1, a * (1 + (R.hushLevel ? R.hushLevel() : 0) * 0.8));
      g.beginPath(); g.moveTo(0, H);
      for (let x = 0; x <= W + 10; x += 10) g.lineTo(x, y - thick * 0.6 * noise(x / 90 + t * 0.05 * speed + seed * 9) - thick * 0.3 * noise(x / 33 - t * 0.08 * speed + seed));
      g.lineTo(W, H); g.closePath();
      const gr = g.createLinearGradient(0, y - thick, 0, y + thick * 2.2); gr.addColorStop(0, `rgba(${rgb},0)`); gr.addColorStop(0.3, `rgba(${rgb},${h * 0.7})`); gr.addColorStop(0.55, `rgba(${rgb},${h * 0.35})`); gr.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = gr; g.fill();
    };
    // still water with drifting glints
    K.water = (y, top = '#0f1b18', bot = '#070d0c', seed = 5) => {
      const gr = g.createLinearGradient(0, y, 0, H); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, y, W, H - y);
      const r = rng(seed); g.fillStyle = C.ink;
      for (let i = 0; i < W / 9; i++) { const yy = y + 3 + Math.pow(r(), 1.6) * (H - y - 4), x = (r() * W + t * (4 + 6 * r())) % (W + 40) - 20, w = 4 + r() * 18 * (0.4 + (yy - y) / (H - y)); g.globalAlpha = 0.05 + 0.1 * noise(t + i); g.fillRect(x, yy, w, 1); }
      g.globalAlpha = 1;
    };
    // a light's broken reflection in water below
    K.reflect = (x, y0, rgb = C.warm, len = 40, a = 0.5) => { for (let i = 0; i < len; i += 3) { const w = 3 + i * 0.25 + 3 * noise(t * 2 + i + x); g.fillStyle = `rgba(${rgb},${a * (1 - i / len) * (0.5 + 0.5 * noise(t * 3 + i * 0.7 + x))})`; g.fillRect(x - w / 2 + 2 * Math.sin(t * 1.5 + i), y0 + i, w, 1.6); } };
    // expanding rings on water (a bell heard from below)
    K.rings = (x, y, period = 5, seed = 0, rgb = C.cold) => { for (let k = 0; k < 2; k++) { const p = ((t + seed + k * period / 2) % period) / period; g.strokeStyle = `rgba(${rgb},${0.35 * (1 - p)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 4 + p * 70, 1 + p * 9, 0, 0, Math.PI * 2); g.stroke(); } };
    K.reeds = (x0, x1, base, h, c = '#17241f', seed = 2, density = 1) => {
      const r = rng(seed); g.strokeStyle = c; g.lineWidth = 1.2;
      for (let x = x0; x < x1; x += (3 + r() * 5) / density) { const hh = h * (0.5 + r() * 0.6), sw = Math.sin(t * 0.9 + x * 0.05) * 2.5 * (hh / h); g.beginPath(); g.moveTo(x, base); g.quadraticCurveTo(x + sw * 0.3, base - hh * 0.5, x + sw + (r() - 0.5) * 4, base - hh); g.stroke(); if (r() < 0.12) K.poly([[x + sw - 1.3, base - hh], [x + sw + 1.3, base - hh], [x + sw + 1, base - hh - 7], [x + sw - 1, base - hh - 7]], c); }
    };
    // stilt house: posts into water, box, pitched roof, optional lit window
    K.house = (x, base, w, h, c = C.sil2, lit = false, seed = x) => {
      const deck = base - 10; for (let i = 0; i < 3; i++) K.rect(x + 2 + i * (w - 6) / 2, deck, 1.8, 12, c);
      K.rect(x - 2, deck - 1.5, w + 4, 2, c); K.rect(x, deck - h, w, h, c); K.poly([[x - 3, deck - h], [x + w / 2, deck - h - w * 0.32], [x + w + 3, deck - h]], c);
      if (lit) { const f = K.flick(seed, 0.2); K.rect(x + w * 0.35, deck - h * 0.6, 4, 4, `rgba(${C.warm},${0.85 * f})`); K.glow(x + w * 0.35 + 2, deck - h * 0.6 + 2, 16, C.warm, 0.18 * f); }
    };
    // bell silhouette (crown, waist, flared lip)
    K.bell = (x, y, r, c = C.bronzeDim, swing = 0) => {
      g.save(); g.translate(x, y - r * 1.4); g.rotate(swing); g.beginPath();
      g.moveTo(-r * 0.25, 0); g.lineTo(r * 0.25, 0); g.quadraticCurveTo(r * 0.75, r * 0.1, r * 0.72, r * 0.8); g.quadraticCurveTo(r * 0.75, r * 1.25, r * 1.1, r * 1.45);
      g.lineTo(-r * 1.1, r * 1.45); g.quadraticCurveTo(-r * 0.75, r * 1.25, -r * 0.72, r * 0.8); g.quadraticCurveTo(-r * 0.75, r * 0.1, -r * 0.25, 0);
      g.fillStyle = c; g.fill(); g.fillStyle = 'rgba(255,230,180,.08)'; g.fillRect(-r * 0.55, r * 0.3, r * 0.18, r * 0.9); g.restore();
    };
    // standing figure: head, shoulders, robe; opts: hood, staff, bow, sway
    K.figure = (x, base, s = 1, c = C.sil, o = {}) => {
      const h = 34 * s, sw = (o.sway || 0) * Math.sin(t * 1.3 + x);
      K.poly([[x - 7 * s, base], [x - 5 * s + sw, base - h * 0.72], [x + 5 * s + sw, base - h * 0.72], [x + 7 * s, base]], c);
      K.poly([[x - 6 * s + sw, base - h * 0.7], [x - 4 * s + sw, base - h * 0.82], [x + 4 * s + sw, base - h * 0.82], [x + 6 * s + sw, base - h * 0.7]], c);
      if (o.hood) K.poly([[x - 4.5 * s + sw, base - h * 0.8], [x + sw, base - h * 1.04], [x + 4.5 * s + sw, base - h * 0.8]], c); else K.circle(x + sw, base - h * 0.9, 3.4 * s, c);
      if (o.staff) K.line(x + 8 * s, base, x + 9 * s + sw, base - h * 1.15, c, 1.6 * s);
      if (o.bow) { g.strokeStyle = c; g.lineWidth = 1.4 * s; g.beginPath(); g.arc(x - 9 * s, base - h * 0.6, h * 0.42, -1.2, 1.2); g.stroke(); }
      if (o.lamp) K.lamp(x + 8 * s, base - h * 0.45, 1.6 * s);
    };
    K.arch = (x, base, w, h, c) => { g.beginPath(); g.moveTo(x, base); g.lineTo(x, base - h + w / 2); g.arc(x + w / 2, base - h + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, base); g.closePath(); g.fillStyle = c; g.fill(); };
    // drifting motes (dust, spores, embers): rgb, count, rising speed
    K.motes = (n, rgb, a = 0.5, rise = 3, seed = 9, area = [0, 0, W, H]) => { const r = rng(seed); for (let i = 0; i < n; i++) { const [ax, ay, aw, ah] = area, sp = 0.5 + r(); const x = ax + (r() * aw + Math.sin(t * 0.4 * sp + i) * 8) % aw, y = ay + ((r() * ah - t * rise * sp) % ah + ah) % ah; K.circle(x, y, 0.6 + r() * 0.9, `rgb(${rgb})`, a * (0.3 + 0.7 * noise(t * 1.5 + i))); } };
    K.shade = (a = 0.55) => { const gr = g.createRadialGradient(W / 2, H * 0.55, H * 0.4, W / 2, H * 0.55, Math.max(W, H) * 0.75); gr.addColorStop(0, 'rgba(5,9,8,0)'); gr.addColorStop(1, `rgba(5,9,8,${a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); };
    // horizon of far fen: a low ragged silhouette
    K.horizon = (y, c, amp = 4, seed = 1) => { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, y - amp * noise(x / 40 + seed * 5) - (noise(x / 9 + seed) > 0.8 ? 3 : 0)); g.lineTo(W, H); g.closePath(); g.fillStyle = c; g.fill(); };
    return K;
  }

  let cur = null;
  function frame(now) {
    if (!cur) return;
    if (!cur.cv.isConnected) { cur = null; return; }
    if (!document.hidden && now - cur.last > 40) { cur.last = now; draw(cur, now / 1000); }
    if (!cur.still) requestAnimationFrame(frame);
  }
  function draw(c, time) {
    const cv = c.cv, dpr = Math.min(2, window.devicePixelRatio || 1), cw = cv.clientWidth || 600, ch = cv.clientHeight || 170;
    if (cv.width !== Math.round(cw * dpr) || cv.height !== Math.round(ch * dpr)) { cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); }
    const g = cv.getContext('2d'), sc = ch / 170 * dpr;
    g.setTransform(sc, 0, 0, sc, 0, 0);
    const K = toolkit(g, cw / (ch / 170), 170, c.still ? 12 : time);
    try { c.fn(K, R.debug.S, c.opts); } catch (e) { console.error('plate', c.id, e); c.still = true; }
    if (c.opts.combat) { g.fillStyle = 'rgba(120,30,20,.16)'; g.fillRect(0, 0, K.W, 170); K.shade(0.7); }
  }
  function mount(root) {
    const cv = root.querySelector('.plate canvas'); if (!cv) { cur = null; return; }
    const id = cv.dataset.plate, fn = R.plates[id]; if (!fn) return;
    const fresh = !cur || cur.id !== id;
    cur = { cv, id, fn, opts: { combat: cv.dataset.combat === '1' }, last: 0, still: reduce() };
    if (fresh && !cur.still) { cv.parentNode.classList.add('fresh'); }
    draw(cur, performance.now() / 1000);
    if (!cur.still) requestAnimationFrame(frame);
  }
  const plateFor = id => {
    const sc = R.scenes[id]; if (sc && sc.plate) return sc.plate;
    for (const [re, p] of R.plateMap || []) if (re.test(id)) return typeof p === 'function' ? p(R.debug.S) : p;
    return null;
  };
  const plateHtml = (sceneId, combat) => { const p = plateFor(sceneId); return p && R.plates[p] ? `<div class="plate${combat ? ' combat' : ''}"><canvas data-plate="${p}" data-combat="${combat ? 1 : 0}" aria-hidden="true"></canvas></div>` : ''; };
  window.addEventListener('resize', () => { if (cur) draw(cur, performance.now() / 1000); });

  const portraitsFor = (sceneId, S) => {
    const sc = R.scenes[sceneId]; let ids = sc && sc.cast;
    if (!ids) for (const [re, list] of R.castMap || []) if (re.test(sceneId)) { ids = list; break; }
    if (typeof ids === 'function') ids = ids(S);
    return (ids || []).filter(id => R.portraits[id]);
  };
  const portrait = (id, size = 56) => { const p = R.portraits[id]; if (!p) return ''; return `<span class="portrait" style="width:${size}px;height:${size}px" title="${p.name}">${p.svg()}</span>`; };
  const castHtml = (sceneId, S) => { const ids = portraitsFor(sceneId, S); return ids.length ? `<div class="cast">${ids.map(id => `<figure>${portrait(id, 58)}<figcaption>${R.portraits[id].name}</figcaption></figure>`).join('')}</div>` : ''; };

  R.hushLevel = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hush')) || 0;
  R.plates = R.plates || {};
  R.portraits = R.portraits || {};
  // draw one plate once into any canvas (used for debugging and galleries)
  const still = (cv, id, time = 12, combat = false) => draw({ cv, id, fn: R.plates[id], opts: { combat }, still: false }, time);
  R.art = { mount, plateFor, plateHtml, portrait, castHtml, still, C };
})();
