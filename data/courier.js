/* Company courier background. Own opening (court.*), joins the normal prologue at 'prologue.talk'.
   Flags: courier_read (you opened Dray's letter) · courier_sealed (you delivered it sealed). */
RPG.addItems({
  letter_knife: { name: 'Letter-knife', type: 'weapon', slot: 'weapon', dmg: [2, 5], stat: 'wits', acc: 1, crit: 4, price: 6, desc: 'A Company letter-opener, brass-handled, sharper than a letter-opener needs to be. Couriers get robbed.' },
  courier_badge: { name: 'Courier\'s badge', type: 'key', desc: 'A brass lantern on a green ribbon. On any Company barge, it is a ticket; in any Company office, a reason to be let in.' },
});

RPG.addSkills({
  ledger_eye: { name: 'Ledger Eye', cost: 2, target: 'enemy', desc: 'Read them like an account: find the weakness. A sure 70% strike that leaves the target weakened for 2 rounds.',
    use: (a, u, t) => { a.attack(u, t, { mult: 0.7, sure: true, verb: 'reads the gap and strikes' }); a.status(t, 'weak', 2); } },
  lamp_flash: { name: 'Lamp-flash', cost: 3, target: 'enemies', desc: 'Unshutter a courier\'s lamp in their faces. Each enemy may be stunned for a round; Quiet-touched things more likely.',
    use: (a, u) => a.foesOf(u).forEach(t => a.status(t, 'stun', 1, (t.tags || []).includes('quiet') ? 55 : 35)) },
  cut_price: { name: 'Cut Price', cost: 3, target: 'enemy', desc: 'Go straight through the margin: 110% damage through armour, never misses.',
    use: (a, u, t) => a.attack(u, t, { mult: 1.1, sure: true, pierce: true, verb: 'cuts straight through' }) },
  rush_delivery: { name: 'Rush Delivery', cost: 4, target: 'enemies', desc: 'Two fast strikes at 90%, each at a random enemy; you become keen for 2 rounds.',
    use: (a, u) => { for (let i = 0; i < 2; i++) { const f = a.foesOf(u); if (!f.length) break; a.attack(u, f[a.rnd(0, f.length - 1)], { mult: 0.9, verb: 'delivers a blow to' }); } a.status(u, 'sharp', 2); } },
  final_notice: { name: 'Final Notice', cost: 6, target: 'enemy', desc: 'Paid in full: 220% damage, never misses, and may stun.',
    use: (a, u, t) => { if (a.attack(u, t, { mult: 2.2, sure: true, verb: 'serves final notice on' }) > 0) a.status(t, 'stun', 1, 45); } },
});

RPG.addBackgrounds({
  courier: {
    name: 'Company courier', short: 'courier',
    desc: 'You ran the Lantern Company\'s mail-barges before Ysolde bought out your contract, and you still carry the Saltmarrow post. You read people like ledgers. Starts on the river, not the tower.',
    stats: { might: 1, grace: 3, wits: 4, nerve: 2, voice: 2 },
    skills: ['ledger_eye', 'lamp_flash'],
    skillsAt: { 3: 'cut_price', 5: 'rush_delivery', 7: 'final_notice' },
    items: ['letter_knife', 'oilskin', 'eel_pie', 'courier_badge'],
    gold: 18,
    start: 'court.start',
  },
});
RPG.on('newGame', S => { if (S.bg === 'courier') S.rep.company = (S.rep.company || 0) + 1; });

RPG.addScenes({
  'court.start': {
    title: 'The Mail-barge', region: 'lowgate',
    onFirst: ['set:bells=77'],
    text: [
      `The Company mail-barge *Prudence* comes up the Sallow river at the pace of a man who is paid by the day. Green paint, brass lamps, a figurehead of a lantern with a face. You are sitting on the post-sacks in the bow, as you have twice a month for four years, with your boots on the gunwale and Saltmarrow's letters under you.`,
      `Bargemaster Quill is at the tiller, telling the pole-boys a story he has told them every trip. Ahead, past the reed-beds, you can see the toll-tower of Lowgate leaning against the last of the light. There is a figure on the parapet. Ysolde, with the book.`,
      `The sun touches the fen. You reach for the pencil you keep behind your ear, out of habit.`,
      `Under the water, somewhere east, the first bell rings.`,
    ],
    choices: [{ text: 'Count, from the bow.', go: 'court.count' }],
  },
  'court.count': {
    title: 'The Count, from the River',
    onEnter: ['set:bells=76'],
    text: [
      `Nobody else on the barge looks up. To them it's only the bells, like rain is only rain. You count on your fingers, then on the post-sack's stitching when you run out of fingers, the way Ysolde taught you when you came to her and could only count money.`,
      `Seventy. Seventy-one. The deep one, seventy-two, that you feel through the hull. Seventy-five. Seventy-six.`,
      `You wait for the little high one that sounds like a question. The water is flat. A heron goes up. The pole-boys are laughing at Quill's story.`,
      `On the tower, very small at this distance, Ysolde has stopped writing.`,
      `"Seventy-six," you say, out loud. Quill glances at you. "Seventy-six what, courier?"`,
    ],
    choices: [
      { text: '"Bells. There should be seventy-seven."', go: 'court.quill', do: ['set:pro_asked'] },
      { text: '"Nothing. Miscounted."', go: 'court.quill', do: ['set:pro_doubt'] },
      { text: 'Say nothing. Write 76 on the back of your hand.', go: 'court.quill', do: ['set:pro_wrote'] },
    ],
  },
  'court.quill': {
    title: 'Lowgate Jetty',
    text: [
      { if: 'flag:pro_asked', text: `Quill laughs. Then he looks at your face and stops. "Well," he says. "That'll be the Choir's lookout, not ours." He spits over the side, for luck, which you have never seen him do.` },
      { if: 'flag:pro_doubt', text: `"Bells don't count themselves," Quill says comfortably. "Lucky for them."` },
      { if: 'flag:pro_wrote', text: `You write it. The pencil skips on your skin. Quill doesn't notice. Nobody on the barge notices.` },
      `The *Prudence* bumps the Lowgate jetty in the blue dark. You sling the post-sack: three letters for the Lamb, a parcel for Granny Sedge, the Choir's monthly for Sister Pell, and one heavy envelope, sealed in green wax, addressed to *C. Dray, Factor, Lowgate. By hand. Private.*`,
      `Dray's window is still lit. The toll-house window is lit too.`,
    ],
    choices: [
      { text: 'Deliver Dray\'s letter first. It says private; that means it\'s paid for.', go: 'court.dray', do: ['set:courier_sealed'] },
      { text: 'Slit the green seal with your letter-knife and read it on the jetty. You can reseal it; couriers learn.', check: { stat: 'wits', dc: 8, pass: 'court.read', fail: 'court.read_bad' } },
      { text: 'Leave the post till morning. Go straight to the toll-house.', go: 'court.home' },
    ],
  },
  'court.read': {
    title: 'Private',
    onFirst: ['set:courier_read', 'log:Read the Company\'s private letter to Dray.'],
    text: [
      `The wax lifts clean. Inside, in a Lantern Row clerk's copperplate:`,
      `*Factor Dray. The Director instructs you to purchase all bronze offered at Lowgate, no questions as to provenance, at up to twice weight. Any piece bearing a founder's mark, at five times. Divers are to be encouraged. Discretion is expected and will be remembered. For the Director, —*`,
      `A founder's mark. You have seen one exactly once: on the rim of a bell-fragment Wren Asholt was trying to sell, laughing, in the Lamb.`,
      `You press the wax back down with a warm thumb. Nobody will know. You know.`,
    ],
    choices: [{ text: 'Deliver it to Dray as if nothing happened.', go: 'court.dray' }],
  },
  'court.read_bad': {
    title: 'Private',
    onFirst: ['set:courier_read', 'set:courier_torn'],
    text: [
      `The wax cracks across, loudly, and a flake of it goes into the river. You read it anyway, by the jetty lamp: *purchase all bronze offered... no questions as to provenance... any piece bearing a founder's mark, at five times...*`,
      `You fold it back. The seal is plainly broken. Dray will see. Dray sees everything.`,
    ],
    choices: [
      { text: 'Deliver it anyway, and lie: "It came like that."', go: 'court.dray', do: ['set:courier_lied'] },
      { text: 'Go to the toll-house. Dray can have his letter tomorrow.', go: 'court.home' },
    ],
  },
  'court.dray': {
    title: 'Dray\'s Window',
    text: [
      `Dray opens the door before you knock, pen in hand. "My friend! The *Prudence* is late. Ah, and for me." He takes the envelope and looks at the seal for exactly one breath longer than a man looks at a seal.`,
      { if: 'flag:courier_lied', text: `"Came like that, did it," Dray says pleasantly. "The river is so very rough this time of year." He tips you a full mark, which he has never done before. You understand you have been paid for something.` },
      { if: { not: 'flag:courier_lied' }, text: `"Splendid. Splendid." A copper for your trouble, as always. "Do tell Mistress Marr the Company sends its regards. We think of her often. Her *count*, particularly."` },
      `He closes the door. Through the glass you watch him break the seal, read, and smile, and put the letter in the stove.`,
    ],
    onFirst: [{ if: 'flag:courier_lied', do: 'gold:+1' }],
    choices: [{ text: 'Go home.', go: 'court.home' }],
  },
  'court.home': {
    title: 'The Toll-house',
    text: [
      `Ysolde is at the kitchen table with the tally-book open and the lamp turned low. She doesn't look up when you come in with the river-cold on you.`,
      `"You heard it," she says. Not a question. "From the river."`,
      { if: 'flag:pro_asked', text: `"Seventy-six," you say. "I said it out loud on the barge. Quill laughed."` },
      { if: 'flag:pro_doubt', text: `"I told Quill I'd miscounted." She looks up then. "You didn't," she says. "Neither did I."` },
      { if: 'flag:pro_wrote', text: `You hold out your hand. *76*, smudged. She looks at it for a long time, and then she writes it in the book, and the pencil tears the page a little.` },
      { if: 'flag:courier_read', text: `~You think about the green-sealed letter, and the stove in Dray's window, and say nothing about it. Not yet.` },
    ],
    choices: [{ text: 'Sit down across from her.', go: 'prologue.talk' }],
  },
});

(() => {
  const add = (id, line) => { const sc = RPG.scenes[id]; if (sc && Array.isArray(sc.text)) sc.text.push(line); };
  add('lowgate.dray', { if: ['bg=courier', 'first'], text: `~"And our courier!" Dray says warmly. "Still running the Saltmarrow post for us? Loyalty. We do so value it."` });
  add('lowgate.dray', { if: ['bg=courier', 'flag:courier_read', '!flag:courier_lied', 'first'], text: `~He looks at you for one breath longer than a man looks at a courier. You keep your face like a sealed envelope.` });
  add('lr.tallis', { if: ['bg=courier', 'first'], text: `~"You ran our post," Tallis says, turning a page. "Fourteen deliveries late in four years. Three of them in storms. Acceptable." You did not know anyone was counting. Of course somebody was counting.` });
  add('lowgate.lamb', { if: ['bg=courier', 'first'], text: `~Hobb waves a dishcloth at you. "The post! Anything for the Lamb? No? Then you are merely a customer, and I shall charge you accordingly."` });
})();
