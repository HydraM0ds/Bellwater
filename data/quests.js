/* Quests: title, main (bool), act, stages {stageId: journal text}. 'start' is the first stage;
   'done'/'failed' are terminal. reward: effects run on completion. Advance with effects like 'quest:id:stage'. */
RPG.addQuests({
  missing_warden: {
    title: 'The Missing Warden', main: true, act: 1,
    stages: {
      start: 'Ysolde Marr took the punt out before dawn and has not come back. Her note says not to follow. Ask around Lowgate for where she went.',
      lead: 'Ysolde was heading east into the Sallow Fen, toward the Drowned Chapel. You need a boat to follow her.',
      boat: 'You have a way onto the water. Set out from Lowgate for the Sallow Fen and find the Drowned Chapel.',
      chapel: 'Ysolde\'s punt is tied to the Drowned Chapel\'s steeple. Search the chapel.',
      deeper: 'Ysolde\'s lantern was floating in the nave. The undercroft grate is locked. The key may be up in the belfry.',
      found: 'You found Ysolde in the undercroft, bound to the cracked seventy-sixth bell. Get her out.',
      choose: 'Ysolde is out of the water, but the Quiet has been at her. Decide who to trust with her care.',
      done: 'Ysolde is safe, for now. But someone ordered the bells shortened, and the Quiet has reached Lowgate.',
    },
  },
  weir: {
    title: 'Teeth in the Nets', act: 1,
    stages: {
      start: 'Old Gannet\'s eel-traps at the weir are being torn apart from below. Something big is living under the weir.',
      done: 'You killed the Weir-mother. Gannet\'s traps are full again.',
    },
    reward: ['gold:+15', 'rep:lowgate+1'],
  },
  forgotten_name: {
    title: 'The Forgotten Name', act: 1,
    stages: {
      start: 'Dunstan the net-mender cannot remember his daughter\'s name. Find someone in Lowgate who can help him: Sister Pell, Granny Sedge or Corwen Dray, or try yourself.',
      choir: 'Sister Pell has agreed to ring a hand-bell over Dunstan. Go and tell him to expect her.',
      reed: 'Granny Sedge gave you a name-knot for Dunstan. Take it to him.',
      company: 'You bought a memory-lantern from Corwen Dray. Take it to Dunstan.',
      done: 'Dunstan remembers Merle\'s name. For now.',
    },
    reward: ['xp:40', 'rep:lowgate+1'],
  },
  drays_crate: {
    title: 'Dray\'s Crate', act: 1,
    stages: {
      start: 'Corwen Dray wants a sealed crate taken to Captain Varrow on the Company barge at the fen landing. He said not to open it.',
      opened: 'The crate is full of bell-bronze shavings. Someone is scraping the bells. Decide what to do with it.',
      done: 'The crate has gone where you decided it should.',
    },
  },
  gibbet: {
    title: 'Lights on Gibbet Island', act: 1,
    stages: {
      start: 'Somebody is working at night on Gibbet Island in the fen. Captain Varrow says they are stealing Company salvage. The Sedgekin say they are cutting a bell.',
      done: 'The Gibbet smugglers are dealt with, one way or another.',
    },
  },
  pike: {
    title: 'The Pike in the Cistern', act: 1,
    stages: {
      start: 'Ysolde\'s note: "the pike in the cistern wants feeding." It eats eel pie, eel skin, or anything you are slow to pull back.',
      done: 'You kept Ysolde\'s pike alive.',
      failed: 'The pike died. You forgot about it.',
    },
  },
  wren_debt: {
    title: 'What Wren Owes', act: 1,
    stages: {
      start: 'Wren Asholt owes the Lantern Company more than a bell-diver can earn. She hasn\'t said how much, or to whom.',
      told: 'Wren owes ninety marks to Captain Varrow, and a favour to someone in Saltmarrow she won\'t name. (Continues in Act II.)',
    },
  },

  tally_secret: {
    title: 'The Shortened Toll', main: true, act: 2,
    stages: {
      start: 'Choirmaster Vell\'s hymnal says the Precentor of Saltmarrow ordered the toll shortened. Find out why.',
    },
  },
});
