/* ACT II data: enemies, items, shops, quests, hooks for Saltmarrow.
   Act II flags (read by Act III):
     a2_heard_choir / a2_heard_company / a2_heard_reed   audiences held with each power
     act2_ally (choir|company|reed|none)                  who you threw in with
     tally_given (choir|company|reed|kept|copied)         fate of Ysolde's tally-book
     district_saved (cathedral|lantern|saltings)          where you stood on Fog Night
     ysolde_cloister (rescued|left)                        Choir branch only
     wren_fate (freed_jory|betrayed|stayed|gone) · teodric_fate (stopped|helped|dead|turned)
     pell_joined · engine_broken · hesketh_exposed · ysolde_insight */

RPG.addEnemies({
  bell_guard: { name: 'Cathedral bell-guard', lvl: 4, hp: 32, atk: [4, 7], acc: 2, eva: 1, def: 3, xp: 40, gold: [4, 10], tags: ['human'], verb: 'swings a censer-mace at',
    loot: [{ item: 'smelling_salts', chance: 0.4 }, { item: 'choir_mace', chance: 0.15 }],
    moves: [{ name: 'Ringing blow', w: 1, text: '{foe} strikes a hand-bell against {target}\'s skull.', mult: 0.9, status: ['stun', 1, 40], cd: 3 }] },
  lamplighter: { name: 'Company lamplighter', lvl: 4, hp: 30, atk: [4, 7], acc: 2, eva: 2, def: 2, xp: 40, gold: [6, 14], tags: ['human'], verb: 'jabs a lamp-pole at',
    loot: [{ item: 'lamp_pole', chance: 0.15 }, { item: 'pitch_flask', chance: 0.4 }],
    moves: [{ name: 'Oil-spray', w: 1, text: '{foe} squeezes the lamp-bladder and sprays burning oil.', aoe: true, dmg: [3, 5], cd: 3 }] },
  ebb_raider: { name: 'Ebb raider', lvl: 4, hp: 30, atk: [4, 7], acc: 2, eva: 3, def: 1, xp: 40, gold: [2, 6], tags: ['human'], verb: 'cuts at',
    loot: [{ item: 'smoke_reed', chance: 0.4 }, { item: 'marsh_salve', chance: 0.3 }],
    moves: [{ name: 'Barbed net', w: 1, text: '{foe} throws a weighted fish-net over {target}.', mult: 0.5, status: ['weak', 2, 70], cd: 3 }] },
  the_hushed: { name: 'Hushed wanderer', lvl: 3, hp: 22, atk: [3, 6], acc: 0, eva: 0, def: 0, xp: 26, tags: ['quiet', 'human'], verb: 'clutches at', immune: ['bleed'],
    moves: [{ name: 'Empty embrace', w: 1, text: '{foe} holds {target} close and whispers nothing at all.', mult: 0.7, status: ['hushed', 2, 60] }] },
  fog_wight: { name: 'Fog-wight', lvl: 5, hp: 36, atk: [5, 8], acc: 3, eva: 4, def: 1, xp: 55, tags: ['quiet'], verb: 'passes through', immune: ['bleed', 'stun'],
    moves: [{ name: 'Unremember', w: 1, text: '{foe} folds around {target}, and for a moment they cannot recall their own hands.', mult: 1.2, status: ['weak', 2, 60], cd: 2 }] },
  quiet_cantor: { name: 'Cloister cantor', lvl: 5, hp: 34, atk: [4, 7], acc: 2, eva: 1, def: 2, xp: 50, tags: ['quiet', 'human'], verb: 'strikes', immune: ['bleed'],
    moves: [{ name: 'Lead the silence', w: 2, text: '{foe} raises a hand, and all sound drains from the room.', aoe: true, mult: 0.5, status: ['hushed', 2, 55], cd: 3 }] },
  verger_captain: { name: 'Brother Corvin Ashe', lvl: 6, hp: 120, atk: [6, 10], acc: 3, eva: 2, def: 3, resist: 30, xp: 220, gold: [25, 40], tags: ['human'], verb: 'brings the iron censer down on',
    loot: [{ item: 'corvin_censer' }, { item: 'cloister_key' }],
    moves: [
      { name: 'Swing the censer', w: 2, text: '{foe} whirls the burning censer in a wide arc.', aoe: true, mult: 0.8, cd: 2 },
      { name: 'Sanctus', w: 1, text: '{foe} rings the bell at his belt, and his wounds close in its echo.', heal: 14, selfStatus: ['ward', 2], cd: 4 },
      { name: 'Penance', w: 1, text: '{foe} drives {target} to their knees.', mult: 1.4, status: ['stun', 1, 50], cd: 3 }] },
  lantern_engine: { name: 'The Lantern-engine', lvl: 6, hp: 115, atk: [5, 8], acc: 4, eva: 0, def: 2, resist: 60, xp: 240, gold: [0, 0], tags: ['machine'], verb: 'vents scalding steam at', immune: ['bleed', 'stun', 'weak', 'hushed'],
    loot: [{ item: 'songmetal_ingot' }],
    moves: [
      { name: 'Flare', w: 2, text: 'The furnace door bangs open and the engine flares white-gold. The light is so clear it hurts.', aoe: true, dmg: [5, 8], cd: 2 },
      { name: 'Draw the bell', w: 1, text: 'The engine\'s arms pull another curl of bronze into the fire. It hums louder.', heal: 18, cd: 4 }] },
  teodric: { name: 'Teodric of the Ebb', lvl: 6, hp: 90, atk: [5, 9], acc: 3, eva: 3, def: 2, resist: 30, xp: 180, gold: [5, 12], tags: ['human'], verb: 'swings a gutting-blade at', crit: 12,
    loot: [{ item: 'ebb_blade' }],
    moves: [
      { name: 'Tide-cut', w: 2, text: '{foe} slides low through the fog and opens {target} up.', mult: 1.2, status: ['bleed', 3, 70], cd: 2 },
      { name: 'Call the Ebb', w: 1, text: '{foe} whistles, and two shapes come out of the fog to fight beside him.', cd: 99, use: (a, f) => { a.log('Ebb raiders close in around Teodric, shielding him.'); a.status(f, 'ward', 3); } }] },
});

RPG.addItems({
  choir_mace: { name: 'Censer-mace', type: 'weapon', slot: 'weapon', dmg: [4, 8], stat: 'might', bonus: { voice: 1 }, price: 70, desc: 'A bell-guard\'s mace: a brass censer on an iron haft. It rings when it hits.' },
  lamp_pole: { name: 'Lamp-pole', type: 'weapon', slot: 'weapon', dmg: [4, 9], stat: 'grace', acc: 1, price: 75, desc: 'Long, brass-capped, with a hook for lanterns. Lamplighters fight with them in the alleys.' },
  ebb_blade: { name: 'Ebb-blade', type: 'weapon', slot: 'weapon', dmg: [5, 9], stat: 'grace', crit: 10, price: 95, desc: 'Teodric\'s gutting-knife, long as a forearm, ground from a sluice-gate hinge.' },
  corvin_censer: { name: 'Corvin\'s censer', type: 'weapon', slot: 'weapon', dmg: [7, 12], stat: 'might', acc: -1, bonus: { nerve: 1 }, price: 130, desc: 'An iron censer on a chain, still smoking with cathedral incense.' },
  salt_coat: { name: 'Salt-stiffened coat', type: 'armor', slot: 'armor', def: 3, eva: 0, hp: 4, price: 70, desc: 'Harbour-folk boil their coats in brine until they turn a knife.' },
  lamplighter_coat: { name: 'Lamplighter\'s greatcoat', type: 'armor', slot: 'armor', def: 3, eva: 1, price: 85, desc: 'Company green, oilcloth-lined, with a hundred little pockets for wicks.' },
  vestment_mail: { name: 'Bell-guard\'s hauberk', type: 'armor', slot: 'armor', def: 4, eva: -1, bonus: { nerve: 1 }, price: 110, desc: 'Mail under a white surplice. Each ring is stamped with a tiny bell.' },
  ward_bell: { name: 'Ward-bell', type: 'charm', slot: 'charm', focusMax: 2, bonus: { voice: 1 }, price: 60, desc: 'A thumb-sized bell on a thong. Ringing it keeps the fog a pace back.' },
  songmetal_ingot: { name: 'Songmetal ingot', type: 'charm', slot: 'charm', hp: 8, bonus: { nerve: 1, wits: 1 }, price: 200, desc: 'Raw, unworked bell-bronze from the founders\' seam. Warm. It hums against your ribs.' },
  ysolde_letter: { name: 'Ysolde\'s pages', type: 'key', desc: 'Pages in Ysolde\'s hand, written under clear lantern-light.',
    read: ['A list of the silenced bells by number, and beside each the drowned parish it belongs to. Then a map of the fen with the parishes ringed. The rings start at the edge and move inward, toward Canticle, steadily, like a tide coming in.', '*Not shortened,* she has written underneath. *Not only. Someone below is letting go of the ropes, one at a time, from the outside in. The Precentor is cutting what was already fraying.*'] },
  order_of_shortening: { name: 'The Order of Shortening', type: 'key', desc: 'Vellum, sealed with the Precentor\'s bell.',
    read: ['*By authority of the Precentor of the Peal, Mother Hesketh: the drowned toll is to be shortened, bell by bell, from the outermost parish inward, that the Unsung may rise weakened, and be bound for all time by a new Peal rung from the Cathedral of Saltmarrow.*', '*The parishes of the near fen are to be accounted an acceptable offering. This order is not to be read aloud.*'] },
  jory_indenture: { name: 'Jory Asholt\'s indenture', type: 'key', desc: 'A Company contract binding Jory Asholt to the lantern-works for nine years.' },
  cloister_key: { name: 'Cloister key', type: 'key', desc: 'A small silver key, cold as a coin from a drowned man\'s eye.' },
  clear_lamp: { name: 'Clear-lamp', type: 'consumable', use: { buff: ['ward', 3], cure: ['hushed', 'weak'] }, price: 30, desc: 'A Company lantern with a single bronze curl. Lit, it wards one ally and clears the hush and weakness.' },
  hushwater: { name: 'Bell-water', type: 'consumable', use: { heal: [14, 18], cure: ['hushed'] }, price: 18, desc: 'Water that has stood in a ringing bell. Heals 14 to 18 and clears the hush.' },
});

RPG.addShops({
  quay: { name: 'Quayside stalls', desc: 'Fishwives, chandlers and a man who sells bells for doors.', buy: 1, sell: 0.4,
    stock: ['eel_pie', 'fen_brandy', 'marsh_salve', 'rope', 'pitch_flask', 'smelling_salts', 'salt_coat', 'ward_bell', 'salt_ring'] },
  almonry: { name: 'Cathedral almonry', desc: 'Brother Odo sells the Choir\'s wares through a grille, and does not meet your eye.', buy: 1, sell: 0.4,
    stock: ['hushwater', 'bell_salt', 'choir_candle', 'smelling_salts', { item: 'vestment_mail', if: 'rep:choir>=3' }, { item: 'choir_mace', if: 'rep:choir>=2' }] },
  lanternrow: { name: 'Lantern Row emporium', desc: 'Glass counters, brass fittings, and a clerk who calls you "esteemed".', buy: 1.2, sell: 0.5,
    stock: ['clear_lamp', 'pitch_flask', 'company_cutlass', 'cork_vest', { item: 'lamplighter_coat', if: 'rep:company>=2' }, { item: 'lamp_pole', if: 'rep:company>=2' }] },
  saltings: { name: 'Saltings barter-boat', desc: 'A flat-bottomed boat heaped with nets, knives, poultices and smoked things.', buy: 0.85, sell: 0.5,
    stock: ['marsh_salve', 'smoke_reed', 'fen_brandy', 'fen_spear', 'reedmail', 'heron_feather', { item: 'hushwater', if: 'rep:reed>=3' }] },
});

RPG.addQuests({
  tally_secret: {
    title: 'The Shortened Toll', main: true, act: 2,
    stages: {
      start: 'Choirmaster Vell said the Precentor of Saltmarrow ordered the toll shortened. Find out why.',
      threads: 'Three powers in Saltmarrow have a stake in the bells: the Choir on Cathedral Hill, the Lantern Company on Lantern Row, and the Sedgekin of the Saltings. Hear what each of them wants.',
      fog: 'The Quiet is coming into Saltmarrow tonight. Choose where to stand.',
      tally: 'After Fog Night, everyone wants Ysolde\'s tally-book. Decide what to do with it.',
      done: 'The ground under Bellfounders\' Lane has opened onto the Deepways. Whatever is unstringing the bells lies below.',
    },
  },
  a2_choir: {
    title: 'The Precentor\'s Order', act: 2,
    stages: {
      start: 'Get an audience with Mother Hesketh, Precentor of the Peal, on Cathedral Hill.',
      archive: 'Brother Odo says the cathedral archive holds the Precentor\'s orders. Find a way in.',
      found: 'You have the Order of Shortening, in the Precentor\'s own hand. Confront her, or keep it.',
      heard: 'Mother Hesketh has told you her plan for a new Great Peal.',
      done: 'You have dealt with the Precentor\'s order.',
    },
  },
  a2_company: {
    title: 'Lantern Row', act: 2,
    stages: {
      start: 'Director Oswin Tallis of the Lantern Company wants to see you on Lantern Row.',
      heard: 'Tallis showed you the lantern-works and made his offer: the tally-book for the Company, three hundred marks, and the founders\' halls.',
      done: 'Your business on Lantern Row is settled.',
    },
  },
  a2_saltings: {
    title: 'The Ebb', act: 2,
    stages: {
      start: 'The Sedgekin of the Saltings, on the mudflats below the city, have sent for you.',
      heard: 'The Reedwife Asha Dunmere wants the bells to fall silent in their own time. Her nephew Teodric and his Ebb want to hurry them.',
      done: 'The Ebb has made its move, and you have made yours.',
    },
  },
  a2_cloister: {
    title: 'The Quiet Cloister', act: 2,
    stages: {
      start: 'Ysolde is no longer in the Choir\'s bell-rooms. Sister Pell says she has been moved to the Quiet Cloister, where the afflicted who do not recover are kept. Get her out.',
      done: 'You brought Ysolde out of the Quiet Cloister.',
      failed: 'You left Ysolde in the Quiet Cloister.',
    },
  },
  a2_pell: {
    title: 'Sister Pell\'s Punishment', act: 2,
    stages: {
      start: 'Sister Pell was exiled to Lowgate for asking questions about the Quiet Cloister. She wants to know what the Precentor is using the afflicted for.',
      done: 'Pell knows the truth about the Cloister now.',
    },
  },
  wren_debt: {
    title: 'What Wren Owes', act: 1,
    stages: {
      start: 'Wren Asholt owes the Lantern Company more than a bell-diver can earn. She hasn\'t said how much, or to whom.',
      told: 'Wren owes ninety marks to Captain Varrow, and a favour to someone in Saltmarrow she won\'t name.',
      jory: 'The favour: Wren promised Director Tallis the way to the founders\' halls, in exchange for her brother Jory\'s release from the lantern-works. Decide how to get Jory out.',
      done: 'Jory Asholt is free of the lantern-works.',
      failed: 'Wren paid her debt her own way.',
    },
  },
  mosk_brother: {
    title: 'The Brother in the Saltings', act: 2,
    stages: {
      start: 'Mosk\'s brother Teodric leads the Ebb, the Sedgekin who want the bells silenced now. Mosk wants to talk him down.',
      done: 'Teodric\'s story has ended, one way or another.',
    },
  },
});

RPG.on('dusk', (S, api) => {
  if (S.act !== 2) return;
  S.flags.bells = Math.max(50, (S.flags.bells || 72) - 1);
  api.note('check', `Dusk. Over the noise of the city you can just hear them under the estuary: ${api.heard(S.flags.bells)}.`);
  api.chronicle(`The dusk count was ${S.flags.bells}.`);
  if (S.flags.ysolde_with === 'company' && (S.rep.company || 0) < 0 && !S.flags.ysolde_dimmed) {
    S.flags.ysolde_dimmed = true;
    api.note('loss', 'A message from Lantern Row: "With regret, the Director has reduced Mistress Marr\'s allowance of light."');
  }
});

RPG.reserveText = 'They wait at the Gull and Censer on Saltmarrow Quay when they are not with you; you can change who comes along there.';
RPG.addVars({
  heard_count: S => ['a2_heard_choir', 'a2_heard_company', 'a2_heard_reed'].filter(f => S.flags[f]).length,
  ysolde_place: S => ({ choir: 'the cathedral bell-rooms', company: 'the Clear Rooms on Lantern Row', reed: 'the Reedwife Circle', self: 'the toll-house at Lowgate' })[S.flags.ysolde_with] || 'somewhere',
});
