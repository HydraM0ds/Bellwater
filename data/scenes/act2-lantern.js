/* ACT II: Lantern Row — the Company thread, Wren's brother Jory, the Lantern-engine, Ysolde in the Clear Rooms. */
const joryFree = ['!flag:jory_free'];
RPG.addScenes({
  'lr.gate': {
    title: 'Lantern Row', region: 'saltmarrow',
    text: [
      { if: 'first', text: `Lantern Row is a single long street under a roof of glass, like a greenhouse a quarter of a mile long. Inside it is never dark. Lanterns hang every few yards, each with a curl of bronze in a brass cradle, and they hum, a soft continuous chord you feel in your breastbone. The people under them walk briskly and talk clearly and remember everything. The counting-houses have their doors open; clerks call out figures.` },
      { if: '!first', text: [
        { if: '!flag:engine_broken', text: `The glass street, the humming lamps, the clerks. Everyone under the lanterns looks very sure of themselves.` },
        { if: 'flag:engine_broken', text: `Half of Lantern Row is dark. The lamps that are left hum thinly. Clerks stand in the dim stretches with their ledgers open, frowning, as if they've lost their place.` },
      ] },
      { if: 'party:wren', text: `~Wren walks with her hands in her pockets and her shoulders up, the way she walked into Saint Orrin's.` },
    ],
    choices: [
      { text: 'Present yourself to Director Tallis.', if: '!flag:a2_heard_company', go: 'lr.tallis' },
      { text: 'See Tallis again.', if: ['flag:a2_heard_company', '!flag:engine_broken'], go: 'lr.tallis2' },
      { text: 'Visit Ysolde in the Clear Rooms.', if: 'flag:ysolde_with=company', go: 'lr.clear' },
      { text: 'Go back to the lantern-works floor.', if: ['visited:lr.works', joryFree], go: 'lr.jory' },
      { text: 'Break into the counting-house for Jory\'s indenture.', if: ['quest:wren_debt=jory', '!item:jory_indenture'].concat(joryFree), go: 'lr.counting' },
      { text: 'Come back after dark and break the Lantern-engine.', if: ['visited:lr.works', '!flag:engine_broken'], go: 'lr.engine_night' },
      { text: 'The emporium.', shop: 'lanternrow' },
      { text: 'Back to the quay.', go: 'act2.start' },
    ],
  },
  'lr.tallis': {
    title: 'Director Tallis', region: 'saltmarrow',
    text: [
      `Oswin Tallis's office is a glass box at the end of the Row, filled with lanterns and ledgers and an enormous ginger cat. He is younger than you expected, round-faced, with round spectacles and a cardigan, and he comes around the desk to shake your hand with both of his.`,
      `"The warden's apprentice! Varrow wrote me all about you, in triplicate." He beams. "You cleared out Saint Orrin's. Nobody's done anything that useful in the fen for a decade. Tea? No? Then let me show you something. I find people understand the Company much better once they've seen the floor. It's very good for relations."`,
      { if: 'party:wren', text: `His eyes slide to Wren and he gives her a small, friendly nod. "Miss Asholt. We'll settle our account later." Wren doesn't nod back.` },
    ],
    choices: [{ text: 'Follow him.', go: 'lr.works' }],
  },
  'lr.works': {
    title: 'The Lantern-works', region: 'saltmarrow',
    onFirst: [{ if: 'with:wren', do: ['quest:wren_debt:jory'] }],
    text: [
      `Behind the counting-houses is a hall as long as a church. Down both sides, at benches, sit rows of workers with files and fine saws, children and old women mostly, shaving curls from great curved slabs of green-gold metal. The air glitters with bronze dust. Everyone coughs.`,
      `You know the curve of those slabs. They're bell-lips. On one, as it goes past on a trolley, you read a number cast into the bronze in old letters: *LXI*. The sixty-first. The one Ysolde wrote *rang late*.`,
      `At the far end of the hall squats the Lantern-engine: an iron furnace on legs, with jointed arms that feed curls of bronze into its open door. Glass pipes run from its crown up into the roof and along the whole Row, and through them flows a clear, humming, golden light.`,
      { if: 'party:wren', text: [
        `Wren has stopped walking. She's looking at one of the benches, where a thin boy of fifteen or so is filing a curl with the absolute concentration of somebody who has been hit for spoiling one.`,
        `"Jory," she says, under her breath. And then, to you, still not looking away from him: "My brother. Indentured nine years for our da's debts. Tallis says if I show him the way down to the founders' halls under the Lane, he'll tear up the paper. That's the favour. That's what I owe." Her jaw works. "I was gonna do it. I'm probably still gonna do it."`,
      ] },
      { if: ['!party:wren', 'with:wren'], text: `~One of the boys at the benches has Wren's sharp chin and Wren's way of scowling at his work.` },
    ],
    choices: [{ text: 'Hear Tallis out.', go: 'lr.offer' }],
  },
  'lr.offer': {
    title: 'Director Tallis', region: 'saltmarrow',
    text: [
      `Tallis stands beside the engine with his hands in his cardigan pockets, bathed in its light. "I know what it looks like," he says. "We're scraping the bells. Every curl is a little less voice in the toll. I'm not a fool. I've read the same tally-books as the Precentor. I simply read the other column."`,
      `"But the toll was failing before we started, and when it fails, the Quiet comes, and *this*—" he spreads a hand at the light, "—is the only thing that's ever kept it off a street. Not prayers. Bronze."`,
      `"So here's my offer. Under Bellfounders' Lane are the founders' halls, where Canticle's bells were cast. There's raw songmetal down there, tons of it, never rung. With that I stop scraping bells *entirely*. I light this city, and Lowgate, and every village in the fen. I need the way down. Ysolde Marr's tally-book has the founders' marks for every bell; it's the only map there is. And I need a diver."`,
      `"Terms, then. Three hundred marks. A lantern for Mistress Marr for the rest of her life, maintenance included. And Jory Asholt's indenture, torn up." He smiles. "Everyone gets what they want. That's what trade is for."`,
    ],
    choices: [
      { text: '"And the people who can\'t pay for a lantern?"', once: true, go: 'lr.offer.poor' },
      { text: '"Done. You\'ll have the book when it matters."', if: ['!flag:a2_pledged', '!flag:fog_started'], go: 'lr.offer.accept' },
      { text: '"I\'ve already given my word to someone else."', if: 'flag:a2_pledged', go: 'lr.offer.refuse' },
      { text: '"No. Find your own map."', go: 'lr.offer.refuse' },
    ],
  },
  'lr.offer.poor': {
    title: 'Director Tallis', region: 'saltmarrow',
    text: [`Tallis looks honestly puzzled. "They'll pay less, eventually. Prices fall when supply rises; it's the first page of any ledger. That's the whole point of the founders' halls." He takes off his spectacles and polishes them. "In the meantime, they have their bells on their doors. I don't stop them ringing."`],
    choices: [{ text: 'Go on.', go: 'lr.offer' }],
  },
  'lr.offer.accept': {
    title: 'Director Tallis', region: 'saltmarrow',
    text: [
      `Tallis shakes your hand with both of his again. "Splendid. Splendid. Agreed and witnessed." He scribbles a docket. "A hundred now, two hundred on delivery. And Jory—" He turns and calls down the hall. "Pennick! Asholt, J., indenture cancelled. Today."`,
      { if: 'with:wren', text: `Wren stares at you. Then she walks very fast down the hall to her brother, and you watch them hold on to each other in the bronze dust while the engine hums.` },
    ],
    onEnter: ['set:a2_pledged=company', 'rep:company+3', 'gold:+100', 'set:a2_heard_company', 'quest:a2_company:heard', 'set:jory_free', { if: 'with:wren', do: ['quest:wren_debt:done', 'set:wren_fate=freed_jory', 'approve:wren+3'] }, { if: 'with:mosk', do: 'approve:mosk-2' }, { if: 'with:pell', do: 'approve:pell-1' }, 'log:Struck a bargain with Director Tallis of the Lantern Company.'],
    choices: [{ text: 'Back to the Row.', go: 'lr.gate' }],
  },
  'lr.offer.refuse': {
    title: 'Director Tallis', region: 'saltmarrow',
    text: [
      `"Ah." Tallis looks genuinely sorry. "Well. The offer stands, terms unchanged. It'll stand right up until the fog comes over the harbour wall, and then I expect you'll find you want a lantern like everyone else." He nods to you, and to the engine, and goes back to his office.`,
      { if: 'with:wren', text: `Wren is looking at her brother. "Right," she says, to nobody. "Right. Course."` },
    ],
    onEnter: ['rep:company-1', 'set:a2_heard_company', 'quest:a2_company:heard', { if: 'with:mosk', do: 'approve:mosk+1' }, { if: 'with:wren', do: 'approve:wren-1' }],
    choices: [{ text: 'Back to the Row.', go: 'lr.gate' }],
  },
  'lr.tallis2': {
    title: 'Director Tallis', region: 'saltmarrow',
    text: [`The ginger cat is asleep on the ledgers. Tallis smiles at you over his spectacles. "Come to revise your position? Or just admiring the light?"`],
    choices: [
      { text: '"I\'ll take your offer."', if: '!flag:a2_pledged', go: 'lr.offer.accept' },
      { text: 'Just admiring the light.', go: 'lr.gate' },
    ],
  },

  'lr.jory': {
    title: 'The Benches', region: 'saltmarrow',
    text: [
      `Jory Asholt has Wren's chin and none of her bluster. He files bronze with his tongue between his teeth, and when the overseer passes he stops breathing until the man has gone.`,
      { if: 'flag:wren_left_act1', text: [
        `And beside him, sitting on an upturned crate with a Company lantern at her feet, is Wren, in a clean Company coat that doesn't suit her.`,
        `She sees you and her face does several things. "Count kid," she says finally. "Come to gloat? I'm the Director's diver now, ain't I. Soon as someone hands him the map, I go down the Lane and Jory goes home." She looks at the lantern. "It's a good coat, mind."`,
      ] },
      { if: ['!with:wren', '!flag:wren_left_act1', '!dead:wren'], text: `~You think of Wren, and what she owes.` },
      { if: 'dead:wren', text: `~Wren died in Saint Orrin's. Nobody has told him. You find you can't either.` },
    ],
    choices: [
      { text: 'Buy out his indenture from the overseer: 120 marks.', if: { any: ['with:wren', 'flag:wren_left_act1', 'quest:wren_debt=jory'] }, cost: 120, go: 'lr.jory.free' },
      { text: 'Give the overseer Jory\'s stolen indenture and walk him out.', if: 'item:jory_indenture', go: 'lr.jory.free', do: ['take:jory_indenture'] },
      { text: 'Leave.', go: 'lr.gate' },
    ],
  },
  'lr.jory.free': {
    title: 'The Benches', region: 'saltmarrow',
    text: [
      `The overseer reads it twice and doesn't like it and can't do anything about it. Jory puts his file down on the bench very carefully, as if it might go off, and stands up, and walks out of the lantern-works with bronze dust on his eyelashes.`,
      { if: 'with:wren', text: `Wren is waiting outside. She doesn't say anything at all. She takes her brother's face in both hands and looks at it, and then she looks at you over his shoulder, and you understand you will never have to ask Wren Asholt for anything ever again.` },
      { if: 'flag:wren_left_act1', text: `Wren follows you out, shrugging off the Company coat as she goes. She drops it in the gutter. "I'll get him to Dorrit's," she says. "Then I'm yours, if you'll have me. Debt's paid. Every last mark."` },
    ],
    onEnter: ['set:jory_free', 'quest:wren_debt:done', 'set:wren_fate=freed_jory', 'xp:60', { if: 'with:wren', do: 'approve:wren+4' }, { if: 'flag:wren_left_act1', do: ['join:wren', 'approve:wren+3', 'unset:wren_left_act1', 'set:wren_returned'] }, 'rep:company-1', 'log:Freed Jory Asholt from the lantern-works.'],
    choices: [{ text: 'Back to the Row.', go: 'lr.gate' }],
  },
  'lr.counting': {
    title: 'The Counting-house', region: 'saltmarrow',
    text: [`At night Lantern Row is still lit, but the counting-houses are shut. The indentures will be in the Company register, in the big counting-house by the engine hall. One window on the alley side has a broken catch.`],
    choices: [
      { text: 'Climb in and find the register by lantern-light.', check: { stat: 'grace', dc: 11, pass: 'lr.counting.found', fail: 'lr.counting.caught' } },
      { text: 'Talk your way past the night clerk.', check: { stat: 'voice', dc: 11, pass: 'lr.counting.found', fail: 'lr.counting.caught' } },
      { text: 'Not tonight.', go: 'lr.gate' },
    ],
  },
  'lr.counting.caught': {
    title: 'The Counting-house', region: 'saltmarrow',
    text: [`A lamplighter on night watch comes round the corner, sees you, and shouts. Another comes running with a lamp-pole.`],
    choices: [{ text: 'Fight.', combat: { enemies: ['lamplighter', 'lamplighter'], title: 'The Counting-house', win: 'lr.counting.found', winDo: ['rep:company-1'] } }],
  },
  'lr.counting.found': {
    title: 'The Counting-house', region: 'saltmarrow',
    text: [`The register is a ledger as big as a gravestone. *Asholt, Jory. Nine years. Debt of the father.* The indenture is folded inside, with a wax seal. You take it, and on reflection you take the page too.`],
    onEnter: ['give:jory_indenture', 'xp:30'],
    choices: [{ text: 'Out, fast.', go: 'lr.gate' }],
  },

  'lr.engine_night': {
    title: 'The Engine Hall at Night', region: 'saltmarrow',
    text: [
      `At night the benches are empty, and the Lantern-engine works on alone, feeding itself curls of bell-bronze, humming. Its light pours up the glass pipes into the Row. One night-man sits by the door with a lamp-pole across his knees.`,
      `If the engine stops, the Row goes dark. Everyone in its light forgets a little, like everyone else does.`,
      { if: 'flag:ysolde_with=company', text: `~Ysolde's lamp in the Clear Rooms is fed from these pipes.` },
      { if: 'party:mosk', text: `Mosk is already stringing his bow.` },
    ],
    choices: [
      { text: 'Break it.', combat: { enemies: ['lamplighter', 'lantern_engine'], title: 'The Lantern-engine', win: 'lr.engine.broken', intro: 'The night-man jumps up as you come in. Behind him the engine\'s arms stop feeding, and turn toward you.' } },
      { text: 'Leave it running.', go: 'lr.gate' },
    ],
  },
  'lr.engine.broken': {
    title: 'The Engine Hall', region: 'saltmarrow',
    text: [
      `The furnace door cracks across. The arms seize. The hum drops through a long sliding note to nothing, and up the length of Lantern Row, through the glass roof, you watch the light go out, lamp by lamp, like a tide going out.`,
      `In the silence, somewhere under the city, very faint, a bell rings once. You can't tell if it's grateful.`,
      `In the engine's ash-tray lies a lump of raw bronze it hadn't burned yet, still warm.`,
    ],
    onEnter: ['set:engine_broken', 'rep:company-4', 'rep:reed+2', 'xp:40', { if: 'flag:ysolde_with=company', do: 'set:ysolde_dimmed' }, { if: 'with:mosk', do: 'approve:mosk+2' }, { if: 'with:wren', do: 'approve:wren-1' }, 'log:Broke the Lantern-engine. Lantern Row went dark.'],
    choices: [{ text: 'Get out before the lamplighters come.', go: 'act2.start' }],
  },

  'lr.clear': {
    title: 'The Clear Rooms', region: 'saltmarrow',
    text: [
      `The Clear Rooms are above the counting-houses: white walls, good beds, a humming lamp over every pillow. Rich patients sit up reading in their nightshirts with terrible sharpness.`,
      { if: '!flag:ysolde_dimmed', text: [
        `Ysolde is at a table by the window covered in paper. The lamp over her has been turned up high. She looks ten years younger and very angry.`,
        `"There you are. Sit. Look." She pushes pages at you: lists, maps, rings. "Every bell gone silent, by parish. Forty-one of them. It isn't random and it isn't only the Precentor. It's moving inward from the edges of the fen, steady as a tide. Something under Canticle is letting go of the ropes, {name}, one at a time, from the outside in. The Choir's only cutting what was already fraying. The Company's only scraping what was already loose."`,
        `"And while I'm under this lamp I remember *everything*," she says, more quietly. "Every number. Every dusk for thirty years. Ten thousand nine hundred and fifty dusks. It's horrible. Take those. Don't let him have them."`,
      ] },
      { if: 'flag:ysolde_dimmed', text: [
        `Ysolde's lamp has been turned down to a glimmer. She is lying in bed with her eyes open, counting under her breath, and when you sit down she takes a long time to look at you.`,
        `"They turned it down," she says. "Someone came and turned it down. I was writing something important." She frowns at the empty table. "I can't remember what."`,
      ] },
    ],
    onEnter: [{ if: ['!flag:ysolde_dimmed', '!flag:ysolde_insight'], do: ['give:ysolde_letter', 'set:ysolde_insight', 'xp:40'] }],
    choices: [{ text: 'Sit with her a while, then go.', go: 'lr.gate' }],
  },
});
