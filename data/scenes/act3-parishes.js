/* ACT III: the three drowned parishes. Each bell can be restored (+1 to the toll), silenced (the ringer rests, -1),
   or harvested (bronze and marks, -1). Sets parish_hythe / parish_orrin / parish_merrowby. */
const parishDone = S => { if (S.flags.parish_hythe && S.flags.parish_orrin && S.flags.parish_merrowby) RPG.api.run('quest:d3_parishes:done'); };
const parishChoice = (key, extra) => [
  { text: 'Restore the bell. Make it ring true again.', go: `d3.${key}.restore` },
  { text: key === 'merrowby' ? 'Hold the rope still, and let the bell sleep.' : 'Let the ringer put down the rope, and the bell sleep.', go: `d3.${key}.silence` },
  { text: 'Take the bronze. It\'s going silent anyway.', go: `d3.${key}.harvest` },
].concat(extra || []);
const restoreFx = key => [`set:parish_${key}=restored`, 'add:bells+1', 'rep:choir+1', 'xp:80', { if: 'with:pell', do: 'approve:pell+1' }, `log:Restored the bell of ${key[0].toUpperCase() + key.slice(1)}.`, parishDone];
const silenceFx = key => [`set:parish_${key}=silenced`, 'add:bells-1', 'rep:reed+1', 'xp:80', { if: 'with:mosk', do: 'approve:mosk+1' }, `log:Let the ringer of ${key[0].toUpperCase() + key.slice(1)} rest.`, parishDone];
const harvestFx = key => [`set:parish_${key}=harvested`, 'add:bells-1', 'rep:company+1', 'gold:+80', 'give:songmetal_ingot', 'xp:60', { if: 'with:wren', do: 'approve:wren+1' }, { if: 'with:mosk', do: 'approve:mosk-1' }, { if: 'with:pell', do: 'approve:pell-1' }, `log:Took the bronze of the ${key} bell.`, parishDone];

RPG.addScenes({
  'd3.hythe': {
    title: 'The Hythe Way', region: 'deepways',
    text: [
      `The Hythe way goes down through a drowned village: lanes, a well, cottage walls with their windows full of black water. Then it climbs, and you come out into a hollow under the fen floor, where roots hang down through the roof like ropes. In the middle, hanging from nothing you can see, is the underside of a bell.`,
      { if: 'flag:gibbet=reported', text: `You know it. The seventy-fourth, the bell of Hythe, that the smugglers were cutting and the Company kept cutting. From down here you can see what they did: the whole lip is gone, sawn off in a clean bright line. The bell hangs crooked, like a man with half a jaw.` },
      { if: { not: 'flag:gibbet=reported' }, text: `You know it. The seventy-fourth, the bell of Hythe, that the smugglers were cutting on Gibbet Island. From down here you can see the saw-cut in its lip, a hand deep, healed over green.` },
      `Under it, holding a rope that goes up into the dark, is an old man made of water and weed. He's ringing. Slowly. Badly.`,
      `Between you and him, three shapes in Company green are setting a saw to the bell from below.`,
    ],
    choices: [
      { text: 'Stop them.', combat: { enemies: ['seam_bravo', 'deep_hushed'], title: 'Under Hythe', win: 'd3.hythe.coll' } },
      { text: '"Captain Varrow\'s orders. Stand down, I\'ll finish here."', if: 'flag:act2_ally=company', go: 'd3.hythe.coll', do: ['note:They know your face. They shrug, and go back up the way with their saw.'] },
      { text: 'Go back.', go: 'act3.start' },
    ],
  },
  'd3.hythe.coll': {
    title: 'The Ringer of Hythe', region: 'deepways',
    text: [
      `The old man under the bell doesn't stop ringing. When you come close he turns his head. He has barnacles for eyebrows.`,
      `"Coll," he says. "Coll Tanner. Ringer o' Hythe, I be." His voice gurgles. "Three hunnerd year. They been a-sawin' at her since the spring. Every stroke I make, she do sound the worse for it." He hauls the rope. The note that comes out is flat and broken. "I can't leave off. Brother Anselm do still have hold of his end. I feel him tuggin', soft. Like he be askin'."`,
      `He looks at you. "What'll it be, then? Ye've the look o' one as be come to decide."`,
    ],
    choices: parishChoice('hythe'),
  },
  'd3.hythe.restore': {
    title: 'The Ringer of Hythe', region: 'deepways',
    text: [
      { if: 'flag:gibbet=reported', text: `There's no lip left to tune. To make her ring true you'd need new bronze, raw, worked into the cut.` },
      { if: { not: 'flag:gibbet=reported' }, text: `The cut can be closed. It needs a steady hand and something to pack it with, and the right note to tune it to.` },
    ],
    choices: [
      { text: 'Work a songmetal ingot into the wound.', req: 'item:songmetal_ingot', reqText: 'needs a songmetal ingot', go: 'd3.hythe.restored', do: ['take:songmetal_ingot'] },
      { text: 'Tune the cut by ear, the way Ilke showed you.', if: { not: 'flag:gibbet=reported' }, check: { stat: 'wits', dc: 11, bonus: S => S.skills.includes('tuning_strike') ? 2 : 0, pass: 'd3.hythe.restored', fail: 'd3.hythe.coll', failDo: ['note:The note slides away from you. Coll hauls, and she rings flatter than before. You\'ll have to try something else.'] } },
      { text: 'Think again.', go: 'd3.hythe.coll' },
    ],
  },
  'd3.hythe.restored': {
    title: 'The Ringer of Hythe', region: 'deepways',
    onEnter: restoreFx('hythe'),
    text: [
      `When Coll hauls again, the seventy-fourth rings. True. Full. A note that goes up through the roots and the fen and out into the sky above. Coll laughs, a sound like a drain clearing. "There she be. There be my girl." He keeps ringing. He looks younger. "Go on, then. I've a-got her now."`,
    ],
    choices: [{ text: 'Go back to the camp.', go: 'act3.start' }],
  },
  'd3.hythe.silence': {
    title: 'The Ringer of Hythe', region: 'deepways',
    onEnter: silenceFx('hythe'),
    text: [
      `You put your hand over Coll's on the rope. It's cold and it's water and it's a hand. "You can stop," you tell him. "Brother Anselm's letting go. You can too."`,
      `Coll looks up at the bell for a long time. Then he opens his fingers. The rope swings away into the dark. The bell of Hythe gives one last flat note and is still, and Coll Tanner sits down on the wet ground under it, and goes on sitting there, and you realise after a while that he is just water now, settling.`,
    ],
    choices: [{ text: 'Go back to the camp.', go: 'act3.start' }],
  },
  'd3.hythe.harvest': {
    title: 'The Ringer of Hythe', region: 'deepways',
    onEnter: harvestFx('hythe'),
    text: [
      `You take up the Company men's saw. Coll watches you do it and doesn't stop ringing until the cut goes through and a slab of bronze the size of a door comes away into your arms. Then the note stops, and so does he.`,
      `The bronze is worth a fortune. Inside it, near the core, there's a lump of raw songmetal the founders never finished working.`,
    ],
    choices: [{ text: 'Haul it back to the camp.', go: 'act3.start' }],
  },

  'd3.orrin': {
    title: 'Under Saint Orrin\'s', region: 'deepways',
    text: [
      `The S. Orrin way climbs through a long flooded crypt that you realise, halfway along, you've seen before from the other side: the undercroft where you found Ysolde, seen from underneath. The cracked seventy-sixth bell sits half-sunk in the rock above you, its mouth open downward.`,
      { if: 'flag:clapper=taken', text: `It's tongueless. Where the clapper hung, there's an empty staple. The rope comes down out of the bell's mouth into the hands of a small figure, a child, sitting on a rock and swinging it, and the bell makes no sound at all.` },
      { if: 'flag:clapper=left', text: `The clapper you left is still in it, swinging, and the bell is ringing, cracked and sweet and faint. The rope comes down into the hands of a small figure, a child, sitting on a rock and hauling with all his weight.` },
      `Around the child, standing in a ring facing outward, are drowned ringers in Orrin's parish colours. Guarding him.`,
    ],
    choices: [
      { text: '"Little Hal?"', if: 'flag:named_ringers', go: 'd3.orrin.hal', do: ['note:The ringers part. They remember you reading their names.'] },
      { text: 'Fight through the ringers.', combat: { enemies: ['drowned_ringer', 'drowned_ringer'], title: 'Under Saint Orrin\'s', win: 'd3.orrin.hal' } },
      { text: 'Go back.', go: 'act3.start' },
    ],
  },
  'd3.orrin.hal': {
    title: 'Little Hal', region: 'deepways',
    text: [
      `The child looks up. He's nine or ten, drowned, with a face full of freckles that are really weed. "You be the one as read the names," he says. "Up in the bone chapel. I heared ye say mine. Nobody'd said it for ever so long."`,
      { if: 'flag:clapper=taken', text: `"Ye took her tongue." He isn't angry. He sounds puzzled. "I keep a-ringin'. She can't say nothin'. But Brother Anselm say keep ringin' anyhow, so I do."` },
      { if: 'flag:clapper=left', text: `"Ye left her tongue in," he says. "She been ringin'. Cracked, but ringin'. I been ever so proud of her."` },
      `"What do I do?" Little Hal asks. "I been ringin' since I were nine."`,
    ],
    choices: parishChoice('orrin'),
  },
  'd3.orrin.restore': {
    title: 'Little Hal', region: 'deepways',
    text: [
      { if: 'flag:clapper=taken', text: `She needs her tongue back. The cracked clapper is in your pack, humming. You've been using it.` },
      { if: 'flag:clapper=left', text: `The crack's still there. She needs bronze in it, or the right note to hold it.` },
    ],
    choices: [
      { text: 'Give her back the clapper.', if: 'item:clapper', go: 'd3.orrin.restored', do: ['take:clapper', 'set:clapper=returned', S => { S.skills = S.skills.filter(k => k !== 'toll_strike'); }, 'note:You climb up into the bell\'s mouth and hang the clapper back on its staple. It fits like a key.'] },
      { text: 'Work a songmetal ingot into the crack.', if: 'flag:clapper=left', req: 'item:songmetal_ingot', reqText: 'needs a songmetal ingot', go: 'd3.orrin.restored', do: ['take:songmetal_ingot'] },
      { text: 'Tune the crack by ear.', if: 'flag:clapper=left', check: { stat: 'wits', dc: 11, bonus: S => S.skills.includes('tuning_strike') ? 2 : 0, pass: 'd3.orrin.restored', fail: 'd3.orrin.hal', failDo: ['note:You can\'t find the note. Hal looks disappointed and keeps ringing.'] } },
      { text: 'Think again.', go: 'd3.orrin.hal' },
    ],
  },
  'd3.orrin.restored': {
    title: 'Little Hal', region: 'deepways',
    onEnter: restoreFx('orrin'),
    text: [`Hal hauls. The seventy-sixth rings: cracked, still, it always will be, but full and sweet and loud enough to make the drowned ringers turn round. Hal shrieks with delight and hauls again. "Hark at her! *Hark* at her!"`],
    choices: [{ text: 'Go back to the camp.', go: 'act3.start' }],
  },
  'd3.orrin.silence': {
    title: 'Little Hal', region: 'deepways',
    onEnter: silenceFx('orrin'),
    text: [
      `You crouch down so your face is level with his. "You've rung long enough, Hal. You can stop. You can go and play."`,
      `"Can I?" He looks at the rope, and then at the drowned ringers, who nod. He lets go. The rope swings up into the bell. "Can I truly?" And he runs off down the flooded crypt, splashing, and the ringers turn and follow him, slowly, the way grown-ups follow children, and the seventy-sixth bell is quiet for the first time in three hundred and eleven years.`,
    ],
    choices: [{ text: 'Go back to the camp.', go: 'act3.start' }],
  },
  'd3.orrin.harvest': {
    title: 'Little Hal', region: 'deepways',
    onEnter: harvestFx('orrin'),
    text: [`You tell Hal to let go of the rope, and he does, because you're a grown-up. Then you start cutting the bell, and he watches, and doesn't understand, and then does. By the time you're done he's gone. So are the ringers. The bronze is very heavy.`],
    choices: [{ text: 'Haul it back to the camp.', go: 'act3.start' }],
  },

  'd3.merrowby': {
    title: 'The Merrowby Way', region: 'deepways',
    text: [
      `The Merrowby way is the longest and the coldest. It goes down through a drowned churchyard, gravestones standing up out of black water, and ends at a lych-gate: an iron gate in a stone arch, standing on its own in the middle of a cavern, with nothing on either side of it. Beyond it, a bell hangs over a well.`,
      `In front of the gate stands a huge figure in a sexton's coat, with a key as long as a staff. Its face is a blank of fog. It speaks without a mouth.`,
      `"*Merrowby be shut,*" it says. "*Merrowby have been shut three hunnerd year and eleven. Go ye back up. Forget us. All the rest did.*"`,
    ],
    choices: [
      { text: '"I won\'t forget. Tell me the names."', check: { stat: 'voice', dc: 13, bonus: S => S.flags.named_ringers ? 2 : 0, pass: 'd3.merrowby.names', fail: 'd3.merrowby.fight' } },
      { text: 'Go through the gate. By force.', go: 'd3.merrowby.fight' },
      { text: 'Go back.', go: 'act3.start' },
    ],
  },
  'd3.merrowby.fight': {
    title: 'The Lych-gate', region: 'deepways',
    text: [`"*Shut,*" says the Warden of Merrowby, and lifts the key.`],
    choices: [{ text: 'Fight the Warden.', combat: { enemies: ['merrow_warden'], title: 'The Warden of Merrowby', win: 'd3.merrowby.bell' } }],
  },
  'd3.merrowby.names': {
    title: 'The Lych-gate', region: 'deepways',
    onEnter: ['xp:100', 'set:merrowby_named', 'give:ringer_staff'],
    text: [
      `The Warden is still for a long time. Then it begins, in its mouthless voice, to read. *Edith Carrow. Tobias Mere. The Lantry twins. Old Jenet who kept geese.* You listen. You say each one back. It takes an hour.`,
      `When it's done the Warden's fog face has the shape of a face in it, almost. "*I thank ye,*" it says, and swings the gate open, and puts the great key in your hands. "*None never asked.*"`,
    ],
    choices: [{ text: 'Go through.', go: 'd3.merrowby.bell' }],
  },
  'd3.merrowby.bell': {
    title: 'The Bell of Merrowby', region: 'deepways',
    text: [
      `Beyond the gate the bell of Merrowby hangs over a well of perfectly still water. The seventieth. There's no ringer. The rope hangs loose, and the bell rings by itself, faintly, every few minutes, as if remembering how.`,
      `In the well you can see, very far down, a light. And moving in the light, slowly, something vast. Not a shape. An absence of shape. The water above it goes quiet in rings.`,
      `The Unsung. Or the Mere-mother. You can't look at it for long; you keep forgetting you were looking.`,
      { if: 'item:founders_record', text: `~*It did not hate us. It did not know we were there.*` },
    ],
    choices: parishChoice('merrowby'),
  },
  'd3.merrowby.restore': {
    title: 'The Bell of Merrowby', region: 'deepways',
    text: [`There's no ringer for this bell. Someone would have to take the rope.`],
    choices: [
      { text: 'Take the rope yourself and ring until it rings by itself again.', check: { stat: 'nerve', dc: 12, pass: 'd3.merrowby.restored', fail: 'd3.merrowby.lost' } },
      { text: 'Think again.', go: 'd3.merrowby.bell' },
    ],
  },
  'd3.merrowby.lost': {
    title: 'The Bell of Merrowby', region: 'deepways',
    text: [`You ring. And ring. The thing in the well turns, slowly, and you forget why you're ringing, and then what ringing is, and then your hands. Someone pulls you off the rope. It's an hour later. You remember your name. Most of it.`],
    onEnter: ['hp:-10', 'day:+1'],
    choices: [{ text: 'Get up.', go: 'd3.merrowby.bell' }],
  },
  'd3.merrowby.restored': {
    title: 'The Bell of Merrowby', region: 'deepways',
    onEnter: restoreFx('merrowby'),
    text: [`You ring until your palms bleed and your shoulders are fire and you've forgotten everything but the count. And then the bell takes the rope out of your hands, and swings, and goes on ringing by itself, steady, as if somebody far below has picked up the other end with new strength. Down in the well, the vast slow thing turns away.`],
    choices: [{ text: 'Go back to the camp.', go: 'act3.start' }],
  },
  'd3.merrowby.silence': {
    title: 'The Bell of Merrowby', region: 'deepways',
    onEnter: silenceFx('merrowby'),
    text: [`You catch the rope and hold it still. The bell swings once more against your weight, and stops. The well goes perfectly quiet. Down in the light the vast thing rises a little, closer, curious, and then settles, like someone turning over in their sleep. You let go of the rope and leave Merrowby to it.`],
    choices: [{ text: 'Go back to the camp.', go: 'act3.start' }],
  },
  'd3.merrowby.harvest': {
    title: 'The Bell of Merrowby', region: 'deepways',
    onEnter: harvestFx('merrowby'),
    text: [`Nobody stops you. There's nobody left in Merrowby to stop you. You bring the bell down off its beam with the Warden's key for a lever, and it falls into the well with a sound like the end of the world, and you fish out what bronze you can from the shallows while something far below rises toward the noise, and you leave fast.`],
    choices: [{ text: 'Back to the camp.', go: 'act3.start' }],
  },
});
