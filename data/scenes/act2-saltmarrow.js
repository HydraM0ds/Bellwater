/* ACT II: SALTMARROW — hub, inn, arrival and Ysolde news.
   Threads: act2-cathedral.js (Choir), act2-lantern.js (Company), act2-saltings.js (Sedgekin),
   act2-fognight.js (Fog Night, the tally-book, the end of the act).
   Fog Night starts when you return to the quay having heard all three powers, or two of them and two days have passed. */
RPG.plan = RPG.plan || {};
RPG.plan.act2 = { title: 'Act II: Saltmarrow', status: 'written', note: 'See the header of data/act2-data.js for the flags Act III should read.' };

const heardN = S => ['a2_heard_choir', 'a2_heard_company', 'a2_heard_reed'].filter(f => S.flags[f]).length;
const fogReady = { all: [S => heardN(S) >= 3 || (heardN(S) >= 2 && S.day >= (S.flags.a2_day || 0) + 2), '!flag:fog_started'] };

RPG.addScenes({
  'act2.start': {
    title: 'Saltmarrow Quay', region: 'saltmarrow', hub: true,
    redirect: [
      { if: '!flag:a2_greeted', go: 'a2.arrival' },
      { if: fogReady, go: 'a2.fog.eve' },
    ],
    onEnter: [{ if: '!flag:a2_arrived', do: ['set:a2_arrived', S => { S.flags.a2_day = S.day; }, 'quest:tally_secret', 'quest:tally_secret:threads', 'quest:a2_choir', 'quest:a2_company', 'quest:a2_saltings', 'log:Arrived in Saltmarrow.'] }],
    text: [
      { if: '!flag:fog_done', text: [
        `The quay runs the length of the river-mouth: warehouses, chandlers, fish-stalls, the masts of the salt-fleet. Above it the city climbs its chalk hill in steps and alleys to the Cathedral of the Peal. East along the water, the glass roofs of Lantern Row glitter. West, below the harbour wall, the stilt-shacks of the Saltings stand out on the mud.`,
        `The fog lies along the mudflats like a sleeping animal. Every door on the quay has a bell tied to it, and every few minutes, when the wind turns, they all ring at once.`,
      ] },
      { if: 'flag:fog_done', text: `The quay after Fog Night: shutters broken, bells cut from doors and lying in the gutters, and the fog drawn back to the mudflats, thinner, waiting. People are sweeping up. Nobody is talking much.` },
      { if: '!flag:fog_done', text: { if: S => heardN(S) >= 1, text: `~The harbour-master has hung a red lantern on the breakwater: fog warning. The fishwives say the bad night is coming in a day or two.` } },
    ],
    choices: [
      { text: 'The Gull and Censer (inn).', go: 'a2.inn' },
      { text: 'Climb to Cathedral Hill.', go: 'cath.steps' },
      { text: 'Walk east to Lantern Row.', go: 'lr.gate' },
      { text: 'Go down to the Saltings.', go: 'salt.flats' },
      { text: 'Bellfounders\' Lane.', go: 'a2.lane_cordon', if: '!flag:tally_done' },
      { text: 'Go to Bellfounders\' Lane. It\'s time.', go: 'a2.lane', if: ['flag:tally_done', 'act=2'], primary: true },
      { text: 'Browse the quayside stalls.', shop: 'quay' },
    ],
  },
  'a2.arrival': {
    title: 'Saltmarrow', region: 'saltmarrow',
    onEnter: ['set:a2_greeted'],
    text: [
      `Two days down the river the fen gives way to salt-marsh, the salt-marsh to mudflat, and then the city stands up out of the estuary: forty thousand people on a hill of chalk, crowned by the Cathedral of the Peal, whose bell-tower is the tallest thing between here and the sea.`,
      `The fog has got here before you. It lies along the mudflats like a sleeping animal. On the quay, the well-to-do walk under small humming lanterns, and the poor have tied bells to their doors.`,
      { if: 'flag:ysolde_with=choir', text: `Sister Pell is waiting at the foot of the quay steps in a grey cloak that is too thin for the wind. She has been crying, and has stopped, and her face has set. "They've moved her," she says, before you can ask. "Ysolde. Two days ago. Come up the hill when you can. I'll explain. Bells keep you." She goes before anyone sees her talking to you.` },
      { if: 'flag:ysolde_with=company', text: `A young man in Company green is waiting with a brass lantern and a card. "Mr Pennick, clerk to the Director. With the Director's compliments: he would be delighted to receive you on Lantern Row at your earliest convenience." He bows. "Mistress Marr is comfortable, all costs met, and asks after you daily."` },
      { if: 'flag:ysolde_with=reed', text: `A Sedgekin girl of about twelve, mud to the knees, falls into step beside you on the quay. "You'm the counter," she says. "I'm Lark. Reedwife wants ye down the Saltings. An' your old woman's well. She sent ye this." It's a scrap of birch bark with a column of numbers on it, counting down.` },
      { if: 'flag:ysolde_with=self', text: `Nobody meets you. You stand on the quay with your pack, the tally-book heavy in it, and the city goes on around you as if the fog were weather.` },
      { if: 'flag:wren_left_act1', text: `~Down by the Company wharf, you could swear you see a woman in a sealskin suit climbing into a Lantern Company launch. Then it pulls away into the fog.` },
    ],
    choices: [{ text: 'Walk up onto the quay.', go: 'act2.start' }],
  },
  'a2.lane_cordon': {
    title: 'Bellfounders\' Lane', region: 'saltmarrow',
    text: [
      `Bellfounders' Lane runs down to the harbour from the old guild quarter, a steep cobbled street of empty workshops with great bell-shaped doorways. Three hundred years ago this is where Canticle's bells were cast.`,
      `Now there is a Company fence across the top of it, with lamplighters on the gate. Behind the fence, under canvas, you hear picks. Something is being dug.`,
      { if: 'flag:fog_done', text: `~Since Fog Night there are cracks in the cobbles below the fence, and the lamplighters keep looking down at them.` },
    ],
    choices: [
      { text: '"What are you digging?"', once: true, go: 'a2.lane_cordon2' },
      { text: 'Back to the quay.', go: 'act2.start' },
    ],
  },
  'a2.lane_cordon2': {
    title: 'Bellfounders\' Lane', region: 'saltmarrow',
    text: [`"Drains," says the lamplighter on the gate, and looks at you until you go away. Behind him, someone is lowering a bucket into the ground on a very long rope.`],
    onEnter: ['set:saw_dig'],
    choices: [{ text: 'Back to the quay.', go: 'act2.start' }],
  },

  'a2.inn': {
    title: 'The Gull and Censer', region: 'saltmarrow',
    text: [
      { if: 'first', text: `A sailors' inn with a ship's figurehead over the door: a woman holding a censer, her paint long gone. Inside it is low, smoky and loud. The landlady, Dorrit Vane, has one eye and a voice that could call a ship in from the bar. She rents you a room before you ask for one.` },
      { if: '!first', text: `The Gull and Censer: smoke, fiddles, the smell of wet rope. Dorrit lifts her chin at you from behind the taps.` },
      { if: S => Object.keys(S.comp).some(id => S.comp[id].reserve && !S.comp[id].dead && !S.party.includes(id)), text: S => `~${Object.keys(S.comp).filter(id => S.comp[id].reserve && !S.comp[id].dead && !S.party.includes(id)).map(id => RPG.companions[id].name).join(' and ')} ${Object.keys(S.comp).filter(id => S.comp[id].reserve && !S.comp[id].dead && !S.party.includes(id)).length > 1 ? 'are' : 'is'} at the corner table, waiting for you.` },
      { if: 'flag:fog_done', text: `Half the tables are empty tonight. Dorrit has a black ribbon on the taps.` },
    ],
    choices: [
      { text: '"What\'s the talk on the quay?"', once: true, go: 'a2.inn.talk' },
      { text: '"Any letters for me?"', if: [{ any: ['flag:ysolde_with=self', 'flag:ysolde_with=reed'] }, '!flag:got_dunstan_letter'], go: 'a2.inn.letter' },
      { text: 'Change who comes with you.', if: S => Object.keys(S.comp).some(id => S.comp[id].reserve && !S.comp[id].dead && !S.party.includes(id)) || S.party.length > 0, go: 'a2.party' },
      { text: 'Take a room for the night.', rest: { cost: 5, text: 'The room is the size of a coffin and smells of tar. You sleep like a stone.' } },
      { text: 'Back to the quay.', go: 'act2.start' },
    ],
  },
  'a2.inn.talk': {
    title: 'The Gull and Censer', region: 'saltmarrow',
    text: [
      `"Talk?" Dorrit pulls a pint. "Fog, fog, and more fog, my duck. Choir says ring your bells and batten your doors. Company says buy a lantern. The Saltings folk say nothing, which is what they always say, bless 'em."`,
      `"And the Company's got men digging up Bellfounders' Lane by night and calling it drains. Drains! And there's a fog-lamp lit on the breakwater, and the old salts say there's a night coming when it'll roll right in over the wall, mark me." She slides the pint across. "Get that down you. On the house. Nobody's paying for nothing this week; feels like ill luck to take coin."`,
    ],
    choices: [{ text: 'Go on.', go: 'a2.inn' }],
  },
  'a2.inn.letter': {
    title: 'A Letter from Lowgate', region: 'saltmarrow',
    onEnter: ['set:got_dunstan_letter', { if: { not: 'flag:ysolde_state=lost' }, do: ['give:ysolde_letter', 'set:ysolde_insight'] }],
    text: [
      { if: 'flag:ysolde_with=self', text: [
        `Dorrit gives you a letter in a big, careful, unpractised hand. It's from Dunstan.`,
        `*Dear Ash. Mistress Marr is well and counting. She cannot write so well now so I am to write it for her. The count at dusk is low and the fog is in the lock. Merle is coming home. Mistress Marr says to tell you this and I have copied it exact:*`,
        { if: { not: 'flag:ysolde_state=lost' }, text: `There follow two pages of numbers and parish names in Dunstan's hand, copied stroke by stroke from something he couldn't read, and a sketch-map of the fen with rings on it. At the bottom, underlined twice: *NOT ONLY SHORTENED. LETTING GO. FROM OUTSIDE IN.*` },
        { if: 'flag:ysolde_state=lost', text: `There is a page of numbers that don't mean anything, and at the bottom: *She asked me who you were. I told her. She said that was nice.*` },
      ] },
      { if: 'flag:ysolde_with=reed', text: [
        `Lark has left something with Dorrit for you: a bundle of birch-bark strips tied with reed, every one covered in Ysolde's small square figures. Lark has added, in charcoal, *FROM THE CIRCLE. SHE IS SINGING A LOT.*`,
        { if: { not: 'flag:ysolde_state=lost' }, text: `Laid out in order on the table, the strips are a list of silenced bells with the drowned parish beside each one, and a map of rings, starting at the edge of the fen and moving inward. At the end she has scratched: *Not only shortened. Someone below is letting go. Outside in.*` },
        { if: 'flag:ysolde_state=lost', text: `The figures are beautiful and mean nothing. She has drawn a heron at the bottom of one, and a bell, and a little figure with a pencil.` },
      ] },
    ],
    choices: [{ text: 'Fold it away.', go: 'a2.inn' }],
  },
  'a2.party': {
    title: 'Your Company', region: 'saltmarrow',
    text: [
      S => `Two can walk at your side; the rest wait here. With you now: ${S.party.length ? S.party.map(id => RPG.companions[id].name).join(' and ') : 'no one'}.`,
    ],
    choices: S => {
      const list = [];
      S.party.forEach(id => list.push({ text: `Ask ${RPG.companions[id].name} to wait here.`, do: [`bench:${id}`], go: 'a2.party' }));
      Object.keys(S.comp).forEach(id => {
        const c = S.comp[id];
        if (c.reserve && !c.dead && !S.party.includes(id)) list.push({ text: `Bring ${RPG.companions[id].name} along.`, req: () => S.party.length < RPG.maxParty, reqText: 'two already with you', do: [`join:${id}`], go: 'a2.party' });
      });
      list.push({ text: 'Done.', go: 'a2.inn' });
      return list;
    },
  },
});
