/* EPILOGUE: "After the Bell". One playable day after any of the five Act IV endings.
   Entered from an ending scene (engine adds the choice). Sets flags.ending = the ending id and act 5.
   Where the day happens: great_peal -> the Lock, the Lowgate street in Saltmarrow; keepers_count -> the Great Tower in
   Canticle, where people come down to you; songmetal / long_hush / first_song -> Lowgate.
   Visits are each played once; the day ends at dusk with its own ending ('after_bell'). */
(() => {
  const E = S => S.flags.ending;
  const alive = id => S => !!S.comp[id] && !S.comp[id].dead && !S.comp[id].left;
  const dead = id => S => !!S.comp[id] && S.comp[id].dead;
  const is = (...ids) => S => ids.includes(E(S));
  const back = { text: 'Go on.', go: 'ep.hub' };
  const seenAll = S => ['ep.ysolde', 'ep.wren', 'ep.mosk', 'ep.pell', 'ep.lamb', 'ep.powers', 'ep.water'].filter(id => S.visited[id]).length;

  RPG.addActs([{ n: 5, title: 'Epilogue: After the Bell', status: 'playable', blurb: 'One day in the Fenmark after the ending: the people you helped, and the ones you failed.' }]);

  RPG.addEndings({
    after_bell: {
      title: 'Epilogue: After the Bell',
      epilogue: [S => `You made ${seenAll(S)} visit${seenAll(S) === 1 ? '' : 's'} on the day after. ${seenAll(S) >= 5 ? 'Most people would not have bothered. You did.' : 'There were others you could have seen. There is always one more.'}`,
        '~This is the end of the chronicle. Load a save from before the ringing chamber to choose another ending, and its own day after.'],
    },
  });

  RPG.plateMap = [
    [/^ep\.(start|hub)$/, S => ({ great_peal: 'quay', keepers_count: 'ringing' })[S.flags.ending] || 'walkways'],
    [/^ep\.lamb/, S => S.flags.ending === 'keepers_count' ? 'tower_stair' : 'inn'],
    [/^ep\.water/, S => S.flags.ending === 'keepers_count' ? 'canticle' : 'fen'],
    [/^ep\.dusk|^ep\.end/, S => S.flags.ending === 'keepers_count' ? 'ringing' : S.flags.ending === 'great_peal' ? 'quay' : 'tower_dusk'],
    [/^ep\./, S => S.flags.ending === 'keepers_count' ? 'tower_stair' : S.flags.ending === 'great_peal' ? 'quay' : 'walkways'],
  ].concat(RPG.plateMap || []);
  RPG.castMap = (RPG.castMap || []).concat([[/^ep\.ysolde/, ['ysolde']], [/^ep\.wren/, ['wren']], [/^ep\.mosk/, ['mosk']], [/^ep\.pell/, ['pell']]]);

  RPG.addScenes({
    'ep.start': {
      title: 'After the Bell',
      redirect: [{ if: S => S.visited['ep.hub'], go: 'ep.hub' }],
      text: [
        { if: is('great_peal'), text: `You wake in a room that smells of salt and new plaster, and for a moment you reach for the toll-house shutter that isn't there. Lowgate is under the mere. Its people live in Saltmarrow now, in a street by the harbour they have named the Lock. They nailed the old lock-sign over the end of it, crooked, the way it always hung.` },
        { if: is('songmetal'), text: `You wake to the hum of the lantern Tallis sent, and to Lowgate outside the shutter, every window lit though it is broad morning. Nobody puts their lamp out any more. Out on the fen, beyond the last lamp, the Quiet lies on the water like breath on glass.` },
        { if: is('long_hush'), text: `You wake in the toll-house and lie still, testing yourself. Your name. Ysolde's. The number seventy-seven. Good. Outside, Lowgate is very quiet and very green, and people are walking the planks slowly, as if they were learning them.` },
        { if: is('first_song'), text: `You wake in the toll-house to gulls and someone hammering, and the fen outside the shutter looking exactly as it always has, which is the strangest thing of all. Nothing sank. Nothing came up. Somewhere on the walkways a child is singing the hymn from last night, wrongly, very loud.` },
        { if: is('keepers_count'), text: `You do not sleep, exactly, any more. The ropes are in your hands; the weight of seventy-seven parishes is in your shoulders. But between one dusk and the next there is a day, and today there are footsteps on the tower stair. People have come down the founders' road to see you.` },
        `One day. Then dusk, as always. You have time to see some of them.`,
      ],
      choices: [{ text: 'Begin the day.', go: 'ep.hub', do: ['act:5', 'log:The day after the bell.'] }],
    },
    'ep.hub': {
      title: S => ({ great_peal: 'The Lock, Saltmarrow', keepers_count: 'The Great Tower', songmetal: 'Lowgate, by lamplight', long_hush: 'Lowgate, quiet', first_song: 'Lowgate, the morning after' })[E(S)] || 'The Day After',
      region: S => E(S) === 'keepers_count' ? 'canticle' : E(S) === 'great_peal' ? 'saltmarrow' : 'lowgate',
      text: [
        S => seenAll(S) === 0 ? `Where first?` : seenAll(S) >= 5 ? `The light is going long and gold. Not much of the day left.` : `The day goes on.`,
      ],
      choices: [
        { text: S => E(S) === 'keepers_count' ? 'Ysolde\'s footsteps on the stair.' : 'Go and see Ysolde.', go: 'ep.ysolde', if: S => !S.visited['ep.ysolde'] && !!S.flags.found_ysolde },
        { text: S => E(S) === 'keepers_count' ? 'Wren, swearing on the stair.' : 'Find Wren.', go: 'ep.wren', if: [alive('wren'), '!visited:ep.wren'] },
        { text: S => E(S) === 'keepers_count' ? 'Mosk, at the tower door, not knocking.' : 'Find Mosk.', go: 'ep.mosk', if: [alive('mosk'), '!visited:ep.mosk'] },
        { text: S => E(S) === 'keepers_count' ? 'Pell, with a basket.' : 'Find Pell.', go: 'ep.pell', if: [alive('pell'), '!visited:ep.pell'] },
        { text: S => E(S) === 'keepers_count' ? 'A letter from Hobb, carried down by a cantor.' : E(S) === 'great_peal' ? 'The new Brackish Lamb, two doors down.' : 'The Brackish Lamb.', go: 'ep.lamb', if: '!visited:ep.lamb' },
        { text: S => ({ great_peal: 'Up the hill to the cathedral.', songmetal: 'Lantern Row.', long_hush: 'The Saltings.', first_song: 'The jetty, where the boats are in from Saltmarrow.', keepers_count: 'Look down from the tower at the city.' })[E(S)], go: 'ep.powers', if: '!visited:ep.powers' },
        { text: 'Go down to the water, for the ones who aren\'t here.', go: 'ep.water', if: '!visited:ep.water' },
        { text: S => E(S) === 'keepers_count' ? 'Take up the ropes. It is nearly dusk.' : 'Climb up for the dusk.', go: 'ep.dusk', primary: true },
      ],
    },

    'ep.ysolde': {
      title: 'Ysolde',
      text: [
        { if: is('keepers_count'), text: `She comes up the last turn of the stair slowly, one hand on the wall, and stops in the doorway of the ringing chamber and looks at you with the ropes in your hands.` },
        { if: [is('great_peal'), 'flag:ysolde_with=reed'], text: `The Sedgekin brought her out of the fen the night before it went down. She lives on the Saltings now, in a stilt-house with a window on the gulls, and you find her counting them.` },
        { if: [is('great_peal'), 'flag:ysolde_with=self'], text: `She lives at the top of the Lock, with Dunstan next door. You find her on the roof, which she should not be on, looking at the place on the horizon where the toll-tower used to lean.` },
        { if: [is('great_peal'), { any: ['flag:ysolde_with=choir', 'flag:ysolde_with=company'] }], text: `She is in Saltmarrow still, where you left her. They let you in. They always let you in now; you rang the Peal.` },
        { if: [is('songmetal', 'long_hush', 'first_song'), 'flag:ysolde_with=self'], text: `She is in the toll-house kitchen, where she always was, with the tally-book open and a pencil behind her ear.` },
        { if: [is('songmetal', 'long_hush', 'first_song'), { not: 'flag:ysolde_with=self' }, { not: 'flag:ysolde_cloister=left' }], text: `They brought her home to Lowgate, after. She is on the bench outside the toll-house, in the sun, with the tally-book on her knee.` },
        { if: 'flag:ysolde_cloister=left', text: `She is still in the Quiet Cloister. She did not want to leave, the cantors say. You sit with her in the long white room and she listens to you breathe.` },
        { if: 'flag:ysolde_state=lucid', text: `"You're late," she says. Then: "Sit." You sit. She looks at you for a long time, the way she looks at the water before a count. "Well," she says at last, and that is all, and it is the most she has ever said.` },
        { if: 'flag:ysolde_state=fading', text: `She knows you today. You can see her decide to, the way she decides on a difficult count. "Apprentice," she says. "Did we get them all?" You tell her what you can. She nods along, and loses it somewhere in the middle, and finds it again at the end.` },
        { if: 'flag:ysolde_state=lost', text: `She doesn't know you. She is polite about it. She shows you the tally-book, very proudly, because it is the most important thing she owns, and runs her finger down the columns. Seventy-seven. Seventy-seven. Seventy-seven. You stay until she falls asleep.` },
        { if: is('long_hush'), text: `The Quiet took the edges off everyone. On her it seems to have taken only the worry. She hums while she counts. You never heard her hum before.` },
        { if: is('keepers_count'), text: `"Pencil," she says, and holds out her hand, and you laugh, and she doesn't, and then she does.` },
      ],
      choices: [back],
    },

    'ep.wren': {
      title: 'Wren',
      text: [
        { if: is('keepers_count'), text: `"Nine hundred steps," Wren says, collapsing on the top one. "Nine hundred, I counted. Ysolde'd be proud." She looks round the ringing chamber. "So this is it, is it? Your new place. Bit draughty."` },
        { if: is('great_peal'), text: `You find her on the harbour wall with her legs over the drop, looking out at where the fen went. "Forty foot of water over the Lamb now," she says. "I could dive it. Get Hobb's good tankards out." She doesn't move to.` },
        { if: is('songmetal'), text: `She has a lamp-stall on the walkway now, selling Company lanterns on commission. "Don't look at me like that, love. Somebody's got to, and better me than Dray."` },
        { if: is('long_hush'), text: `She is sitting on the jetty, very still, frowning at a coin. "I owed somebody money," she says when you sit down. "I know I did. Can't for the life of me remember who." She starts to laugh. "Best week of my life."` },
        { if: is('first_song'), text: `You find her teaching the hymn to a gang of quay kids, all wrong, with a verse about a bosun that was never in it.` },
        { if: 'flag:jory_free', text: `Jory is there too, sulking, because she has made him carry something. He nods at you. She punches his arm until he says thank you properly.` },
        { if: 'flag:wren_fate=betrayed', text: `Neither of you mentions Saltmarrow. Then she does. "I'd do it again, you know. For him." A pause. "I'd hate it again too."` },
        S => S.comp.wren && S.comp.wren.approval >= 6 ? `When you get up to go she says, not looking at you, "Same time tomorrow?" It is the nearest Wren Asholt has ever come to a promise.` : `When you go she lifts a hand without turning round. That's Wren.`,
      ],
      choices: [back],
    },
    'ep.mosk': {
      title: 'Mosk',
      text: [
        { if: is('keepers_count'), text: `Mosk does not come in. He stands in the doorway of the tower with a string of smoked eel over his shoulder, and you wait, and eventually he puts the eel down inside the door and steps back out.` },
        { if: is('great_peal'), text: `He is on the Saltings, standing at the edge of the new water where the fen used to be. He has been standing there, Asha says, since dawn.` },
        { if: is('songmetal'), text: `He's at the last lamp on the fen road, where the light runs out and the Quiet starts, mending a net in the exact edge of the glow.` },
        { if: is('long_hush', 'first_song'), text: `He's out in a punt on the fen, and when he sees you on the jetty he poles over without a word and holds the boat steady for you to get in.` },
        { if: 'flag:teodric_fate=dead', text: `He ties a knot in a reed, and gives it to you to hold. "Teo," he says. And then, after a long time: "Ye did what ye could. I know it."` },
        { if: { any: ['flag:teodric_fate=turned', 'flag:teodric_fate=stopped', 'flag:teodric_fate=stayed'] }, text: `"Teo says ye're to come for supper," he says. "He'll shout. Ye're to ignore it. It's how he says welcome."` },
        { if: is('great_peal'), text: `"Us was here before the bells," he says, looking at the water. "Us'll be here after this an' all." He doesn't sound as sure as he used to.` },
        { if: is('long_hush'), text: `"Fen's greener," he says. "Frogs is back." That is, for Mosk, a speech of great joy.` },
        S => S.comp.mosk && S.comp.mosk.approval >= 6 ? `When you part he ties one knot in his day-cord and shows it you. One for today. You understand that you're in it.` : `He nods when you go. One nod. It's enough.`,
      ],
      choices: [back],
    },
    'ep.pell': {
      title: 'Pell',
      text: [
        { if: is('keepers_count'), text: `Pell has brought bread, and a blanket, and a hand-bell she intends to leave with you "for company". "Bells forgive me," she says, looking at the ropes, "you look *awful*. When did you last eat?"` },
        { if: is('great_peal'), text: `The Choir rules Saltmarrow now. Pell wears the robe with a new kind of care, like something borrowed. "They want me to read the names at dusk," she says. "The new drowned. In order. Without missing one." She has her little book. It is full.` },
        { if: is('songmetal'), text: `Pell is at the Marrow-chapel, which has no bell any more, only a Company lamp on the altar. "I ring a hand-bell at dusk anyway," she says. "Habit. Nobody comes. Somebody might."` },
        { if: is('long_hush'), text: `Pell has forgotten most of the catechism. She seems lighter for it. "I remember the names," she says, touching her little book. "I wrote them down. I'm so glad I wrote them down."` },
        { if: is('first_song'), text: `Pell is trying to write the hymn down properly, all seven verses, so the Choir can't change it later. "They'll try," she says. "Bells forgive me, I'll fight them."` },
        S => S.comp.pell && S.comp.pell.approval >= 6 ? `She takes your hands before you go, and says the blessing, the real one, the one they don't teach novices: *As the bell is struck, so the soul is called; as the soul is called, so it is kept.* "That's the last line," she says. "Hesketh had it cut. I found it."` : `"Go well," she says, and means it, and goes back to her book.`,
      ],
      choices: [back],
    },

    'ep.lamb': {
      title: S => E(S) === 'keepers_count' ? 'A Letter from Hobb' : 'The Brackish Lamb',
      text: [
        { if: is('keepers_count'), text: `*To the Keeper, at the bottom of everything, by the kindness of the cantors,* says the outside. Inside, three pages in Hobb's enormous hand:` },
        { if: is('great_peal'), text: `Hobb has opened the Lamb again in a Saltmarrow cellar, with the old sign over the door and half the old regulars. It isn't the same. It's close.` },
        { if: is('songmetal', 'long_hush', 'first_song'), text: `The Lamb is full. Hobb sees you in the door and has your cup on the bar before you reach it.` },
        `"News, then, since you'll want it, and since nobody else tells it so well," Hobb begins, and does.`,
        { if: 'flag:pike_dead', text: `"The old pike in the lock-pool died, you'll remember. We had a wake. Gannet cried. He'll deny it."` },
        { if: { not: 'flag:pike_dead' }, text: `"The old pike's still in the lock-pool, fat as a bishop. Gannet feeds him. He'll deny that too."` },
        { if: 'flag:gibbet=reported', text: `"The Gibbet cutters were taken up by the river-wardens, after your word. Long Annet's in Saltmarrow gaol. She sends no regards."` },
        { if: 'flag:gibbet=talked', text: `"Long Annet's crew came up the river last month, all legal, hauling salt. Annet said to tell you *'struth, ye were right*. Make of that what you will."` },
        { if: 'flag:dunstan', text: `"Dunstan asks after you every day. Every day. He'd have come himself, only he had to tell me twice first."` },
        { if: 'visited:sq.merle.home', text: `"Merle came home, on the barge you paid. She and Dunstan sit by the fire of an evening and argue about what year it is."` },
        { if: 'flag:hollin_read', text: `"Nan Hollin got her letter read. She keeps it in her apron. Takes it out to show people."` },
        { if: is('long_hush'), text: `Hobb stops, and frowns into his cup. "There was a lot more," he says. "Before the Quiet. I had a story for every one of 'em." Then he shrugs, and grins. "I'll make up new ones."` },
        `"And that," Hobb says, "is the news, the whole of it, abridged, I may say, *severely*."`,
      ],
      choices: [back],
    },

    'ep.powers': {
      title: S => ({ great_peal: 'The Cathedral', songmetal: 'Lantern Row', long_hush: 'The Saltings', first_song: 'The Jetty', keepers_count: 'Canticle, from Above' })[E(S)] || 'The World',
      text: [
        { if: is('great_peal'), text: `The cathedral on the hill is full every dusk. The cantors sing the names of the new drowned, in order, and Mother Hesketh stands at the front with her eyes shut, mouthing every one. She sees you at the back. She inclines her head. It may be thanks. It may be the other thing.` },
        { if: [is('great_peal'), 'flag:corvin_beaten'], text: `Brother Corvin is on the door. "Mm," he says. "Peace." And lets you in.` },
        { if: is('songmetal'), text: `Lantern Row has never been brighter. Director Tallis receives you in an office full of humming light and offers you a contract: Keeper of Lamps, a salary, a pension. "You will note the generous terms," Tallis says. They are generous. That is the frightening part.` },
        { if: [is('songmetal'), 'flag:engine_broken'], text: `On your way out you pass the place where the old lantern-engine stood. They've built a bigger one.` },
        { if: is('long_hush'), text: `The Sedgekin are singing on the Saltings, as they did the night the Quiet came. Asha Dunmere walks you along the salt-pans. "Folk forgot their quarrels," she says. "Not all of 'em. Enough. Us has had worse weeks."` },
        { if: is('first_song'), text: `The barges are in from Saltmarrow: a Choir boat, a Company boat, a Sedgekin punt, all tied up at the same jetty, nobody shouting. Somebody has painted a line of the hymn on the mooring-post. You don't know who. You've a fair guess it was Pell.` },
        { if: is('keepers_count'), text: `From the top of the Great Tower you can see the whole of Canticle under its slowly falling water: the Street of the Peal, the Bishop's Gate, the cathedral steps. The streets are empty now. The citizens followed Anselm up into the light, and did not come back down. It's a good emptiness.` },
        { if: { any: ['flag:woken_baker', 'flag:woken_baker_truth'] }, text: `Someone has hung a loaf on a string in the Bishop's Gate, the way you would for luck. Marta Wells, of Canticle, who made good bread.` },
      ],
      choices: [back],
    },

    'ep.water': {
      title: 'The Water\'s Edge',
      text: [
        { if: is('keepers_count'), text: `You go down to where the black water laps the foot of the tower. It's lower than it was. Every dusk, a little lower.` },
        { if: { not: is('keepers_count') }, text: `You go down to the water alone, where the planks end and the reeds begin. It is very quiet. You say the names.` },
        { if: dead('wren'), text: `Wren Asholt, who laughed at the wrong moments.` },
        { if: dead('mosk'), text: `Mosk, who said every word like it cost a coin, and paid.` },
        { if: dead('pell'), text: `Sister Pell, who kept a count that wasn't bells. You have her little book. You add to it.` },
        { if: 'flag:teodric_fate=dead', text: `Teodric of the Ebb, born shouting at the tide.` },
        { if: 'flag:verger_dead', text: `The verger of Saint Orrin's, whose name you never learned.` },
        { if: 'flag:vell_named', text: `Aubrey Vell, choirmaster, who knew his own name at the end.` },
        { if: { not: 'flag:vell_named' }, text: `The choirmaster in the undercroft, whose name you never gave back.` },
        { if: 'flag:pike_dead', text: `And, because nobody else will, the pike.` },
        { if: is('great_peal'), text: `And all the ones under this water, from Lowgate and the parishes, more than Hesketh said. The Choir sings them. You say them too.` },
        `The water takes the names without a sound. That used to frighten you. Now it seems a kind of listening.`,
      ],
      choices: [back],
    },

    'ep.dusk': {
      title: 'Dusk',
      text: [
        { if: is('great_peal'), text: `You climb to the top of the Lock street, where the old lock-sign hangs crooked, and look out over the water where Lowgate was. And at dusk, under it, seventy-seven bells ring, bound and strong, for another age. You count them anyway. All of them. It's what you're for.` },
        { if: is('songmetal'), text: `At dusk the lamps come up all over the fen, one by one, humming. Under the water there's nothing to count any more. You climb the leaning toll-tower anyway and stand in the last light, and the lantern Tallis sent hums its question at your back.` },
        { if: is('long_hush'), text: `At dusk you climb the leaning toll-tower. The old women of Lowgate are already up there, as they are every evening now, though none of them could tell you why. They make room for you. You all stand and listen to nothing. It is a very good nothing.` },
        { if: is('first_song'), text: `At dusk the whole of Lowgate climbs to the high places, the tower, the roofs, the inn's crooked chimney, and sings the children's hymn out over the water. *Be still, be still, the water says, and I will keep your name.* Down in the mere, something very old listens, and sleeps.` },
        { if: is('keepers_count'), text: `At dusk the visitors go back up the founders' road, and you take the ropes. Seventy-seven. You feel each parish as it rings: Hythe, Saint Orrin's, Merrowby, all the rest. And far above, on a leaning tower in Lowgate, someone counts after you, and you feel it, like a hand on your shoulder.` },
        S => `${seenAll(S) >= 5 ? 'It was a good day. You saw nearly everyone.' : seenAll(S) >= 3 ? 'It was a good day, though there were people you didn\'t reach.' : 'It went too fast. Days do, after.'}`,
      ],
      choices: [{ text: 'Let the day end.', go: 'ep.end' }],
    },
    'ep.end': {
      title: 'After the Bell', ending: 'after_bell',
      text: [
        `And then it's tomorrow, and the day after that, and the count goes on, one dusk at a time, the way it always has. Somebody listening. That's all it ever needed.`,
      ],
      choices: [],
    },
  });
})();
