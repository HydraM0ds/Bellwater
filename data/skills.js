/* Skills. target: 'enemy' | 'ally' | 'self' | 'enemies' | 'allies'.
   use(api, user, target): api has attack(a,t,opts), heal(t,n), status(t,name,turns,chance), log(text), rnd(a,b),
   foesOf(a), alliesOf(a), stat(a, statName), player().
   attack opts: mult, acc, sure, pierce, noCrit, dmg, verb, vs:{tag, mult}.
   Companion-only skills use cd (cooldown in rounds) and optional aiChance. */
const QUIET = { tag: 'quiet', mult: 1.6 };
RPG.addSkills({
  heave: { name: 'Heave', cost: 3, target: 'enemy', desc: 'Put your whole back into one blow: 160% damage, slightly less accurate.',
    use: (a, u, t) => a.attack(u, t, { mult: 1.6, acc: -1, verb: 'heaves into' }) },
  brace: { name: 'Brace', cost: 2, target: 'self', desc: 'Set your feet like a lock-gate. Guard this round and shrug off 4 damage per hit for 3 rounds.',
    use: (a, u) => { u.st.guard = 1; a.status(u, 'ward', 3); } },
  chainsweep: { name: 'Chain-sweep', cost: 4, target: 'enemies', desc: 'A wide swing that catches every enemy for 80% damage.',
    use: (a, u) => a.foesOf(u).forEach(t => a.attack(u, t, { mult: 0.8, verb: 'sweeps' })) },
  anchor: { name: 'Anchor', cost: 3, target: 'self', desc: 'Breathe and set yourself. Heal 6 + Might and shake off bleeding and weakness.',
    use: (a, u) => { delete u.st.bleed; delete u.st.weak; a.heal(u, 6 + a.stat(u, 'might')); } },
  floodbreak: { name: 'Floodbreak', cost: 6, target: 'enemy', desc: 'The blow that breaks a jammed gate: 240% damage through armour, may stun.',
    use: (a, u, t) => { if (a.attack(u, t, { mult: 2.4, pierce: true, verb: 'breaks into' }) > 0) a.status(t, 'stun', 1, 55); } },

  quickcut: { name: 'Quickcut', cost: 2, target: 'enemy', desc: 'Two fast cuts at 65% damage each.',
    use: (a, u, t) => { a.attack(u, t, { mult: 0.65, verb: 'cuts' }); a.attack(u, t, { mult: 0.65, verb: 'cuts' }); } },
  mudsting: { name: 'Mud-sting', cost: 2, target: 'enemy', desc: 'A low, dirty stab: 80% damage and likely weakens the target for 2 rounds.',
    use: (a, u, t) => { if (a.attack(u, t, { mult: 0.8, verb: 'stings' }) > 0) a.status(t, 'weak', 2, 75); } },
  feint: { name: 'Feint', cost: 3, target: 'enemy', desc: 'Draw them wide, then strike true: very accurate, 120% damage, and you become keen (more criticals) for 2 rounds.',
    use: (a, u, t) => { a.attack(u, t, { mult: 1.2, acc: 5, verb: 'feints and strikes' }); a.status(u, 'sharp', 2); } },
  heronstep: { name: 'Heron-step', cost: 3, target: 'self', desc: 'Stand on one foot in the reeds and let them miss. Guard, ward for 2 rounds, become keen.',
    use: (a, u) => { u.st.guard = 1; a.status(u, 'ward', 2); a.status(u, 'sharp', 2); } },
  thousandcuts: { name: 'Reed-storm', cost: 6, target: 'enemies', desc: 'Four quick cuts at 55% against random enemies, each likely to make them bleed.',
    use: (a, u) => { for (let i = 0; i < 4; i++) { const f = a.foesOf(u); if (!f.length) break; const t = f[a.rnd(0, f.length - 1)]; if (a.attack(u, t, { mult: 0.55, verb: 'slashes' }) > 0) a.status(t, 'bleed', 2, 60); } } },

  hum_warding: { name: 'Hum of Warding', cost: 3, target: 'ally', desc: 'An old low hum. Heals one ally for 6 + twice your Voice.',
    use: (a, u, t) => a.heal(t, 6 + a.stat(u, 'voice') * 2) },
  sharp_note: { name: 'Sharp Note', cost: 2, target: 'enemy', desc: 'A single cutting note: 2 + Voice damage through armour, never misses. Hurts Quiet-touched things far more.',
    use: (a, u, t) => a.attack(u, t, { dmg: 2 + a.stat(u, 'voice'), sure: true, pierce: true, noCrit: true, verb: 'sings a sharp note at', vs: { tag: 'quiet', mult: 1.4 } }) },
  lullaby: { name: 'Lullaby', cost: 4, target: 'enemy', desc: 'A drowsing song. May stun one enemy for 2 rounds.',
    use: (a, u, t) => a.status(t, 'stun', 2, 55 + a.stat(u, 'voice') * 5) },
  countersong: { name: 'Countersong', cost: 4, target: 'allies', desc: 'Sing against the silence. Clears hushed and weakened from your side and wards everyone for 2 rounds.',
    use: (a, u) => a.alliesOf(u).forEach(t => { delete t.st.hushed; delete t.st.weak; a.status(t, 'ward', 2); }) },
  peal: { name: 'Peal', cost: 7, target: 'enemies', desc: 'Your voice as a bell. 4 + twice Voice damage to every enemy, through armour; Quiet things suffer most.',
    use: (a, u) => a.foesOf(u).forEach(t => a.attack(u, t, { dmg: 4 + a.stat(u, 'voice') * 2, sure: true, pierce: true, noCrit: true, verb: 'rings against', vs: QUIET })) },

  toll_strike: { name: 'Toll-strike', cost: 3, target: 'enemy', desc: 'Ring the cracked clapper against the enemy. 130% damage, may stun, double against Quiet-touched things.',
    use: (a, u, t) => { if (a.attack(u, t, { mult: 1.3, verb: 'tolls the clapper against', vs: { tag: 'quiet', mult: 2 } }) > 0) a.status(t, 'stun', 1, 45); } },
  steady_breath: { name: 'Steady Breath', cost: 0, target: 'self', desc: 'Ysolde\'s counting breath. Recover 3 Focus and guard this round.',
    use: (a, u) => { u.st.guard = 1; const S = RPG.api.S; S.focus = Math.min(RPG.api.maxFocus(), S.focus + 3); a.log('You count four in, four out. (+3 Focus)'); } },

  hook_haul: { name: 'Hook and Haul', target: 'enemy', cd: 3, aiChance: 0.5, desc: 'Wren hooks an enemy off its feet.',
    use: (a, u, t) => { if (a.attack(u, t, { mult: 0.9, verb: 'hooks' }) > 0) a.status(t, 'stun', 1, 60); } },
  gutting_cut: { name: 'Gutting Cut', target: 'enemy', cd: 3, aiChance: 0.4, desc: 'A diver\'s knife, low and ugly.',
    use: (a, u, t) => { if (a.attack(u, t, { mult: 1.0, verb: 'guts' }) > 0) a.status(t, 'bleed', 3, 70); } },
  reed_arrow: { name: 'Reed Arrow', target: 'enemy', cd: 2, aiChance: 0.6, desc: 'A barbed fen arrow that leaves its target bleeding.',
    use: (a, u, t) => { if (a.attack(u, t, { mult: 1.1, verb: 'looses an arrow at' }) > 0) a.status(t, 'bleed', 3, 70); } },
  marsh_salve: { name: 'Marsh Salve', target: 'ally', cd: 4, desc: 'Mosk slaps a poultice of sphagnum and spit on a wound.',
    use: (a, u, t) => { delete t.st.bleed; a.heal(t, 8 + RPG.api.S.level); } },
});
