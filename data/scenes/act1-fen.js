/* ACT I, part 2: the Sallow Fen. Hub: fen.landing. */
RPG.addEnemies({
  long_annet: { name: 'Long Annet', lvl: 3, hp: 34, atk: [3, 7], acc: 2, eva: 2, def: 1, xp: 50, gold: [10, 18], tags: ['human'], verb: 'swings a boathook at',
    loot: [{ item: 'cork_vest' }, { item: 'bell_salt', chance: 0.6 }],
    moves: [{ name: 'Dirty trick', w: 1, text: '{foe} kicks bilge-water into {target}\'s eyes.', mult: 0.5, status: ['stun', 1, 50], cd: 3 }] },
});

RPG.addScenes({
  'fen.landing': {
    title: 'Sallow Landing', region: 'fen', hub: true,
    text: [
      { if: 'first', text: `Where the Sallow river loses its banks, someone long ago drove oak piles into the mud and built a landing stage. The channels of the fen braid out from it in every direction, walled with reed taller than a rider. The water is black and very still, and smells of iron.` },
      { if: 'first', text: `Moored to the staithe is a Lantern Company barge, the *Patience*, lamps burning at bow and stern in broad daylight. Away to the south, smoke rises from somewhere in the reeds. To the east, far off, the green tip of a steeple pokes up out of the water like a drowned man's finger.` },
      { if: '!first', text: `The landing. The *Patience* rocks at her mooring with her lamps lit. Smoke to the south, the steeple to the east.` },
      { if: 'flag:bells<=73', text: `~There is fog in the deep channels now, low on the water. It doesn't move with the wind.` },
    ],
    choices: [
      { text: 'Pole east to the drowned chapel.', if: 'flag:knows_chapel', go: 'chapel.approach', primary: true },
      { text: 'Look for the chapel you were told about.', if: '!flag:knows_chapel', go: 'fen.lost' },
      { text: 'The Company barge *Patience*.', go: 'fen.barge' },
      { text: 'Follow the smoke south to the Sedgekin camp.', go: 'fen.camp' },
      { text: 'Gibbet Island.', if: 'quest:gibbet:active', go: 'fen.gibbet' },
      { text: 'Break the seal on Dray\'s crate.', if: ['item:dray_crate', 'quest:drays_crate=start'], go: 'fen.crate' },
      { text: 'Drop Dray\'s crate into the deepest channel.', if: ['item:dray_crate', 'quest:drays_crate=opened'], go: 'fen.crate.sink' },
      { text: 'Keep the bronze and get rid of the crate.', if: ['item:dray_crate', 'quest:drays_crate=opened'], go: 'fen.crate.keep' },
      { text: 'Hunt through the reeds for whatever is out there.', go: 'fen.reeds' },
    ],
  },
  'fen.lost': {
    title: 'Sallow Landing', region: 'fen',
    text: [`You pole out a little way east. Every channel looks like every other channel. Twice you come back to the same dead willow. The steeple is always just over the reeds and never any nearer. You need someone who knows the water, or a chart.`],
    onEnter: ['hp:-1'],
    choices: [{ text: 'Go back to the landing.', go: 'fen.landing' }],
  },
  'fen.reeds': {
    title: 'In the Reeds', region: 'fen',
    text: [`You push into the reed-beds where the channels go narrow and nameless. Birds go up. Something else doesn't.`],
    choices: [
      { text: 'Go on, carefully.', combat: { title: 'In the Reeds', win: 'fen.reeds.after', flee: 'fen.landing',
        enemies: S => { const r = Math.random(); if (S.level >= 3 && r < 0.25) return ['bog_hound', 'bog_hound']; if (r < 0.45) return ['mireling']; if (r < 0.7) return ['reed_stalker']; if (S.flags.bells <= 74 && r < 0.85) return ['hushmoths', 'hushmoths']; return ['mireling', 'mireling']; } } },
      { text: 'Think better of it.', go: 'fen.landing' },
    ],
  },
  'fen.reeds.after': {
    title: 'In the Reeds', region: 'fen',
    text: [`The reeds close up behind you as if nothing happened. In the mud, something glints.`],
    onEnter: [S => { const r = Math.random(); const api = RPG.api; if (r < 0.3) api.give('marsh_salve', 1); else if (r < 0.5) api.run('gold:+5'); else if (r < 0.6) api.give('mire_pearl', 1); else api.note('info', 'Only a broken bottle.'); }],
    choices: [{ text: 'Back to the landing.', go: 'fen.landing' }],
  },

  'fen.crate': {
    title: 'Dray\'s Crate', region: 'fen',
    text: [`You set the crate on the thwart. Green Company wax, pressed with the lantern seal. If you're careful with a warm knife you might lift it and set it back so no one could tell.`],
    choices: [
      { text: 'Lift the seal carefully.', check: { stat: 'grace', dc: 9, pass: 'fen.crate.open', fail: 'fen.crate.open', passDo: ['set:resealable'], failDo: ['note:The wax cracks in two. There\'s no hiding that.'] } },
      { text: 'Leave it sealed.', go: 'fen.landing' },
    ],
  },
  'fen.crate.open': {
    title: 'Dray\'s Crate', region: 'fen',
    text: [
      `Inside, packed in sawdust: curls of green-gold metal, thousands of them, fine as wood-shavings. You know that colour. You have been looking at it every day of your life on the toll-tower's weather-vane, which was cast from a Canticle bell-fragment three hundred years ago.`,
      `Bell-bronze. Not salvage from drowned door-knockers. Scraped fresh, the cut edges bright. Someone is scraping the bells.`,
      { if: 'party:wren', text: `Wren picks up a curl and turns it in the light. She doesn't make a joke. "That's off a bell's lip," she says finally. "See the curve? That's off a *live* bell, that is." She drops it as if it's hot.` },
      { if: 'party:mosk', text: `Mosk looks at the shavings for a long time. Then he spits into the water, very deliberately, and says nothing at all.` },
    ],
    onEnter: ['quest:drays_crate:opened', 'set:crate_opened', 'xp:15', { if: 'party:wren', do: 'set:wren_saw_shavings' }],
    choices: [{ text: 'Close the lid.', go: 'fen.landing' }],
  },
  'fen.crate.sink': {
    title: 'Dray\'s Crate', region: 'fen',
    text: [`You pole out to where the channel goes so deep the water looks solid, and tip the crate over the side. It goes down without a bubble. Somewhere down there it'll rot, and the bronze will lie in the mud where it came from.`,
      { if: 'party:mosk', text: `Mosk grunts. From Mosk, it is practically a speech.` },
      { if: 'party:wren', text: `"That," says Wren, "was about two hundred marks you just drowned." But she doesn't argue.` }],
    onEnter: ['take:dray_crate', 'set:crate=reed', 'quest:drays_crate:done', 'rep:reed+2', 'rep:company-2', { if: 'party:mosk', do: 'approve:mosk+2' }, { if: 'party:wren', do: 'approve:wren-1' }, 'xp:30', 'log:Sank Dray\'s crate of bell-bronze in the fen.'],
    choices: [{ text: 'Back to the landing.', go: 'fen.landing' }],
  },
  'fen.crate.keep': {
    title: 'Dray\'s Crate', region: 'fen',
    text: [`You fill your pockets and a sack with shavings and throw the empty crate into the reeds. Bronze is bronze. You could sell it, or you could keep it for something better. Dray will know, eventually.`,
      { if: 'party:wren', text: `Wren grins at you, the first real grin you've had from her. "Now you're learning, count kid."` },
      { if: 'party:mosk', text: `Mosk watches you do it and his face closes like a door.` }],
    onEnter: ['take:dray_crate', 'give:bronze_shavings*4', 'set:crate=kept', 'quest:drays_crate:done', 'rep:company-1', { if: 'party:wren', do: 'approve:wren+1' }, { if: 'party:mosk', do: 'approve:mosk-2' }, 'log:Kept the bell-bronze from Dray\'s crate.'],
    choices: [{ text: 'Back to the landing.', go: 'fen.landing' }],
  },

  'fen.barge': {
    title: 'The Patience', region: 'fen',
    text: [
      { if: 'first', text: `The barge is spotless: brass polished, deck holystoned, lamps trimmed. Two bravos in Company green lean on the rail with cutlasses and watch you come aboard. Captain Ilse Varrow meets you at the gangway, a lean grey woman with a ledger under her arm and the look of someone who has never once been surprised.` },
      { if: '!first', text: `Captain Varrow looks up from her ledger. "Back again."` },
      { if: 'flag:gibbet=reported', text: `~There are more bravos on deck than there were. Some of them are wet to the waist, and one has a bandaged hand.` },
    ],
    choices: [
      { text: '"I\'m looking for Ysolde Marr, the toll-warden."', once: true, go: 'fen.barge.ysolde' },
      { text: 'Deliver Dray\'s crate.', if: ['item:dray_crate'], go: 'fen.barge.deliver' },
      { text: '"Any work for someone with a boat?"', if: '!quest:gibbet:started', go: 'fen.barge.gibbet' },
      { text: 'Tell her where the smugglers are and what they\'re doing.', if: ['quest:gibbet:active', 'visited:fen.gibbet'], go: 'fen.barge.report' },
      { text: 'Sell her the bronze shavings.', if: 'item:bronze_shavings', go: 'fen.barge.sell' },
      { text: 'Leave.', go: 'fen.landing' },
    ],
    onEnter: [{ if: ['party:wren', '!flag:varrow_saw_wren'], do: ['set:varrow_saw_wren'] }],
    redirect: [{ if: ['party:wren', '!flag:varrow_saw_wren'], go: 'fen.barge.wren' }],
  },
  'fen.barge.wren': {
    title: 'The Patience', region: 'fen',
    text: [
      `Captain Varrow's eyes go past you to Wren and stop. "Asholt."`,
      `"Captain." Wren's smile doesn't reach anywhere.`,
      `"Ninety marks," says Varrow, "since midsummer. And the other matter, which I believe is due in Saltmarrow before the equinox." She makes a small note in her ledger. "I'm glad to see you keeping such respectable company. It reflects well on the account."`,
      `Wren says nothing. Her hand is resting on her hook, very lightly.`,
    ],
    onEnter: ['set:varrow_saw_wren', 'quest:wren_debt:told'],
    choices: [
      { text: '"She\'s with me. Whatever she owes can wait until Ysolde is found."', go: 'fen.barge', do: ['approve:wren+2', 'rep:company-1'] },
      { text: 'Say nothing. It isn\'t your business.', go: 'fen.barge', do: ['approve:wren-1'] },
      { text: '"What other matter?"', go: 'fen.barge.wren2' },
    ],
  },
  'fen.barge.wren2': {
    title: 'The Patience', region: 'fen',
    text: [`"Ask her," says Varrow, and goes back to her ledger. Wren doesn't look at you for the rest of the hour.`],
    onEnter: ['approve:wren-1', 'set:asked_wren_matter'],
    choices: [{ text: 'Go on.', go: 'fen.barge' }],
  },
  'fen.barge.ysolde': {
    title: 'The Patience', region: 'fen',
    text: [
      `"Marr. The warden." Varrow turns a page. "Logged by my night watch: one lantern into Saint Orrin's, the night before last. Not logged out. There's been other light in there this month, the wrong colour, and a sort of silence you can hear from here. I have it entered as 'irregular'." She closes the ledger.`,
      `"Company policy is not to send personnel into that chapel. Company policy is very sensible." A pause. "Should you go, and should you recover bell-bronze, the Company pays three marks a pound. No questions. Receipts on request."`,
    ],
    onFirst: ['set:knows_chapel', { if: { any: ['quest:missing_warden=start', 'quest:missing_warden=lead', 'quest:missing_warden=boat'] }, do: 'quest:missing_warden:boat' }],
    choices: [{ text: 'Go on.', go: 'fen.barge' }],
  },
  'fen.barge.deliver': {
    title: 'The Patience', region: 'fen',
    text: [
      { if: { any: ['!flag:crate_opened', 'flag:resealable'] }, text: `Varrow inspects the seal with a jeweller's glass, nods, and signs Dray's docket with a flourish. "Fifteen marks, and a writ, as per the docket." She hands you a stiff paper stamped with the lantern. "Show that to anyone in Company green on the fen and they'll leave you be."` },
      { if: ['flag:crate_opened', '!flag:resealable'], text: `Varrow looks at the cracked seal, then at you, for a long, cool moment. "Curious," she says. "Most couriers aren't. It's rarely profitable." She signs anyway. "Fifteen marks, and a writ. And a word of advice, free of charge: what's in that crate is Company property, and so is anything you think you know about it."` },
    ],
    onEnter: ['take:dray_crate', 'set:crate=company', 'quest:drays_crate:done', 'gold:+15', 'give:company_writ', 'rep:company+2', { if: 'party:mosk', do: 'approve:mosk-2' }, 'log:Delivered Dray\'s crate to Captain Varrow.'],
    choices: [{ text: 'Go on.', go: 'fen.barge' }],
  },
  'fen.barge.sell': {
    title: 'The Patience', region: 'fen',
    text: [`Varrow weighs the shavings on a little brass scale, writes, and counts coins onto the rail without comment. Her bravos watch the bronze disappear into a strongbox the way dogs watch meat.`],
    onEnter: [S => { const n = S.inv.bronze_shavings || 0; RPG.api.take('bronze_shavings', n); RPG.api.run(['gold:+' + n * 18, 'rep:company+1']); }, { if: 'party:mosk', do: 'approve:mosk-1' }],
    choices: [{ text: 'Go on.', go: 'fen.barge' }],
  },
  'fen.barge.gibbet': {
    title: 'The Patience', region: 'fen',
    text: [
      `"There's always work." Varrow points with her pen to the north-east, where a hummock rises out of the reed with a crooked gallows on top. "Gibbet Island. Someone's out there at night with lamps and a winch, lifting Company salvage. Twenty marks for a name. A bonus on cessation."`,
    ],
    onEnter: ['quest:gibbet'],
    choices: [{ text: 'Go on.', go: 'fen.barge' }],
  },
  'fen.barge.report': {
    title: 'The Patience', region: 'fen',
    text: [
      `You tell her: the raft, the winch, Long Annet, the bell of drowned Hythe and the saw. Varrow listens without writing anything down, which is how you know it matters.`,
      `"Thank you. Settled in full." She pays you twenty-five marks. Then she calls her bravos by name, six of them, and they go over the side into a longboat with their cutlasses wrapped in oilcloth.`,
      `That night, from the landing, you see lamps on Gibbet Island again. More of them than before. And the sound of the saw, steady, until dawn. In the morning there is something new hanging from the old gallows.`,
    ],
    onEnter: ['set:gibbet=reported', 'quest:gibbet:done', 'gold:+25', 'rep:company+2', 'rep:reed-2', { if: 'party:mosk', do: 'approve:mosk-3' }, { if: 'party:wren', do: 'approve:wren-1' }, 'log:Reported the Gibbet smugglers to the Company. The Company took over their work.'],
    choices: [{ text: 'Go back to the landing.', go: 'fen.landing' }],
  },

  'fen.camp': {
    title: 'The Reedwife Circle', region: 'fen',
    text: [
      { if: 'first', text: `The camp is built on a floating island of cut reed, moored by ropes to a ring of standing stones that have sunk until only their heads show, like swimmers. Low reed-huts, smoke-racks of fish, children and dogs and a great many eyes. Nobody greets you. Nobody stops you either.` },
      { if: 'first', text: `In the middle of the ring an old woman is weaving a basket, and a broad man in a heron-feather cloak is fletching arrows beside her. He looks at you the way a heron looks at the water.` },
      { if: '!first', text: `The reed island rocks gently under your feet. Smoke, fish, the sound of someone singing a counting song very softly.` },
      { if: 'flag:gibbet=reported', text: `~People turn away when you pass. A child spits near your feet and is not told off.` },
    ],
    choices: [
      { text: 'Speak to the man in the heron cloak.', if: ['!met:mosk'], go: 'fen.camp.mosk' },
      { text: 'Talk to Mosk.', if: ['met:mosk', '!party:mosk', 'alive:mosk'], go: 'fen.camp.mosk2' },
      { text: '"Where is the drowned chapel?"', if: '!flag:knows_chapel', go: 'fen.camp.chapel' },
      { text: 'Ask the old weaver about Gibbet Island.', if: '!quest:gibbet:started', go: 'fen.camp.gibbet' },
      { text: 'Trade on the reed mat.', shop: 'sedgecamp' },
      { text: 'Ask for a place to sleep.', if: 'rep:reed>=1', rest: { cost: 0, text: 'They give you a reed hut and a fish-skin blanket. You sleep to the sound of water under the floor.' } },
      { text: 'Pay for a place to sleep.', if: 'rep:reed<1', rest: { cost: 4, text: 'For four marks you get a corner of a smokehouse. It is warm, at least.' } },
      { text: 'Leave.', go: 'fen.landing' },
    ],
  },
  'fen.camp.chapel': {
    title: 'The Reedwife Circle', region: 'fen',
    text: [`The old weaver doesn't look up. "Saint Orrin's? East. Follow the dead willows, keep the steeple on your left hand, turn at the stone with the face. Don't go of a night." Her fingers don't stop. "Don't go at all, if you've sense."`],
    onEnter: ['set:knows_chapel'],
    choices: [{ text: 'Thank her.', go: 'fen.camp' }],
  },
  'fen.camp.gibbet': {
    title: 'The Reedwife Circle', region: 'fen',
    text: [
      `"Gibbet." The weaver's hands go still. "There's folk out there cuttin' a bell. Bell of Hythe, that drowned along of its parish: the seventy-fourth. They've got it up on a raft half out the water, an' every night they saw at it." She looks at you for the first time. Her eyes are milky and very sharp. "A bell that's been cut don't ring true. A bell that don't ring true is good as silent. Somebody ought stop 'em."`,
    ],
    onEnter: ['quest:gibbet', 'rep:reed+0'],
    choices: [{ text: '"I\'ll see what I can do."', go: 'fen.camp' }],
  },
  'fen.camp.mosk': {
    title: 'Mosk', region: 'fen',
    text: [
      `The man finishes his arrow before he speaks. "You'm the counter's child."`,
      { if: 'flag:knows_mosk', text: `"Granny Sedge sent me," you say. Something in his face eases a quarter-inch. "Then you're Mosk," you add, and he nods, as if that has cost him something.` },
      `"Your warden come through two nights back," he says. "Asked my aunt the way to Saint Orrin's. Aunt told her don't. She went." He tests the arrow's fletching against his thumb. "Been thinking on that chapel. Loud with quiet, since the bell-priests went in. My people say leave it be. I say summat's in there as shouldn't be. Leaving it won't make it leave."`,
    ],
    onEnter: ['meet:mosk', 'set:knows_chapel'],
    choices: [
      { text: '"Come with me. I\'m going in."', if: { any: ['flag:knows_mosk', 'rep:reed>=1'] }, go: 'fen.camp.mosk.join' },
      { text: '"Come with me. I\'m going in."', if: { all: ['!flag:knows_mosk', 'rep:reed<1'] }, check: { stat: 'voice', dc: 10, pass: 'fen.camp.mosk.join', fail: 'fen.camp.mosk.no' } },
      { text: '"I\'ll manage on my own."', go: 'fen.camp' },
    ],
  },
  'fen.camp.mosk2': {
    title: 'Mosk', region: 'fen',
    text: [`Mosk is fletching. He nods at you, which you are learning means a great deal.`],
    choices: [
      { text: '"Come with me to the chapel."', if: { not: 'flag:mosk_refused' }, go: 'fen.camp.mosk.join' },
      { text: '"I could use you on the water."', if: ['flag:mosk_refused', 'rep:reed>=1'], go: 'fen.camp.mosk.join' },
      { text: 'Leave him to it.', go: 'fen.camp' },
    ],
  },
  'fen.camp.mosk.no': {
    title: 'Mosk', region: 'fen',
    text: [`"Don't know ye," Mosk says, not unkindly. "Come back when somebody here does." He goes back to his arrows.`],
    onEnter: ['set:mosk_refused'],
    choices: [{ text: 'Leave him.', go: 'fen.camp' }],
  },
  'fen.camp.mosk.join': {
    title: 'Mosk', region: 'fen',
    redirect: [{ if: ['flag:gibbet=reported'], go: 'fen.camp.mosk.never' }],
    text: [
      `Mosk stands, which takes a while; there is a lot of him. He slings the bow and a quiver of barbed reed arrows, and kisses the old weaver on the top of the head. She doesn't stop weaving.`,
      `"I'll come," he says. "Not for the bells. For the folk the bells is keeping down there. Somebody ought go see if they want keeping."`,
      { if: 'party:wren', text: `He looks at Wren, and at the bronze-edged hook on her belt, and something passes between them that is not friendly. "Diver," he says. "Fen-boy," says Wren.` },
    ],
    onEnter: ['join:mosk', { if: 'party:wren', do: 'set:wren_mosk_tension' }],
    choices: [{ text: 'Go.', go: 'fen.camp' }],
  },
  'fen.camp.mosk.never': {
    title: 'Mosk', region: 'fen',
    text: [`"You sent the Company to Gibbet," Mosk says. "They hung two of Annet's boys, an' now *they'm* sawing the bell. Quicker at it, an' all." He doesn't raise his voice. "No."`],
    choices: [{ text: 'Leave.', go: 'fen.camp' }],
  },

  'fen.gibbet': {
    title: 'Gibbet Island', region: 'fen',
    redirect: [{ if: 'quest:gibbet:done', go: 'fen.gibbet.after' }],
    text: [
      `You come in at dusk, the safest bad time. Gibbet Island is a hump of black peat with an old gallows on top, and below it, moored in a cove, a raft. On the raft, half out of the water and streaming weed, a bell as big as a hut lies on its side in a cradle of chains.`,
      `Four people are working at it with a two-handed saw. The cut is a hand deep into the bronze lip, bright as a wound. Every stroke makes the whole bell moan, low, a sound you feel in your back teeth.`,
      `A tall woman in a boat-cloak sees you, puts down her lamp, and picks up a boathook. "Evening," she says. "You're lost, ain't yer. Turn round, there's a love, and nobody gets wet."`,
    ],
    choices: [
      { text: '"Stop sawing. That bell is still ringing at dusk."', check: { stat: 'voice', dc: 11, pass: 'fen.gibbet.talk', fail: 'fen.gibbet.fight0' } },
      { text: 'Show her the Company writ.', if: 'item:company_writ', go: 'fen.gibbet.writ' },
      { text: '"Offer you a trade instead?"', go: 'fen.gibbet.trade' },
      { text: 'Attack before they\'re ready.', combat: { enemies: ['long_annet', 'smuggler'], title: 'Gibbet Island', win: 'fen.gibbet.won', flee: 'fen.landing', intro: 'You come up the raft fast, and get the first blow in.' } },
      { text: 'Back away and leave.', go: 'fen.landing' },
    ],
  },
  'fen.gibbet.fight0': {
    title: 'Gibbet Island', region: 'fen',
    text: [`"Is it," says the tall woman. "Is it, now. Is it really." She nods to her crew. The saw stops. Three of them pick up other things.`],
    choices: [{ text: 'Fight.', combat: { enemies: ['long_annet', 'smuggler', 'smuggler'], title: 'Gibbet Island', win: 'fen.gibbet.won', flee: 'fen.landing' } }],
  },
  'fen.gibbet.talk': {
    title: 'Gibbet Island', region: 'fen',
    text: [
      `Something in your voice stops the saw. The bell's moan dies away across the water.`,
      `The tall woman, Long Annet, looks at the cut, and then at the east, where the first bells will start in an hour. "It still rings?" she says. "Through all this? 'Struth."`,
      `"Every night."`,
      `Annet is quiet. Then she sighs. "Company pays by the pound for bell-lip. Better every week. Says they want it for lanterns." She kicks the saw. "There's plenty I'll cut for coin. Fine. Fine! We'll shove off. Find me crew another living, warden's whelp, while yer saving the world." She jerks her chin east. "And steer clear of Saint Orrin's. Choir boat paid us to row it there a month back. Choirmaster with a hymnal an' four frightened novices. Said the bell under there was *to be shortened, by order*. Then the singing started."`,
    ],
    onEnter: ['set:gibbet=talked', 'quest:gibbet:done', 'rep:reed+2', 'xp:50', 'set:knows_choir_order', { if: 'party:mosk', do: 'approve:mosk+2' }, 'log:Talked the Gibbet smugglers into leaving the bell of Hythe alone.'],
    choices: [{ text: 'Watch them pack up.', go: 'fen.landing' }],
  },
  'fen.gibbet.writ': {
    title: 'Gibbet Island', region: 'fen',
    text: [
      `Annet reads the writ by her lamp, then laughs, a short bark. "Company. Course you are." She hands it back. "Tell Varrow we're on schedule. Two more nights an' the lip comes off clean as a whistle."`,
      `She thinks you're one of them. You could let her.`,
    ],
    choices: [
      { text: 'Let her think so, and buy from their stores.', shop: 'gibbet' },
      { text: 'Tear up the writ and tell her to stop.', go: 'fen.gibbet.fight0', do: ['take:company_writ', 'rep:company-1'] },
      { text: 'Leave them to it.', go: 'fen.landing' },
    ],
  },
  'fen.gibbet.trade': {
    title: 'Gibbet Island', region: 'fen',
    text: [`Annet considers you, then shrugs and pulls a tarpaulin off a heap of crates. "Everything's for sale out 'ere. Even the truth, sometimes, but that comes dearer."`],
    choices: [
      { text: 'Look at what they have.', shop: 'gibbet' },
      { text: '"How much for the truth?"', cost: 10, go: 'fen.gibbet.truth' },
      { text: 'Go back.', go: 'fen.gibbet' },
    ],
  },
  'fen.gibbet.truth': {
    title: 'Gibbet Island', region: 'fen',
    text: [`Annet pockets the coins. "Choir boat paid us to row it into Saint Orrin's a month back. Choirmaster, four novices, an' a hymnal he hugged like a baby. Said the bell under that chapel was *to be shortened, by order*. Whose order, I never asked. Ain't healthy, asking." She shrugs. "Then the singing started. The sort yer don't hear. Choir boat come out empty."`],
    onEnter: ['set:knows_choir_order', 'set:knows_chapel'],
    choices: [{ text: 'Go back.', go: 'fen.gibbet' }],
  },
  'fen.gibbet.won': {
    title: 'Gibbet Island', region: 'fen',
    text: [
      `Annet goes down on one knee on the wet planks, her boathook skittering away. "Enough," she says. "Enough! It ain't worth it. *Nothing's* worth this." The rest of her crew are already in their boat.`,
      `They leave the saw, the lamps, and the bell. The cut in its lip is a hand deep. When the dusk bells start, the seventy-fourth comes in a little flat, but it comes.`,
    ],
    onEnter: ['set:gibbet=fought', 'quest:gibbet:done', 'rep:reed+1', 'set:knows_choir_order', { if: 'party:mosk', do: 'approve:mosk+1' }, 'log:Drove the smugglers off Gibbet Island.'],
    choices: [{ text: 'Back to the landing.', go: 'fen.landing' }],
  },
  'fen.gibbet.after': {
    title: 'Gibbet Island', region: 'fen',
    text: [
      { if: 'flag:gibbet=reported', text: `Company lamps on the raft day and night. The bell of Hythe is lower in the water than it was, and the cut is deeper. There are two shapes on the old gallows. You do not go closer.` },
      { if: { not: 'flag:gibbet=reported' }, text: `The raft is empty. The bell of Hythe sits in its chains with the saw-cut in its lip like a scar, but nobody is cutting it. Reed-warblers have already moved into the winch.` },
    ],
    choices: [{ text: 'Back to the landing.', go: 'fen.landing' }],
  },
});
