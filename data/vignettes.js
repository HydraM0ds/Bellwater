/* Small generated silhouettes shown above each scene, one per region. Each returns an SVG string
   (viewBox 600x80). Colours come from the page's CSS variables, so they follow the palette. */
(() => {
  const W = 600, H = 80, water = 66;
  const svg = body => `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${body}</svg>`;
  const shade = 'fill="var(--line)"', dim = 'fill="var(--verd-dim)"', lamp = 'fill="var(--bronze)"';
  const line = `<rect x="0" y="${water}" width="${W}" height="${H - water}" fill="var(--panel2)"/>`;
  const ripples = () => { let s = ''; for (let x = 10; x < W; x += 37) s += `<rect x="${x}" y="${water + 5 + (x % 3) * 3}" width="${8 + (x % 5) * 3}" height="1" ${dim} opacity=".6"/>`; return s; };
  const reeds = (from, to, h) => { let s = ''; for (let x = from; x < to; x += 4 + (x % 3)) { const t = h - (x * 7 % 11); s += `<path d="M${x} ${water} q${(x % 5) - 2} ${-t / 2} ${(x % 7) - 3} ${-t}" stroke="var(--verd-dim)" stroke-width="1.2" fill="none"/>`; } return s; };
  const house = (x, w, h) => `<rect x="${x}" y="${water - h - 10}" width="${w}" height="${h}" ${shade}/><path d="M${x - 2} ${water - h - 10} l${w / 2 + 2} -8 l${w / 2 + 2} 8z" ${shade}/>` +
    [2, w - 4].map(o => `<rect x="${x + o}" y="${water - 10}" width="2" height="10" ${shade}/>`).join('');
  const bell = (x, y, r) => `<path d="M${x - r} ${y + r} q0 ${-r * 2} ${r} ${-r * 2} q${r} 0 ${r} ${r * 2}z" ${lamp}/>`;

  RPG.vignettes = {
    lowgate: () => svg(line + ripples() + house(40, 34, 18) + house(84, 26, 14) + house(380, 40, 20) + house(430, 28, 15) + house(520, 36, 17) +
      `<path d="M250 ${water} l8 -58 l20 2 l2 56z" ${shade}/><rect x="262" y="16" width="5" height="6" ${lamp}/>` + reeds(560, 600, 18)),
    fen: () => svg(line + ripples() + reeds(0, 230, 30) + reeds(360, 600, 26) +
      `<path d="M290 ${water} l6 -40 l4 -10 l4 10 l6 40z" ${dim}/><rect x="298" y="${water - 34}" width="4" height="4" ${lamp}/>`),
    saltmarrow: () => svg(line + ripples() + `<path d="M120 ${water} q180 -70 360 0z" ${shade}/>` +
      `<rect x="282" y="8" width="16" height="40" ${shade}/><path d="M280 8 l10 -8 l10 8z" ${shade}/>` +
      [...Array(9)].map((_, i) => `<circle cx="${420 + i * 18}" cy="${water - 6}" r="2" ${lamp}/>`).join('') +
      [...Array(6)].map((_, i) => `<rect x="${30 + i * 14}" y="${water - 12}" width="2" height="12" ${dim}/>`).join('')),
    deepways: () => svg(`<rect width="${W}" height="${H}" fill="var(--panel2)"/>` +
      [...Array(6)].map((_, i) => `<path d="M${i * 110 - 10} ${H} v-40 a45 45 0 0 1 90 0 v40z" fill="var(--deep)"/>`).join('') +
      [...Array(14)].map((_, i) => `<rect x="${(i * 47) % W}" y="${(i * 13) % 30}" width="1" height="${4 + i % 5}" ${dim}/>`).join('') +
      `<circle cx="300" cy="62" r="3" ${lamp}/>`),
    canticle: () => svg(`<path d="M0 ${H} v-34 q300 -70 600 0 v34z" fill="var(--panel2)"/>` +
      [...Array(16)].map((_, i) => `<rect x="${60 + i * 31}" y="${water - 8 - (i * 5) % 14}" width="${14 + i % 3 * 4}" height="${22 + (i * 5) % 14}" ${shade}/>`).join('') +
      `<rect x="290" y="6" width="20" height="74" ${shade}/>` + bell(300, 12, 5)),
  };
})();
