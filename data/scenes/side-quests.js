/* SIDE QUESTS. Loads last (after endings.js) so it can attach
   choices to existing hub scenes with RPG.addChoice and adjust later fights with RPG.wrapEnemies.

   Multi-chapter:
     hollin   The Boatman's Badge   Act I (the Weir-mother) -> Act II (Lantern Row) -> Act III (the seam)
     ledger   Dray's Ledger         Act I (the crate) -> Act II (Dray in Saltmarrow) -> Act III (the seam)
     merle    Merle Comes Home      Act I (Dunstan) -> Act II (Lantern Row; changes after Fog Night) -> epilogue
     pike     (existing)            Act I -> epilogue
   Self-contained:
     cellar   The Lamb's Cellar     Act I, Lowgate
     gull     The Grey Gull         Act II, Saltmarrow Quay
     hammer   Gerrit's Hammer       Act III, the Founders' Halls
     pudding  The Dog Mid-Leap      Act IV, Canticle */

RPG.addItems({
  hollin_badge: { name: 'Hollin\'s badge', type: 'key', desc: 'A copper Company boatman\'s badge from the Weir-mother\'s gullet. Stamped PATIENCE, and scratched on the back: L. HOLLIN.' },
  hollin_letter: { name: 'Lem Hollin\'s letter', type: 'key', desc: 'A letter Lem Hollin never sent, kept by his widow.',
    read: ['*To the Precentor of the Peal, Saltmarrow. Reverend Mother. I am a boatman on the Company barge Patience. On three nights this spring I have rowed Captain Varrow to Gibbet Island and watched her pay the men there in Company silver to saw the lip of the Hythe bell. I do not know what to do. I thought you should know. L. Hollin.*', 'It was never posted. The next week, Lem Hollin fell off the Patience at night, near the weir.'] },
  bronze_ledger: { name: 'The bronze ledger', type: 'key', desc: 'Corwen Dray\'s private ledger: every curl of bell-bronze the Company bought, from which bell, at what price, on whose order.' },
  barge_bell: { name: 'The barge-bell', type: 'charm', slot: 'charm', focusMax: 2, bonus: { nerve: 1 }, price: 40, desc: 'A ship\'s bell from Hobb Tullow\'s father\'s barge, which sank under the Lamb forty years ago. It still knocks to be let in.' },
});

RPG.addQuests({
  hollin: {
    title: 'The Boatman\'s Badge', act: 1, span: 'I–III',
    stages: {
      start: 'Gannet says the badge from the Weir-mother\'s gullet belonged to Lem Hollin, a Company boatman who went missing in the spring. His wife went to Saltmarrow afterwards.',
      widow: 'Nan Hollin works the benches of the lantern-works on Lantern Row. Find her.',
      truth: 'Lem Hollin saw Captain Varrow paying the Gibbet smugglers to cut the Hythe bell. He wrote to the Precentor and never sent it. Then he drowned. You have his letter.',
      done: 'Lem Hollin\'s letter has been read aloud where it mattered.',
    },
    reward: ['xp:150'],
  },
  ledger: {
    title: 'Dray\'s Ledger', act: 2, span: 'I–III',
    stages: {
      start: 'Corwen Dray has been scapegoated for the crate you didn\'t deliver. He says his old ledger, which records every curl of bell-bronze the Company bought, is in the Patience\'s office on the Company wharf.',
      got: 'You have Dray\'s bronze ledger. Decide what to do with it.',
      done: 'The bronze ledger has gone where you sent it.',
    },
  },
  merle: {
    title: 'Merle Comes Home', act: 1, span: 'I–II',
    stages: {
      start: 'Dunstan asked you, if you go to Saltmarrow, to find his daughter Merle and tell her to come home. She\'s in service in a house on Lantern Row.',
      done: 'Merle is going home to Lowgate.',
      failed: 'Merle stayed in Saltmarrow.',
    },
    reward: ['xp:80', 'rep:lowgate+1'],
  },
  cellar: {
    title: 'The Lamb\'s Cellar', act: 1,
    stages: {
      start: 'Something has been knocking under the Brackish Lamb every night, and the cellar is flooding. Hobb wants it stopped.',
      done: 'The knocking under the Lamb has stopped.',
    },
    reward: ['xp:60'],
  },
  gull: {
    title: 'The Grey Gull', act: 2,
    stages: {
      start: 'Dorrit Vane\'s son Abel took his boat, the Grey Gull, out past the breakwater two days ago. It hasn\'t come back, and the fog is out there.',
      found: 'You found the Grey Gull drifting in the fog with her crew Hushed. Wake them.',
      done: 'The Grey Gull is home.',
    },
    reward: ['xp:120', 'gold:+40'],
  },
  hammer: {
    title: 'Gerrit\'s Hammer', act: 3,
    stages: {
      start: 'Gerrit, the youngest of the founders, dropped his casting-hammer in the slag-pits three hundred years ago and has been sitting by the edge ever since, meaning to fetch it.',
      done: 'Gerrit has his hammer back.',
    },
    reward: ['xp:150'],
  },
});

RPG.addScenes({
  'sq.hollin.gannet': {
    title: 'Old Gannet', region: 'lowgate',
    onEnter: ['give:hollin_badge', 'quest:hollin'],
    text: [
      `You show Gannet the copper badge from the Weir-mother's gullet. He turns it over and goes quiet, which for Gannet is a speech.`,
      `"Lem Hollin," he says. "Boatman off the Company barge. Good lad. Bought my eels. Paid on time, too, which is more than most." He gives it back. "Fell off the *Patience* one night this spring, they said. Near the weir. Body never come up." He looks at the weir-pool. "Huh. Now we know where it went."`,
      `"His wife went down Saltmarrow after. Couldn't stand the water. If you go that way, she ought to have that. Don't make a song of it."`,
    ],
    choices: [{ text: 'Pocket the badge.', go: 'lowgate.gannet' }],
  },
  'sq.hollin.widow': {
    title: 'Nan Hollin', region: 'saltmarrow',
    onEnter: [{ if: '!item:hollin_badge', do: ['give:hollin_badge'] }, { if: '!quest:hollin:started', do: 'quest:hollin' }, 'quest:hollin:widow'],
    text: [
      `It takes asking at four benches before someone points her out: a small grey woman filing bronze with her sleeves pinned up, coughing.`,
      `You put the badge on the bench in front of her. She looks at it for a long time without touching it. Then she covers it with her hand.`,
      `"Where?" she says. You tell her: the weir, the eel. She nods as if that's about what she expected.`,
      `"He never fell, my duck," says Nan Hollin. "Lem never fell off nothing in his life. Sure-footed as a gull, he was."`,
    ],
    choices: [
      { text: '"Tell me what happened."', go: 'sq.hollin.truth' },
      { text: 'Leave her with it.', go: 'lr.gate', do: ['take:hollin_badge', 'quest:hollin:done', 'note:You leave Nan Hollin holding the badge. You never learn the rest.'] },
    ],
  },
  'sq.hollin.truth': {
    title: 'Nan Hollin', region: 'saltmarrow',
    onEnter: ['take:hollin_badge', 'give:hollin_letter', 'quest:hollin:truth', 'xp:60'],
    text: [
      `She takes a folded paper from inside her smock, soft as cloth from handling, and gives it to you.`,
      `"He wrote that the week before," she says. "Didn't know who to send it to. Choir, Company. Everybody's somebody's, round here. He was frit. I told him burn it." She coughs. "He never. Then he *fell off the barge*."`,
      `"Six months I been filing their bronze so's I can eat," says Nan Hollin. "Captain Varrow signs my wages." She picks up her file again. "You do something with it. I can't."`,
    ],
    choices: [{ text: 'Go.', go: 'lr.gate' }],
  },
  'sq.hollin.seam': {
    title: 'Lem Hollin\'s Letter', region: 'deepways',
    text: [
      `You take out Lem Hollin's letter, unfold it, and read it aloud in the middle of the seam cavern. All of it. The barge, the island, the silver, the saw. *I thought you should know.*`,
      `Nobody speaks. The seam-guards look at their captain. Some of them knew Lem Hollin.`,
      `Captain Varrow listens with her ledger closed. When you finish she says, quite calmly, "He was going to sell us to the Choir. I did what the Company's interest required." Then she looks round at her own people, and sees their faces, and something in hers goes still.`,
    ],
    choices: [
      { text: '"Then stand aside, Captain. Your people won\'t fight for you."', check: { stat: 'voice', dc: 10, pass: 'sq.hollin.stood', fail: 'sq.hollin.notyet' } },
    ],
  },
  'sq.hollin.stood': {
    title: 'Lem Hollin\'s Letter', region: 'deepways',
    onEnter: ['set:varrow_shamed', 'quest:hollin:done', 'rep:company-1', 'rep:lowgate+2', 'log:Read Lem Hollin\'s letter aloud at the songmetal seam. Captain Varrow stood down.'],
    text: [`Varrow looks at her seam-guards for a long moment. Then she unbuckles her cutlass and lays it on the rock, very precisely, and sits down on a cart with her hands folded. "Write it down," she says to nobody. "Write it all down. Every line. Full disclosure." Whatever happens at the seam now, it won't be her doing it.`],
    choices: [{ text: 'Turn back to the seam.', go: 'd3.seam' }],
  },
  'sq.hollin.notyet': {
    title: 'Lem Hollin\'s Letter', region: 'deepways',
    onEnter: ['set:hollin_read', 'quest:hollin:done', 'rep:lowgate+1'],
    text: [`"My people," says Varrow, "are paid. On time and in full." She opens her ledger again. But two of her seam-guards have quietly walked back up the road, and the rest won't look at her.`],
    choices: [{ text: 'Turn back to the seam.', go: 'd3.seam' }],
  },

  'sq.dray.up': {
    title: 'Under-Director Dray', region: 'saltmarrow',
    onEnter: ['set:dray_met_a2'],
    text: [
      `In a glass office halfway down the Row, behind a brass plate that says UNDER-DIRECTOR, sits Corwen Dray, in a much better coat.`,
      `"My courier!" He shakes your hand. "The crate went through very nicely, all signed and sealed. Varrow mentioned you. The Director noticed. And here I am, ah, promoted." He presses two humming clear-lamps on you from a drawer. "With the Company's compliments, my friend. Do come by. Anything you need on the Row, you ask for Dray."`,
    ],
    onFirst: ['give:clear_lamp*2', 'rep:company+1'],
    choices: [{ text: 'Thank him.', go: 'lr.gate' }],
  },
  'sq.dray.down': {
    title: 'A Familiar Face', region: 'saltmarrow',
    onEnter: [{ if: '!quest:ledger:started', do: 'quest:ledger' }],
    text: [
      `Sweeping bronze dust off the engine-hall floor, in a lamplighter's overalls, is Corwen Dray.`,
      `He sees you and stops. For a moment you think he's going to hit you with the broom. Then he laughs, short and sour. "The courier. Of course. Do you know what you cost me? Varrow needed someone to blame for a missing crate, and I was the man who sent it. Ah, the irony." He leans on the broom. "Twelve years a factor. Now I sweep. Ha."`,
      `"Here's the thing, though, my friend." He lowers his voice. "I kept books. My own. Every curl of bell-bronze the Company ever bought through Lowgate: which bell, what price, whose order. It's in Varrow's office on the *Patience*, at the Company wharf, where she took it off me." His smile is not pleasant. "I'd like it to go somewhere that, ah, hurts."`,
    ],
    choices: [
      { text: 'Break into the Patience tonight for the ledger.', if: '!item:bronze_ledger', go: 'sq.dray.barge' },
      { text: 'Leave him sweeping.', go: 'lr.gate' },
    ],
  },
  'sq.dray.barge': {
    title: 'The Patience', region: 'saltmarrow',
    text: [`The *Patience* is moored at the Company wharf with her lamps lit and one bored lamplighter at the gangway. Varrow's office is the stern cabin. The window's open for the heat.`],
    choices: [
      { text: 'Climb in through the stern window.', check: { stat: 'grace', dc: 11, pass: 'sq.dray.got', fail: 'sq.dray.caught' } },
      { text: 'Walk up the gangway like you belong.', check: { stat: 'voice', dc: 11, pass: 'sq.dray.got', fail: 'sq.dray.caught' } },
      { text: 'Not tonight.', go: 'lr.gate' },
    ],
  },
  'sq.dray.caught': {
    title: 'The Patience', region: 'saltmarrow',
    text: [`A lamp swings round. "Oi! You there!" Two lamplighters come down the deck with poles.`],
    choices: [{ text: 'Fight.', combat: { enemies: ['lamplighter', 'lamplighter'], title: 'The Patience', win: 'sq.dray.got', winDo: ['rep:company-1'] } }],
  },
  'sq.dray.got': {
    title: 'The Bronze Ledger', region: 'saltmarrow',
    onEnter: ['give:bronze_ledger', 'quest:ledger:got', 'xp:60'],
    text: [
      `It's in the bottom drawer of Varrow's desk, under a bottle of very good brandy: a fat clerk's ledger in Dray's neat hand. *LXI, lip, 14 lb, at 3 m. — on C.V.'s order.* *LXXIV, lip, by the Gibbet men, 31 lb.* Page after page. Bell by bell.`,
      `It's the Company's whole bronze trade, written down by the man who ran it. You could hurt a lot of people with this. Some of them deserve it.`,
    ],
    choices: [
      { text: 'Take it to Dorrit at the Gull and Censer. Let the quay read it.', go: 'sq.dray.publish' },
      { text: 'Give it to the Choir.', go: 'sq.dray.give', do: ['set:ledger_to=choir', 'rep:choir+2', 'rep:company-2'] },
      { text: 'Give it to the Sedgekin.', go: 'sq.dray.give', do: ['set:ledger_to=reed', 'rep:reed+2', 'rep:company-2'] },
      { text: 'Keep it. It might matter later.', go: 'lr.gate', do: ['set:ledger_kept', 'quest:ledger:done', 'note:You keep the ledger. It\'s heavy for its size.'] },
    ],
  },
  'sq.dray.publish': {
    title: 'The Bronze Ledger', region: 'saltmarrow',
    onEnter: ['take:bronze_ledger', 'set:ledger_to=quay', 'quest:ledger:done', 'rep:lowgate+2', 'rep:company-3', 'log:Gave Dray\'s bronze ledger to the quay.'],
    text: [`Dorrit reads three pages, puts on her spectacles, reads three more, and then stands on a table and reads the rest aloud to the whole Gull and Censer. By morning the quay knows which bells the Company has been eating, and the lantern-sellers on the harbour are doing very bad business.`],
    choices: [{ text: 'Back to the quay.', go: 'act2.start' }],
  },
  'sq.dray.give': {
    title: 'The Bronze Ledger', region: 'saltmarrow',
    onEnter: ['take:bronze_ledger', 'quest:ledger:done', S => RPG.api.chronicle(`Gave Dray's bronze ledger to the ${S.flags.ledger_to === 'choir' ? 'Choir' : 'Sedgekin'}.`)],
    text: [
      { if: 'flag:ledger_to=choir', text: `Brother Odo receives it at the almonry grille with trembling hands. "The P-Precentor will want this," he says. "Very, ah. Very much." It occurs to you that the Precentor will now know exactly which bells are weakest.` },
      { if: 'flag:ledger_to=reed', text: `Asha turns the pages slowly with her eight fingers. "So that's what it costs," she says. "Three marks the pound." She puts it in a waxed bag. "Us'll keep it. Somebody ought remember what were sold."` },
    ],
    choices: [{ text: 'Back to the quay.', go: 'act2.start' }],
  },

  'sq.merle.ask': {
    title: 'Dunstan', region: 'lowgate',
    onEnter: ['quest:merle'],
    text: [
      `Dunstan puts down his net. "You'll be going to Saltmarrow," he says. "Everyone says so. After the warden." He turns the locket over in his root-hands. "Merle's in service there. A house on Lantern Row. With the lamps. She writes that she's well. She writes every month, she does." He swallows. "I'd like her home. Before the fog gets worse. Before I lose her again. Would you tell her? Would you?"`,
    ],
    choices: [{ text: '"I\'ll find her."', go: 'lowgate.dunstan' }],
  },
  'sq.merle': {
    title: 'Merle', region: 'saltmarrow',
    redirect: [{ if: ['flag:fog_done', { not: 'flag:district_saved=lantern' }], go: 'sq.merle.after' }],
    onEnter: [{ if: '!quest:merle:started', do: 'quest:merle' }],
    text: [
      `The house is the tallest on the Row, with a lamp in every window. The maid who answers the area door is twenty or so, with Dunstan's big gentle hands and a tight, frightened face. When you say her father's name she grips the door frame.`,
      `"Is he—?"`,
      `"He's well. He wants you home."`,
      `Merle looks back over her shoulder at the lamp-lit kitchen. "I can't, love," she says. "Here, under the lamps, I remember everything. Out there—" She means the fog. The river. Lowgate. "I'd forget him. Or he'd forget me. I couldn't bear it. I couldn't."`,
    ],
    choices: [
      { text: '"He did forget you. For a while. And he fought to get your name back."', check: { stat: 'voice', dc: 10, bonus: S => S.flags.dunstan === 'self' ? 2 : 0, pass: 'sq.merle.home', fail: 'sq.merle.stays' } },
      { text: 'Pay her barge-fare and buy her a lamp of her own for the journey. (30 marks)', cost: 30, go: 'sq.merle.home' },
      { text: '"I\'ll tell him you\'re well."', go: 'sq.merle.stays' },
    ],
  },
  'sq.merle.home': {
    title: 'Merle', region: 'saltmarrow',
    onEnter: ['quest:merle:done', 'set:merle_home'],
    text: [`Merle unties her apron, folds it, and puts it on the kitchen table. "Tell the missus I've gone home," she says to the cook, and walks out of the tall lit house with nothing but her shawl. You see her onto the morning barge. She stands at the stern, looking upriver, toward the fog, and doesn't flinch.`],
    choices: [{ text: 'Back to the Row.', go: 'lr.gate' }],
  },
  'sq.merle.stays': {
    title: 'Merle', region: 'saltmarrow',
    onEnter: ['quest:merle:failed', 'set:merle_stayed'],
    text: [`Merle nods, and thanks you, and closes the area door. Through the kitchen window you watch her go back to the lamp-lit table and sit down and put her face in her hands.`],
    choices: [{ text: 'Back to the Row.', go: 'lr.gate' }],
  },
  'sq.merle.after': {
    title: 'Merle', region: 'saltmarrow',
    onEnter: [{ if: '!quest:merle:started', do: 'quest:merle' }],
    text: [
      `The tall house on the Row has its lamps lit, but the Company kept the gates shut on Fog Night, and the household was in the street when the fog came. The cook tells you at the area door. The mistress is in the Clear Rooms. The maid, Merle, is sitting in the kitchen, and has been since, and doesn't know where she is.`,
      `She looks up when you come in, polite, empty. You say her father's name. Nothing. You say Lowgate. Nothing.`,
    ],
    choices: [
      { text: 'Take her home to her father anyway. He knows what this is.', go: 'sq.merle.home2' },
      { text: 'Leave her where she\'s warm.', go: 'sq.merle.stays' },
    ],
  },
  'sq.merle.home2': {
    title: 'Merle', region: 'saltmarrow',
    onEnter: ['quest:merle:done', 'set:merle_home', 'set:merle_lost'],
    text: [`You put her on the barge with a label pinned to her shawl, like a parcel: *MERLE. DUNSTAN THE NET-MENDER, LOWGATE.* She smiles at the gulls all the way to the bend in the river. Dunstan will know what to do. Dunstan has done this before, from the other side.`],
    choices: [{ text: 'Back to the Row.', go: 'lr.gate' }],
  },

  'sq.cellar': {
    title: 'The Lamb\'s Cellar', region: 'lowgate',
    onEnter: [{ if: '!quest:cellar:started', do: 'quest:cellar' }],
    text: [
      `Hobb lifts the trap behind the bar without taking his eyes off his novel. "Mind the third step. And the rats. And the knocking. In that order." He turns a page. "Every night this week. Something wants in. I sympathise; it's a very good inn."`,
      `The Lamb's cellar is the old barge's hold: barrels on racks, water ankle-deep and rising. And from the far end, through the hull, slow and regular, *knock*. *Knock*. Then the rats come out from behind the barrels, a great many of them, all at once, as if driven.`,
    ],
    choices: [{ text: 'Fight them off.', combat: { enemies: ['rat_swarm', 'rat_swarm'], title: 'The Lamb\'s Cellar', win: 'sq.cellar.hull' } }],
  },
  'sq.cellar.hull': {
    title: 'The Knocking', region: 'lowgate',
    text: [
      `With the rats gone you can hear it properly. *Knock*. Under the waterline, outside the hull, something metal is swinging against the planks with the current. You find a loose board and prise it up, and black water wells in, and with it, on a rotten rope, a ship's bell, green with age, its clapper still knocking.`,
      `Painted on its shoulder, faint: *MARY TULLOW*.`,
    ],
    choices: [
      { text: 'Take it up to Hobb.', go: 'sq.cellar.hobb' },
      { text: 'Keep it.', go: 'lowgate.lamb', do: ['give:barge_bell', 'quest:cellar:done', 'note:You nail the board back down. The knocking stops. Hobb never asks.'] },
    ],
  },
  'sq.cellar.hobb': {
    title: 'The Mary Tullow', region: 'lowgate',
    onEnter: ['quest:cellar:done', 'rep:lowgate+1', 'set:hobb_bell'],
    text: [
      `Hobb puts down his novel. He takes off his spectacles. He holds the bell in both enormous hands.`,
      `"My father's barge," he says. "The *Mary*. Named for my mother. She went down under the Lamb when I was six; that is why the Lamb is here. Dad built it on the wreck so he'd never have to leave her. Romantic man. Terrible carpenter." He sets the bell on the bar. "Forty years it's been knocking. I took it for the pilings."`,
      `He hangs it over the bar that evening. Nobody's allowed to ring it but Hobb. Your rooms at the Lamb are free from now on, he says, and goes back to his novel, and doesn't turn a page for an hour.`,
    ],
    choices: [{ text: 'Back.', go: 'lowgate.lamb' }],
  },

  'sq.gull': {
    title: 'Dorrit', region: 'saltmarrow',
    onEnter: [{ if: '!quest:gull:started', do: 'quest:gull' }],
    text: [
      `Dorrit isn't behind the taps. She's on the end of the quay in the wind, looking out past the breakwater at the fog, with her one eye narrowed. When you come up she doesn't turn.`,
      `"Abel," she says. "My boy. Took the *Grey Gull* out after herring two days back, him and Fenn and old Sorley. Should've been in by dark." The fog sits a quarter-mile out, flat and white. "Nobody'll row into that, my duck. Not for herring-men."`,
      `"Abel Vane, Pip Fenn and Sorley Marsh," she says, as if you'd asked. "In case you need 'em."`,
    ],
    choices: [
      { text: 'Borrow a skiff and row out.', go: 'sq.gull.out' },
      { text: '"Not yet, Dorrit. I\'m sorry."', go: 'act2.start' },
    ],
  },
  'sq.gull.out': {
    title: 'Into the Fog', region: 'saltmarrow',
    text: [`You row out past the breakwater, and the city goes behind you, and then the fog closes. No sound. Not the gulls, not the oars. You keep forgetting which way the shore is. You keep forgetting why you came.`],
    choices: [
      { text: 'Say their names out loud, over and over, as you row. Abel Vane. Pip Fenn. Sorley Marsh.', check: { stat: 'nerve', dc: 11, pass: 'sq.gull.found', fail: 'sq.gull.lost' } },
      { text: 'Ring a ward-bell every ten strokes.', req: 'item:ward_bell', reqText: 'needs a ward-bell', go: 'sq.gull.found' },
    ],
  },
  'sq.gull.lost': {
    title: 'Into the Fog', region: 'saltmarrow',
    onEnter: ['hp:-6', 'day:+1'],
    text: [`You come to in the skiff, drifting, with the oars gone and your hands numb. It's morning. You've been rowing in circles all night. The breakwater is a hundred yards off. You paddle in with your hands, and try again another day.`],
    choices: [{ text: 'Back to the quay.', go: 'act2.start' }],
  },
  'sq.gull.found': {
    title: 'The Grey Gull', region: 'saltmarrow',
    onEnter: ['quest:gull:found'],
    text: [
      `A shape in the fog: a fishing boat, sail slack, drifting. The *Grey Gull*. Three men sit in her, perfectly still, nets in their laps, faces calm. And standing in the bow, taller than a man, made of the fog itself, is a thing with its arms around the mast as if it's holding the boat for itself.`,
    ],
    choices: [{ text: 'Board her.', combat: { enemies: ['fog_wight'], title: 'The Grey Gull', win: 'sq.gull.crew' } }],
  },
  'sq.gull.crew': {
    title: 'The Grey Gull', region: 'saltmarrow',
    text: [`The fog-wight comes apart over the side. The three men don't move. You crouch in front of the youngest, who has Dorrit's chin.`],
    choices: [
      { text: '"Abel Vane. Pip Fenn. Sorley Marsh. Your mother\'s waiting, Abel."', check: { stat: 'voice', dc: 11, pass: 'sq.gull.all', fail: 'sq.gull.one' } },
    ],
  },
  'sq.gull.all': {
    title: 'The Grey Gull', region: 'saltmarrow',
    onEnter: ['quest:gull:done', 'set:gull_all', 'give:salt_coat', 'rep:lowgate+1'],
    text: [
      `Abel blinks. Pip coughs. Old Sorley says "Herring?" in a puzzled voice, and looks at his empty nets. You row them all home on the morning tide.`,
      `Dorrit doesn't cry. She hits her son very hard on the arm, and then holds on to him in the middle of the quay for so long the fishwives start to make remarks. That night, at the Gull and Censer, nobody pays for anything, and your room is free for as long as you're in Saltmarrow. She gives you Abel's old salt-coat. "He'll not need it," she says. "He's not going out again. I've said, and when I've said, it's said."`,
    ],
    choices: [{ text: 'Back to the quay.', go: 'act2.start' }],
  },
  'sq.gull.one': {
    title: 'The Grey Gull', region: 'saltmarrow',
    onEnter: ['quest:gull:done', 'set:gull_one'],
    text: [
      `Abel wakes. Pip and Sorley don't; they smile at you politely and ask where they are, and when you tell them, they nod, and forget, and ask again.`,
      `You row them all home. Dorrit holds on to Abel in the middle of the quay. Then she goes and holds Pip Fenn's mother, and Sorley's wife, for a long time each. "Two out of three came back with their bodies," she tells you later, very evenly. "One came back with his name. On a fog night that's a fair catch. Thank you, my duck." Your room is free. She means it. It's still the worst thing you've seen her face do.`,
    ],
    choices: [{ text: 'Back to the quay.', go: 'act2.start' }],
  },

  'sq.hammer': {
    title: 'Gerrit', region: 'deepways',
    onEnter: [{ if: '!quest:hammer:started', do: 'quest:hammer' }],
    text: [
      `On the lowest tier of the Halls, at the edge of a pit of cooled slag, sits the youngest founder you've seen: a boy of fifteen, grey with dust, staring down into the slag. When you speak to him it takes him a minute to turn.`,
      `"I dropped my hammer," says Gerrit. "Mistress Brannoch will have my hide. 'Tis my first one. I was only going to fetch it." He looks down. "There be things in the slag now. I was biding till they went off." It's been three hundred and eleven years.`,
    ],
    choices: [
      { text: '"I\'ll fetch it."', go: 'sq.hammer.pit' },
      { text: 'Leave him waiting.', go: 'd3.halls' },
    ],
  },
  'sq.hammer.pit': {
    title: 'The Slag-pit', region: 'deepways',
    text: [`You climb down into the slag. It crunches like old snow. Halfway across, it moves.`],
    choices: [{ text: 'Fight.', combat: { enemies: ['slag_crawler', 'clay_moulder'], title: 'The Slag-pit', win: 'sq.hammer.back' } }],
  },
  'sq.hammer.back': {
    title: 'Gerrit', region: 'deepways',
    onEnter: ['quest:hammer:done', 'give:founder_hammer', S => { if (S.flags.founders_trust) RPG.api.give('quench_water', 3); }],
    text: [
      `The hammer is where he said, standing upright in the slag as if it were planted: a small casting-hammer, apprentice-sized, its head still bright.`,
      `Gerrit takes it in both hands and looks at it like you've handed him the sun. "She'll have my hide for this," he says happily. He runs up the tiers toward Ilke's forge, faster than anything you've seen move in the Halls. From down in the pit you hear Ilke's voice, creaky and astonished: "*Gerrit Hale. Where hast thou been?*"`,
      `Later, Ilke gives you a full-sized founder's hammer from her own rack. "He told me all," she says. "Take thou that. 'Tis truer than his."`,
    ],
    choices: [{ text: 'Climb back up.', go: 'd3.halls' }],
  },

  'sq.pudding': {
    title: 'The Dog Mid-Leap', region: 'canticle',
    text: [
      `In a side street off the Street of the Peal, a small brown dog hangs in the air, three feet off the cobbles, mid-leap, ears flying, after a ball that hangs in the air a little ahead of it. A boy in a red cap is on one knee where he threw it, laughing, frozen.`,
      `The dog's collar has a tin tag: PUDDING.`,
    ],
    choices: [
      { text: '"Pudding! Good dog!"', go: 'sq.pudding.leap' },
      { text: 'Leave them in the moment. It\'s a good one.', go: 'act4.start' },
    ],
  },
  'sq.pudding.leap': {
    title: 'The Dog Mid-Leap', region: 'canticle',
    onEnter: ['set:pudding_landed', 'xp:50', { if: 'with:wren', do: 'approve:wren+1' }, { if: 'with:mosk', do: 'approve:mosk+1' }, { if: 'with:pell', do: 'approve:pell+1' }],
    text: [
      `Pudding finishes the leap.`,
      `Three hundred and eleven years late, the dog catches the ball, lands, skids on the cobbles, and trots back to the boy with it, tail going. The boy, still laughing, takes it and throws it again, and this time it bounces off down the street the ordinary way, and the dog goes after it, and the boy goes after the dog, round the corner and out of sight.`,
      `You don't follow. You stand in the street for a while, in a drowned city, grinning like a fool.`,
      { if: 'party:wren', text: `Wren is grinning too, and wiping her eyes, and pretending she isn't.` },
    ],
    choices: [{ text: 'Back.', go: 'act4.start' }],
  },
});

RPG.addChoice('lowgate.gannet', { text: 'Show Gannet the copper badge from the Weir-mother.', if: ['flag:weir_badge', '!quest:hollin:started'], go: 'sq.hollin.gannet' });
RPG.addChoice('lowgate.lamb', { text: '"Hobb, what\'s that knocking under the floor?"', if: ['visited:lowgate.lamb.rumours', '!quest:cellar:done'], go: 'sq.cellar' });
RPG.scenes['lowgate.lamb'].choices.forEach(c => { if (c.rest) c.rest = Object.assign({}, c.rest, { cost: 3 }); });
RPG.addChoice('lowgate.lamb', { text: 'Take your free room.', if: 'flag:hobb_bell', rest: { cost: 0, text: 'Hobb\'s bell hangs over the bar. You sleep in the small room over the bilge, and nothing knocks.' } });
RPG.addChoice('lowgate.dunstan', { text: '"You look like you want to ask me something."', if: ['quest:forgotten_name:done', '!quest:merle:started', '!flag:act1_done'], go: 'sq.merle.ask' });
RPG.addChoice('lr.gate', { text: 'Ask after Lem Hollin\'s widow on the benches.', if: ['flag:weir_badge', '!quest:hollin=truth', '!quest:hollin:done'], go: 'sq.hollin.widow' });
RPG.addChoice('lr.gate', { text: 'Find the tall house where Dunstan\'s Merle is in service.', if: [{ any: ['quest:merle:active', { all: ['flag:dunstan', '!quest:merle:started'] }] }], go: 'sq.merle' });
RPG.addChoice('lr.gate', { text: 'Visit the Under-Director.', if: ['flag:crate=company', '!flag:dray_met_a2'], go: 'sq.dray.up' });
RPG.addChoice('lr.gate', { text: 'Someone familiar is sweeping the engine-hall floor.', if: [{ any: ['flag:crate=choir', 'flag:crate=reed', 'flag:crate=kept'] }, '!quest:ledger:done', '!item:bronze_ledger'], go: 'sq.dray.down' });
RPG.addChoice('lr.gate', { text: 'Decide what to do with Dray\'s ledger.', if: ['item:bronze_ledger', '!quest:ledger:done'], go: 'sq.dray.got' });
RPG.addChoice('act2.start', { text: 'Dorrit is standing alone at the end of the quay.', if: ['!quest:gull:done', '!flag:tally_done'], go: 'sq.gull' }, { end: true });
RPG.addChoice('a2.inn', { text: 'Take your room. Dorrit won\'t hear of payment.', if: { any: ['flag:gull_all', 'flag:gull_one'] }, rest: { cost: 0, text: 'Dorrit gives you the best room, the one with a window. You sleep to the sound of the harbour.' } });
RPG.addChoice('d3.halls', { text: 'A young founder sits alone by the slag-pit.', if: ['visited:d3.ilke', '!quest:hammer:done'], go: 'sq.hammer' });
RPG.addChoice('d3.seam', { text: 'Read Lem Hollin\'s letter aloud, in front of everyone.', if: ['item:hollin_letter', '!quest:hollin:done'], go: 'sq.hollin.seam' }, { before: 'Give the seam to the Choir' });
RPG.addChoice('act4.start', { text: 'A side street, where a dog hangs in the air.', if: '!flag:pudding_landed', go: 'sq.pudding' }, { before: 'Go to the Great Tower' });

// Varrow stood down at the seam: her seam-guards fight without her, and she isn't at the tower in Act IV.
const seamFightIdx = RPG.scenes['d3.seam.fight'].choices.findIndex(c => c.combat);
RPG.wrapEnemies('d3.seam.fight', seamFightIdx, (S, list) => S.flags.varrow_shamed ? list.map(e => e === 'varrow' ? 'seam_bravo' : e) : list);
const towerIdx = RPG.scenes['d4.stance.against'].choices.findIndex(c => c.combat);
RPG.wrapEnemies('d4.stance.against', towerIdx, (S, list) => S.flags.varrow_shamed ? list.map(e => e === 'varrow' ? 'seam_bravo' : e) : list);
// ...and the scene text should say so, instead of Varrow drawing her cutlass.
[['d3.seam.fight', 'Captain Varrow sighs'], ['d4.stance.against', 'Varrow draws her cutlass']].forEach(([id, frag]) => {
  const t = RPG.scenes[id].text;
  const i = t.findIndex(p => p && typeof p === 'object' && typeof p.text === 'string' && p.text.includes(frag));
  if (i < 0) { console.warn('side-quests: text not found', id); return; }
  t[i] = { if: 'flag:varrow_shamed', text: `Captain Varrow doesn't move from her cart. Her ledger is closed in her lap. It's her seam-guards who come forward, without her, because nobody has told them to stop.`, else: t[i] };
});
// The bronze ledger (kept, or given to the Choir or Sedgekin) helps argue for sharing the seam.
(() => {
  const ch = RPG.scenes['d3.seam'].choices.find(c => c.check && c.check.stat === 'voice');
  if (!ch) return;
  const orig = ch.check.bonus;
  ch.check.bonus = (S, api) => (typeof orig === 'function' ? orig(S, api) : (orig || 0)) + (S.flags.ledger_kept || S.flags.ledger_to ? 2 : 0) + (S.flags.hollin_read || S.flags.varrow_shamed ? 1 : 0);
})();
// The quay knows about the ledger: Fog Night on Lantern Row goes differently.
RPG.scenes['fog.lr1'].text.push({ if: 'flag:ledger_to=quay', text: `~The crowd at the gates has read Dray's ledger. Someone has chalked BELL-EATERS across the glass.` });

RPG.epilogueExtras = (RPG.epilogueExtras || []).concat([
  (S, ending) => S.flags.merle_home ? (S.flags.merle_lost ? 'Merle came home to Lowgate not knowing her own name. Dunstan taught it back to her, one letter at a time, the way you once taught it back to him.' : (ending === 'great_peal' ? 'Merle came home to Lowgate in time to help her father carry his nets onto the last barge.' : 'Merle came home to Lowgate. She mends nets beside her father now, and says his name to him every morning, just in case.')) : (S.flags.merle_stayed ? 'Merle stayed in Saltmarrow, under the lamps. She writes to her father every week.' : null),
  (S, ending) => S.quests.pike && S.quests.pike.status === 'done' ? (ending === 'great_peal' ? 'When Lowgate went down, Ysolde\'s pike went with it, into the open mere. It is presumably very large by now.' : 'Ysolde\'s pike still lives in the cistern under the toll-house, enormous and ungrateful.') : null,
  S => S.flags.varrow_shamed ? 'Captain Varrow resigned from the Lantern Company and went to work for Nan Hollin, who opened a chandlery on the quay with her widow\'s settlement. Varrow keeps the books. Nobody else trusts her to; Nan does.' : null,
  S => S.flags.ledger_to === 'quay' ? 'Dray\'s ledger was read aloud in every inn in the Fenmark. The bells it names are remembered now, each one, by number.' : null,
  S => S.flags.hobb_bell ? 'The Mary Tullow\'s bell hangs over the bar of the Brackish Lamb. Hobb rings it once at closing, and everyone stops talking.' : null,
  S => S.flags.gull_all ? 'Abel Vane never went out past the breakwater again. He took over the Gull and Censer, and is a worse landlord than his mother, and a happier one.' : null,
  S => S.quests.hammer && S.quests.hammer.status === 'done' ? 'Gerrit Hale, apprentice founder, came up into the light with his hammer in the end, and cast a bell for Lowgate. It is the smallest bell in the Fenmark, and the loudest.' : null,
  S => S.flags.pudding_landed ? 'Somewhere in Canticle, a boy and a dog called Pudding are still playing fetch.' : null,
]);
