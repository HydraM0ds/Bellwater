/* Painted plates for key places. Each draws with the toolkit in js/art.js (K.W wide, 170 high).
   RPG.plateMap picks a plate for a scene id (first match wins); a scene can also set `plate:` itself. */
(() => {
  const P = RPG.plates, C = RPG.art.C;
  const night = K => K.sky([[0, '#0a1211'], [0.55, '#14211e'], [0.72, '#1d2c27'], [1, '#0d1614']]);
  const dusk = K => K.sky([[0, '#0f1716'], [0.45, '#2a2d26'], [0.66, '#5a4630'], [0.72, '#2c2a22'], [1, '#0c1412']]);
  const cave = (K, glowX, glowRgb = C.warm, a = 0.18) => { K.sky([[0, '#05090a'], [0.6, '#0b1311'], [1, '#101a17']]); K.glow(glowX, 140, 260, glowRgb, a); };
  const leaningTower = (K, x, base, top, c = C.sil, lit = true) => {
    K.poly([[x - 17, base], [x - 9 + 10, top + 10], [x + 1 + 10, top], [x + 11 + 10, top + 10], [x + 17, base]], c);
    K.rect(x - 2 + 9, top + 2, 4, 2, c);
    if (lit) K.lamp(x + 10, top + 18, 1.6);
  };
  const village = (K, base, from, to, seed = 4) => { const r = K.rng(seed); for (let x = from; x < to; x += 30 + r() * 30) K.house(x, base, 16 + r() * 16, 9 + r() * 9, r() < 0.5 ? C.sil2 : C.sil3, r() < 0.55, x); };
  const ripplesOfBells = (K, y) => { K.rings(K.W * 0.22, y + 18, 7, 0); K.rings(K.W * 0.74, y + 30, 9, 3); };

  P.tower_dusk = (K, S) => {
    dusk(K); K.stars(26, 60); K.glow(K.cx + 150, 112, 170, '214,150,80', 0.4);
    K.horizon(114, '#1a2420', 3); K.water(116, '#2a2a22', '#0a100f');
    K.reflect(K.cx + 150, 118, '220,160,90', 46, 0.35);
    village(K, 122, 10, K.cx - 70, 4); village(K, 122, K.cx + 40, K.W - 10, 8);
    leaningTower(K, K.cx - 40, 121, 18);
    if (S && (S.scene || '').startsWith('prologue')) { K.figure(K.cx - 29, 30, 0.32, C.sil); K.figure(K.cx - 23, 30, 0.3, C.sil); }
    ripplesOfBells(K, 116); K.fog(126, 14, 0.2, 1, 2); K.shade(0.45);
  };
  P.walkways = (K, S) => {
    night(K); K.stars(40, 70); K.circle(K.W * 0.8, 30, 9, '#c9d2c2', 0.5); K.glow(K.W * 0.8, 30, 60, C.cold, 0.12);
    K.horizon(100, '#121c19', 3); leaningTower(K, K.W * 0.18, 102, 40, '#101a17', true);
    K.water(108);
    for (let x = -10; x < K.W; x += 46) K.house(x + 8, 128, 22 + (x * 7 % 9), 12 + (x * 3 % 7), C.sil2, (x / 46 | 0) % 2 === 0, x);
    K.rect(0, 116, K.W, 2.5, C.sil); for (let x = 6; x < K.W; x += 38) { K.rect(x, 116, 2, 20, C.sil); K.bell(x + 1, 126, 2.4, '#3a3020'); }
    for (let x = 30; x < K.W; x += 92) K.reflect(x + 10, 130, C.warm, 26, 0.3);
    K.fog(130, 12, 0.22, 1, 5); K.shade(0.5);
  };
  P.departure = (K) => {
    night(K); K.water(104);
    K.rect(0, 112, K.cx + 40, 3, C.sil); for (let x = 10; x < K.cx + 40; x += 34) K.rect(x, 112, 2, 30, C.sil);
    K.figure(K.cx + 24, 112, 0.7, C.sil, { lamp: true });
    const gr = K.g.createLinearGradient(K.cx + 60, 0, K.cx + 140, 0); gr.addColorStop(0, `rgba(${C.fog},0)`); gr.addColorStop(1, `rgba(${C.fog},.55)`); K.g.fillStyle = gr; K.g.fillRect(K.cx + 60, 0, K.W, 170);
    K.fog(110, 40, 0.35, 0.6, 3); K.shade(0.5);
  };
  P.inn = (K) => {
    K.sky([[0, '#140f0b'], [1, '#22170e']]); K.glow(K.cx, 120, 220, C.warm, 0.28);
    for (let x = 20; x < K.W; x += 110) { K.rect(x, 0, 10, 170, '#0d0a07'); }
    K.rect(0, 30, K.W, 8, '#0d0a07');
    const f = K.flick(1, 0.35); K.glow(K.cx - 120, 130, 70, '240,140,60', 0.5 * f); K.rect(K.cx - 150, 118, 60, 40, '#0d0a07'); K.rect(K.cx - 140, 126, 40, 22, `rgba(240,140,60,${0.45 * f})`);
    for (let i = 0; i < 5; i++) K.figure(K.cx - 30 + i * 48, 170, 0.95 + (i % 2) * 0.15, '#0b0806', { sway: 1.5 });
    K.rect(K.cx - 80, 132, 260, 6, '#120d08');
    for (let x = 50; x < K.W; x += 140) K.lamp(x, 46, 1.8, C.warm, 0.5, x);
    K.motes(20, '230,180,120', 0.35, 2, 4); K.shade(0.55);
  };

  P.fen = (K) => {
    K.sky([[0, '#0d1513'], [0.6, '#1f2e28'], [0.7, '#2a3a32'], [1, '#0b1311']]);
    K.horizon(104, '#16221e', 4, 2); K.water(108);
    for (let i = 0; i < 4; i++) { const x = K.W * (0.15 + i * 0.25), y = 112 + (i % 2) * 6; K.poly([[x - 12, y], [x - 5, y - 6], [x + 7, y - 6], [x + 14, y]], '#141f1b'); }
    const willow = (x, s) => { K.line(x, 132, x + 2, 132 - 46 * s, C.sil, 3 * s); [[-14, -38], [12, -40], [-6, -46], [16, -30]].forEach(([dx, dy]) => K.line(x + 2, 132 - 30 * s, x + dx * s, 132 + dy * s, C.sil, 1.4 * s)); };
    willow(K.W * 0.68, 1); willow(K.W * 0.8, 0.7);
    K.poly([[K.cx - 70, 140], [K.cx + 30, 140], [K.cx + 40, 135], [K.cx - 80, 135]], C.sil); K.figure(K.cx - 30, 136, 0.6, C.sil); K.line(K.cx - 22, 120, K.cx - 4, 150, C.sil, 1.4);
    K.reeds(0, K.W * 0.42, 150, 50, '#13201b', 3); K.reeds(K.W * 0.86, K.W, 150, 44, '#13201b', 7);
    K.fog(118, 18, 0.28, 0.7, 4); K.reeds(0, K.W, 172, 30, '#0a120f', 11, 0.6); K.shade(0.5);
  };
  P.barge = (K) => {
    night(K); K.water(112);
    const x0 = K.cx - 150; K.poly([[x0, 118], [x0 + 300, 118], [x0 + 286, 134], [x0 + 14, 134]], '#0e1715');
    K.rect(x0 + 60, 96, 150, 22, '#121e1b'); K.line(x0 + 140, 118, x0 + 140, 30, C.sil, 2.5); K.line(x0 + 140, 40, x0 + 210, 110, C.sil, 0.8);
    for (let i = 0; i < 6; i++) { K.lamp(x0 + 70 + i * 26, 104, 2, '235,215,150', 0.6, i); K.reflect(x0 + 70 + i * 26, 136, '235,215,150', 24, 0.3); }
    K.reeds(0, K.W * 0.25, 150, 46, '#13201b', 5); K.fog(124, 12, 0.2, 1, 6); K.shade(0.5);
  };
  P.gibbet = (K) => {
    K.sky([[0, '#0b1210'], [0.6, '#1a2723'], [1, '#0b1210']]); K.water(116);
    K.poly([[K.cx - 140, 120], [K.cx - 90, 104], [K.cx + 60, 100], [K.cx + 150, 120]], '#0f1815');
    K.line(K.cx - 20, 104, K.cx - 20, 30, C.sil, 4); K.line(K.cx - 22, 34, K.cx + 30, 34, C.sil, 3);
    const sw = Math.sin(K.t * 0.8) * 0.08; K.g.save(); K.g.translate(K.cx + 24, 34); K.g.rotate(sw); K.line(0, 0, 0, 18, C.sil, 1); K.rect(-6, 18, 12, 18, C.sil); K.g.restore();
    K.lamp(K.cx + 80, 104, 1.8); K.figure(K.cx + 90, 104, 0.55, C.sil); K.figure(K.cx + 66, 104, 0.6, C.sil, { staff: true });
    K.fog(122, 16, 0.25, 1, 7); K.reeds(K.W * 0.75, K.W, 160, 40, '#0e1814', 3); K.shade(0.5);
  };
  P.reedcamp = (K) => {
    night(K); K.horizon(100, '#121c18', 4); K.water(112);
    K.poly([[K.cx - 160, 130], [K.cx + 160, 130], [K.cx + 140, 116], [K.cx - 140, 116]], '#121c18');
    const f = K.flick(2, 0.4); K.glow(K.cx, 118, 90, '240,140,60', 0.4 * f); K.poly([[K.cx - 6, 120], [K.cx, 104 - 6 * f], [K.cx + 6, 120]], `rgba(240,150,70,${0.8 * f})`);
    for (let i = 0; i < 3; i++) { const y = 100 - ((K.t * 8 + i * 30) % 90); K.circle(K.cx + Math.sin(K.t + i) * 6 + (100 - y) * 0.2, y, 6 + (100 - y) * 0.12, '#55605a', 0.12 * (y / 100)); }
    [-70, -40, 40, 76].forEach((dx, i) => K.figure(K.cx + dx, 124, 0.62, C.sil, { hood: i % 2 === 0, bow: i === 3 }));
    K.poly([[K.cx + 100, 118], [K.cx + 120, 86], [K.cx + 140, 118]], '#0e1714');
    K.reeds(0, K.W * 0.3, 150, 50, '#13201b', 8); K.reeds(K.W * 0.75, K.W, 150, 50, '#13201b', 9); K.fog(126, 10, 0.18, 1, 8); K.shade(0.5);
  };

  P.chapel_out = (K, S) => {
    K.sky([[0, '#0c1412'], [0.62, '#24322c'], [1, '#0b1311']]); K.water(112, '#16231f', '#070c0b');
    const x = K.cx + 20; K.poly([[x - 120, 116], [x - 90, 92], [x + 90, 92], [x + 120, 116]], '#121d19');
    K.rect(x - 14, 34, 28, 64, '#101a17'); K.poly([[x - 16, 36], [x, 6], [x + 16, 36]], '#101a17');
    K.arch(x - 6, 62, 12, 16, '#060a09'); K.circle(x - 60, 102, 9, '#060a09'); K.circle(x - 60, 102, 6, '#24322c', 0.4);
    if (!(S && S.flags.found_ysolde)) { K.poly([[x + 24, 118], [x + 70, 118], [x + 66, 123], [x + 28, 123]], C.sil); K.line(x + 14, 96, x + 30, 118, C.sil, 0.8); }
    [[-180, 1], [-150, 0.8], [160, 0.9], [200, 0.7]].forEach(([dx, s]) => { K.line(x + dx, 140, x + dx + 3, 140 - 50 * s, C.sil, 3 * s); K.line(x + dx + 2, 110, x + dx - 16 * s, 96, C.sil, 1.2); K.line(x + dx + 2, 104, x + dx + 18 * s, 88, C.sil, 1.2); });
    K.rings(x, 118, 8, 2); K.fog(118, 18, 0.3, 0.5, 9); K.shade(0.55);
  };
  P.nave = (K) => {
    K.sky([[0, '#060b0a'], [1, '#0e1815']]);
    for (let i = 0; i < 4; i++) { const x = K.W * (0.2 + i * 0.2); const gr = K.g.createLinearGradient(x, 0, x + 40, 130); gr.addColorStop(0, `rgba(${C.cold},${0.16 * K.flick(i, 0.3)})`); gr.addColorStop(1, `rgba(${C.cold},0)`); K.g.fillStyle = gr; K.g.beginPath(); K.g.moveTo(x, 0); K.g.lineTo(x + 10, 0); K.g.lineTo(x + 60, 130); K.g.lineTo(x + 30, 130); K.g.fill(); }
    for (let x = 0; x < K.W; x += 70) { K.rect(x, 0, 14, 170, '#060a09'); K.arch(x + 14, 40, 56, 60, '#060a09'); }
    K.water(112, '#0c1613', '#040807');
    for (let r = 0; r < 3; r++) for (let x = 30 + r * 10; x < K.W - 40; x += 70) K.rect(x, 108 + r * 14, 40, 3, '#0a1210');
    K.rect(K.cx - 18, 92, 36, 22, '#0a1210'); K.lamp(K.cx, 88, 1.8, C.warm, 0.7); K.reflect(K.cx, 114, C.warm, 40, 0.4);
    [-60, -40, 40, 60].forEach(dx => K.figure(K.cx + dx, 116, 0.55, '#d8dcd0', { sway: 0.6 }));
    K.g.globalAlpha = 1; K.fog(130, 10, 0.12, 0.5, 2); K.motes(18, C.cold, 0.3, 1.5, 3); K.shade(0.6);
  };
  P.belfry = (K) => {
    K.sky([[0, '#0b1311'], [1, '#18251f']]); K.glow(K.cx, 60, 160, C.cold, 0.08);
    for (let x = K.cx - 200; x < K.cx + 220; x += 40) K.line(x, 0, x + 30, 170, '#0a110f', 6);
    K.rect(K.cx - 110, 34, 220, 7, '#0a110f');
    K.bell(K.cx, 94, 26, '#2a2a1e', Math.sin(K.t * 0.6) * 0.04);
    K.line(K.cx, 40, K.cx, 54, '#0a110f', 3);
    for (let i = 0; i < 9; i++) K.rect(K.cx - 160 + i * 36, 140 - i * 8, 30, 3, '#0a110f');
    K.figure(K.cx + 120, 150, 0.9, '#090f0d', { staff: true }); K.motes(24, '160,175,160', 0.25, 2, 6); K.shade(0.6);
  };
  P.undercroft = (K, S) => {
    cave(K, K.cx, C.cold, 0.1);
    for (let x = -40; x < K.W; x += 120) { K.g.strokeStyle = '#0b1412'; K.g.lineWidth = 10; K.g.beginPath(); K.g.arc(x + 60, 150, 90, Math.PI, 0); K.g.stroke(); }
    K.water(132, '#0d1715', '#040807');
    K.g.save(); K.g.translate(K.cx, 146); K.g.rotate(0.08); K.bell(0, 0, 48, '#1e2a22'); K.g.restore();
    K.line(K.cx + 18, 82, K.cx + 10, 140, '#050807', 2.2); for (let i = 0; i < 6; i++) K.rect(K.cx + 13 + (i % 2) * 2, 90 + i * 8, 5, 2, '#5c5040');
    if (!(S && S.flags.found_ysolde)) { K.figure(K.cx - 40, 140, 0.6, '#cfd5c9'); K.line(K.cx - 34, 120, K.cx - 20, 104, '#3c3a30', 0.8); K.figure(K.cx + 90, 140, 0.8, '#050807', { staff: true }); }
    K.motes(16, C.cold, 0.25, 1, 2); K.shade(0.6);
  };

  P.quay = (K, S) => {
    const fogNight = S && /fog\.eve|fog\.morning/.test(S.scene);
    K.sky([[0, '#0b1211'], [0.6, '#1a2825'], [1, '#0b1211']]); K.stars(30, 50);
    K.poly([[K.cx - 300, 118], [K.cx - 120, 70], [K.cx - 20, 44], [K.cx + 80, 56], [K.cx + 260, 112], [K.cx + 300, 118]], '#16221f');
    for (let i = 0; i < 40; i++) { const x = K.cx - 230 + i * 12, y = 100 - 40 * Math.exp(-Math.pow((x - K.cx + 20) / 140, 2)) + (i * 13 % 9); K.rect(x, y, 9, 118 - y, i % 3 ? '#121c19' : '#0f1816'); if (i % 4 === 1) K.lamp(x + 4, y + 6, 0.9, C.warm, 0.4, i); }
    K.rect(K.cx - 28, 4, 16, 44, '#101a17'); K.poly([[K.cx - 30, 6], [K.cx - 20, -8], [K.cx - 10, 6]], '#101a17'); K.lamp(K.cx - 20, 18, 1.4, C.warm, 0.5);
    K.water(118);
    for (let i = 0; i < 6; i++) { const x = K.W * 0.62 + i * 34; K.line(x, 126, x, 50 + (i % 3) * 10, C.sil, 1.6); K.line(x - 10, 70 + (i % 3) * 10, x + 10, 70 + (i % 3) * 10, C.sil, 1); K.poly([[x - 18, 126], [x + 18, 126], [x + 14, 133], [x - 14, 133]], C.sil); }
    for (let x = 20; x < K.W * 0.55; x += 60) { K.lamp(x, 112, 1.6, '230,215,160', 0.5, x); K.reflect(x, 120, '230,215,160', 30, 0.3); }
    K.fog(fogNight ? 100 : 124, fogNight ? 40 : 14, fogNight ? 0.45 : 0.22, 1, 3); K.shade(0.5);
  };
  P.cathedral = (K) => {
    K.sky([[0, '#080d0c'], [1, '#141f1c']]); K.glow(K.cx, 0, 220, C.warm, 0.1);
    K.rect(0, 22, K.W, 8, '#0a100f'); K.rect(0, 64, K.W, 6, '#0a100f');
    for (let x = 30; x < K.W; x += 60) K.line(x, 22, x + 30, 70, '#0a100f', 3);
    const n = 12; for (let i = 0; i < n; i++) { const x = K.cx + (i - (n - 1) / 2) * 44, big = 9 + (n - i) * 0.9, row = i % 2; K.line(x, 30, x, 40 + row * 30, '#0a100f', 1.5); K.bell(x, 58 + row * 34 + big * 0.5, big * 0.9, '#3a2f1e', Math.sin(K.t * 0.5 + i) * 0.05); }
    for (let x = 40; x < K.W; x += 90) K.line(x, 100, x, 170, '#4a3a26', 1);
    K.figure(K.W * 0.15, 170, 1.4, '#050807', { hood: true }); K.motes(30, '220,190,140', 0.3, 1.2, 8); K.shade(0.55);
  };
  P.cloister = (K) => {
    K.sky([[0, '#0b100f'], [1, '#18201d']]);
    for (let x = 0; x < K.W; x += 64) { K.arch(x + 8, 150, 48, 110, '#050807'); K.rect(x, 30, 8, 140, '#121a17'); }
    K.rect(0, 150, K.W, 20, '#121a17');
    for (let i = 0; i < 7; i++) K.figure(30 + i * (K.W - 60) / 6, 150, 0.7, '#a9b2a8', { hood: true });
    K.fog(140, 20, 0.16, 0.4, 2); K.shade(0.6);
  };
  P.lantern_row = (K, S) => {
    const dark = S && S.flags.engine_broken;
    K.sky([[0, '#0e1514'], [1, '#151d1a']]);
    for (let x = -20; x < K.W + 20; x += 36) { K.line(x, 0, K.cx + (x - K.cx) * 0.35, 70, '#2c3a33', 1); }
    K.rect(0, 0, K.W, 3, '#2c3a33');
    for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 7; i++) { const d = 1 - i * 0.12, x = K.cx + s * (40 + 260 * d), h = 110 * d; K.rect(s < 0 ? x - 40 * d : x, 150 - h, 40 * d, h, '#0b1210'); K.rect(x + (s < 0 ? -26 * d : 10 * d), 150 - h * 0.6, 10 * d, 12 * d, dark && i % 2 ? '#141a16' : `rgba(240,220,160,${0.5 * d})`); }
    K.rect(0, 150, K.W, 20, '#0d1311');
    for (let i = 0; i < 9; i++) { const d = 1 - i * 0.1, xl = K.cx - 210 * d, xr = K.cx + 210 * d, y = 70 + i * 4; if (dark && i % 3) continue; K.lamp(xl, y, 2.2 * d, '245,232,170', 0.7, i); K.lamp(xr, y, 2.2 * d, '245,232,170', 0.7, i + 9); }
    if (!dark) K.glow(K.cx, 90, 200, '245,232,170', 0.12);
    K.figure(K.cx - 30, 158, 0.6, C.sil); K.figure(K.cx + 18, 156, 0.5, C.sil, { lamp: true });
    K.motes(26, '245,225,160', dark ? 0.1 : 0.45, 1, 4); K.shade(0.45);
  };
  P.saltings = (K) => {
    K.sky([[0, '#0d1513'], [0.62, '#26332e'], [1, '#0b1311']]);
    K.water(108, '#1e2a26', '#0b1311');
    for (let i = 0; i < 14; i++) { const x = (i * 97) % K.W, y = 120 + (i * 31) % 40; K.poly([[x - 30, y], [x - 10, y - 3], [x + 30, y - 2], [x + 40, y]], '#2a3530'); }
    for (let x = 10; x < K.W; x += 70) K.house(x, 116 + (x % 3) * 3, 18 + x % 10, 10 + x % 6, C.sil, x % 140 === 10, x);
    K.rect(0, 103, K.W, 1.5, C.sil); for (let x = 0; x < K.W; x += 24) K.rect(x, 103, 1.5, 12, C.sil);
    for (let x = 40; x < K.W; x += 130) { K.line(x, 98, x + 40, 98, '#3a4740', 0.6); for (let k = 0; k < 6; k++) K.line(x + k * 7, 98, x + k * 7 + 2, 108, '#3a4740', 0.4); }
    K.fog(96, 30, 0.38, 0.6, 2); K.shade(0.45);
  };
  P.hulk = (K) => {
    cave(K, K.cx, '240,140,60', 0.25);
    K.g.strokeStyle = '#05090a'; K.g.lineWidth = 9; for (let i = 0; i < 7; i++) { const x = K.cx - 270 + i * 90; K.g.beginPath(); K.g.moveTo(x, 170); K.g.quadraticCurveTo(x + 20, 40, K.cx + (x - K.cx) * 0.3, -10); K.g.stroke(); }
    const f = K.flick(4, 0.4); K.glow(K.cx, 140, 110, '240,140,60', 0.5 * f); K.poly([[K.cx - 10, 146], [K.cx, 122 - 8 * f], [K.cx + 10, 146]], `rgba(250,160,70,${0.85 * f})`);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI, x = K.cx + Math.cos(a) * 140 * (i % 2 ? 1 : 0.8); K.figure(x, 160 - Math.sin(a) * 10, 0.75, '#080504', { sway: 1 }); }
    K.motes(30, '250,170,90', 0.6, 9, 3, [K.cx - 60, 40, 120, 110]); K.shade(0.55);
  };
  P.fog_hill = (K) => {
    K.sky([[0, '#140c0a'], [0.6, '#2a1a12'], [1, '#0b0f0d']]);
    K.poly([[0, 170], [K.cx - 220, 120], [K.cx - 40, 64], [K.cx + 60, 60], [K.cx + 260, 130], [K.W, 170]], '#0d1210');
    K.rect(K.cx - 10, 4, 22, 60, '#0d1210'); K.poly([[K.cx - 12, 6], [K.cx + 1, -12], [K.cx + 14, 6]], '#0d1210');
    const f = K.flick(5, 0.5); K.glow(K.cx + 1, 60, 120, '240,110,50', 0.35 * f);
    for (let i = 0; i < 40; i++) { const y = 60 - ((K.t * 20 + i * 13) % 70); K.circle(K.cx - 10 + (i * 37 % 26) + Math.sin(K.t * 2 + i) * 4, y, 1, '250,150,70', 0.7 * (y / 60)); }
    for (let i = 0; i < 10; i++) K.lamp(K.cx - 180 + i * 38, 120 - 50 * Math.exp(-Math.pow((i - 5) / 3, 2)), 1.2, C.warm, 0.6, i);
    K.fog(150, 60, 0.5, 1.6, 6); K.shade(0.55);
  };
  P.lane_pit = (K) => {
    K.sky([[0, '#0b1210'], [1, '#050807']]); K.horizon(70, '#121c19', 6);
    K.g.beginPath(); K.g.ellipse(K.cx, 120, K.W * 0.42, 40, 0, 0, Math.PI * 2); K.g.fillStyle = '#030505'; K.g.fill();
    for (let i = 0; i < 10; i++) K.rect(K.cx + 40 + i * 9, 92 + i * 6, 12, 2.4, `rgba(200,160,90,${0.6 - i * 0.05})`);
    for (let i = 0; i < 12; i++) { const a = Math.PI * (1.05 + i * 0.075); K.figure(K.cx + Math.cos(a) * K.W * 0.42, 120 + Math.sin(a) * 40 + 2, 0.55, C.sil, { lamp: i % 3 === 0, hood: i % 3 === 1 }); }
    K.glow(K.cx, 140, 120, '200,160,90', 0.08 + 0.04 * K.flick(1)); K.fog(70, 10, 0.15, 1, 4); K.shade(0.6);
  };
  P.tally = (K) => {
    K.sky([[0, '#0c0a07'], [1, '#17120c']]); const f = K.flick(3, 0.3); K.glow(K.cx + 80, 70, 200, C.warm, 0.35 * f);
    K.rect(0, 120, K.W, 50, '#0e0b07');
    K.poly([[K.cx - 90, 124], [K.cx - 4, 118], [K.cx - 4, 138], [K.cx - 94, 140]], '#d8ceb4'); K.poly([[K.cx + 4, 118], [K.cx + 92, 124], [K.cx + 96, 140], [K.cx + 4, 138]], '#e3d9bf');
    for (let i = 0; i < 6; i++) { K.line(K.cx - 80, 124 + i * 2.4, K.cx - 14, 121 + i * 2.6, '#6b5a40', 0.6); K.line(K.cx + 14, 121 + i * 2.6, K.cx + 82, 125 + i * 2.4, '#6b5a40', 0.6); }
    K.rect(K.cx + 80, 84, 8, 36, '#d9cfb8'); K.poly([[K.cx + 84, 84 - 9 * f], [K.cx + 81, 82], [K.cx + 87, 82]], `rgba(255,190,90,${0.9})`); K.line(K.cx + 30, 126, K.cx + 64, 112, '#2b2318', 2);
    K.shade(0.6);
  };

  P.stair = (K) => {
    cave(K, K.cx, C.warm, 0.06);
    for (let r = 0; r < 4; r++) for (let x = (r % 2) * 22; x < K.W; x += 44) { K.g.beginPath(); K.g.ellipse(x, 18 + r * 34, 14, 15, 0, 0, Math.PI * 2); K.g.fillStyle = '#121a16'; K.g.fill(); K.g.fillStyle = '#05080a'; K.g.beginPath(); K.g.ellipse(x, 20 + r * 34, 10, 11, 0, 0, Math.PI * 2); K.g.fill(); }
    for (let i = 0; i < 14; i++) { const w = 220 - i * 13; K.rect(K.cx - w / 2, 170 - i * 9, w, 3, `rgba(190,150,85,${0.5 - i * 0.03})`); }
    K.figure(K.cx - 8, 158, 0.8, '#050807', { lamp: true }); K.motes(14, C.cold, 0.4, -4, 5); K.shade(0.7);
  };
  P.camp_below = (K, S) => {
    cave(K, K.cx, '240,140,60', 0.2);
    for (let i = 0; i < 18; i++) K.poly([[i * 50 - 20, 0], [i * 50 + 5, 30 + (i * 37 % 40)], [i * 50 + 25, 0]], '#05080a');
    K.rect(0, 140, K.W, 30, '#121611');
    const ally = S && S.flags.act2_ally; const fires = ally === 'none' ? [K.cx - 220, K.cx - 80, K.cx + 80, K.cx + 220] : [K.cx];
    fires.forEach((x, i) => { const f = K.flick(i + 1, 0.4); K.glow(x, 136, 80, '240,140,60', 0.4 * f); K.poly([[x - 7, 142], [x, 124 - 6 * f], [x + 7, 142]], `rgba(250,160,70,${0.85 * f})`); [-30, 26].forEach(dx => K.figure(x + dx, 150, 0.62, '#060404')); });
    if (ally === 'company') for (let x = 40; x < K.W; x += 90) K.lamp(x, 60, 1.6, '245,232,170', 0.7, x);
    if (ally === 'choir') for (let x = 60; x < K.W; x += 120) { K.line(x, 140, x, 90, '#1b1712', 1.4); K.bell(x, 100, 4, '#6b5532'); }
    K.motes(20, '250,170,90', 0.5, 8, 6, [K.cx - 100, 40, 200, 100]); K.shade(0.6);
  };
  P.halls = (K) => {
    K.sky([[0, '#05080a'], [1, '#0c100e']]);
    K.g.beginPath(); K.g.ellipse(K.cx, 176, K.W * 0.34, 46, 0, 0, Math.PI * 2); K.g.fillStyle = '#2a1408'; K.g.fill();
    K.glow(K.cx, 170, 220, '240,120,40', 0.35 * K.flick(2, 0.15));
    for (let tier = 0; tier < 4; tier++) { const y = 150 - tier * 30, half = K.W * (0.36 + tier * 0.06); K.rect(K.cx - half, y, half * 2, 3, '#1a140e'); for (let x = K.cx - half + 10; x < K.cx + half - 10; x += 34) { K.rect(x, y - 18, 22, 18, '#100c09'); K.arch(x + 7, y, 8, 12, '#2c1c10'); if ((x * 7 + tier) % 5 < 2) K.figure(x + 28, y, 0.35, '#4a3a2c'); } }
    const hit = (K.t % 2.2) < 0.12; K.glow(K.cx + 40, 160, 30, '255,200,120', hit ? 0.8 : 0.1);
    K.motes(40, '255,170,90', 0.5, 6, 7, [K.cx - 220, 40, 440, 130]); K.shade(0.6);
  };
  P.speaking = (K) => {
    cave(K, K.cx, C.cold, 0.08); K.rect(K.cx - 60, 30, 120, 130, '#0a0f0d'); K.arch(K.cx - 44, 150, 88, 120, '#05080a');
    K.bell(K.cx, 112, 20, '#1e2e28'); K.line(K.cx + 26, 80, K.cx + 34, 120, '#2a2a22', 2);
    for (let k = 0; k < 4; k++) { const p = ((K.t * 0.25 + k / 4) % 1); K.g.strokeStyle = `rgba(${C.cold},${0.35 * (1 - p)})`; K.g.lineWidth = 1; K.g.beginPath(); K.g.arc(K.cx, 100, 20 + p * 200, 0, Math.PI * 2); K.g.stroke(); }
    K.shade(0.65);
  };
  P.parish = (K, S) => {
    K.sky([[0, '#05080a'], [1, '#0d1513']]);
    K.g.beginPath(); K.g.moveTo(0, 0); for (let x = 0; x <= K.W; x += 20) K.g.lineTo(x, 18 + 8 * K.noise(x / 50 + K.t * 0.1)); K.g.lineTo(K.W, 0); K.g.fillStyle = 'rgba(40,70,64,.4)'; K.g.fill();
    for (let x = 0; x < K.W; x += 48) { const h = 30 + (x * 7 % 30); K.rect(x + 4, 140 - h, 38, h, '#0c1311'); K.poly([[x, 140 - h], [x + 23, 124 - h], [x + 46, 140 - h]], '#0c1311'); K.rect(x + 18, 118 - h * 0.3, 8, 10, (x * 3 % 7 < 2) ? `rgba(${C.cold},.4)` : '#060a09'); }
    K.rect(K.cx - 12, 30, 24, 110, '#0a100e'); K.poly([[K.cx - 14, 32], [K.cx, 6], [K.cx + 14, 32]], '#0a100e'); K.bell(K.cx, 62, 8, '#3a3a2a', Math.sin(K.t * 0.7) * 0.06);
    K.rect(0, 140, K.W, 30, '#0a100e'); for (let i = 0; i < 6; i++) K.figure(K.W * 0.1 + i * K.W * 0.16, 150, 0.5, '#aeb8ad', { hood: i % 2 === 1 });
    K.motes(30, C.cold, 0.35, -2, 3); K.fog(150, 16, 0.14, 0.3, 4); K.shade(0.6);
  };
  P.seam = (K) => {
    K.sky([[0, '#050806'], [1, '#0b0f0a']]);
    const vein = (y0, amp, w, seed) => { K.g.beginPath(); K.g.moveTo(-10, y0); for (let x = 0; x <= K.W + 20; x += 15) K.g.lineTo(x, y0 + amp * (K.noise(x / 60 + seed) - 0.5) * 2); K.g.strokeStyle = `rgba(200,190,90,${0.35 + 0.2 * K.noise(K.t + seed)})`; K.g.lineWidth = w; K.g.stroke(); K.g.strokeStyle = `rgba(230,220,130,${0.18})`; K.g.lineWidth = w * 3; K.g.stroke(); };
    vein(40, 30, 3, 1); vein(90, 20, 6, 4); vein(130, 26, 2, 8);
    K.glow(K.cx, 90, 260, '210,200,100', 0.12 + 0.05 * Math.sin(K.t));
    for (let i = 0; i < 5; i++) K.figure(K.cx - 90 + i * 40, 166, 0.8, '#050805', { hood: i === 2 });
    K.poly([[K.W * 0.08, 166], [K.W * 0.08 + 60, 166], [K.W * 0.08 + 54, 150], [K.W * 0.08 + 6, 150]], '#0b0b08'); K.lamp(K.W * 0.82, 120, 1.8, '245,232,170', 0.6);
    K.motes(40, '230,220,120', 0.5, 2, 2); K.shade(0.55);
  };
  P.mere_gate = (K, S) => {
    cave(K, K.cx, C.cold, 0.05);
    K.arch(K.cx - 90, 170, 180, 160, '#0b1311'); K.arch(K.cx - 70, 170, 140, 140, '#020303');
    if (!(S && S.flags.unmade_dead)) { K.bell(K.cx, 166, 44, '#080a09', Math.sin(K.t * 0.4) * 0.03); K.poly([[K.cx - 10, 166], [K.cx + 4, 120], [K.cx + 14, 166]], '#020303'); K.glow(K.cx, 150, 90, '0,0,0', 0.4); }
    else K.poly([[K.cx - 60, 170], [K.cx - 30, 150], [K.cx + 10, 156], [K.cx + 50, 148], [K.cx + 70, 170]], '#0a0d0b');
    K.bell(K.cx + 150, 130, 10, '#4a4030', Math.sin(K.t * 3) * 0.12); K.line(K.cx + 150, 60, K.cx + 150, 116, '#1a1a14', 1);
    K.motes(20, '150,200,185', 0.25, 1, 4); K.shade(0.7);
  };

  P.canticle = (K) => {
    K.sky([[0, '#08201f'], [0.25, '#0d2a27'], [0.4, '#0b1513'], [1, '#0a100e']]);
    K.g.beginPath(); K.g.moveTo(0, 0); for (let x = 0; x <= K.W; x += 12) K.g.lineTo(x, 40 + 6 * Math.sin(x / 40 + K.t * 0.6) + 3 * K.noise(x / 20 + K.t)); K.g.lineTo(K.W, 0); K.g.fillStyle = 'rgba(30,70,64,.55)'; K.g.fill();
    for (let i = 0; i < 6; i++) { const x = (i * 131 + K.t * 6) % K.W; K.line(x, 44, x + 20, 140, `rgba(${C.cold},.05)`, 14); }
    for (let i = 0; i < 22; i++) { const x = (i / 22) * K.W, h = 40 + (i * 37 % 46); K.rect(x, 150 - h, K.W / 24, h, '#0d1513'); K.poly([[x - 2, 150 - h], [x + K.W / 48, 140 - h - (i % 3) * 6], [x + K.W / 24 + 2, 150 - h]], '#0d1513'); }
    K.rect(K.cx - 14, 30, 28, 120, '#0a100e'); K.poly([[K.cx - 16, 32], [K.cx, -4], [K.cx + 16, 32]], '#0a100e');
    K.rect(0, 150, K.W, 20, '#0b1210'); for (let i = 0; i < 7; i++) K.figure(K.W * (0.08 + i * 0.14), 160, 0.45, '#9fa9a0', { hood: i % 3 === 0 });
    K.motes(40, C.cold, 0.35, -3, 5); K.shade(0.55);
  };
  P.tower_stair = (K, S) => {
    K.sky([[0, '#05080a'], [1, '#0c1210']]);
    const n = Math.max(6, Math.round(((S && S.flags.bells) || 60) / 4));
    for (let i = 0; i < n; i++) { const x = K.cx + (i - n / 2) * (K.W * 0.5 / n), sw = Math.sin(K.t * 0.8 + i * 0.7) * 2; K.line(x, 0, x + sw, 170, '#5a4a32', 1); }
    for (let i = 0; i < 8; i++) { const y = 20 + i * 20, w = K.W * 0.18; K.rect(i % 2 ? 0 : K.W - w, y, w, 3, '#1a1f1b'); }
    K.rect(0, 100, K.W * 0.22, 4, '#1a1f1b'); for (let i = 0; i < 4; i++) K.figure(K.W * 0.04 + i * 30, 100, 0.55, '#b9c3b8', { sway: 0.5 });
    K.motes(20, C.cold, 0.3, 1, 7); K.shade(0.65);
  };
  P.ringing = (K, S) => {
    K.sky([[0, '#06090a'], [1, '#101714']]); K.glow(K.cx, 100, 180, '200,190,150', 0.1);
    const n = (S && S.flags.bells) || 77, holes = 77;
    for (let i = 0; i < holes; i++) { const a = (i / holes) * Math.PI * 2, r = 90 + (i % 3) * 18, x = K.cx + Math.cos(a) * r * 2.2, y = 156 + Math.sin(a) * r * 0.16; const live = i < n; const sw = live ? Math.sin(K.t * 1.1 + i) * 1.6 : 0; K.line(K.cx + Math.cos(a) * 8, 112, x + sw, 0, live ? '#6b5a3e' : '#1c1b16', live ? 0.9 : 0.6); K.circle(x, y, 1.6, '#020303'); }
    K.rect(K.cx - 10, 124, 20, 4, '#14110c'); K.line(K.cx - 8, 128, K.cx - 10, 150, '#14110c', 2); K.line(K.cx + 8, 128, K.cx + 10, 150, '#14110c', 2);
    K.figure(K.cx, 128, 0.9, '#2a2a24', { sway: 1.2 });
    K.g.strokeStyle = 'rgba(0,0,0,.6)'; K.g.lineWidth = 1; for (let i = -3; i <= 3; i++) { K.g.beginPath(); K.g.moveTo(K.cx + i * 8 - 30, 158); K.g.lineTo(K.cx + i * 8 + 30, 158); K.g.stroke(); }
    K.shade(0.6);
  };
  P.unsung = (K) => {
    K.sky([[0, '#020303'], [1, '#050909']]);
    for (let i = 0; i < 5; i++) { const r = 40 + i * 40 + 10 * Math.sin(K.t * 0.3 + i); K.g.beginPath(); K.g.ellipse(K.cx, 120, r * 2.2, r * 0.7, Math.sin(K.t * 0.05) * 0.2, 0, Math.PI * 2); K.g.fillStyle = `rgba(20,40,38,${0.18 - i * 0.03})`; K.g.fill(); }
    K.g.beginPath(); K.g.ellipse(K.cx, 122, 150, 46, 0, 0, Math.PI * 2); K.g.fillStyle = '#000'; K.g.fill();
    for (let x = K.cx - 170; x <= K.cx + 170; x += 22) K.line(x, 60, x, 170, '#141a17', 3); K.rect(0, 60, K.W, 5, '#141a17');
    K.motes(26, '170,200,190', 0.2, -1, 2, [K.cx - 160, 80, 320, 80]); K.shade(0.75);
  };

  P.end_peal = (K) => { dusk(K); K.water(110, '#2a2a22', '#0a100f'); for (let k = 0; k < 6; k++) { const p = ((K.t * 0.3 + k / 6) % 1); K.g.strokeStyle = `rgba(230,190,120,${0.4 * (1 - p)})`; K.g.lineWidth = 1.4; K.g.beginPath(); K.g.ellipse(K.cx, 112, p * K.W * 0.6, p * 30, 0, 0, Math.PI * 2); K.g.stroke(); } leaningTower(K, K.cx - 40, 112 + 4 * Math.sin(K.t * 0.2), 30, C.sil, false); K.fog(118, 14, 0.25); K.shade(0.5); };
  P.end_songmetal = (K) => { night(K); K.horizon(96, '#121c19', 5); K.water(104); for (let i = 0; i < 40; i++) { const x = (i * 53) % K.W, y = 70 + (i * 17) % 40; K.lamp(x, y, 1.2, '245,232,170', 0.6, i); if (y > 90) K.reflect(x, 106, '245,232,170', 20, 0.25); } K.fog(140, 20, 0.25); K.shade(0.5); };
  P.end_hush = (K) => { K.sky([[0, '#1d2a2a'], [0.6, '#6a7a70'], [1, '#2a3530']]); K.fog(40, 40, 0.5, 0.3, 1); K.horizon(110, '#2f3d37', 3); K.water(112, '#4a5a52', '#1c2622'); leaningTower(K, K.cx - 40, 116, 40, '#2a3631', false); for (let i = 0; i < 4; i++) K.figure(K.cx - 36 + i * 4, 52, 0.22, '#2a3631'); K.fog(110, 30, 0.45, 0.3, 3); };
  P.end_keeper = (K, S) => { P.tower_dusk(K, S); K.figure(K.cx - 29, 30, 0.32, C.sil); K.figure(K.cx - 22, 30, 0.26, C.sil); };
  P.end_song = (K) => { K.sky([[0, '#18242a'], [0.5, '#5a5a48'], [0.68, '#c89058'], [0.75, '#3a3426'], [1, '#0e1513']]); K.glow(K.cx, 116, 260, '240,180,110', 0.45); K.water(116, '#4a4030', '#0b1210'); K.reflect(K.cx, 118, '240,190,120', 50, 0.5); village(K, 124, 10, K.W - 10, 12); leaningTower(K, K.cx - 120, 122, 30); for (let i = 0; i < 9; i++) K.figure(K.W * (0.08 + i * 0.1), 118 - (i % 3) * 8, 0.3, C.sil); K.motes(30, '255,220,160', 0.4, 2, 2); K.shade(0.35); };

  RPG.plateMap = [
    [/^(prologue\.|end\.stayed|act1\.finale|lowgate\.(tollhouse|pike|chart|wait|coracle|morning))/, 'tower_dusk'],
    [/^(lowgate\.departure|act1\.end)$/, 'departure'],
    [/^(lowgate\.lamb|a2\.inn|a2\.party|sq\.cellar)/, 'inn'],
    [/^(lowgate\.|sq\.merle|sq\.hollin\.(gannet|widow))/, 'walkways'],
    [/^(fen\.barge|sq\.dray)/, 'barge'],
    [/^fen\.gibbet/, 'gibbet'],
    [/^fen\.camp/, 'reedcamp'],
    [/^(chapel\.(approach|out)|fen\.ysolde_choice)/, 'chapel_out'],
    [/^chapel\.(stair|belfry)/, 'belfry'],
    [/^chapel\.(undercroft|vell|ysolde|clapper)/, 'undercroft'],
    [/^chapel\./, 'nave'],
    [/^fen\./, 'fen'],
    [/^(a2\.arrival|act2\.start|a2\.fog\.(eve|morning)|sq\.gull)/, 'quay'],
    [/^(a2\.tally)/, 'tally'],
    [/^(a2\.lane|a2\.end)/, 'lane_pit'],
    [/^cath\.(cloister|hesketh\.cloister)/, 'cloister'],
    [/^(cath\.|fog\.cath)/, S => /^fog/.test(S.scene) ? 'fog_hill' : 'cathedral'],
    [/^(lr\.|fog\.lr)/, 'lantern_row'],
    [/^salt\.ebb/, 'hulk'],
    [/^(salt\.|fog\.salt)/, 'saltings'],
    [/^d3\.descent/, 'stair'],
    [/^(act3\.start|d3\.campfire|d3\.party|d3\.talk)/, 'camp_below'],
    [/^d3\.(speaking|anselm)/, 'speaking'],
    [/^(d3\.(halls|ilke|hearth|tongue|crown)|sq\.hammer)/, 'halls'],
    [/^d3\.(hythe|orrin|merrowby)/, 'parish'],
    [/^d3\.seam/, 'seam'],
    [/^(d3\.gate|d3\.end)/, 'mere_gate'],
    [/^d4\.(stair|ringers)/, 'tower_stair'],
    [/^d4\.unsung/, 'unsung'],
    [/^d4\.(anselm|choice|do\.)/, 'ringing'],
    [/^(act4\.start|d4\.|sq\.pudding)/, 'canticle'],
    [/^end\.great_peal/, 'end_peal'], [/^end\.songmetal/, 'end_songmetal'], [/^end\.long_hush/, 'end_hush'], [/^end\.keepers_count/, 'end_keeper'], [/^end\.first_song/, 'end_song'],
  ];
})();
