/* ACT I, part 1: the prologue and Lowgate.
   Flags used across Act I:
     bells (number at last dusk) · boat · knows_chapel · wren_promised_bronze · pike_hunger / pike_dead
     dunstan (choir|reed|company|self) · crate (company|choir|reed|kept) · gibbet (fought|talked|reported)
     found_ysolde · ysolde_state (lucid|fading|lost) · ysolde_with (choir|reed|company|self) · clapper (taken|left)
     read_hymnal · vell_named · act1_done */

RPG.on('dusk', (S, api) => {
  if (S.act !== 1) return;
  const keep = S.flags.clapper === 'left' && !S.flags.clapper_rang;
  if (keep) { S.flags.clapper_rang = true; api.note('check', 'Dusk. You count the bells under the water, and the seventy-sixth rings again, cracked and sweet. ' + api.heard(S.flags.bells) + '.'); return; }
  S.flags.bells = Math.max(60, (S.flags.bells || 76) - 1);
  api.note('check', `Dusk. Wherever you are, you stop and count the bells under the water: ${api.heard(S.flags.bells)}.`);
  api.chronicle(`The dusk count was ${S.flags.bells}.`);
  if (S.quests.pike && S.quests.pike.status === 'active') {
    S.flags.pike_hunger = (S.flags.pike_hunger || 0) + 1;
    if (S.flags.pike_hunger >= 4) { S.flags.pike_dead = true; api.run('quest:pike:failed'); }
  }
  if (!S.flags.found_ysolde) {
    if (S.day === 6) api.note('loss', 'Ysolde has been gone five nights now.');
    if (S.day === 9) api.note('loss', 'Eight nights. You try to picture Ysolde\'s face and it takes longer than it should.');
  }
});
RPG.addVars({
  bells: S => S.flags.bells || 76,
  ysolde_days: S => S.day - 1,
});

RPG.addScenes({
  'prologue.start': {
    title: 'Dusk at Lowgate Lock', region: 'lowgate',
    onFirst: ['set:bells=77'],
    text: [
      `The toll-tower of Lowgate is the only stone building for nine miles, and it leans. From its top you can see the whole of the Fenmark going grey: the river coming in from the west, the stilt-village around the lock, and east, the Sallow Fen, reed and water to the edge of sight.`,
      `Ysolde Marr sits on the parapet with the tally-book on her knees. She has been toll-warden for thirty years. You have been her apprentice for four.`,
      `"Sun's touching," she says. "Pencil."`,
      `Under the water, somewhere east, the first bell rings.`,
    ],
    choices: [{ text: 'Count with her.', go: 'prologue.count' }],
  },
  'prologue.count': {
    title: 'The Count',
    text: [
      `They ring from under the marsh, one at a time, each a little further off or a little nearer. Bronze voices, softened by three hundred years of water. You mark each one on the slate as Ysolde marks it in the book. You have done this every dusk for four years. You could do it asleep.`,
      `Seventy. Seventy-one. The seventy-second is the deep one that you feel in the tower stones. Seventy-four, seventy-five.`,
      `Seventy-six.`,
      `You wait for the seventy-seventh, the little high one that always sounds like a question. The water is flat. A heron lifts out of the reeds. Nothing.`,
      `Ysolde's pencil has stopped above the page.`,
    ],
    onEnter: ['set:bells=76'],
    choices: [
      { text: '"Was that seventy-six?"', go: 'prologue.talk', do: ['set:pro_asked'] },
      { text: '"Maybe I miscounted."', go: 'prologue.talk', do: ['set:pro_doubt'] },
      { text: 'Say nothing. Write down 76.', go: 'prologue.talk', do: ['set:pro_wrote'] },
    ],
  },
  'prologue.talk': {
    title: 'Seventy-Six',
    text: [
      { if: 'flag:pro_doubt', text: `"You didn't." Ysolde's voice is very even. "Neither did I."` },
      { if: 'flag:pro_asked', text: `"It was." She says it like a door closing.` },
      { if: 'flag:pro_wrote', text: `You write it. Ysolde watches you do it and then, slowly, writes it too. The pencil tears the page a little.` },
      `She closes the book. Her thumb stays between the pages, keeping the place.`,
      `"Three hundred and eleven years of keepers," she says. "Every one of them wrote seventy-seven. My teacher wrote it. Hers wrote it. Seventy-seven, down the page, like a fence."`,
    ],
    choices: [
      { text: '"What happens when a bell stops?"', once: true, go: 'prologue.quiet' },
      { text: '"Why do they ring at all?"', once: true, go: 'prologue.canticle' },
      { text: '"What are we going to do?"', go: 'prologue.plan' },
    ],
  },
  'prologue.quiet': {
    title: 'Seventy-Six',
    text: [
      `"You know the stories. Same as I do." She looks east. "The Quiet. Fog that doesn't wet you. Folk walk out in it and come back short. Short their names. Short their children's names. Short why they went."`,
      `"Choir says the bells hold it under. Reed-folk say the bells hold something else under, and the Quiet's only its breath." She shrugs. "Never cared which. I count. Counting's the job. One, two, write it down."`,
    ],
    choices: [
      { text: '"Why do they ring at all?"', once: true, if: '!visited:prologue.canticle', go: 'prologue.canticle' },
      { text: '"What are we going to do?"', go: 'prologue.plan' },
    ],
  },
  'prologue.canticle': {
    title: 'Seventy-Six',
    text: [
      `"Canticle." She says it the way people say the names of the dead. "Cathedral-city. Seventy-seven bells. Biggest founding there ever was. One evening they rang the lot at once, the Great Peal, and the ground opened and the whole city went down into the mere. Bells, bishops, ringers. All of it. Not one left over."`,
      `"And every dusk since, the bells ring by themselves. Somebody down there's still got hold of the ropes." She almost smiles. "That's what the Choir sings, anyhow. Saint Anselm and his drowned ringers."`,
    ],
    choices: [
      { text: '"What happens when a bell stops?"', once: true, if: '!visited:prologue.quiet', go: 'prologue.quiet' },
      { text: '"What are we going to do?"', go: 'prologue.plan' },
    ],
  },
  'prologue.plan': {
    title: 'Seventy-Six',
    text: [
      `"We're going to have supper," Ysolde says, "and you're going to feed the pike, and tomorrow we count again. Same as always. And if it's seventy-six twice, I write to Saltmarrow. Twice is a fact. Once is a mistake."`,
      `She doesn't look at you while she says it. She is looking east, at the place where the fen goes dark first. You have seen her look at the river that way before a flood.`,
    ],
    choices: [{ text: 'Go down to supper.', go: 'prologue.night' }],
  },
  'prologue.night': {
    title: 'Night in the Toll-house',
    text: [
      `Supper is bread and smoked eel. Ysolde eats almost none of it. She sits with the tally-book open, turning the pages back, year by year, as if looking for something written in the margins.`,
      `You go up to your cot under the eaves. The lock-water slaps the pilings. Some time after midnight you wake: Ysolde is moving below, quietly, the way she moves when she doesn't want to wake you. A drawer. The creak of her oilskin. The lantern-shutter.`,
    ],
    choices: [
      { text: 'Go down and ask what she\'s doing.', go: 'prologue.caught' },
      { text: 'Stay where you are. She\'s the warden.', go: 'lowgate.morning', do: ['set:pro_slept'] },
    ],
  },
  'prologue.caught': {
    title: 'Night in the Toll-house',
    text: [
      `She is at the door in her oilskin, the lantern shuttered, the tally-book wrapped in waxed cloth under her arm. She doesn't look surprised to see you. She looks tired.`,
      `"Go back to bed, {name}."`,
      `"Where are you going?"`,
      `"To listen." She puts something cold into your hand: her counting beads, seventy-seven of them on a waxed cord. "Count tomorrow, if I'm not back. Count proper. Don't round up because you're hoping. Hope's not a number."`,
      `Then she's gone, and you hear the punt bump the pilings and the pole go into the water, east.`,
    ],
    onFirst: ['give:counting_bead', 'set:pro_caught'],
    choices: [{ text: 'Lie awake until dawn.', go: 'lowgate.morning' }],
  },

  'lowgate.morning': {
    title: 'The Empty Hook', region: 'lowgate',
    onFirst: [S => { S.day = 2; }, 'give:ysolde_note', 'quest:missing_warden', 'quest:pike', 'log:Ysolde Marr went out onto the fen before dawn.'],
    text: [
      { if: 'flag:pro_slept', text: `You wake late. The toll-house is cold and the stove is out. Ysolde's oilskin is gone from its hook, and her punt is gone from the pilings.` },
      { if: 'flag:pro_caught', text: `Dawn comes up white. The punt has not come back.` },
      `There is a note on the door, pinned with a fish-hook. Ysolde's handwriting, small and square:`,
      `*Mind the gates. Count every dusk, even if you don't like the number. Don't follow me.*`,
      `*There is bread in the crock and the pike in the cistern wants feeding. Y.*`,
      `Lowgate is waking up around you: shutters, gulls, someone shouting about nets. Nobody knows yet that the warden is gone.`,
    ],
    choices: [
      { text: 'Go out onto the walkways and ask who saw her leave.', go: 'lowgate.square', primary: true },
      { text: 'Look around the toll-house first.', go: 'lowgate.tollhouse' },
    ],
  },
  'lowgate.square': {
    title: 'Lowgate Walkways', region: 'lowgate', hub: true,
    text: [
      { if: 'first', text: `Lowgate is forty houses on stilts, joined by plank walkways that sway when someone heavy walks on them. The lock sits in the middle like a stone heart: two great timber gates, the toll-tower leaning over them.` },
      { if: '!flag:act1_done', text: [
        { if: 'flag:bells>=75', text: `Smoke from the eel-smokers drifts across the water. Children are fishing off the inn's back steps. Everything is ordinary, and you hate it a little for that.` },
        { if: 'flag:bells<=74', text: `There is a faint haze over the fen this morning that doesn't burn off. People keep glancing east, then away. Old Gannet has hung a horseshoe over his door that wasn't there yesterday.` },
      ] },
      { if: 'flag:act1_done', text: `The fog sits in the reeds at the edge of the village now, white and patient. Doors are shut that are never shut. Somebody has chalked bells on every post along the walkway.` },
      `From here you can reach the toll-house, the Brackish Lamb, the Marrow-chapel, Dray's trading post, Granny Sedge's hut at the reed edge, and the jetty.`,
    ],
    choices: [
      { text: 'The toll-house (home).', go: 'lowgate.tollhouse' },
      { text: 'The Brackish Lamb (inn).', go: 'lowgate.lamb' },
      { text: 'The Marrow-chapel.', go: 'lowgate.chapel' },
      { text: 'Dray\'s trading post.', go: 'lowgate.dray' },
      { text: 'Granny Sedge\'s hut.', go: 'lowgate.sedge' },
      { text: 'The jetty.', go: 'lowgate.jetty' },
      { text: 'Dunstan the net-mender\'s house.', if: 'quest:forgotten_name:started', go: 'lowgate.dunstan' },
      { text: 'The weir, where Gannet\'s traps are.', if: 'quest:weir:active', go: 'lowgate.weir' },
      { text: 'Go to the end of the walkway, where the fog is.', if: ['flag:act1_done', 'act=1'], go: 'lowgate.departure', primary: true },
    ],
  },

  'lowgate.tollhouse': {
    title: 'The Toll-house', region: 'lowgate',
    text: [
      `One room below, one under the eaves. Gate-chains on the wall, tide tables, Ysolde's chair with the shape of her in it. In the floor, a hatch opens onto the cistern where the pike lives.`,
      { if: 'flag:pike_dead', text: `~The cistern smells. You don't open the hatch any more.` },
      { if: '!flag:pike_dead', text: `~Something heavy turns in the cistern water when your shadow crosses the hatch.` },
      { if: 'flag:ysolde_with=self', text: `Ysolde sits by the stove with the tally-book, running her finger down the columns. Sometimes she looks up at you and you watch her find your name. It takes a moment longer every day.` },
    ],
    choices: [
      { text: 'Feed the pike an eel pie.', if: ['!flag:pike_dead', 'quest:pike:active'], req: 'item:eel_pie', reqText: 'no eel pie', go: 'lowgate.pike', do: ['take:eel_pie', 'set:pike_hunger=0', 'add:pike_fed+1'] },
      { text: 'Feed the pike an eel skin.', if: ['!flag:pike_dead', 'quest:pike:active', 'item:eel_skin'], go: 'lowgate.pike', do: ['take:eel_skin', 'set:pike_hunger=0', 'add:pike_fed+1'] },
      { text: 'Search Ysolde\'s shelf for anything about the bells.', if: '!flag:read_chart', go: 'lowgate.chart' },
      { text: 'Look at the old coracle under the stairs.', if: '!flag:boat', go: 'lowgate.coracle' },
      { text: 'Sleep until tomorrow.', rest: { cost: 0, text: 'You sleep in your own bed, with the lock-water talking under the floor.' } },
      { text: 'Do as the note says. Mind the gates, count, and don\'t follow.', if: ['!flag:found_ysolde', '!flag:boat_used'], go: 'lowgate.wait1' },
      { text: 'Go back out.', go: 'lowgate.square' },
    ],
  },
  'lowgate.pike': {
    title: 'The Toll-house', region: 'lowgate',
    text: [
      `You lift the hatch and drop the food in. The water bulges and the food is gone, along with nearly your fingers. A long green-gold back, an eye like a coin, and then just ripples.`,
      { if: 'flag:pike_fed>=3', text: `~It seems to know you now. It hangs in the water under the hatch and watches you, which is not entirely a comfort.` },
    ],
    onEnter: [{ if: ['flag:pike_fed>=3', 'quest:pike:active'], do: ['quest:pike:done', 'xp:20'] }],
    choices: [{ text: 'Close the hatch.', go: 'lowgate.tollhouse' }],
  },
  'lowgate.chart': {
    title: 'Ysolde\'s Shelf', region: 'lowgate',
    text: [
      `Tide tables, a broken barometer, three almanacs, a tin of buttons. Behind the almanacs, rolled in oilcloth, a chart you have never seen: the Sallow Fen drawn in brown ink, every channel and drowned hamlet. Seventy-seven small circles are scattered over it, each numbered in a careful old hand.`,
      `Most are only guesses, marked with a query. But one, out in the middle of the fen, is drawn firmly and labelled: *76. Under the Chapel of Saint Orrin. Drowned with the parish, Year of the Peal.*`,
      `There is a new pencil mark beside it, in Ysolde's hand. A ring around the 76, pressed so hard it has nearly cut through.`,
    ],
    onFirst: ['set:read_chart', 'set:knows_chapel', { if: 'quest:missing_warden=start', do: 'quest:missing_warden:lead' }, 'xp:15'],
    choices: [{ text: 'Roll the chart up and keep it.', go: 'lowgate.tollhouse' }],
  },
  'lowgate.coracle': {
    title: 'The Old Coracle', region: 'lowgate',
    text: [
      `A round hide boat on a wicker frame, from before Ysolde bought the punt. The hide has dried and split along two seams. It would hold you, just, if somebody caulked it properly.`,
    ],
    choices: [
      { text: 'Caulk it with your pot of pitch.', req: 'item:pitch_pot', reqText: 'needs a pot of pitch', check: { stat: 'wits', dc: 8, pass: 'lowgate.coracle_ok', fail: 'lowgate.coracle_bad' }, do: ['take:pitch_pot'] },
      { text: 'Leave it.', go: 'lowgate.tollhouse' },
    ],
  },
  'lowgate.coracle_ok': {
    title: 'The Old Coracle', region: 'lowgate',
    text: [`You work the pitch into the seams with a hot knife until your eyes stream. When you set the coracle in the lock-water it spins, settles, and holds. It is ugly and it will get you there.`],
    onEnter: ['set:boat', 'set:boat_coracle', 'region:fen', { if: 'quest:missing_warden=start', do: 'quest:missing_warden:boat' }, { if: 'quest:missing_warden=lead', do: 'quest:missing_warden:boat' }, 'xp:15'],
    choices: [{ text: 'Back to the toll-house.', go: 'lowgate.tollhouse' }],
  },
  'lowgate.coracle_bad': {
    title: 'The Old Coracle', region: 'lowgate',
    text: [`The pitch goes on too thick and too cold. When you set the coracle in the water it fills, gently and completely, and sinks to the bottom of the lock with a sigh. You'll need another pot of pitch, and to fish it out.`],
    onEnter: ['hp:-2'],
    choices: [{ text: 'Back to the toll-house.', go: 'lowgate.tollhouse' }],
  },
  'lowgate.wait1': {
    title: 'Minding the Gates', region: 'lowgate',
    text: [
      `You read the note again. *Don't follow me.* She has never once told you something without a reason.`,
      `You could stay. Mind the gates, count the bells, wait. It's what a good apprentice would do. It might even be the right thing.`,
    ],
    choices: [
      { text: 'Stay. Wait for her.', go: 'lowgate.wait2' },
      { text: 'No. Not while the count is falling.', go: 'lowgate.tollhouse' },
    ],
  },
  'lowgate.wait2': {
    title: 'Minding the Gates', region: 'lowgate',
    text: [
      `You open the gates for the morning barges and close them for the evening ones. You take the tolls. At dusk you climb the tower and count.`,
      `Seventy-five. Seventy-four. Seventy-two, the day the rain comes.`,
      `On the ninth day the punt drifts back into the lock by itself, empty, with Ysolde's pole lying across the thwarts. You keep counting.`,
    ],
    choices: [
      { text: 'Keep counting.', go: 'end.stayed' },
      { text: 'Enough. Get in the punt and go.', go: 'lowgate.tollhouse', do: ['set:boat', 'region:fen', 'quest:missing_warden:boat', 'day:+8', 'set:waited'] },
    ],
  },
  'end.stayed': {
    title: 'The Keeper of Lowgate', region: 'lowgate', ending: 'stayed',
    text: [
      `You keep counting for a long time.`,
      `The fog comes up the river in the autumn, and Lowgate empties the way a tide goes out: a family at a time, then all at once. You stay. You mind the gates for barges that no longer come. At dusk you climb the leaning tower and count, and write the number in your own book, because Ysolde's went with her.`,
      `Fifty. Thirty-one. Nine.`,
      `One evening you climb the tower and cannot remember what you are listening for. You sit on the parapet anyway, pencil in hand, until it is dark. It is very quiet. It is, in its way, peaceful.`,
    ],
    choices: [],
  },

  'lowgate.lamb': {
    title: 'The Brackish Lamb', region: 'lowgate',
    text: [
      { if: 'first', text: `The inn is built on a sunk barge and lists four degrees to port; regulars lean the other way without noticing. Hobb Tullow runs it: an enormous man with tiny spectacles who reads novels behind the bar and resents being interrupted.` },
      { if: '!first', text: `The Lamb smells of peat smoke and wet wool. Hobb looks at you over his spectacles and turns a page.` },
      { if: ['flag:bells<=74', '!flag:act1_done'], text: `It's quieter than usual. Two Company men in good boots are drinking in the corner and not talking to anyone.` },
      { if: 'flag:act1_done', text: `Nearly every table is full and nobody is talking. The fiddle hangs on its nail.` },
    ],
    choices: [
      { text: '"Hobb, did you see Ysolde go out last night?"', once: true, go: 'lowgate.lamb.ysolde' },
      { text: '"Anything strange lately?"', once: true, go: 'lowgate.lamb.rumours' },
      { text: '"I need a boat. Can I hire your punt?"', if: ['!flag:boat', 'visited:lowgate.lamb.ysolde'], go: 'lowgate.lamb.boat' },
      { text: 'Buy food and drink.', shop: 'lamb' },
      { text: 'Take a bed for the night.', rest: { cost: 3, text: 'Hobb gives you the small room over the bilge. You sleep like the drowned.' } },
      { text: 'Leave.', go: 'lowgate.square' },
    ],
  },
  'lowgate.lamb.ysolde': {
    title: 'The Brackish Lamb', region: 'lowgate',
    text: [
      `Hobb marks his page with a herring bone. "I was up. Indigestion, the scourge of the literate man. Saw her lamp go under the weir bridge about the second hour, bound east into the Sallow." He frowns. "Moving at a clip, too. She poles like a girl when the mood takes her."`,
      `"East is nothing but reed and the drowned parishes," he adds. "and Saint Orrin's, the old chapel. Steeple still pokes up out of the water like a drowning man's finger. Bell-divers go there. Divers go everywhere they oughtn't; it's practically the job description."`,
    ],
    onFirst: ['set:knows_chapel', { if: 'quest:missing_warden=start', do: 'quest:missing_warden:lead' }],
    choices: [{ text: 'Thank him.', go: 'lowgate.lamb' }],
  },
  'lowgate.lamb.rumours': {
    title: 'The Brackish Lamb', region: 'lowgate',
    text: [
      `"Strange." Hobb considers. "Gannet maintains that something is ripping his eel-traps at the weir. Something large. He wants someone braver than himself to look, which is, as a category, everyone."`,
      `"Dunstan the net-mender came in Tuesday and couldn't recall what he'd come in for. Stood at my bar and wept. Old men do, I grant you. But." He turns a page without looking at it. "And there's a bell-diver at the jetty who owes me eleven marks. Should you encounter her, do mention it. Warmly."`,
    ],
    onFirst: ['quest:weir', 'quest:forgotten_name'],
    choices: [{ text: 'Go on.', go: 'lowgate.lamb' }],
  },
  'lowgate.lamb.boat': {
    title: 'The Brackish Lamb', region: 'lowgate',
    text: [`"My punt?" Hobb takes off his spectacles to look at you properly, which is somehow worse. "Fifteen marks. And if you sink her, you've bought her. Such is commerce."`],
    choices: [
      { text: 'Pay fifteen marks.', cost: 15, go: 'lowgate.lamb.boat_ok' },
      { text: '"Ysolde\'s let you off tolls for ten years, Hobb."', check: { stat: 'voice', dc: 9, pass: 'lowgate.lamb.boat_free', fail: 'lowgate.lamb.boat_no' } },
      { text: 'Not now.', go: 'lowgate.lamb' },
    ],
  },
  'lowgate.lamb.boat_ok': {
    title: 'The Brackish Lamb', region: 'lowgate',
    text: [`He hands you a key on a cork float. "Blue one, under the kitchen window. Mind the bung. She's temperamental, like all the great heroines."`],
    onEnter: ['set:boat', 'region:fen', { if: { any: ['quest:missing_warden=start', 'quest:missing_warden=lead'] }, do: 'quest:missing_warden:boat' }],
    choices: [{ text: 'Back.', go: 'lowgate.lamb' }],
  },
  'lowgate.lamb.boat_free': {
    title: 'The Brackish Lamb', region: 'lowgate',
    text: [`Hobb looks at you a long time. Then he sighs, puts his spectacles back on and slides the key across. "Bring her home. That's the fee."`],
    onEnter: ['set:boat', 'region:fen', 'rep:lowgate+1', { if: { any: ['quest:missing_warden=start', 'quest:missing_warden=lead'] }, do: 'quest:missing_warden:boat' }],
    choices: [{ text: 'Back.', go: 'lowgate.lamb' }],
  },
  'lowgate.lamb.boat_no': {
    title: 'The Brackish Lamb', region: 'lowgate',
    text: [`"She has," Hobb agrees, "and I'm grateful beyond words, and it's still fifteen marks." He goes back to his novel.`],
    choices: [{ text: 'Pay fifteen marks.', cost: 15, go: 'lowgate.lamb.boat_ok' }, { text: 'Leave it.', go: 'lowgate.lamb' }],
  },

  'lowgate.chapel': {
    title: 'The Marrow-chapel', region: 'lowgate',
    text: [
      { if: 'first', text: `A chapel the size of a boathouse, smelling of tallow and river. Instead of an altar there is a single bronze hand-bell on a cushion. Sister Pell is on her knees scrubbing the floor, sleeves rolled up. She is perhaps thirty, sent here from Saltmarrow two years ago for reasons nobody has been told.` },
      { if: '!first', text: `Sister Pell is lighting candles. There are more of them every time you come.` },
      { if: 'flag:bells<=74', text: `She has started ringing the hand-bell at dusk, seventy-seven times, by herself. You can hear it from the toll-tower, a thin brave sound under the big ones.` },
    ],
    choices: [
      { text: '"Ysolde is missing. She went out after the count dropped."', once: true, go: 'lowgate.chapel.ysolde' },
      { text: '"What does the Choir say about bells falling silent?"', once: true, go: 'lowgate.chapel.bells' },
      { text: '"Dunstan is forgetting his daughter. Can the Choir help?"', if: ['quest:forgotten_name=start'], go: 'lowgate.chapel.dunstan' },
      { text: 'Show her the Company crate.', if: ['item:dray_crate', 'quest:drays_crate=opened'], go: 'lowgate.chapel.crate' },
      { text: 'Buy candles and salts.', shop: 'pell' },
      { text: 'Leave.', go: 'lowgate.square' },
    ],
  },
  'lowgate.chapel.ysolde': {
    title: 'The Marrow-chapel', region: 'lowgate',
    text: [
      `Pell sits back on her heels. "Seventy-six." She doesn't ask how you know. "I heard it too. Bells forgive me, I thought I'd counted wrong."`,
      `"If you find her," she says, "bring her to the Choir. Please. If the Quiet has touched her, the cathedral in Saltmarrow has bell-rooms where they ring over the afflicted day and night. *As the bell is struck, so the soul is called home.* It helps. Truly it does." She hesitates. "It's the only thing I know of that does."`,
    ],
    onFirst: ['rep:choir+0'],
    choices: [{ text: 'Go on.', go: 'lowgate.chapel' }],
  },
  'lowgate.chapel.bells': {
    title: 'The Marrow-chapel', region: 'lowgate',
    text: [
      `"That they must be kept ringing, at any cost. *Let no rope go slack while one soul remembers.*" Pell says it like a lesson, then makes a face. "Forgive me. That's the catechism. What I *believe* is that Saint Anselm went down with the ringers so the rest of us could stay up here and remember our children's names. And that if he's tiring, someone ought to help him, not only sing about it."`,
      `"The Precentor in Saltmarrow will know what to do. She always knows," she adds. She sounds like someone who has said that to herself many times.`,
    ],
    onFirst: ['rep:choir+1'],
    choices: [{ text: 'Go on.', go: 'lowgate.chapel' }],
  },
  'lowgate.chapel.dunstan': {
    title: 'The Marrow-chapel', region: 'lowgate',
    text: [
      `Pell is on her feet before you finish. "Dunstan? Since when?" She takes the hand-bell from its cushion, cradling it so it won't sound. "Ringing over them helps. If I go every day at dusk, I can hold it off, by the Peal I can. It'll mean the chapel stays shut those hours, and the Choir will want its candle-tithe. I'll find it somehow. The bells provide."`,
    ],
    choices: [
      { text: '"Please. I\'ll tell him you\'re coming."', go: 'lowgate.chapel', do: ['quest:forgotten_name:choir', 'set:dunstan_plan=choir'] },
      { text: '"Let me ask around first."', go: 'lowgate.chapel' },
    ],
  },
  'lowgate.chapel.crate': {
    title: 'The Marrow-chapel', region: 'lowgate',
    text: [
      `Pell lifts a curl of bronze out of the crate and holds it to the candle. Her face goes completely still.`,
      `"That's bell-metal. Canticle bronze; there's none other like it." Her voice shakes. "They're *scraping* them. The bells that keep us. To *sell*. Anselm forgive them, because I won't." She puts the shaving back very carefully, as if it might hurt someone. "Give it here. I'll send it to the Precentor with a letter that'll take the skin off Dray's backside."`,
    ],
    choices: [
      { text: 'Give her the crate.', go: 'lowgate.chapel', do: ['take:dray_crate', 'set:crate=choir', 'quest:drays_crate:done', 'rep:choir+2', 'rep:company-2', 'xp:30', 'log:Gave Dray\'s crate of bell-bronze to Sister Pell.'] },
      { text: 'Keep it for now.', go: 'lowgate.chapel' },
    ],
  },

  'lowgate.dray': {
    title: 'Dray\'s Trading Post', region: 'lowgate',
    text: [
      { if: 'first', text: `The only building in Lowgate with glass windows, and a brass Lantern Company plaque by the door polished bright enough to signal ships. Corwen Dray is a neat, pleasant man with ink on his cuffs who knows the price of everything in the Fenmark and has never once been seen in a boat.` },
      { if: '!first', text: `Dray looks up from his ledger. "{name}, my friend! And what can the Company do for you today?"` },
      { if: 'flag:crate=choir', text: `~He is perfectly polite to you. He was perfectly polite before. It is different now.` },
    ],
    choices: [
      { text: '"Ysolde has gone missing on the fen."', once: true, go: 'lowgate.dray.ysolde' },
      { text: '"Do you have any work?"', if: '!quest:drays_crate:started', go: 'lowgate.dray.crate' },
      { text: '"What can you do for a man who\'s forgetting?"', if: 'quest:forgotten_name=start', go: 'lowgate.dray.lantern' },
      { text: 'Trade.', shop: 'dray' },
      { text: 'Leave.', go: 'lowgate.square' },
    ],
  },
  'lowgate.dray.ysolde': {
    title: 'Dray\'s Trading Post', region: 'lowgate',
    text: [
      `"I'm sorry to hear it." He seems to mean it. "The fen is no place to be alone just now, no place at all. The Company keeps a barge at the Sallow landing, the *Patience*, under Captain Varrow. Should you go out there, mention my name; she'll see you right. Professional courtesy."`,
      `"And if Mistress Marr has been, ah, *touched*," he says delicately, "the Company's physicians in Saltmarrow have had excellent results with our new lanterns. Excellent. Something to bear in mind, my friend. No obligation."`,
    ],
    choices: [{ text: 'Go on.', go: 'lowgate.dray' }],
  },
  'lowgate.dray.crate': {
    title: 'Dray\'s Trading Post', region: 'lowgate',
    text: [
      `Dray taps a small crate on the counter, no bigger than a loaf, sealed with green Company wax. When you lift it, it is far heavier than it looks.`,
      `"Captain Varrow on the *Patience*, at the Sallow landing. Fifteen marks on signature, and a Company salvage writ, which will save you no end of bother on the fen." He smiles. "Don't open it, there's a good soul. The wax is the Company's word, and the Company's word is, ah, binding."`,
    ],
    choices: [
      { text: 'Take the crate.', go: 'lowgate.dray', do: ['give:dray_crate', 'quest:drays_crate', 'set:crate_taken'] },
      { text: '"What\'s in it?"', go: 'lowgate.dray.crate_ask' },
      { text: 'Not now.', go: 'lowgate.dray' },
    ],
  },
  'lowgate.dray.crate_ask': {
    title: 'Dray\'s Trading Post', region: 'lowgate',
    text: [`"Salvage," Dray says pleasantly, and nothing else, and goes on smiling until you take it or leave it.`],
    choices: [
      { text: 'Take the crate.', go: 'lowgate.dray', do: ['give:dray_crate', 'quest:drays_crate', 'set:crate_taken'] },
      { text: 'Leave it.', go: 'lowgate.dray' },
    ],
  },
  'lowgate.dray.lantern': {
    title: 'Dray\'s Trading Post', region: 'lowgate',
    text: [
      `Dray brightens, and brings out from under the counter a lantern no bigger than a fist. Instead of a wick there is a curl of green-gold metal on a little brass cradle. When he strikes the striker, it doesn't burn. It *hums*, very faintly, and gives off a warm, clear light.`,
      `"Memory-lantern. Keep it lit by the bed and the Quiet can't get a purchase. Twenty marks, and worth every one, I promise you." He winds the shutter. "Very new. Very effective. Supply is, ah, regrettably limited."`,
    ],
    choices: [
      { text: 'Buy it for twenty marks.', cost: 20, go: 'lowgate.dray', do: ['quest:forgotten_name:company', 'set:dunstan_plan=company', 'note:You carry the little lantern carefully. It is warm in your hand.'] },
      { text: '"On credit? I\'m carrying your crate."', if: ['item:dray_crate', '!flag:lantern_credit'], go: 'lowgate.dray', do: ['set:lantern_credit', 'quest:forgotten_name:company', 'set:dunstan_plan=company', 'rep:company+1'] },
      { text: '"What\'s it burning?"', once: true, go: 'lowgate.dray.lantern2' },
      { text: 'Not now.', go: 'lowgate.dray' },
    ],
  },
  'lowgate.dray.lantern2': {
    title: 'Dray\'s Trading Post', region: 'lowgate',
    text: [`"Proprietary," says Dray, and the smile doesn't move at all.`],
    onFirst: ['set:suspect_lantern'],
    choices: [{ text: 'Back.', go: 'lowgate.dray.lantern' }],
  },

  'lowgate.sedge': {
    title: 'Granny Sedge\'s Hut', region: 'lowgate',
    text: [
      { if: 'first', text: `The last hut on the last walkway, half reed and half boat. Bones and bundles hang from the eaves and knock together in the wind. Granny Sedge is Sedgekin, one of the old fen families who were here before Canticle and say so often. She is very small and very old and sitting on her step gutting perch.` },
      { if: '!first', text: `Granny Sedge doesn't look up from her perch. "Back again."` },
    ],
    choices: [
      { text: '"Ysolde has gone out onto the fen."', once: true, go: 'lowgate.sedge.ysolde' },
      { text: '"What do your people say about the bells?"', once: true, go: 'lowgate.sedge.mere' },
      { text: '"Dunstan is forgetting his daughter\'s name."', if: 'quest:forgotten_name=start', go: 'lowgate.sedge.dunstan' },
      { text: 'Look at her shelf.', shop: 'sedge' },
      { text: 'Leave.', go: 'lowgate.square' },
    ],
  },
  'lowgate.sedge.ysolde': {
    title: 'Granny Sedge\'s Hut', region: 'lowgate',
    text: [
      `"Has she now." Sedge flicks perch guts into the water; something below takes them. "Gone to listen, I s'pose. Allus did listen better'n she talked."`,
      `"If you go after her, go by our camp at the Reedwife Circle first. Ask for Mosk. He'm my great-nephew, an' he knows the fen like his own teeth." A gutted perch slaps onto the plank. "An' don't let them bell-priests have her if she's gone strange. They'll ring at her till her ears bleed."`,
    ],
    onFirst: ['set:knows_mosk', 'rep:reed+0'],
    choices: [{ text: 'Go on.', go: 'lowgate.sedge' }],
  },
  'lowgate.sedge.mere': {
    title: 'Granny Sedge\'s Hut', region: 'lowgate',
    text: [
      `"The bells." She sets down her knife. "Your Choir says they ring to keep off the Quiet. My mam said they ring to keep the Mere-mother asleep, an' the Quiet's only her breathin' in her sleep."`,
      `"The mere forgets. That's what water does. A drowned thing rots an' the fen grows up out of it. Your Canticle folk didn't want to rot. So they rang, an' they'm ringin' still, three hundred year, an' nothing down there's been let rest." She picks the knife up again. "Maybe bells stoppin' is the fen gettin' its own back. Maybe it's mercy. I'm too old to be frit of forgettin'."`,
    ],
    onFirst: ['rep:reed+1'],
    choices: [{ text: 'Go on.', go: 'lowgate.sedge' }],
  },
  'lowgate.sedge.dunstan': {
    title: 'Granny Sedge\'s Hut', region: 'lowgate',
    text: [
      `Sedge is quiet a while. Then she pulls a long rush from the bundle by her door and starts knotting it, fast, muttering. When she's done there's a little hard knot like a walnut, threaded on a loop.`,
      `"Name-knot. Tell him say the girl's name into it every mornin' an' wear it at his throat. It holds what you tie into it, long as the reed holds." She drops it in your palm. "It won't stop the Quiet. Nothing stops the Quiet. Only gives him somewhere to keep what he loves while it passes over."`,
    ],
    choices: [
      { text: 'Take the knot.', go: 'lowgate.sedge', do: ['quest:forgotten_name:reed', 'set:dunstan_plan=reed'] },
      { text: '"Let me ask around first."', go: 'lowgate.sedge' },
    ],
  },

  'lowgate.jetty': {
    title: 'The Jetty', region: 'lowgate',
    text: [
      { if: 'first', text: `The long jetty runs out past the lock into open water. At its end, a woman in a sealskin suit is hauling something up on a winch, swearing steadily: a diving bell, an iron pot as tall as a person, streaming weed. She gets it onto the planks, wrenches the hatch open, and out comes a sack that clanks.` },
      { if: 'first', text: `She sees you watching. "Not stolen," she says. "Rescued. There's a difference, love."` },
      { if: ['!first', '!met:wren'], text: `The bell-diver is mending a hose with her teeth.` },
      { if: ['!first', 'met:wren', '!party:wren'], text: `Wren's diving bell sits on the end of the jetty. Wren sits in it, out of the wind, smoking.` },
      `Old Gannet the eel-trapper is coiling line at the landward end, looking sour.`,
    ],
    choices: [
      { text: 'Talk to the bell-diver.', if: '!met:wren', go: 'lowgate.wren' },
      { text: 'Talk to Wren.', if: ['met:wren', '!party:wren', 'alive:wren'], go: 'lowgate.wren.again' },
      { text: 'Talk to Gannet.', go: 'lowgate.gannet' },
      { text: 'Leave.', go: 'lowgate.square' },
    ],
  },
  'lowgate.wren': {
    title: 'The Bell-diver', region: 'lowgate',
    text: [
      `"Wren Asholt." She doesn't offer a hand; hers are bleeding. "You're the warden's apprentice, ain't you? The count kid."`,
      `"Your warden went past me yesterday dawn, out by Saint Orrin's, the drowned chapel. Poling like the devil was on her tail." Wren squints at you. "Then this morning her punt's tied up to the steeple and nobody in it. Didn't go and look. I ain't daft. That chapel's gone proper bad this last month."`,
    ],
    onFirst: ['meet:wren', 'set:knows_chapel', { if: { any: ['quest:missing_warden=start', 'quest:missing_warden=lead'] }, do: 'quest:missing_warden:lead' }],
    choices: [
      { text: '"Bad how?"', once: true, go: 'lowgate.wren.bad' },
      { text: '"Take me there. You have a boat."', go: 'lowgate.wren.ask' },
      { text: '"What\'s in the sack?"', once: true, go: 'lowgate.wren.sack' },
      { text: 'Leave her to it.', go: 'lowgate.jetty' },
    ],
  },
  'lowgate.wren.bad': {
    title: 'The Bell-diver', region: 'lowgate',
    text: [
      `"Lights at night. Singing, but no sound, if you get me. You feel it in your fillings." She taps her jaw. "Choir boat went in a month back. Choirmaster and four novices. Come out with nobody in it. Just drifted out empty, bumping the reeds."`,
    ],
    onFirst: ['set:knows_choir_boat'],
    choices: [{ text: 'Go on.', go: 'lowgate.wren' }],
  },
  'lowgate.wren.sack': {
    title: 'The Bell-diver', region: 'lowgate',
    text: [
      `She opens it: door-knockers, a censer, candlesticks green with age, all bronze. "Drowned parish of Hythe. Nobody's using 'em." She says it fast, like an argument she's had before. "Company pays by the pound for Canticle bronze. Pays better every month. Dunno why and I don't ask. Asking's bad for business."`,
    ],
    onFirst: ['set:knows_bronze_price'],
    choices: [{ text: 'Go on.', go: 'lowgate.wren' }],
  },
  'lowgate.wren.ask': {
    title: 'The Bell-diver', region: 'lowgate',
    text: [
      `Wren laughs. "Into Saint Orrin's? For what, love? Your pretty face?"`,
    ],
    choices: [
      { text: '"Half of any bronze we find in there is yours."', go: 'lowgate.wren.join', do: ['set:wren_promised_bronze', 'approve:wren+1'] },
      { text: '"Hobb says you owe him eleven marks. I\'ll pay it."', cost: 11, go: 'lowgate.wren.join', do: ['approve:wren+1', 'set:paid_wren_debt'] },
      { text: '"Because she\'d do it for you. She lets you tie up here free."', check: { stat: 'voice', dc: 10, pass: 'lowgate.wren.join', fail: 'lowgate.wren.no', passDo: ['approve:wren+2'] } },
      { text: '"Never mind."', go: 'lowgate.jetty' },
    ],
  },
  'lowgate.wren.no': {
    title: 'The Bell-diver', region: 'lowgate',
    text: [`"She does," Wren agrees. "And I'm grateful. And I still ain't going in that chapel for nothing." She goes back to her hose.`],
    choices: [{ text: 'Back.', go: 'lowgate.jetty' }],
  },
  'lowgate.wren.again': {
    title: 'The Jetty', region: 'lowgate',
    text: [`Wren blows smoke at the gulls. "Changed your offer, count kid?"`],
    choices: [
      { text: '"Half of any bronze we find in there is yours."', if: '!flag:wren_promised_bronze', go: 'lowgate.wren.join', do: ['set:wren_promised_bronze', 'approve:wren+1'] },
      { text: '"Hobb says you owe him eleven marks. I\'ll pay it."', if: '!flag:paid_wren_debt', cost: 11, go: 'lowgate.wren.join', do: ['approve:wren+1', 'set:paid_wren_debt'] },
      { text: '"Come with me. I\'ll need you."', if: 'flag:wren_was_with', go: 'lowgate.wren.join' },
      { text: 'Not yet.', go: 'lowgate.jetty' },
    ],
  },
  'lowgate.wren.join': {
    title: 'The Bell-diver', region: 'lowgate',
    text: [
      `Wren looks at you for a long moment, then at the east, then flicks her cigarette into the lock.`,
      `"Fine. But I ain't going down in the bell in there. And if it's singing, we're out. No arguing." She starts coiling hose. "My skiff's the green one. Try not to fall in, count kid."`,
    ],
    onEnter: ['join:wren', 'set:wren_was_with', 'quest:wren_debt', { if: '!flag:boat', do: ['set:boat', 'set:boat_wren', 'region:fen'] }, { if: { any: ['quest:missing_warden=start', 'quest:missing_warden=lead'] }, do: 'quest:missing_warden:boat' }],
    choices: [{ text: 'Back to the jetty.', go: 'lowgate.jetty' }],
  },
  'lowgate.gannet': {
    title: 'Old Gannet', region: 'lowgate',
    text: [
      { if: '!quest:weir:started', text: `"Weir's no good," Gannet says, before you can ask anything. "Thing's in it. Takes the eels out the traps. Takes the traps. Took my second-best gaff, the thieving article." He spits. "Thirty year on this water and never seen the like. Never."` },
      { if: 'quest:weir:active', text: `"Been down the weir yet?" Gannet asks. "No? Then what're you cluttering my step for."` },
      { if: 'quest:weir:done', text: `Gannet nods to you, which from Gannet is a parade. "Traps are full. Have some pies. Don't make a song of it." He gives you two.` },
    ],
    onEnter: [{ if: '!quest:weir:started', do: 'quest:weir' }, { if: ['quest:weir:done', '!flag:gannet_pie'], do: ['set:gannet_pie', 'give:eel_pie*2'] }],
    choices: [
      { text: '"I\'ll go down and look."', if: 'quest:weir:active', go: 'lowgate.weir' },
      { text: 'Leave.', go: 'lowgate.jetty' },
    ],
  },
  'lowgate.weir': {
    title: 'The Weir', region: 'lowgate',
    text: [
      { if: '!flag:weir_eels', text: `Below the lock, the river drops over a wooden weir into a churning pool, and Gannet's traps hang from a gantry over it. Half of them are torn. As you step onto the gantry, the pool *boils*: eels, dozens, and two of them as long as your leg come up over the boards at you.` },
      { if: ['flag:weir_eels', '!quest:weir:done'], text: `The pool is quieter now. Too quiet. Something large moves under the foam, and the whole gantry shudders.` },
      { if: 'quest:weir:done', text: `The weir pool runs clean and loud. Gannet's traps are already full again.` },
    ],
    choices: [
      { text: 'Fight the eels.', if: '!flag:weir_eels', combat: { enemies: ['gulper_eel', 'gulper_eel'], title: 'The Weir', win: 'lowgate.weir', winDo: ['set:weir_eels'], flee: 'lowgate.square' } },
      { text: 'Bait the thing under the weir and fight it.', if: ['flag:weir_eels', '!quest:weir:done'], combat: { enemies: ['eel_mother'], title: 'The Weir-mother', win: 'lowgate.weir.after', flee: 'lowgate.square', intro: 'The foam heaves, and the Weir-mother comes up: an eel as thick as a barrel, old and blind and furious.' } },
      { text: 'Leave.', go: 'lowgate.square' },
    ],
  },
  'lowgate.weir.after': {
    title: 'The Weir', region: 'lowgate',
    text: [
      `The Weir-mother slides back into the pool and doesn't come up. When the water clears you can see her on the bottom, pale and enormous, Gannet's second-best gaff still stuck in her side from some earlier argument.`,
      `In her torn gullet something glints: a small copper lantern-badge, the kind Company boatmen wear. She has been eating more than eels.`,
    ],
    onEnter: ['quest:weir:done', 'set:weir_badge'],
    choices: [{ text: 'Go and tell Gannet.', go: 'lowgate.gannet' }],
  },

  'lowgate.dunstan': {
    title: 'Dunstan\'s House', region: 'lowgate',
    text: [
      { if: 'first', text: `Dunstan's house is full of nets: hanging from the beams, heaped on the chairs, half-mended on his knees. He is a big gentle man with hands like roots. On the table, a tin locket lies open.` },
      { if: 'first', text: `"She's in Saltmarrow," he says, when you ask. "My girl. In service. She writes. Every month she writes, she does." He touches the locket. "It starts with an M. I *know* it starts with an M. Forty years I've known it. Forty years."` },
      { if: ['!first', 'quest:forgotten_name:active'], text: `Dunstan is sitting with the locket, saying M, M, M under his breath like a man trying to start a stubborn engine.` },
      { if: 'quest:forgotten_name:done', text: [
        { if: 'flag:dunstan=choir', text: `Dunstan is mending nets. When the chapel bell begins at dusk he puts the net down and sits very straight, listening, and his lips move: *Merle.*` },
        { if: 'flag:dunstan=reed', text: `Dunstan is mending nets with the reed knot at his throat. Every so often he touches it and smiles.` },
        { if: 'flag:dunstan=company', text: `The little lantern burns by Dunstan's bed, and he is mending nets and humming. He looks well. He looks better than well. He has started to remember things from when he was five.` },
        { if: 'flag:dunstan=self', text: `Merle's letters are stacked by Dunstan's chair, in order, with a ribbon round them. He reads one every morning.` },
      ] },
    ],
    choices: [
      { text: 'Tell him Sister Pell will come and ring over him.', if: 'quest:forgotten_name=choir', go: 'lowgate.dunstan.cure', do: ['set:dunstan=choir', 'rep:choir+1'] },
      { text: 'Give him Granny Sedge\'s name-knot.', if: 'quest:forgotten_name=reed', go: 'lowgate.dunstan.cure', do: ['set:dunstan=reed', 'rep:reed+1'] },
      { text: 'Light the memory-lantern by his bed.', if: 'quest:forgotten_name=company', go: 'lowgate.dunstan.cure', do: ['set:dunstan=company', 'rep:company+1'] },
      { text: 'Look for her letters and read them to him yourself.', if: 'quest:forgotten_name:active', check: { stat: 'voice', dc: 9, pass: 'lowgate.dunstan.letters', fail: 'lowgate.dunstan.letters_fail' } },
      { text: 'Leave.', go: 'lowgate.square' },
    ],
  },
  'lowgate.dunstan.letters': {
    title: 'Dunstan\'s House', region: 'lowgate',
    text: [
      `You find them in the bread crock, of all places: twenty letters in a girl's round hand. You sit on the nets and read the first one aloud, slowly. *Dear Da.* The weather in Saltmarrow. The mistress's terrible dog.`,
      `Halfway down the second page Dunstan says "Merle," quite clearly, and then puts his face in his hands. You keep reading until the stove goes out.`,
    ],
    onEnter: ['set:dunstan=self', 'quest:forgotten_name:done', 'rep:lowgate+1'],
    choices: [{ text: 'Leave him the letters, in order.', go: 'lowgate.square' }],
  },
  'lowgate.dunstan.letters_fail': {
    title: 'Dunstan\'s House', region: 'lowgate',
    text: [`You find the letters and read, but your voice goes wrong on the words and Dunstan only gets more frightened, looking at the pages as if they belong to a stranger. "Who's that from?" he keeps asking. "Who's she? Who's she, then?" You stop, ashamed. This needs something more than you.`],
    choices: [{ text: 'Leave.', go: 'lowgate.square' }],
  },
  'lowgate.dunstan.cure': {
    title: 'Dunstan\'s House', region: 'lowgate',
    text: [
      { if: 'flag:dunstan=choir', text: `Pell comes at dusk with the hand-bell and rings it over Dunstan, slowly, seventy-seven times. Somewhere around the fortieth stroke he says "Merle," and then says it again, astonished, as if he's found a coin in an old coat.` },
      { if: 'flag:dunstan=reed', text: `Dunstan turns the knot over in his huge fingers. "Say it into it?" You nod. He holds it to his mouth, and for a long time nothing, and then a whisper: "...Merle." He ties it at his throat with great care.` },
      { if: 'flag:dunstan=company', text: `The lantern hums. Its light is warm and very clear, and in it Dunstan's face smooths out. "Merle," he says at once, delighted. "Merle, of course! Merle had a dog called Biscuit. Merle was born the flood year. Merle can't abide turnips, never could." He keeps going. He can't stop. Under the lantern's light the bronze curl is a little smaller than it was.` },
    ],
    onEnter: ['quest:forgotten_name:done'],
    choices: [{ text: 'Leave him to it.', go: 'lowgate.square' }],
  },
});
