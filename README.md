# Under the Bellwater

An original text RPG set in the Fenmark, a drowned marsh country where seventy-seven bells ring every dusk under the water. You are the apprentice of the toll-warden of Lowgate, and the bells have started to fall silent.

Open `index.html` in a browser to play. There is no build step and nothing to install.

## Status

| Act | Status | Target playtime |
|---|---|---|
| I: The Seventy-Sixth Bell (Lowgate, Sallow Fen, the Drowned Chapel) | **Playable end to end** | about 1 to 1.5 hours |
| II: Saltmarrow (the quay, Cathedral Hill, Lantern Row, the Saltings, Fog Night) | **Playable end to end** | about 1 to 1.5 hours (planned 3 h; room to grow with side quests) |
| III: The Deepways (the camp, the Founders' Halls, three drowned parishes, the songmetal seam, the Mere-gate) | **Playable end to end** | about 1 to 1.5 hours (planned 3 h) |
| IV: Canticle (the drowned city, the Great Tower, Anselm, the Unsung) | **Playable end to end** | about 40 to 60 minutes |
| Endings | **6, all reachable**: an early one in Act I, and five from the ringing chamber in Act IV. Requirements are in the header of `data/endings.js`. | |

Side quests added later live in `data/scenes/side-quests.js` (loaded last). It attaches choices to existing hubs with `RPG.addChoice(sceneId, choice, { before | end })`, adjusts later fights with `RPG.wrapEnemies(sceneId, choiceIndex, fn)`, and adds epilogue lines through `RPG.epilogueExtras`. Three of them span several acts (The Boatman's Badge, Dray's Ledger, Merle Comes Home); four are self-contained, one per act. Quests can set `span: 'I–III'` to show their reach in the Journal.

The whole game currently runs about 4.5 to 6 hours on one path. The original 10-hour target would need more side quests in each act rather than new acts.

## Files

```
index.html             layout, styles, script order
js/engine.js           the engine (no content)
data/backgrounds.js    character backgrounds, factions, act list, start scene
data/skills.js         player and companion skills
data/items.js          items and shops
data/enemies.js        enemies
data/companions.js     companions
data/regions.js        travel map regions and random encounters
data/quests.js         quests and journal stages
data/act2-data.js      Act II enemies, items, shops, quests, dusk hook; its header lists the flags Act III should read
data/act3-data.js      Act III enemies, items, the Tuning Strike skill, shops, quests, dusk hook; its header lists the flags Act IV should read
data/scenes/*.js       story scenes, one file per area (act 1 in three files, act 2 in five, act 3 in three)
data/endings.js        ending titles and epilogues
```

Add a new scene file by creating it under `data/scenes/` and adding a `<script>` tag for it in `index.html` before `data/endings.js`.

## Scene format

```js
RPG.addScenes({
  'area.place': {
    title: 'Shown as the heading',
    region: 'fen',            // sets the current region (and adds it to the map)
    hub: true,                // can rest/travel from here; adds a "Set out" choice
    onFirst: [effects],       // first visit only
    onEnter: [effects],       // every visit
    redirect: [{ if: cond, go: 'other.scene' }],
    text: [
      'A paragraph. *italic*. {name} and other {vars}.',
      '"Lines starting with a quote are styled as speech."',
      '~Lines starting with a tilde are quiet asides.',
      { if: 'flag:x', text: '...', else: '...' },
      S => 'computed text',
    ],
    choices: [
      { text: 'Go somewhere', go: 'scene.id' },
      { text: 'Only if...', if: cond, req: cond, reqText: 'why it is greyed out', once: true },
      { text: 'Costs money', cost: 10, go: '...' },
      { text: 'Stat check', check: { stat: 'wits', dc: 9, pass: 'a', fail: 'b', passDo: [], failDo: [], bonus: 2 /* or S => n */ } },
      { text: 'Fight', combat: { enemies: ['mireling'], win: 'a', lose: 'b', flee: 'c', winDo: [], noFlee: true, deadly: true, title, intro } },
      { text: 'Shop', shop: 'dray' },
      { text: 'Rest', rest: { cost: 3, text: '...' } },
      { text: 'Effects then go', do: ['give:rope', 'rep:reed+1'], go: '@hub' },
    ],
    outline: 'Text for a "not yet written" box.',
    ending: 'ending_id',      // shows the ending epilogue from data/endings.js
  },
});
```

Special destinations: `@hub` (last hub), `@back` (previous scene), `@here`.
A lost fight goes to `lose`, or to the generic `defeat` scene (lose a third of your marks and a day), or to game over if `deadly: true`.

Checks roll 2d6 + stat (+ the best companion assist + bonus) against `dc`. Double six always passes, double one always fails.

## Conditions

Strings, arrays (all must hold), `{ any: [...] }`, `{ not: ... }`, or functions `(S, api) => bool`.

`flag:x` · `flag:x=3` · `flag:x>=2` · `!flag:x` · `item:rope` · `equip:id` · `gold>=10` · `stat:wits>=4` · `level>=3` · `day<=6` · `act=1` · `rep:choir>=2` · `approve:wren>=3` · `party:wren` · `met:wren` · `alive:wren` · `dead:wren` · `partysize=0` · `quest:id` (current stage) · `quest:id=stage` · `quest:id:active|done|failed|started` · `visited:scene` · `bg=reed` · `skill:id` · `first` (first visit to this scene)

## Effects

`set:flag` · `set:flag=value` · `unset:flag` · `add:flag+1` · `give:item` · `give:item*3` · `take:item` · `gold:+10` · `xp:30` · `hp:-5` · `focus:+2` · `heal` · `rep:choir+1` · `approve:wren-1` · `quest:id` (start) · `quest:id:stage` · `quest:id:done` · `quest:id:failed` · `meet:id` · `join:id` · `leave:id` · `kill:id` · `learn:skill` · `region:id` · `day:+1` (runs dusk hooks) · `log:text` (chronicle) · `note:text` · `say:text` · `act:2` · `equip:item`

Conditional effect: `{ if: cond, do: [...], else: [...] }`. Function effect: `(S, api) => { ... }`.

## Companions

At most two companions walk with you (`RPG.maxParty`). Anyone who joins beyond that goes into reserve (`reserve:id`); `with:id` is true for both. `bench:id` moves someone to reserve. In Saltmarrow you swap companions at the Gull and Censer (`a2.party`).

## Hooks

`RPG.on('dusk', (S, api) => ...)` runs once per day passed (Act I uses it to drop the bell count and starve the pike). `RPG.on('enter', ...)`, `RPG.on('newGame', ...)`, and `RPG.addVars({ name: S => ... })` for `{name}` substitutions in text.

## Saves

Autosave on every scene, three manual slots, and export/import as a single line of text (`BELLWATER1:...`). All in `localStorage` under the `bellwater:` prefix.
