/* Keeper's Notes codex (Journal).
   Entry: { id, cat, name, sub, portrait?, plate?, seen?: RegExp (unlock when any visited scene id matches), if?: condition,
            text: [string | {if, text}] }. */
RPG.codexCats = [['people', 'People'], ['places', 'Places'], ['powers', 'Powers'], ['lore', 'Bells & lore']];
RPG.codex = [
  { id: 'ysolde', cat: 'people', name: 'Ysolde Marr', sub: 'Toll-warden of Lowgate. Your master.', portrait: 'ysolde', if: 'act>=1', text: [
    `Keeper of the Lowgate lock and of the tally: one line in the book for every dusk, seventy-seven, for centuries. She took you on when nobody else would and has never once said *well done*. She nods.`,
    `The night the count came up short she went out alone to find out why. She didn't come back.`,
    { if: 'flag:found_ysolde', text: `Found in the undercroft of Saint Orrin's, counting in the dark.` },
    { if: 'flag:ysolde_state=lucid', text: `She came back to herself. Sharp as ever: she told me I hold my lamp like a fishwife.` },
    { if: 'flag:ysolde_state=fading', text: `She comes and goes. Some days she knows me; some days she knows only the count.` },
    { if: 'flag:ysolde_state=lost', text: `I was too slow. The hush had her too long. She still counts, but she does not know what she is counting, or who I am.` },
    { if: 'flag:ysolde_with=choir', text: `She is in the Choir's keeping now, in Saltmarrow.` },
    { if: 'flag:ysolde_with=reed', text: `The Sedgekin took her in. Granny Sedge sits with her.` },
    { if: 'flag:ysolde_with=company', text: `The Lantern Company keeps her in clear light on Lantern Row, at a price.` },
    { if: 'flag:ysolde_with=self', text: `I kept her with me. Nobody else was going to keep her right.` },
  ] },
  { id: 'wren', cat: 'people', name: 'Wren Asholt', sub: 'Bell-diver. Owes money to nearly everyone.', portrait: 'wren', if: 'met:wren', text: [
    `Dives the drowned steeples for bronze, which is illegal, and sells it to the Lantern Company, which is worse. Laughs at the wrong moments, usually the most frightened ones.`,
    `Her brother Jory is bound to the Company's lantern-works for nine years, against her debt.`,
    { if: 'flag:paid_wren_debt', text: `I paid her debt. She says she'll pay me back. She won't, but she'll mean to.` },
    { if: 'flag:wren_fate=freed_jory', text: `Jory is free. He complains about everything. She has not stopped smiling about it.` },
    { if: 'flag:wren_fate=betrayed', text: `She sold us to the Company in Saltmarrow. I think she hated herself for it, which did not help at all.` },
    { if: 'flag:wren_fate=reconciled', text: `At the seam she came back. We do not talk about Saltmarrow.` },
    { if: 'dead:wren', text: `Wren is dead. The quay will be quieter. I did not know I would miss the noise.` },
  ] },
  { id: 'mosk', cat: 'people', name: 'Mosk', sub: 'Sedgekin hunter.', portrait: 'mosk', if: 'met:mosk', text: [
    `A broad, patient man who speaks as though every word costs him a coin. Ties a knot in a cord at every dusk. Doesn't trust bells, priests or merchants, in that order.`,
    { if: 'flag:knows_mosk', text: `His brother is Teodric of the Ebb; his aunt is Asha Dunmere, the Reedwife.` },
    { if: 'flag:teodric_fate=dead', text: `His brother is dead. He ties a knot in a reed for him wherever we stop.` },
    { if: { any: ['flag:teodric_fate=turned', 'flag:teodric_fate=stopped', 'flag:teodric_fate=stayed'] }, text: `Teo lives. Mosk says it the way other men say a prayer.` },
    { if: 'dead:mosk', text: `Mosk is dead. Somewhere in the fen there is a cord with one knot too few.` },
  ] },
  { id: 'pell', cat: 'people', name: 'Sister Pell', sub: 'Choir sister. Lowgate\'s only priest.', portrait: 'pell', if: 'met:pell', text: [
    `Sent from Saltmarrow to Lowgate four years ago as a punishment nobody explained. Kind, stubborn, holds a hand-bell like a soup ladle. Keeps a little book of the names of everyone the hush has taken.`,
    { if: 'flag:pell_joined', text: `She left the cathedral to walk with me. Bells forgive her, she says, she has started to enjoy disobeying.` },
    { if: 'flag:knows_compact', text: `She knows what her order did. She hasn't decided yet what that makes her.` },
    { if: 'dead:pell', text: `Pell is dead. I have her little book. I've started adding names.` },
  ] },
  { id: 'hesketh', cat: 'people', name: 'Mother Hesketh', sub: 'Precentor of the Choir of Saltmarrow.', portrait: 'hesketh', seen: /^cath\.hesketh/, text: [
    `Cold, exact, and never uses a short word where a long one will do. She has done the sum of the failing bells a great many times. *It does not improve.*`,
    `She taught Pell to read, out of the hymnal, with her finger under every word.`,
    { if: 'item:order_of_shortening', text: `The Order of Shortening is in her hand and under her seal.` },
    { if: 'flag:hesketh_exposed', text: `Saltmarrow knows what she ordered now.` },
  ] },
  { id: 'corvin', cat: 'people', name: 'Brother Corvin Ashe', sub: 'Verger-captain of the Choir.', portrait: 'corvin', seen: /^(cath\.corvin|cath\.cloister|fog\.cath)/, text: [
    `Big, slow-spoken, carries an iron censer on a chain and has never yet needed to swing it twice. Says "Mm." and "Peace" and means both.`,
    { if: 'flag:corvin_beaten', text: `I beat him. He took it like a man taking weather.` },
  ] },
  { id: 'tallis', cat: 'people', name: 'Director Tallis', sub: 'Of the Lantern Company, Lantern Row.', portrait: 'tallis', seen: /^lr\./, text: [
    `Speaks in ledgers. Everything has a price and Tallis knows it to the farthing, including you. Sells clear light, passage and, lately, bronze.`,
    { if: 'flag:engine_broken', text: `The lantern-engine is broken. Tallis has entered it under losses and has not forgiven me.` },
    { if: 'flag:act2_ally=company', text: `We have a contract. Tallis has never lied to me. That is not the same thing as being honest.` },
  ] },
  { id: 'asha', cat: 'people', name: 'Asha Dunmere', sub: 'The Reedwife of the Sedgekin.', portrait: 'asha', seen: /^salt\.asha/, text: [
    `Holds the Saltings together with a voice like a mooring-rope. Mosk's aunt. Liars she does not forget.`,
    { if: 'flag:district_saved=saltings', text: `On Fog Night I stood with her in the Saltings, and the Saltings stood.` },
    { if: 'flag:tally_given=reed', text: `I gave her Ysolde's tally-book. She held it like a child.` },
  ] },
  { id: 'teodric', cat: 'people', name: 'Teodric of the Ebb', sub: 'Mosk\'s brother. Leader of the Ebb.', portrait: 'teodric', seen: /^salt\.ebb/, text: [
    `Born shouting at the tide, Mosk says. Leads the Ebb raiders out of a hulk on the flats. Angry at the Company, the Choir, the tide, and most of all at being right.`,
    { if: 'flag:teodric_fate=dead', text: `Dead, on the flats. Mosk does not say his name.` },
    { if: 'flag:teodric_fate=turned', text: `He turned, at the last. He hasn't said sorry. Sedgekin don't, much.` },
    { if: 'flag:teodric_fate=stopped', text: `Stopped, not killed. Snoring in Asha's house, last I heard.` },
  ] },
  { id: 'varrow', cat: 'people', name: 'Captain Varrow', sub: 'Lantern Company captain.', portrait: 'varrow', seen: /^(fen\.barge\.(ysolde|deliver|report)|sq\.hollin\.seam|sq\.hollin\.stood|d3\.seam)/, text: [
    `Company green, a contract in every pocket. Does exactly what the paper says, which is the most frightening thing about him.`,
    { if: 'visited:sq.hollin.stood', text: `Nan Hollin's letter got to him. At the seam he stood down.` },
  ] },
  { id: 'ilke', cat: 'people', name: 'Ilke Brannoch', sub: 'A founder, in the Halls below.', portrait: 'ilke', seen: /^d3\.(ilke|halls)/, text: [
    `One of the bell-founders who cast Canticle's peal three hundred years ago. Still alive, after a fashion. Speaks the old way, *thee* and *thou*, and has forgotten the way of climbing.`,
    { if: 'flag:founders_trust', text: `She trusts me. She says it is the first time in three hundred years she has trusted anyone from above.` },
  ] },
  { id: 'anselm', cat: 'people', name: 'Anselm', sub: 'The Ringer.', portrait: 'anselm', seen: /^(d3\.anselm|d3\.speaking|d4\.anselm)/, text: [
    `An old priest, high in the Great Tower of Canticle, who has rung the bells alone every dusk for three hundred years. Calls me *child*. Slips into *thee*.`,
    { if: 'flag:anselm_asked', text: `He asked me to count after him. I said I would.` },
  ] },
  { id: 'sedge', cat: 'people', name: 'Granny Sedge', sub: 'Sedgekin elder in Lowgate.', portrait: 'sedge', seen: /^lowgate\.sedge/, text: [
    `Lives in the hut at the end of the walkways and knows the fen's moods the way other folk know weather, and tells you the one you didn't ask about.`,
  ] },
  { id: 'dunstan', cat: 'people', name: 'Dunstan', sub: 'Lowgate\'s oldest.', portrait: 'dunstan', seen: /^(lowgate\.dunstan|lowgate\.chapel\.dunstan|lowgate\.sedge\.dunstan|sq\.merle)/, text: [
    `Says everything twice, in case the first one didn't take. Has known the lock forty years. Forty years.`,
  ] },
  { id: 'vell', cat: 'people', name: 'Aubrey Vell', sub: 'Choirmaster, once.', portrait: 'vell', seen: /^chapel\.(vell|undercroft)/, text: [
    `The hushed choirmaster in the undercroft of Saint Orrin's, conducting a choir that forgot itself long ago.`,
    { if: 'flag:vell_named', text: `I gave him back his name. For a moment, he knew it.` },
  ] },
  { id: 'hobb', cat: 'people', name: 'Hobb', sub: 'Keeps the Brackish Lamb.', seen: /^lowgate\.lamb/, text: [
    `Innkeeper. Talks like a book left out in the rain: long, florid, a little warped. Knows every rumour in Lowgate and improves most of them.`,
  ] },
  { id: 'dray', cat: 'people', name: 'Dray', sub: 'Trader. Company man.', seen: /^lowgate\.dray/, text: [
    `Runs the trading post. Calls everyone *my friend*, which is how you know he isn't. Supply is, ah, regrettably limited.`,
  ] },

  { id: 'lowgate', cat: 'places', name: 'Lowgate', sub: 'Home. Forty houses on stilts.', plate: 'walkways', if: 'visited:lowgate.square', text: [
    `A stilt-village round the old lock, where the Sallow river meets the fen. Plank walkways that sway when someone heavy crosses. The toll-tower leans over the gates like an old man listening.`,
  ] },
  { id: 'fen', cat: 'places', name: 'The Sallow Fen', sub: 'Reed and black water.', plate: 'fen', if: 'visited:fen.landing', text: [
    `Miles of reed and black water, with the roofs of drowned villages showing at low tide. The bells ring loudest here, and the frogs have started going quiet.`,
  ] },
  { id: 'orrin', cat: 'places', name: 'Saint Orrin\'s', sub: 'The Drowned Chapel.', plate: 'chapel_out', seen: /^chapel\./, text: [
    `A chapel half under the fen, its belfry still above the water. The seventy-sixth bell hangs in it, cracked.`,
    { if: 'flag:clapper=taken', text: `I took the clapper. The bell is only a shape now, a very large and very patient one.` },
    { if: 'flag:clapper=left', text: `I left the clapper where it was. One more dusk, the seventy-sixth rang.` },
  ] },
  { id: 'saltmarrow', cat: 'places', name: 'Saltmarrow', sub: 'The salt-city on the estuary.', plate: 'quay', if: 'visited:act2.start', text: [
    `Forty thousand people, the Choir's cathedral on the hill, the Company's counting-houses on Lantern Row, and the Sedgekin in the Saltings at the water's edge. Everyone wants the tally-book.`,
    { if: 'flag:fog_done', text: `It survived Fog Night. Not all of it.` },
  ] },
  { id: 'cathedral', cat: 'places', name: 'The Cathedral of Saltmarrow', sub: 'Seat of the Choir.', plate: 'cathedral', seen: /^cath\./, text: [
    `White stone, a thousand candles, and the bellrooms where the Choir practises the peal it hopes never to ring.`,
  ] },
  { id: 'lantern_row', cat: 'places', name: 'Lantern Row', sub: 'The Company\'s street.', plate: 'lantern_row', seen: /^lr\./, text: [
    `Every window lit with clear-lamps, each with a single curl of bronze inside. The bronze is why the bells are failing. The light is very pretty.`,
  ] },
  { id: 'saltings', cat: 'places', name: 'The Saltings', sub: 'Sedgekin quarter.', plate: 'saltings', seen: /^salt\./, text: [
    `Salt-pans and stilt-houses on the estuary flats, with the Ebb's hulk lying out beyond them like a dead whale.`,
  ] },
  { id: 'halls', cat: 'places', name: 'The Founders\' Halls', sub: 'Where the bells were cast.', plate: 'halls', seen: /^d3\.(halls|hearth|tongue|crown|ilke)/, text: [
    `Furnaces cold for three centuries, moulds as big as houses, and the founders still keeping them, more or less.`,
  ] },
  { id: 'seam', cat: 'places', name: 'The Songmetal Seam', sub: 'Green-gold in the rock.', plate: 'seam', seen: /^d3\.seam/, text: [
    `Raw songmetal, never cast, never rung, in veins as thick as a body. The whole cavern hums. Everyone who came down wanted it.`,
    { if: 'flag:songmetal_claimed_by=sealed', text: `I sealed it. Nobody has it now.` },
    { if: 'flag:songmetal_claimed_by=choir', text: `It went to the Choir.` },
    { if: 'flag:songmetal_claimed_by=company', text: `It went to the Company. Tallis will be pleased.` },
    { if: 'flag:songmetal_claimed_by=reed', text: `It went to the Sedgekin.` },
  ] },
  { id: 'meregate', cat: 'places', name: 'The Mere-gate', sub: 'The way to Canticle.', plate: 'mere_gate', seen: /^d3\.(gate|end)/, text: [
    `Made by the founders to keep the Unsung's breath from coming up their road. It opens to the count, every bell rung true, or to a founder's key.`,
  ] },
  { id: 'canticle', cat: 'places', name: 'Canticle', sub: 'The drowned cathedral-city.', plate: 'canticle', if: 'visited:act4.start', text: [
    `The city that went down into the mere the evening the Great Peal was rung. Streets intact, lamps unlit, and the citizens still in them, saying the last thing they ever said.`,
  ] },

  { id: 'f_lowgate', cat: 'powers', name: 'Lowgate folk', sub: 'Your neighbours.', if: 'act>=1', text: [
    `Fishers, eel-trappers, the inn. They want the lock kept, the count kept, and to be left alone. Mostly they get the first two.`,
  ] },
  { id: 'f_choir', cat: 'powers', name: 'The Choir of Saltmarrow', sub: 'Priests of the drowned bells.', if: { any: ['met:pell', 'act>=2'] }, text: [
    `They hold that the toll must be kept, at any price. *As the bell is struck, so the soul is called.*`,
    { if: 'flag:knows_compact', text: `They have known what the price was for three hundred years.` },
  ] },
  { id: 'f_reed', cat: 'powers', name: 'The Sedgekin', sub: 'The old marsh families.', if: { any: ['met:mosk', 'visited:lowgate.sedge', 'act>=2'] }, text: [
    `They say the bells are a chain on something that should be let sleep, or let wake. They were here before the bells and mean to be here after.`,
  ] },
  { id: 'f_company', cat: 'powers', name: 'The Lantern Company', sub: 'Merchants of light.', if: { any: ['visited:lowgate.dray', 'act>=2'] }, text: [
    `Sell light, passage, and lately bronze. Everything in a contract. Everyone in a ledger.`,
  ] },
  { id: 'f_founders', cat: 'powers', name: 'The Founders', sub: 'Who cast the bells.', seen: /^d3\.(halls|ilke)/, text: [
    `The bell-founders of Canticle, who made the peal and the gate and the compact, and have been sorry for three hundred years.`,
  ] },

  { id: 'toll', cat: 'lore', name: 'The Toll', sub: 'Seventy-seven bells under the water.', if: 'act>=1', text: [
    `Every dusk, seventy-seven drowned bells ring beneath the fen, and the keepers of Lowgate count them. Seventy-seven, for centuries. This spring, the count began to fall.`,
    S => `Last count: ${S.flags.bells || 77}.`,
  ] },
  { id: 'method', cat: 'lore', name: 'Ysolde\'s method', sub: 'How a keeper counts.', if: { any: ['flag:count_tries>=1', 'act>=1'] }, text: [
    `The deep tenor rings once for every ten; the high treble once for every one. An echo rings faint, with no strike. Never count an echo.`,
    S => S.flags.count_tries ? `I have counted ${S.flags.count_tries} dusk${S.flags.count_tries > 1 ? 's' : ''} myself, ${S.flags.count_true || 0} of them true.` : '',
  ] },
  { id: 'hush', cat: 'lore', name: 'The Hush', sub: 'What comes when the bells stop.', if: { any: ['flag:found_ysolde', 'act>=2', 'flag:bells<=74'] }, text: [
    `Where the toll fails, a quiet comes up the water. First people forget their dead. Then their living. Then themselves. The hushed walk about saying the last thing they remember.`,
  ] },
  { id: 'tally', cat: 'lore', name: 'The tally-book', sub: 'Ysolde\'s count.', if: { any: ['visited:lowgate.tollhouse', 'act>=2'] }, text: [
    `Columns of numbers, one line per dusk, back through dozens of keepers. And in Ysolde's hand this spring: *the 76th is cracked. I can hear it. Who is unstringing them?*`,
    { if: 'flag:tally_given=choir', text: `I gave it to the Choir.` }, { if: 'flag:tally_given=company', text: `I gave it to the Company.` },
    { if: 'flag:tally_given=reed', text: `I gave it to the Sedgekin.` }, { if: 'flag:tally_given=kept', text: `I kept it.` },
  ] },
  { id: 'clapper', cat: 'lore', name: 'The clapper of the 76th', sub: 'Iron, cold, patient.', if: { any: ['item:clapper', 'flag:clapper'] }, text: [
    `The tongue of the seventy-sixth bell. It shivers sometimes, at dusk, as if it wanted to answer.`,
  ] },
  { id: 'songmetal', cat: 'lore', name: 'Songmetal', sub: 'Bell-bronze before it is bronze.', if: { any: ['item:songmetal_ingot', 'act>=3'] }, text: [
    `Warm. It hums against your ribs. Founders cast the bells from it; the Company has found it makes very good light.`,
  ] },
  { id: 'peal', cat: 'lore', name: 'The Great Peal', sub: 'All the bells at once.', if: { any: ['flag:knows_compact', 'flag:a2_pledged=choir', 'act>=3'] }, text: [
    `One evening three hundred years ago Canticle rang every bell at once, and the ground opened, and the whole city went down into the mere. The Choir means to ring it again.`,
  ] },
  { id: 'unsung', cat: 'lore', name: 'The Unsung', sub: 'The silence under the mere.', if: { any: ['flag:knows_compact', 'act>=4'] }, text: [
    `*A silence that ate songs, and names, and grief. Nothing had ever been sung to it.* The founders bound it with the Peal and the nightly toll. It does not hate us. It does not know we are here.`,
  ] },
];
