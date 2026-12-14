/* Visual effects (optional; the game runs without this file): per-region ambient canvas, combat feedback,
   the dusk toll ring, scene moods. Respects prefers-reduced-motion. */
(function () {
  'use strict';
  const R = window.RPG; if (!R) return;
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

  const cv = document.createElement('canvas');
  cv.id = 'ambient'; cv.setAttribute('aria-hidden', 'true');
  document.addEventListener('DOMContentLoaded', () => document.body.prepend(cv));
  const g = cv.getContext('2d');
  let Wd = 0, Ht = 0, dpr = 1;
  const resize = () => { dpr = Math.min(2, window.devicePixelRatio || 1); Wd = innerWidth; Ht = innerHeight; cv.width = Wd * dpr; cv.height = Ht * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  addEventListener('resize', resize); resize();

  const PRESET = {
    lowgate: { wisps: 7, motes: [14, 'bronze', -0.15], drips: 0 },
    fen: { wisps: 10, motes: [34, 'verd', -0.1], drips: 0 },
    saltmarrow: { wisps: 6, motes: [26, 'bronze', -0.3], drips: 0 },
    deepways: { wisps: 3, motes: [30, 'ember', -0.45], drips: 22 },
    canticle: { wisps: 2, motes: [0], drips: 0, bubbles: 30, shafts: 4 },
  };
  let region = null, parts = [], hush = 0, colors = {}, boost = 0, still = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);

  // a soft fog sprite, drawn once
  const wisp = document.createElement('canvas'); wisp.width = wisp.height = 256;
  (() => { const w = wisp.getContext('2d'); const gr = w.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(190,205,198,0.55)'); gr.addColorStop(1, 'rgba(190,205,198,0)'); w.fillStyle = gr; w.fillRect(0, 0, 256, 256); })();

  function build(id) {
    region = id; parts = [];
    colors = { bronze: css('--bronze') || '#d6a062', verd: css('--verd') || '#74bea5', ember: '#ff9a4d', ink: css('--ink') || '#e0e4d7' };
    const p = PRESET[id] || PRESET.lowgate;
    for (let i = 0; i < p.wisps; i++) parts.push({ t: 'wisp', x: rnd(-200, Wd), y: rnd(Ht * 0.45, Ht), s: rnd(220, 520), vx: rnd(0.08, 0.3), a: rnd(0.25, 0.6) });
    const [n, col, vy] = p.motes;
    for (let i = 0; i < (n || 0); i++) parts.push({ t: 'mote', x: rnd(0, Wd), y: rnd(0, Ht), r: rnd(1.2, 2.8), vy: vy * rnd(0.5, 1.5), ph: rnd(0, 6.3), c: colors[col] });
    for (let i = 0; i < (p.drips || 0); i++) parts.push({ t: 'drip', x: rnd(0, Wd), y: rnd(-Ht, 0), v: rnd(2, 5) });
    for (let i = 0; i < (p.bubbles || 0); i++) parts.push({ t: 'bub', x: rnd(0, Wd), y: rnd(0, Ht), r: rnd(1.5, 5), v: rnd(0.2, 0.7), ph: rnd(0, 6.3) });
    for (let i = 0; i < (p.shafts || 0); i++) parts.push({ t: 'shaft', x: rnd(0.1, 0.9) * Wd, w: rnd(40, 120), ph: rnd(0, 6.3) });
  }

  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (!region) build('fen');
    if (document.hidden) return;
    const dt = Math.min(3, (now - last) / 16.7 || 1) * (still ? 0.06 : 1); last = now;
    boost *= 0.993;
    hush = parseFloat(css('--hush')) || 0;
    g.clearRect(0, 0, Wd, Ht);
    for (const p of parts) {
      if (p.t === 'wisp') {
        p.x += p.vx * dt; if (p.x > Wd + 100) { p.x = -p.s; p.y = rnd(Ht * 0.4, Ht); }
        g.globalAlpha = Math.min(1, p.a * (0.45 + hush * 0.9 + boost));
        g.drawImage(wisp, p.x, p.y - p.s / 2, p.s * 1.8, p.s);
      } else if (p.t === 'mote') {
        p.ph += 0.02 * dt; p.y += p.vy * dt; p.x += Math.sin(p.ph) * 0.3 * dt;
        if (p.y < -10) { p.y = Ht + 10; p.x = rnd(0, Wd); }
        g.globalAlpha = (0.35 + 0.55 * Math.abs(Math.sin(p.ph * 1.7))) * (1 - hush * 0.6);
        g.fillStyle = p.c; g.shadowColor = p.c; g.shadowBlur = 10; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.3); g.fill(); g.shadowBlur = 0;
      } else if (p.t === 'drip') {
        p.y += p.v * dt; if (p.y > Ht) { p.y = rnd(-200, 0); p.x = rnd(0, Wd); }
        g.globalAlpha = 0.35; g.fillStyle = colors.verd; g.fillRect(p.x, p.y, 1, 7);
      } else if (p.t === 'bub') {
        p.ph += 0.03 * dt; p.y -= p.v * dt; p.x += Math.sin(p.ph) * 0.4 * dt;
        if (p.y < -10) { p.y = Ht + 10; p.x = rnd(0, Wd); }
        g.globalAlpha = 0.35; g.strokeStyle = colors.verd; g.lineWidth = 1; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.3); g.stroke();
      } else if (p.t === 'shaft') {
        p.ph += 0.004 * dt; const sx = p.x + Math.sin(p.ph) * 60;
        const gr = g.createLinearGradient(0, 0, 0, Ht); gr.addColorStop(0, 'rgba(214,160,98,0.16)'); gr.addColorStop(1, 'rgba(214,160,98,0)');
        g.globalAlpha = 0.6 + 0.4 * Math.sin(p.ph * 3); g.fillStyle = gr;
        g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx + p.w, 0); g.lineTo(sx + p.w * 2.2 - 80, Ht); g.lineTo(sx - 80, Ht); g.fill();
      }
    }
    g.globalAlpha = 1;
  }
  if (!reduce) requestAnimationFrame(frame);

  const layer = () => { let l = document.getElementById('fxlayer'); if (!l) { l = document.createElement('div'); l.id = 'fxlayer'; document.body.appendChild(l); } return l; };
  function float(el, text, cls, delay) {
    if (!el) return;
    const r = el.getBoundingClientRect();
    const s = document.createElement('span');
    s.className = 'fxfloat ' + cls; s.textContent = text;
    s.style.left = (r.left + r.width * (0.35 + Math.random() * 0.3)) + 'px';
    s.style.top = (r.top + r.height * 0.3) + 'px';
    s.style.animationDelay = (delay || 0) + 'ms';
    layer().appendChild(s); setTimeout(() => s.remove(), 1600 + (delay || 0));
  }
  function sparks(el, color, n, delay) {
    if (!el || reduce) return;
    const r = el.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i'); s.className = 'fxspark';
      const a = Math.random() * 6.3, d = 30 + Math.random() * 50;
      s.style.left = (r.left + r.width / 2) + 'px'; s.style.top = (r.top + r.height / 2) + 'px';
      s.style.background = color; s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px');
      s.style.animationDelay = (delay || 0) + 'ms';
      layer().appendChild(s); setTimeout(() => s.remove(), 900 + (delay || 0));
    }
  }
  function pulse(el, cls, delay) {
    if (!el) return;
    setTimeout(() => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }, delay || 0);
  }
  function shake(strength) {
    if (reduce) return;
    const b = document.getElementById('game'); if (!b) return;
    b.style.setProperty('--shake', (strength || 4) + 'px');
    b.classList.remove('shaking'); void b.offsetWidth; b.classList.add('shaking');
  }
  function toll() {
    const t = document.getElementById('tally'); if (!t) return;
    const r = t.getBoundingClientRect();
    const ring = document.createElement('div'); ring.className = 'fxring';
    ring.style.left = (r.left + r.width / 2) + 'px'; ring.style.top = (r.top + r.height / 2) + 'px';
    layer().appendChild(ring); setTimeout(() => ring.remove(), 3200);
    const ring2 = ring.cloneNode(); ring2.style.animationDelay = '500ms'; layer().appendChild(ring2); setTimeout(() => ring2.remove(), 3700);
  }

  /* events from the engine: [{sel, kind, v, player}] in the order they happened */
  function playCombat(events) {
    events.forEach((e, i) => {
      const el = document.querySelector(`[data-unit="${e.sel}"]`);
      const d = Math.min(i, 8) * 140;
      if (e.kind === 'dmg' || e.kind === 'crit') {
        float(el, '−' + e.v, e.kind, d); pulse(el, 'struck', d);
        if (e.kind === 'crit') { sparks(el, colors.bronze || '#d6a062', 10, d); shake(6); }
        else if (e.player && e.big) shake(4);
      } else if (e.kind === 'heal') { float(el, '+' + e.v, 'heal', d); pulse(el, 'mended', d); sparks(el, colors.verd || '#74bea5', 5, d); }
      else if (e.kind === 'miss') float(el, 'miss', 'miss', d);
      else if (e.kind === 'status') float(el, e.v, 'status', d + 80);
      else if (e.kind === 'fall') { pulse(el, 'felled', d); sparks(el, e.foe ? (colors.bronze || '#d6a062') : '#d9735f', e.foe ? 16 : 8, d); }
    });
  }

  function overlay(cls, html, ms) {
    const o = document.createElement('div'); o.className = 'fxover ' + cls; o.innerHTML = html || '';
    layer().appendChild(o); setTimeout(() => o.remove(), ms);
    return o;
  }
  function banner(title, sub, cls) {
    overlay('fxbanner ' + (cls || ''), `<div><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</div>`, 2600);
  }
  // dust or petals falling from the top of the screen
  function fall(color, n, dur) {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i'); s.className = 'fxdust';
      s.style.left = Math.random() * 100 + 'vw'; s.style.background = color;
      s.style.animationDuration = (dur || 2) * (0.6 + Math.random() * 0.8) + 's';
      s.style.animationDelay = Math.random() * 600 + 'ms';
      layer().appendChild(s); setTimeout(() => s.remove(), (dur || 2) * 1600 + 700);
    }
  }
  // motes that rise from the bottom of the screen
  function rise(color, n) {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i'); s.className = 'fxrise';
      s.style.left = Math.random() * 100 + 'vw'; s.style.background = color; s.style.color = color;
      s.style.animationDuration = 3 + Math.random() * 3 + 's'; s.style.animationDelay = Math.random() * 2000 + 'ms';
      layer().appendChild(s); setTimeout(() => s.remove(), 8500);
    }
  }
  const B = () => colors.bronze || '#d6a062', V = () => colors.verd || '#74bea5';
  const MOODS = {
    toll: () => { toll(); overlay('fxflash bronze', '', 900); },
    fogsurge: () => { boost = 1.2; overlay('fxfogroll', '', 4200); },
    quake: () => { shake(9); setTimeout(() => shake(6), 380); fall('#8d9b93', 40, 1.6); },
    quiet: () => { document.body.classList.add('fxquiet'); still = 1; setTimeout(() => { document.body.classList.remove('fxquiet'); still = 0; }, 3800); },
    peal: () => { for (let i = 0; i < 5; i++) setTimeout(toll, i * 260); overlay('fxflash white', '', 1400); shake(7); },
    hush: () => { overlay('fxveil', '', 5200); still = 1; setTimeout(() => { still = 0; }, 5200); },
    song: () => { overlay('fxglow', '', 6000); rise(B(), 40); },
    lanterns: () => { rise(B(), 60); },
    blackout: () => { overlay('fxblack', '', 3500); },
    dawn: () => { overlay('fxglow', '', 4000); rise(V(), 20); },
  };
  let announced = null;
  function enterRegion(id, name) {
    if (!id || id === announced) return;
    const first = announced === null; announced = id;
    if (!first) overlay('fxcard', `<span>${name}</span>`, 2600);
  }
  function levelUp(n) {
    banner(`Level ${n}`, 'a stat point to spend', 'gold');
    const sh = document.getElementById('sheet'); sparks(sh, B(), 24); rise(B(), 14);
  }
  function victory() { banner('Victory', '', 'gold small'); }

  R.fx = { setRegion: id => { if (id && id !== region) build(id); }, playCombat, toll, shake, float, sparks,
    mood: k => { if (MOODS[k]) MOODS[k](); }, enterRegion, levelUp, victory, banner };
})();
