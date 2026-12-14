/* Sound, synthesised with the Web Audio API (no audio files): bells, per-region ambience, effects and generative music.
   Wraps the functions in RPG.fx, so it must load after js/fx.js. Audio starts on the first click or key. */
(function () {
  'use strict';
  const R = window.RPG; if (!R || !R.fx) return;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  const KEY = 'bellwater:sound';
  const LEVELS = [{ name: 'off', v: 0 }, { name: 'on', v: 0.8 }, { name: 'low', v: 0.35 }];
  let level = 1; try { const s = localStorage.getItem(KEY); if (s != null) level = +s; } catch (e) { }

  let ctx = null, master, comp, verb, verbIn, deepVerbIn, amb, sfx, noiseBuf, lowpassMaster;
  const rnd = (a, b) => a + Math.random() * (b - a);

  function impulse(sec, decay) {
    const len = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }
    return b;
  }
  function init() {
    if (ctx) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = LEVELS[level].v;
    lowpassMaster = ctx.createBiquadFilter(); lowpassMaster.type = 'lowpass'; lowpassMaster.frequency.value = 18000;
    comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4;
    master.connect(lowpassMaster).connect(comp).connect(ctx.destination);
    verb = ctx.createConvolver(); verb.buffer = impulse(3.2, 2.5); const vg = ctx.createGain(); vg.gain.value = 0.55; verb.connect(vg).connect(master);
    verbIn = verb;
    const deep = ctx.createConvolver(); deep.buffer = impulse(6.5, 1.6); const dg = ctx.createGain(); dg.gain.value = 0.8;
    const dlp = ctx.createBiquadFilter(); dlp.type = 'lowpass'; dlp.frequency.value = 900;
    deep.connect(dlp).connect(dg).connect(master); deepVerbIn = deep;
    amb = ctx.createGain(); amb.gain.value = 0.75; amb.connect(master);
    sfx = ctx.createGain(); sfx.gain.value = 0.9; sfx.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    ambience(pendingRegion || 'fen');
    musicInit(); musicStart(pendingRegion || 'fen');
  }
  const now = () => ctx.currentTime;
  const on = () => ctx && LEVELS[level].v > 0 && ctx.state === 'running';

  function env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function noise(dest, t, dur, type, freq, q, peak, attack) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q || 1;
    const g = ctx.createGain(); env(g, t, attack || 0.005, peak, dur);
    s.connect(f).connect(g).connect(dest); s.start(t, Math.random()); s.stop(t + dur + 0.2);
    return { f, g };
  }
  function tone(dest, t, freq, dur, peak, type, glideTo, attack) {
    const o = ctx.createOscillator(); o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
    const g = ctx.createGain(); env(g, t, attack || 0.005, peak, dur);
    o.connect(g).connect(dest); o.start(t); o.stop(t + dur + (attack || 0.005) + 0.1);
  }
  // bell: inharmonic partials [ratio, gain, decay]
  const PARTIALS = [[0.5, 0.6, 1.3], [1, 1, 1], [1.183, 0.55, 0.75], [1.506, 0.35, 0.6], [2, 0.5, 0.5], [2.514, 0.22, 0.35], [2.662, 0.18, 0.3], [3.011, 0.15, 0.25], [4.166, 0.1, 0.18]];
  function bell(freq, t, peak, dur, opts) {
    opts = opts || {};
    const out = ctx.createGain(); out.gain.value = 1;
    let dest = out;
    if (opts.drowned) { const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = opts.lp || 1100; out.connect(lp); lp.connect(deepVerbIn); const dry = ctx.createGain(); dry.gain.value = 0.35; lp.connect(dry).connect(sfx); }
    else { out.connect(opts.bus || sfx); const send = ctx.createGain(); send.gain.value = opts.wet == null ? 0.5 : opts.wet; out.connect(send).connect(verbIn); }
    const detune = opts.detune || rnd(-0.004, 0.004);
    for (const [r, a, dk] of PARTIALS) tone(dest, t, freq * r * (1 + detune * r), dur * dk, peak * a, 'sine', null, 0.003);
    noise(dest, t, 0.05, 'bandpass', freq * 3, 2, peak * 0.4);
  }

  let ambNodes = [], ambTimers = [], pendingRegion = null, curRegion = null;
  function stopAmbience() {
    const t = now();
    ambNodes.forEach(n => { try { n.g.gain.cancelScheduledValues(t); n.g.gain.setTargetAtTime(0.0001, t, 0.8); n.s.forEach(s => s.stop(t + 3)); } catch (e) { } });
    ambTimers.forEach(clearInterval); ambNodes = []; ambTimers = [];
  }
  // a continuous bed: filtered noise or a tone, with a slow swell
  function bed(kind, freq, q, gain, lfoRate, lfoDepth, filterType) {
    const g = ctx.createGain(); g.gain.value = 0.0001; g.gain.setTargetAtTime(gain, now(), 2);
    const s = [];
    let src;
    if (kind === 'noise') { src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true; }
    else { src = ctx.createOscillator(); src.type = kind; src.frequency.value = freq; }
    const f = ctx.createBiquadFilter(); f.type = filterType || 'lowpass'; f.frequency.value = kind === 'noise' ? freq : 20000; f.Q.value = q || 0.7;
    const swell = ctx.createGain(); swell.gain.value = 1;
    src.connect(f).connect(swell).connect(g).connect(amb); src.start(); s.push(src);
    if (lfoRate) { const l = ctx.createOscillator(); l.frequency.value = lfoRate; const lg = ctx.createGain(); lg.gain.value = lfoDepth; l.connect(lg).connect(swell.gain); l.start(); s.push(l); }
    ambNodes.push({ g, s });
    return { f, swell };
  }
  const every = (ms, fn) => ambTimers.push(setInterval(() => { if (on() && !document.hidden) fn(); }, ms));
  function drip(t) { tone(sfx, t, rnd(1300, 2600), 0.18, 0.05, 'sine', rnd(500, 800)); }
  function ambience(id) {
    if (!ctx) { pendingRegion = id; return; }
    if (id === curRegion) return;
    curRegion = id; stopAmbience();
    if (id === 'lowgate') {
      bed('noise', 380, 0.7, 0.18, 0.14, 0.6);
      bed('noise', 2400, 0.4, 0.012, 0.05, 0.8, 'highpass');
      every(9000, () => Math.random() < 0.5 && bell(rnd(180, 230), now(), 0.05, 3, { drowned: true, lp: 700 }));
    } else if (id === 'fen') {
      bed('noise', 300, 0.7, 0.13, 0.1, 0.5);
      const ins = bed('noise', 5200, 9, 0.05, 0, 0, 'bandpass');
      const trem = ctx.createOscillator(); trem.frequency.value = 22; const tg = ctx.createGain(); tg.gain.value = 0.8; trem.connect(tg).connect(ins.swell.gain); trem.start(); ambNodes[ambNodes.length - 1].s.push(trem);
      bed('noise', 1800, 0.5, 0.02, 0.07, 0.9, 'bandpass');
      every(4000, () => Math.random() < 0.35 && tone(sfx, now(), rnd(220, 300), 0.25, 0.03, 'triangle', rnd(150, 180)));
    } else if (id === 'saltmarrow') {
      const w = bed('noise', 600, 1, 0.08, 0.06, 0.7, 'bandpass');
      const sweep = ctx.createOscillator(); sweep.frequency.value = 0.05; const sg = ctx.createGain(); sg.gain.value = 250; sweep.connect(sg).connect(w.f.frequency); sweep.start(); ambNodes[ambNodes.length - 1].s.push(sweep);
      bed('noise', 200, 0.7, 0.08, 0.12, 0.5);
      every(7000, () => Math.random() < 0.6 && bell(rnd(600, 900), now(), 0.025, 1.4, { wet: 0.8 }));
    } else if (id === 'deepways') {
      bed('sine', 55, 0, 0.05, 0.03, 0.4); bed('sine', 55.6, 0, 0.05, 0.02, 0.4);
      bed('noise', 140, 0.7, 0.05, 0.05, 0.6);
      every(1300, () => Math.random() < 0.6 && drip(now()));
      every(11000, () => Math.random() < 0.6 && bell(rnd(80, 110), now(), 0.07, 5, { drowned: true, lp: 500 }));
    } else if (id === 'canticle') {
      [110, 164.8, 220.6].forEach((f, i) => bed('triangle', f, 0, 0.018, 0.04 + i * 0.013, 0.7));
      bed('noise', 250, 0.7, 0.04, 0.04, 0.7);
      every(6000, () => bell(rnd(96, 104), now(), 0.12, 6, { drowned: true, lp: 650 }));
    }
    applyHush();
  }
  function applyHush() {
    if (!ctx) return;
    const hush = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hush')) || 0;
    amb.gain.setTargetAtTime(0.75 * (1 - hush * 0.45), now(), 1.5);
  }

  const S = {
    click: () => noise(sfx, now(), 0.03, 'bandpass', 1800, 3, 0.05),
    hit: big => { const t = now(); noise(sfx, t, 0.12, 'lowpass', big ? 700 : 1100, 1, big ? 0.35 : 0.22); tone(sfx, t, big ? 80 : 110, 0.18, big ? 0.4 : 0.25, 'sine', 45); },
    crit: () => { S.hit(true); bell(rnd(700, 820), now() + 0.02, 0.18, 1.6, { wet: 0.4 }); },
    heal: () => { const t = now(); [523, 659, 784].forEach((f, i) => bell(f, t + i * 0.09, 0.05, 1.8, { wet: 0.8 })); },
    miss: () => { const n = noise(sfx, now(), 0.2, 'bandpass', 500, 2, 0.06, 0.05); n.f.frequency.exponentialRampToValueAtTime(2400, now() + 0.2); },
    status: () => tone(sfx, now(), rnd(1200, 1500), 0.4, 0.03, 'sine', null, 0.01),
    fall: foe => bell(foe ? 147 : 98, now(), 0.16, 4, { drowned: !foe, lp: 800, wet: 0.7 }),
    toll: () => { const t = now(); [196, 174.6, 146.8].forEach((f, i) => bell(f, t + i * 1.1, 0.22, 5, { drowned: true })); },
    victory: () => { const t = now(); [392, 494, 587, 784].forEach((f, i) => bell(f, t + i * 0.16, 0.09, 3, { wet: 0.6 })); },
    levelUp: () => { const t = now(); [523, 587, 659, 784, 1047].forEach((f, i) => bell(f, t + i * 0.1, 0.06, 2.2, { wet: 0.7 })); },
    card: () => bell(130.8, now(), 0.1, 4, { drowned: true, lp: 900 }),
  };
  function duck(to, hold, attack, release, lp) {
    const t = now(), base = LEVELS[level].v;
    master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t);
    master.gain.linearRampToValueAtTime(base * to, t + attack); master.gain.setValueAtTime(base * to, t + attack + hold); master.gain.linearRampToValueAtTime(base, t + attack + hold + release);
    if (musDuck) { musDuck.gain.cancelScheduledValues(t); musDuck.gain.setValueAtTime(musDuck.gain.value, t); musDuck.gain.linearRampToValueAtTime(Math.max(0.0001, to), t + attack); musDuck.gain.setValueAtTime(Math.max(0.0001, to), t + attack + hold); musDuck.gain.linearRampToValueAtTime(1, t + attack + hold + release); }
    if (lp) { lowpassMaster.frequency.cancelScheduledValues(t); lowpassMaster.frequency.setValueAtTime(18000, t); lowpassMaster.frequency.exponentialRampToValueAtTime(lp, t + attack); lowpassMaster.frequency.setValueAtTime(lp, t + attack + hold); lowpassMaster.frequency.exponentialRampToValueAtTime(18000, t + attack + hold + release); }
  }
  const PEAL = [196, 220, 246.9, 261.6, 293.7, 329.6, 349.2, 392, 440, 493.9, 523.3, 587.3];
  const MOODS = {
    toll: () => bell(98, now(), 0.3, 7, { drowned: true }),
    peal: () => { const t = now(); PEAL.forEach((f, i) => bell(f, t + i * 0.12 + rnd(0, 0.08), 0.16, 6, { wet: 0.7 })); PEAL.forEach((f, i) => bell(f / 2, t + 1.6 + i * 0.1, 0.12, 6, { wet: 0.8 })); noise(sfx, t + 1, 3, 'lowpass', 90, 1, 0.35, 0.6); },
    quiet: () => duck(0.08, 2.6, 0.8, 1.4, 400),
    hush: () => { duck(0.0001, 1.6, 2.2, 2.6, 300); },
    fogsurge: () => { const n = noise(sfx, now(), 4, 'bandpass', 300, 1.2, 0.2, 1.6); n.f.frequency.exponentialRampToValueAtTime(900, now() + 3); },
    quake: () => { const t = now(); noise(sfx, t, 2.4, 'lowpass', 110, 1, 0.6, 0.08); tone(sfx, t, 42, 2.2, 0.5, 'sine', 30, 0.05); noise(sfx, t + 0.3, 1.6, 'bandpass', 1200, 1, 0.05, 0.2); },
    song: () => { const t = now(); [[392, 0], [440, 0.6], [392, 1.2], [329.6, 1.8], [349.2, 2.6], [392, 3.2], [293.7, 3.9], [261.6, 4.6]].forEach(([f, d]) => { tone(sfx, t + d, f, 1.4, 0.05, 'triangle', null, 0.25); tone(verbIn, t + d, f * 1.003, 1.4, 0.04, 'sine', null, 0.25); }); },
    lanterns: () => { const t = now(); for (let i = 0; i < 18; i++) bell(rnd(1200, 2600), t + rnd(0, 3.5), 0.02, 1.4, { wet: 0.9 }); },
    blackout: () => { tone(sfx, now(), 70, 1.2, 0.4, 'sine', 35); duck(0.05, 2, 0.15, 1.2, 250); },
    dawn: () => { const t = now(); [261.6, 329.6, 392, 523.3].forEach((f, i) => tone(verbIn, t + i * 0.25, f, 3.2, 0.03, 'triangle', null, 1)); },
  };

  const MKEY = 'bellwater:music';
  const MLEVELS = [{ name: 'on', v: 0.55 }, { name: 'low', v: 0.25 }, { name: 'off', v: 0 }];
  let mlevel = 0; try { const s = localStorage.getItem(MKEY); if (s != null) mlevel = +s; } catch (e) { }
  let musBus = null, musDuck = null, score = null, scoreId = null, mTimer = null;
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  const SCORES = {
    // root (midi), mode, beat (s), chord degrees cycle, beats per chord, melody voice, register, drone intervals, rest range
    lowgate: { root: 50, mode: [0, 2, 3, 5, 7, 9, 10], beat: 1.5, chords: [0, 3, 5, 4], every: 8, voice: 'pluck', reg: 12, drone: [0, 7], rest: [2, 5] },
    fen: { root: 52, mode: [0, 2, 3, 5, 7, 8, 10], beat: 2.1, chords: [0, 5, 3, 6], every: 6, voice: 'bell', reg: 24, drone: [0], rest: [3, 7] },
    saltmarrow: { root: 57, mode: [0, 2, 3, 5, 7, 9, 10], beat: 1.7, chords: [0, 2, 3, 4], every: 8, voice: 'pluck', reg: 12, drone: [0, 7], rest: [2, 6] },
    deepways: { root: 48, mode: [0, 1, 3, 5, 7, 8, 10], beat: 2.8, chords: [0, 1], every: 10, voice: 'bell', reg: 12, drone: [0, 1], rest: [4, 9] },
    canticle: { root: 53, mode: [0, 2, 4, 6, 7, 9, 11], beat: 2.5, chords: [0, 4, 5, 0], every: 6, voice: 'bell', reg: 24, drone: [0, 7, 12], rest: [3, 6] },
    combat: { root: 40, mode: [0, 1, 3, 5, 7, 8, 10], beat: 0.42, combat: true },
  };
  function musicInit() {
    if (musBus || !ctx) return;
    musDuck = ctx.createGain(); musDuck.gain.value = 1; musDuck.connect(lowpassMaster);
    musBus = ctx.createGain(); musBus.gain.value = MLEVELS[mlevel].v; musBus.connect(musDuck);
  }
  const deg = (sc, d) => { const n = sc.mode.length, o = Math.floor(d / n); return sc.root + sc.mode[((d % n) + n) % n] + 12 * o; };
  function mpad(freqs, t, dur, peak) {
    freqs.forEach(f => [-4, 4].forEach(cents => {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = cents;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; lp.Q.value = 0.3;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + dur * 0.35); g.gain.linearRampToValueAtTime(0.0001, t + dur);
      o.connect(lp).connect(g); g.connect(musBus); const sg = ctx.createGain(); sg.gain.value = 0.6; g.connect(sg).connect(verbIn);
      o.start(t); o.stop(t + dur + 0.1);
    }));
  }
  function mpluck(f, t, peak) {
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(2800, t); lp.frequency.exponentialRampToValueAtTime(500, t + 1.4);
    const g = ctx.createGain(); env(g, t, 0.006, peak, 2.2);
    o.connect(lp).connect(g); g.connect(musBus); const sg = ctx.createGain(); sg.gain.value = 0.5; g.connect(sg).connect(verbIn);
    o.start(t); o.stop(t + 2.4);
  }
  function mbell(f, t, peak) { bell(f, t, peak, 3.2, { bus: musBus, wet: 0.75 }); }
  let st = {};
  function musicStart(id) {
    if (!ctx || !musBus) return;
    const want = SCORES[id] ? id : 'lowgate';
    if (want === scoreId && mTimer) return;
    const t = now();
    musBus.gain.cancelScheduledValues(t); musBus.gain.setTargetAtTime(0.0001, t, 0.5);
    clearTimeout(mTimer); mTimer = null;
    const first = !scoreId;
    scoreId = want;
    setTimeout(() => {
      if (scoreId !== want) return;
      score = SCORES[want];
      st = { step: 0, degree: 2 + Math.floor(Math.random() * 3), left: 0, rest: 2, motif: [], last: [] };
      musBus.gain.cancelScheduledValues(now()); musBus.gain.setTargetAtTime(MLEVELS[mlevel].v, now(), 1.2);
      musicTick();
    }, first ? 50 : 1500);
  }
  function hushNow() { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hush')) || 0; }
  function musicTick() {
    const sc = score; if (!sc) return;
    mTimer = setTimeout(musicTick, sc.beat * 1000);
    const inFight = !!(R.debug && R.debug.C && !R.debug.C.over);
    if (inFight !== !!sc.combat) { musicStart(inFight ? 'combat' : (curRegion || 'lowgate')); return; }
    if (!ctx || ctx.state !== 'running' || MLEVELS[mlevel].v === 0 || document.hidden) { st.step++; return; }
    const t = now() + 0.05, h = hushNow();
    if (sc.combat) {
      const beat = st.step % 8;
      if (beat === 0 || beat === 3 || beat === 6) mpluck(mtof(sc.root + (beat === 6 ? 7 : 0)), t, 0.16);
      if (beat === 4) noise(musBus, t, 0.05, 'highpass', 6000, 0.7, 0.04);
      if (st.step % 16 === 15 && Math.random() < 0.7) mbell(mtof(sc.root + 25 + (Math.random() < 0.5 ? 1 : 6)), t, 0.04);
      if (st.step % 32 === 0) mpad([mtof(sc.root), mtof(sc.root + 1)], t, sc.beat * 32, 0.025);
      st.step++; return;
    }
    if (st.step % sc.every === 0) {
      const cd = sc.chords[(st.step / sc.every) % sc.chords.length];
      mpad([deg(sc, cd) - 12, deg(sc, cd + 2) - 12, deg(sc, cd + 4) - 12].map(mtof), t, sc.beat * sc.every * 1.15, 0.018 * (1 - h * 0.4));
      if (st.step % (sc.every * 2) === 0) sc.drone.forEach(iv => mpad([mtof(sc.root - 12 + iv)], t, sc.beat * sc.every * 2.1, 0.012));
    }
    // melody: short phrases with rests; sometimes repeats the last phrase transposed
    if (st.rest > 0) { st.rest--; }
    else if (st.left > 0) {
      let d;
      if (st.motif.length) { d = st.motif.shift(); }
      else { const w = [-2, -1, -1, 0, 1, 1, 2]; st.degree = Math.max(0, Math.min(9, st.degree + w[Math.floor(Math.random() * w.length)])); d = st.degree; }
      st.last.push(d); st.left--;
      if (Math.random() > h * 0.5 && Math.random() > 0.12) {
        const f = mtof(deg(sc, d) + sc.reg);
        if (sc.voice === 'bell') mbell(f, t, 0.03); else mpluck(f, t, 0.09);
      }
      if (st.left === 0) st.rest = sc.rest[0] + Math.floor(Math.random() * (sc.rest[1] - sc.rest[0]));
    } else {
      st.left = 3 + Math.floor(Math.random() * 4);
      if (st.last.length >= 3 && Math.random() < 0.4) { const shift = Math.random() < 0.5 ? 1 : -1; st.motif = st.last.slice(0, st.left).map(x => x + shift); st.left = st.motif.length; }
      st.last = [];
    }
    st.step++;
  }
  function musicLevel(v) { if (!musBus) return; musBus.gain.cancelScheduledValues(now()); musBus.gain.setTargetAtTime(v, now(), 0.4); }

  const fx = R.fx;
  const wrap = (name, fn) => { const orig = fx[name]; fx[name] = function () { const r = orig.apply(this, arguments); try { if (on()) fn.apply(this, arguments); } catch (e) { } return r; }; };
  fx.setRegion = (orig => id => { orig(id); if (ctx) { ambience(id); applyHush(); if (!(R.debug && R.debug.C)) musicStart(id); } else pendingRegion = id; })(fx.setRegion);
  wrap('toll', () => S.toll());
  wrap('mood', k => MOODS[k] && MOODS[k]());
  wrap('levelUp', () => S.levelUp());
  wrap('victory', () => S.victory());
  wrap('enterRegion', (id, name) => { if (name) S.card(); });
  wrap('playCombat', events => {
    events.forEach((e, i) => {
      const d = Math.min(i, 8) * 140;
      setTimeout(() => {
        if (e.kind === 'crit') S.crit(); else if (e.kind === 'dmg') S.hit(e.player && e.big);
        else if (e.kind === 'heal') S.heal(); else if (e.kind === 'miss') S.miss(); else if (e.kind === 'status') S.status(); else if (e.kind === 'fall') S.fall(e.foe);
      }, d);
    });
  });

  function unlock() { init(); if (ctx.state !== 'running') ctx.resume(); }
  addEventListener('pointerdown', unlock, { capture: true }); addEventListener('keydown', unlock, { capture: true });
  document.addEventListener('click', e => { if (on() && e.target.closest && e.target.closest('button.choice, button.btn, .unit.pick')) S.click(); }, true);
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (LEVELS[level].v > 0) ctx.resume(); });

  function label() { return 'Sound: ' + LEVELS[level].name; }
  function mount() {
    const tabs = document.getElementById('tabs'); if (!tabs || document.getElementById('snd')) return;
    const b = document.createElement('button'); b.id = 'snd'; b.type = 'button'; b.textContent = label(); b.title = 'Sound: off, on, or low';
    b.onclick = () => {
      level = (level + 1) % LEVELS.length; b.textContent = label();
      try { localStorage.setItem(KEY, level); } catch (e) { }
      init(); if (LEVELS[level].v > 0) ctx.resume();
      master.gain.cancelScheduledValues(now()); master.gain.setTargetAtTime(LEVELS[level].v, now(), 0.2);
      if (LEVELS[level].v > 0) setTimeout(() => bell(196, now(), 0.15, 4, { drowned: true }), 120);
    };
    tabs.appendChild(b);
    const m = document.createElement('button'); m.id = 'mus'; m.type = 'button'; m.title = 'Music: on, low, or off';
    m.textContent = 'Music: ' + MLEVELS[mlevel].name;
    m.onclick = () => {
      mlevel = (mlevel + 1) % MLEVELS.length; m.textContent = 'Music: ' + MLEVELS[mlevel].name;
      try { localStorage.setItem(MKEY, mlevel); } catch (e) { }
      init(); musicInit(); ctx.resume(); musicLevel(MLEVELS[mlevel].v); if (!mTimer) musicStart(curRegion || 'fen');
    };
    tabs.appendChild(m);
  }
  document.addEventListener('DOMContentLoaded', mount);
  setInterval(() => { if (on()) applyHush(); }, 5000);
  R.sound = { bell: (f, p, d) => ctx && bell(f, now(), p || 0.2, d || 4),
    // the dusk count: t = tenor (a ten), o = treble (a one), e = an echo (no strike, count nothing)
    strike: kind => { if (!on()) return; const t = now();
      if (kind === 't') bell(98, t, 0.34, 6.5, { drowned: true, lp: 1300 });
      else if (kind === 'o') bell(329.6, t, 0.24, 3.6, { drowned: true, lp: 2600 });
      else { const f = Math.random() < 0.5 ? 98 : 329.6; tone(deepVerbIn, t, f, 2.6, 0.05, 'sine', null, 0.35); tone(deepVerbIn, t, f * 2, 2, 0.02, 'sine', null, 0.4); } }, level: () => LEVELS[level].name, state: () => ctx ? ctx.state : 'not started', region: () => curRegion, music: () => ({ level: MLEVELS[mlevel].name, score: scoreId, playing: !!mTimer }),
    // debugging: peak level of the output over the next ms milliseconds
    meter: ms => new Promise(res => { if (!ctx) return res(0); const a = ctx.createAnalyser(); a.fftSize = 2048; comp.connect(a); const buf = new Float32Array(2048); let pk = 0; const t0 = performance.now(); (function loop() { a.getFloatTimeDomainData(buf); for (const v of buf) pk = Math.max(pk, Math.abs(v)); if (performance.now() - t0 < ms) setTimeout(loop, 30); else { comp.disconnect(a); res(pk); } })(); }) };
})();
