/* ACT I, part 3: the Drowned Chapel of Saint Orrin, Ysolde, and the end of the act. */
RPG.addEnemies({
  // Vell, when you have reached him with his own name: shorter fight, no healing.
  vell_named: Object.assign({}, RPG.enemies.hushed_choirmaster, {
    name: 'Choirmaster Vell (remembering)', hp: 105, resist: 15,
    moves: RPG.enemies.hushed_choirmaster.moves.filter(m => m.name !== 'Call the choir'),
  }),
});

function ysoldeState(S) { return S.day <= 6 ? 'lucid' : S.day <= 9 ? 'fading' : 'lost'; }
function fallerName(S) { const id = S.flags.fell; return id && RPG.companions[id] ? RPG.companions[id].name : 'someone'; }
RPG.addVars({ faller: S => fallerName(S), ysolde_count: S => S.flags.bells });

RPG.addScenes({
  'chapel.approach': {
    title: 'Saint Orrin\'s', region: 'fen',
    onFirst: [{ if: { any: ['quest:missing_warden=start', 'quest:missing_warden=lead', 'quest:missing_warden=boat'] }, do: 'quest:missing_warden:chapel' }],
    text: [
      { if: 'first', text: `It takes the best part of the day. The channels narrow; the reeds give way to dead willows standing in the water like the bones of a hand; and then the chapel is in front of you, closer and larger than you expected.` },
      `The Chapel of Saint Orrin went down with its parish in the Year of the Peal and never quite finished drowning. Its roof is a hump of green slates just above the water. The steeple stands up out of the middle of it, weed to the louvres. The rose window on the west gable is broken, a ring of black teeth at the waterline.`,
      { if: 'first', text: `Tied to the steeple by a neat bowline is Ysolde's punt. Her pole lies across the thwarts. In the bilge-water, her pencil.` },
      `It is very quiet. Not peaceful. *Quiet*, the way a room is quiet when everyone in it has stopped talking because you came in.`,
      { if: ['first', 'party:wren'], text: `"I hate this. Proper hate it," says Wren, conversationally.` },
      { if: ['first', 'party:mosk'], text: `Mosk has an arrow on the string. He hasn't drawn it. He's listening.` },
    ],
    choices: [
      { text: 'Climb in through the broken rose window.', if: '!flag:chapel_in', check: { stat: 'grace', dc: 8, pass: 'chapel.nave', fail: 'chapel.nave', failDo: ['hp:-4', 'note:You slip on the weed and go into the black water up to your neck. It is very, very cold.'] }, do: ['set:chapel_in'] },
      { text: 'Force the west door below the waterline.', if: '!flag:chapel_in', check: { stat: 'might', dc: 9, pass: 'chapel.nave', fail: 'chapel.nave', failDo: ['hp:-3', 'note:The door gives all at once and you go through it face first.'] }, do: ['set:chapel_in'] },
      { text: 'Let Wren show you the diver\'s way in.', if: ['!flag:chapel_in', 'party:wren'], go: 'chapel.nave', do: ['set:chapel_in', 'approve:wren+1'] },
      { text: 'Go back into the chapel.', if: 'flag:chapel_in', go: 'chapel.nave' },
      { text: 'Pole back to the landing.', go: 'fen.landing' },
    ],
  },
  'chapel.nave': {
    title: 'The Drowned Nave', region: 'fen',
    text: [
      { if: '!flag:nave_clear', text: [
        `Inside, the nave is a long room of black water, waist-deep, with the tops of the pews showing like the backs of animals. Grey light comes down from holes in the roof. At the far end the altar stands just clear of the water, and on it a lantern is burning: Ysolde's lantern, its shutter open, its flame quite steady, pointing *down*.`,
        `Between you and the altar, the choir stalls. And in the choir stalls, standing waist-deep in the water, facing the altar, are two figures in white surplices green with weed. Their mouths are open. They are singing. There is no sound at all.`,
        `As one, they turn their heads to look at you.`,
      ] },
      { if: 'flag:nave_clear', text: [
        `The drowned nave. Black water, the pew-backs, grey light falling through the roof. Ysolde's lantern burns on the altar.`,
        `To your right a spiral stair goes up into the steeple, its lower steps rotten. To your left, a low door into a side chapel lined with bones. Behind the altar, an iron grate in the floor, and stone steps going down into darker water.`,
      ] },
    ],
    choices: [
      { text: 'Fight the drowned choristers.', if: '!flag:nave_clear', combat: { enemies: ['drowned_chorister', 'drowned_chorister'], title: 'The Silent Choir', win: 'chapel.nave.clear', flee: 'chapel.approach' } },
      { text: 'Take Ysolde\'s lantern from the altar.', if: ['flag:nave_clear', '!flag:has_lantern'], go: 'chapel.lantern' },
      { text: 'Climb the steeple stair.', if: ['flag:nave_clear', '!flag:verger_dead'], go: 'chapel.stair' },
      { text: 'Climb to the belfry.', if: 'flag:verger_dead', go: 'chapel.belfry.after' },
      { text: 'Go into the bone chapel.', if: 'flag:nave_clear', go: 'chapel.ossuary' },
      { text: 'Go to the grate behind the altar.', if: 'flag:nave_clear', go: 'chapel.grate' },
      { text: 'Get out of here for now.', go: 'chapel.approach' },
    ],
  },
  'chapel.nave.clear': {
    title: 'The Drowned Nave', region: 'fen',
    text: [
      `The second chorister goes under and doesn't come up. For a moment the surface of the water is covered in floating sheets of music, then they sink too. The silence lifts a little, the way pressure leaves your ears when you come up from a dive.`,
      `You notice that the choristers were very young. Novices.`,
      { if: 'flag:knows_choir_boat', text: `~Four novices went in with the Choir boat, Wren said. Two here.` },
    ],
    onEnter: ['set:nave_clear'],
    choices: [{ text: 'Look around.', go: 'chapel.nave' }],
  },
  'chapel.lantern': {
    title: 'The Altar', region: 'fen',
    text: [
      `It's hers: the dent in the hood from when she dropped it off the tower, the burn on the handle. It has been burning for two days on oil enough for one night. When you lift it, the flame swings round and points, steadily, at the grate behind the altar.`,
      `Under it on the altar stone, scratched with something sharp, a row of tally marks: seventy-six of them, the last one gouged deep.`,
    ],
    onEnter: ['set:has_lantern', 'quest:missing_warden:deeper', 'xp:15'],
    choices: [{ text: 'Back.', go: 'chapel.nave' }],
  },

  'chapel.ossuary': {
    title: 'The Bone Chapel', region: 'fen',
    text: [
      `A side chapel, dry above a step, its walls built of skulls set in niches, hundreds of them. Under each one a name is painted in faded red. Most are only names. Some have a little bell painted beside them.`,
      { if: '!flag:ossuary_done', text: `In the middle of the floor, on a pedestal, a reliquary stands open and empty. Grey moths cover the ceiling so thickly it looks like fur. They are not moving. Yet.` },
      { if: 'flag:ossuary_done', text: `The moths are gone. The skulls look down at you, every one with a name.` },
    ],
    choices: [
      { text: 'Study the names and bells for a pattern.', if: '!flag:ossuary_done', check: { stat: 'wits', dc: 10, pass: 'chapel.ossuary.found', fail: 'chapel.ossuary.moths' } },
      { text: 'Read the names aloud, every one.', if: '!flag:named_ringers', check: { stat: 'voice', dc: 9, pass: 'chapel.ossuary.named', fail: 'chapel.ossuary.moths' } },
      { text: 'Back to the nave.', go: 'chapel.nave' },
    ],
  },
  'chapel.ossuary.moths': {
    title: 'The Bone Chapel', region: 'fen',
    text: [`The ceiling comes loose. The moths pour down in a grey slide, and wherever their dust settles, words go out of your head like lamps.`],
    choices: [{ text: 'Fight them off.', combat: { enemies: ['hushmoths', 'hushmoths'], title: 'The Bone Chapel', win: 'chapel.ossuary', flee: 'chapel.nave' } }],
  },
  'chapel.ossuary.found': {
    title: 'The Bone Chapel', region: 'fen',
    text: [
      `The painted bells aren't random. Seventy-seven of the skulls have them: the bell-ringers of Orrin's parish, who went down ringing. And one niche at the end, bigger than the others, has a bell painted beside it but no skull in it, and the name *ORRIN* above it.`,
      `Inside the empty niche, pushed to the back, someone has hidden a rosary of black beads green with weed. When you lift it, the moths on the ceiling shift, all together, and then lie still again.`,
    ],
    onEnter: ['set:ossuary_done', 'give:drowned_rosary', 'xp:30'],
    choices: [{ text: 'Back to the nave.', go: 'chapel.nave' }],
  },
  'chapel.ossuary.named': {
    title: 'The Bone Chapel', region: 'fen',
    text: [
      `You start at the door and read every name, aloud, in a clear voice, the way Ysolde taught you to read the count. *Aldis Fenn. Merrow the cooper. Little Hal. Agathe Sayer, ringer of the fourth.* It takes a long time.`,
      `Somewhere around the two hundredth name you realise the moths on the ceiling have gone. Every one. And the room feels, very slightly, warmer.`,
      `~You have the strange feeling that someone, somewhere below, heard you. On the pedestal where the reliquary stood, there is now a rosary of black beads, green with weed. You are fairly sure it wasn't there before.`,
    ],
    onEnter: ['set:named_ringers', 'set:ossuary_done', 'give:drowned_rosary', 'xp:40', { if: 'party:mosk', do: 'approve:mosk+1' }],
    choices: [{ text: 'Back to the nave.', go: 'chapel.nave' }],
  },

  'chapel.stair': {
    title: 'The Steeple Stair', region: 'fen',
    text: [
      `The stair spirals up inside the steeple wall. The lower steps are black and soft as cake; higher up they look sound. Above, faintly, something is moving: a heavy, regular step, back and forth, back and forth.`,
      { if: 'partysize>0', text: `There isn't room to go up two abreast.` },
    ],
    choices: [
      { text: 'Go up carefully, testing every step.', check: { stat: 'grace', dc: 9, pass: 'chapel.belfry', fail: 'chapel.stair.fail' } },
      { text: 'Throw a rope up over the beam and climb that.', req: 'item:rope', reqText: 'needs rope', go: 'chapel.belfry', do: ['note:Slow, but safe. The rope stays tied there for the way back.'] },
      { text: 'Back to the nave.', go: 'chapel.nave' },
    ],
  },
  'chapel.stair.fail': {
    title: 'The Steeple Stair', region: 'fen',
    redirect: [{ if: 'partysize=0', go: 'chapel.stair.selffall' }],
    onEnter: [S => { S.flags.fell = S.party[S.party.length - 1]; S.flags.absent = S.flags.fell; }],
    text: [
      `Halfway up, the stair gives way. Not under you: behind you. There is a crack like a gunshot and {faller} goes down through the rotten treads in an avalanche of wet timber, straight through the floor at the foot of the stair and into the flooded crypt beneath.`,
      `The water closes. Bubbles. Nothing else.`,
    ],
    choices: [
      { text: 'Throw down your rope.', req: 'item:rope', reqText: 'needs rope', go: 'chapel.stair.saved', do: ['note:The rope goes taut. You haul until your palms burn.'] },
      { text: 'Let Wren go down after Mosk. She\'s a diver.', if: ['flag:fell=mosk', 'party:wren'], go: 'chapel.stair.saved', do: ['approve:wren+1', 'approve:mosk+1', 'set:wren_saved_mosk'] },
      { text: 'Dive in after them.', check: { stat: 'might', dc: 10, pass: 'chapel.stair.saved', fail: 'chapel.stair.lost', failDo: ['hp:-6'] } },
      { text: 'Stay where you are. You can\'t help them by drowning.', go: 'chapel.stair.lost' },
    ],
  },
  'chapel.stair.saved': {
    title: 'The Steeple Stair', region: 'fen',
    text: [
      `{faller} comes up out of the black water coughing weed, gets an elbow over the broken floor, and is hauled out, streaming and alive.`,
      { if: 'flag:fell=wren', text: `"There's things down there," Wren says when she can talk. "Bodies. Choir robes. Something *big* moving about." She's shaking. "Ta. Don't you dare tell no one I said that."` },
      { if: 'flag:fell=mosk', text: `Mosk lies on his back on the stone and breathes for a while. Then he says, "Thank you," quite formally, and that is the end of the subject.` },
    ],
    onEnter: [S => { const id = S.flags.fell; delete S.flags.absent; if (id) RPG.api.approve(id, 2); }, 'set:stair_fixed'],
    choices: [{ text: 'Go on up, very carefully.', go: 'chapel.belfry' }],
  },
  'chapel.stair.lost': {
    title: 'The Steeple Stair', region: 'fen',
    text: [
      `You wait. You call. You lie on the broken floor and reach down into the cold until your arm is numb to the shoulder.`,
      `The black water lies flat. After a long time, a single bubble comes up, and then none.`,
      `{faller} is gone.`,
    ],
    onEnter: [S => { const id = S.flags.fell; delete S.flags.absent; if (id) { RPG.api.kill(id); S.flags['lost_' + id] = true; } }, 'set:stair_fixed'],
    choices: [{ text: 'Go on up. There is nothing else to do.', go: 'chapel.belfry' }],
  },
  'chapel.stair.selffall': {
    title: 'The Steeple Stair', region: 'fen',
    text: [`The stair gives way under you. You go down through rotten timber into black water, and come up gasping, cut, and furious, with a mouthful of weed. You climb out and try again, from the side, on the sound edges.`],
    onEnter: ['hp:-5', 'set:stair_fixed'],
    choices: [{ text: 'Climb.', go: 'chapel.belfry' }],
  },

  'chapel.belfry': {
    title: 'The Belfry', region: 'fen',
    redirect: [{ if: 'flag:verger_dead', go: 'chapel.belfry.after' }],
    text: [
      `The belfry is a stone room open on four sides to the fen, the louvres long gone. Saint Orrin's own small bell hangs from an oak beam in the middle, green and silent. Wind moves through. The whole Fenmark lies below, grey and silver, out to the line of the sea.`,
      `Walking slowly round the bell, the way a sexton walks round a churchyard at night, is a figure in a verger's gown. It is twice your height. It is drowned, swollen, white as tallow. In its hands is a bell-hammer as long as an oar, and from its belt hangs a great iron key shaped like a bell.`,
      `It stops. It turns. It lifts the hammer as if to ring the hour on you.`,
    ],
    choices: [
      { text: 'Fight the Verger.', combat: { enemies: ['verger'], title: 'The Verger', win: 'chapel.belfry.won', flee: 'chapel.nave', intro: 'The Verger raises the bell-hammer.' } },
      { text: 'Retreat down the stair.', go: 'chapel.nave' },
    ],
  },
  'chapel.belfry.won': {
    title: 'The Belfry', region: 'fen',
    text: [
      `The Verger goes down on its knees, then over, and the floor of the belfry shakes. Where it falls there is only a heap of sodden cloth, a great deal of water, and the key, and the maul.`,
      `Around its neck, on a string, a tag of slate: *Brother Absalom, verger, who kept the doors.* He had been keeping them for three hundred years.`,
    ],
    onEnter: ['set:verger_dead', 'quest:missing_warden:deeper', 'log:Killed the Verger of Saint Orrin\'s.'],
    choices: [{ text: 'Look around the belfry.', go: 'chapel.belfry.after' }],
  },
  'chapel.belfry.after': {
    title: 'The Belfry', region: 'fen',
    text: [
      `Wind, the fen below, and Saint Orrin's little bell hanging green and silent from its beam. The rope is long gone, but the clapper is still there.`,
      { if: 'flag:rang_orrin', text: `~It's still swinging a little from when you rang it.` },
    ],
    choices: [
      { text: 'Ring Orrin\'s bell.', if: '!flag:rang_orrin', go: 'chapel.belfry.ring' },
      { text: 'Back down to the nave.', go: 'chapel.nave' },
    ],
  },
  'chapel.belfry.ring': {
    title: 'The Belfry', region: 'fen',
    text: [
      `You take the clapper in both hands and swing it.`,
      `The sound is small and clear and astonishingly loud, after so much silence. It goes out over the fen like a thrown stone skipping. Somewhere below you, in the drowned dark under the chapel, something *stops*: a weight you hadn't noticed lifts from the stones.`,
      `Then from far, far below, very faint, an answer: one bell, cracked, ringing a single note back.`,
    ],
    onEnter: ['set:rang_orrin', 'xp:25'],
    choices: [{ text: 'Go down.', go: 'chapel.nave' }],
  },

  'chapel.grate': {
    title: 'The Undercroft Grate', region: 'fen',
    text: [
      `Behind the altar, an iron grate covers stone steps going down into water. A great lock holds it, shaped like a bell. Through the bars you can feel cold coming up, and with it a pressure on the ears like deep water. Somewhere down there something is being sung that can't be heard.`,
      { if: 'flag:has_lantern', text: `Ysolde's lantern flame points straight down the steps.` },
    ],
    choices: [
      { text: 'Unlock the grate with the belfry key and go down.', req: 'item:chapel_key', reqText: 'locked', go: 'chapel.undercroft' },
      { text: 'Back.', go: 'chapel.nave' },
    ],
  },
  'chapel.undercroft': {
    title: 'The Undercroft', region: 'fen',
    redirect: [{ if: 'flag:found_ysolde', go: 'chapel.undercroft.after' }],
    onFirst: ['quest:missing_warden:found'],
    text: [
      `The steps go down into knee-deep water and a long vaulted crypt. And at the end of the crypt, half-sunk in the floor where it fell three hundred years ago, there is a bell.`,
      `It's enormous, taller than a house, bronze gone black-green. A crack runs up its side from lip to shoulder, and someone has jammed iron wedges into the crack, many of them, hammered in neatly in a row. The seventy-sixth bell.`,
      `Ysolde is chained to it.`,
      `She sits in the water with her back against the bronze, wrists bound to a ring in its shoulder. Her eyes are open. Her lips are moving. She's counting.`,
      `In front of her, with his back to you, a man in a sodden choirmaster's robe is conducting. His baton rises and falls. Before him, in two rows, stand drowned novices in white, mouths wide. ${''}The silence they are making presses on your eardrums until they ache.`,
      `The choirmaster's baton stops. He turns. His face is ordinary, middle-aged, kind. His eyes are completely empty.`,
      `"Late," he says. "Late, late, so very late. *We've almost finished shortening it.*"`,
    ],
    choices: [
      { text: '"Choirmaster Vell. That\'s your name. Remember it."', if: { any: ['flag:knows_choir_boat', 'flag:knows_choir_order', 'flag:named_ringers'] }, check: { stat: 'voice', dc: 11, bonus: S => S.flags.named_ringers ? 2 : 0, pass: 'chapel.vell.named', fail: 'chapel.vell.fight' } },
      { text: '"Whose order? Who told you to shorten the toll?"', once: true, go: 'chapel.vell.order' },
      { text: 'Attack him before the choir can close ranks.', go: 'chapel.vell.fight' },
    ],
  },
  'chapel.undercroft.after': {
    title: 'The Undercroft', region: 'fen',
    text: [
      `The crypt is empty now. Knee-deep water, the long vault, and at the end of it the seventy-sixth bell, half-sunk and black-green, with the crack up its side where the wedges were.`,
      { if: 'flag:clapper=left', text: `Its clapper still hangs inside. Now and then, when the water stirs, it touches the bronze, and the bell makes a sound too low to hear. You feel it in your teeth.` },
      { if: 'flag:clapper=taken', text: `Its mouth is empty. Without the clapper it's only a shape, a very large and very patient one.` },
      `The ring where Ysolde was chained is still bolted to its shoulder. Nobody has come down here since you did. Nobody, you think, will.`,
    ],
    choices: [{ text: 'Go back up to the nave.', go: 'chapel.nave' }],
  },
  'chapel.vell.order': {
    title: 'The Undercroft', region: 'fen',
    text: [
      `The choirmaster smiles as if you've asked a clever child's question. "The Precentor's. Who else? *What is not rung cannot be forgotten*, you see. Hush, hush. The less we ring, the less there is to lose." He gestures at the bell with his baton. "Three more wedges. Three more. Then this one's done, and on we go to the next. *Amen, amen.*"`,
      `Behind him, Ysolde's lips are moving. You catch it: *seventy-four... seventy-three...*`,
    ],
    onEnter: ['set:knows_choir_order'],
    choices: [
      { text: '"Choirmaster Vell. That\'s your name. Remember it."', check: { stat: 'voice', dc: 11, bonus: S => S.flags.named_ringers ? 2 : 0, pass: 'chapel.vell.named', fail: 'chapel.vell.fight' } },
      { text: 'Attack.', go: 'chapel.vell.fight' },
    ],
  },
  'chapel.vell.named': {
    title: 'The Undercroft', region: 'fen',
    text: [
      `He flinches. The baton wavers. "Vell," he says. "Aubrey Vell. I had a... there was a garden. I had a dog. A brown dog." His face crumples. Behind him the drowned novices sway and their silence falters; two of them sink slowly into the water like people lying down to sleep.`,
      `"I can't stop," says Aubrey Vell, in a voice that is suddenly his own, and terrified. "It isn't me any more. It's the quiet. It's inside. Please—"`,
      `And then his eyes empty again, and the baton comes up.`,
    ],
    onEnter: ['set:vell_named', 'xp:40'],
    choices: [{ text: 'Fight him. Quickly.', combat: { enemies: ['vell_named'], title: 'Aubrey Vell', win: 'chapel.vell.won', lose: 'chapel.vell.lost', noFlee: true } }],
  },
  'chapel.vell.fight': {
    title: 'The Undercroft', region: 'fen',
    text: [
      `The choirmaster lifts his baton and the drowned novices turn toward you as one.`,
      { if: 'flag:rang_orrin', text: `~One of them is slow. Since the little bell rang above, it keeps turning its head toward the ceiling, as if trying to hear something.` },
    ],
    choices: [{ text: 'Fight.', combat: { enemies: S => S.flags.rang_orrin ? ['hushed_choirmaster', 'drowned_chorister'] : ['hushed_choirmaster', 'drowned_chorister', 'drowned_chorister'], title: 'The Hushed Choir', win: 'chapel.vell.won', lose: 'chapel.vell.lost', noFlee: true } }],
  },
  'chapel.vell.lost': {
    title: 'The Undercroft', region: 'fen',
    text: [
      `You go down in the black water and the silence closes over you like a lid. You forget, for a while, which way is up. You forget the word for *up*.`,
      `Then hands: someone hauling you by the collar, up the steps, into grey air, onto the cold altar stone. You are alive. You do not know how long you've been gone. Below, the silence goes on.`,
    ],
    onEnter: ['day:+1'],
    choices: [{ text: 'Get up. Go back down.', go: 'chapel.nave' }],
  },
  'chapel.vell.won': {
    title: 'The Undercroft', region: 'fen',
    text: [
      `Choirmaster Vell falls backwards into the water with his arms out, like a man falling into bed. The last novices go down with him. For a long moment there is no sound at all.`,
      `Then the drip of water. Your own breathing. And Ysolde's voice, cracked and small, still counting.`,
      { if: 'flag:vell_named', text: `~Before he went under, you think he said *thank you*. You think he said it with his own voice.` },
    ],
    onEnter: [S => { S.flags.ysolde_state = ysoldeState(S); S.flags.found_day = S.day; }, 'set:found_ysolde', 'log:Freed Ysolde from the undercroft of Saint Orrin\'s.'],
    choices: [{ text: 'Go to Ysolde.', go: 'chapel.ysolde' }],
  },
  'chapel.ysolde': {
    title: 'Ysolde', region: 'fen',
    text: [
      `You break the chain from the ring with the verger's maul, or your gate-bar, or your bare hands; afterwards you can't remember which. Ysolde's wrists are raw. She is so cold.`,
      { if: 'flag:ysolde_state=lucid', text: [
        `She looks at you. It takes a moment, and then her face fills up.`,
        `"{name}," she says. "I told you not to follow me." And she grips your hand so hard it hurts. "Good. Good. Listen. Three things. One: it's not failing. The bells aren't failing. Someone's *unstringing* them. On purpose. Him, and whoever sent him. Two: the bronze, someone's selling the bronze. Three—" She stops, breathing hard. "Three. I had three. My head's full of fog. I keep dropping the numbers. Take the book."`,
      ] },
      { if: 'flag:ysolde_state=fading', text: [
        `She looks at you for a long time. "I know you," she says. "I know you. You're... the pencil. You hold the pencil." She smiles, very relieved, as if that settles it.`,
        `"There was a man," she says. "With wedges. Don't let him... don't let them... one, two..." She loses it, and finds it, and loses it again. Then she pushes the waxed bundle against your chest. "The book. Keep it. Count."`,
      ] },
      { if: 'flag:ysolde_state=lost', text: [
        `She looks at you politely, the way you'd look at a stranger who has done you a kindness on the road.`,
        `"Thank you," she says. "I'm sorry. I don't... have we met?" She looks down at the waxed bundle in her lap as if it belongs to someone else. "Is this yours? I think I was keeping it for someone."`,
        `It takes you a while to be able to answer her.`,
      ] },
    ],
    onEnter: ['give:tally_book', 'quest:missing_warden:choose', 'xp:60'],
    choices: [{ text: 'Look at the cracked bell.', go: 'chapel.clapper' }],
  },
  'chapel.clapper': {
    title: 'The Seventy-Sixth Bell', region: 'fen',
    text: [
      `The wedges have worked the crack open a finger's width. You lever them out one by one with the gate-bar until the bronze groans and settles. It won't mend. But inside the bell, hanging from its staple, is the clapper, an iron tongue as long as your arm. It's cracked too, but it moves when you touch it, eagerly, like a dog.`,
      { if: 'flag:ysolde_state=lucid', text: `"Leave it," says Ysolde behind you. "Let it ring, if it still can. One more night is one more night. That's arithmetic." Then, more quietly: "Or take it. They're afraid of it, the quiet things. I saw. I counted them flinch."` },
      `You could prise it loose and take it with you. Or leave it in the bell, where it might still ring.`,
    ],
    choices: [
      { text: 'Take the clapper.', go: 'chapel.out', do: ['give:clapper', 'learn:toll_strike', 'set:clapper=taken', 'log:Took the clapper of the seventy-sixth bell.'] },
      { text: 'Leave it in the bell.', go: 'chapel.out', do: ['set:clapper=left', 'xp:30', 'log:Left the clapper in the seventy-sixth bell.'] },
    ],
  },
  'chapel.out': {
    title: 'Out of the Water', region: 'fen',
    text: [
      `You carry Ysolde up the steps and out through the nave between the empty choir stalls, and put her in the boat wrapped in every coat you have. She weighs nothing.`,
      `It's evening when you come out under the steeple. The fen is going grey. You pole back toward the landing, and for once nothing comes out of the reeds at you, as if the whole fen is holding its breath to see what you'll do.`,
      `At dusk the bells begin under the water. You count with Ysolde's lips moving beside you.`,
      { if: 'flag:clapper=left', text: `And when they reach seventy-five, there is another: cracked, and sweet, and late. Seventy-six. Ysolde laughs out loud.` },
      { if: 'flag:clapper=taken', text: `They stop at {bells}. In your pack the clapper shivers once, as if it wanted to answer.` },
      `At the landing you will have to decide who to trust with her.`,
    ],
    onEnter: [{ if: 'flag:clapper=left', do: ['add:bells+1'] }],
    choices: [{ text: 'Come into the landing.', go: 'fen.ysolde_choice' }],
  },
  'fen.ysolde_choice': {
    title: 'Who Keeps Ysolde', region: 'fen',
    text: [
      `Ysolde sleeps in the bottom of the boat, a hand under her cheek like a child.`,
      `The Choir's bell-rooms in Saltmarrow ring over the afflicted day and night; Sister Pell would take her there gladly. The Sedgekin would take her into the Reedwife Circle and let the fog have her gently, with fish soup and singing. Captain Varrow's barge is going to Saltmarrow in the morning, and the Company's physicians have their humming lanterns. Or you could take her home.`,
      { if: 'item:vell_hymnal', text: `~In your pack, the choirmaster's hymnal: *By order of the Precentor, the toll is to be shortened.* The Precentor rules the cathedral where the bell-rooms are.` },
      { if: ['flag:suspect_lantern', 'quest:drays_crate:done'], text: `~You know now what the Company's lanterns burn.` },
      { if: 'flag:ysolde_state=lucid', text: `When you say it aloud, Ysolde opens her eyes. "Not the Choir," she says. "Not till I know whose order it was. Not the Company either. Take me home, {name}. I want to count from my own tower. Seventy-seven steps up. I know every one." Then she sleeps again. It is your decision, still.` },
      { if: 'party:mosk', text: `Mosk says, "My people'll be kind to her." Nothing more.` },
      { if: 'party:wren', text: `Wren says, "The Company lantern works. Whatever it costs. I've seen it with my own eyes, I have." She doesn't look at you.` },
    ],
    choices: [
      { text: 'Send her with Sister Pell to the Choir\'s bell-rooms.', go: 'act1.finale', do: ['set:ysolde_with=choir', 'rep:choir+2', { if: 'party:mosk', do: 'approve:mosk-1' }] },
      { text: 'Leave her with the Sedgekin at the Reedwife Circle.', go: 'act1.finale', do: ['set:ysolde_with=reed', 'rep:reed+2', { if: 'party:mosk', do: 'approve:mosk+2' }, { if: 'party:wren', do: 'approve:wren-1' }] },
      { text: 'Put her on the Patience for the Company physicians.', go: 'act1.finale', do: ['set:ysolde_with=company', 'rep:company+2', { if: 'party:mosk', do: 'approve:mosk-2' }, { if: 'party:wren', do: 'approve:wren+1' }] },
      { text: 'Take her home to the toll-house.', go: 'act1.finale', do: ['set:ysolde_with=self', 'rep:lowgate+1', { if: 'flag:ysolde_state=lucid', do: 'xp:20' }] },
    ],
  },
  'act1.finale': {
    title: 'Dusk at Lowgate', region: 'lowgate',
    onFirst: ['day:+1', 'quest:missing_warden:done', 'set:act1_done', { if: { any: ['flag:knows_choir_order', 'item:vell_hymnal'] }, do: 'quest:tally_secret' }, 'xp:50', 'log:Brought Ysolde out of the fen. The fog reached Lowgate.'],
    text: [
      { if: 'flag:ysolde_with=choir', text: `Sister Pell takes Ysolde away on the morning barge to Saltmarrow, sitting with her in the stern and ringing the little hand-bell under her breath. Ysolde waves to you from the river like someone going on holiday.` },
      { if: 'flag:ysolde_with=reed', text: `You leave Ysolde at the Reedwife Circle by the fire, wrapped in fish-skin blankets. The old weaver is already teaching her a counting song. When you go, Ysolde is singing along, and has forgotten you are leaving.` },
      { if: 'flag:ysolde_with=company', text: `Captain Varrow has Ysolde carried aboard the *Patience* on a stretcher, with a small humming lantern set by her head. In its clear light Ysolde's face is calm and sharp and entirely herself. "Go on," she tells you. "I'm in good hands. Expensive ones. Count for me." The lantern-curl is smaller by the time the barge rounds the bend.` },
      { if: 'flag:ysolde_with=self', text: `You bring Ysolde home to the toll-house and put her in her own chair by her own stove. She looks around at the gate-chains and the tide tables and says, "Oh," very softly, as if someone has handed her back something she dropped.` },
      `And that evening, the fog comes up the river to Lowgate.`,
      `It isn't like weather. It comes in a low white wall at the speed of a walking man, and where it touches the stilts the sound goes out of the water. People stand on their walkways and watch it. Somebody's dog starts barking, and then stops, and looks confused.`,
      `You climb the toll-tower at dusk. ${''}`,
      { if: 'flag:ysolde_with=self', text: `Ysolde climbs it with you, slowly, one hand on your shoulder. You count together.` },
      { if: { not: 'flag:ysolde_with=self' }, text: `You count alone.` },
      `{bells}.`,
      { if: 'flag:dunstan=choir', text: `Down below, through the fog, you can hear the chapel hand-bell ringing over Dunstan's house, small and stubborn.` },
      { if: 'flag:dunstan=company', text: `Down below, one window glows warm and clear through the fog: Dunstan's memory-lantern. Everything around it is grey.` },
      { if: 'flag:dunstan=reed', text: `Down below, someone is saying a name, over and over, into the fog. *Merle. Merle. Merle.*` },
      { if: 'flag:dunstan=self', text: `Down below, Dunstan's lamp is lit, and you know he is reading.` },
      `Whoever is unstringing the bells is not here. They are in Saltmarrow, where the river meets the sea, with the Precentor's Choir and the Lantern Company's counting-houses. In the morning, you'll have to go.`,
    ],
    choices: [{ text: 'Go down into the village.', go: 'lowgate.square' }],
  },
  'lowgate.departure': {
    title: 'Leaving Lowgate', region: 'lowgate',
    text: [
      `At the end of the walkway the fog stands like a wall. Beyond it, the river road to Saltmarrow.`,
      { if: ['party:wren', { any: ['approve:wren>=1', 'flag:paid_wren_debt'] }], text: `Wren is waiting at the end of the jetty with her skiff loaded. "Saltmarrow," she says. "I owe someone there a favour. Rather pay it with you watching my back, count kid."` },
      { if: ['party:wren', 'approve:wren<1', '!flag:paid_wren_debt'], text: `Wren is waiting at the end of the jetty, but she's sitting on her diving bell, not in her skiff. "I'm off to Saltmarrow," she says. "On my own. Nothing personal, love. Got a thing to sort and you'd only ask questions." She's gone by noon.` },
      { if: ['party:mosk', 'approve:mosk>=1', { not: 'flag:ysolde_with=company' }], text: `Mosk is there too, with his bow and a bundle of smoked fish. "Aunt says somebody from the fen ought see what the city does," he says. "That's me."` },
      { if: ['party:mosk', { any: ['approve:mosk<1', 'flag:ysolde_with=company'] }], text: `Mosk walks with you to the end of the walkway and then stops. "No further," he says. "Fen needs its people now. Hope ye find what you'm looking for. Hope it's what ye want." He goes back into the fog without looking round.` },
      { if: 'partysize=0', text: `There is no one with you. There's the river, and the fog, and the tally-book in your pack.` },
      `Behind you the bells of Lowgate's chapel are ringing in the fog. Ahead, two days down the river, is the sea.`,
    ],
    choices: [
      { text: 'Go. Into the fog, toward Saltmarrow.', go: 'act1.end', primary: true, do: [
        { if: ['party:wren', 'approve:wren<1', '!flag:paid_wren_debt'], do: ['leave:wren', 'set:wren_left_act1'] },
        { if: ['party:mosk', { any: ['approve:mosk<1', 'flag:ysolde_with=company'] }], do: ['leave:mosk', 'set:mosk_stayed_act1'] },
      ] },
      { text: 'Not yet. There\'s unfinished business here.', go: 'lowgate.square' },
    ],
  },
  'act1.end': {
    title: 'End of Act I', region: 'lowgate',
    onFirst: ['act:2', 'day:+2', 'region:saltmarrow', 'log:Left Lowgate for Saltmarrow.'],
    text: [
      `*The Seventy-Sixth Bell* ends here.`,
      S => {
        const f = S.flags, out = [];
        out.push(`You found Ysolde on day ${f.found_day}${f.ysolde_state === 'lucid' ? ', in time' : f.ysolde_state === 'fading' ? ', almost too late' : ', too late for her to know you'}. She is now ${({ choir: 'in the Choir\'s bell-rooms in Saltmarrow', reed: 'with the Sedgekin at the Reedwife Circle', company: 'in the care of the Lantern Company\'s physicians', self: 'at home in the toll-house' })[f.ysolde_with] || 'somewhere'}.`);
        if (f.crate) out.push(`Dray's crate of bell-bronze went ${({ company: 'to the Company, as promised', choir: 'to Sister Pell, and from her to the Precentor', reed: 'to the bottom of the fen', kept: 'into your own pack' })[f.crate]}.`);
        if (f.gibbet) out.push(`On Gibbet Island, ${({ fought: 'you drove the smugglers off the bell of Hythe', talked: 'you talked the smugglers out of cutting the bell of Hythe', reported: 'you sent the Company, and the Company kept sawing' })[f.gibbet]}.`);
        if (f.dunstan) out.push(`Dunstan remembers Merle's name, ${({ choir: 'through Pell\'s bell', reed: 'through a reed knot', company: 'by the light of a burning bell', self: 'through her own letters' })[f.dunstan]}.`);
        ['wren', 'mosk'].forEach(id => { const c = S.comp[id]; if (!c) return; const n = RPG.companions[id].name; out.push(c.dead ? `${n} died in the chapel.` : S.party.includes(id) ? `${n} is with you.` : `${n} went their own way.`); });
        if (f.clapper) out.push(f.clapper === 'taken' ? 'The clapper of the seventy-sixth bell is in your pack.' : 'The seventy-sixth bell rang once more because you left it its voice.');
        return out.join('\n\n');
      },
      `Each of these will matter in Saltmarrow.`,
    ],
    choices: [{ text: 'Go on to Act II.', go: 'act2.start', primary: true }],
  },
});
