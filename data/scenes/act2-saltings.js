/* ACT II: the Saltings — the Sedgekin thread, the Reedwife Asha Dunmere, Teodric and the Ebb, Mosk's brother. */
RPG.addScenes({
  'salt.flats': {
    title: 'The Saltings', region: 'saltmarrow',
    text: [
      { if: 'first', text: `Below the harbour wall the city simply stops, and the mud begins: a mile of grey flats, shining, cut by creeks, with the Saltings standing out on it on stilts. Shacks of tarred plank and reed, joined by walkways like Lowgate's, but older and lower and more crooked. Nets everywhere. No bells on any door.` },
      { if: 'first', text: `The fog lies a hundred yards out, low and white. Nobody here seems to mind it. A man is gutting fish on his step with his back to it.` },
      { if: '!first', text: `The mudflats, the stilt-shacks, the smell of salt and smoke. The fog a hundred yards out, waiting.` },
      { if: ['first', 'flag:ysolde_with=reed'], text: `Lark meets you at the bottom of the harbour steps, as if she's been watching for you. "Reedwife's down this way," she says. "Mind the soft bits. Mud'll have the boot off ye an' never give it back."` },
      { if: 'flag:fog_done', text: { if: { not: 'flag:district_saved=saltings' }, text: `~Some of the shacks stand empty with their doors open. Lark says the bell-guards came on Fog Night and took people up the hill.`, else: `~The Saltings stood on Fog Night. There are new reed-knots tied on every post, each with a name in it.` } },
    ],
    choices: [
      { text: 'Find the Reedwife.', if: '!flag:a2_heard_reed', go: 'salt.asha' },
      { text: 'Talk to Asha again.', if: 'flag:a2_heard_reed', go: 'salt.asha2' },
      { text: 'Go out to the beached hulk where the Ebb gathers.', if: ['visited:salt.asha', '!flag:fog_started'], go: 'salt.ebb' },
      { text: 'There\'s a big man in a heron cloak on the end of the walkway.', if: ['alive:mosk', '!with:mosk', 'flag:mosk_stayed_act1'], go: 'salt.mosk' },
      { text: 'Barter at the boat.', shop: 'saltings' },
      { text: 'Sleep in a smokehouse loft.', rest: { cost: 2, text: 'Smoke, fish and the sound of the tide. You sleep without dreaming.' } },
      { text: 'Back up to the quay.', go: 'act2.start' },
    ],
  },
  'salt.asha': {
    title: 'The Reedwife', region: 'saltmarrow',
    onEnter: [{ if: 'alive:mosk', do: 'quest:mosk_brother' }],
    text: [
      `The Reedwife's house is the oldest on the flats, its stilts black with three hundred years of tide. Asha Dunmere is perhaps fifty, mud-grey, missing two fingers on her left hand, and she is mending a net with the other eight faster than you can follow.`,
      `"The counter's child," she says. "Sit ye down. Granny Sedge sends her love, an' says you'm slower than ye look." She doesn't stop mending. "You've been up to the Precentor, or you will be. You've been to the lamp-man, or you will be. Now you'm here. So I'll tell ye what us thinks, an' then you choose, same as everybody mun."`,
      `"Bells is a chain. Three hundred year the drowned of Canticle been held under the water, ringin', never let rest. What they'm chained to, us calls the Mere-mother. The Quiet's her breath. It's forgettin', aye. Forgettin's how the fen heals. Every dead thing rots an' comes up reed."`,
      `"Let the bells go quiet in their own time," Asha says. "Get folk out of the near fen afore they do. An' let the Mere-mother have what's hers. That's all. It ent a plan. It's only the tide."`,
    ],
    choices: [{ text: '"And if the Precentor rings a new Peal first?"', go: 'salt.asha.teodric' }],
  },
  'salt.asha.teodric': {
    title: 'The Reedwife', region: 'saltmarrow',
    text: [
      `Asha's hands stop. "Then she binds the Mere-mother for good, here, under her own tower, an' the near fen goes down like Canticle did, an' nobody never rests again." She starts mending again, slower. "An' that's why my nephew Teodric an' his Ebb mean to have the tower down first."`,
      `"Teodric reckons: when fog comes over the wall, the Choir'll be busy ringin'. The Ebb goes up the hill in the fog, fires the old timber under the bell-frame, an' down comes the Saltmarrow Peal into the close. No new Peal. Not never." She looks at you. "There's a deal of people on that hill. An' bell-guards with maces. I don't want my sister's boy hanged, an' I don't want a cathedral full of dead choristers for the sake of the tide."`,
      { if: 'with:mosk', text: `Mosk has gone very still. "Teo's here?" he says. Asha nods. "In the hulk. He'll be glad to see ye, an' then he'll be angry."` },
      { if: 'dead:mosk', text: `Asha looks at your company, and at who isn't in it. "Mosk went into Saint Orrin's along of you." It isn't a question. "Teodric knows. Mind yourself out at the hulk."` },
      `"Help him see sense," she says, "or stop him on the night. Or help him. I can't make ye. Nobody can make nobody do nothing, turns out. It's terrible awkward."`,
    ],
    choices: [
      { text: '"I\'ll stand with the Sedgekin."', if: ['!flag:a2_pledged', '!flag:fog_started'], go: 'salt.asha.pledge' },
      { text: '"I\'ll talk to Teodric."', go: 'salt.flats', do: ['set:a2_heard_reed', 'quest:a2_saltings:heard'] },
      { text: '"I\'m not choosing anyone yet."', go: 'salt.flats', do: ['set:a2_heard_reed', 'quest:a2_saltings:heard'] },
    ],
  },
  'salt.asha.pledge': {
    title: 'The Reedwife', region: 'saltmarrow',
    text: [`Asha puts down the net and holds out her eight-fingered hand, and you shake it. "Then you'm Sedgekin enough," she says. "When it comes to it, us'll want the counter's book. Bells should be let go in the right order, gentle, the way you'd let go a rope. That book's the order."`],
    onEnter: ['set:a2_pledged=reed', 'rep:reed+3', 'set:a2_heard_reed', 'quest:a2_saltings:heard', { if: 'with:mosk', do: 'approve:mosk+2' }, { if: 'with:pell', do: 'approve:pell-1' }, { if: 'with:wren', do: 'approve:wren-1' }, 'log:Pledged to stand with the Sedgekin.'],
    choices: [{ text: 'Go.', go: 'salt.flats' }],
  },
  'salt.asha2': {
    title: 'The Reedwife', region: 'saltmarrow',
    text: [
      { if: '!flag:fog_done', text: `Asha is mending the same net, or another one exactly like it. "Well?" she says. "Seen my nephew yet?"` },
      { if: 'flag:fog_done', text: `Asha has a bandage round her head and is mending a net. "Us is still here," she says. "Mostly."` },
    ],
    choices: [
      { text: '"I\'ll stand with the Sedgekin."', if: ['!flag:a2_pledged', '!flag:fog_started'], go: 'salt.asha.pledge' },
      { text: 'Leave her to her net.', go: 'salt.flats' },
    ],
  },
  'salt.mosk': {
    title: 'Mosk', region: 'saltmarrow',
    text: [
      `It is Mosk, in his heron cloak, standing on the end of a walkway looking out at the fog. He turns when he hears you on the planks and something in his face eases a quarter-inch, exactly as much as the first time.`,
      `"Teo sent for me," he says. "Brother. Got a deal of young 'uns listening to him out at the hulk. And a plan that'll hang 'em all." He looks back at the fog. "Came to stop him. Can't do it alone, I reckon."`,
    ],
    onEnter: ['quest:mosk_brother'],
    choices: [
      { text: '"Then don\'t do it alone. Come with me."', go: 'salt.flats', do: ['join:mosk', 'approve:mosk+2', 'unset:mosk_stayed_act1'] },
      { text: '"I\'ll see what I can do."', go: 'salt.flats' },
    ],
  },
  'salt.ebb': {
    title: 'The Hulk', region: 'saltmarrow',
    redirect: [{ if: 'flag:teodric_met', go: 'salt.ebb2' }],
    onEnter: ['set:teodric_met'],
    text: [
      `A salt-barge was driven up the flats in some storm before anyone now living was born, and the Saltings have half-eaten it for timber. What's left of the hull is a dark room the size of a chapel, with a fire in a sand-box and thirty or forty young Sedgekin sitting around it sharpening things.`,
      `Teodric gets up from the fire. He has Mosk's breadth and none of his stillness; he can't stand without moving. He's maybe twenty.`,
      { if: 'party:mosk', text: [
        `"Mosk." For a second he's a boy, and then he isn't. "Aunt Asha send ye? Or did the counter fetch you on a lead?"`,
        `Mosk walks right up to him and puts both hands on his shoulders. "Teo," he says. "Don't." That's all. It's the longest speech you've ever heard him make.`,
      ] },
      { if: 'dead:mosk', text: `"You," says Teodric. "You'm the one took my brother into Saint Orrin's." The hulk goes quiet. Forty knives stop being sharpened. "Come out with his bow an' not him. Did he scream? Did ye hear him?"` },
      { if: ['!party:mosk', '!dead:mosk'], text: `"The counter," says Teodric. "Asha's told ye, then. Come to talk me out of it? Everyone does. Sit down, then, an' do your best."` },
      `"When fog comes over the wall, they'll be ringin' their twelve bells up there like it's the end of the world," he says. "Us goes up in the fog. Fires the frame timbers. Down comes the Peal, an' the Precentor never rings her new one, an' the fen ent drowned to save the city." He grins. "Simple. Tell me where it's wrong."`,
    ],
    choices: [
      { text: '"There are four hundred people on that hill on a fog night. You\'ll kill half of them."', check: { stat: 'voice', dc: 12, bonus: S => S.party.includes('mosk') ? 3 : 0, pass: 'salt.ebb.wavers', fail: 'salt.ebb.nope' } },
      { text: '"It isn\'t wrong. I\'ll help you."', go: 'salt.ebb.pact' },
      { text: 'Tell him you\'ll warn the bell-guards.', go: 'salt.ebb.threat' },
      { text: '"I didn\'t leave your brother. The stair broke."', if: 'dead:mosk', check: { stat: 'nerve', dc: 11, pass: 'salt.ebb.grief', fail: 'salt.ebb.fight' } },
    ],
  },
  'salt.ebb2': {
    title: 'The Hulk', region: 'saltmarrow',
    text: [`Teodric looks up from the fire. "Back again. Changed your mind, or come to change mine?"`],
    choices: [
      { text: 'Try again to talk him out of it.', if: '!flag:teodric_wavered', check: { stat: 'voice', dc: 12, bonus: S => S.party.includes('mosk') ? 3 : 0, pass: 'salt.ebb.wavers', fail: 'salt.ebb.nope' } },
      { text: '"I\'ll help you."', if: '!flag:a2_ebb_pact', go: 'salt.ebb.pact' },
      { text: 'Leave.', go: 'salt.flats' },
    ],
  },
  'salt.ebb.wavers': {
    title: 'The Hulk', region: 'saltmarrow',
    text: [
      `You tell him about the novices in Saint Orrin's, how young they were. You tell him about the choristers who'll be in the tower on a fog night, ringing because they've been told it keeps their mothers safe.`,
      { if: 'party:mosk', text: `Mosk doesn't say anything. He just stands beside you and looks at his brother.` },
      `Teodric throws a stick on the fire and watches it catch. "Fine," he says at last. "*Fine.* Us'll go up the hill. But us goes to see. If she starts ringin' a Peal, us brings it down, an' I don't care who's under it. If she don't, us don't." He doesn't look at you. "That's the best you'll get off me."`,
    ],
    onEnter: ['set:teodric_wavered', 'xp:60', { if: 'with:mosk', do: 'approve:mosk+2' }],
    choices: [{ text: 'It\'s enough. Go.', go: 'salt.flats' }],
  },
  'salt.ebb.nope': {
    title: 'The Hulk', region: 'saltmarrow',
    text: [`Teodric listens politely, all the way through. Then he says, "No," and turns back to the fire, and someone hands him a knife to sharpen.`],
    choices: [{ text: 'Leave.', go: 'salt.flats' }],
  },
  'salt.ebb.pact': {
    title: 'The Hulk', region: 'saltmarrow',
    text: [
      `Teodric looks at you hard, and then laughs and clasps your arm. "The counter's with us!" A cheer goes round the hulk. "Fog night, then. Meet us at the foot of the hill when the wall goes white."`,
      { if: 'party:mosk', text: `Mosk walks out of the hulk without a word. You find him later at the Gull and Censer, and he won't meet your eye.` },
      { if: 'party:pell', text: `Pell stares at you. "There will be children in that tower," she says. Then she leaves too.` },
    ],
    onEnter: ['set:a2_ebb_pact', 'rep:reed+2', 'rep:choir-2', { if: 'party:mosk', do: ['approve:mosk-3', 'bench:mosk'] }, { if: 'party:pell', do: ['approve:pell-4', 'leave:pell', 'set:pell_gone'] }, 'log:Agreed to help the Ebb bring down the Saltmarrow Peal.'],
    choices: [{ text: 'Go.', go: 'salt.flats' }],
  },
  'salt.ebb.threat': {
    title: 'The Hulk', region: 'saltmarrow',
    text: [`"Do," says Teodric pleasantly. "They'll double the guard, an' I'll bring twice as many. See ye on the hill, counter." Forty people watch you walk out.`],
    onEnter: ['set:teodric_warned', 'rep:reed-1'],
    choices: [{ text: 'Leave.', go: 'salt.flats' }],
  },
  'salt.ebb.grief': {
    title: 'The Hulk', region: 'saltmarrow',
    text: [
      `You tell him how it happened. The stair, the crack like a gunshot, the black water. You don't make it better than it was. Halfway through, Teodric sits down by the fire as if his legs have gone.`,
      `"He were allus the careful one," he says. "Allus." He wipes his face with the back of his wrist and leaves a streak of soot. "Get out. I ent going to kill ye. Get out."`,
    ],
    onEnter: ['set:teodric_grief'],
    choices: [{ text: 'Go.', go: 'salt.flats' }],
  },
  'salt.ebb.fight': {
    title: 'The Hulk', region: 'saltmarrow',
    text: [`"Liar," says Teodric, and comes over the fire at you with his gutting-blade. Around him, the Ebb get to their feet, but he waves them back. This is his.`],
    choices: [{ text: 'Defend yourself.', combat: { enemies: ['teodric'], title: 'Teodric', win: 'salt.ebb.beaten', lose: 'salt.flats', loseDo: ['note:You wake on the mud below the hulk with your purse gone and a cut you don\'t remember.'] } }],
  },
  'salt.ebb.beaten': {
    title: 'The Hulk', region: 'saltmarrow',
    text: [`Teodric is on his back in the sand by the fire with your foot on his blade. The Ebb watch in silence. "Go on," he says. "Do it." You don't. When you walk out, nobody follows.`],
    onEnter: ['set:teodric_beaten', 'rep:reed-1'],
    choices: [{ text: 'Go.', go: 'salt.flats' }],
  },
});
