/* ACT III data: the Deepways.
   Reads from Act II: act2_ally, tally_given, tally_copied, district_saved, wren_fate, teodric_fate, peal_fallen,
   corvin_beaten, engine_broken, hesketh_exposed, pell_gone, ysolde_insight; from Act I: clapper, named_ringers, gibbet.
   Sets for Act IV:
     bells_final                     the toll count when you pass the Mere-gate
     parish_hythe / parish_orrin / parish_merrowby  (restored|silenced|harvested)
     founders_trust                  Ilke Brannoch and the founders will help in Canticle
     knows_compact                   you read the founders' compact (what the Peal cost, what the Unsung is)
     anselm_spoke                    the Ringer has spoken to you; anselm_asked: he asked you to count after him
     songmetal_claimed_by            (choir|company|reed|sealed|self)
     gate_holder                     companion id, 'ilke', or 'none'; gate_holder_survived
     wren_fate (adds: dived|reconciled) */

RPG.addEnemies({
  clay_moulder: { name: 'Mould-golem', lvl: 6, hp: 44, atk: [5, 9], acc: 0, eva: 0, def: 4, resist: 40, xp: 60, gold: [0, 0], tags: ['construct'], verb: 'slams', immune: ['bleed', 'hushed'],
    loot: [{ item: 'casting_salt', chance: 0.4 }],
    moves: [{ name: 'Pour', w: 1, text: '{foe} cracks open, and molten slag pours across the floor.', aoe: true, dmg: [4, 7], cd: 3 }] },
  founder_wight: { name: 'Founder-wight', lvl: 6, hp: 38, atk: [5, 8], acc: 2, eva: 1, def: 2, xp: 58, gold: [2, 8], tags: ['quiet', 'undead'], verb: 'hammers', immune: ['bleed'],
    loot: [{ item: 'quench_water', chance: 0.4 }],
    moves: [{ name: 'Strike the mould', w: 1, text: '{foe} brings its casting-hammer down like it\'s knocking a bell from the mould.', mult: 1.3, status: ['stun', 1, 40], cd: 3 }] },
  drowned_ringer: { name: 'Drowned ringer', lvl: 6, hp: 36, atk: [4, 8], acc: 2, eva: 2, def: 1, xp: 56, tags: ['quiet', 'undead'], verb: 'lashes a bell-rope at', immune: ['bleed'],
    moves: [{ name: 'Toll', w: 1, text: '{foe} hauls on a rope that isn\'t there, and a toll you can\'t hear knocks the breath out of everyone.', aoe: true, mult: 0.6, status: ['hushed', 2, 50], cd: 3 }] },
  deep_hushed: { name: 'Hushed of the deep', lvl: 5, hp: 30, atk: [4, 7], acc: 1, eva: 0, xp: 40, tags: ['quiet', 'human'], verb: 'clutches at', immune: ['bleed'],
    moves: [{ name: 'Unbreath', w: 1, text: '{foe} breathes out, and {target} forgets to breathe in.', mult: 0.8, status: ['weak', 2, 60] }] },
  slag_crawler: { name: 'Slag-crawler', lvl: 6, hp: 34, atk: [5, 8], acc: 2, eva: 3, def: 2, xp: 52, tags: ['beast'], verb: 'bites', crit: 10,
    moves: [{ name: 'Cinder spit', w: 1, text: '{foe} spits a gobbet of glowing slag.', dmg: [5, 8], status: ['bleed', 2, 50], cd: 2 }] },
  seam_bravo: { name: 'Company seam-guard', lvl: 6, hp: 40, atk: [5, 9], acc: 2, eva: 1, def: 3, xp: 55, gold: [8, 16], tags: ['human'], verb: 'cuts at',
    loot: [{ item: 'marsh_salve', chance: 0.4 }, { item: 'clear_lamp', chance: 0.25 }],
    moves: [{ name: 'Lamp-glare', w: 1, text: '{foe} unshutters a songmetal lamp straight into {target}\'s face.', mult: 0.5, status: ['stun', 1, 45], cd: 3 }] },
  merrow_warden: { name: 'The Warden of Merrowby', lvl: 7, hp: 110, atk: [6, 10], acc: 2, eva: 1, def: 3, resist: 35, xp: 220, gold: [10, 25], tags: ['quiet', 'undead'], verb: 'swings a lych-gate key at', immune: ['bleed'],
    loot: [{ item: 'ringer_staff' }],
    moves: [
      { name: 'Shut the gate', w: 2, text: '{foe} slams an iron gate that isn\'t there. {target} is caught in it.', mult: 1.3, status: ['stun', 1, 45], cd: 3 },
      { name: 'Roll call', w: 1, text: '{foe} reads the names of the drowned parish. The water around it stirs and knits its wounds.', heal: 16, cd: 4 }] },
  varrow: { name: 'Captain Ilse Varrow', lvl: 7, hp: 115, atk: [6, 10], acc: 3, eva: 3, def: 3, resist: 30, xp: 230, gold: [30, 50], tags: ['human'], verb: 'cuts at', crit: 12,
    loot: [{ item: 'company_cutlass' }],
    moves: [
      { name: 'Ledger and blade', w: 2, text: '{foe} steps inside {target}\'s guard as neatly as balancing a column.', mult: 1.3, status: ['bleed', 2, 60], cd: 2 },
      { name: 'Signal the line', w: 1, text: '{foe} raises a hand, and a songmetal lamp floods the cavern with glare.', aoe: true, mult: 0.5, status: ['stun', 1, 35], cd: 4 }] },
  unmade_bell: { name: 'The Unmade Bell', lvl: 8, hp: 190, atk: [6, 11], acc: 3, eva: 0, def: 3, resist: 60, xp: 400, gold: [0, 0], tags: ['quiet', 'construct'], verb: 'swings into', immune: ['bleed', 'stun', 'weak'],
    loot: [{ item: 'unmade_shard' }],
    moves: [
      { name: 'Swallow the sound', w: 2, text: 'The Unmade Bell opens its cracked mouth and drinks every sound in the hall. Nobody can remember a single song.', aoe: true, mult: 0.6, status: ['hushed', 2, 70], cd: 3 },
      { name: 'Crack', w: 2, text: 'A split runs up the Unmade Bell and a shard the size of a door flies off it.', mult: 1.6, cd: 2 },
      { name: 'Hum of the founders', w: 1, text: 'Somewhere a founder\'s hammer taps the Bell, and it hums, and its cracks close.', heal: 22, cd: 4 }] },
});

RPG.addItems({
  founder_hammer: { name: 'Founder\'s hammer', type: 'weapon', slot: 'weapon', dmg: [6, 11], stat: 'might', bonus: { wits: 1 }, price: 140, desc: 'A casting-hammer from the Halls, its head worn to a mirror. Knocks bells from moulds and heads from shoulders.' },
  tuning_blade: { name: 'Tuning-blade', type: 'weapon', slot: 'weapon', dmg: [5, 10], stat: 'grace', crit: 10, acc: 1, price: 150, desc: 'A founder\'s tuning-knife, long as a sword. It sings when it cuts.' },
  ringer_staff: { name: 'Ringer\'s staff', type: 'weapon', slot: 'weapon', dmg: [5, 10], stat: 'voice', bonus: { voice: 1 }, price: 150, desc: 'The Warden of Merrowby\'s lych-gate key, iron, long as a staff, rope-wound.' },
  mould_plate: { name: 'Mould-plate', type: 'armor', slot: 'armor', def: 5, eva: -1, hp: 6, price: 160, desc: 'Armour beaten from the fired clay and bronze of a broken mould. Ugly. Unkillable.' },
  founders_apron: { name: 'Founder\'s apron', type: 'armor', slot: 'armor', def: 4, focusMax: 2, bonus: { wits: 1 }, price: 150, desc: 'Leather scorched black, with a pocket for every tool and a stitched number for every bell.' },
  sound_ring: { name: 'Sound-ring', type: 'charm', slot: 'charm', focusMax: 3, bonus: { voice: 1 }, price: 120, desc: 'A ring cut from the lip of a test-bell. Tapped, it rings for a full minute.' },
  unmade_shard: { name: 'Shard of the Unmade Bell', type: 'charm', slot: 'charm', hp: 10, bonus: { nerve: 2 }, price: 0, desc: 'Black bronze. It eats sound close to your skin; when you hold it, you can\'t hear your own heart.' },
  quench_water: { name: 'Quench-water', type: 'consumable', use: { heal: [18, 24], cure: ['bleed'] }, price: 22, desc: 'The founders cooled new bells in it. Heals 18 to 24 and stops bleeding.' },
  casting_salt: { name: 'Casting-salt', type: 'consumable', use: { dmg: [6, 10], aoe: true, vs: { tag: 'quiet', mult: 2 }, field: false }, price: 24, desc: 'Flux from the founders\' crucibles. Thrown, it burns every enemy, and the Quiet-touched twice over.' },
  founders_wax: { name: 'Founder\'s wax', type: 'consumable', use: { buff: ['ward', 3], cure: ['hushed', 'weak', 'stun'] }, price: 20, desc: 'Moulding wax that holds its shape. Pressed in the ears, it wards one ally and clears the hush.' },
  founders_record: { name: 'The founders\' compact', type: 'key', desc: 'Three bronze plates, rubbed onto vellum: the founders\' own account of the Peal.',
    read: [
      '*We found it under the mere before ever we built: a silence that ate songs, and names, and grief. Nothing had ever been sung to it. So we called it the Unsung.*',
      '*It did not hate us. It did not know we were there. But wherever it breathed, the fen-folk forgot their dead, and then their living, and then themselves.*',
      '*We cast seventy-seven bells, one for every parish of the mere, that each parish\'s voice might be a link in the chain. We knew that a Peal so great would open the ground. We told the Bishop the city would be safe. We lied.*',
      '*Brother Anselm alone knew, and went down with the ropes of his own will, and asked only that someone above keep the count, so he would know he was not ringing to no one.*',
    ] },
  gate_mould: { name: 'The gate-mould', type: 'key', desc: 'A clay mould the size of your palm, the negative of a key. Ilke Brannoch made it for you.' },
});

RPG.addSkills({
  tuning_strike: { name: 'Tuning Strike', cost: 3, target: 'enemy', desc: 'Strike at the pitch a thing is made to. 120% damage; leaves the target weakened and hushed (no special moves) for 2 rounds.',
    use: (a, u, t) => { if (a.attack(u, t, { mult: 1.2, verb: 'strikes the true note of' }) > 0) { a.status(t, 'weak', 2, 70); a.status(t, 'hushed', 2, 70); } } },
});

RPG.addShops({
  camp: { name: 'The expedition stores', desc: 'Crates at the foot of the founders\' stair. Whoever came down with you will sell you what they brought.', buy: 1.1, sell: 0.5,
    stock: ['marsh_salve', 'hushwater', 'smelling_salts', 'casting_salt', 'quench_water', 'founders_wax', 'pitch_flask', { item: 'clear_lamp', if: 'flag:act2_ally=company' }, { item: 'bell_salt', if: 'flag:act2_ally=choir' }, { item: 'smoke_reed', if: 'flag:act2_ally=reed' }] },
  forge: { name: 'The founders\' forge', desc: 'Ilke Brannoch will trade, for bronze, or for stories of the world above.', buy: 1, sell: 0.6,
    stock: ['quench_water', 'casting_salt', 'founders_wax', 'founder_hammer', 'tuning_blade', 'founders_apron', 'sound_ring', { item: 'mould_plate', if: 'flag:founders_trust' }] },
});

RPG.addQuests({
  d3_main: {
    title: 'The Deepways', main: true, act: 3,
    stages: {
      start: 'Follow the founders\' stair down under Saltmarrow and find out what is pulling the bells loose.',
      halls: 'The road from the camp leads to the Founders\' Halls, where Canticle\'s bells were cast. Go and meet whoever still lives there.',
      seam: 'Everyone who came down is converging on the songmetal seam beyond the Halls. Get there before it turns into a war.',
      gate: 'The way to Canticle is shut by the Mere-gate. Open it.',
      done: 'The Mere-gate is open. Canticle is below.',
    },
  },
  d3_record: {
    title: 'What the Founders Did', act: 3,
    stages: {
      start: 'Ilke Brannoch says the truth of the Peal is cast into three founders\' moulds in the Halls: the Hearth, the Tongue and the Crown. Read all three.',
      done: 'You have read the founders\' compact. You know what the Peal cost, and what the Unsung is.',
    },
    reward: ['xp:120', 'set:knows_compact'],
  },
  d3_parishes: {
    title: 'The Drowned Parishes', act: 3,
    stages: {
      start: 'Three drowned parishes lie along the Deepways: Hythe, Saint Orrin\'s, and Merrowby. Each has a bell and a ringer. What you do with each bell will change the toll.',
      done: 'You have been to all three drowned parishes.',
    },
    reward: ['xp:150'],
  },
  d3_seam: {
    title: 'The Songmetal Seam', act: 3,
    stages: {
      start: 'Beyond the Halls lies raw songmetal, enough to cast a hundred bells or light a city for a century. Everyone wants it.',
      done: 'The seam has been settled, one way or another.',
    },
  },
});

RPG.on('dusk', (S, api) => {
  if (S.act !== 3) return;
  S.flags.bells = Math.max(40, (S.flags.bells || 65) - 1);
  api.note('check', `Dusk, somewhere far above. Down here the toll is loud, and close: ${api.heard(S.flags.bells)}.`);
  api.chronicle(`The dusk count was ${S.flags.bells}.`);
});

const LEAD = {
  choir: S => S.flags.corvin_beaten ? 'Mother Hesketh' : 'Brother Corvin',
  company: () => 'Captain Varrow',
  reed: S => ['turned', 'stopped', 'stayed'].includes(S.flags.teodric_fate) ? 'Teodric' : (S.flags.district_saved === 'saltings' ? 'Asha Dunmere' : 'Lark'),
};
RPG.addVars({
  choir_lead: S => LEAD.choir(S),
  company_lead: S => LEAD.company(S),
  reed_lead: S => LEAD.reed(S),
  ally_lead: S => (LEAD[S.flags.act2_ally] || (() => 'nobody'))(S),
  ally_name: S => ({ choir: 'the Choir', company: 'the Lantern Company', reed: 'the Sedgekin' })[S.flags.act2_ally] || 'nobody',
  parishes_done: S => ['parish_hythe', 'parish_orrin', 'parish_merrowby'].filter(f => S.flags[f]).length,
});
RPG.act3Lead = LEAD;
