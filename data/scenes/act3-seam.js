/* ACT III: the songmetal seam, the Unmade Bell, the Mere-gate, and the end of the act. */
const FAC = { choir: 'the Choir', company: 'the Lantern Company', reed: 'the Sedgekin' };
// who fights you when a faction is handed the seam: the Company's captain, unless it's the Company you chose
const rivalFor = S => S.flags.songmetal_claimed_by === 'company' ? (S.flags.corvin_beaten ? ['bell_guard', 'bell_guard', 'quiet_cantor'] : ['verger_captain']) : ['varrow'];
const giveSeam = who => ({ text: `Give the seam to ${FAC[who]}.`, go: 'd3.seam.fight', do: [`set:songmetal_claimed_by=${who}`, `rep:${who}+3`].concat(['choir', 'company', 'reed'].filter(f => f !== who).map(f => `rep:${f}-2`)) });

RPG.addScenes({
  'd3.seam': {
    title: 'The Songmetal Seam', region: 'deepways',
    redirect: [{ if: ['flag:wren_fate=betrayed', '!flag:wren_seam_met', '!dead:wren'], go: 'd3.seam.wren' }],
    text: [
      `Past the Halls the founders' road runs out into raw rock, and the rock begins to glow. Veins of green-gold run through it, thick as your arm, then thick as your body: songmetal, never cast, never rung. The whole cavern hums, a chord so deep it's more felt than heard. Your teeth ache with it. Your thoughts go very clear.`,
      `And all three of them are here.`,
      `{company_lead}, with seam-guards and picks and a train of empty carts. {choir_lead}, with cantors and a crucible on runners, meaning to cast a new Peal on the spot. {reed_lead}, with Sedgekin carrying nothing at all, standing in front of the richest vein with their arms linked.`,
      `Nobody has moved yet. Every one of them turns when you come in.`,
      { if: { not: 'flag:act2_ally=none' }, text: `{ally_lead} catches your eye. They've been waiting for you to say it's theirs.` },
      { if: 'flag:act2_ally=none', text: `None of them owes you anything, and all of them are waiting to see which way you'll lean.` },
    ],
    choices: [
      { text: '"It\'s {ally_name}\'s. We agreed."', if: { not: 'flag:act2_ally=none' }, go: 'd3.seam.fight', do: [S => { const a = S.flags.act2_ally; S.flags.songmetal_claimed_by = a; RPG.api.repChange(a, 3); ['choir', 'company', 'reed'].filter(f => f !== a).forEach(f => RPG.api.repChange(f, -2)); }] },
      giveSeam('choir'), giveSeam('company'), giveSeam('reed'),
      { text: '"Share it. A third each, and nobody bleeds."', check: { stat: 'voice', dc: 13, bonus: S => (S.flags.founders_trust ? 1 : 0) + (S.flags.hesketh_exposed ? 1 : 0), pass: 'd3.seam.shared', fail: 'd3.seam.brawl' } },
      { text: 'Bring the roof down on it. Nobody gets it.', go: 'd3.seam.seal' },
    ],
  },
  'd3.seam.wren': {
    title: 'The Songmetal Seam', region: 'deepways',
    onEnter: ['set:wren_seam_met'],
    text: [
      `Wren is the first person you see. She's standing at Captain Varrow's shoulder in a Company coat, with a songmetal lamp on her belt. She's the one who guided them down.`,
      `She sees you and goes white, and then red, and then stares at the rock.`,
      `"Jory's out," she says. "He's at Dorrit's. Washing pots and coughing less." She swallows. "I ain't sorry. I'm sorry. Both. Dunno."`,
    ],
    choices: [
      { text: '"I\'d have done the same for my brother. Come back."', check: { stat: 'voice', dc: 10, bonus: S => S.flags.promised_jory ? 2 : 0, pass: 'd3.seam.wren.back', fail: 'd3.seam.wren.no' } },
      { text: 'Say nothing. Walk past her.', go: 'd3.seam' },
    ],
  },
  'd3.seam.wren.back': {
    title: 'The Songmetal Seam', region: 'deepways',
    onEnter: ['join:wren', 'set:wren_fate=reconciled', 'approve:wren+4', 'rep:company-1'],
    text: [`Wren unbuckles the songmetal lamp and hands it to Varrow without looking at her. Then she comes and stands beside you, shoulder to shoulder, and says nothing at all, and you understand that's the apology.`],
    choices: [{ text: 'Face the seam.', go: 'd3.seam' }],
  },
  'd3.seam.wren.no': {
    title: 'The Songmetal Seam', region: 'deepways',
    text: [`"Can't," says Wren. "Not yet. Not with them lot watching." She looks at the floor. You go past her.`],
    choices: [{ text: 'Face the seam.', go: 'd3.seam' }],
  },
  'd3.seam.fight': {
    title: 'The Songmetal Seam', region: 'deepways',
    text: [
      S => `"${({ choir: 'The Choir', company: 'The Company', reed: 'The Sedgekin' })[S.flags.songmetal_claimed_by]}," you say, and the cavern holds its breath.`,
      { if: { not: 'flag:songmetal_claimed_by=company' }, text: `Captain Varrow sighs, closes her ledger, and draws her cutlass. "I did warn you, the first day," she says. "Company policy. Nothing personal; it's in the articles." Her seam-guards spread out behind her.` },
      { if: ['flag:songmetal_claimed_by=company', '!flag:corvin_beaten'], text: `Brother Corvin Ashe steps out of the Choir's ranks with his censer smoking. "That metal is holy. Mm," he says. "It was made to bind, not to sell. Peace, now."` },
      { if: ['flag:songmetal_claimed_by=company', 'flag:corvin_beaten'], text: `The Choir's bell-guards close ranks around their crucible. Corvin isn't with them; you beat that out of him. These are younger, and frightened, and that's worse.` },
    ],
    choices: [{ text: 'Fight.', combat: { enemies: rivalFor, title: 'The Seam', win: 'd3.seam.won', noFlee: true, lose: 'd3.seam.lost' } }],
  },
  'd3.seam.lost': {
    title: 'The Songmetal Seam', region: 'deepways',
    onEnter: [S => { S.flags.songmetal_claimed_by = S.flags.songmetal_claimed_by === 'company' ? 'choir' : 'company'; }, 'set:seam_done', 'quest:d3_seam:done', 'quest:d3_main:gate', 'day:+1'],
    text: [`You go down in the humming light and wake at the camp with your ribs bound. They tell you the seam went to whoever was left standing. It wasn't who you chose.`],
    choices: [{ text: 'Get up.', go: 'act3.start' }],
  },
  'd3.seam.won': {
    title: 'The Songmetal Seam', region: 'deepways',
    onEnter: ['set:seam_done', 'quest:d3_seam:done', 'quest:d3_main:gate', 'xp:100'],
    text: [
      `It's over fast, after that. The losers fall back down the road toward the camp, carrying their hurt.`,
      { if: 'flag:songmetal_claimed_by=company', text: `By nightfall the seam is full of pick-strokes and lamplight and carts going up the founders' road. The songmetal comes out of the rock in shining blocks. Varrow writes it all down. "Every street," she says to you, not unkindly. "Every street in the Fenmark, entered and accounted for."` },
      { if: 'flag:songmetal_claimed_by=choir', text: `The cantors light the crucible right there on the seam floor and start to melt songmetal for a new Peal. {choir_lead} watches the first pour, face lit gold. "Enough for seventy-seven," {choir_lead} says. "Enough to bind it a thousand years. *Blessed is the pour.*"` },
      { if: 'flag:songmetal_claimed_by=reed', text: `The Sedgekin don't mine it. They sit down in front of the veins and sing to them, and then they start, very carefully, to wall them up with mud and reed, the way you'd cover a sleeping child. "Ent ours," {reed_lead} says. "Ent nobody's. It stays where it were born."` },
    ],
    choices: [{ text: 'Go back to the camp.', go: 'act3.start' }],
  },
  'd3.seam.shared': {
    title: 'The Songmetal Seam', region: 'deepways',
    onEnter: ['set:songmetal_claimed_by=shared', 'set:seam_done', 'quest:d3_seam:done', 'quest:d3_main:gate', 'xp:150', 'rep:choir+1', 'rep:company+1', 'rep:reed+1'],
    text: [
      `You say it. A third for the Choir to cast. A third for the Company to burn. A third for the Sedgekin to wall up and let sleep. You say it to each of them, by name, and you don't let anyone look away.`,
      `It takes an hour. At the end of it, Varrow is writing something in her ledger and {choir_lead} is muttering about the proportions and {reed_lead} is already pacing out which third is theirs. Nobody has drawn a blade.`,
      `It's not peace. It's a contract. Down here, it's close enough.`,
    ],
    choices: [{ text: 'Go back to the camp.', go: 'act3.start' }],
  },
  'd3.seam.brawl': {
    title: 'The Songmetal Seam', region: 'deepways',
    text: [`Nobody listens. Someone shoves someone. A pick swings. In a moment the whole cavern is a brawl, and the seam-guards are coming straight at you, because you're the one who talked.`],
    choices: [{ text: 'Fight your way clear.', combat: { enemies: ['seam_bravo', 'seam_bravo', 'ebb_raider'], title: 'The Brawl', win: 'd3.seam.brawl2' } }],
  },
  'd3.seam.brawl2': {
    title: 'The Songmetal Seam', region: 'deepways',
    text: [`When the dust settles the Company holds the seam, because the Company brought the most people. Varrow looks at you over a bleeding lip. "A creditable attempt," she says. "Noted."`],
    onEnter: ['set:songmetal_claimed_by=company', 'set:seam_done', 'quest:d3_seam:done', 'quest:d3_main:gate', 'rep:company+1'],
    choices: [{ text: 'Go back to the camp.', go: 'act3.start' }],
  },
  'd3.seam.seal': {
    title: 'The Songmetal Seam', region: 'deepways',
    text: [`The cavern roof is cracked where the songmetal veins run up into it. A heavy enough blow in the right place and the whole thing comes down. Nobody would get it. Not for a hundred years.`],
    choices: [
      { text: 'Ask the founders. They know where this rock is weak.', if: 'flag:founders_trust', go: 'd3.seam.sealed', do: ['note:Ilke comes down the road with three founders and a hammer, and taps the roof in four places, listening, and then nods to you.'] },
      { text: 'Throw every pitch flask and handful of casting-salt you have at the crack.', req: S => (S.inv.pitch_flask || 0) + (S.inv.casting_salt || 0) >= 2, reqText: 'needs 2 pitch flasks or casting-salt', go: 'd3.seam.sealed', do: [S => { let n = 2; ['pitch_flask', 'casting_salt'].forEach(id => { const k = Math.min(n, S.inv[id] || 0); if (k) { RPG.api.take(id, k); n -= k; } }); }] },
      { text: 'Strike the keystone with everything you have.', check: { stat: 'might', dc: 13, pass: 'd3.seam.sealed', fail: 'd3.seam.brawl', failDo: ['hp:-6'] } },
      { text: 'Think again.', go: 'd3.seam' },
    ],
  },
  'd3.seam.sealed': {
    title: 'The Songmetal Seam', region: 'deepways',
    onEnter: ['set:songmetal_claimed_by=sealed', 'set:seam_done', 'quest:d3_seam:done', 'quest:d3_main:gate', 'xp:120', 'rep:reed+2', 'rep:company-3', 'rep:choir-2', { if: 'with:mosk', do: 'approve:mosk+2' }, { if: 'with:wren', do: 'approve:wren-1' }],
    text: [
      `The roof comes down like a bell dropped from its frame. When the dust clears there's only a wall of broken rock where the seam was, and through the cracks, faintly, the songmetal still glowing.`,
      `Varrow looks at it for a long time. Then she closes her ledger with a snap. "Well," she says. "That's that column closed. Written off." {choir_lead} is white with fury. {reed_lead} only nods to you, once, as if you've done something ordinary and right.`,
    ],
    choices: [{ text: 'Go back to the camp.', go: 'act3.start' }],
  },

  'd3.gate': {
    title: 'The Hall of Failed Castings', region: 'deepways',
    redirect: [{ if: 'flag:unmade_dead', go: 'd3.gate2' }],
    text: [
      `Beyond the seam, the founders' road goes down a last long ramp into a hall full of bells. Hundreds of them, lying on their sides, cracked, misshapen, half-poured: every casting that failed, dumped here for three hundred years.`,
      `At the far end is the Mere-gate. And in front of the gate, standing on its lip, is a bell that should not be able to stand: as tall as a house, black, its mouth torn open, cracks running all over it like veins. It is completely silent. Around it, the sound goes out of everything.`,
      `"The Unmade Bell," says a voice behind you. Ilke, who has climbed all this way after all. "Our first pour of the seventy-seventh. It came out of the mould wrong. It came out hungry. We left it to keep the gate, for naught else would."`,
      `The Unmade Bell turns its torn mouth toward you.`,
    ],
    choices: [{ text: 'Fight it.', combat: { enemies: ['unmade_bell'], title: 'The Unmade Bell', win: 'd3.gate.won', lose: 'd3.gate.lost', noFlee: true, intro: 'The Unmade Bell rocks forward on its lip, and every sound in the hall stops.' } }],
  },
  'd3.gate.lost': {
    title: 'The Hall of Failed Castings', region: 'deepways',
    onEnter: ['day:+1'],
    text: [`You wake on the ramp with no memory of being carried there and a silence in your head like cotton wool. It takes a long time for words to come back. The Unmade Bell still stands at the gate.`],
    choices: [{ text: 'Back to the camp to recover.', go: 'act3.start' }],
  },
  'd3.gate.won': {
    title: 'The Hall of Failed Castings', region: 'deepways',
    onEnter: ['set:unmade_dead', 'log:Broke the Unmade Bell.'],
    text: [`The Unmade Bell cracks from lip to crown and falls in on itself like a collapsing tent, and for a moment, as it breaks, it makes a sound. Just one. Low and astonished. The first sound it ever made.`],
    choices: [{ text: 'Go to the gate.', go: 'd3.gate2' }],
  },
  'd3.gate2': {
    title: 'The Mere-gate', region: 'deepways',
    onEnter: [S => { S.flags.tally_holder = (S.inv.tally_book || 0) > 0 ? 'you' : S.flags.tally_given; }],
    text: [
      `The Mere-gate is a single slab of bronze twenty feet high, set into the living rock. There's no handle. In its centre there's a keyhole shaped like a bell, and around it, in a ring, seventy-seven small hollows, each with a founder's number.`,
      `"It opens to the count," Ilke says. "The tally of every bell, rung true. Hold it to the ring and the gate reads it. Or to a founder's key."`,
      { if: 'flag:tally_holder=you', text: `You have Ysolde's tally-book.` },
      { if: { not: 'flag:tally_holder=you' }, text: S => `Ysolde's tally-book is with ${FAC[S.flags.tally_holder] || 'someone else'}.` },
    ],
    choices: [
      { text: 'Hold Ysolde\'s tally-book to the ring.', if: 'item:tally_book', go: 'd3.gate.open', do: ['set:gate_opened_by=tally'] },
      { text: 'Pour bronze into Ilke\'s mould and turn the key.', if: ['item:gate_mould', 'flag:founders_trust'], go: 'd3.gate.open', do: ['take:gate_mould', 'set:gate_opened_by=founders'] },
      { text: S => `Send for ${FAC[S.flags.tally_holder]} and ask them to bring the book.`, if: S => !S.inv.tally_book && FAC[S.flags.tally_holder] && (S.rep[S.flags.tally_holder] || 0) >= 1, go: 'd3.gate.open', do: [S => { S.flags.gate_opened_by = S.flags.tally_holder; RPG.api.note('info', 'They come down the ramp with the book, wary, and hold it to the ring themselves. They mean to come through after you.'); }] },
      { text: S => `Go back and take the book from ${FAC[S.flags.tally_holder]}.`, if: S => !S.inv.tally_book && FAC[S.flags.tally_holder] && (S.rep[S.flags.tally_holder] || 0) < 1, go: 'd3.gate.take' },
      { text: 'Not yet.', go: 'act3.start' },
    ],
  },
  'd3.gate.take': {
    title: 'The Tally-book', region: 'deepways',
    text: [S => `You go back up the ramp to where ${FAC[S.flags.tally_holder]} have their people, and tell them you need the book. They look at you, and at each other, and close ranks.`],
    choices: [{ text: 'Take it.', combat: { enemies: S => S.flags.tally_holder === 'company' ? ['seam_bravo', 'seam_bravo'] : S.flags.tally_holder === 'choir' ? ['bell_guard', 'quiet_cantor'] : ['ebb_raider', 'ebb_raider'], title: 'The Tally-book', win: 'd3.gate2', winDo: ['give:tally_book', S => RPG.api.repChange(S.flags.tally_holder, -3)] } }],
  },
  'd3.gate.open': {
    title: 'The Mere-gate', region: 'deepways',
    onEnter: [S => { S.flags.bells_final = S.flags.bells; }],
    text: [
      { if: 'flag:gate_opened_by=tally', text: `You hold the tally-book up to the ring. For a moment nothing. Then the seventy-seven hollows begin to light, one after another, as the gate reads three hundred and eleven years of dusks in Ysolde's and her teachers' hands. When it reaches the last page, Ysolde's square figures, it hesitates, as if it recognises them.` },
      { if: 'flag:gate_opened_by=founders', text: `Ilke pours bronze from a crucible she's carried all the way down on her back into the little clay mould. When it's cool she breaks the clay, and there's a key, and she puts it in the bell-shaped hole and turns it with both hands.` },
      `The Mere-gate opens.`,
      `And the Quiet comes out.`,
      `Not fog. Not breath. A pressure, like deep water, like the moment before a bell is struck. It pours past you up the ramp, and where it touches the failed bells they stop being anything at all. Behind you, up the founders' road, it's going toward the camp, the Halls, the stair, the city.`,
      `"'Twill go all the way up," says Ilke. "Unless one rings the gate-bell." She points: a small bell on a bracket inside the gate, its rope hanging. "We hung it there for this. One rings it, the Quiet bides below. One rings it, and keeps ringing, until whatever thou meanest to do down there is done."`,
      `She looks at you. "Not thee. Thou art the one going down."`,
    ],
    choices: S => {
      const c = [];
      S.party.forEach(id => c.push({ text: `Ask ${RPG.companions[id].name} to stay and ring.`, go: 'd3.gate.holder', do: [`set:gate_holder=${id}`] }));
      Object.keys(S.comp).forEach(id => { const cc = S.comp[id]; if (cc.reserve && !cc.dead && !S.party.includes(id)) c.push({ text: `Send back up the road for ${RPG.companions[id].name} to stay and ring.`, go: 'd3.gate.holder', do: [`set:gate_holder=${id}`] }); });
      if (S.flags.founders_trust) c.push({ text: 'Let Ilke ring it.', go: 'd3.gate.holder', do: ['set:gate_holder=ilke'] });
      c.push({ text: 'Nobody. There isn\'t time. Go down.', go: 'd3.gate.holder', do: ['set:gate_holder=none'] });
      return c;
    },
  },
  'd3.gate.holder': {
    title: 'The Gate-bell', region: 'deepways',
    onEnter: [S => {
      const id = S.flags.gate_holder; const c = S.comp[id];
      if (c) { S.flags.gate_holder_survived = c.approval >= 4; if (S.party.includes(id)) RPG.api.bench(id); c.reserve = false; c.atGate = true; }
      if (id === 'none') S.flags.saltmarrow_quiet = true;
    }, 'quest:d3_main:done'],
    text: [
      { if: 'flag:gate_holder=wren', text: `Wren looks at the rope, and then at you, and then laughs, the wrong-moment laugh you heard first on the jetty at Lowgate. "Course it's me. Rock on top, nowhere to come up. Go on, count kid. Shift." She spits on her hands and takes the rope.` },
      { if: 'flag:gate_holder=mosk', text: `Mosk puts down his bow, and takes the rope, and tests it, the way he tests a fletching. "I'm a patient man," he says. "Go see do they want keeping."` },
      { if: 'flag:gate_holder=pell', text: `Pell takes the rope in both hands, and closes her eyes, and starts to ring. It's the first time you've seen her look holy. "Go," she says, between strokes. "I've got this. I've been practising all my life. *Let no rope go slack.*"` },
      { if: 'flag:gate_holder=ilke', text: `Ilke takes the rope. "I poured this bell," she says. "I'd fain hear it." She rings. The note is clean and plain and old. "Go. I'll mind things for the both of us."` },
      { if: 'flag:gate_holder=none', text: `You leave the rope hanging. The Quiet pours up the founders' road behind you, toward the camp, the Halls, the stair. Toward Saltmarrow. You don't look back. You can't afford to.` },
      { if: S => S.comp[S.flags.gate_holder] && !S.flags.gate_holder_survived, text: `~You don't know them as well as you thought. You don't know if they'll still be ringing when you come back. You don't know if they'll still know your name.` },
      { if: S => S.comp[S.flags.gate_holder] && S.flags.gate_holder_survived, text: `~They'll hold. You're sure of it, the way you're sure of a count.` },
      { if: { not: 'flag:gate_holder=none' }, text: `The gate-bell starts. The Quiet stops, and leans, and goes back, sullenly, through the open gate, down the road beyond it, toward Canticle.` },
      { if: 'flag:gate_holder=none', text: `Ahead of you, the rest of it slides down the road beyond the gate, toward Canticle, like water finding its level.` },
      `You follow it.`,
    ],
    choices: [{ text: 'Go through the Mere-gate.', go: 'd3.end', primary: true }],
  },
  'd3.end': {
    title: 'End of Act III', region: 'deepways',
    onFirst: ['act:4', 'region:canticle', 'log:Went through the Mere-gate toward Canticle.'],
    text: [
      `*The Deepways* ends here.`,
      S => {
        const f = S.flags, out = [];
        const p = { restored: 'restored', silenced: 'let rest', harvested: 'harvested' };
        const ps = [['hythe', 'Hythe'], ['orrin', 'Saint Orrin\'s'], ['merrowby', 'Merrowby']].filter(([k]) => f['parish_' + k]).map(([k, n]) => `${n} ${p[f['parish_' + k]]}`);
        out.push(ps.length ? `Of the drowned parishes: ${ps.join(', ')}.` : 'You did not go down into the drowned parishes.');
        out.push(`The toll stood at ${f.bells_final} when you passed the gate.`);
        out.push(f.knows_compact ? 'You read the founders\' compact. You know what the Peal cost.' : 'You never read the founders\' moulds.');
        if (f.anselm_answer) out.push({ hold: 'You asked Anselm to hold on.', release: 'You told Anselm he could rest.', count: 'You promised Anselm you would count.' }[f.anselm_answer]);
        out.push({ choir: 'The songmetal went to the Choir.', company: 'The songmetal went to the Company.', reed: 'The Sedgekin walled the songmetal up.', shared: 'The songmetal was shared three ways.', sealed: 'You brought the roof down on the songmetal.' }[f.songmetal_claimed_by] || '');
        const g = f.gate_holder;
        out.push(g === 'none' ? 'Nobody rang the gate-bell. The Quiet is rising toward Saltmarrow.' : g === 'ilke' ? 'Ilke Brannoch rings the gate-bell.' : `${RPG.companions[g] ? RPG.companions[g].name : g} rings the gate-bell.`);
        return out.filter(Boolean).join('\n\n');
      },
      `Below, the road goes down to the drowned city. The toll is very close now.`,
    ],
    choices: [{ text: 'Go on to Act IV.', go: 'act4.start', primary: true }],
  },
});
