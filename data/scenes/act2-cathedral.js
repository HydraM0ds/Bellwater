/* ACT II: Cathedral Hill — the Choir thread, Sister Pell, and (if Ysolde went to the Choir) the Quiet Cloister. */
RPG.addScenes({
  'cath.steps': {
    title: 'Cathedral Hill', region: 'saltmarrow',
    text: [
      { if: 'first', text: `The Cathedral of the Peal is built of white chalk-stone that the sea air has turned the grey of old teeth. Its crossing tower holds the Saltmarrow Peal: twelve bells, cast fifty years ago, the only bells above ground in the whole Fenmark that the Choir permits to ring. Bell-guards in white surplices over mail stand at the doors with censer-maces.` },
      { if: ['first', '!flag:a2_greeted_pell'], text: `On the bottom step, a woman in a grey novice's smock is scrubbing bird-droppings off the stone. It takes you a moment. Sister Pell, who ran her own chapel a fortnight ago, is on her knees with a bucket.` },
      { if: '!first', text: `The cathedral steps, the bell-guards, the twelve bells in the tower above. Pigeons. Fog at the bottom of the hill.` },
      { if: 'flag:peal_fallen', text: `The crossing tower is a stump. The Saltmarrow Peal lies in the cathedral close where it fell, twelve cracked bells in the rubble, and nobody has dared move them.` },
    ],
    choices: [
      { text: 'Talk to Sister Pell.', if: ['!flag:a2_greeted_pell', '!dead:pell'], go: 'cath.pell' },
      { text: 'Talk to Pell.', if: ['flag:a2_greeted_pell', '!with:pell', '!flag:pell_gone'], go: 'cath.pell2' },
      { text: 'Go into the cathedral.', go: 'cath.nave' },
      { text: 'Go to the bell-rooms to see Ysolde.', if: ['flag:ysolde_with=choir', '!quest:a2_cloister:started'], go: 'cath.bellrooms' },
      { text: 'Go round to the Quiet Cloister.', if: 'quest:a2_cloister:active', go: 'cath.cloister_gate' },
      { text: 'The almonry grille.', shop: 'almonry' },
      { text: 'Back down to the quay.', go: 'act2.start' },
    ],
  },
  'cath.pell': {
    title: 'Sister Pell', region: 'saltmarrow',
    onEnter: ['set:a2_greeted_pell', 'meet:pell', 'quest:a2_pell'],
    text: [
      `Pell sits back on her heels. "Don't," she says, when you start to help her up. "They're watching. I'm being *corrected*. Bells grant me patience." She wrings out the rag.`,
      `"They recalled me the day the fog reached Lowgate. I thought it was for the crate, or the letter I sent. It wasn't. It was for something I asked two years ago, before they sent me to you: what becomes of the afflicted in the bell-rooms who don't get better." She scrubs. "No one answered. *Ask, and the bell answers*, they teach us. It doesn't. They sent me to Lowgate. Now I'm back, and I've asked again, and here I am on my knees."`,
      `"They go to the Quiet Cloister," she says. "Behind the chapter house. The Precentor visits at dusk. No one else goes in. And no one, Anselm keep them, comes out."`,
      { if: 'flag:ysolde_with=choir', text: `She looks up at you. "Ysolde was moved there two days ago. I saw them carry her across the garth. She was counting out loud." Her voice cracks. "I sent her to them. I *told* you they'd help. Forgive me. Bells forgive me."` },
    ],
    onFirst: [{ if: 'flag:ysolde_with=choir', do: ['quest:a2_cloister', 'log:Learned that Ysolde had been moved into the Quiet Cloister.'] }],
    choices: [
      { text: '"Come with me. We\'ll find out together."', go: 'cath.pell.join' },
      { text: '"Not yet. Stay where they can see you."', go: 'cath.steps' },
    ],
  },
  'cath.pell2': {
    title: 'Sister Pell', region: 'saltmarrow',
    text: [`Pell is still scrubbing. The step is spotless; she keeps scrubbing it. "Well?" she says.`],
    choices: [
      { text: '"Come with me."', go: 'cath.pell.join' },
      { text: 'Leave her to it.', go: 'cath.steps' },
    ],
  },
  'cath.pell.join': {
    title: 'Sister Pell', region: 'saltmarrow',
    text: [
      `Pell drops the rag in the bucket, stands, and unties the novice's smock. Under it she's still wearing her old black habit from Lowgate. "Good," she says. "I was going to do something stupid on my own. This way it's stupid in good company. *Two ropes ring truer than one.*"`,
      `She takes the bucket with her. "Don't want them thinking I've finished. Pride's a sin, and so is a clean step, apparently."`,
    ],
    onEnter: ['join:pell', 'set:pell_joined', 'approve:pell+1', 'rep:choir-1'],
    choices: [{ text: 'Go.', go: 'cath.steps' }],
  },
  'cath.bellrooms': {
    title: 'The Bell-rooms', region: 'saltmarrow',
    text: [
      `The bell-rooms are a long cloister of cells off the south aisle, each with a hand-bell on a cord, and in each a novice ringing slowly over a sleeper. The sound is everywhere and you stop hearing it after a minute.`,
      `Ysolde's cell is empty. The bed is stripped. A novice ringing over the next cell won't look at you, and when you ask, keeps ringing.`,
      { if: '!flag:a2_greeted_pell', text: `On your way out, a grey-smocked figure on the steps hisses your name. Sister Pell.` },
    ],
    onEnter: ['quest:a2_cloister'],
    choices: [{ text: 'Go back out.', go: 'cath.steps' }],
  },

  'cath.nave': {
    title: 'The Cathedral of the Peal', region: 'saltmarrow',
    text: [
      { if: 'first', text: `Inside, the cathedral is all height. The nave goes up into shadow, and in the crossing, where a normal cathedral would have its altar, there is a well: a round stone shaft going down into the dark, with a rope ladder, and from it, faintly, the smell of the sea. The Choir calls it the Listening Well. On feast days the Precentor goes down it to hear the drowned toll.` },
      { if: 'first', text: `At the foot of the tower stair stands a broad man in a bell-guard's mail with a verger's black stole over it and an iron censer on a chain. Brother Corvin Ashe, verger-captain. He watches you come all the way up the nave.` },
      { if: '!first', text: `The nave, the Listening Well, choristers rehearsing in the loft. Brother Corvin at the tower stair.` },
      { if: 'party:pell', text: `~Pell keeps her head down and her hood up.` },
    ],
    choices: [
      { text: 'Ask Brother Corvin for an audience with the Precentor.', if: '!flag:a2_heard_choir', go: 'cath.corvin' },
      { text: 'Find Brother Odo the archivist.', if: ['quest:a2_choir=archive', '!item:order_of_shortening'], go: 'cath.odo' },
      { text: '"I have the Precentor\'s own order. She\'ll want to see me."', if: ['item:order_of_shortening', '!flag:a2_heard_choir'], go: 'cath.corvin.order' },
      { text: 'Look down the Listening Well.', once: true, go: 'cath.well' },
      { text: 'Leave.', go: 'cath.steps' },
    ],
  },
  'cath.well': {
    title: 'The Listening Well', region: 'saltmarrow',
    text: [
      `You lean over the stone lip. The shaft goes down further than your lantern reaches. Cold air comes up it, and with it, faint and very far, a sound you know: the bells under the fen. Not just at dusk. Here, they never quite stop. A bell, and a long silence, and another, as if somebody down there is ringing in their sleep.`,
      { if: 'item:clapper', text: `In your pack, the cracked clapper shivers.` },
    ],
    onEnter: ['xp:15'],
    choices: [{ text: 'Step back.', go: 'cath.nave' }],
  },
  'cath.corvin': {
    title: 'Brother Corvin', region: 'saltmarrow',
    text: [
      `"The Precentor," says Brother Corvin, "receives the faithful at Candlemas. Mm. Not before." He doesn't move from the stair. He has a pleasant, heavy face, like a good butcher.`,
      { if: 'party:pell', text: `His eyes flick to Pell under her hood and back. "Sister. Mm. Finished the steps, have you?"` },
    ],
    choices: [
      { text: 'Show him Choirmaster Vell\'s hymnal.', if: 'item:vell_hymnal', go: 'cath.corvin.hymnal' },
      { text: '"I am known to the Choir. Sister Pell\'s chapel will vouch for me."', if: 'rep:choir>=3', go: 'cath.hesketh', do: ['note:Corvin considers you, then steps aside.'] },
      { text: 'Leave it for now.', go: 'cath.nave', do: [{ if: 'quest:a2_choir=start', do: ['quest:a2_choir:archive', 'note:A chorister whispers as you pass: "Brother Odo keeps her orders. In the archive. He likes money."'] }] },
    ],
  },
  'cath.corvin.hymnal': {
    title: 'Brother Corvin', region: 'saltmarrow',
    text: [
      `You hold up the swollen hymnal so he can read the flyleaf. Corvin reads it. His face doesn't change at all, which is how you know.`,
      `"Where did you get that. Mm." It isn't a question.`,
      `"Off Aubrey Vell. In the undercroft of Saint Orrin's. Where he died."`,
      `Corvin looks at you for a long moment. Then he turns and starts up the stair. "Come," he says. "She'll want to hear it from you. Mm. And she'll want that book."`,
    ],
    onEnter: ['set:showed_hymnal'],
    choices: [{ text: 'Follow him up.', go: 'cath.hesketh' }],
  },
  'cath.corvin.order': {
    title: 'Brother Corvin', region: 'saltmarrow',
    text: [`You let Corvin see the seal. That is enough. He goes white around the mouth, takes a breath, and turns to the stair. "You'll explain that to her yourself," he says. "I wouldn't want to be you. Peace be on you. You'll need it."`],
    choices: [{ text: 'Follow him up.', go: 'cath.hesketh' }],
  },
  'cath.odo': {
    title: 'Brother Odo', region: 'saltmarrow',
    text: [
      `Brother Odo has the archive key on a chain around his neck and the look of a man who has spent fifty years waiting for someone to ask for it. He is very old and very small and his hands shake.`,
      `"The archive? It's not, ah. It's not for. The Precentor's papers are, ah."`,
      { if: 'party:pell', text: `"Odo," says Pell gently, pushing back her hood. His face crumples with relief and fear at once. "Sister. They said you were. Oh dear."` },
    ],
    choices: [
      { text: 'Put twenty-five marks on his desk.', cost: 25, go: 'cath.archive', do: ['note:The coins vanish into Odo\'s sleeve. He finds he has to visit the privy, and leaves the key on the desk.'] },
      { text: '"I\'m the novice sent for the Lowgate tithe records. Sister Pell\'s old chapel."', check: { stat: 'wits', dc: 10, pass: 'cath.archive', fail: 'cath.odo.no' } },
      { text: '"Odo, please. Lend us the key for an hour."', if: 'party:pell', go: 'cath.archive', do: ['approve:pell+1', 'note:Odo takes the key off his neck and puts it in Pell\'s hand and closes her fingers over it, and walks away very fast.'] },
      { text: 'Leave him.', go: 'cath.nave' },
    ],
  },
  'cath.odo.no': {
    title: 'Brother Odo', region: 'saltmarrow',
    text: [`"Lowgate's tithes are, ah, kept at the almonry," says Odo, and closes the door, gently, and locks it. Through the wood you hear him say, "I'm sorry," to nobody.`],
    choices: [{ text: 'Back.', go: 'cath.nave' }],
  },
  'cath.archive': {
    title: 'The Archive', region: 'saltmarrow',
    text: [
      `The archive is a vaulted room under the chapter house, full of chests and shelves and the smell of mice. The Precentor's current orders are in a locked press by the window, and the lock is no match for a gate-bar or a reed-knife.`,
      `It's near the top: vellum, the Precentor's bell-seal. *The Order of Shortening.* Underneath it, a ledger bound in grey cloth: *Cloister. Listeners.* Every page is a list of names, and beside each name a column of numbers in different hands, night after night. The names are afflicted people. The numbers are bell-counts. The afflicted have been made to *listen*, and someone writes down what they hear.`,
      { if: 'party:pell', text: `Pell reads over your shoulder. She goes very still. "That's why," she says. "That's why nobody comes out. They're not curing them. They're *using* them. The Quiet ones hear the drowned bells better than anyone. She's using them to count. *Anselm, Anselm, look away.*"` },
      `Footsteps in the passage above. A lantern.`,
    ],
    onEnter: ['give:order_of_shortening', 'quest:a2_choir:found', 'xp:50', 'set:saw_ledger', { if: 'party:pell', do: ['quest:a2_pell:done', 'approve:pell+2', 'xp:30'] }],
    choices: [
      { text: 'Slip out the far door before they reach you.', check: { stat: 'grace', dc: 10, pass: 'cath.archive.out', fail: 'cath.archive.caught' } },
      { text: 'Wait behind the door and take them by surprise.', combat: { enemies: ['bell_guard', 'bell_guard'], title: 'The Archive', win: 'cath.archive.out', intro: 'You wait until the lantern comes through the door, and then you move.' } },
    ],
  },
  'cath.archive.caught': {
    title: 'The Archive', region: 'saltmarrow',
    text: [`The far door sticks. By the time you've got it open there are two bell-guards in the room, and one of them has already shouted.`],
    choices: [{ text: 'Fight your way out.', combat: { enemies: ['bell_guard', 'bell_guard'], title: 'The Archive', win: 'cath.archive.out', winDo: ['rep:choir-1'] } }],
  },
  'cath.archive.out': {
    title: 'Out of the Archive', region: 'saltmarrow',
    text: [
      `You come out into the cloister garth in the dark with the Order inside your coat. Somewhere behind you a hand-bell is ringing the alarm, and then stops, as if somebody decided they'd rather nobody knew.`,
      `You could take the Order to the Precentor and make her answer for it. Or you could keep it, and use it when it matters most.`,
    ],
    choices: [{ text: 'Back to the cathedral steps.', go: 'cath.steps' }],
  },

  'cath.hesketh': {
    title: 'The Precentor', region: 'saltmarrow',
    text: [
      { if: 'first', text: [
        `The stair goes up and up inside the tower until you come out among the bells. The Saltmarrow Peal hangs over your head in its frame, twelve bells, the smallest the size of a barrel. In a little room built into the bell-frame, with a window over the whole estuary, Mother Hesketh is writing.`,
        `She's old, tall even sitting down, with cropped white hair and ink on her fingers to the second knuckle. She finishes her sentence before she looks up. When she does, her face is kind, and tired, and interested.`,
        `"The warden's apprentice," she says. "From Lowgate. Sit down. You have been in Saint Orrin's, so you have seen what the Quiet does. I would rather you understood me than feared me. Ask what you like, child."`,
      ] },
      { if: '!first', text: `Mother Hesketh puts down her pen. "Go on," she says.` },
    ],
    choices: [
      { text: '"Why shorten the toll? Why silence the bells?"', once: true, go: 'cath.hesketh.why' },
      { text: '"What happens to the near fen? To Lowgate?"', once: true, if: 'visited:cath.hesketh.why', go: 'cath.hesketh.cost' },
      { text: '"What is the Quiet Cloister?"', once: true, if: { any: ['flag:saw_ledger', 'quest:a2_cloister:started', 'party:pell'] }, go: 'cath.hesketh.cloister' },
      { text: '"Aubrey Vell is dead. Your order killed him."', once: true, go: 'cath.hesketh.vell' },
      { text: 'Lay the Order of Shortening on her desk.', if: ['item:order_of_shortening', '!flag:hesketh_accused'], go: 'cath.hesketh.accuse' },
      { text: '"I\'ll help you."', if: ['visited:cath.hesketh.why', '!flag:a2_pledged', '!flag:fog_started'], go: 'cath.hesketh.pledge' },
      { text: '"No. I won\'t help you drown the fen."', if: 'visited:cath.hesketh.why', go: 'cath.hesketh.refuse' },
    ],
  },
  'cath.hesketh.why': {
    title: 'The Precentor', region: 'saltmarrow',
    onEnter: ['set:heard_hesketh_plan'],
    text: [
      `"Because the bells are failing regardless," says Hesketh. "Did you think we began it? They have been fraying for forty years. A late bell here, a flat one there. Your tally-book will show it, if Ysolde Marr kept it honestly. And she did."`,
      `"Beneath Canticle there is something the founders bound with the Great Peal. The Sedgekin call it the Mere-mother. We call it the Unsung. The drowned toll holds it down, and the drowned toll is coming apart. When it does, the Unsung rises at full strength, and the Quiet goes over the whole Fenmark as the sea goes over a sandbar."`,
      `"So we choose *when*," she says. "We shorten the toll ourselves, from the edge inward, so that it wakes slow and weak and confused. And when it rises, the Saltmarrow Peal rings a new Great Peal from this tower, and binds it again. Here. Above ground, where it may be tended. No more drowned ringers. No more Canticle." She spreads her ink-black hands. "It is a mercy. For them, and for us. *So it is rung; so it is done.*"`,
    ],
    choices: [{ text: 'Go on.', go: 'cath.hesketh' }],
  },
  'cath.hesketh.cost': {
    title: 'The Precentor', region: 'saltmarrow',
    text: [
      `She doesn't look away. "When the founders rang the first Peal, Canticle went down. A Peal of that strength opens the ground. It will open again, under the near fen. Lowgate. The Sallow parishes. Perhaps two thousand people, if they do not leave in time."`,
      `"I have written to them all to leave," she says. "Most will not. People do not." She turns her pen over. "Two thousand against forty thousand, and every child born in the Fenmark for the next three hundred years. I have done the sum a great many times. It does not improve. It does not change."`,
    ],
    choices: [{ text: 'Go on.', go: 'cath.hesketh' }],
  },
  'cath.hesketh.cloister': {
    title: 'The Precentor', region: 'saltmarrow',
    text: [
      `For the first time she hesitates. "The afflicted who do not recover lose everything except listening. They hear the drowned toll as clearly as you hear me. We must know which bells still ring, night by night, to the bell, or the new Peal fails. So they listen. They are fed, and warm, and they are not afraid. They are not anything."`,
      { if: 'flag:ysolde_with=choir', text: `"Your warden is the finest listener we have ever had," she adds quietly. "Thirty years of counting. Even now she does not miss one."` },
      { if: 'party:pell', text: `Pell makes a sound like someone being hit.` },
    ],
    onEnter: [{ if: 'party:pell', do: ['quest:a2_pell:done', 'approve:pell+1'] }],
    choices: [{ text: 'Go on.', go: 'cath.hesketh' }],
  },
  'cath.hesketh.vell': {
    title: 'The Precentor', region: 'saltmarrow',
    text: [
      `"I know." She closes her eyes for a moment. "Aubrey asked to go. He believed it more than I do. The Quiet in that undercroft was stronger than we had reckoned." She opens them. "Did he say anything? At the end?"`,
      { if: 'flag:vell_named', text: `You tell her he remembered his name, and his dog, and said thank you. Mother Hesketh turns to the window and is silent for a long time.` },
      { if: '!flag:vell_named', text: `"He didn't say anything," you tell her. "He'd forgotten how."` },
    ],
    choices: [{ text: 'Go on.', go: 'cath.hesketh' }],
  },
  'cath.hesketh.accuse': {
    title: 'The Precentor', region: 'saltmarrow',
    onEnter: ['set:hesketh_accused'],
    text: [
      `You put the Order of Shortening on the desk, seal upward, between her and her letter.`,
      `"*The parishes of the near fen are to be accounted an acceptable offering,*" you say. "There are forty thousand people in this city who've never read that. They'd want to."`,
      `Hesketh looks at the Order, and at you. Behind you, you hear Brother Corvin shift his weight.`,
    ],
    choices: [
      { text: '"Release Ysolde to me, and this stays in my coat."', if: ['flag:ysolde_with=choir', 'quest:a2_cloister:active'], check: { stat: 'voice', dc: 11, bonus: S => S.party.includes('pell') ? 1 : 0, pass: 'cath.hesketh.bargain', fail: 'cath.hesketh.seized' } },
      { text: '"Tell the people what you\'re doing. Or I will."', check: { stat: 'voice', dc: 12, pass: 'cath.hesketh.shaken', fail: 'cath.hesketh.seized' } },
    ],
  },
  'cath.hesketh.bargain': {
    title: 'The Precentor', region: 'saltmarrow',
    text: [
      `A long pause. Then Hesketh takes a fresh sheet, writes three lines, and seals it with the bell. "Give that to the cantor at the Cloister door. She will bring Ysolde Marr out to you." She holds out her hand for the Order, then lets it drop when you don't move. "Keep it, then. I expect I would do the same."`,
    ],
    onEnter: ['set:hesketh_bargain', 'set:a2_heard_choir', 'quest:a2_choir:heard', 'xp:60', { if: 'party:pell', do: 'approve:pell+2' }],
    choices: [{ text: 'Go down.', go: 'cath.steps' }],
  },
  'cath.hesketh.shaken': {
    title: 'The Precentor', region: 'saltmarrow',
    text: [
      `"You could," Hesketh says at last. "And there would be riots, and the Company would have the cathedral within the month, and nobody would ring anything at all, ever, and the Unsung would rise in its own time and at its full strength." She folds her hands. "But you may be right that they ought to be asked. I have been asking myself the sum so long I had forgotten anybody else could."`,
      `"Go," she says. "Keep the Order. I shall not send Corvin after it. Consider what you would have them do instead."`,
    ],
    onEnter: ['set:hesketh_exposed', 'set:a2_heard_choir', 'quest:a2_choir:heard', 'xp:60', { if: 'party:pell', do: 'approve:pell+2' }],
    choices: [{ text: 'Go down.', go: 'cath.steps' }],
  },
  'cath.hesketh.seized': {
    title: 'The Precentor', region: 'saltmarrow',
    text: [
      `"No," says Hesketh simply, and Brother Corvin's hand comes down on your shoulder like a sack of sand. He takes the Order out of your fingers, quite gently, and gives it to her. She drops it in the brazier without looking at it.`,
      `"Show them down, Brother." She's already writing again.`,
    ],
    onEnter: ['take:order_of_shortening', 'rep:choir-3', 'set:a2_heard_choir', 'quest:a2_choir:heard'],
    choices: [{ text: 'Go down the stair.', go: 'cath.steps' }],
  },
  'cath.hesketh.pledge': {
    title: 'The Precentor', region: 'saltmarrow',
    text: [
      `Hesketh doesn't smile, quite. She nods, the way Ysolde used to nod when you got a count right. "Then when the hour comes I shall need two things of you. Ysolde Marr's tally-book, so that the new Peal knows which bells to answer. And, if you have it, the clapper of the seventy-sixth: a Canticle tongue in a Saltmarrow bell." She writes your name in a ledger. "Brother Corvin will see you are looked after."`,
      { if: 'party:pell', text: `Pell walks down the tower stair ahead of you and doesn't speak to you all the way to the bottom.` },
    ],
    onEnter: ['set:a2_pledged=choir', 'rep:choir+3', 'set:a2_heard_choir', 'quest:a2_choir:heard', 'gold:+40', { if: 'with:pell', do: 'approve:pell-3' }, { if: 'with:mosk', do: 'approve:mosk-2' }, 'log:Pledged to help the Precentor ring a new Great Peal.'],
    choices: [{ text: 'Go down.', go: 'cath.steps' }],
  },
  'cath.hesketh.refuse': {
    title: 'The Precentor', region: 'saltmarrow',
    text: [`"I thought you might say that." She dips her pen. "Then I hope you find a better sum than mine. Truly. Corvin will see you out." She doesn't look up again.`],
    onEnter: ['rep:choir-1', 'set:a2_heard_choir', 'quest:a2_choir:heard', { if: 'with:pell', do: 'approve:pell+1' }],
    choices: [{ text: 'Go down.', go: 'cath.steps' }],
  },

  'cath.cloister_gate': {
    title: 'The Quiet Cloister', region: 'saltmarrow',
    text: [
      `Behind the chapter house there's a small walled cloister with no windows facing out. The door is black oak with a grille. Through the grille, nothing: no sound at all. Not even birds land on its wall.`,
      { if: 'flag:hesketh_bargain', text: `You have the Precentor's sealed note.` },
    ],
    choices: [
      { text: 'Give the cantor the Precentor\'s note.', if: 'flag:hesketh_bargain', go: 'cath.cloister.release' },
      { text: 'Let Pell take you in by the old bone-stair.', if: ['party:pell', '!flag:hesketh_bargain'], check: { stat: 'grace', dc: 9, pass: 'cath.cloister', fail: 'cath.cloister.alarm' } },
      { text: 'Force the door.', if: '!flag:hesketh_bargain', check: { stat: 'might', dc: 12, pass: 'cath.cloister.alarm', fail: 'cath.cloister_gate', failDo: ['hp:-3', 'note:The oak doesn\'t give. Your shoulder does, a bit.'] } },
      { text: 'Leave her there. The Precentor says she\'s needed.', if: ['flag:a2_pledged=choir', '!flag:hesketh_bargain'], go: 'cath.cloister.leave' },
      { text: 'Come back later.', go: 'cath.steps' },
    ],
  },
  'cath.cloister.leave': {
    title: 'The Quiet Cloister', region: 'saltmarrow',
    text: [`You stand at the grille a long while. On the other side, very faint, someone is counting. You walk away.`,
      { if: 'with:pell', text: `Pell watches you go. That evening she's not at the Gull and Censer, and not on the steps, and not anywhere.` }],
    onEnter: ['quest:a2_cloister:failed', 'set:ysolde_cloister=left', { if: 'with:pell', do: ['leave:pell', 'set:pell_gone'] }, 'log:Left Ysolde in the Quiet Cloister.'],
    choices: [{ text: 'Go.', go: 'cath.steps' }],
  },
  'cath.cloister.release': {
    title: 'The Quiet Cloister', region: 'saltmarrow',
    text: [
      `The cantor who opens the door is a woman with no expression at all. She reads the note, folds it, goes away, and comes back leading Ysolde by the hand like a child.`,
      `Ysolde is thinner. Her lips are moving. When she sees you, she stops counting.`,
      { if: { not: 'flag:ysolde_state=lost' }, text: `"There you are," she says, as if you'd been gone ten minutes. "They have me listening. I'm very good at it. Don't let them have me back."` },
      { if: 'flag:ysolde_state=lost', text: `She looks at you with polite interest, the way she did in the undercroft, and then she reaches out and touches your pencil-callus with one finger. "Oh," she says. "Oh."` },
    ],
    onEnter: ['quest:a2_cloister:done', 'set:ysolde_cloister=rescued', 'xp:80'],
    choices: [{ text: 'Take her away from here.', go: 'cath.cloister.where' }],
  },
  'cath.cloister.alarm': {
    title: 'The Quiet Cloister', region: 'saltmarrow',
    text: [`You're inside, but not quietly. Two cantors in grey come out of the cloister walk, and where they look, the sound goes out of the world.`],
    choices: [{ text: 'Fight.', combat: { enemies: ['quiet_cantor', 'quiet_cantor'], title: 'The Quiet Cloister', win: 'cath.cloister.inside' } }],
  },
  'cath.cloister': {
    title: 'The Quiet Cloister', region: 'saltmarrow',
    text: [`Pell leads you down a stair behind the ossuary, through a door she says she found as a novice and never told anyone about, and up into the cloister walk. Two cantors in grey stand at the end of it. They haven't seen you yet.`],
    choices: [
      { text: 'Take them before they turn.', combat: { enemies: ['quiet_cantor', 'quiet_cantor'], title: 'The Quiet Cloister', win: 'cath.cloister.inside', intro: 'You come up behind them fast.' }, do: ['approve:pell+1'] },
    ],
  },
  'cath.cloister.inside': {
    title: 'The Listeners', region: 'saltmarrow',
    text: [
      `The cloister garth is a square of grass with benches round it, and on the benches sit the listeners. Forty or fifty people, in clean grey wool, heads tilted, perfectly still. Fishermen, a girl younger than you, a man in a merchant's coat. They are listening to something under the ground. Their lips move together, counting.`,
      `Ysolde is on the end of the third bench. Her hair has been cut short. She is counting with the others, and she is a fraction ahead of them.`,
      { if: { not: 'flag:ysolde_state=lost' }, text: `When you kneel in front of her, she stops. "You took your time," she says, very quietly. "Get me out. I can hear them so clearly in here, {name}. I'm frightened I'll stop wanting to leave."` },
      { if: 'flag:ysolde_state=lost', text: `When you kneel in front of her, she stops, and looks at you, and something moves behind her face like a fish under ice. She puts her hand out. You take it.` },
      `You can't take them all. You can take her.`,
    ],
    onEnter: ['xp:60', 'rep:choir-2'],
    choices: [{ text: 'Lead her out.', go: 'cath.cloister.corvin' }],
  },
  'cath.cloister.corvin': {
    title: 'The Cloister Door', region: 'saltmarrow',
    text: [
      `Brother Corvin Ashe is standing in the cloister doorway with his censer smoking on its chain, as if he's been waiting a while.`,
      `"She's needed," he says. "I'm sorry. Truly. Mm." He lets out a yard of chain. "Put her back on the bench, and walk away, and that's the end of it. Peace."`,
    ],
    choices: [
      { text: 'Put Ysolde behind you and fight him.', combat: { enemies: ['verger_captain'], title: 'Brother Corvin', win: 'cath.cloister.won', noFlee: true, lose: 'cath.cloister.lost' } },
    ],
  },
  'cath.cloister.lost': {
    title: 'The Cloister Door', region: 'saltmarrow',
    text: [`You wake on the cathedral steps in the rain with your head split open. Someone has left your pack beside you. Ysolde is not with you. Through the cloister wall, faint, you can hear fifty people counting.`],
    onEnter: ['day:+1'],
    choices: [{ text: 'Get up.', go: 'cath.steps' }],
  },
  'cath.cloister.won': {
    title: 'The Cloister Door', region: 'saltmarrow',
    text: [
      `Corvin goes down on one knee, and then sits, heavily, with his back to the cloister wall and the censer smoking in the grass beside him. "Go on, then," he says. "Go on. Mm. Go on."`,
      `You go.`,
    ],
    onEnter: ['set:corvin_beaten', 'quest:a2_cloister:done', 'set:ysolde_cloister=rescued', 'log:Brought Ysolde out of the Quiet Cloister past Brother Corvin.'],
    choices: [{ text: 'Get her down the hill.', go: 'cath.cloister.where' }],
  },
  'cath.cloister.where': {
    title: 'Where Ysolde Goes', region: 'saltmarrow',
    text: [
      `You get Ysolde down to the quay wrapped in your coat. She keeps stopping to listen to the ground. You can't keep her in a room at the Gull and Censer, and she can't go back up the hill.`,
      `The Sedgekin would take her back up the river to the Reedwife Circle, where they let the Quiet have people gently. Lantern Row's Clear Rooms would keep her mind sharp under a bronze lamp, for a price. Or there's the morning barge up the river to Lowgate, and her own chair by her own stove, and Dunstan next door.`,
    ],
    choices: [
      { text: 'The Sedgekin. Lark and her people will take her up the river to the Reedwife Circle.', go: 'act2.start', do: ['set:ysolde_with=reed', 'rep:reed+1', 'log:Took Ysolde to the Sedgekin of the Saltings.'] },
      { text: 'The Clear Rooms on Lantern Row.', go: 'act2.start', do: ['set:ysolde_with=company', 'rep:company+1', 'log:Took Ysolde to the Company\'s Clear Rooms.'] },
      { text: 'The barge home to Lowgate.', go: 'act2.start', do: ['set:ysolde_with=self', 'set:ysolde_sent_home', 'log:Sent Ysolde home to Lowgate.'] },
    ],
  },
});
