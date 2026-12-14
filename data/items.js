/* Items. type: weapon | armor | charm | consumable | key | misc. slot for equippables.
   weapon: dmg [min,max], stat (which stat adds damage), acc, crit.
   armor/charm: def, eva, hp, focusMax, bonus {stat: n}.
   consumable use: heal (n or [min,max]), focus, cure [statuses], dmg [min,max], aoe, status [name, turns, chance],
   buff [name, turns], vs {tag, mult}, combat:false (field only), field:false (fight only), fx (effects when used outside combat).
   read: text shown in the Pack. price: base marks. */
RPG.addItems({
  gate_bar: { name: 'Gate-bar', type: 'weapon', slot: 'weapon', dmg: [3, 6], stat: 'might', price: 6, desc: 'An iron bar for levering the sluice. Heavy at one end.' },
  reed_knife: { name: 'Reed-knife', type: 'weapon', slot: 'weapon', dmg: [2, 4], stat: 'grace', acc: 1, crit: 5, price: 6, desc: 'Short, hooked, sharp enough to cut rush in one pull.' },
  tally_staff: { name: 'Tally-staff', type: 'weapon', slot: 'weapon', dmg: [2, 5], stat: 'wits', price: 6, desc: 'A notched counting staff, iron-shod. Ysolde gave it to you.' },
  eel_gaff: { name: 'Eel-gaff', type: 'weapon', slot: 'weapon', dmg: [3, 7], stat: 'might', price: 28, desc: 'A long pole with a barbed iron hook.' },
  fen_spear: { name: 'Fen-spear', type: 'weapon', slot: 'weapon', dmg: [4, 7], stat: 'grace', acc: 1, price: 42, desc: 'Ash shaft, leaf blade. Sedgekin make them for pike and for worse.' },
  company_cutlass: { name: 'Company cutlass', type: 'weapon', slot: 'weapon', dmg: [4, 8], stat: 'grace', price: 45, desc: 'Lantern Company issue, the lamp stamped into the guard.' },
  bronze_hook: { name: 'Bell-diver\'s hook', type: 'weapon', slot: 'weapon', dmg: [4, 8], stat: 'grace', crit: 8, price: 60, desc: 'Wren\'s spare. Bell-bronze on the edge, which the Quiet hates.' },
  choir_knife: { name: 'Chorister\'s knife', type: 'weapon', slot: 'weapon', dmg: [3, 6], stat: 'voice', crit: 5, bonus: { voice: 1 }, price: 50, desc: 'A thin knife from the drowned chapel, engraved with a line of plainsong.' },
  verger_maul: { name: 'Verger\'s maul', type: 'weapon', slot: 'weapon', dmg: [6, 11], stat: 'might', acc: -1, price: 90, desc: 'A bell-hammer the size of a child, swollen with water and still ringing faintly.' },

  oilskin: { name: 'Oilskin coat', type: 'armor', slot: 'armor', def: 1, price: 5, desc: 'Keeps most of the fen off you.' },
  eelhide: { name: 'Eelhide jerkin', type: 'armor', slot: 'armor', def: 2, price: 32, desc: 'Slick, stinking and very hard to cut.' },
  cork_vest: { name: 'Cork vest', type: 'armor', slot: 'armor', def: 1, eva: 1, hp: 4, price: 26, desc: 'Ferry-folk wear them in case the water wants them.' },
  reedmail: { name: 'Reedmail', type: 'armor', slot: 'armor', def: 3, eva: -1, price: 55, desc: 'Bound bundles of reed over leather. Lighter than it looks.' },
  chapel_cope: { name: 'Drowned cope', type: 'armor', slot: 'armor', def: 2, focusMax: 2, bonus: { voice: 1 }, price: 60, desc: 'A choir vestment, still damp, embroidered with seventy-seven small bells.' },

  tin_saint: { name: 'Tin saint', type: 'charm', slot: 'charm', bonus: { nerve: 1 }, price: 22, desc: 'A pressed-tin figure of Saint Hollis of the Sluices.' },
  heron_feather: { name: 'Heron feather', type: 'charm', slot: 'charm', bonus: { grace: 1 }, price: 25, desc: 'Grey, long, given in thanks. Sedgekin wear them in their hair.' },
  salt_ring: { name: 'Salt ring', type: 'charm', slot: 'charm', hp: 6, price: 24, desc: 'A ring of pressed salt crystal. Folk say it keeps the blood in.' },
  counting_bead: { name: 'Counting beads', type: 'charm', slot: 'charm', focusMax: 2, bonus: { wits: 1 }, price: 30, desc: 'Seventy-seven beads on a cord. Ysolde\'s old set.' },
  drowned_rosary: { name: 'Drowned rosary', type: 'charm', slot: 'charm', bonus: { voice: 1, nerve: 1 }, price: 55, desc: 'Black beads, green with weed. It hums when you hold it to your ear.' },

  eel_pie: { name: 'Eel pie', type: 'consumable', use: { heal: 8 }, price: 4, desc: 'Cold, greasy, glorious. Heals 8.' },
  marsh_salve: { name: 'Marsh salve', type: 'consumable', use: { heal: [10, 14], cure: ['bleed'] }, price: 10, desc: 'Sphagnum and goose-fat. Heals 10 to 14 and stops bleeding.' },
  smelling_salts: { name: 'Smelling salts', type: 'consumable', use: { focus: 4, cure: ['stun', 'hushed'] }, price: 9, desc: 'Restores 4 Focus and clears the head of stuns and the hush.' },
  fen_brandy: { name: 'Fen brandy', type: 'consumable', use: { heal: 4, focus: 2 }, price: 5, desc: 'Tastes of peat smoke. Heals 4, restores 2 Focus.' },
  pitch_flask: { name: 'Pitch flask', type: 'consumable', use: { dmg: [6, 10], target: 'enemy', field: false }, price: 12, desc: 'A clay flask of burning pitch. Throw it: 6 to 10 damage.' },
  bell_salt: { name: 'Bell-salt', type: 'consumable', use: { dmg: [3, 6], aoe: true, vs: { tag: 'quiet', mult: 2.5 }, field: false }, price: 14, desc: 'Salt ground with bronze filings. Thrown, it scours every enemy, and burns the Quiet-touched.' },
  smoke_reed: { name: 'Smoke-reed', type: 'consumable', use: { status: ['weak', 2, 70], aoe: true, field: false }, price: 11, desc: 'A bundle of smouldering reed. Choking smoke weakens every enemy.' },

  ysolde_note: { name: 'Ysolde\'s note', type: 'key', desc: 'Pinned to the door with a fish-hook.',
    read: ['*Mind the gates. Count every dusk, even if you don\'t like the number. Don\'t follow me.*', '*There is bread in the crock and the pike in the cistern wants feeding. Y.*'] },
  tally_book: { name: 'The tally-book', type: 'key', desc: 'Ysolde\'s ledger of bells, three hundred years of counts in many hands.',
    read: ['Columns of numbers, one line per dusk, back through dozens of keepers. Seventy-seven, seventy-seven, seventy-seven, for centuries.', 'Then, in Ysolde\'s hand, this spring: a seventy-seven circled twice, and a note: *the 61st rang late.* A week later: *the 76th is cracked. I can hear it.* And underneath, pressed hard: *Who is unstringing them?*'] },
  clapper: { name: 'Cracked clapper', type: 'key', desc: 'The tongue of the seventy-sixth bell. It still wants to ring. (Grants Toll-strike.)' },
  dray_crate: { name: 'Dray\'s crate', type: 'key', desc: 'A small, very heavy crate, sealed with Company wax.' },
  bronze_shavings: { name: 'Bell-bronze shavings', type: 'misc', price: 18, desc: 'Curls of green-gold metal. Somebody has been scraping a bell.' },
  dunstan_locket: { name: 'Dunstan\'s locket', type: 'key', desc: 'A tin locket. Inside, a painted girl and a name worn half away: M...e.' },
  rope: { name: 'Coil of rope', type: 'misc', price: 6, desc: 'Thirty feet of tarred hemp. Always useful on the water.' },
  pitch_pot: { name: 'Pot of pitch', type: 'misc', price: 8, desc: 'For caulking a boat.' },
  chapel_key: { name: 'Belfry key', type: 'key', desc: 'Iron, the bow shaped like a bell.' },
  company_writ: { name: 'Company writ', type: 'key', desc: 'A Lantern Company salvage licence for the Sallow Fen, made out to "bearer".' },
  vell_hymnal: { name: 'Choirmaster\'s hymnal', type: 'key', desc: 'Swollen with water. Most pages are blank, as if the words drowned.',
    read: ['The few legible lines are a list of bells by number and name, each with a tick beside it. Seventy-seven names. Ticks beside the 61st, the 70th, the 74th, 75th and 76th.', 'On the flyleaf, in a newer hand: *By order of the Precentor, the toll is to be shortened. What is not rung cannot be forgotten.*'] },

  eel_skin: { name: 'Eel skin', type: 'misc', price: 3, desc: 'Tanners in Saltmarrow pay for these.' },
  mire_pearl: { name: 'Mire pearl', type: 'misc', price: 20, desc: 'A dull grey pearl from inside a mireling. Valuable to the right fool.' },
  choir_candle: { name: 'Choir candle', type: 'misc', price: 6, desc: 'Beeswax and bell-salt. It does not gutter in fog.' },
});

RPG.addShops({
  dray: {
    name: 'Dray\'s Trading Post', desc: 'Corwen Dray sells everything, at Company prices.', buy: 1.15, sell: 0.45,
    stock: ['eel_pie', 'marsh_salve', 'smelling_salts', 'pitch_flask', 'rope', 'pitch_pot', 'eel_gaff', 'eelhide', 'cork_vest', 'salt_ring', 'tin_saint',
      { item: 'company_cutlass', if: 'rep:company>=1' }, { item: 'bell_salt', if: 'rep:company>=2' }],
  },
  lamb: { name: 'The Brackish Lamb', desc: 'Hobb Tullow serves from the kitchen hatch.', buy: 1, sell: 0.3, stock: ['eel_pie', 'fen_brandy'] },
  pell: { name: 'Marrow-chapel alms box', desc: 'Sister Pell sells candles and blessings "for the upkeep of the toll".', buy: 1, sell: 0.4,
    stock: ['choir_candle', 'smelling_salts', 'bell_salt', { item: 'counting_bead', if: 'rep:choir>=2' }] },
  sedge: { name: 'Granny Sedge\'s shelf', desc: 'Jars, bundles, bones on strings. She takes payment in marks or in gossip.', buy: 0.9, sell: 0.5,
    stock: ['marsh_salve', 'smoke_reed', 'fen_brandy', { item: 'fen_spear', if: 'rep:reed>=1' }, { item: 'heron_feather', if: 'rep:reed>=2' }] },
  sedgecamp: { name: 'Sedgekin trade-mat', desc: 'Goods spread on a reed mat. Mosk\'s cousins haggle by staring.', buy: 0.9, sell: 0.5,
    stock: ['marsh_salve', 'smoke_reed', 'fen_spear', 'reedmail', { item: 'heron_feather', if: 'rep:reed>=1' }] },
  gibbet: { name: 'Smugglers\' tarpaulin', desc: 'Everything here fell off a barge.', buy: 1.3, sell: 0.6,
    stock: ['pitch_flask', 'bell_salt', 'smelling_salts', 'company_cutlass', 'cork_vest'] },
});
