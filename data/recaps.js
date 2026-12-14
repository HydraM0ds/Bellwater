/* "Previously..." recaps. RPG.recaps[act](S) returns sentences for that act so far, from flags.
   Shown in the Journal and once after loading a save. */
(() => {
  const F = S => S.flags;
  const N = id => (RPG.companions[id] || {}).name || id;
  const has = (S, id) => !!S.comp[id] && !S.comp[id].dead;
  const FAC = { choir: 'the Choir', company: 'the Lantern Company', reed: 'the Sedgekin' };
  const pick = (v, map) => (v != null && map[v]) || '';

  RPG.recaps = {
    1: S => {
      const f = F(S), out = [];
      out.push(`At dusk the drowned bells under the Sallow Fen rang seventy-six instead of seventy-seven. That night Ysolde Marr, toll-warden of Lowgate, went out onto the fen alone and did not come back.`);
      if (S.bg === 'courier') out.push(`You heard the short count from the Company mail-barge, coming home${f.courier_read ? ', and read a private Company letter telling Dray to buy up drowned bronze' : ''}.`);
      const who = ['wren', 'mosk'].filter(id => S.comp[id]).map(N);
      if (who.length) out.push(`${who.join(' and ')} came with you into the fen.`);
      if (f.wren_left_act1) out.push(`Wren went her own way before the end.`);
      if (f.gibbet) out.push(pick(f.gibbet, { fought: 'You fought the Gibbet cutters on the river.', talked: 'You talked Long Annet\'s cutters down at the Gibbet.', reported: 'You reported the Gibbet cutters to the river-wardens.' }));
      if (f.found_ysolde) out.push(`You found Ysolde in the undercroft of Saint Orrin's, the Drowned Chapel, counting in the dark${pick(f.ysolde_state, { lucid: ', still herself', fading: ', half lost to the hush', lost: ', too late: the hush had taken who she was' })}.`);
      if (f.vell_named) out.push(`You gave the hushed choirmaster his name back: Aubrey Vell.`);
      if (f.clapper) out.push(f.clapper === 'taken' ? `You took the clapper of the cracked seventy-sixth bell.` : `You left the clapper of the seventy-sixth bell where it hung.`);
      if (f.ysolde_with) out.push(pick(f.ysolde_with, { choir: 'You left Ysolde in the Choir\'s keeping.', reed: 'You left Ysolde with the Sedgekin.', company: 'You left Ysolde with the Lantern Company, in clear light.', self: 'You kept Ysolde with you.' }));
      return out;
    },
    2: S => {
      const f = F(S), out = [];
      out.push(`You came down the river to Saltmarrow, the salt-city, where the Choir, the Lantern Company and the Sedgekin all wanted Ysolde's tally-book.`);
      if (f.pell_joined) out.push(`Sister Pell left the cathedral to walk with you.`);
      if (f.act2_ally) out.push(f.act2_ally === 'none' ? `You threw in with none of them.` : `You threw in with ${FAC[f.act2_ally]}.`);
      if (f.ysolde_cloister) out.push(f.ysolde_cloister === 'rescued' ? `You got Ysolde out of the Choir's Quiet Cloister.` : `You left Ysolde in the Quiet Cloister.`);
      if (f.hesketh_exposed) out.push(`You exposed Mother Hesketh's Order of Shortening.`);
      if (f.corvin_beaten) out.push(`You beat Brother Corvin, the verger-captain.`);
      if (f.engine_broken) out.push(`You broke the Company's lantern-engine.`);
      if (f.teodric_fate) out.push(pick(f.teodric_fate, { dead: 'Teodric of the Ebb, Mosk\'s brother, died on the flats.', turned: 'Teodric of the Ebb turned, at the last.', stopped: 'You stopped Teodric of the Ebb without killing him.', helped: 'You helped Teodric and the Ebb.', stayed: 'Teodric stayed his hand.' }));
      if (f.wren_fate) out.push(pick(f.wren_fate, { freed_jory: 'You freed Wren\'s brother Jory from his Company indenture.', betrayed: 'Wren sold you to the Company to free her brother.', stayed: 'Wren stayed with you.', gone: 'Wren left Saltmarrow without you.' }));
      if (f.district_saved) out.push(`On Fog Night, when the Quiet came into the city, you stood ${pick(f.district_saved, { cathedral: 'at the cathedral', lantern: 'on Lantern Row', saltings: 'with the Sedgekin in the Saltings' })}.`);
      if (f.tally_given) out.push(pick(f.tally_given, { choir: 'Ysolde\'s tally-book went to the Choir.', company: 'Ysolde\'s tally-book went to the Company.', reed: 'Ysolde\'s tally-book went to the Sedgekin.', kept: 'You kept Ysolde\'s tally-book.', copied: 'You copied the tally-book before giving it up.' }));
      return out;
    },
    3: S => {
      const f = F(S), out = [];
      out.push(`You followed the founders' stair down under Saltmarrow into the Deepways, the drowned roads beneath the fen.`);
      if (f.founders_trust) out.push(`Ilke Brannoch and the last of the bell-founders came to trust you.`);
      if (f.knows_compact) out.push(`You read the founders' compact: what the Great Peal cost, and what the Unsung is.`);
      const par = [['parish_hythe', 'Hythe'], ['parish_orrin', 'Saint Orrin\'s'], ['parish_merrowby', 'Merrowby']].filter(([k]) => f[k]).map(([k, n]) => `${n} ${f[k]}`);
      if (par.length) out.push(`Of the drowned parishes: ${par.join(', ')}.`);
      if (f.songmetal_claimed_by) out.push(f.songmetal_claimed_by === 'sealed' ? `You sealed the songmetal seam so nobody could have it.` : f.songmetal_claimed_by === 'self' ? `You kept the songmetal for yourself.` : `The songmetal seam went to ${FAC[f.songmetal_claimed_by]}.`);
      if (f.wren_fate === 'reconciled') out.push(`Wren came back to you at the seam.`);
      if (f.gate_holder && f.gate_holder !== 'none') out.push(`${f.gate_holder === 'ilke' ? 'Ilke' : N(f.gate_holder)} stayed behind to ring the Mere-gate open.`);
      if (f.anselm_spoke) out.push(`Anselm, the Ringer, spoke to you out of the deep${f.anselm_asked ? ', and asked you to count after him' : ''}.`);
      return out;
    },
    4: S => {
      const f = F(S), out = [];
      out.push(`Through the Mere-gate, you came down into Canticle, the drowned cathedral-city, where the bells hang and Anselm still rings them.`);
      const w = ['woken_baker', 'woken_bishop', 'woken_children', 'woken_ringers'].filter(k => f[k]).length;
      if (w) out.push(`You woke ${['', 'one', 'two', 'three', 'four'][w]} of Canticle's sleeping dead${f.woken_bishop ? ', the Bishop among them' : ''}.`);
      if (f.a4_plan) out.push(f.a4_plan === 'none' ? `You came to the Great Tower with no faction's plan.` : `You came to the Great Tower with ${FAC[f.a4_plan]}'s plan.`);
      if (f.a4_stance) out.push(pick(f.a4_stance, { ally: 'At the tower you stood with your allies.', against: 'At the tower you stood against them.', alone: 'At the tower you went up alone.' }));
      return out;
    },
    5: S => { const e = RPG.endings[S.flags.ending]; return [`In the ringing chamber the bells were decided${e ? ': ' + e.title.replace(/^Ending: /, '') : ''}. This is the day after.`]; },
  };
})();
