/* ACT II: Fog Night, the tally-book, Bellfounders' Lane, and the end of the act. */
RPG.addScenes({
  'a2.fog.eve': {
    title: 'The Fog Comes In', region: 'saltmarrow',
    onEnter: ['set:fog_started', 'quest:tally_secret:fog', 'log:Fog Night.'],
    text: [
      `You come down onto the quay at dusk and the bells under the estuary have barely started when the harbour-master's red lantern goes out.`,
      `Not out. *Under.* The fog has come over the breakwater like a wave over a sea-wall, white and slow and without a sound, and the lantern is somewhere inside it.`,
      `Then every bell on every door on the quay starts ringing at once, and up on the hill the Saltmarrow Peal begins: all twelve, over and over, not a hymn, just noise, as loud as they can make it. People are running. The fog walks.`,
      `You can't be everywhere. On Cathedral Hill the Choir is ringing, and the Ebb is somewhere in the fog. On Lantern Row the Company has shut its glass gates, and half the quay is pressed against them. Out on the Saltings, nobody is running at all.`,
      { if: 'flag:a2_ebb_pact', text: `~Teodric said to meet the Ebb at the foot of the hill when the wall went white. The wall is white.` },
    ],
    choices: [
      { text: 'Cathedral Hill.', go: 'fog.cath1', do: ['set:district_saved=cathedral'] },
      { text: 'Lantern Row.', go: 'fog.lr1', do: ['set:district_saved=lantern'] },
      { text: 'The Saltings.', go: 'fog.salt1', do: ['set:district_saved=saltings'] },
    ],
  },

  'fog.cath1': {
    title: 'Fog Night: the Hill', region: 'saltmarrow',
    text: [
      `You go up the alleys at a run. The fog is thick as milk. The bells are so loud on the hill that you feel them in your teeth, and still, between the strokes, there are moments of perfect silence where you lose your footing and can't remember which way is up.`,
      `People come out of the fog walking slowly, arms out, faces calm. Hushed. They don't want to hurt you. They want to hold you until you're quiet too. Behind them something taller moves, made of the fog itself.`,
    ],
    choices: [{ text: 'Fight through.', combat: { enemies: ['the_hushed', 'the_hushed', 'fog_wight'], title: 'Fog Night: the Hill', win: 'fog.cath2', lose: 'a2.fog.morning', loseDo: ['set:fog_failed'] } }],
  },
  'fog.cath2': {
    title: 'Fog Night: the Tower', region: 'saltmarrow',
    text: [
      `At the foot of the crossing tower the cathedral close is full of bell-guards fighting things you can't see properly. The Peal hammers overhead. And in the undercroft door at the tower's base, there's firelight: the Ebb are in the timber store under the bell-frame, with pitch and torches.`,
      `Teodric is in the doorway with his gutting-blade, holding it.`,
      { if: 'flag:a2_ebb_pact', text: `He sees you and grins through the smoke. "Counter! Just in time. Hold that door."` },
      { if: 'flag:teodric_wavered', text: `"She's ringin'," he shouts at you. "Listen to it! That ent no hymn! That's the Peal startin'!" It isn't. You think it isn't. It's just noise.` },
      { if: 'party:mosk', text: `Mosk is already moving toward his brother.` },
    ],
    choices: [
      { text: '"Teo, that\'s not the Peal. That\'s fear. Put the torch down."', check: { stat: 'voice', dc: 12, bonus: S => (S.party.includes('mosk') ? 3 : 0) + (S.flags.teodric_wavered ? 2 : 0) + (S.flags.teodric_grief ? 2 : 0), pass: 'fog.cath.talked', fail: 'fog.cath.fight' } },
      { text: 'Stop him by force.', go: 'fog.cath.fight' },
      { text: 'Hold the door for the Ebb.', go: 'fog.cath.helped' },
    ],
  },
  'fog.cath.fight': {
    title: 'Fog Night: the Tower', region: 'saltmarrow',
    text: [`Teodric swears and comes at you out of the smoke.`],
    choices: [{ text: 'Fight him.', combat: { enemies: ['teodric', 'ebb_raider'], title: 'Teodric', win: 'fog.cath.won', lose: 'fog.cath.helped', noFlee: true } }],
  },
  'fog.cath.won': {
    title: 'Fog Night: the Tower', region: 'saltmarrow',
    text: [
      `Teodric goes down in the doorway. The Ebb break and scatter into the fog. Bell-guards come running with buckets for the timber store, and two of them have chains, and they look at Teodric on the ground.`,
      { if: 'party:mosk', text: `Mosk stands over his brother, and looks at the bell-guards, and they decide to look somewhere else.` },
    ],
    choices: [
      { text: 'Drag Teodric away into the fog and take him home to Asha.', go: 'fog.cath.end', do: ['set:teodric_fate=stopped', 'rep:reed+1', { if: 'with:mosk', do: 'approve:mosk+3' }] },
      { text: 'Give him to the bell-guards.', if: '!party:mosk', go: 'fog.cath.end', do: ['set:teodric_fate=dead', 'rep:choir+2', 'rep:reed-3', 'log:Gave Teodric of the Ebb to the bell-guards.'] },
    ],
  },
  'fog.cath.talked': {
    title: 'Fog Night: the Tower', region: 'saltmarrow',
    text: [
      `You say it, and you keep saying it over the bells, and Teodric stands in the smoke with the torch in his hand, listening to the Peal, really listening, for the first time.`,
      `It isn't a Great Peal. It's twelve terrified people pulling ropes.`,
      `He throws the torch into the bucket by the door. It hisses out. "Out," he says to the Ebb behind him. "Out. Get home." And they go.`,
      { if: 'party:mosk', text: `Mosk takes his brother's arm. Teodric lets him.` },
    ],
    onEnter: ['set:teodric_fate=turned', 'xp:80', 'rep:reed+1', 'rep:choir+1', { if: 'with:mosk', do: 'approve:mosk+3' }],
    choices: [{ text: 'Get them off the hill.', go: 'fog.cath.end' }],
  },
  'fog.cath.helped': {
    title: 'Fog Night: the Tower', region: 'saltmarrow',
    text: [
      `The fire takes the old timbers under the bell-frame like dry reed. For a minute nothing happens except smoke. Then the tower makes a sound like a ship's keel breaking, and the Saltmarrow Peal, still ringing, comes down through three floors into the cathedral close.`,
      `When the dust clears the bells lie in the rubble, cracked, silent. The fog closes over them.`,
      `There were ringers in the tower. You hear afterwards how many. You make yourself remember the number.`,
    ],
    onEnter: ['set:peal_fallen', 'set:teodric_fate=helped', 'rep:reed+3', 'rep:choir-6', { if: 'with:pell', do: ['approve:pell-5', 'leave:pell', 'set:pell_gone'] }, 'log:The Saltmarrow Peal fell on Fog Night.'],
    choices: [{ text: 'Go down into the fog.', go: 'a2.fog.morning' }],
  },
  'fog.cath.end': {
    title: 'Fog Night: the Hill', region: 'saltmarrow',
    text: [`The Peal rings until dawn. By then the fog has drawn back off the hill like a tide, and the bell-guards are counting their own. The tower stands.`],
    choices: [{ text: 'Go down to the quay.', go: 'a2.fog.morning' }],
  },

  'fog.lr1': {
    title: 'Fog Night: Lantern Row', region: 'saltmarrow',
    text: [
      `Lantern Row's glass gates are shut and barred. On the inside, under the humming lamps, clerks and lamplighters stand watching. On the outside, pressed against the glass, are three hundred people from the quay: fishwives, porters, children on shoulders, all trying to get into the light, and behind them the fog coming up the street like a slow white wall.`,
      { if: 'flag:engine_broken', text: `There's no light inside either. The Row is dark since you broke the engine; only a few hand-lanterns burn. The Company has shut the gates anyway, out of habit.` },
      `A lamplighter sergeant sees you. "Can't open them," he shouts through the glass. "Director's standing orders. They'll crush us. There's not light enough for everyone. It's not in the budget!"`,
    ],
    choices: [
      { text: 'Get to the gate-bar from inside and open it.', go: 'fog.lr.open' },
      { text: 'Hold the street outside, with the crowd, against the fog.', go: 'fog.lr.street' },
    ],
  },
  'fog.lr.open': {
    title: 'Fog Night: the Gates', region: 'saltmarrow',
    text: [`You go round by the counting-house alley and in through the broken window, and come out behind the lamplighters at the gate. Two of them turn with their lamp-poles.`],
    choices: [{ text: 'Fight to the gate-bar.', combat: { enemies: ['lamplighter', 'lamplighter'], title: 'The Gates', win: 'fog.lr.opened', lose: 'a2.fog.morning', loseDo: ['set:fog_failed'] } }],
  },
  'fog.lr.opened': {
    title: 'Fog Night: the Gates', region: 'saltmarrow',
    text: [
      `You get both hands on the gate-bar and heave it up, and the gates swing in, and the quay comes into Lantern Row like the sea through a breach.`,
      `It's not enough light for everyone. It's enough for most. People crowd under every lamp, children held up to it, faces turned up like flowers. The fog reaches the gates and stops, and leans, and waits, and can't come in.`,
      { if: 'flag:engine_broken', text: `With the engine dead, it's hand-lanterns and candles and people holding each other's hands and saying each other's names out loud all night. It works, mostly.` },
      `In the morning Director Tallis walks the length of the Row, stepping over sleepers, and stops beside you. "That," he says, "will cost us a fortune in oil." He looks at the children. "Well. Put it on my account. Personal, not Company."`,
    ],
    onEnter: ['set:row_opened', 'rep:company-1', 'rep:lowgate+2', 'xp:80', { if: 'with:wren', do: 'approve:wren+2' }, { if: 'with:pell', do: 'approve:pell+2' }],
    choices: [{ text: 'Go down to the quay.', go: 'a2.fog.morning' }],
  },
  'fog.lr.street': {
    title: 'Fog Night: the Street', region: 'saltmarrow',
    text: [`You put your back to the glass with the crowd, and face down the street, and the fog comes up it. Shapes walk in it.`],
    choices: [{ text: 'Hold the street.', combat: { enemies: ['fog_wight', 'the_hushed', 'the_hushed'], title: 'Lantern Row', win: 'fog.lr.held', lose: 'a2.fog.morning', loseDo: ['set:fog_failed'] } }],
  },
  'fog.lr.held': {
    title: 'Fog Night: the Street', region: 'saltmarrow',
    text: [
      `You hold it for an hour, then two. People pass bells hand to hand and ring them till their arms give out. The fog leans on you like a tide on a sea-wall and draws back and leans again.`,
      `Toward dawn the Company opens the gates at last, a crack, and lets the children in. By then it's over. You've kept most of them. Not all.`,
    ],
    onEnter: ['set:row_held', 'rep:lowgate+1', 'xp:60'],
    choices: [{ text: 'Go down to the quay.', go: 'a2.fog.morning' }],
  },

  'fog.salt1': {
    title: 'Fog Night: the Saltings', region: 'saltmarrow',
    text: [
      `The fog reaches the Saltings first, as it always would. Nobody runs. The Sedgekin sit in their doorways and on their walkways in families, holding hands, singing the old counting songs very softly, and the fog comes over them like a tide over mud, and they let it.`,
      `Then you hear boots on the harbour steps. Bell-guards, a dozen, with hand-bells and hammers, and a cantor in grey. "By order of the Precentor," the cantor calls into the fog. "The Saltings are to be rung clear, and the afflicted brought up the hill. *So it is rung; so it is done.*"`,
      `They mean the Cloister. They've come for listeners.`,
    ],
    choices: [{ text: 'Get between them and the walkways.', combat: { enemies: ['bell_guard', 'quiet_cantor'], title: 'The Harbour Steps', win: 'fog.salt2', lose: 'a2.fog.morning', loseDo: ['set:fog_failed'] } }],
  },
  'fog.salt2': {
    title: 'Fog Night: the Saltings', region: 'saltmarrow',
    redirect: [{ if: 'flag:corvin_beaten', go: 'fog.salt.end' }],
    text: [`The cantor goes down and the guards fall back up the steps, and then they part, and Brother Corvin Ashe comes down through them with his censer smoking. "This is a mercy. Mm," he tells you, very tired. "They'll be warm. They'll be useful. Out of the way, now. Peace."`],
    choices: [{ text: 'No.', combat: { enemies: ['verger_captain'], title: 'Brother Corvin', win: 'fog.salt.corvin', lose: 'a2.fog.morning', loseDo: ['set:fog_failed'], noFlee: true } }],
  },
  'fog.salt.corvin': {
    title: 'Fog Night: the Saltings', region: 'saltmarrow',
    text: [`Corvin sits down on the harbour steps in the fog with his censer in his lap. "I'll tell her you stopped us," he says. "She'll understand. Mm. That's the worst of her. She always understands." He doesn't get up.`],
    onEnter: ['set:corvin_beaten'],
    choices: [{ text: 'Go down onto the flats.', go: 'fog.salt.end' }],
  },
  'fog.salt.end': {
    title: 'Fog Night: the Saltings', region: 'saltmarrow',
    text: [
      `You spend the rest of the night on the walkways with the Sedgekin, in the fog, holding someone's hand, and someone else's. You find you know the counting song. Toward dawn you realise you've forgotten the name of the street you were born on, and that you don't mind as much as you would have.`,
      `When the fog draws back off the flats at sunrise, everyone is still there. Not all of them remember everything. Asha goes from house to house tying knots of reed on every post, each with a name in it.`,
      { if: 'flag:ysolde_with=reed', text: `~Lark tells you Ysolde, at the Circle, sang the whole night through and never missed a number.` },
    ],
    onEnter: ['rep:reed+3', 'rep:choir-2', 'xp:80', { if: 'with:mosk', do: 'approve:mosk+2' }],
    choices: [{ text: 'Go up to the quay.', go: 'a2.fog.morning' }],
  },

  'a2.fog.morning': {
    title: 'The Morning After', region: 'saltmarrow',
    onEnter: [
      'set:fog_done', 'day:+1', 'add:bells-2',
      S => {
        const f = S.flags;
        if (!f.teodric_fate) {
          if (f.teodric_wavered && !f.a2_ebb_pact) f.teodric_fate = 'stayed';
          else { f.teodric_fate = 'dead'; f.peal_fallen = true; }
        }
      },
      { if: ['with:mosk', 'flag:teodric_fate=dead'], do: ['approve:mosk-2'] },
      { if: ['with:mosk', { any: ['flag:teodric_fate=stopped', 'flag:teodric_fate=turned'] }], do: ['approve:mosk+2'] },
      { if: 'flag:fog_failed', do: ['note:You don\'t remember the end of the night. Someone carried you down to the quay.'] },
    ],
    text: [
      `Dawn comes up thin and grey over an exhausted city. The fog has gone back to the mudflats, lower than before. Every bell in Saltmarrow is silent; their ringers are asleep where they dropped.`,
      `The news comes in as the morning goes on, from Dorrit, from porters, from people crying on the quay.`,
      { if: { not: 'flag:district_saved=cathedral' }, text: [
        { if: 'flag:teodric_fate=dead', text: `On Cathedral Hill, the Ebb fired the timbers under the bell-frame and the Saltmarrow Peal came down into the close with its ringers. The bell-guards caught Teodric in the smoke. They hanged him from the scaffold on the cathedral steps before the fog had even lifted.` },
        { if: 'flag:teodric_fate=stayed', text: `On Cathedral Hill, the Ebb came up through the fog, and stood at the foot of the tower all night listening to the Peal, and in the morning they went home. Teodric kept his word. The tower stands.` },
      ] },
      { if: { not: 'flag:district_saved=lantern' }, text: `On Lantern Row, the Company kept its gates shut all night. In the morning they opened them on a street full of people sitting quietly against the glass, who didn't know where they were. The Company is giving them lanterns now, at cost.` },
      { if: { not: 'flag:district_saved=saltings' }, text: `On the Saltings, bell-guards came down the harbour steps in the fog and took thirty Sedgekin up the hill to the Quiet Cloister. Asha Dunmere tried to stop them and was struck down. She's alive.` },
      { if: 'flag:peal_fallen', text: `~Up on the hill, where the crossing tower stood, there's a stump and a cloud of dust. Mother Hesketh's new Great Peal will not be rung from there.` },
      { if: ['with:mosk', 'flag:teodric_fate=dead'], text: `Mosk hears it from a porter on the quay. He doesn't say anything. He walks to the end of the harbour wall and stands there looking at the hill until the tide turns, and when he comes back his face is the same as always, and it never will be again.` },
      { if: ['with:mosk', { any: ['flag:teodric_fate=stopped', 'flag:teodric_fate=turned', 'flag:teodric_fate=stayed'] }], text: `Mosk comes in from the Saltings at mid-morning. "Teo's asleep," he says. "Asha's house. Snorin'." He sits down very suddenly, as if his strings have been cut, and puts his face in his hands, and you realise he's laughing.` },
      `By noon you're at the Gull and Censer with your head in your hands when Dorrit says, "You've got visitors, my duck. Three lots. All at once. And every one of 'em wants the same thing."`,
    ],
    choices: [{ text: 'Go down.', go: 'a2.tally' }],
  },

  'a2.tally': {
    title: 'The Tally-book', region: 'saltmarrow',
    redirect: [{ if: ['party:wren', 'approve:wren<2', '!flag:jory_free', 'item:tally_book'], go: 'a2.tally.wren' }],
    onEnter: ['quest:tally_secret:tally'],
    text: [
      `They're at three different tables, not looking at one another.`,
      { if: { not: 'flag:peal_fallen' }, text: `Mother Hesketh herself, in a plain grey cloak, with Brother Odo hovering. "The Peal held the hill last night," she says. "It can hold the Fenmark, if I know which bells still ring. Give me the book, child."` },
      { if: 'flag:peal_fallen', text: `Brother Odo, alone, shaking. "The P-Precentor sends. She says the Peal can be recast, ah, given time, if she has the book. She says, ah. Please." He looks as if he's never said *please* for her before.` },
      `Director Tallis, with Pennick and the ginger cat in a basket. "Last night proved it," he says. "Light holds the fog. Bronze makes light. The founders' halls are under the Lane, and that book is the only map. Name your price. I'll have Pennick draw it up."`,
      { if: { not: 'flag:district_saved=saltings' }, text: `And Lark, muddy to the knees, sent by Asha, who can't walk yet. "Reedwife says bells should be let go in the right order," she says. "Gentle. Like a rope. Says you know that. Says the book's the order."` },
      { if: 'flag:district_saved=saltings', text: `And Asha Dunmere, with a bandage round her head. "Bells should be let go in the right order," she says. "Gentle. Like a rope. That book's the order. You know it be."` },
      `The tally-book sits on the table in front of you in its waxed cloth. Three hundred and eleven years of keepers. Ysolde's square figures at the end.`,
      { if: 'item:ysolde_letter', text: `~And in your coat, Ysolde's pages: *someone below is letting go.* None of them knows that. None of them has asked.` },
    ],
    choices: [
      { text: 'Copy it first, through the night, before you give it to anyone.', if: '!flag:tally_copy_tried', check: { stat: 'wits', dc: 11, pass: 'a2.tally.copied', fail: 'a2.tally.copyfail' }, do: ['set:tally_copy_tried'] },
      { text: 'Give it to the Choir.', go: 'a2.tally.give', do: ['set:tally_given=choir'] },
      { text: 'Give it to the Company.', go: 'a2.tally.give', do: ['set:tally_given=company'] },
      { text: 'Give it to the Sedgekin.', go: 'a2.tally.give', do: ['set:tally_given=reed'] },
      { text: 'Keep it. It\'s Ysolde\'s, and it\'s mine to keep.', go: 'a2.tally.keep' },
    ],
  },
  'a2.tally.copied': {
    title: 'The Tally-book', region: 'saltmarrow',
    text: [
      `You tell them to come back in the morning, and you sit up all night at Dorrit's corner table with a candle and a stack of ship's paper and copy three hundred and eleven years of counts, column by column, as fast as your hand will go. By dawn your fingers are black and cramped and you have a second book, ugly, complete.`,
      `Now you can give one away and keep the other. Whoever you give it to won't know.`,
    ],
    onEnter: ['set:tally_copied', 'day:+1', 'xp:60'],
    choices: [
      { text: 'Give the original to the Choir.', go: 'a2.tally.give', do: ['set:tally_given=choir'] },
      { text: 'Give the original to the Company.', go: 'a2.tally.give', do: ['set:tally_given=company'] },
      { text: 'Give the original to the Sedgekin.', go: 'a2.tally.give', do: ['set:tally_given=reed'] },
      { text: 'Give them nothing. Keep both.', go: 'a2.tally.keep' },
    ],
  },
  'a2.tally.copyfail': {
    title: 'The Tally-book', region: 'saltmarrow',
    text: [`You sit up all night trying to copy it, and somewhere after midnight the columns start swimming and you realise you've copied the same decade twice and skipped another. The copy is worthless. They're back at noon.`],
    onEnter: ['day:+1'],
    choices: [{ text: 'Face them.', go: 'a2.tally' }],
  },
  'a2.tally.give': {
    title: 'The Tally-book', region: 'saltmarrow',
    onEnter: [
      S => { S.flags.act2_ally = S.flags.tally_given; if (S.flags.tally_copied) S.flags.tally_given_original = S.flags.tally_given; },
      { if: '!flag:tally_copied', do: 'take:tally_book' },
      { if: 'flag:tally_given=choir', do: ['rep:choir+4', 'rep:company-2', 'rep:reed-2', { if: 'with:pell', do: 'approve:pell-2' }, { if: 'with:mosk', do: 'approve:mosk-2' }] },
      { if: 'flag:tally_given=company', do: ['rep:company+4', 'rep:choir-2', 'rep:reed-2', 'gold:+200', { if: 'with:mosk', do: 'approve:mosk-3' }, { if: 'with:wren', do: 'approve:wren+1' }, { if: ['with:wren', '!flag:jory_free'], do: ['set:jory_free', 'quest:wren_debt:done', 'set:wren_fate=freed_jory', 'approve:wren+3'] }] },
      { if: 'flag:tally_given=reed', do: ['rep:reed+4', 'rep:choir-2', 'rep:company-2', { if: 'with:mosk', do: 'approve:mosk+2' }, { if: 'with:wren', do: 'approve:wren-1' }] },
      S => RPG.api.chronicle(`Gave Ysolde's tally-book to the ${({ choir: 'Choir', company: 'Lantern Company', reed: 'Sedgekin' })[S.flags.tally_given]}.`),
    ],
    text: [
      { if: 'flag:tally_given=choir', text: `You put the book in front of the Precentor's people. Odo takes it in both arms like a baby. Tallis sighs, and stands, and puts on his hat. "When you want light," he says, "you know where the shop is." Lark just goes, without a word, back down to the mud.` },
      { if: 'flag:tally_given=company', text: `You push the book across to Tallis. He doesn't snatch it. He opens it, and turns three pages, very carefully, and looks up at you with honest gratitude. "You've saved a great many lives," he says. "The figures will bear it out. You'll see." Pennick counts two hundred marks onto the table. The others leave without speaking.` },
      { if: 'flag:tally_given=reed', text: `You give the book to the Sedgekin. It goes into a waxed bag, and the bag goes into a reed basket, and the basket goes down the harbour steps toward the Saltings. Tallis watches it go with the expression of a man watching money fall into the sea. The Precentor's people leave without a word.` },
      { if: 'flag:tally_copied', text: `~Your copy is in your pack. Nobody knows.` },
    ],
    choices: [{ text: 'Sit for a while.', go: 'a2.tally.after' }],
  },
  'a2.tally.keep': {
    title: 'The Tally-book', region: 'saltmarrow',
    onEnter: ['set:tally_given=kept', S => { S.flags.act2_ally = S.flags.a2_pledged || 'none'; }, 'rep:choir-1', 'rep:company-1', 'rep:reed-1', 'log:Kept Ysolde\'s tally-book.'],
    text: [
      `You put the book back in your pack and buckle the strap.`,
      `It goes very quiet in the Gull and Censer. Tallis takes off his spectacles. Odo starts to say something and doesn't. Lark looks at you with something like respect.`,
      `"Then you'd better be right," says somebody. You're not sure who. You're not sure it matters.`,
      { if: 'flag:a2_pledged', text: `~You gave someone your word, earlier. They'll remember you didn't keep it.` },
    ],
    choices: [{ text: 'Sit for a while.', go: 'a2.tally.after' }],
  },
  'a2.tally.wren': {
    title: 'The Tally-book', region: 'saltmarrow',
    onEnter: ['take:tally_book', 'set:tally_given=company', 'set:act2_ally=company', 'set:wren_fate=betrayed', 'quest:wren_debt:failed', 'leave:wren', 'rep:company+2', 'log:Wren Asholt took the tally-book to Director Tallis.'],
    text: [
      `You come down in the morning and the visitors are there, at three tables. Wren is standing by Tallis's.`,
      `She has the tally-book under her arm in its waxed cloth.`,
      `"Took it out your pack at four this morning," she says. Her voice is very flat. "I'm sorry. I am. But you weren't gonna get Jory out, and he was." She gives it to Tallis. Tallis gives her a folded paper. She doesn't look at it.`,
      `"Debt's paid. All of it," says Wren Asholt, and walks out of the Gull and Censer, and you hear her boots go down the quay toward the lantern-works, fast, to fetch her brother home.`,
    ],
    choices: [{ text: 'Sit down. Breathe.', go: 'a2.tally.after' }],
  },
  'a2.tally.after': {
    title: 'The Gull and Censer', region: 'saltmarrow',
    onEnter: ['set:tally_done', 'quest:tally_secret:done', 'quest:a2_choir:done', 'quest:a2_company:done', 'quest:a2_saltings:done', { if: 'quest:mosk_brother:active', do: 'quest:mosk_brother:done' }, 'xp:100'],
    text: [
      `That night, the ground under Saltmarrow moves.`,
      `It's not a tremor; it's a long, slow settling, like a sleeper turning over. Dorrit's tankards walk along the shelf. Down on the quay, people come out of their doors in nightshirts. And from the old guild quarter there's a roar of stone and a cloud of white dust going up into the moonlight.`,
      `In the morning everyone knows: the Company's "drains" under Bellfounders' Lane went too deep, or the fog night shook it, or something underneath pushed. Half the Lane has fallen into the ground. There's a hole where the founders' workshops were, and stairs going down into it, older than the city.`,
      `And from the hole, you can hear the bells. Not at dusk. Now. Close.`,
    ],
    choices: [{ text: 'Go to Bellfounders\' Lane.', go: 'a2.lane', primary: true }, { text: 'Not yet. Back to the quay first.', go: 'act2.start' }],
  },
  'a2.lane': {
    title: 'Bellfounders\' Lane', region: 'saltmarrow',
    text: [
      `The Company's fence is lying in the street. Where the Lane was, there's a pit fifty yards across, and on its far wall, exposed, a flight of stone stairs going down into the dark. Each step is cast bronze, green with age. Founders' work.`,
      `Everyone is here. Lamplighters with ropes. Bell-guards with hand-bells. Sedgekin in a silent row along the edge. None of them has gone down. Every one of them turns to look at you when you come.`,
      { if: 'party:wren', text: `Wren looks down at the bronze steps. "Well," she says. "That's the diving done for me, then. Down's down. Lead on, count kid."` },
      { if: 'party:mosk', text: `Mosk kneels at the edge and puts his palm flat on the first step. "It's warm," he says.` },
      { if: 'party:pell', text: `Pell has her hand-bell in her fist, not ringing it. "It's under here," she says. "Whatever she wants to bind. Whatever they want to let go. We're going to see it. Bells go with us."` },
      { if: 'item:clapper', text: `In your pack, the clapper of the seventy-sixth bell is shivering so hard you can hear it.` },
    ],
    choices: [{ text: 'Go down.', go: 'a2.end', primary: true }, { text: 'Not yet.', go: 'act2.start' }],
  },
  'a2.end': {
    title: 'End of Act II', region: 'saltmarrow',
    onFirst: ['act:3', 'region:deepways', 'log:Went down the founders\' stair into the Deepways.'],
    text: [
      `*Saltmarrow* ends here.`,
      S => {
        const f = S.flags, out = [];
        const who = { choir: 'the Choir', company: 'the Lantern Company', reed: 'the Sedgekin', none: 'no one' };
        out.push(f.tally_given === 'kept' ? 'You kept Ysolde\'s tally-book.' : `Ysolde's tally-book went to ${who[f.tally_given]}${f.wren_fate === 'betrayed' ? ', in Wren\'s hands, not yours' : ''}.${f.tally_copied ? ' You kept a copy.' : ''}`);
        out.push(`On Fog Night you stood on ${({ cathedral: 'Cathedral Hill', lantern: 'Lantern Row', saltings: 'the Saltings' })[f.district_saved]}.${f.peal_fallen ? ' The Saltmarrow Peal fell.' : ' The Saltmarrow Peal still hangs.'}`);
        if (f.teodric_fate) out.push({ stopped: 'You stopped Teodric and took him home to Asha.', turned: 'Teodric put his torch out himself.', helped: 'You helped Teodric bring the tower down.', dead: 'Teodric was hanged on the cathedral steps.', stayed: 'Teodric kept his word and only watched.' }[f.teodric_fate]);
        if (f.ysolde_cloister === 'rescued') out.push('You brought Ysolde out of the Quiet Cloister.');
        if (f.ysolde_cloister === 'left') out.push('You left Ysolde in the Quiet Cloister, listening.');
        if (f.engine_broken) out.push('You broke the Lantern-engine.');
        if (f.jory_free) out.push('Jory Asholt is free.');
        if (f.hesketh_exposed) out.push('You made the Precentor answer for her order.');
        ['wren', 'mosk', 'pell'].forEach(id => { const c = S.comp[id]; if (!c) return; const n = RPG.companions[id].name; out.push(c.dead ? `${n} is dead.` : S.party.includes(id) ? `${n} goes down the stair with you.` : c.reserve ? `${n} follows you down.` : `${n} is not with you.`); });
        return out.join('\n\n');
      },
      `The bronze stair goes down, and the bells get louder.`,
    ],
    choices: [{ text: 'Go on to Act III.', go: 'act3.start', primary: true }],
  },
});
