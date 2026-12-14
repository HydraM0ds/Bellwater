/* Companions. hp is level-1 health (+5 per player level). stats feed attack/evasion; weapon {name,dmg,stat,acc}.
   skills: companion skills (see skills.js). assist: bonus they add to your stat checks while in your company. */
RPG.addCompanions({
  wren: {
    name: 'Wren Asholt', title: 'bell-diver',
    desc: 'Dives the drowned steeples for bronze, which is illegal, and sells it to the Lantern Company, which is worse. Owes money to nearly everyone. Laughs at the wrong moments.',
    hp: 24, stats: { might: 2, grace: 4, wits: 2, nerve: 3, voice: 1 }, weapon: { name: 'diver\'s hook', dmg: [3, 6], stat: 'grace' }, def: 1, eva: 1,
    skills: ['hook_haul', 'gutting_cut'], assist: { grace: 1, nerve: 1 },
  },
  mosk: {
    name: 'Mosk', title: 'Sedgekin hunter',
    desc: 'A broad, patient man who speaks as though every word costs him a coin. Hunts the fen with a reed bow. Doesn\'t trust bells, priests or merchants, in that order.',
    hp: 26, stats: { might: 3, grace: 3, wits: 2, nerve: 3, voice: 1 }, weapon: { name: 'reed bow', dmg: [3, 6], stat: 'grace' }, def: 1, eva: 0,
    skills: ['reed_arrow', 'marsh_salve'], assist: { wits: 1, might: 1 },
  },
  pell: {
    name: 'Sister Pell', title: 'Choir sister',
    desc: 'Lowgate\'s only priest, sent from Saltmarrow as a punishment nobody explained. Kind, stubborn, and slowly finding out what her order has done.',
    hp: 20, stats: { might: 1, grace: 2, wits: 3, nerve: 2, voice: 4 }, weapon: { name: 'hand-bell', dmg: [2, 5], stat: 'voice' }, def: 1, eva: 0,
    skills: ['hum_warding', 'sharp_note'], assist: { voice: 1, wits: 1 },
  },
});
