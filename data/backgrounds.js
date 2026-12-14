/* Backgrounds: starting stats, skills, kit, and skills granted at later levels. */
RPG.addBackgrounds({
  sluice: {
    name: 'Sluice-hand', short: 'sluice-hand',
    desc: 'You grew up hauling gate-chains on the lock. Your hands know iron and your back knows weight.',
    stats: { might: 4, grace: 2, wits: 2, nerve: 3, voice: 1 },
    skills: ['heave', 'brace'],
    skillsAt: { 3: 'chainsweep', 5: 'anchor', 7: 'floodbreak' },
    items: ['gate_bar', 'oilskin', 'eel_pie', 'eel_pie'],
    gold: 8,
  },
  reed: {
    name: 'Reed-runner', short: 'reed-runner',
    desc: 'You carried messages through the fen paths as a child, barefoot on the mud. Quick, quiet, sharp-eyed.',
    stats: { might: 2, grace: 4, wits: 3, nerve: 2, voice: 1 },
    skills: ['quickcut', 'mudsting'],
    skillsAt: { 3: 'feint', 5: 'heronstep', 7: 'thousandcuts' },
    items: ['reed_knife', 'oilskin', 'eel_pie', 'eel_pie'],
    gold: 12,
  },
  choir: {
    name: 'Choir foundling', short: 'foundling',
    desc: 'Left on the steps of the Marrow-chapel and raised on hymns. You know the old hums that steady a frightened heart.',
    stats: { might: 1, grace: 2, wits: 3, nerve: 2, voice: 4 },
    skills: ['hum_warding', 'sharp_note'],
    skillsAt: { 3: 'lullaby', 5: 'countersong', 7: 'peal' },
    items: ['tally_staff', 'oilskin', 'eel_pie', 'eel_pie'],
    gold: 10,
  },
});

RPG.addFactions({
  lowgate: { name: 'Lowgate folk', desc: 'Your neighbours on the stilt-village: fishers, eel-trappers, the inn.' },
  choir: { name: 'Choir of Saltmarrow', desc: 'Priests of the drowned bells. They hold that the toll must be kept at any price.' },
  reed: { name: 'The Sedgekin', desc: 'The old marsh families. They say the bells are a chain on something that should be let sleep, or let wake.' },
  company: { name: 'Lantern Company', desc: 'Merchants of Saltmarrow who sell light, passage and, lately, bronze.' },
});

RPG.addActs([
  { n: 1, title: 'Act I: The Seventy-Sixth Bell', status: 'playable', blurb: 'Lowgate and the Sallow Fen. Ysolde Marr is missing, and the Quiet is coming up the water.' },
  { n: 2, title: 'Act II: Saltmarrow', status: 'playable', blurb: 'The salt-city on the estuary, where the Choir, the Company and the Sedgekin all want the tally-book.' },
  { n: 3, title: 'Act III: The Deepways', status: 'playable', blurb: 'Down the drowned roads beneath the fen, toward the bell-founders\' halls.' },
  { n: 4, title: 'Act IV: Canticle', status: 'playable', blurb: 'The sunken cathedral-city, and the one who rings the bells.' },
]);

RPG.startScene = 'prologue.start';
