/* Regions: places on the travel map. hub: scene you arrive at. links: {regionId: days}.
   open: condition for the region to be reachable at all. encounters: random fights on arrival
   [{enemies:[...], w, text, if}], encounterChance (0..1), encounterIf (condition). x/y: position on the 600x340 map. */
RPG.addRegions({
  lowgate: {
    name: 'Lowgate', hub: 'lowgate.square', x: 120, y: 150,
    desc: 'A stilt-village around the old lock where the Sallow river meets the fen. Your home.',
    links: { fen: 1, saltmarrow: 2 },
  },
  fen: {
    name: 'Sallow Fen', hub: 'fen.landing', x: 300, y: 215,
    desc: 'Miles of reed and black water, with the roofs of drowned villages showing at low tide. The Drowned Chapel stands somewhere in it.',
    links: { lowgate: 1, saltmarrow: 2 },
    encounterChance: 0.4,
    encounters: [
      { enemies: ['mireling'], w: 3, text: 'The mud beside the channel sits up and reaches for your boat.' },
      { enemies: ['reed_stalker'], w: 2, text: 'A grey shape unfolds from the reeds. It is much taller than a heron should be.' },
      { enemies: ['hushmoths'], w: 2, text: 'A cloud of grey moths drifts out of the fog, and your thoughts start to slip.', if: 'flag:bells<=74' },
      { enemies: ['bog_hound', 'bog_hound'], w: 1, text: 'Two hounds, half-drowned and wholly starving, splash toward you.', if: 'level>=2' },
    ],
  },
  saltmarrow: {
    name: 'Saltmarrow', hub: 'act2.start', x: 500, y: 95, open: 'act>=2',
    desc: 'The salt-city on the estuary: the Choir\'s cathedral, the Lantern Company\'s counting-houses, forty thousand people.',
    links: { lowgate: 2, fen: 2, deepways: 3 },
  },
  deepways: {
    name: 'The Deepways', hub: 'act3.start', x: 400, y: 290, open: 'act>=3',
    desc: 'Drowned roads under the fen, still dry in places, that lead down to the bell-founders\' halls.',
    links: { saltmarrow: 3, canticle: 2 },
  },
  canticle: {
    name: 'Canticle', hub: 'act4.start', x: 220, y: 300, open: 'act>=4',
    desc: 'The sunken cathedral-city, where the bells hang.',
    links: { deepways: 2 },
  },
});
