/* ACT IV: CANTICLE — the drowned city, the Great Tower, Anselm, the Unsung, and the endings.
   Hub: act4.start (the Bishop's Gate). Reads everything from Acts I–III.
   Flags set here: woken_* (and the {woken} var), a4_stance (ally|against|alone), a4_plan (choir|company|reed|none),
   ending choice via the end.* scenes. Ending requirements are spelled out on the choices in d4.choice. */
RPG.plan = RPG.plan || {};
RPG.plan.act4 = { title: 'Act IV: Canticle', status: 'written' };

RPG.addEnemies({
  canticle_hushed: { name: 'Hushed citizen', lvl: 8, hp: 38, atk: [5, 9], acc: 2, eva: 1, def: 1, xp: 60, tags: ['quiet', 'human'], verb: 'reaches for', immune: ['bleed'],
    moves: [{ name: 'The last word', w: 1, text: '{foe} says the last thing it ever said, three hundred years ago, and {target} forgets their own.', mult: 0.8, status: ['hushed', 2, 60], cd: 2 }] },
  peal_guard: { name: 'Brother Corvin, Peal-guard', lvl: 9, hp: 150, atk: [7, 11], acc: 3, eva: 2, def: 4, resist: 40, xp: 380, gold: [20, 40], tags: ['human'], verb: 'brings the iron censer down on',
    moves: [
      { name: 'Swing the censer', w: 2, text: '{foe} whirls the burning censer in a wide arc.', aoe: true, mult: 0.8, cd: 2 },
      { name: 'Sanctus', w: 1, text: '{foe} rings the bell at his belt and his wounds close.', heal: 18, selfStatus: ['ward', 2], cd: 4 },
      { name: 'Penance', w: 1, text: '{foe} drives {target} to their knees.', mult: 1.5, status: ['stun', 1, 50], cd: 3 }] },
  unsung_echo: { name: 'The Breath of the Unsung', lvl: 10, hp: 240, atk: [7, 12], acc: 4, eva: 3, def: 2, resist: 70, xp: 600, gold: [0, 0], tags: ['quiet'], verb: 'passes through', immune: ['bleed', 'stun'],
    moves: [
      { name: 'Unremember', w: 2, text: 'The Breath folds over everyone. For a moment none of you can remember why you are holding weapons.', aoe: true, mult: 0.7, status: ['hushed', 2, 70], cd: 3 },
      { name: 'The weight of water', w: 2, text: 'The Breath leans on {target} like the whole mere.', mult: 1.7, status: ['weak', 2, 70], cd: 2 },
      { name: 'Forgetting heals', w: 1, text: 'The Breath forgets it was ever hurt.', heal: 25, cd: 4 }] },
});
RPG.addItems({
  bishops_ring: { name: 'The Bishop\'s ring', type: 'charm', slot: 'charm', focusMax: 3, hp: 8, bonus: { voice: 1, nerve: 1 }, price: 0, desc: 'Gold, heavy, set with a bead of bell-bronze. The Bishop of Canticle gave it to you, three hundred and eleven years late.' },
  hymn_sheet: { name: 'The children\'s hymn', type: 'key', desc: 'A sheet of music from the Choir School, the last hymn sung in Canticle. The ink is perfectly fresh.',
    read: ['*Be still, be still, the water says, and I will keep your name.*', 'The melody is simple. You find you know it already.'] },
});
RPG.addQuests({
  d4_main: {
    title: 'Canticle', main: true, act: 4,
    stages: {
      start: 'You are in the drowned city. Anselm is in the Great Tower, and everyone who came down wants something of him.',
      tower: 'Go up the Great Tower to the ringing chamber.',
      done: 'It is finished.',
    },
  },
});
RPG.on('dusk', (S, api) => {
  if (S.act !== 4) return;
  S.flags.bells = Math.max(40, (S.flags.bells || 60) - 1);
  api.note('check', `There is no dusk here, but you feel it pass. The toll: ${S.flags.bells}.`);
});
const WOKEN = ['woken_baker', 'woken_bishop', 'woken_children', 'woken_ringers'];
const wokenN = S => WOKEN.filter(f => S.flags[f]).length;
const CHAMP = { choir: S => S.flags.corvin_beaten ? ['bell_guard', 'bell_guard', 'quiet_cantor'] : ['peal_guard'], company: () => ['varrow', 'seam_bravo'], reed: S => ['turned', 'stopped', 'stayed'].includes(S.flags.teodric_fate) ? ['teodric', 'ebb_raider'] : ['ebb_raider', 'ebb_raider', 'ebb_raider'] };
const devoted = S => ['wren', 'mosk', 'pell'].some(id => S.comp[id] && !S.comp[id].dead && S.comp[id].approval >= 6);
const keeperReady = S => (S.inv.tally_book || 0) > 0 && S.flags.anselm_answer === 'count' && (S.flags.named_ringers || S.flags.merrowby_named) && (S.flags.ysolde_state !== 'lost' || devoted(S));
RPG.addVars({ woken: S => wokenN(S), plan_name: S => ({ choir: 'the Choir', company: 'the Company', reed: 'the Sedgekin' })[S.flags.a4_plan] || 'nobody' });

RPG.addScenes({
  'act4.start': {
    title: 'The Bishop\'s Gate', region: 'canticle', hub: true,
    redirect: [{ if: '!flag:a4_arrived', go: 'd4.arrive' }],
    text: [
      `Canticle lies around you under a dome of black water that doesn't fall. The streets are dry. The light comes from nowhere. In the middle of the city the Great Tower stands up into the water like a mast, and from it, so loud here that you feel it in your blood, the toll.`,
      `People stand in the streets exactly where the Peal found them. A woman with a basket, a dog mid-leap, a boy with his mouth open to shout. Three hundred and eleven years, and not one of them has finished the moment.`,
      { if: S => wokenN(S) > 0, text: S => `~You have spoken ${wokenN(S)} of Canticle's moments awake. The city feels less like a held breath than it did.` },
    ],
    choices: [
      { text: 'The Street of the Peal.', if: '!flag:woken_baker', go: 'd4.street' },
      { text: 'The cathedral close, where the Bishop stands.', if: '!flag:woken_bishop', go: 'd4.close' },
      { text: 'The Choir School.', if: '!flag:woken_children', go: 'd4.school' },
      { text: 'Go to the Great Tower.', go: 'd4.tower_foot', primary: true },
      { text: 'Sit on the cathedral steps and close your eyes.', rest: { cost: 0, text: 'You sit with your back to a stone saint and close your eyes. Nobody sleeps in Canticle. But you rest.' } },
    ],
  },
  'd4.arrive': {
    title: 'The Road Down', region: 'canticle',
    onEnter: ['set:a4_arrived', 'quest:d4_main', 'log:Came down into Canticle.'],
    text: [
      `Past the Mere-gate the road goes down through rock, and then the rock ends, and you come out on a hillside above a city under the water.`,
      `It's in a bubble. That's the only way to say it. The mere arches over Canticle like the inside of a bell, black and still, and the city sits dry inside it: roofs, spires, squares, a river with bridges over it and no water in it. In the middle, rising until its top vanishes into the dark above, the Great Tower. That's where the toll comes from.`,
      { if: { not: 'flag:gate_holder=none' }, text: `Far behind you, faint and steady, the gate-bell is ringing.` },
      { if: 'flag:gate_holder=none', text: `Behind you there's no gate-bell. Just silence, going up the founders' road toward the city you came from.` },
      { if: 'party:wren', text: `Wren stands at the top of the road a long time. "Dived a hundred drowned steeples," she says. "Never one with the people still in it."` },
      { if: 'party:mosk', text: `Mosk takes off his heron cloak and folds it over his arm, as if he's come into someone's house.` },
      { if: 'party:pell', text: `Pell is praying under her breath. When you look at her she stops, embarrassed. "Habit," she says. "Or faith. I'll let you know which."` },
      `Behind you, coming down the road, are lights. Everyone else.`,
    ],
    choices: [{ text: 'Go down into the city.', go: 'act4.start' }],
  },

  'd4.street': {
    title: 'The Street of the Peal', region: 'canticle',
    text: [
      `The main street runs from the gate to the Tower, and it's full. Hundreds of people, all looking up at the Tower, all in the same instant: a man pointing, a girl on her father's shoulders, a baker in her apron in the door of her shop, flour on her hands, smiling. They were watching the Peal. They thought it was a festival.`,
      `Over the bakery door, a painted sign: *Marta Wells, Bread.*`,
      `Among them, moving, are some who have half-woken in the wrong way. Hushed. They turn toward your footsteps.`,
    ],
    choices: [
      { text: 'Clear the Hushed away from the crowd first.', combat: { enemies: ['canticle_hushed', 'canticle_hushed'], title: 'The Street of the Peal', win: 'd4.street.marta' } },
      { text: 'Walk straight to the baker and say her name.', check: { stat: 'nerve', dc: 12, pass: 'd4.street.marta', fail: 'd4.street.fight', failDo: ['note:The Hushed close in before you reach her.'] } },
      { text: 'Back.', go: 'act4.start' },
    ],
  },
  'd4.street.fight': {
    title: 'The Street of the Peal', region: 'canticle',
    text: [`Grey hands. Grey faces. Calm.`],
    choices: [{ text: 'Fight.', combat: { enemies: ['canticle_hushed', 'canticle_hushed'], title: 'The Street of the Peal', win: 'd4.street.marta' } }],
  },
  'd4.street.marta': {
    title: 'Marta Wells', region: 'canticle',
    text: [
      `You stand in front of the baker and say, "Marta Wells."`,
      `For a moment nothing. Then her smile changes. It becomes a smile someone is having, rather than one someone had. She blinks. Flour drifts off her hands. "Yes?" she says. "Is't done? Is it over? Are we all made safe now, as His Grace did promise?"`,
      `Behind her, through the shop window, you can see three hundred years of bread, perfectly fresh.`,
    ],
    choices: [
      { text: 'Tell her the truth.', go: 'd4.street.truth' },
      { text: '"Yes. It worked. Everyone\'s safe."', go: 'd4.street.lie' },
    ],
  },
  'd4.street.truth': {
    title: 'Marta Wells', region: 'canticle',
    onEnter: ['set:woken_baker', 'set:woken_baker_truth', 'xp:80'],
    text: [
      `You tell her. The city sank. It's been three hundred and eleven years. The bells are still ringing and the man ringing them is tired.`,
      `Marta listens with her floury hands folded. When you're done she nods, slowly. "I did think the light had been strange this long while," she says. Then: "Wilt thou tell them? Up above? That we were here? That I baked good bread? The best on Wicket Street, they said." You promise. She smiles again, a real one, and sits down on her own doorstep, and becomes very still in a different way. A way that looks like rest.`,
    ],
    choices: [{ text: 'Go back.', go: 'act4.start' }],
  },
  'd4.street.lie': {
    title: 'Marta Wells', region: 'canticle',
    onEnter: ['set:woken_baker', 'xp:60'],
    text: [`"Oh, good. Oh, that is good," says Marta Wells, and her smile goes back to the one she had at the festival, and she's gone again into the moment, happy, looking up at the Tower. You leave her there. It seems a kindness. You're not sure it is.`],
    choices: [{ text: 'Go back.', go: 'act4.start' }],
  },
  'd4.close': {
    title: 'The Bishop', region: 'canticle',
    text: [
      `In the cathedral close, on the top step of a cathedral far bigger than Saltmarrow's, the Bishop of Canticle stands with one hand raised in blessing over the crowd. Old, thin, in robes stiff with gold. His face is turned up toward the Tower with an expression you know from Ysolde on the parapet: a person counting.`,
      { if: 'flag:knows_compact', text: `~*We told the Bishop the city would be safe. We lied.*` },
    ],
    choices: [
      { text: '"Your Grace. The founders lied to you."', if: 'flag:knows_compact', go: 'd4.bishop', do: ['note:The words are enough. He blinks, and lowers his hand.'] },
      { text: 'Speak to him as you\'d wake Ysolde: firmly, by the count.', if: { not: 'flag:knows_compact' }, check: { stat: 'voice', dc: 13, pass: 'd4.bishop', fail: 'd4.close.fail' } },
      { text: 'Back.', go: 'act4.start' },
    ],
  },
  'd4.close.fail': {
    title: 'The Bishop', region: 'canticle',
    text: [`He doesn't wake. His lips go on counting. Whatever you'd need to say to him, you don't know it yet.`],
    choices: [{ text: 'Back.', go: 'act4.start' }],
  },
  'd4.bishop': {
    title: 'The Bishop', region: 'canticle',
    onEnter: ['set:woken_bishop', 'give:bishops_ring', 'xp:100'],
    text: [
      `The Bishop lowers his hand. He looks at you, and at the water overhead, and his face does not change at all. "Ah," he says. "So 'twas that."`,
      `"I knew," he says. "Not from the founders. From Anselm. He came to me the night before and confessed what they purposed, and what it would cost, and that he would go down with the ropes. I might have stayed it. I gave him my blessing instead, and the next evening I stood here and blessed my city into the mere." He takes the ring from his finger. "I have waited to give this to whoever came. Wear it. It was made for a saint. He never came up to claim it."`,
      `"Tell him," says the Bishop, "that I am sorry. And that I would do it again. Tell him both. He will understand. He always did."`,
    ],
    choices: [{ text: 'Go back.', go: 'act4.start' }],
  },
  'd4.school': {
    title: 'The Choir School', region: 'canticle',
    redirect: [{ if: 'flag:school_cleared', go: 'd4.school.hymn' }],
    text: [
      `In a hall off a cloister, forty children in white stand on benches with their mouths open on the same note, the last hymn of Canticle. Their choirmaster has woken wrong: she paces the aisle in her grey gown, Hushed, and two drowned ringers stand at the doors like ushers.`,
    ],
    choices: [{ text: 'Fight them.', combat: { enemies: ['canticle_hushed', 'drowned_ringer', 'drowned_ringer'], title: 'The Choir School', win: 'd4.school.hymn', winDo: ['set:school_cleared'] } }],
  },
  'd4.school.hymn': {
    title: 'The Last Hymn', region: 'canticle',
    text: [
      `On the choirmaster's stand there's a sheet of music, the ink still wet. *Be still, be still, the water says, and I will keep your name.* The children are holding the first note. They've been holding it for three hundred years. Someone has to give them the second.`,
      { if: ['flag:school_cleared', '!first'], text: `~The hall is quiet now but for the held note. Nobody stands guard over the children any more.` },
      { if: 'party:pell', text: `Pell is already at the stand, her hand-bell in her fist. "I know this one," she says, her voice shaking. "We still sing it. Matins, every feast-day. We never knew where it came from."` },
    ],
    choices: [
      { text: 'Let Pell lead them.', if: 'party:pell', go: 'd4.school.sung', do: ['approve:pell+2'] },
      { text: 'Sing the second note yourself.', check: { stat: 'voice', dc: 12, pass: 'd4.school.sung', fail: 'd4.school.flat' } },
      { text: 'Take the hymn and leave them be.', go: 'act4.start', do: [{ if: '!item:hymn_sheet', do: 'give:hymn_sheet' }] },
    ],
  },
  'd4.school.flat': {
    title: 'The Last Hymn', region: 'canticle',
    text: [`Your voice cracks on the note. The children don't move. You fold the hymn into your coat. Maybe later. Maybe someone else.`],
    onEnter: [{ if: '!item:hymn_sheet', do: 'give:hymn_sheet' }],
    choices: [{ text: 'Go back.', go: 'act4.start' }],
  },
  'd4.school.sung': {
    title: 'The Last Hymn', region: 'canticle',
    onEnter: ['set:woken_children', { if: '!item:hymn_sheet', do: 'give:hymn_sheet' }, 'xp:100'],
    text: [
      `The second note goes out into the hall, and forty children take it, and the third, and the hymn goes on from where it stopped three hundred and eleven years ago. It's not a sad song. It's a lullaby.`,
      `When it ends, the children sit down on their benches, all together, the way children do at the end of practice, and one by one they lie down and pull their white robes over their feet, and sleep. Real sleep. You can tell the difference now.`,
    ],
    choices: [{ text: 'Go back, quietly.', go: 'act4.start' }],
  },

  'd4.tower_foot': {
    title: 'The Foot of the Great Tower', region: 'canticle',
    redirect: [{ if: 'flag:a4_stance', go: 'd4.stair' }],
    onEnter: [S => { const a = S.flags.act2_ally; S.flags.a4_plan = ['choir', 'company', 'reed'].includes(a) ? a : 'none'; }],
    text: [
      `The Great Tower is wider at the base than Lowgate's lock. Its door is open. Up inside it, so loud you can feel it in your knees, the toll goes on: a bell, a silence, a bell. Seventy-seven ropes go up into the dark, and somewhere at the top, someone is pulling them.`,
      `Everyone has got here before you.`,
      { if: 'flag:a4_plan=choir', text: `{choir_lead} and the cantors have set up in the tower's door with hand-bells in rows. "We go up," {choir_lead} says, "and we take the ropes from Anselm, all seventy-seven, and we ring them *all at once*. The Great Peal, again. The Unsung bound for another three hundred years. *So it is rung.*" A pause. "The near fen will open. We have told them to leave. We have done our part."` },
      { if: 'flag:a4_plan=company', text: `Captain Varrow's people have brought Lantern-engines down the founders' road in pieces and are bolting them together at the tower's foot. "We go up," says Varrow, "and we bring the bells down, one by one, into the engines. Seventy-seven bells is a century of light for every street in the Fenmark, at current rates. Nobody need ever forget again, if they can pay." She considers. "Or if someone pays on their behalf."` },
      { if: 'flag:a4_plan=reed', text: `{reed_lead} and the Sedgekin are sitting at the tower's foot with knives across their knees. "Us goes up," says {reed_lead}, "an' us cuts the ropes. All of 'em. Let the bells go quiet, let the Mere-mother breathe, let the dead rest. The Quiet'll come over the Fenmark like a tide, an' go out like one." A pause. "Us'll lose a deal. Us'll keep what us holds on to."` },
      { if: 'flag:a4_plan=none', text: `They're all here: the Choir with hand-bells, the Company with engines, the Sedgekin with knives. Each in their own corner. Each with their own plan for the tower. Nobody has gone up, because the moment anyone does, the others will stop them.` },
      `All of them are looking at you.`,
    ],
    choices: [
      { text: '"I\'m with you. Let\'s go up."', if: { not: 'flag:a4_plan=none' }, go: 'd4.stance.with', do: ['set:a4_stance=ally', S => RPG.api.repChange(S.flags.a4_plan, 2)] },
      { text: '"No. Nobody takes those ropes but him. Stand aside."', if: { not: 'flag:a4_plan=none' }, go: 'd4.stance.against', do: ['set:a4_stance=against', S => RPG.api.repChange(S.flags.a4_plan, -4)] },
      { text: 'Walk between them, into the tower, alone.', if: 'flag:a4_plan=none', go: 'd4.stance.alone', do: ['set:a4_stance=alone'] },
    ],
  },
  'd4.stance.with': {
    title: 'The Tower Door', region: 'canticle',
    text: [
      `{ally_lead} nods. You go in together. And as you cross the threshold, something under the city *notices*.`,
      `The air goes thick. Sound drains out of the tower stair like water from a basin. Up the stairwell, rolling down toward you, comes the Breath of the Unsung: not a creature, a weight, a fog with a will, the thing that has been leaking up through the failing toll all year. It knows what you've come to do.`,
    ],
    choices: [{ text: 'Hold the stair.', combat: { enemies: ['unsung_echo'], title: 'The Breath of the Unsung', win: 'd4.stair', lose: 'd4.lost', noFlee: true } }],
  },
  'd4.stance.against': {
    title: 'The Tower Door', region: 'canticle',
    text: [
      `{ally_lead} stares at you. "After everything," comes the answer, very quietly. "After *everything*."`,
      { if: 'flag:a4_plan=choir', text: S => S.flags.corvin_beaten ? `The bell-guards close ranks across the door.` : `Brother Corvin steps forward with his censer. "Mm. I'm sorry," he says. "I truly am. Again. Peace on you."` },
      { if: 'flag:a4_plan=company', text: `Varrow draws her cutlass with a sigh. "Company policy," she says, "is very sensible. You never did read the small print."` },
      { if: 'flag:a4_plan=reed', text: S => ['turned', 'stopped', 'stayed'].includes(S.flags.teodric_fate) ? `Teodric stands up with his gutting-blade. "You stopped me once on a hill," he says. "Not twice, ye won't."` : `The young ones of the Ebb stand up with their knives.` },
      { if: 'party:mosk', text: { if: 'flag:a4_plan=reed', text: `Mosk stands beside you, and doesn't look at his people.` } },
    ],
    choices: [{ text: 'Fight your way to the stair.', combat: { enemies: S => CHAMP[S.flags.a4_plan](S), title: 'The Tower Door', win: 'd4.stair', lose: 'd4.lost', noFlee: true } }],
  },
  'd4.stance.alone': {
    title: 'The Tower Door', region: 'canticle',
    text: [
      `You walk across the open square between the three camps. Nobody stops you. Nobody wants to be the first to move. You go in through the tower door alone, with your company behind you.`,
      `And as you cross the threshold, something under the city notices. The Breath of the Unsung comes rolling down the stair to meet you.`,
    ],
    choices: [{ text: 'Hold the stair.', combat: { enemies: ['unsung_echo'], title: 'The Breath of the Unsung', win: 'd4.stair', lose: 'd4.lost', noFlee: true } }],
  },
  'd4.lost': {
    title: 'The Tower Door', region: 'canticle',
    onEnter: ['day:+1'],
    text: [`You lose the stair, and a while, and very nearly your name. When you come back to yourself you're sitting on the cathedral steps outside with the Bishop's shadow over you. The tower door stands open. It's waiting.`],
    choices: [{ text: 'Get up and go back.', go: 'act4.start', do: [S => { delete S.flags.a4_stance; }] }],
  },
  'd4.stair': {
    title: 'The Great Stair', region: 'canticle',
    onEnter: ['quest:d4_main:tower'],
    text: [
      `The stair goes up inside the tower wall, round and round, past the seventy-seven ropes hanging in the middle of the shaft like the strings of an enormous harp. Each rope is moving. Each one is being pulled from above, slowly, by somebody tired.`,
      `Halfway up, the ringers.`,
      `They stand on a gallery round the shaft, drowned men and women in ringers' leather, each holding the end of a rope that goes up to the top. Most are perfectly still, holding on. Some have already let go and sit with their backs against the wall, their hands open in their laps.`,
    ],
    choices: [
      { text: 'Say the names you know. Coll Tanner. Little Hal. Edith Carrow. Everyone you\'ve heard.', if: { any: ['flag:named_ringers', 'flag:merrowby_named', 'flag:parish_hythe', 'flag:parish_orrin'] }, go: 'd4.ringers', do: ['set:woken_ringers', 'xp:80'] },
      { text: 'Go on up, quietly, past them.', go: 'd4.anselm' },
    ],
  },
  'd4.ringers': {
    title: 'The Ringers\' Gallery', region: 'canticle',
    text: [
      `You say them as you climb. Every name you've learned since Lowgate. The ringers turn their heads to follow you, one after another, and the ones still holding their ropes grip them a little tighter, as if being named has given them something to hold on with, or to let go for.`,
      { if: 'flag:parish_orrin=silenced', text: `There's an empty place on the gallery, a child's size. Hal is somewhere else, playing.` },
      { if: 'flag:parish_hythe=restored', text: `An old man with barnacle eyebrows nods to you as you pass. Coll. He's holding his rope two-handed and grinning.` },
    ],
    choices: [{ text: 'Go on up.', go: 'd4.anselm' }],
  },
  'd4.anselm': {
    title: 'Anselm', region: 'canticle',
    text: [
      `At the top of the tower, the ringing chamber: a round stone room with seventy-seven holes in the floor, and through each hole, a rope, and every rope goes up to a bell in the dark above.`,
      `In the middle of the room, on a wooden stool, sits a man.`,
      `He's not drowned. He's not anything. He's thin, and old past old, in a ringer's leather apron, and the seventy-seven ropes run through his hands, all of them, looped over his wrists and fingers and shoulders like a weaver's threads. Every few breaths his whole body sways, and a bell rings above. His face is calm and grey and so tired that it hurts to look at.`,
      { if: 'flag:anselm_spoke', text: `He opens his eyes. "Oh," he says. "You came. Thou art the one from the Speaking Bell. Ysolde's {name}. Come, child. Come into the light, such as it is."` },
      { if: '!flag:anselm_spoke', text: `He opens his eyes. "Oh," he says. "Someone. Hello, child. Hello. Who is counting?"` },
      { if: 'flag:woken_bishop', text: `You give him the Bishop's message. *I'm sorry, and I'd do it again.* Anselm closes his eyes. "Yes," he says. "That is him. That is just like him. Thank you, child."` },
      { if: S => wokenN(S) >= 2, text: `"You've been waking them," he says. "I felt it in the ropes. The baker. The little ones. It was like hearing my own name called."` },
    ],
    choices: [
      { text: '"What is the Unsung? Really?"', once: true, go: 'd4.anselm.unsung' },
      { text: '"What happens if you let go?"', once: true, go: 'd4.anselm.letgo' },
      { text: '"Everyone downstairs wants something from you."', once: true, go: 'd4.anselm.them' },
      { text: '"Show me the Unsung."', go: 'd4.unsung', primary: true },
    ],
  },
  'd4.anselm.unsung': {
    title: 'Anselm', region: 'canticle',
    text: [
      `"I don't know," says Anselm. "I have held it down three hundred years and never once seen its face. The founders said it was a silence that ate songs. The reed-folk say it is the mere, forgetting, as water does. The Choir says it is a devil. Everyone was always very sure."`,
      `"I'll tell thee what I think, after all this while." He sways; a bell rings. "I think it is grief. All the grief of the fen, from before any soul lived here. Every drowned thing, every forgotten name. Nobody ever sang to it. Nobody ever mourned it. So it only... *is*. And all things near it forget, because forgetting is all it knows."`,
    ],
    choices: [{ text: 'Go on.', go: 'd4.anselm' }],
  },
  'd4.anselm.letgo': {
    title: 'Anselm', region: 'canticle',
    text: [
      `"Then the bells stop," Anselm says. "And it wakes. And the Quiet goes over the Fenmark like a tide over the flats. People will forget a great deal. They will keep what they hold hardest." He looks at his hands. "And I shall rest. I should like that very much, child. I am ashamed how much."`,
      `"Or someone takes the ropes from me. Or someone rings them all at once and binds it again, and the ground opens. Or someone melts the bells down to keep the lamps lit." He smiles faintly. "I have had a long time to think of every way it might go. Three hundred years of evenings."`,
    ],
    choices: [{ text: 'Go on.', go: 'd4.anselm' }],
  },
  'd4.anselm.them': {
    title: 'Anselm', region: 'canticle',
    text: [
      `"They always have," Anselm says. "Bishops and founders and priests and merchants. All of them so sure." A bell. "Ysolde never wanted anything. She only counted. Dost thou know what that is, for three hundred years, to have somebody only *listen*?"`,
      `"So I'll do as you decide," he says. "Not them. You. You came all the way down. That is the only vote I count."`,
    ],
    choices: [{ text: 'Go on.', go: 'd4.anselm' }],
  },
  'd4.unsung': {
    title: 'The Unsung', region: 'canticle',
    text: [
      `Anselm nods at the floor. In the middle of the ringing chamber, among the rope-holes, there's a grille, and under the grille, a long way down, under the tower, under the city, under the bubble: the mere.`,
      `And in the mere, the Unsung.`,
      `You'd thought you'd glimpsed it in the well at Merrowby. You hadn't. It goes down further than the city goes up. It has no shape; it has the shape of every shape that's been lost. It turns, slowly, the way a sleeper turns, and where it turns the water goes perfectly quiet, and you forget for a moment that you've ever had a name, or a mother, or a word for *bell*.`,
      `It isn't angry. It isn't anything. It's just very, very large, and very, very alone.`,
      { if: 'flag:knows_compact', text: `~*Nothing had ever been sung to it. So we called it the Unsung.*` },
      { if: 'party:mosk', text: `Mosk is on his knees at the grille. "Mere-mother," he whispers, and you can't tell if it's a prayer or an apology.` },
      { if: 'party:wren', text: `Wren has her fist pressed to her mouth. "That's what we've been diving over," she says. "All these years. That's what was under the water. Gawd."` },
      { if: 'party:pell', text: `Pell is crying without seeming to notice. "Oh," she keeps saying. "Oh, the poor thing. *Anselm, Anselm, look upon it.*"` },
    ],
    choices: [{ text: 'Turn back to Anselm. Decide.', go: 'd4.choice' }],
  },
  'd4.choice': {
    title: 'The Ropes', region: 'canticle',
    text: [
      `Anselm holds out his hands, with the seventy-seven ropes looped through them. "Well," he says gently. "What will it be, child?"`,
      S => `~The toll stands at ${S.flags.bells}.`,
    ],
    choices: [
      { text: 'Ring them all at once. The Great Peal. Bind it again.', if: { any: [{ all: ['flag:a4_stance=ally', 'flag:a4_plan=choir'] }, 'rep:choir>=8'] }, go: 'd4.do.peal' },
      { text: 'Bring the bells down into the engines. Light the Fenmark.', if: { any: [{ all: ['flag:a4_stance=ally', 'flag:a4_plan=company'] }, 'rep:company>=8'] }, go: 'd4.do.songmetal' },
      { text: '"Let go, Anselm. Rest. Let the tide come in."', go: 'd4.do.hush' },
      { text: '"Give me the ropes. I\'ll ring. Someone above will count."', if: keeperReady, go: 'd4.do.keeper' },
      { text: 'Kneel at the grille, and sing to it.', if: ['flag:knows_compact', S => wokenN(S) >= 2], go: 'd4.do.song' },
    ],
  },

  'd4.do.peal': {
    title: 'The Great Peal', region: 'canticle',
    text: [
      `{choir_lead} and the cantors come up the stair, and each takes a rope from Anselm's hands, gently, one by one, until he's sitting with his hands empty in his lap, looking at them.`,
      `"On my count," says {choir_lead}. "One. Two."`,
      `Every bell in Canticle rings at once.`,
    ],
    choices: [{ text: 'Hold on.', go: 'end.great_peal' }],
  },
  'd4.do.songmetal': {
    title: 'The Engines', region: 'canticle',
    text: [
      `Varrow's people come up the stair with block and tackle. "Gently," you hear yourself say. "Gently with him." They unloop the ropes from Anselm's hands one at a time, and tie them off, and then the first bell comes down out of the dark on chains, the seventy-seventh, the little high one that sounds like a question, and goes down the shaft toward the engines.`,
      `Anselm watches it go. "That one was always my favourite," he says.`,
    ],
    choices: [{ text: 'Watch them go down.', go: 'end.songmetal' }],
  },
  'd4.do.hush': {
    title: 'Letting Go', region: 'canticle',
    text: [
      `Anselm looks at you for a long time. "Art thou sure?" he says. "Thou needn't be. I only want to know thou hast thought on it."`,
      `You tell him you've thought about it all the way down from Lowgate.`,
      `"All right, child," says Anselm. And he opens his hands.`,
      `The ropes slide away from him, all seventy-seven, slithering up into the dark like a flock of birds taking off at once. The bells above swing, and slow, and one by one, from the outside in, the way he's been doing it all year, they stop.`,
    ],
    choices: [{ text: 'Listen to the silence.', go: 'end.long_hush' }],
  },
  'd4.do.keeper': {
    title: 'The Ropes', region: 'canticle',
    text: [
      `"You don't know what you ask," Anselm says. "I told thee so before."`,
      `"I know. Somebody kept the count for you for three hundred years. Somebody will keep it for me." You put the tally-book in his lap, open at Ysolde's last page. He reads it with his finger, the way she did.`,
      `"Who?" he says.`,
      { if: { not: 'flag:ysolde_state=lost' }, text: `"Ysolde, for now. Then whoever she teaches."` },
      { if: 'flag:ysolde_state=lost', text: S => `"${['wren', 'mosk', 'pell'].filter(id => S.comp[id] && !S.comp[id].dead && S.comp[id].approval >= 6).map(id => RPG.companions[id].name)[0] || 'Someone'}. They've already said yes."` },
      `Anselm takes a long breath. Then, carefully, as if handing over a sleeping child, he begins to unloop the ropes from his own hands and loop them over yours.`,
    ],
    choices: [{ text: 'Take the weight.', go: 'end.keepers_count' }],
  },
  'd4.do.song': {
    title: 'The First Song', region: 'canticle',
    text: [
      `You kneel at the grille over the mere. Anselm watches, puzzled, and then understanding, and then something that might be hope.`,
      `*Nothing had ever been sung to it.*`,
      `You open your mouth. The Unsung turns toward you, slowly, and the silence comes up through the grille, and you start to forget what singing is.`,
      { if: 'item:hymn_sheet', text: `In your coat, the children's hymn. *Be still, be still, the water says.*` },
    ],
    choices: [
      { text: 'Sing.', check: { stat: 'voice', dc: 14, bonus: S => (wokenN(S) - 2) + (S.party.includes('pell') ? 2 : 0) + ((S.inv.hymn_sheet || 0) ? 1 : 0), pass: 'end.first_song', fail: 'd4.do.song.fail' } },
      { text: 'Stand up. Choose something else.', go: 'd4.choice' },
    ],
  },
  'd4.do.song.fail': {
    title: 'The First Song', region: 'canticle',
    text: [`The first note comes out, and the silence eats it before it reaches the water. The second, the same. You sing until you've forgotten the tune, and the words, and then you're just kneeling there with your mouth open, and Anselm's hand is on your shoulder. "It was a good try," he says. "Nobody ever tried before. Not once, in all these years. Choose, now. Gently, child."`],
    onEnter: ['set:song_failed'],
    choices: [{ text: 'Stand up.', go: 'd4.choice.after_song' }],
  },
  'd4.choice.after_song': {
    title: 'The Ropes', region: 'canticle',
    text: [`Anselm holds out his hands again, with the ropes looped through them. "What will it be, child?"`],
    choices: [
      { text: 'Ring them all at once. The Great Peal.', if: { any: [{ all: ['flag:a4_stance=ally', 'flag:a4_plan=choir'] }, 'rep:choir>=8'] }, go: 'd4.do.peal' },
      { text: 'Bring the bells down into the engines.', if: { any: [{ all: ['flag:a4_stance=ally', 'flag:a4_plan=company'] }, 'rep:company>=8'] }, go: 'd4.do.songmetal' },
      { text: '"Let go, Anselm. Rest."', go: 'd4.do.hush' },
      { text: '"Give me the ropes."', if: keeperReady, go: 'd4.do.keeper' },
    ],
  },
});
