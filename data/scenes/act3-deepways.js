/* ACT III: THE DEEPWAYS — descent, the camp at the foot of the founders' stair (hub: act3.start),
   campfire talk, the Founders' Halls, the three moulds, and the Speaking Bell.
   Parishes: act3-parishes.js. Seam, Mere-gate and the end of the act: act3-seam.js. Data: data/act3-data.js. */
RPG.plan = RPG.plan || {};
RPG.plan.act3 = { title: 'Act III: The Deepways', status: 'written', note: 'See the header of data/act3-data.js for the flags Act IV should read.' };

RPG.addScenes({
  'act3.start': {
    title: 'The Camp Below', region: 'deepways', hub: true,
    redirect: [{ if: '!flag:a3_descended', go: 'd3.descent' }],
    text: [
      `The founders' stair ends in a cavern the size of a market square, its roof lost in darkness, its floor paved with bronze slag worn smooth by feet three hundred years gone. The expedition has made camp here around a fire of salvaged timber.`,
      { if: 'flag:act2_ally=choir', text: `{choir_lead}'s cantors have set hand-bells on poles around the camp, and one of them rings every few minutes, so that the silence never quite settles.` },
      { if: 'flag:act2_ally=company', text: `Varrow's lamplighters have strung songmetal lamps from iron spikes driven into the rock. The camp is lit like a counting-house, and hums.` },
      { if: 'flag:act2_ally=reed', text: `The Sedgekin have brought reed torches and smoke, and they sit around the fire singing counting songs very quietly, as if not to wake anything.` },
      { if: 'flag:act2_ally=none', text: `Three camps, really: Choir, Company and Sedgekin, each in its own corner of the cavern, each with its own fire, none of them speaking. Yours is the fourth fire, in the middle.` },
      `Roads lead off into the dark: the founders' road east toward the Halls, and three drowned ways going down, each with an old parish name cut over its arch.`,
      { if: 'flag:seam_done', text: `~Beyond the Halls, past the seam, the Mere-gate. You can feel it from here, like a held breath.` },
    ],
    choices: [
      { text: 'Take the founders\' road to the Halls.', go: 'd3.halls' },
      { text: 'The way marked HYTHE.', if: ['visited:d3.halls', '!flag:parish_hythe'], go: 'd3.hythe' },
      { text: 'The way marked S. ORRIN.', if: ['visited:d3.halls', '!flag:parish_orrin'], go: 'd3.orrin' },
      { text: 'The way marked MERROWBY.', if: ['visited:d3.halls', '!flag:parish_merrowby'], go: 'd3.merrowby' },
      { text: 'Go on past the Halls to the songmetal seam.', if: ['quest:d3_main=seam', '!flag:seam_done'], go: 'd3.seam', primary: true },
      { text: 'Go to the Mere-gate.', if: ['flag:seam_done', 'act=3'], go: 'd3.gate', primary: true },
      { text: 'Sit by the fire with your company.', if: S => S.party.length > 0 || Object.values(S.comp).some(c => c.reserve && !c.dead), go: 'd3.campfire' },
      { text: 'The expedition stores.', shop: 'camp' },
      { text: 'Sleep by the fire.', rest: { cost: 0, text: 'You sleep on bronze slag with your pack for a pillow. Far below, the toll goes on.' } },
    ],
  },

  'd3.descent': {
    title: 'The Founders\' Stair', region: 'deepways',
    onEnter: ['quest:d3_main', 'set:bells_start_a3', S => { S.flags.bells_start_a3 = S.flags.bells; }],
    text: [
      `The bronze stair goes down in a long straight flight, and then turns, and goes down again. After the first hundred steps the light from the Lane is a coin above you. After the second hundred it's gone.`,
      `The walls are lined with bell-moulds: hollow clay shapes, bell-sized, set into the rock like the cells of a honeycomb, some still holding their cores. Founders' marks are scratched beside each one. Water drips. The air smells of hot metal, which is impossible, and of the sea.`,
      `And the bells are louder with every step. Not at dusk. Always. A toll and a silence and a toll, as if somebody far below is ringing in their sleep.`,
      { if: 'item:clapper', text: `In your pack the cracked clapper is warm.` },
      `Where the stair levels out into an old furnace-tunnel, something is moving in the cinders.`,
    ],
    choices: [{ text: 'Go on.', combat: { enemies: ['slag_crawler', 'slag_crawler'], title: 'The Furnace Tunnel', win: 'd3.descent2', intro: 'Two long, low shapes come out of the cinders, glowing at the joints.' } }],
  },
  'd3.descent2': {
    title: 'The Diggers', region: 'deepways',
    text: [
      `Past the furnace-tunnel the road widens, and there are tools lying on it: Company picks, a lamp with its curl burned out, a coil of rope. The diggers who went too deep under the Lane.`,
      `They're still here. A dozen of them, sitting along the tunnel walls in their Company green, faces calm, lips moving. Counting. As you come closer they turn their heads, all together, and begin to stand.`,
    ],
    choices: [
      { text: 'Ring the clapper against the wall.', if: 'item:clapper', go: 'd3.descent3', do: ['note:The cracked note goes down the tunnel like a thrown stone. The diggers flinch, and sit, and turn their faces to the wall.', 'xp:40'] },
      { text: 'Slip past along the far wall.', check: { stat: 'grace', dc: 11, pass: 'd3.descent3', fail: 'd3.descent.fight' } },
      { text: 'Fight your way through.', go: 'd3.descent.fight' },
    ],
  },
  'd3.descent.fight': {
    title: 'The Diggers', region: 'deepways',
    text: [`They don't run at you. They walk, arms out, as if you're someone they've been waiting for.`],
    choices: [{ text: 'Fight.', combat: { enemies: ['deep_hushed', 'deep_hushed', 'deep_hushed'], title: 'The Diggers', win: 'd3.descent3' } }],
  },
  'd3.descent3': {
    title: 'The Bottom of the Stair', region: 'deepways',
    onEnter: ['set:a3_descended', 'quest:d3_main:halls', 'log:Reached the bottom of the founders\' stair.'],
    text: [
      `The road opens into a great cavern, and there's light behind you on the stair: the others, coming down.`,
      { if: 'flag:act2_ally=choir', text: `{choir_lead} comes down with twelve cantors, all ringing hand-bells softly, in step. "So," says {choir_lead}, looking round at the dark. "This is where it was made. *Blessed is the mould, and the pour, and the bell.*"` },
      { if: 'flag:act2_ally=company', text: `Captain Varrow comes down with forty lamplighters and seam-guards and a train of mules carrying songmetal lamps. She looks around the cavern the way she looked at your crate: valuing it. "Good," she says. "Adequate. We'll establish a depot here."` },
      { if: 'flag:act2_ally=reed', text: `{reed_lead} comes down with thirty Sedgekin carrying reed torches. They stop at the bottom of the stair and stand very still, listening to the toll. "She'm close," {reed_lead} says. "The Mere-mother. Can ye feel her?"` },
      { if: 'flag:act2_ally=none', text: `They all come: the Choir's cantors, Varrow's lamplighters, a line of Sedgekin with torches. Each group stops at the bottom of the stair, looks at the others, and goes to a different corner of the cavern. Nobody comes to yours.` },
      { if: ['!flag:act2_ally=none', 'flag:tally_given'], text: { if: S => S.flags.tally_given !== 'kept' && S.flags.tally_given !== S.flags.act2_ally, text: `~Somewhere behind them, at a distance, the others are coming down too. Whoever has Ysolde's tally-book will have to come past you to use it.` } },
    ],
    choices: [{ text: 'Make camp.', go: 'act3.start' }],
  },

  'd3.campfire': {
    title: 'The Fire', region: 'deepways',
    text: [
      `The fire cracks. The toll goes on below. Someone has found a pot and is making something that might be soup.`,
    ],
    choices: S => {
      const c = [];
      const here = id => S.party.includes(id) || (S.comp[id] && S.comp[id].reserve && !S.comp[id].dead);
      if (here('wren') && !S.flags.talk3_wren) c.push({ text: 'Sit with Wren.', go: 'd3.talk.wren' });
      if (here('mosk') && !S.flags.talk3_mosk) c.push({ text: 'Sit with Mosk.', go: 'd3.talk.mosk' });
      if (here('pell') && !S.flags.talk3_pell) c.push({ text: 'Sit with Pell.', go: 'd3.talk.pell' });
      c.push({ text: 'Change who comes with you.', go: 'd3.party' });
      c.push({ text: 'Get up.', go: 'act3.start' });
      return c;
    },
  },
  'd3.party': {
    title: 'Your Company', region: 'deepways',
    text: [S => `Two can walk at your side; the rest keep the camp. With you now: ${S.party.length ? S.party.map(id => RPG.companions[id].name).join(' and ') : 'no one'}.`],
    choices: S => {
      const list = [];
      S.party.forEach(id => list.push({ text: `Ask ${RPG.companions[id].name} to keep the camp.`, do: [`bench:${id}`], go: 'd3.party' }));
      Object.keys(S.comp).forEach(id => { const c = S.comp[id]; if (c.reserve && !c.dead && !S.party.includes(id)) list.push({ text: `Bring ${RPG.companions[id].name} along.`, req: () => S.party.length < RPG.maxParty, reqText: 'two already with you', do: [`join:${id}`], go: 'd3.party' }); });
      list.push({ text: 'Done.', go: 'd3.campfire' });
      return list;
    },
  },
  'd3.talk.wren': {
    title: 'Wren', region: 'deepways',
    onEnter: ['set:talk3_wren'],
    text: [
      `Wren is sitting with her back to the cavern wall, as far from the dark as the fire allows. "Been in every drowned steeple 'tween here and the sea," she says, before you can ask. "Never minded. Water's water. It's this I don't like." She tilts her head at the dark. "Rock on top. Nowhere to come up for air."`,
      { if: 'flag:wren_fate=freed_jory', text: `"Jory's at Dorrit's," she says. "Washing pots. Moaning. Coughing less." She doesn't look at you. "I'd have done anything to get him out of there. Nearly did. You know that." It isn't an apology, quite. It isn't not one.` },
      { if: { not: 'flag:wren_fate=freed_jory' }, text: `"Jory's still on the benches," she says. "Every day I'm down here is a day he's filing bronze." She picks at the edge of her hook. "When this is done, I'm getting him out. Whatever it takes. Just so's you know."` },
    ],
    choices: [
      { text: '"You don\'t owe me anything, Wren."', go: 'd3.campfire', do: ['approve:wren+1'] },
      { text: '"We\'ll get him out. Together."', if: { not: 'flag:wren_fate=freed_jory' }, go: 'd3.campfire', do: ['approve:wren+2', 'set:promised_jory'] },
      { text: 'Just sit with her.', go: 'd3.campfire', do: ['approve:wren+1'] },
    ],
  },
  'd3.talk.mosk': {
    title: 'Mosk', region: 'deepways',
    onEnter: ['set:talk3_mosk'],
    text: [
      `Mosk is fletching arrows by firelight, the same as the first night you met him. He doesn't look up.`,
      { if: 'flag:teodric_fate=dead', text: `"Teo used to say bells was a chain," he says after a long time. "He were right. Didn't make him less dead." He tests a fletching. "Whatever's down there. Want to look at it. Want to know was it worth him."` },
      { if: S => ['turned', 'stopped', 'stayed'].includes(S.flags.teodric_fate), text: `"Teo wanted to come," he says. "Told him no. Somebody's to sit with Aunt Asha." He almost smiles. "He'll never forgive me. That's how I know he'm alive."` },
      { if: 'flag:teodric_fate=helped', text: `"You helped Teo bring the tower down," he says. "He'm a hero on the flats now. They sing him." He tests a fletching. "Were children in that tower. Nobody sings them."` },
      `"My people say the Mere-mother ent cruel," he says. "Only big. Like the tide. Ye don't hate the tide." He puts down the arrow. "But I seen what the Quiet does to folk. Don't know no more."`,
    ],
    choices: [
      { text: '"Then we\'ll look at it together, and decide."', go: 'd3.campfire', do: ['approve:mosk+2'] },
      { text: 'Hand him the next arrow.', go: 'd3.campfire', do: ['approve:mosk+1'] },
    ],
  },
  'd3.talk.pell': {
    title: 'Pell', region: 'deepways',
    onEnter: ['set:talk3_pell'],
    text: [
      `Pell has her hand-bell in her lap and isn't ringing it. "I keep waiting to feel holy," she says. "This is the holiest place there is. This is where the bells were *made*. *Blessed is the mould.* And all I feel is cold."`,
      `"I believed the Choir was looking after people. Then I believed Mother Hesketh was doing something terrible for good reasons. Now I think—" She turns the bell over. "I think she believes it. I think she's just as frightened as everyone else. And I don't know what that makes the rest of us. Bells help me, I don't."`,
    ],
    choices: [
      { text: '"It makes us the ones who have to choose."', go: 'd3.campfire', do: ['approve:pell+2'] },
      { text: '"Ring your bell, Pell. It helps the camp."', go: 'd3.campfire', do: ['approve:pell+1', 'note:She rings it, softly. All round the fire, people breathe out.'] },
    ],
  },

  'd3.halls': {
    title: 'The Founders\' Halls', region: 'deepways',
    text: [
      { if: 'first', text: [
        `The founders' road comes out on the lip of a pit so wide you can't see across it. Down in the pit, impossibly, there's light: the dull orange of a forge banked low. Around the pit's rim, in tiers cut into the rock, is a town. Houses. Workshops. Hearths. A street of steps going down.`,
        `And people. Not many. Thin, grey with bronze dust, sitting in their doorways or at their benches, perfectly still. As you come down the steps, one by one, they turn their heads, slowly, as though turning took them years.`,
        `These are the founders who cast Canticle's bells, and came down here alive when the city sank, and never came up.`,
      ] },
      { if: '!first', text: `The Halls: tiers of stone houses around the glowing pit, the founders still at their benches, the steady sound of a single hammer at Ilke's forge.` },
      { if: 'flag:founders_trust', text: `~Some of the founders nod to you now when you pass. One of them has started, very slowly, to sweep a step.` },
    ],
    choices: [
      { text: 'Go down to the forge, where the hammer is.', go: 'd3.ilke' },
      { text: 'The Hearth-mould.', if: ['quest:d3_record:active', '!flag:read_hearth'], go: 'd3.hearth' },
      { text: 'The Tongue-mould.', if: ['quest:d3_record:active', '!flag:read_tongue'], go: 'd3.tongue' },
      { text: 'The Crown-mould, high over the pit.', if: ['quest:d3_record:active', '!flag:read_crown'], go: 'd3.crown' },
      { text: 'The Speaking Bell.', if: 'visited:d3.ilke', go: 'd3.speaking' },
      { text: 'Trade at the forge.', if: 'visited:d3.ilke', shop: 'forge' },
      { text: 'Back to the camp.', go: 'act3.start' },
    ],
  },
  'd3.ilke': {
    title: 'Ilke Brannoch', region: 'deepways',
    redirect: [{ if: ['quest:d3_record:done', '!flag:founders_trust'], go: 'd3.ilke.after' }],
    text: [
      { if: 'first', text: [
        `At the bottom of the pit, at an anvil beside the banked forge, a woman is hammering. She's tall and stooped and grey from head to foot, and when she stops and turns, bronze dust falls from her like flour.`,
        `"Speak," she says. Her voice creaks like a door. "'Tis long since. I lose the shapes of words, an none give me any. Speak thee, and I'll mind them again."`,
        `You tell her your name. You tell her about Lowgate, and the count, and the seventy-sixth bell. She listens, and with every sentence her face comes back a little, the way a drowned thing's colour comes back when you lift it into the light.`,
        `"Ilke Brannoch," she says at last. "Mistress of the Mould. I poured the seventy-second. The great one, that thou feelest in the stones." She looks up the pit toward the world. "Three hundred year and eleven. I tallied, at first. Then the Quiet sat itself down beside me, and I left off."`,
      ] },
      { if: '!first', text: `Ilke puts down her hammer. "Speak," she says. "Keep me minding."` },
    ],
    choices: [
      { text: '"Why did Canticle sink?"', if: '!quest:d3_record:started', go: 'd3.ilke.why' },
      { text: '"Who is ringing the bells?"', once: true, go: 'd3.ilke.anselm' },
      { text: '"What happened to the founders?"', once: true, go: 'd3.ilke.founders' },
      { text: 'Go back up.', go: 'd3.halls' },
    ],
  },
  'd3.ilke.why': {
    title: 'Ilke Brannoch', region: 'deepways',
    onEnter: ['quest:d3_record'],
    text: [
      `Ilke is silent a long time. "I'll not say it," she says. "I said it the once, to a Bishop, and 'twas a lie. The truth is in the moulds. We cast it there so we could ne'er take it back."`,
      `"Three moulds. The Hearth, where we began. The Tongue, where we chose. The Crown, where we struck off. Each hath a plate cast within, and on each plate, what we did." She takes up her hammer. "Read them. Then come and tell me true what thou thinkest of us. I'll want to know."`,
      `"Mind the wights," she adds. "Some of us went sour, down here. Cracked in the cooling. They guard what they're ashamed of."`,
    ],
    choices: [{ text: 'Go.', go: 'd3.halls' }],
  },
  'd3.ilke.anselm': {
    title: 'Ilke Brannoch', region: 'deepways',
    onEnter: ['set:knows_anselm'],
    text: [
      `"Brother Anselm." Ilke's hammer stops in the air. "Bell-ringer of Canticle. He went down with the ropes. All seventy-seven, in his two hands and the hands of his ringers. He's ringing yet." She lowers the hammer. "He tires. Thou canst hear it in the toll, how it drags. A great man's arms, three hundred year."`,
      `"There's a bell in the Halls we kept for tuning, that hums to the toll. The Speaking Bell. Strike it and he'll hear thee. Mayhap he'll answer. He was fond of visitors, once."`,
    ],
    choices: [{ text: 'Go on.', go: 'd3.ilke' }],
  },
  'd3.ilke.founders': {
    title: 'Ilke Brannoch', region: 'deepways',
    text: [
      `"We came down to finish the work," Ilke says. "The Peal split the ground, the city fell, and we were here already at the casting floor, and here we bided. We thought to keep the bells in tune from below." She looks at her own grey hands. "The Quiet came in at the cracks, like damp in a mould. It slays naught. It only makes all things cease to matter. Thou sittest down a moment. Thou risest three hundred year after, because a child out of Lowgate is talking at thee."`,
    ],
    choices: [{ text: 'Go on.', go: 'd3.ilke' }],
  },

  'd3.hearth': {
    title: 'The Hearth-mould', region: 'deepways',
    text: [
      `The Hearth-mould stands in its own chamber off the second tier: a clay bell-shape as tall as a house, split down one side. The chamber is still hot. The clay floor ripples, and stands up, and stands up again, in the shapes of men made of mould.`,
    ],
    choices: [{ text: 'Fight.', combat: { enemies: ['clay_moulder', 'clay_moulder'], title: 'The Hearth', win: 'd3.hearth.read', intro: 'Two mould-golems lumber off the floor, slag glowing in their seams.' } }],
  },
  'd3.hearth.read': {
    title: 'The Hearth-mould', region: 'deepways',
    onEnter: ['set:read_hearth', S => { if (S.flags.read_hearth && S.flags.read_tongue && S.flags.read_crown) RPG.api.run(['give:founders_record', 'quest:d3_record:done']); }],
    text: [
      `Inside the split, cast into the mould's inner face, is a bronze plate, its letters backwards so they'd read true on the bell. You read them in the mirror of your lantern's polished hood.`,
      `*We found it under the mere before ever we built: a silence that ate songs, and names, and grief. Nothing had ever been sung to it. So we called it the Unsung. It did not hate us. It did not know we were there. But wherever it breathed, the fen-folk forgot their dead, and then their living, and then themselves.*`,
    ],
    choices: [{ text: 'Go back.', go: 'd3.halls' }],
  },
  'd3.tongue': {
    title: 'The Tongue-mould', region: 'deepways',
    text: [
      `The Tongue-mould is in a long dark gallery where founder-wights work in a row at nothing, swinging casting-hammers at empty air with a dull rhythm, like a heart. The mould is at the end, and they're between you and it.`,
      { if: 'flag:named_ringers', text: `~You remember the bone chapel at Saint Orrin's, and reading the names. These were people too.` },
    ],
    choices: [
      { text: 'Walk down the line and tell each of them their work is finished.', check: { stat: 'voice', dc: 12, bonus: S => S.flags.named_ringers ? 2 : 0, pass: 'd3.tongue.read', fail: 'd3.tongue.fight', passDo: ['xp:50', 'set:wights_rested'] } },
      { text: 'Fight through them.', go: 'd3.tongue.fight' },
    ],
  },
  'd3.tongue.fight': {
    title: 'The Tongue-mould', region: 'deepways',
    text: [`The hammers stop. Every wight turns.`],
    choices: [{ text: 'Fight.', combat: { enemies: ['founder_wight', 'founder_wight'], title: 'The Tongue', win: 'd3.tongue.read' } }],
  },
  'd3.tongue.read': {
    title: 'The Tongue-mould', region: 'deepways',
    onEnter: ['set:read_tongue', S => { if (S.flags.read_hearth && S.flags.read_tongue && S.flags.read_crown) RPG.api.run(['give:founders_record', 'quest:d3_record:done']); }],
    text: [
      { if: 'flag:wights_rested', text: `One by one, as you speak to them, the wights lower their hammers. Some sit down. One of them says, in a voice like a hinge, "Struck off?" and you say yes, and it lies down on the floor of the gallery like someone going to bed.` },
      `The second plate:`,
      `*We cast seventy-seven bells, one for every parish of the mere, that each parish's voice might be a link in the chain. We knew that a Peal so great would open the ground. We told the Bishop the city would be safe. We lied.*`,
    ],
    choices: [{ text: 'Go back.', go: 'd3.halls' }],
  },
  'd3.crown': {
    title: 'The Crown-mould', region: 'deepways',
    text: [`The Crown-mould hangs high over the casting pit on a cradle of chains, reached by an iron beam no wider than your foot. Below, a long way below, the forge glows.`],
    choices: [
      { text: 'Walk the beam.', check: { stat: 'grace', dc: 11, pass: 'd3.crown.read', fail: 'd3.crown.fall' } },
      { text: 'Haul the cradle over with a rope.', req: 'item:rope', reqText: 'needs rope', check: { stat: 'might', dc: 10, pass: 'd3.crown.read', fail: 'd3.crown.fall' } },
      { text: 'Back.', go: 'd3.halls' },
    ],
  },
  'd3.crown.fall': {
    title: 'The Crown-mould', region: 'deepways',
    text: [`Halfway across, your foot goes. You catch the beam with both arms and hang there over the forge-light, and get yourself back up, shaking, with your ribs on fire. You make it across on your belly.`],
    onEnter: ['hp:-8'],
    choices: [{ text: 'Read the plate.', go: 'd3.crown.read' }],
  },
  'd3.crown.read': {
    title: 'The Crown-mould', region: 'deepways',
    onEnter: ['set:read_crown', S => { if (S.flags.read_hearth && S.flags.read_tongue && S.flags.read_crown) RPG.api.run(['give:founders_record', 'quest:d3_record:done']); }],
    text: [
      `The last plate is small, and newer, its letters cut by hand rather than cast:`,
      `*Brother Anselm alone knew, and went down with the ropes of his own will, and asked only that someone above keep the count, so he would know he was not ringing to no one.*`,
      `You think of Ysolde on the tower parapet with her pencil. Three hundred and eleven years of keepers. Ringing to *someone*.`,
    ],
    choices: [{ text: 'Go back.', go: 'd3.halls' }],
  },
  'd3.ilke.after': {
    title: 'Ilke Brannoch', region: 'deepways',
    text: [
      `Ilke stops hammering when she sees your face. "Thou hast read them."`,
      `"Then thou knowest. We drowned a city to bind a thing that knew not even that it hurt us. And we lied, and Anselm paid." She sets down the hammer. "Say what thou thinkest of us. Plain, as a bell is plain. I've had three hundred year of mine own opinion."`,
    ],
    choices: [
      { text: '"You saved everyone who came after. It doesn\'t make it right. It makes it true."', go: 'd3.ilke.trust', do: ['approve:pell+1'] },
      { text: '"You murdered a city and called it engineering."', go: 'd3.ilke.trust', do: ['set:ilke_judged', 'approve:mosk+1'] },
      { text: '"It\'s not my place to forgive you. Help me now. That\'s what\'s left."', go: 'd3.ilke.trust' },
    ],
  },
  'd3.ilke.trust': {
    title: 'Ilke Brannoch', region: 'deepways',
    onEnter: ['set:founders_trust', 'learn:tuning_strike', 'give:gate_mould', 'xp:60', 'log:Ilke Brannoch and the founders agreed to help.'],
    text: [
      { if: 'flag:ilke_judged', text: `Ilke nods slowly, as if you've confirmed a measurement. "Aye," she says. "Aye. That rings true. I thank thee for not being kind."` },
      { if: '!flag:ilke_judged', text: `Ilke looks at you a long time. "Aye," she says. "That's near enough the shape of it. A rough casting, but true."` },
      `"The way to Canticle is barred by the Mere-gate. We made it, after, to keep the Unsung's breath from coming up the founders' road. It opens to the count: the tally of every bell, rung true. Or to a founder's key." She presses something into your hand: a small clay mould, the negative of a key, still warm. "Pour bronze in that and 'twill open. I'd go myself, but I've forgot the way of climbing."`,
      `"And one thing more." She takes up a tuning-knife and taps your weapon with it, once, listening. "All things have a note they were made to. Strike there, and it forgets what it was about. So." She shows you the stroke. It takes the rest of the evening.`,
    ],
    choices: [{ text: 'Thank her.', go: 'd3.halls' }],
  },

  'd3.speaking': {
    title: 'The Speaking Bell', region: 'deepways',
    redirect: [{ if: 'flag:anselm_spoke', go: 'd3.speaking.again' }],
    text: [
      `On the top tier of the Halls, in a niche of its own, hangs a bell no bigger than a bucket, green-black, with a hammer chained beside it. It's humming, very faintly, in time with the toll.`,
      { if: 'item:clapper', text: `The clapper in your pack is humming with it.` },
      `You strike it.`,
      `The note goes down, and down, further than the pit, further than the rock. It's a long time before anything comes back. When it does, it isn't a sound. It's a voice in the bones of your face, old and gentle and enormously tired.`,
      `*Oh,* it says. *Oh, someone. Hello. Hello. Who's counting?*`,
    ],
    choices: [
      { text: '"My name is {name}. I was Ysolde Marr\'s apprentice. At Lowgate."', go: 'd3.anselm' },
    ],
  },
  'd3.anselm': {
    title: 'The Ringer', region: 'deepways',
    onEnter: ['set:anselm_spoke', 'xp:80', 'log:Spoke with Anselm the Ringer through the Speaking Bell.'],
    text: [
      `*Ysolde.* The voice warms. *Yes. I know her count. Thirty years, never a bell missed. You can feel when someone is listening properly, you know. Like a hand on your shoulder.* A pause. *She's stopped. Hasn't she. I felt her stop.*`,
      `*I'm letting go,* Anselm says. *I should tell you, since you came all this way. From the edges in. Each rope I let go, a parish sleeps. I'm so tired. Three hundred and eleven years. And lately there's no one counting, or they count and write it down for the wrong reasons, and I think: who am I ringing for?*`,
      { if: 'flag:ysolde_insight', text: `~*Not only shortened. Someone below is letting go.* Ysolde worked it out with nothing but a pencil and thirty years of dusks.` },
      `*They're all coming down, aren't they. The bell-priests, the lamp-sellers, the reed-folk. They'll all want something of me. Of her.* The voice falters. *What do you want, {name}?*`,
    ],
    choices: [
      { text: '"I want you to hold on. A little longer. Until we find a better way."', go: 'd3.anselm.end', do: ['set:anselm_answer=hold'] },
      { text: '"I want you to rest. You\'ve rung long enough."', go: 'd3.anselm.end', do: ['set:anselm_answer=release', 'rep:reed+1'] },
      { text: '"I want someone to be counting when you ring. I\'ll count. I promise."', go: 'd3.anselm.end', do: ['set:anselm_answer=count', 'set:anselm_asked'] },
    ],
  },
  'd3.anselm.end': {
    title: 'The Ringer', region: 'deepways',
    text: [
      { if: 'flag:anselm_answer=hold', text: `*A little longer.* A sound that might be a laugh. *That's what I said, the first night. All right. A little longer. Come down to me when you can. I'd like to see a face.*` },
      { if: 'flag:anselm_answer=release', text: `*Rest.* The word goes through the bell like a sigh. *Nobody's ever said that to me. Not once.* A long silence. *Come down. Come and see what you're asking. Then say it again, if you can.*` },
      { if: 'flag:anselm_answer=count', text: `For a long time there is nothing at all. Then: *You don't know what you're promising.* Another silence. *But thank you. Thank you. Come down to me. We'll talk about what it costs.*` },
      `The bell's hum fades back into the toll. Your face is wet. You don't remember starting to cry.`,
      { if: 'party:pell', text: `Pell is on her knees. "That was him," she says. "That was really him. *Anselm, Anselm.*"` },
      { if: 'party:mosk', text: `Mosk is staring at the bell. "He'm only tired," he says, very quietly. "That's all. Only tired."` },
      { if: 'party:wren', text: `Wren has her arms wrapped round herself. "Poor old sod," she says, and means it.` },
    ],
    onEnter: [{ if: 'quest:d3_main=halls', do: 'quest:d3_main:seam' }, 'quest:d3_seam', 'quest:d3_parishes'],
    choices: [{ text: 'Go back down.', go: 'd3.halls' }],
  },
  'd3.speaking.again': {
    title: 'The Speaking Bell', region: 'deepways',
    text: [`The bell hums with the toll. When you touch it, very faintly, through the bones of your face: *Still here. Still ringing. Come down when you're ready.*`],
    choices: [{ text: 'Go back down.', go: 'd3.halls' }],
  },
});
