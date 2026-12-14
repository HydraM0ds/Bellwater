/* Endings. A scene with `ending: 'id'` shows its text, then this ending's title and epilogue.
   Six endings: 'stayed' (Act I), and five reached from the ringing chamber in Act IV (scene d4.choice):
     great_peal     — the Choir behind you (stood with them at the tower, or Choir regard 8+)
     songmetal      — the Company behind you (stood with them, or Company regard 8+)
     long_hush      — always available: let Anselm go
     keepers_count  — hidden: you hold the tally-book, promised Anselm you'd count, read the drowned names
                      (Saint Orrin's or Merrowby), and Ysolde still knows you or a companion is devoted (approval 6+)
     first_song     — hidden: you read the founders' compact and woke 2+ of Canticle's dead; then a hard Voice check */

const NAME = id => (RPG.companions[id] || {}).name || id;
const fates = (S, ending) => {
  const out = [], f = S.flags;
  const forgetting = ending === 'long_hush';
  const ys = {
    choir: forgetting ? 'Ysolde was in a cathedral bell-room when the tide of the Quiet came. The novices rang over her all night. In the morning she remembered the number seventy-seven, and nothing else, and seemed content with it.' : 'Ysolde lived out her days in a Choir bell-room, rung over every hour, and never quite forgot the count.',
    reed: ending === 'great_peal' ? 'The Sedgekin carried Ysolde out of the Sallow Fen the night before the ground opened, singing. She lives on the Saltings now, and counts the gulls.' : forgetting ? 'Ysolde was at the Reedwife Circle, singing, when the Quiet came over the fen. She sang through it. Afterwards she knew all the Sedgekin counting songs, and none of her own, and was very happy.' : 'Ysolde stayed with the Sedgekin and learned their counting songs in place of her own.',
    company: f.ysolde_dimmed ? 'Ysolde\'s lantern was never turned up again. She faded quietly in the Clear Rooms, in good sheets, and the Company sent a wreath.' : (ending === 'songmetal' ? 'Ysolde\'s lantern burned for the rest of her life, paid for by the Company, and in its clear light she wrote three hundred pages about the bells, which you have.' : 'Ysolde\'s lantern burned until the bronze ran out. In its light she wrote everything down. Then, gently, she forgot it.'),
    self: ending === 'great_peal' ? 'Dunstan got Ysolde out of the toll-house on the last barge before Lowgate went down. She stood at the stern and counted the bells as the tower sank, and never missed one.' : 'Ysolde lived in the toll-house at Lowgate with Dunstan next door, and on good evenings she still climbed the tower.',
  }[f.ysolde_with];
  if (ys) out.push(ys);
  if (ending === 'great_peal') out.push('Lowgate is gone. Its people live in Saltmarrow now, in a street by the harbour they have named the Lock.');
  if (f.ysolde_cloister === 'left') out.push('Ysolde never left the Quiet Cloister. The cantors said she was the best listener they ever had.');
  ['wren', 'mosk', 'pell'].forEach(id => {
    const c = S.comp[id]; if (!c) return;
    const n = NAME(id);
    if (c.dead) { out.push(`${n} died in Saint Orrin's. You say the name every dusk.`); return; }
    if (f.gate_holder === id) {
      if (f.gate_holder_survived) out.push(`${n} rang the gate-bell until it was over, and then climbed the founders' stair into daylight, and slept for two days, and woke knowing your name.`);
      else out.push(`${n} rang the gate-bell until it was over. When they found ${n} afterwards, still ringing, ${n} smiled at you politely and asked who you were. ${forgetting || ending === 'first_song' ? 'It came back, slowly, over a year. Most of it.' : 'Some of it came back. Not all.'}`);
      return;
    }
    if (c.left || (!S.party.includes(id) && !c.reserve)) return;
    if (c.approval >= 6) out.push(`${n} stayed with you to the end, and after it.`);
    else out.push(`${n} saw it through, and then went on alone.`);
  });
  if (f.wren_fate === 'freed_jory' || f.wren_fate === 'reconciled' || f.jory_free) out.push('Jory Asholt never filed bronze again. He works the toll-gates at Lowgate now, badly, and complains about it.');
  if (f.wren_fate === 'betrayed' && !S.party.includes('wren')) out.push('Wren Asholt took her brother home to the fen and never came to see you. You heard she dives again, and that she never touches bronze.');
  if (f.gate_holder === 'ilke') out.push('Ilke Brannoch rang the gate-bell until it was over, and then sat down beside it, and asked the next person who came down the road to keep talking to her.');
  if (f.saltmarrow_quiet) out.push(ending === 'long_hush' || ending === 'first_song' ? 'The Quiet you let up the founders\' stair reached Saltmarrow first, the night of the gate. The city lost a night, and a great deal of what it had been. It is a gentler place now.' : 'The Quiet you let up the founders\' stair came through Bellfounders\' Lane that night and took half the guild quarter before it was drawn back down. They have put a wall across the Lane.');
  const teo = { dead: 'Teodric of the Ebb is a song on the Saltings now. Asha sings it, sometimes.', helped: 'Teodric is a hero on the flats. The ringers who died in the cathedral tower have a stone on the hill. Nobody sings about them.', turned: 'Teodric went home to the Saltings and mends nets with his aunt. He is very bad at it.', stopped: 'Teodric went home to the Saltings and mends nets with his aunt. He is very bad at it.' }[f.teodric_fate];
  if (teo) out.push(teo);
  if (f.dunstan) out.push({ company: ending === 'songmetal' ? 'Dunstan\'s lantern never went out.' : 'Dunstan\'s lantern went out the year the bronze ran short. He remembered Merle\'s name for exactly as long as it burned.', reed: 'Dunstan wore the name-knot until the reed rotted, and then tied a new one himself.', choir: forgetting ? 'Pell\'s hand-bell stopped ringing over Dunstan when the tide came. He forgot Merle\'s name, and then she came home, and he learned it again.' : 'Dunstan listened for Pell\'s hand-bell every dusk for the rest of his life.', self: 'Dunstan kept Merle\'s letters in the bread crock. When the Quiet came he read them to himself, out loud, and held on.' }[f.dunstan]);
  if (f.woken_baker_truth) out.push('You told them, up top, about Marta Wells of Canticle, who made good bread. There is a bakery in Lowgate with her name over the door.');
  (RPG.epilogueExtras || []).forEach(fn => { const r = fn(S, ending); if (r) out.push(r); });
  return out;
};

RPG.addEndings({
  stayed: {
    title: 'Ending: The Keeper of Lowgate',
    epilogue: [
      'You did as you were told. The count went down, one bell at a time, and no one went to see why.',
      '~This is one of six endings, and the earliest. Load a save to go after Ysolde instead.',
    ],
  },
  great_peal: { title: 'Ending: The Great Peal', epilogue: [S => fates(S, 'great_peal')] },
  songmetal: { title: 'Ending: Songmetal', epilogue: [S => fates(S, 'songmetal')] },
  long_hush: { title: 'Ending: The Long Hush', epilogue: [S => fates(S, 'long_hush')] },
  keepers_count: { title: 'Ending: The Keeper\'s Count', epilogue: [S => fates(S, 'keepers_count')] },
  first_song: { title: 'Ending: The First Song', epilogue: [S => fates(S, 'first_song')] },
});

RPG.addScenes({
  'end.great_peal': {
    title: 'The Great Peal', region: 'canticle', ending: 'great_peal',
    text: [
      `It is not a sound. It is the world being struck like a bell.`,
      `Seventy-seven bells, all at once, for the second time in history. The Great Tower shakes. The black water over Canticle shivers like a drumskin. And down in the mere, the Unsung, which had been rising, turning toward the light, stops. It's pressed back. Down. Bound.`,
      { if: 'flag:bells>=58', text: `The Peal is strong. There are enough bells left, rung true, to hold it for another age. The founders' work, done over.` },
      { if: 'flag:bells<58', text: `The Peal is thin. Too many bells silent, too many cut or harvested. It holds, but only just, and the price is higher.` },
      `And then, as Hesketh said, the ground opens.`,
      { if: 'flag:bells>=58', text: `Under Lowgate and the Sallow parishes, the fen sighs and sinks. The lock, the toll-tower, the Brackish Lamb, the jetty, go down into the mere in an evening, slowly, like a ship settling. Most people had left. Not all.` },
      { if: 'flag:bells<58', text: `Under Lowgate and the whole Sallow Fen and the Saltings below Saltmarrow, the ground goes down like a held breath let out. The Reedwife Circle, the Gibbet, the mudflats. Hesketh had said two thousand. It is more.` },
      `In the ringing chamber, Anselm sits with his empty hands in his lap. "Oh," he says. "Oh, it's quiet." Then he gets up, very slowly, and walks down the tower stair, past the ringers, out into the city, and lies down on the cathedral steps beside the Bishop, and closes his eyes.`,
      `You climb back up the founders' road with the cantors as the water over Canticle finally begins to fall. Behind you, the drowned city drowns properly at last.`,
      `In Saltmarrow, the Choir rules for a hundred years. They sing the names of the new drowned every dusk, in order, without missing one. It isn't nothing.`,
    ],
    choices: [],
  },
  'end.songmetal': {
    title: 'Songmetal', region: 'canticle', ending: 'songmetal',
    text: [
      `It takes a month to bring the bells up. Seventy-seven of them, on chains, up the Great Tower, through the Mere-gate, up the founders' road and the bronze stair into Bellfounders' Lane, and into the engines.`,
      `With every bell that comes up, the toll gets quieter. And down in the mere, the Unsung rises, slow, curious, toward the fading sound.`,
      `By the time the last bell is in the engines, every street in Saltmarrow has a humming lantern. And so does Lowgate, and the Sedgekin camps, and every village on the fen that can pay. In the lantern-light, people remember everything. Every name. Every grief. Every debt.`,
      `Outside the light, the Quiet comes and goes like weather. People learn to live by lamps. Children are told never to go out after the lamps are lit. Those who can't pay for a lamp move closer to those who can.`,
      `Anselm comes up with the last bell. He walks out of Bellfounders' Lane into daylight for the first time in three hundred and eleven years, and stands in the street with his face turned up, and then sits down on a bench by the harbour, and is still there in the morning, smiling, gone.`,
      `Director Tallis sends you a lantern of your own, with a curl of the seventy-seventh bell in it. It sounds like a question.`,
    ],
    choices: [],
  },
  'end.long_hush': {
    title: 'The Long Hush', region: 'canticle', ending: 'long_hush',
    text: [
      `The last bell stops.`,
      `For a moment there is no sound anywhere in Canticle. Then, from below, from under the city, under everything, something breathes out.`,
      `The Quiet comes up through the Fenmark like a tide over the flats. It goes up the founders' road and up the bronze stair and out of Bellfounders' Lane. It goes over Saltmarrow and up the river to Lowgate and out across the fen. It doesn't hurt. People sit down where they are. They forget the names of streets, of old enemies, of debts, of the dead. They forget a great deal.`,
      `They keep what they hold on to hardest. A mother keeps her child's name. A fisherman keeps the way home. Granny Sedge keeps every one of her counting songs.`,
      `In a week, the Quiet goes out again, like a tide. The Fenmark is greener after. Quieter. People are kinder, a little, the way you are after a long illness. Nobody remembers quite why the old women of Lowgate climb the tower at dusk and stand there listening to nothing, but they keep doing it anyway.`,
      `Anselm lies down on the floor of the ringing chamber with his hands open and sleeps. When the water over Canticle comes down at last, gently, it comes down over a city at rest.`,
      { if: 'flag:a4_plan=reed', text: `On the Saltings, the Sedgekin sing.` },
    ],
    choices: [],
  },
  'end.keepers_count': {
    title: 'The Keeper\'s Count', region: 'canticle', ending: 'keepers_count',
    text: [
      `The weight comes into your hands. Seventy-seven ropes. Every parish of the drowned fen, every ringer, every bell. You feel all of it at once, and you understand, in one long moment, what Anselm has been carrying, and why he was so tired.`,
      `You pull. Above you, a bell rings.`,
      `Anselm stands up from the stool for the first time in three hundred and eleven years. He puts his hand on your shoulder, the way Ysolde used to, and then he walks down the tower stair, past the ringers, who stand up one by one as he passes and follow him, out through the city and up the founders' road and into the light.`,
      `They tell you, later, that he died in the sun on the bank of the Sallow river, with his ringers sitting round him, and that he was laughing.`,
      `You ring. You find you can. The toll goes on, every dusk, seventy-seven bells, or close to it.`,
      { if: { not: 'flag:ysolde_state=lost' }, text: `And on the leaning toll-tower at Lowgate, Ysolde Marr sits on the parapet with the tally-book on her knees and a new apprentice beside her, and when the first bell rings she says, "Pencil." And you feel it, down here, like a hand on your shoulder.` },
      { if: 'flag:ysolde_state=lost', text: S => `And on the leaning toll-tower at Lowgate, ${['wren', 'mosk', 'pell'].filter(id => S.comp[id] && !S.comp[id].dead && S.comp[id].approval >= 6).map(id => RPG.companions[id].name)[0] || 'someone you trusted'} sits on the parapet with Ysolde's tally-book open and counts, every dusk. And you feel it, down here, like a hand on your shoulder.` },
      `Somebody is listening. That's all it ever needed.`,
    ],
    choices: [],
  },
  'end.first_song': {
    title: 'The First Song', region: 'canticle', ending: 'first_song',
    text: [
      `You sing the children's hymn. *Be still, be still, the water says, and I will keep your name.* It's a lullaby. It's the only one you know all the words to.`,
      `The silence comes up through the grille and tries to eat it, and it doesn't. You sing the second verse. Behind you, Anselm, very quietly, joins in. Then the ringers on the gallery below. Then, from far down the tower, through the open door, the city: the baker, the Bishop, forty children, everyone you woke.`,
      `And the Unsung, which nobody had ever sung to, stops turning.`,
      `It listens. You can feel it listen, the way Anselm said you can feel someone count. All the grief of the fen, every drowned thing, every forgotten name, listening to a song about keeping names. It's very large and very old and very, very alone, and for the first time in all its long existence someone is singing to it.`,
      `It doesn't go away. It isn't bound. It goes still, the way a child goes still when it's sung to, and settles, and sleeps.`,
      `The Quiet stops. Not in a tide. Just stops, everywhere at once, like a held breath let go. Anselm opens his hands and lets the ropes slide away, and the bells fall silent, and nothing rises, because nothing needs to.`,
      `Nobody drowns. Nothing sinks. The water over Canticle comes down slowly, over weeks, and the city rests under it.`,
      `And at dusk now, in Lowgate and Saltmarrow and on the Saltings and in every village on the fen, people climb whatever high place they have and sing the children's hymn out over the water. It's become the custom. Nobody's quite sure where it came from. You don't tell them. You just climb the leaning toll-tower and sing with them.`,
    ],
    choices: [],
  },
});
