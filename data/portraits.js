/* Portraits: 64x64 SVG silhouettes of the cast.
   RPG.castMap says which portraits appear on which scenes; a scene can also set `cast: [...]`. */
(() => {
  const dark = '#0a110f';
  let uid = 0;
  // draw a shape twice: an accent-coloured copy nudged up-right (the rim light), then the dark shape over it
  const rim = (el, acc, attrs) => `<${el} ${attrs} fill="${acc}" transform="translate(1.4,-0.8)"/><${el} ${attrs} fill="${dark}"/>`;
  const P = (name, bg, acc, parts) => ({
    name,
    svg: () => {
      const id = 'pg' + (++uid);
      const body = typeof parts === 'function' ? parts(acc) : parts;
      return `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="${id}" cx="62%" cy="30%" r="80%"><stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="#070c0b"/></radialGradient>` +
        `<clipPath id="${id}c"><circle cx="32" cy="32" r="31"/></clipPath></defs><circle cx="32" cy="32" r="31" fill="url(#${id})"/>` +
        `<g clip-path="url(#${id}c)">${body}</g><circle cx="32" cy="32" r="30.5" fill="none" stroke="${acc}" stroke-opacity=".45"/></svg>`;
    },
  });
  const shoulders = (acc, w = 0) => rim('path', acc, `d="M${4 - w} 66 Q${7 - w} 46 22 42 L42 42 Q${57 + w} 46 ${60 + w} 66Z"`);
  const head = (acc, rx = 9, ry = 11, cy = 27) => rim('rect', acc, 'x="28" y="34" width="8" height="10"') + rim('ellipse', acc, `cx="32" cy="${cy}" rx="${rx}" ry="${ry}"`);

  RPG.portraits = Object.assign(RPG.portraits || {}, {
    ysolde: P('Ysolde Marr', '#3b4a40', '#c9cdb8', a => shoulders(a) + head(a) +
      rim('path', a, 'd="M23 25 Q24 13 33 14 Q42 14 41 25 Q38 18 32 18 Q26 18 23 25Z"') + rim('circle', a, 'cx="37" cy="13" r="4.5"') +
      `<circle cx="29" cy="28" r="2.6" fill="none" stroke="${a}" stroke-width=".9"/><circle cx="36" cy="28" r="2.6" fill="none" stroke="${a}" stroke-width=".9"/><line x1="31.6" y1="28" x2="33.4" y2="28" stroke="${a}" stroke-width=".9"/>` +
      `<line x1="41" y1="21" x2="47" y2="12" stroke="#d6a062" stroke-width="1.6"/><path d="M14 48 Q32 58 50 48 L52 56 Q32 64 12 56Z" fill="#1c2621"/>`),
    wren: P('Wren Asholt', '#203a3c', '#74bea5', a => shoulders(a, 2) + head(a, 8.5, 10.5) +
      rim('path', a, 'd="M23 24 L25 15 L28 19 L31 13 L34 18 L38 13 L39 19 L42 17 L41 26 Q38 19 32 19 Q26 19 23 24Z"') +
      rim('path', a, 'd="M20 44 Q32 50 44 44 L44 49 Q32 55 20 49Z"') + `<circle cx="32" cy="55" r="3.2" fill="#d6a062"/><path d="M30.6 55.6 h2.8 l-.4 -2.4 h-2z" fill="#7d5c37"/>`),
    mosk: P('Mosk', '#2c3a2a', '#a9b89a', a => rim('path', a, 'd="M-2 66 Q2 40 20 38 L44 38 Q62 40 66 66Z"') + head(a, 10, 11.5, 26) +
      rim('path', a, 'd="M14 40 L20 30 L22 38 L26 28 L28 38 L36 38 L38 28 L42 38 L44 30 L50 40Z"') +
      `<path d="M52 4 Q62 34 52 62" fill="none" stroke="${a}" stroke-width="1.6"/><line x1="52" y1="4" x2="52" y2="62" stroke="${a}" stroke-width=".5" opacity=".7"/>`),
    pell: P('Sister Pell', '#2e2c3a', '#c3b8d8', a => shoulders(a) + rim('path', a, 'd="M18 44 Q18 14 32 12 Q46 14 46 44Z"') + `<ellipse cx="32" cy="29" rx="7.5" ry="9.5" fill="#141a18"/>` +
      `<path d="M41 52 q0 -7 5 -7 q5 0 5 7z" fill="#d6a062"/><circle cx="46" cy="53.5" r="1.3" fill="#7d5c37"/><line x1="46" y1="45" x2="46" y2="42" stroke="#d6a062"/>`),
    hesketh: P('Mother Hesketh', '#3a3428', '#e6dcc2', a => shoulders(a, 1) + head(a, 8.5, 11.5, 26) + rim('path', a, 'd="M23.5 24 Q24 14 32 14 Q40 14 40.5 24 Q37 19 32 19 Q27 19 23.5 24Z"') +
      `<path d="M22 42 L32 52 L42 42" fill="none" stroke="${a}" stroke-width="1.2"/><path d="M29.5 56 q0 -5 2.5 -5 q2.5 0 2.5 5z" fill="#d6a062"/>`),
    corvin: P('Brother Corvin', '#2a2420', '#d6a062', a => shoulders(a, 3) + rim('path', a, 'd="M19 44 Q19 13 32 11 Q45 13 45 44Z"') + `<ellipse cx="32" cy="28" rx="7" ry="9" fill="#141210"/>` +
      `<line x1="50" y1="20" x2="50" y2="44" stroke="${a}" stroke-width=".8"/><circle cx="50" cy="48" r="4" fill="#3a2a18"/><circle cx="50" cy="48" r="2" fill="#e8a050" opacity=".8"/>`),
    tallis: P('Director Tallis', '#3a3620', '#f0e2a0', a => shoulders(a, 3) + head(a, 10, 10.5, 27) + rim('path', a, 'd="M22 24 Q23 15 32 15 Q41 15 42 24 Q38 20 32 20 Q26 20 22 24Z"') +
      `<circle cx="28" cy="28" r="3.2" fill="none" stroke="${a}"/><circle cx="36.5" cy="28" r="3.2" fill="none" stroke="${a}"/><line x1="31.2" y1="28" x2="33.3" y2="28" stroke="${a}"/>` +
      `<path d="M26 42 L32 56 L38 42" fill="none" stroke="#3a3620" stroke-width="2"/><circle cx="32" cy="47" r=".8" fill="${a}"/><circle cx="32" cy="51" r=".8" fill="${a}"/>`),
    asha: P('Asha Dunmere', '#2a3430', '#b8c4b0', a => shoulders(a, 1) + head(a, 8.5, 11) + rim('path', a, 'd="M21 30 Q20 13 32 12 Q44 13 43 30 Q40 20 32 19 Q24 20 21 30Z"') +
      `<path d="M8 52 l48 -6 M10 58 l46 -6 M18 46 l4 16 M28 45 l4 16 M38 44 l4 16" stroke="${a}" stroke-width=".6" opacity=".7"/>`),
    teodric: P('Teodric', '#3a2a22', '#e0a070', a => shoulders(a, 1) + head(a, 8.5, 10.5) + rim('path', a, 'd="M22 26 L22 18 L26 20 L28 13 L32 18 L35 12 L38 18 L42 16 L42 27 Q38 20 32 20 Q26 20 22 26Z"') +
      `<path d="M45 64 L49 36 L52 36 L50 64Z" fill="#c8c0b0"/>`),
    varrow: P('Captain Varrow', '#1f3a30', '#9ad0b8', a => shoulders(a, 2) + head(a) + rim('path', a, 'd="M18 20 Q32 4 46 20 Q40 16 32 16 Q24 16 18 20Z"') + rim('rect', a, 'x="23" y="17" width="18" height="4"') +
      `<rect x="10" y="44" width="10" height="3" fill="#d6a062"/><rect x="44" y="44" width="10" height="3" fill="#d6a062"/><line x1="54" y1="64" x2="58" y2="40" stroke="#c8c0b0" stroke-width="2"/>`),
    ilke: P('Ilke Brannoch', '#3a2414', '#f0a050', a => shoulders(a, 2) + head(a, 9, 10.5) + rim('path', a, 'd="M23 25 Q23 15 32 15 Q41 15 41 25 L39 22 L36 24 L33 21 L30 24 L27 21Z"') +
      `<path d="M20 44 L44 44 L46 66 L18 66Z" fill="#2a1a10"/><rect x="47" y="22" width="3" height="30" fill="#5a4030"/><rect x="43" y="18" width="11" height="6" fill="#7d5c37"/>` +
      `<g fill="#f0a050" opacity=".7"><circle cx="12" cy="20" r=".7"/><circle cx="16" cy="12" r=".5"/><circle cx="54" cy="10" r=".6"/></g>`),
    anselm: P('Anselm', '#20262a', '#c8b48a', a => shoulders(a, -2) + head(a, 7.5, 11.5, 27) + rim('path', a, 'd="M25 22 Q26 15 32 15 Q38 15 39 22 Q36 19 32 19 Q28 19 25 22Z"') +
      `<g stroke="#8a7550" stroke-width=".8" fill="none">${[...Array(9)].map((_, i) => `<path d="M${6 + i * 6} 0 L${18 + i * 3.5} 50"/>`).join('')}</g>`),
    sedge: P('Granny Sedge', '#2a3024', '#c8c8a0', a => rim('path', a, 'd="M2 66 Q6 44 24 44 L40 44 Q58 44 62 66Z"') + head(a, 8.5, 10, 30) +
      rim('path', a, 'd="M20 36 Q18 16 32 15 Q46 16 44 36 Q40 24 32 24 Q24 24 20 36Z"') + `<path d="M40 38 q6 10 2 22" stroke="${a}" stroke-width="2.2" fill="none"/>`),
    dunstan: P('Dunstan', '#2a3034', '#b0bcc4', a => shoulders(a, 2) + head(a, 9, 10.5) + rim('path', a, 'd="M21 23 L43 23 L41 17 Q32 12 23 17Z"') + rim('path', a, 'd="M25 32 Q32 44 39 32 Q36 38 32 38 Q28 38 25 32Z"') +
      `<path d="M4 50 l56 -4 M6 56 l54 -4 M14 44 l2 20 M26 44 l2 20 M38 44 l2 20 M50 44 l2 20" stroke="${a}" stroke-width=".5" opacity=".6"/>`),
    vell: P('Aubrey Vell', '#1c2a2c', '#a8d0cc', a => shoulders(a, 1) + head(a, 8.5, 11) + rim('path', a, 'd="M23 26 Q23 15 32 15 Q41 15 41 26 Q38 20 32 20 Q26 20 23 26Z"') +
      `<path d="M14 42 L32 54 L50 42 L50 48 L32 60 L14 48Z" fill="#d8dcd0" opacity=".35"/><line x1="46" y1="34" x2="58" y2="14" stroke="${a}" stroke-width="1.2"/>`),
  });

  RPG.castMap = [
    [/^(prologue\.(start|count|talk|quiet|canticle|plan))/, ['ysolde']],
    [/^chapel\.(ysolde|clapper)|^fen\.ysolde_choice|^lr\.clear/, ['ysolde']],
    [/^chapel\.vell\.(order|named)|^chapel\.undercroft$/, ['vell']],
    [/^(lowgate|fen\.barge|a2\.tally)\.wren/, ["wren"]], [/^d3\.talk\.wren|^d3\.seam\.wren/, ['wren']],
    [/^(fen\.camp\.mosk|salt\.mosk|d3\.talk\.mosk)/, ['mosk']],
    [/^(cath\.pell|d3\.talk\.pell)/, ['pell']],
    [/^cath\.hesketh/, ['hesketh']],
    [/^(cath\.corvin|cath\.cloister\.corvin|fog\.salt\.corvin|fog\.cath\.fight)/, ['corvin']],
    [/^(lr\.tallis|lr\.offer|lr\.works)/, ['tallis']],
    [/^(salt\.asha)/, ['asha']],
    [/^(salt\.ebb|fog\.cath[12])/, ['teodric']],
    [/^(fen\.barge\.(ysolde|deliver|report)|sq\.hollin\.seam|sq\.hollin\.stood)/, ['varrow']],
    [/^d3\.ilke/, ['ilke']],
    [/^(d3\.anselm|d4\.anselm|d4\.choice)/, ['anselm']],
    [/^lowgate\.sedge/, ['sedge']],
    [/^(lowgate\.dunstan|lowgate\.chapel\.dunstan|sq\.merle)/, ['dunstan']],
  ];
})();
