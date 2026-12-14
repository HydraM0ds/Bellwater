/* Engine. Content lives in data/*.js and registers into window.RPG. Formats: README.md. */
(function () {
'use strict';

const R = window.RPG = {
  scenes: {}, items: {}, enemies: {}, skills: {}, quests: {}, regions: {}, shops: {},
  companions: {}, backgrounds: {}, endings: {}, acts: [], factions: {},
  hooks: { dusk: [], newGame: [], enter: [], vars: {} },
  saveKey: 'bellwater',
};
['scenes', 'items', 'enemies', 'skills', 'quests', 'regions', 'shops', 'companions', 'backgrounds', 'endings', 'factions']
  .forEach(k => { R['add' + k[0].toUpperCase() + k.slice(1)] = o => Object.assign(R[k], o); });
R.addActs = a => { R.acts.push(...a); };
R.on = (ev, fn) => { R.hooks[ev].push(fn); };
R.addVars = o => Object.assign(R.hooks.vars, o);
/* Add a choice to an existing scene from another data file (load after that scene).
   opts.before: text fragment of the choice to insert before (default: before the last choice). */
R.addChoice = (sceneId, choice, opts) => {
  const sc = R.scenes[sceneId];
  if (!sc || !Array.isArray(sc.choices)) { console.warn('addChoice: no such scene or dynamic choices', sceneId); return; }
  let i = sc.choices.length - 1;
  if (opts && opts.before) { const j = sc.choices.findIndex(c => typeof c.text === 'string' && c.text.includes(opts.before)); if (j >= 0) i = j; }
  if (opts && opts.end) i = sc.choices.length;
  sc.choices.splice(Math.max(0, i), 0, choice);
};
/* Wrap a combat's enemy list in an existing scene choice, e.g. to swap in weaker foes when a flag is set. */
R.wrapEnemies = (sceneId, idx, fn) => {
  const ch = R.scenes[sceneId] && R.scenes[sceneId].choices[idx];
  if (!ch || !ch.combat) { console.warn('wrapEnemies: no combat', sceneId, idx); return; }
  const orig = ch.combat.enemies;
  ch.combat.enemies = (S, api) => fn(S, typeof orig === 'function' ? orig(S, api) : orig.slice());
};

const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const STATS = ['might', 'grace', 'wits', 'nerve', 'voice'];
const STAT_NAME = { might: 'Might', grace: 'Grace', wits: 'Wits', nerve: 'Nerve', voice: 'Voice' };
const STAT_DESC = {
  might: 'Strength of arm. Heavy weapons, forcing things, hauling.',
  grace: 'Balance and quickness. Accuracy, dodging, criticals, light blades.',
  wits: 'Noticing, reasoning, bell-lore. Raises Focus.',
  nerve: 'Courage and endurance. Raises Health, resists afflictions.',
  voice: 'Persuasion, song and the old hums. Raises Focus, strengthens healing.',
};
const store = {
  get(k) { try { return localStorage.getItem(R.saveKey + ':' + k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(R.saveKey + ':' + k, v); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(R.saveKey + ':' + k); } catch (e) { } },
};

const SET_DEF = { size: 1, font: 'default', speed: 'normal', diff: 'normal' };
const SIZES = [{ n: 'Small', z: 0.92 }, { n: 'Normal', z: 1 }, { n: 'Large', z: 1.12 }, { n: 'Larger', z: 1.26 }];
const FONTS = { default: { n: 'Alegreya (default)' }, atkinson: { n: 'Atkinson Hyperlegible', g: 'Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400', css: '"Atkinson Hyperlegible", Verdana, sans-serif' }, lexend: { n: 'Lexend', g: 'Lexend:wght@400;600', css: 'Lexend, Verdana, sans-serif' } };
const SPEEDS = { instant: 'Instant', normal: 'Normal', slow: 'Slow' };
const DIFFS = { story: { n: 'Story', d: 'Foes hit softer (60%), you hit harder (125%). For the story first.', inP: 0.6, outP: 1.25 }, normal: { n: 'Normal', d: 'As written.', inP: 1, outP: 1 }, hard: { n: 'Hard', d: 'Foes hit harder (130%), you hit a little softer (90%).', inP: 1.3, outP: 0.9 } };
let SET = Object.assign({}, SET_DEF);
function loadSettings() { try { Object.assign(SET, JSON.parse(store.get('settings') || '{}')); } catch (e) { } applySettings(); }
function saveSettings() { store.set('settings', JSON.stringify(SET)); applySettings(); }
function applySettings() {
  const b = document.body; if (!b) return;
  b.style.setProperty('--zoom', (SIZES[SET.size] || SIZES[1]).z);
  const f = FONTS[SET.font] || FONTS.default;
  if (f.g && !document.getElementById('font-' + SET.font)) { const l = document.createElement('link'); l.id = 'font-' + SET.font; l.rel = 'stylesheet'; l.href = `https://fonts.googleapis.com/css2?family=${f.g}&display=swap`; document.head.appendChild(l); }
  if (f.css) document.documentElement.style.setProperty('--body', f.css); else document.documentElement.style.removeProperty('--body');
  b.classList.toggle('readable', SET.font !== 'default');
  ['instant', 'normal', 'slow'].forEach(k => b.classList.toggle('spd-' + k, SET.speed === k));
}
function diffScale(a, t, d) {
  const df = DIFFS[SET.diff] || DIFFS.normal;
  if (t.side === 'party' && a.side !== 'party') return Math.max(1, Math.round(d * df.inP));
  if (a.side === 'party' && t.side !== 'party') return Math.max(1, Math.round(d * df.outP));
  return d;
}
function panelSettings() {
  const opt = (key, val, label, on) => `<button class="btn${on ? ' hot' : ''}" data-set="${key}" data-val="${val}" aria-pressed="${on}">${label}</button>`;
  let h = `<h2>Settings</h2><p class="sub">Kept in this browser for every chronicle.</p>`;
  h += `<section><h3>Text size</h3><div class="setrow">${SIZES.map((x, i) => opt('size', i, x.n, SET.size === i)).join('')}</div></section>`;
  h += `<section><h3>Reading font</h3><div class="setrow">${Object.entries(FONTS).map(([k, x]) => opt('font', k, x.n, SET.font === k)).join('')}</div><p class="mini">Atkinson Hyperlegible and Lexend are built for easy reading, and many readers with dyslexia find them clearer than the default serif.</p></section>`;
  h += `<section><h3>Text speed</h3><div class="setrow">${Object.entries(SPEEDS).map(([k, n]) => opt('speed', k, n, SET.speed === k)).join('')}</div><p class="mini">How new paragraphs appear: all at once, the usual quick fade, or slowly, one after another.</p></section>`;
  h += `<section><h3>Combat</h3><div class="setrow">${Object.entries(DIFFS).map(([k, x]) => opt('diff', k, x.n, SET.diff === k)).join('')}</div><p class="mini">${esc((DIFFS[SET.diff] || DIFFS.normal).d)} You can change this at any time, even mid-chronicle.</p></section>`;
  h += `<section><h3>Sound and music</h3><p class="mini">Use the Sound and Music buttons at the top right: each cycles on, low and off.</p></section>`;
  return h + backBtn();
}

let S = null;          // game state (serialisable)
let C = null;          // combat state (transient)
let notes = [];        // notes to show with the next render
let panel = 'story';   // which panel is open
let panelArg = null;
let freshText = false;
let confirmKey = null; // inline confirmation in save panel

function newState(name, bgId) {
  const bg = R.backgrounds[bgId];
  const s = {
    v: 1, name, bg: bgId, level: 1, xp: 0, points: 0,
    stats: Object.assign({ might: 2, grace: 2, wits: 2, nerve: 2, voice: 2 }, bg.stats),
    hp: 1, focus: 1, gold: bg.gold || 0, day: 1, act: 1,
    inv: {}, equip: { weapon: null, armor: null, charm: null }, skills: (bg.skills || []).slice(),
    flags: {}, rep: {}, party: [], comp: {}, quests: {},
    scene: null, prev: null, hub: null, region: null, regions: [], log: [], visited: {}, chosen: {},
    started: Date.now(), playMs: 0, kills: 0,
  };
  S = s;
  (bg.items || []).forEach(id => { give(id, 1, false); const it = R.items[id]; if (it && it.slot && !S.equip[it.slot]) equip(id, true); });
  S.hp = maxHp(); S.focus = maxFocus();
  R.hooks.newGame.forEach(fn => fn(S, api));
  return s;
}

function statOf(k, s) {
  s = s || S;
  let v = s.stats[k] || 0;
  for (const slot in s.equip) { const it = R.items[s.equip[slot]]; if (it && it.bonus && it.bonus[k]) v += it.bonus[k]; }
  return v;
}
function equipSum(key, s) { s = s || S; let v = 0; for (const slot in s.equip) { const it = R.items[s.equip[slot]]; if (it && it[key]) v += it[key]; } return v; }
function maxHp(s) { s = s || S; return 18 + statOf('nerve', s) * 4 + (s.level - 1) * 6 + equipSum('hp', s); }
function maxFocus(s) { s = s || S; return 3 + statOf('wits', s) + statOf('voice', s) + Math.floor(s.level / 2) + equipSum('focusMax', s); }
function xpNext() { return S.level * 100; }
function weaponOf() { return R.items[S.equip.weapon] || { name: 'bare hands', dmg: [1, 3], stat: 'might' }; }

function count(id) { return (S.inv[id] || 0) + (Object.values(S.equip).includes(id) ? 1 : 0); }
function give(id, n, say) {
  const it = R.items[id]; if (!it) { console.warn('unknown item', id); return; }
  S.inv[id] = (S.inv[id] || 0) + n;
  if (say !== false) note('gain', `Gained ${it.name}${n > 1 ? ' ×' + n : ''}.`);
}
function take(id, n, say) {
  const it = R.items[id]; if (!it) return;
  let left = n;
  const inInv = Math.min(S.inv[id] || 0, left); S.inv[id] = (S.inv[id] || 0) - inInv; left -= inInv;
  if (S.inv[id] <= 0) delete S.inv[id];
  if (left > 0) { for (const slot in S.equip) if (S.equip[slot] === id && left > 0) { S.equip[slot] = null; left--; } }
  if (say !== false) note('loss', `Lost ${it.name}${n > 1 ? ' ×' + n : ''}.`);
}
function equip(id, quiet) {
  const it = R.items[id]; if (!it || !it.slot || !S.inv[id]) return;
  const old = S.equip[it.slot];
  S.inv[id]--; if (!S.inv[id]) delete S.inv[id];
  if (old) S.inv[old] = (S.inv[old] || 0) + 1;
  S.equip[it.slot] = id;
  S.hp = Math.min(S.hp, maxHp()); S.focus = Math.min(S.focus, maxFocus());
  if (!quiet) note('info', `Equipped ${it.name}.`);
}
function unequip(slot) {
  const id = S.equip[slot]; if (!id) return;
  S.equip[slot] = null; S.inv[id] = (S.inv[id] || 0) + 1;
  S.hp = Math.min(S.hp, maxHp()); S.focus = Math.min(S.focus, maxFocus());
}

function gainGold(n) {
  S.gold = Math.max(0, S.gold + n);
  if (n) note(n > 0 ? 'gain' : 'loss', `${n > 0 ? '+' : '−'}${Math.abs(n)} marks.`);
}
function gainXp(n) {
  if (!n) return;
  S.xp += n; note('gain', `+${n} experience.`);
  while (S.xp >= xpNext()) {
    S.xp -= xpNext(); S.level++; S.points++;
    S.hp = maxHp(); S.focus = maxFocus();
    note('big', `You reach level ${S.level}. A stat point to spend (Character).`);
    if (R.fx) { const lv = S.level; setTimeout(() => R.fx.levelUp(lv), 450); }
    chronicle(`Reached level ${S.level}.`);
    const bg = R.backgrounds[S.bg];
    const sk = bg && bg.skillsAt && bg.skillsAt[S.level];
    if (sk) learn(sk);
  }
}
function changeHp(n) {
  S.hp = clamp(S.hp + n, 0, maxHp());
  if (n) note(n > 0 ? 'gain' : 'loss', `${n > 0 ? '+' : '−'}${Math.abs(n)} health.`);
  if (S.hp <= 0) { S.hp = 0; deferred = 'gameover'; }
}
function learn(id) {
  if (S.skills.includes(id)) return;
  const sk = R.skills[id]; if (!sk) return;
  S.skills.push(id); note('big', `New skill: ${sk.name}.`);
}
function repChange(f, n) {
  S.rep[f] = (S.rep[f] || 0) + n;
  if (!n) return;
  const fd = R.factions[f];
  if (fd) note('check', `${fd.name}: ${n > 0 ? 'regard rises' : 'regard falls'} (${S.rep[f] > 0 ? '+' : ''}${S.rep[f]}).`);
}
function meet(id) {
  if (!S.comp[id]) S.comp[id] = { approval: 0, dead: false, left: false };
  return S.comp[id];
}
R.maxParty = 2;
function join(id) {
  const c = meet(id); c.left = false;
  if (S.party.includes(id) || c.dead) return;
  const fresh = !c.joined; c.joined = true;
  if (S.party.length >= R.maxParty) {
    c.reserve = true;
    note('big', `${R.companions[id].name} will travel with you, but only two can walk at your side. ${R.reserveText || 'They wait in reserve; you can change who comes with you at a hub.'}`);
  } else {
    c.reserve = false; S.party.push(id);
    note('big', `${R.companions[id].name} ${fresh ? 'joins you' : 'is at your side again'}.`);
  }
  if (fresh) chronicle(`${R.companions[id].name} joined the company.`);
}
function bench(id) {
  const i = S.party.indexOf(id); if (i < 0) return;
  S.party.splice(i, 1); meet(id).reserve = true;
  note('info', `${R.companions[id].name} stays behind for now.`);
}
function leave(id, quiet) {
  const i = S.party.indexOf(id);
  if (i >= 0) { S.party.splice(i, 1); if (!quiet) note('info', `${R.companions[id].name} leaves your company.`); }
  if (S.comp[id]) { S.comp[id].left = true; S.comp[id].reserve = false; }
}
function kill(id) {
  const c = meet(id); c.dead = true; leave(id, true);
  note('loss', `${R.companions[id].name} is dead.`); chronicle(`${R.companions[id].name} died.`);
}
function approve(id, n) {
  const c = meet(id); if (c.dead) return;
  c.approval += n;
  if (S.party.includes(id) || n) note(n > 0 ? 'gain' : 'loss', `${R.companions[id].name} ${n > 0 ? 'approves' : 'disapproves'}.`);
}
function questFx(arg) {
  const [id, stage] = arg.split(':');
  const qd = R.quests[id]; if (!qd) { console.warn('unknown quest', id); return; }
  let q = S.quests[id];
  if (!q) { q = S.quests[id] = { stage: 'start', status: 'active', hist: ['start'] }; note('big', `New entry in your journal: ${qd.title}.`); }
  if (!stage || stage === 'start') return;
  if (stage === 'done' || stage === 'failed') {
    if (q.status !== 'active') return;
    q.status = stage;
    if (qd.stages[stage]) q.hist.push(stage);
    note(stage === 'done' ? 'big' : 'loss', `${qd.title}: ${stage === 'done' ? 'completed' : 'failed'}.`);
    chronicle(`${stage === 'done' ? 'Completed' : 'Failed'}: ${qd.title}.`);
    if (stage === 'done' && qd.reward) run(qd.reward);
    return;
  }
  if (q.stage !== stage) { q.stage = stage; q.hist.push(stage); note('check', `Journal updated: ${qd.title}.`); }
}
function unlockRegion(id) {
  if (!S.regions.includes(id)) { S.regions.push(id); const r = R.regions[id]; if (r) note('check', `New place on your map: ${r.name}.`); }
}
let deferred = null;
let duskHiding = false;
function advanceDay(n) {
  let before = typeof S.flags.bells === 'number' ? S.flags.bells : 77;
  const hide = !!R.duskCount && S.act <= 3 && !S.flags.no_dusk_count && !C;
  for (let i = 0; i < n; i++) {
    S.day++;
    duskHiding = hide && i === n - 1; // only the last dusk of a long trip is left for the player to count
    if (duskHiding && i > 0 && !S.pendingCount) before = typeof S.flags.bells === 'number' ? S.flags.bells : before;
    R.hooks.dusk.forEach(fn => fn(S, api));
  }
  if (hide && n > 0 && typeof S.flags.bells === 'number') S.pendingCount = { n: S.flags.bells, prev: S.pendingCount ? S.pendingCount.prev : before, day: S.day };
  duskHiding = false;
}
/* the dusk number as dusk hooks should print it: hidden while the player still has to count it (js/duskcount.js) */
function heard(n) { return duskHiding ? '*listen, and count them yourself*' : n; }
function chronicle(t) { S.log.push({ d: S.day, t: fmtPlain(t) }); if (S.log.length > 300) S.log.shift(); }
function note(cls, text) { notes.push({ cls, text }); }

function condValue(kind, key) {
  switch (kind) {
    case 'flag': return S.flags[key];
    case 'item': return count(key);
    case 'equip': return Object.values(S.equip).includes(key);
    case 'gold': return S.gold;
    case 'stat': return statOf(key);
    case 'level': return S.level;
    case 'day': return S.day;
    case 'act': return S.act;
    case 'rep': return S.rep[key] || 0;
    case 'approve': return (S.comp[key] || {}).approval || 0;
    case 'party': return S.party.includes(key);
    case 'reserve': return !!S.comp[key] && !!S.comp[key].reserve && !S.comp[key].dead && !S.party.includes(key);
    case 'with': return S.party.includes(key) || (!!S.comp[key] && !!S.comp[key].reserve && !S.comp[key].dead);
    case 'met': return !!S.comp[key];
    case 'alive': return !!S.comp[key] && !S.comp[key].dead;
    case 'dead': return !!(S.comp[key] && S.comp[key].dead);
    case 'quest': {
      const [id, st] = key.split(':'); const q = S.quests[id];
      if (st) return st === 'started' ? !!q : st === 'active' ? !!q && q.status === 'active' : !!q && q.status === st;
      return q ? q.stage : '';
    }
    case 'visited': return S.visited[key] || 0;
    case 'bg': return S.bg;
    case 'chose': return !!S.chosen[key];
    case 'first': return !!S._first;
    case 'skill': return S.skills.includes(key);
    case 'partysize': return S.party.length;
    default: console.warn('unknown condition', kind); return undefined;
  }
}
function test(c) {
  if (c == null) return true;
  if (typeof c === 'function') return !!c(S, api);
  if (Array.isArray(c)) return c.every(test);
  if (typeof c === 'object') {
    if (c.any) return c.any.some(test);
    if (c.all) return c.all.every(test);
    if (c.not) return !test(c.not);
    return true;
  }
  const m = /^(!)?([a-z]+)(?::([^<>=!]+))?(?:(>=|<=|!=|=|>|<)(.+))?$/.exec(String(c).trim());
  if (!m) { console.warn('bad condition', c); return false; }
  const [, neg, kind, key, op, rhs] = m;
  const v = condValue(kind, key);
  let r;
  if (op) {
    const n = Number(rhs); const b = isNaN(n) ? rhs : n;
    const a = typeof b === 'number' ? Number(v || 0) : v;
    r = op === '=' ? a == b : op === '!=' ? a != b : op === '>=' ? a >= b : op === '<=' ? a <= b : op === '>' ? a > b : a < b;
  } else r = !!v;
  return neg ? !r : r;
}

function run(fx) {
  if (!fx) return;
  if (!Array.isArray(fx)) fx = [fx];
  for (const e of fx) {
    if (typeof e === 'function') { e(S, api); continue; }
    if (e && typeof e === 'object') { if (test(e.if)) run(e.do); else run(e.else); continue; }
    const m = /^([a-z]+)(?::([\s\S]*))?$/.exec(String(e).trim());
    if (!m) { console.warn('bad effect', e); continue; }
    const k = m[1], a = m[2] || '';
    let mm;
    switch (k) {
      case 'set': { const i = a.indexOf('='); if (i < 0) S.flags[a] = true; else { const v = a.slice(i + 1); S.flags[a.slice(0, i)] = isNaN(+v) ? v : +v; } break; }
      case 'unset': delete S.flags[a]; break;
      case 'add': mm = /^([\w.]+)([+-]\d+)$/.exec(a); if (mm) S.flags[mm[1]] = (+S.flags[mm[1]] || 0) + +mm[2]; break;
      case 'give': { const [id, n] = a.split('*'); give(id, +(n || 1)); break; }
      case 'take': { const [id, n] = a.split('*'); take(id, Math.min(+(n || 1), count(id))); break; }
      case 'gold': gainGold(+a); break;
      case 'xp': gainXp(+a); break;
      case 'hp': changeHp(+a); break;
      case 'focus': S.focus = clamp(S.focus + +a, 0, maxFocus()); break;
      case 'heal': S.hp = maxHp(); S.focus = maxFocus(); break;
      case 'rep': mm = /^(\w+)([+-]\d+)$/.exec(a); if (mm) repChange(mm[1], +mm[2]); break;
      case 'approve': mm = /^(\w+)([+-]\d+)$/.exec(a); if (mm) approve(mm[1], +mm[2]); break;
      case 'quest': questFx(a); break;
      case 'meet': meet(a); break;
      case 'join': join(a); break;
      case 'leave': leave(a); break;
      case 'bench': bench(a); break;
      case 'kill': kill(a); break;
      case 'learn': learn(a); break;
      case 'region': unlockRegion(a); break;
      case 'day': advanceDay(+a); break;
      case 'log': chronicle(a); break;
      case 'note': note('info', a); break;
      case 'say': note('big', a); break;
      case 'act': S.act = +a; break;
      case 'equip': if (!S.inv[a]) give(a, 1, false); equip(a, true); break;
      default: console.warn('unknown effect', k);
    }
  }
}

function vars(name) {
  const f = R.hooks.vars[name];
  if (f) return f(S, api);
  if (name === 'name') return S.name;
  if (name === 'day') return S.day;
  return '{' + name + '}';
}
function fmtPlain(t) { return String(t).replace(/\{(\w+)\}/g, (_, n) => vars(n)); }
function fmt(t) {
  return esc(fmtPlain(t))
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>');
}
function sceneTitle(sc) { try { return (typeof sc.title === 'function' ? sc.title(S, api) : sc.title) || ''; } catch (e) { return ''; } }
function paras(text) {
  const out = [];
  const walk = t => {
    if (t == null) return;
    if (typeof t === 'function') return walk(t(S, api));
    if (Array.isArray(t)) return t.forEach(walk);
    if (typeof t === 'object') { if (test(t.if)) walk(t.text); else walk(t.else); return; }
    String(t).split(/\n\s*\n/).forEach(p => { if (p.trim()) out.push(p.trim()); });
  };
  walk(text);
  return out;
}
function paraHtml(p) {
  let cls = '';
  if (p.startsWith('~')) { cls = 'aside'; p = p.slice(1).trim(); }
  else if (p.startsWith('"') || p.startsWith('“')) cls = 'speech';
  return `<p${cls ? ` class="${cls}"` : ''}>${fmt(p)}</p>`;
}

const P2D6 = (() => { const t = {}; for (let n = -10; n <= 20; n++) { let c = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b >= n || (a === 6 && b === 6)) if (!(a === 1 && b === 1)) c++; t[n] = c / 36; } return t; })();
function assistFor(stat) {
  let best = 0, who = null;
  S.party.forEach(id => { if (id === S.flags.absent) return; const c = R.companions[id]; const v = c && c.assist && c.assist[stat] || 0; if (v > best) { best = v; who = c.name; } });
  return { bonus: best, who };
}
function bonusOf(c) { return typeof c.bonus === 'function' ? (c.bonus(S, api) || 0) : (c.bonus || 0); }
function checkOdds(c) {
  const need = c.dc - statOf(c.stat) - assistFor(c.stat).bonus - bonusOf(c);
  return P2D6[clamp(need, -10, 20)];
}
function rollCheck(c) {
  const a = rnd(1, 6), b = rnd(1, 6), st = statOf(c.stat), as = assistFor(c.stat);
  const bon = bonusOf(c); const tot = a + b + st + as.bonus + bon;
  const ok = (a === 6 && b === 6) || (!(a === 1 && b === 1) && tot >= c.dc);
  note('check', `${STAT_NAME[c.stat]} check: ${a}+${b} +${st}${as.bonus ? ` +${as.bonus} (${as.who})` : ''}${bon ? ` +${bon}` : ''} = ${tot} against ${c.dc}: ${ok ? 'success' : 'failure'}.`);
  return ok;
}

function resolve(g) { return typeof g === 'function' ? g(S, api) : g; }
function go(id) {
  id = resolve(id);
  if (id === '@hub') id = S.hub;
  if (id === '@back') id = S.prev;
  if (id === '@here') id = S.scene;
  let sc = R.scenes[id];
  if (!sc) { console.error('missing scene', id); note('loss', `(Missing scene "${id}". Returning.)`); id = S.hub || S.scene; sc = R.scenes[id]; }
  if (sc.redirect) for (const r of sc.redirect) if (test(r.if)) return go(r.go);
  if (S.scene !== id) S.prev = S.scene;
  S.scene = id;
  S._first = !S.visited[id];
  S.visited[id] = (S.visited[id] || 0) + 1;
  const scReg = typeof sc.region === 'function' ? sc.region(S, api) : sc.region;
  if (scReg) { S.region = scReg; unlockRegion(scReg); }
  if (sc.hub) S.hub = id;
  if (S._first && sc.onFirst) run(sc.onFirst);
  if (sc.onEnter) run(sc.onEnter);
  R.hooks.enter.forEach(fn => fn(S, api, id));
  if (id !== 'gameover' && (deferred === 'gameover' || S.hp <= 0)) { deferred = null; return go('gameover'); }
  deferred = null;
  freshText = true;
  panel = 'story';
  if (!sc.ending && id !== 'gameover') autosave();
  if (sc.ending) recordEnding(sc.ending);
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function sceneChoices(sc) {
  let list = typeof sc.choices === 'function' ? sc.choices(S, api) : (sc.choices || []);
  list = list.filter(ch => test(ch.if)).map(ch => typeof ch.text === 'function' ? Object.assign({}, ch, { text: ch.text(S, api) }) : ch).filter(ch => !(ch.once && S.chosen[S.scene + '#' + (ch.id || ch.text)]));
  if (sc.ending && R.scenes['ep.start'] && !['stayed', 'after_bell'].includes(sc.ending)) list = list.concat([{ text: 'Live the day after. *(Epilogue: After the Bell)*', go: 'ep.start', do: [`set:ending=${sc.ending}`], primary: true, tagText: 'epilogue' }]);
  if (sc.hub && S.flags.no_dusk_count && R.duskCount && S.act <= 3) list = list.concat([{ text: 'Start counting the dusk bells yourself again.', do: 'unset:no_dusk_count', tagText: 'dusk' }]);
  if (sc.hub && !sc.ending && banterPool().length) list = list.concat([{ text: 'Sit a while with your company.', banter: true, tagText: 'talk' }]);
  if (sc.hub && hubLinks().length && !sc.noTravel) list = list.concat([{ text: 'Set out for somewhere else', travel: true, tagText: 'Map' }]);
  return list;
}
function choose(i) {
  const sc = R.scenes[S.scene];
  const ch = sceneChoices(sc)[i];
  if (!ch) return;
  if (ch.req && !test(ch.req)) return;
  if (ch.cost && S.gold < ch.cost) return;
  S.chosen[S.scene + '#' + (ch.id || ch.text)] = 1;
  if (ch.travel) { openPanel('map'); return; }
  if (ch.banter) { queueBanter(1); return rerender(); }
  if (ch.echo !== false && /^["“]/.test(ch.text)) note('echo', fmtPlain(ch.text).replace(/^["“]|["”]$/g, ''));
  if (ch.cost) gainGold(-ch.cost);
  run(ch.do);
  if (deferred === 'gameover' || S.hp <= 0) { deferred = null; return go('gameover'); }
  if (ch.check) {
    const ok = rollCheck(ch.check);
    run(ok ? ch.check.passDo : ch.check.failDo);
    if (deferred === 'gameover' || S.hp <= 0) { deferred = null; return go('gameover'); }
    const dest = ok ? ch.check.pass : ch.check.fail;
    if (dest) return go(dest);
    return rerender();
  }
  if (ch.combat) return startCombat(ch.combat);
  if (ch.shop) { openPanel('shop', ch.shop); return; }
  if (ch.rest) return doRest(ch.rest);
  if (ch.go) return go(ch.go);
  rerender();
}
function rerender() { freshText = false; autosave(); render(); }
function doRest(r) {
  const cost = r.cost || 0;
  if (S.gold < cost) { note('loss', 'You cannot pay for that.'); return rerender(); }
  if (cost) gainGold(-cost);
  note('info', r.text || 'You sleep until the next day.');
  advanceDay(1);
  S.hp = maxHp(); S.focus = maxFocus();
  note('gain', 'Health and Focus restored.');
  queueBanter(0.85);
  if (r.go) return go(r.go);
  rerender();
}

function hubLinks() {
  const reg = R.regions[S.region]; if (!reg || !reg.links) return [];
  return Object.keys(reg.links).filter(id => S.regions.includes(id) && R.regions[id] && test(R.regions[id].open));
}
function travel(dest) {
  const from = R.regions[S.region], to = R.regions[dest];
  const days = from.links[dest] || 1;
  panel = 'story';
  note('info', `You travel to ${to.name}${days ? ` (${days} day${days > 1 ? 's' : ''}).` : '.'}`);
  advanceDay(days);
  S.region = dest;
  const enc = to.encounters && test(to.encounterIf) ? to.encounters : null;
  if (enc && Math.random() < (to.encounterChance || 0.3)) {
    const pick = weighted(enc.filter(e => test(e.if)));
    if (pick) {
      note('loss', pick.text || 'Something finds you on the way.');
      S.scene = to.hub; S.hub = to.hub;
      return startCombat({ enemies: pick.enemies, win: to.hub, flee: to.hub, intro: pick.text });
    }
  }
  queueBanter(0.5);
  go(to.hub);
}

/* Companion banter (data/banter.js).
   R.banter: [{ id, who: [companion ids, all must walk with you], if, p (priority), lines: [[speaker|'you'|null, text]] }]
   Each exchange plays once per run; heard ids live in S.banter. */
let banterQ = null;
function banterFree(id) { const c = S.comp[id]; return S.party.includes(id) && !!c && !c.dead && !c.atGate && S.flags.absent !== id; }
function banterPool() {
  if (!S || !R.banter) return [];
  const heard = S.banter || [];
  return R.banter.filter(b => !heard.includes(b.id) && b.who.every(banterFree) && test(b.if));
}
function queueBanter(chance) {
  if (banterQ || Math.random() > chance) return;
  const pool = banterPool(); if (!pool.length) return;
  const top = Math.max(...pool.map(b => b.p || 0));
  const b = weighted(pool.filter(x => (x.p || 0) === top));
  (S.banter = S.banter || []).push(b.id);
  if (b.do) run(b.do);
  banterQ = b;
}
function banterHtml(b) {
  const who = sp => sp === 'you' ? S.name : (R.companions[sp] || {}).name || sp;
  const rows = b.lines.map(([sp, t]) => sp
    ? `<div class="bline">${R.art && sp !== 'you' ? R.art.portrait(sp, 26) : '<span class="bdot"></span>'}<p><b>${esc(who(sp).split(' ')[sp === 'pell' ? 1 : 0])}</b> ${fmt(t)}</p></div>`
    : `<p class="bnarr">${fmt(t)}</p>`).join('');
  return `<div class="banter"><div class="bhead">${esc(b.title || 'Your company talks')}</div>${rows}</div>`;
}
function weighted(list) {
  const tot = list.reduce((a, e) => a + (e.w || 1), 0); if (!tot) return null;
  let r = Math.random() * tot;
  for (const e of list) { r -= (e.w || 1); if (r <= 0) return e; }
  return list[list.length - 1];
}

function actorPlayer() {
  return { side: 'party', kind: 'player', name: S.name, hp: S.hp, max: maxHp(), st: {}, cds: {} };
}
function actorComp(id) {
  const d = R.companions[id];
  const max = d.hp + (S.level - 1) * 5;
  return { side: 'party', kind: 'comp', id, name: d.name, hp: max, max, st: {}, cds: {}, d };
}
function actorEnemy(id, tag) {
  const d = R.enemies[id];
  if (!d) { console.error('unknown enemy', id); return null; }
  return { side: 'foe', kind: 'enemy', id, name: d.name + (tag ? ' ' + tag : ''), hp: d.hp, max: d.hp, st: {}, cds: {}, d };
}
function startCombat(o) {
  if (typeof o.enemies === 'function') o = Object.assign({}, o, { enemies: o.enemies(S, api) });
  const counts = {}; o.enemies.forEach(id => counts[id] = (counts[id] || 0) + 1);
  const seen = {};
  const foes = o.enemies.map(id => { seen[id] = (seen[id] || 0) + 1; return actorEnemy(id, counts[id] > 1 ? String.fromCharCode(64 + seen[id]) : ''); }).filter(Boolean);
  const party = [actorPlayer()].concat(S.party.filter(id => R.companions[id] && !(S.comp[id] || {}).dead).map(actorComp));
  C = { o, foes, party, log: [], mode: 'main', pending: null, round: 1, over: null, returnScene: S.scene };
  if (o.intro) clog(fmtPlain(o.intro));
  clog(`Facing: ${foes.map(f => f.name).join(', ')}.`);
  panel = 'story';
  render();
}
function clog(t, cls) { C.log.push({ t, cls, r: C.round }); if (C.log.length > 80) C.log.shift(); }
const alive = l => l.filter(a => a.hp > 0);
function pStat(a, k) {
  if (a.kind === 'player') return statOf(k);
  if (a.kind === 'comp') return (a.d.stats[k] || 0) + Math.floor((S.level - 1) / 3);
  return 0;
}
function accOf(a) { if (a.kind === 'enemy') return a.d.acc || 0; const w = a.kind === 'player' ? weaponOf() : a.d.weapon; return pStat(a, 'grace') + (w.acc || 0); }
function evaOf(a) { if (a.kind === 'enemy') return a.d.eva || 0; return pStat(a, 'grace') + (a.kind === 'player' ? equipSum('eva') : (a.d.eva || 0)); }
function defOf(a) { if (a.kind === 'enemy') return a.d.def || 0; return a.kind === 'player' ? equipSum('def') : (a.d.def || 0) + Math.floor(S.level / 4); }
function critOf(a) { const keen = a.st && a.st.sharp ? 25 : 0; if (a.kind === 'enemy') return (a.d.crit || 5) + keen; return 4 + pStat(a, 'grace') * 2 + (a.kind === 'player' ? equipSum('crit') : 0) + keen; }
function dmgRoll(a) {
  if (a.kind === 'enemy') return rnd(a.d.atk[0], a.d.atk[1]);
  const w = a.kind === 'player' ? weaponOf() : a.d.weapon;
  return rnd(w.dmg[0], w.dmg[1]) + Math.floor(pStat(a, w.stat || 'might') / 2) + Math.floor(S.level / 3);
}
// visual-effect events for js/fx.js: collected during a round, played after the combat view renders
let fxq = [];
const unitKey = a => C ? `${a.side}:${(a.side === 'foe' ? C.foes : C.party).indexOf(a)}` : '';
function fxPush(a, kind, v) { if (C) fxq.push({ sel: unitKey(a), kind, v, player: a.kind === 'player', big: a.kind === 'player' && v >= a.max * 0.15, foe: a.side === 'foe' }); }
function hurt(t, d, src, crit) {
  t.hp = Math.max(0, t.hp - d);
  fxPush(t, crit ? 'crit' : 'dmg', d);
  if (t.hp === 0) {
    fxPush(t, 'fall');
    clog(t.side === 'foe' ? `${t.name} falls.` : t.kind === 'player' ? `${t.name} goes down.` : `${t.name} is down.`, t.side === 'foe' ? 'good' : 'hit');
    t.st = {};
  }
}
function attack(a, t, o) {
  o = o || {};
  if (!t || t.hp <= 0) return 0;
  const hit = clamp(78 + (accOf(a) + (o.acc || 0) - evaOf(t)) * 5, 25, 97);
  if (!o.sure && rnd(1, 100) > hit) { clog(`${a.name} ${o.verb || 'strikes at'} ${t.name}, but misses.`); fxPush(t, 'miss'); return 0; }
  let d = o.dmg != null ? o.dmg : dmgRoll(a);
  d = Math.round(d * (o.mult || 1));
  if (a.st.weak) d = Math.round(d * 0.65);
  if (o.vs && t.d && t.d.tags && t.d.tags.includes(o.vs.tag)) d = Math.round(d * o.vs.mult);
  const crit = !o.noCrit && rnd(1, 100) <= critOf(a);
  if (crit) d = Math.round(d * 1.5);
  d = Math.max(1, d - (o.pierce ? 0 : defOf(t)));
  if (t.st.guard) d = Math.ceil(d / 2);
  if (t.st.ward) { d = Math.max(0, d - 4); }
  if (d > 0) d = diffScale(a, t, d);
  clog(`${a.name} ${o.verb || 'hits'} ${t.name} for ${d}${crit ? ' (critical)' : ''}.`, t.side === 'party' ? 'hit' : '');
  hurt(t, d, a, crit);
  return d;
}
function healA(t, n, src) {
  if (!t || t.hp <= 0 && !src?.revive) return 0;
  const before = t.hp; t.hp = Math.min(t.max, t.hp + n);
  if (t.hp > before) fxPush(t, 'heal', t.hp - before);
  clog(`${t.name} recovers ${t.hp - before} health.`, 'good');
  return t.hp - before;
}
const STATUS = {
  guard: { label: 'guarding', good: true }, ward: { label: 'warded', good: true },
  bleed: { label: 'bleeding' }, stun: { label: 'stunned' }, hushed: { label: 'hushed' }, weak: { label: 'weakened' },
  sharp: { label: 'keen', good: true },
};
function addStatus(t, s, turns, chance) {
  if (!t || t.hp <= 0) return false;
  if (!STATUS[s].good) {
    let resist = t.kind === 'enemy' ? (t.d.resist || 0) : pStat(t, 'nerve') * 6;
    if (t.d && t.d.immune && t.d.immune.includes(s)) { clog(`${t.name} is unaffected.`); return false; }
    if (rnd(1, 100) > (chance == null ? 100 : chance) - resist) { clog(`${t.name} resists.`); return false; }
  }
  t.st[s] = Math.max(t.st[s] || 0, turns);
  fxPush(t, 'status', STATUS[s].label);
  clog(`${t.name} is ${STATUS[s].label}.`, STATUS[s].good ? 'good' : (t.side === 'party' ? 'hit' : ''));
  return true;
}
const capi = {
  attack, heal: healA, status: addStatus, log: clog, rnd,
  foesOf: a => alive(a.side === 'party' ? C.foes : C.party),
  alliesOf: a => alive(a.side === 'party' ? C.party : C.foes),
  stat: pStat, player: () => C.party[0],
};
// start of an actor's turn; returns false if the actor loses the turn
function tick(a) {
  if (a.hp <= 0) return false;
  if (a.st.guard) delete a.st.guard;
  if (a.st.bleed) { const d = a.kind === 'enemy' ? 2 + Math.floor((a.d.lvl || 1) / 2) : 2; clog(`${a.name} bleeds for ${d}.`, a.side === 'party' ? 'hit' : ''); hurt(a, d); a.st.bleed--; if (!a.st.bleed) delete a.st.bleed; if (a.hp <= 0) return false; }
  for (const k of ['weak', 'hushed', 'ward', 'sharp']) if (a.st[k]) { a.st[k]--; if (!a.st[k]) delete a.st[k]; }
  for (const k in a.cds) if (a.cds[k] > 0) a.cds[k]--;
  if (a.st.stun) { a.st.stun--; if (!a.st.stun) delete a.st.stun; clog(`${a.name} is stunned and loses the moment.`); return false; }
  return true;
}
function playerAct(kind, arg, target) {
  if (!C || C.over) return;
  const p = C.party[0];
  if (kind === 'attack') attack(p, target);
  else if (kind === 'skill') {
    const sk = R.skills[arg];
    S.focus -= sk.cost || 0;
    clog(`${p.name} uses ${sk.name}.`);
    sk.use(capi, p, target);
  } else if (kind === 'item') {
    const it = R.items[arg];
    take(arg, 1, false);
    clog(`${p.name} uses ${it.name}.`);
    useItemEffect(it, target, p);
  } else if (kind === 'defend') {
    p.st.guard = 1; S.focus = Math.min(maxFocus(), S.focus + 1);
    clog(`${p.name} braces and steadies their breath (+1 Focus).`, 'good');
  } else if (kind === 'flee') {
    const ev = alive(C.foes).reduce((m, f) => Math.max(m, f.d.eva || 0), 0);
    const ch = clamp(45 + (statOf('grace') - ev) * 6, 10, 90);
    if (rnd(1, 100) <= ch) { clog('You break away and run.', 'good'); return endCombat('flee'); }
    clog('You try to break away, but cannot.', 'hit');
  }
  C.mode = 'main'; C.pending = null;
  afterPlayer();
}
function useItemEffect(it, target, user) {
  const u = it.use || {};
  if (u.heal) { const n = typeof u.heal === 'number' ? u.heal : rnd(u.heal[0], u.heal[1]); healA(target, n + (u.voiceScale ? statOf('voice') : 0)); }
  if (u.focus) { S.focus = Math.min(maxFocus(), S.focus + u.focus); clog(`Focus restored by ${u.focus}.`, 'good'); }
  if (u.cure) u.cure.forEach(s => delete target.st[s]);
  if (u.dmg) { const tgts = u.aoe ? alive(C.foes) : [target]; tgts.forEach(t => attack(user, t, { dmg: rnd(u.dmg[0], u.dmg[1]), sure: true, noCrit: true, pierce: true, verb: 'scalds', vs: u.vs })); }
  if (u.status) { const tgts = u.aoe ? alive(C.foes) : [target]; tgts.forEach(t => addStatus(t, u.status[0], u.status[1], u.status[2])); }
  if (u.buff) addStatus(target, u.buff[0], u.buff[1]);
}
function afterPlayer() {
  if (checkEnd()) return render();
  for (const a of C.party.slice(1)) {
    if (!tick(a)) { if (checkEnd()) return render(); continue; }
    compAI(a);
    if (checkEnd()) return render();
  }
  for (const f of C.foes) {
    if (!tick(f)) { if (checkEnd()) return render(); continue; }
    foeAI(f);
    if (checkEnd()) return render();
  }
  C.round++;
  const p = C.party[0];
  if (!tick(p)) { if (checkEnd()) return render(); render(); C.mode = 'stunned'; return render(); }
  render();
}
function compAI(a) {
  const foes = alive(C.foes); if (!foes.length) return;
  const allies = alive(C.party);
  for (const id of a.d.skills || []) {
    const sk = R.skills[id]; if (!sk || a.cds[id] > 0 || a.st.hushed) continue;
    let target = null;
    if (sk.target === 'ally') { const hurtA = allies.filter(x => x.hp < x.max * 0.5).sort((x, y) => x.hp / x.max - y.hp / y.max)[0]; if (!hurtA) continue; target = hurtA; }
    else if (sk.target === 'enemy') { if (Math.random() > (sk.aiChance || 0.45)) continue; target = foes.sort((x, y) => x.hp - y.hp)[0]; }
    else if (sk.target === 'enemies') { if (foes.length < 2 && Math.random() > 0.3) continue; }
    else if (Math.random() > (sk.aiChance || 0.3)) continue;
    clog(`${a.name} uses ${sk.name}.`);
    sk.use(capi, a, target);
    a.cds[id] = sk.cd || 3;
    return;
  }
  attack(a, foes[rnd(0, foes.length - 1)]);
}
function foeAI(f) {
  const targets = alive(C.party); if (!targets.length) return;
  const pool = [{ w: f.d.atkWeight || 3, basic: true }].concat((f.st.hushed ? [] : (f.d.moves || [])).filter(m => !(f.cds[m.name] > 0) && test(m.if) && (!m.when || m.when(f, capi))));
  const mv = weighted(pool);
  const weightsT = targets.map(t => ({ t, w: t.kind === 'player' ? 2 : 1 }));
  const tgt = weighted(weightsT).t;
  if (mv.basic) { attack(f, tgt, { verb: f.d.verb }); return; }
  if (mv.cd) f.cds[mv.name] = mv.cd;
  if (mv.text) clog(fmtPlain(mv.text).replace('{foe}', f.name).replace('{target}', tgt.name));
  if (mv.use) { mv.use(capi, f, tgt); return; }
  const tgts = mv.aoe ? targets : [tgt];
  tgts.forEach(t => {
    let hitDmg = 1;
    if (mv.mult || mv.dmg) hitDmg = attack(f, t, { mult: mv.mult, dmg: mv.dmg ? rnd(mv.dmg[0], mv.dmg[1]) : null, verb: mv.verb });
    if (mv.status && hitDmg > 0) addStatus(t, mv.status[0], mv.status[1], mv.status[2]);
  });
  if (mv.heal) healA(f, mv.heal);
  if (mv.selfStatus) addStatus(f, mv.selfStatus[0], mv.selfStatus[1]);
}
function checkEnd() {
  if (!alive(C.foes).length) { endCombat('win'); return true; }
  if (C.party[0].hp <= 0) { endCombat('lose'); return true; }
  return false;
}
function endCombat(result) {
  const p = C.party[0];
  C.over = result;
  S.hp = Math.max(result === 'lose' ? 0 : 1, p.hp);
  if (result === 'win') {
    let xp = 0, gold = 0;
    C.foes.forEach(f => {
      xp += f.d.xp || 0; gold += f.d.gold ? rnd(f.d.gold[0], f.d.gold[1]) : 0;
      (f.d.loot || []).forEach(l => { if (Math.random() < (l.chance == null ? 1 : l.chance)) C.loot = (C.loot || []).concat([l.item]); });
      S.kills++;
    });
    C.rewards = { xp, gold };
  }
}
function finishCombat() {
  const o = C.o, result = C.over, rewards = C.rewards, loot = C.loot || [];
  C = null;
  if (result === 'win') {
    note('big', 'The fight is won.');
    if (rewards.gold) gainGold(rewards.gold);
    loot.forEach(id => give(id, 1));
    run(o.winDo);
    gainXp(rewards.xp);
    return go(o.win || '@here');
  }
  if (result === 'flee') { run(o.fleeDo); return go(o.flee || S.hub || '@here'); }
  // lose: a named lose scene, or (unless the fight is marked deadly) the generic 'defeat' scene
  const lose = o.lose || (o.deadly ? null : 'defeat');
  if (lose) { S.hp = Math.max(1, Math.floor(maxHp() / 4)); run(o.loseDo); return go(lose); }
  go('gameover');
}

function snapshot() { return JSON.parse(JSON.stringify(S)); }
function metaOf(s) {
  const sc = R.scenes[s.scene];
  return { name: s.name, level: s.level, day: s.day, act: s.act, where: sc ? sceneTitle(sc) : s.scene, at: Date.now() };
}
function saveTo(slot) {
  if (!S) return false;
  return store.set('slot:' + slot, JSON.stringify({ meta: metaOf(S), state: snapshot() }));
}
let lastTick = Date.now();
function autosave() {
  if (!S || S.hp <= 0 || S.scene === 'gameover' || (R.scenes[S.scene] || {}).ending) return;
  const now = Date.now(); S.playMs = (S.playMs || 0) + Math.min(now - lastTick, 5 * 60 * 1000); lastTick = now;
  saveTo('auto');
}
function readSlot(slot) { try { const t = store.get('slot:' + slot); return t ? JSON.parse(t) : null; } catch (e) { return null; } }
function loadState(st) {
  if (!st || !st.scene || !R.scenes[st.scene] && !st.scene.startsWith('@')) throw new Error('This save does not match the game data.');
  S = st; C = null; notes = []; lastTick = Date.now();
  // fill fields added in later versions
  S.flags = S.flags || {}; S.rep = S.rep || {}; S.comp = S.comp || {}; S.quests = S.quests || {}; S.log = S.log || []; S.chosen = S.chosen || {}; S.visited = S.visited || {};
  showGame();
  note('info', 'Chronicle restored.');
  freshText = true; panel = 'story'; recapQ = true;
  render();
}
function exportText() {
  const json = JSON.stringify({ g: 'bellwater', v: 1, state: snapshot() });
  return 'BELLWATER1:' + btoa(unescape(encodeURIComponent(json)));
}
function importText(t) {
  t = String(t || '').trim();
  const body = t.startsWith('BELLWATER1:') ? t.slice(11) : t;
  let obj;
  try { obj = JSON.parse(decodeURIComponent(escape(atob(body.replace(/\s+/g, ''))))); }
  catch (e) { try { obj = JSON.parse(t); } catch (e2) { throw new Error('That text is not a Bellwater save. Paste the whole line, starting with BELLWATER1:'); } }
  if (!obj || !obj.state) throw new Error('That text is not a Bellwater save.');
  loadState(obj.state);
}
function recordEnding(id) {
  let seen = [];
  try { seen = JSON.parse(store.get('endings') || '[]'); } catch (e) { }
  if (!seen.includes(id)) { seen.push(id); store.set('endings', JSON.stringify(seen)); }
}

const api = {
  get S() { return S; }, test, run, note, give, take, count, statOf, maxHp, maxFocus, chronicle, go, rnd,
  join, leave, bench, kill, approve, learn, unlockRegion, advanceDay, repChange, heard, refresh: () => rerender(),
};
R.api = api;

function bar(label, v, max, cls) {
  const pct = max ? clamp(v / max * 100, 0, 100) : 0;
  return `<div class="bar ${cls || ''}"><span>${label}</span><div class="track"><div class="fill" style="width:${pct}%"></div></div><span>${v}/${max}</span></div>`;
}
let jtab = 'log', cxOpen = null, recapQ = false;
/* "Previously..." (data/recaps.js) */
function recapLines(n) { try { return (R.recaps && R.recaps[n] ? R.recaps[n](S) : []).filter(Boolean); } catch (e) { return []; } }
function actTitle(n) { const a = R.acts.find(x => x.n === n); return a ? a.title : 'Act ' + n; }
function recapBox() {
  const cur = recapLines(S.act);
  let h = `<div class="recap"><div class="bhead">Previously…</div>`;
  if (S.act > 1 && cur.length <= 1) { const prev = recapLines(S.act - 1); if (prev.length) h += `<p class="rtitle">${esc(actTitle(S.act - 1))}</p><p>${prev.map(fmt).join(' ')}</p>`; }
  if (cur.length) h += `<p class="rtitle">${esc(actTitle(S.act))}${S.act < 5 ? ', so far' : ''}</p><p>${cur.map(fmt).join(' ')}</p>`;
  return h + `<p class="mini">The full recap of every act is in the Journal.</p></div>`;
}
function codexUnlocked(e) {
  if (e.seen && Object.keys(S.visited).some(id => e.seen.test(id))) return true;
  return e.if != null && test(e.if);
}
function codexScan() {
  if (!R.codex) return;
  const have = S.codex || (S.codex = []), fresh = S.codexNew || (S.codexNew = []), got = [];
  R.codex.forEach(e => { if (!have.includes(e.id) && codexUnlocked(e)) { have.push(e.id); fresh.push(e.id); got.push(e.name); } });
  if (got.length && S.codexInit) note('check', `Keeper's Notes in your journal: ${got.join(', ')}.`);
  S.codexInit = true; // an old save unlocks what it already knows silently, the first time
}
function panelCodex() {
  const have = S.codex || [], fresh = S.codexNew || [];
  let h = '';
  R.codexCats.forEach(([cat, title]) => {
    const list = R.codex.filter(e => e.cat === cat);
    const got = list.filter(e => have.includes(e.id));
    h += `<section><h3>${esc(title)} <span class="mini">${got.length} of ${list.length}</span></h3><div class="cxgrid">`;
    list.forEach(e => {
      if (!have.includes(e.id)) return;
      h += `<button class="cxe${cxOpen === e.id ? ' on' : ''}" data-cx="${e.id}" aria-expanded="${cxOpen === e.id}">${e.portrait && R.art ? R.art.portrait(e.portrait, 34) : '<span class="cxp"></span>'}<span><b>${esc(e.name)}${fresh.includes(e.id) ? '<i class="cxnew">new</i>' : ''}</b><small>${esc(e.sub || '')}</small></span></button>`;
    });
    if (got.length < list.length) h += `<div class="cxe locked"><span class="cxp"></span><span><b>${list.length - got.length} more</b><small>not yet known</small></span></div>`;
    h += '</div>';
    const open = got.find(e => e.id === cxOpen);
    if (open) {
      h += '<div class="cxbody">';
      if (open.plate && R.art && R.plates && R.plates[open.plate]) h += `<div class="plate"><canvas data-plate="${open.plate}" data-combat="0" aria-hidden="true"></canvas></div>`;
      h += `<div class="cxhead">${open.portrait && R.art ? R.art.portrait(open.portrait, 72) : ''}<div><h4>${esc(open.name)}</h4><div class="mini">${esc(open.sub || '')}</div></div></div>`;
      h += paras(open.text).map(paraHtml).join('') + '</div>';
    }
    h += '</section>';
  });
  return h;
}

function render() {
  if (!S) return;
  codexScan();
  renderHeader(); renderSheet();
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.p === panel || (panel === 'shop' && b.dataset.p === 'story')));
  const el = $('story');
  if (panel !== 'story' && !C) { el.innerHTML = renderPanel(); bindPanel(); if (R.art) R.art.mount(el); return; }
  if (R.fx) R.fx.setRegion(S.region);
  document.body.classList.toggle('lowhp', (C ? C.party[0].hp : S.hp) / maxHp() < 0.3 && S.scene !== 'gameover');
  const jt = document.querySelector('#tabs [data-p=journal]');
  if (jt && notes.some(n => /journal/i.test(n.text))) { jt.classList.remove('glow'); void jt.offsetWidth; jt.classList.add('glow'); }
  if (C && C.over === 'win' && !C.fxWon && R.fx) { C.fxWon = true; setTimeout(R.fx.victory, 250); }
  if (C) { el.innerHTML = renderCombat(); bindCombat(); if (R.art) R.art.mount(el); if (R.fx && fxq.length) R.fx.playCombat(fxq.splice(0)); return; }
  fxq = [];
  const sc = R.scenes[S.scene];
  const reg = R.regions[S.region];
  const art = R.vignettes && R.vignettes[S.region];
  const plate = R.art ? R.art.plateHtml(S.scene, false) : '';
  let h = plate || (art ? `<div class="vignette">${art(S)}</div>` : '');
  if (freshText && R.fx) {
    const mood = sc.fx || (R.sceneMoods || {})[S.scene];
    if (mood) setTimeout(() => R.fx.mood(mood), 150);
    R.fx.enterRegion(S.region, reg ? reg.name : '');
  }
  h += `<div class="eyebrow">${esc(reg ? reg.name : '')}${reg ? ' · ' : ''}Day ${S.day}</div>`;
  h += `<h2 class="scene">${fmt(sceneTitle(sc))}</h2>`;
  if (R.art) h += R.art.castHtml(S.scene, S);
  if (recapQ) { if (!sc.ending && R.recaps) h += recapBox(); recapQ = false; }
  if (banterQ) { h += banterHtml(banterQ); banterQ = null; }
  if (S.pendingCount && S.act <= 3 && R.duskCount && !sc.ending && S.scene !== 'gameover') h += R.duskCount.box(S);
  if (notes.length) h += `<ul class="notes">${notes.map(n => `<li class="${n.cls}">${fmt(n.text)}</li>`).join('')}</ul>`;
  notes = [];
  h += `<div class="text${freshText ? ' fresh' : ''}">${paras(sc.text).map(paraHtml).join('')}</div>`;
  if (sc.outline) h += `<div class="box"><h3>Not yet written</h3>${paras(sc.outline).map(p => `<p>${fmt(p)}</p>`).join('')}</div>`;
  if (sc.ending) {
    const e = R.endings[sc.ending];
    if (e) h += `<div class="box"><h3>${esc(e.title)}</h3>${paras(e.epilogue).map(paraHtml).join('')}<p class="mini">Played ${(m => m === 1 ? '1 minute' : m + ' minutes')(Math.round((S.playMs || 0) / 60000))} · level ${S.level} · day ${S.day}</p></div>`;
  }
  h += '<div class="choices">';
  const list = sceneChoices(sc);
  list.forEach((ch, i) => {
    let tag = '', dis = false, warn = false;
    if (ch.req && !test(ch.req)) { dis = true; tag = ch.reqText || 'unavailable'; warn = true; }
    else if (ch.cost && S.gold < ch.cost) { dis = true; tag = `${ch.cost} marks`; warn = true; }
    else if (ch.check) { const o = checkOdds(ch.check); const as = assistFor(ch.check.stat); tag = `${STAT_NAME[ch.check.stat]} · ${Math.round(o * 100)}%${as.bonus ? ' ·' + ' ' + as.who : ''}`; }
    else if (ch.combat) { tag = 'fight'; warn = true; }
    else if (ch.cost) tag = `${ch.cost} marks`;
    else if (ch.rest) tag = ch.rest.cost ? `rest · ${ch.rest.cost} marks` : 'rest';
    else if (ch.shop) tag = 'trade';
    if (ch.tagText) tag = ch.tagText;
    h += `<button class="choice${ch.primary ? ' primary' : ''}" data-i="${i}"${dis ? ' disabled' : ''}><span class="k">${i < 9 ? i + 1 : ''}</span><span class="t">${fmt(ch.text)}</span>${tag ? `<span class="tag${warn ? ' warn' : ''}">${esc(tag)}</span>` : ''}</button>`;
  });
  if (sc.ending || S.scene === 'gameover') {
    h += `<button class="choice" data-act="load"><span class="k"></span><span class="t">Load a saved chronicle</span></button>`;
    h += `<button class="choice" data-act="title"><span class="k"></span><span class="t">Return to the title</span></button>`;
  }
  h += '</div>';
  el.innerHTML = h;
  if (R.art) R.art.mount(el);
  if (R.duskCount) R.duskCount.bind(el);
  freshText = false;
  el.querySelectorAll('.choice[data-i]').forEach(b => b.onclick = () => choose(+b.dataset.i));
  el.querySelectorAll('.choice[data-act]').forEach(b => b.onclick = () => b.dataset.act === 'load' ? openPanel('save') : showTitle());
}
function renderHeader() {
  const pend = S.act <= 3 ? S.pendingCount : null;
  const bells = pend ? pend.prev : typeof S.flags.bells === 'number' ? S.flags.bells : 77;
  const t = $('tally');
  // the bells that fell silent since the last render flicker out
  const prev = R._lastBells == null ? bells : R._lastBells;
  let h = ''; for (let i = 0; i < 77; i++) h += `<span class="${i >= bells ? 'off' : ''}${i >= bells && i < prev ? ' fading' : ''}"></span>`;
  t.innerHTML = h;
  if (bells < prev && R.fx) setTimeout(R.fx.toll, 150);
  R._lastBells = bells;
  document.documentElement.style.setProperty('--hush', clamp((77 - bells) / 20, 0, 1).toFixed(2));
  const reg = R.regions[S.region];
  const act = R.acts.find(a => a.n === S.act);
  $('statusline').innerHTML = `${act ? esc(act.title) + ' · ' : ''}Day <b>${S.day}</b> · bells at dusk <b>${pend ? '?' : bells}</b>${reg ? ' · ' + esc(reg.name) : ''}`;
  const jdot = Object.values(S.quests).some(q => q.status === 'active');
  const tb = document.querySelector('#tabs [data-p=char]');
  tb.innerHTML = 'Character' + (S.points ? '<span class="dot"></span>' : '');
}
function renderSheet() {
  const w = weaponOf();
  let h = `<div class="who"><b>${esc(S.name)}</b><small>Level ${S.level} ${esc((R.backgrounds[S.bg] || {}).short || '')}</small></div>`;
  h += `<div>${bar('Health', S.hp, maxHp())}${bar('Focus', S.focus, maxFocus(), 'focus')}${bar('Exp', S.xp, xpNext(), 'xp')}</div>`;
  h += `<div class="statgrid">${STATS.map(k => `<div title="${STAT_DESC[k]}">${STAT_NAME[k].slice(0, 3)}<b>${statOf(k)}</b></div>`).join('')}</div>`;
  h += `<div class="mini">Marks <b>${S.gold}</b> · Weapon <b>${esc(w.name)}</b> · Armour <b>${equipSum('def')}</b></div>`;
  if (S.party.length) {
    h += `<div><h4>Company</h4><div class="party">${S.party.map(id => { const c = R.companions[id]; const m = c.hp + (S.level - 1) * 5; return `<div class="member">${R.art ? R.art.portrait(id, 30) : ''}${esc(c.name)} <span class="mini">· ${esc(c.title)}</span></div>`; }).join('')}</div></div>`;
  }
  const act = Object.entries(S.quests).filter(([, q]) => q.status === 'active');
  if (act.length) {
    const main = act.find(([id]) => R.quests[id] && R.quests[id].main) || act[0];
    const qd = R.quests[main[0]];
    h += `<div><h4>Current aim</h4><div class="mini" style="font-family:var(--body);font-size:14px;color:var(--ink)">${fmt(qd.stages[main[1].stage] || '')}</div></div>`;
  }
  $('sheet').innerHTML = h;
}

function unitHtml(a, pickable) {
  const pct = clamp(a.hp / a.max * 100, 0, 100);
  const chips = Object.keys(a.st).map(k => `<span class="chip${STATUS[k] && !STATUS[k].good ? ' bad' : ''}">${STATUS[k] ? STATUS[k].label : k} ${a.st[k]}</span>`).join('');
  return `<div data-unit="${unitKey(a)}" class="unit${a.hp <= 0 ? ' down' : ''}${pickable && a.hp > 0 ? ' pick' : ''}"${pickable && a.hp > 0 ? ` data-pick="${a.side}:${(a.side === 'foe' ? C.foes : C.party).indexOf(a)}" tabindex="0" role="button"` : ''}>
    <div class="top"><span>${esc(a.name)}</span><span class="hpn">${a.hp}/${a.max}</span></div>
    <div class="track"><div class="fill" style="width:${pct}%"></div></div>${chips ? `<div class="chips">${chips}</div>` : ''}</div>`;
}
function renderCombat() {
  const p = C.party[0];
  const pickFoe = C.mode === 'target-foe', pickAlly = C.mode === 'target-ally';
  let h = (R.art ? R.art.plateHtml(C.returnScene || S.scene, true) : '') + `<div class="eyebrow">Combat · Round ${C.round}</div><h2 class="scene">${esc(C.o.title || 'A fight')}</h2>`;
  if (notes.length) { h += `<ul class="notes">${notes.map(n => `<li class="${n.cls}">${fmt(n.text)}</li>`).join('')}</ul>`; notes = []; }
  h += `<div class="fight"><div class="side"><h4>Your side · Focus ${S.focus}/${maxFocus()}</h4>${C.party.map(a => unitHtml(a, pickAlly)).join('')}</div>`;
  h += `<div class="side"><h4>Against you</h4>${C.foes.map(a => unitHtml(a, pickFoe)).join('')}</div></div>`;
  const recent = C.log.slice(-14);
  h += `<div class="clog" id="clog">${recent.map(l => `<p class="${l.r === C.round || l.r === C.round - 1 ? 'new ' : ''}${l.cls || ''}">${esc(l.t)}</p>`).join('')}</div>`;
  h += '<div class="cacts">';
  const btn = (k, t, tag, dis, extra) => `<button class="choice" ${extra || ''}${dis ? ' disabled' : ''}><span class="k">${k}</span><span class="t">${t}</span>${tag ? `<span class="tag">${tag}</span>` : ''}</button>`;
  if (C.over) {
    const msg = C.over === 'win' ? 'Catch your breath' : C.over === 'flee' ? 'Keep running' : 'Darkness';
    h += btn(1, msg, C.over === 'win' ? `+${C.rewards.xp} exp` : '', false, 'data-c="finish"');
  } else if (C.mode === 'stunned') {
    h += btn(1, 'You are stunned. Endure it.', '', false, 'data-c="endure"');
  } else if (C.mode === 'main') {
    const hushed = !!p.st.hushed;
    h += btn(1, 'Attack', esc(weaponOf().name), false, 'data-c="attack"');
    h += btn(2, 'Skill', hushed ? 'hushed' : `${S.skills.length} known`, hushed || !S.skills.length, 'data-c="skills"');
    h += btn(3, 'Use item', '', !combatItems().length, 'data-c="items"');
    h += btn(4, 'Brace', '+1 focus', false, 'data-c="defend"');
    h += btn(5, 'Flee', C.o.noFlee ? 'no escape' : '', !!C.o.noFlee, 'data-c="flee"');
  } else if (C.mode === 'skills') {
    S.skills.forEach((id, i) => { const sk = R.skills[id]; h += btn(i + 1, esc(sk.name), `${sk.cost || 0} focus`, S.focus < (sk.cost || 0), `data-skill="${id}" title="${esc(sk.desc)}"`); });
    h += btn(0, 'Back', '', false, 'data-c="back"');
  } else if (C.mode === 'items') {
    combatItems().forEach((id, i) => { const it = R.items[id]; h += btn(i + 1, esc(it.name), `×${S.inv[id]}`, false, `data-item="${id}" title="${esc(it.desc)}"`); });
    h += btn(0, 'Back', '', false, 'data-c="back"');
  } else {
    h += `<p class="mini" style="flex-basis:100%">Choose a target ${pickFoe ? 'on their side' : 'on your side'}.</p>`;
    h += btn(0, 'Back', '', false, 'data-c="back"');
  }
  h += '</div>';
  return h;
}
function combatItems() { return Object.keys(S.inv).filter(id => R.items[id] && R.items[id].use && R.items[id].use.combat !== false && R.items[id].type === 'consumable'); }
function needTarget(kind, arg) {
  let tgt;
  if (kind === 'attack') tgt = 'enemy';
  else if (kind === 'skill') tgt = R.skills[arg].target;
  else if (kind === 'item') { const u = R.items[arg].use; tgt = u.aoe ? 'enemies' : (u.dmg || u.target === 'enemy' || (u.status && !u.buff)) ? 'enemy' : 'ally'; }
  if (tgt === 'enemy') { const f = alive(C.foes); if (f.length === 1) return playerAct(kind, arg, f[0]); C.mode = 'target-foe'; C.pending = { kind, arg }; return render(); }
  if (tgt === 'ally') { const a = alive(C.party); if (a.length === 1) return playerAct(kind, arg, a[0]); C.mode = 'target-ally'; C.pending = { kind, arg }; return render(); }
  playerAct(kind, arg, C.party[0]);
}
function bindCombat() {
  const el = $('story');
  const lg = $('clog'); if (lg) lg.scrollTop = lg.scrollHeight;
  el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
    const c = b.dataset.c;
    if (c === 'finish') return finishCombat();
    if (c === 'endure') { C.mode = 'main'; return afterPlayer(); }
    if (c === 'attack') return needTarget('attack');
    if (c === 'skills') { C.mode = 'skills'; return render(); }
    if (c === 'items') { C.mode = 'items'; return render(); }
    if (c === 'defend') return playerAct('defend');
    if (c === 'flee') return playerAct('flee');
    if (c === 'back') { C.mode = 'main'; C.pending = null; return render(); }
  });
  el.querySelectorAll('[data-skill]').forEach(b => b.onclick = () => needTarget('skill', b.dataset.skill));
  el.querySelectorAll('[data-item]').forEach(b => b.onclick = () => needTarget('item', b.dataset.item));
  el.querySelectorAll('[data-pick]').forEach(u => {
    const f = () => { const [side, i] = u.dataset.pick.split(':'); const t = (side === 'foe' ? C.foes : C.party)[+i]; playerAct(C.pending.kind, C.pending.arg, t); };
    u.onclick = f; u.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } };
  });
}

function openPanel(p, arg) {
  if (C && p !== 'story') { note('info', 'Not in the middle of a fight.'); render(); return; }
  panel = p; panelArg = arg; confirmKey = null; render();
}
function backBtn() { return `<button class="btn hot" data-back>Back to the story</button>`; }
function renderPanel() {
  switch (panel) {
    case 'char': return panelChar();
    case 'pack': return panelPack();
    case 'journal': return panelJournal();
    case 'map': return panelMap();
    case 'save': return panelSave();
    case 'settings': return panelSettings();
    case 'shop': return panelShop();
  }
  return '';
}
function panelChar() {
  const bg = R.backgrounds[S.bg] || {};
  let h = `<h2>${esc(S.name)}</h2><p class="sub">Level ${S.level} · ${esc(bg.name || '')} · ${S.xp}/${xpNext()} exp${S.points ? ` · <b style="color:var(--bronze)">${S.points} point${S.points > 1 ? 's' : ''} to spend</b>` : ''}</p>`;
  h += '<section><h3>Stats</h3><div class="rows">';
  STATS.forEach(k => {
    h += `<div class="row"><div class="main"><b>${STAT_NAME[k]} ${statOf(k)}</b>${statOf(k) !== S.stats[k] ? ` <span class="mini">(base ${S.stats[k]})</span>` : ''}<small>${STAT_DESC[k]}</small></div><div class="acts">${S.points ? `<button class="btn hot" data-raise="${k}">Raise</button>` : ''}</div></div>`;
  });
  const w = weaponOf();
  h += `</div><p class="mini" style="margin-top:8px">Health ${maxHp()} · Focus ${maxFocus()} · Damage ${w.dmg[0] + Math.floor(statOf(w.stat || 'might') / 2) + Math.floor(S.level / 3)}–${w.dmg[1] + Math.floor(statOf(w.stat || 'might') / 2) + Math.floor(S.level / 3)} · Armour ${equipSum('def')} · Critical ${4 + statOf('grace') * 2 + equipSum('crit')}%</p></section>`;
  h += '<section><h3>Equipped</h3><div class="rows">';
  ['weapon', 'armor', 'charm'].forEach(slot => {
    const it = R.items[S.equip[slot]];
    h += `<div class="row"><div class="main"><b>${slot === 'armor' ? 'Armour' : slot[0].toUpperCase() + slot.slice(1)}: ${it ? esc(it.name) : '<span class="mini">nothing</span>'}</b>${it ? `<small>${itemStats(it)}</small>` : ''}</div><div class="acts">${it ? `<button class="btn" data-unequip="${slot}">Remove</button>` : ''}</div></div>`;
  });
  h += '</div></section><section><h3>Skills</h3><div class="rows">';
  S.skills.forEach(id => { const sk = R.skills[id]; if (sk) h += `<div class="row"><div class="main"><b>${esc(sk.name)}</b> <span class="mini">${sk.cost || 0} focus</span><small>${esc(sk.desc)}</small></div></div>`; });
  h += '</div></section>';
  const met = Object.keys(S.comp).filter(id => R.companions[id]);
  if (met.length) {
    h += '<section><h3>People</h3><div class="rows">';
    met.forEach(id => {
      const c = R.companions[id], st = S.comp[id];
      const mood = st.dead ? 'dead' : st.approval >= 6 ? 'devoted' : st.approval >= 3 ? 'warm' : st.approval >= 0 ? 'wary' : st.approval >= -3 ? 'cold' : 'hostile';
      h += `<div class="row"><div class="main"><b>${esc(c.name)}</b> <span class="mini">${esc(c.title)} · ${S.party.includes(id) ? 'with you' : st.dead ? '' : st.reserve ? 'in reserve' : 'apart'} · ${mood}</span><small>${esc(c.desc)}</small></div></div>`;
    });
    h += '</div></section>';
  }
  const facs = Object.keys(R.factions).filter(f => S.rep[f] != null);
  if (facs.length) {
    h += '<section><h3>Standing</h3><div class="rows">';
    facs.forEach(f => { const v = S.rep[f]; const word = v >= 6 ? 'trusted' : v >= 3 ? 'friendly' : v >= 1 ? 'known' : v === 0 ? 'neutral' : v >= -2 ? 'distrusted' : 'enemy'; h += `<div class="row"><div class="main"><b>${esc(R.factions[f].name)}</b> <span class="mini">${word} (${v > 0 ? '+' : ''}${v})</span><small>${esc(R.factions[f].desc)}</small></div></div>`; });
    h += '</div></section>';
  }
  return h + backBtn();
}
function itemStats(it) {
  const b = [];
  if (it.dmg) b.push(`damage ${it.dmg[0]}–${it.dmg[1]} (${STAT_NAME[it.stat || 'might']})`);
  if (it.acc) b.push(`accuracy ${it.acc > 0 ? '+' : ''}${it.acc}`);
  if (it.def) b.push(`armour ${it.def}`);
  if (it.eva) b.push(`evasion ${it.eva > 0 ? '+' : ''}${it.eva}`);
  if (it.hp) b.push(`+${it.hp} health`);
  if (it.focusMax) b.push(`+${it.focusMax} focus`);
  if (it.crit) b.push(`+${it.crit}% critical`);
  if (it.bonus) for (const k in it.bonus) b.push(`${it.bonus[k] > 0 ? '+' : ''}${it.bonus[k]} ${STAT_NAME[k]}`);
  return esc(b.join(' · ') + (b.length && it.desc ? '. ' : '') + (it.desc || ''));
}
function panelPack() {
  let h = `<h2>Pack</h2><p class="sub">${S.gold} marks. Consumables marked "use" work here; most also work in a fight.</p>`;
  const groups = { weapon: 'Weapons', armor: 'Armour', charm: 'Charms', consumable: 'Consumables', key: 'Keepsakes and keys', misc: 'Odds and ends' };
  for (const g in groups) {
    const ids = Object.keys(S.inv).filter(id => R.items[id] && (R.items[id].type || 'misc') === g && S.inv[id] > 0);
    if (!ids.length) continue;
    h += `<section><h3>${groups[g]}</h3><div class="rows">`;
    ids.forEach(id => {
      const it = R.items[id];
      let acts = '';
      if (it.slot) acts += `<button class="btn" data-equip="${id}">Equip</button>`;
      if (it.type === 'consumable' && it.use && it.use.field !== false && (it.use.heal || it.use.focus || it.use.cure || it.use.fx)) acts += `<button class="btn" data-use="${id}">Use</button>`;
      if (it.read) acts += `<button class="btn" data-read="${id}">Read</button>`;
      h += `<div class="row"><div class="main"><b>${esc(it.name)}</b>${S.inv[id] > 1 ? ` <span class="mini">×${S.inv[id]}</span>` : ''} <span class="mini">${it.price ? it.price + ' marks' : ''}</span><small>${itemStats(it)}</small>${panelArg === 'read:' + id ? `<div class="box">${paras(it.read).map(p => `<p>${fmt(p)}</p>`).join('')}</div>` : ''}</div><div class="acts">${acts}</div></div>`;
    });
    h += '</div></section>';
  }
  if (!Object.keys(S.inv).length) h += '<p class="mini">Your pack is empty.</p>';
  return h + backBtn();
}
function panelJournal() {
  let h = `<h2>Journal</h2><p class="sub">What you are about, and what has happened. Day ${S.day}.</p>`;
  if (R.codex) {
    const nNew = (S.codexNew || []).length;
    h += `<div class="jtabs"><button class="btn${jtab === 'log' ? ' hot' : ''}" data-jt="log">Quests &amp; chronicle</button><button class="btn${jtab === 'notes' ? ' hot' : ''}" data-jt="notes">Keeper's Notes${nNew ? ` · ${nNew} new` : ''}</button></div>`;
    if (jtab === 'notes') return h + `<p class="sub">People, places, powers and bell-lore, in your own hand. Entries fill in as the story moves.</p>` + panelCodex() + backBtn();
  }
  if (R.recaps) {
    h += `<section><h3>Previously…</h3><div class="recaps">`;
    for (let n = 1; n <= Math.min(S.act, 5); n++) { const l = recapLines(n); if (l.length) h += `<details${n === S.act ? ' open' : ''}><summary>${esc(actTitle(n))}${n === S.act && n < 5 ? ' <span class="mini">so far</span>' : ''}</summary><p>${l.map(fmt).join(' ')}</p></details>`; }
    h += '</div></section>';
  }
  const qs = Object.entries(S.quests);
  const sect = (title, list) => {
    if (!list.length) return '';
    let s = `<section><h3>${title}</h3>`;
    list.forEach(([id, q]) => {
      const qd = R.quests[id]; if (!qd) return;
      const cur = qd.stages[q.hist[q.hist.length - 1]] || '';
      const ROMAN = ['', 'I', 'II', 'III', 'IV'];
      const when = qd.span ? `Acts ${qd.span}` : qd.act ? `Act ${ROMAN[qd.act] || qd.act}` : '';
      s += `<div class="q${q.status !== 'active' ? ' done' : ''}"><b>${esc(qd.title)}</b> <span class="mini">${qd.main ? 'main' : 'side'}${when ? ' · ' + when : ''}${q.status !== 'active' ? ' · ' + q.status : ''}</span><div>${fmt(cur)}</div>`;
      if (q.hist.length > 1) s += `<div class="hist">${q.hist.slice(0, -1).reverse().map(st => `<p>${fmt(qd.stages[st] || '')}</p>`).join('')}</div>`;
      s += '</div>';
    });
    return s + '</section>';
  };
  h += sect('Under way', qs.filter(([, q]) => q.status === 'active').sort(([a], [b]) => (R.quests[b] && R.quests[b].main ? 1 : 0) - (R.quests[a] && R.quests[a].main ? 1 : 0)));
  h += sect('Finished', qs.filter(([, q]) => q.status !== 'active'));
  h += `<section><h3>Chronicle</h3><div class="chron">${S.log.slice().reverse().slice(0, 60).map(l => `<p><span>Day ${l.d}</span>${esc(l.t)}</p>`).join('') || '<p>Nothing yet.</p>'}</div></section>`;
  h += `<section><h3>The chronicle so far</h3><div class="rows">${R.acts.map(a => `<div class="row"><div class="main"><b>${esc(a.title)}</b> <span class="mini">${a.status}</span><small>${esc(a.blurb)}</small></div></div>`).join('')}</div></section>`;
  return h + backBtn();
}
function panelMap() {
  const here = R.regions[S.region];
  const canTravel = here && R.scenes[S.scene] && R.scenes[S.scene].hub && !R.scenes[S.scene].noTravel;
  const links = hubLinks();
  let h = `<h2>Map of the Fenmark</h2><p class="sub">${here ? `You are in ${esc(here.name)}.` : ''} ${canTravel ? 'Choose where to go. Travel takes time, and the bells do not wait.' : 'You can only set out from a settled place (a hub), not from the middle of things.'}</p>`;
  const known = S.regions.filter(id => R.regions[id]);
  let svg = `<svg viewBox="0 0 600 340" role="img" aria-label="Map of known places"><rect width="600" height="340" fill="#0e1816"/>`;
  svg += `<path d="M0 250 C120 230 180 290 300 270 S480 240 600 262 L600 340 L0 340Z" fill="#12211e"/>`;
  const drawn = new Set();
  known.forEach(id => { const r = R.regions[id]; for (const l in (r.links || {})) { if (!S.regions.includes(l) || drawn.has(l + id)) continue; drawn.add(id + l); const o = R.regions[l]; svg += `<line x1="${r.x}" y1="${r.y}" x2="${o.x}" y2="${o.y}" stroke="#3e6e5f" stroke-dasharray="4 5" stroke-width="1.5"/>`; } });
  known.forEach(id => { const r = R.regions[id]; const cur = id === S.region; svg += `<circle cx="${r.x}" cy="${r.y}" r="${cur ? 8 : 6}" fill="${cur ? '#d6a062' : '#16241f'}" stroke="${cur ? '#d6a062' : '#74bea5'}" stroke-width="1.5"/><text x="${r.x}" y="${r.y - 14}" fill="${cur ? '#d6a062' : '#e0e4d7'}" font-family="IM Fell English, Georgia, serif" font-size="15" text-anchor="middle">${esc(r.name)}</text>`; });
  svg += '</svg>';
  h += `<div class="mapwrap">${svg}</div><section><h3>Places you know</h3><div class="rows">`;
  known.forEach(id => {
    const r = R.regions[id];
    const ok = canTravel && links.includes(id);
    const d = here && here.links ? here.links[id] : null;
    h += `<div class="row"><div class="main"><b>${esc(r.name)}</b>${id === S.region ? ' <span class="mini">you are here</span>' : d ? ` <span class="mini">${d} day${d > 1 ? 's' : ''} away</span>` : ''}<small>${esc(r.desc)}</small></div><div class="acts">${ok ? `<button class="btn hot" data-travel="${id}">Go</button>` : ''}</div></div>`;
  });
  h += '</div></section>';
  return h + backBtn();
}
function fmtDate(t) { try { return new Date(t).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }); } catch (e) { return ''; } }
function panelSave() {
  let h = `<h2>Saves</h2><p class="sub">The game saves itself to the autosave at every new scene. Saves live in this browser only; use Export to keep a copy elsewhere.</p><section><h3>Slots</h3><div class="rows">`;
  ['auto', '1', '2', '3'].forEach(slot => {
    const s = readSlot(slot);
    const m = s && s.meta;
    let acts = '';
    if (confirmKey === 'save:' + slot) acts = `<span class="mini">Overwrite?</span><button class="btn hot" data-dosave="${slot}">Yes</button><button class="btn" data-cancel>No</button>`;
    else if (confirmKey === 'load:' + slot) acts = `<span class="mini">Leave this game?</span><button class="btn hot" data-doload="${slot}">Load</button><button class="btn" data-cancel>No</button>`;
    else if (confirmKey === 'del:' + slot) acts = `<span class="mini">Delete?</span><button class="btn danger" data-dodel="${slot}">Delete</button><button class="btn" data-cancel>No</button>`;
    else {
      if (slot !== 'auto' && S && !C) acts += `<button class="btn hot" data-save="${slot}">Save here</button>`;
      if (m) acts += `<button class="btn" data-load="${slot}">Load</button>`;
      if (m && slot !== 'auto') acts += `<button class="btn danger" data-del="${slot}">Delete</button>`;
    }
    h += `<div class="row"><div class="main"><b>${slot === 'auto' ? 'Autosave' : 'Slot ' + slot}</b><small>${m ? `${esc(m.name)}, level ${m.level} · day ${m.day} · ${esc(m.where || '')} · ${fmtDate(m.at)}` : 'Empty'}</small></div><div class="acts">${acts}</div></div>`;
  });
  h += '</div></section>';
  if (S) {
    h += `<section><h3>Export</h3><p class="mini">Copy this line somewhere safe. Paste it into Import on any device to continue.</p><textarea id="exp" readonly>${esc(exportText())}</textarea><div style="margin-top:6px;display:flex;gap:6px;align-items:center"><button class="btn" data-copy>Copy</button><span class="mini" id="copied"></span></div></section>`;
  }
  h += `<section><h3>Import</h3><textarea id="imp" placeholder="Paste a saved line starting with BELLWATER1:"></textarea><div style="margin-top:6px;display:flex;gap:6px;align-items:center"><button class="btn hot" data-import>Load from text</button><span class="mini" id="imperr" style="color:var(--blood)"></span></div></section>`;
  if (S) h += `<section><h3>Leave</h3><button class="btn" data-title>Return to the title screen</button></section>` + backBtn();
  else h += `<button class="btn hot" data-title>Back</button>`;
  return h;
}
function panelShop() {
  const sh = R.shops[panelArg]; if (!sh) return backBtn();
  const buyP = id => Math.max(1, Math.round(R.items[id].price * (sh.buy || 1)));
  const sellP = id => Math.max(0, Math.floor((R.items[id].price || 0) * (sh.sell || 0.4)));
  let h = `<h2>${esc(sh.name)}</h2><p class="sub">${fmt(sh.desc || '')} You have <b style="color:var(--bronze)">${S.gold}</b> marks.</p>`;
  h += '<section><h3>For sale</h3><div class="rows">';
  sh.stock.filter(e => test(e.if)).forEach(e => {
    const id = e.item || e; const it = R.items[id]; if (!it) return;
    h += `<div class="row"><div class="main"><b>${esc(it.name)}</b> <span class="mini">${buyP(id)} marks${count(id) ? ` · you have ${count(id)}` : ''}</span><small>${itemStats(it)}</small></div><div class="acts"><button class="btn hot" data-buy="${id}" ${S.gold < buyP(id) ? 'disabled' : ''}>Buy</button></div></div>`;
  });
  h += '</div></section><section><h3>Sell</h3><div class="rows">';
  const sellable = Object.keys(S.inv).filter(id => R.items[id] && R.items[id].type !== 'key' && sellP(id) > 0);
  sellable.forEach(id => { const it = R.items[id]; h += `<div class="row"><div class="main"><b>${esc(it.name)}</b> <span class="mini">×${S.inv[id]} · ${sellP(id)} marks each</span></div><div class="acts"><button class="btn" data-sell="${id}">Sell one</button></div></div>`; });
  if (!sellable.length) h += '<p class="mini">Nothing they want.</p>';
  h += '</div></section>';
  if (notes.length) { h = `<ul class="notes">${notes.map(n => `<li class="${n.cls}">${fmt(n.text)}</li>`).join('')}</ul>` + h; notes = []; }
  return h + `<button class="btn hot" data-back>Finish trading</button>`;
}
function bindPanel() {
  const el = $('story');
  const on = (sel, fn) => el.querySelectorAll(sel).forEach(b => b.onclick = () => fn(b));
  on('[data-back]', () => { panel = 'story'; render(); });
  on('[data-set]', b => { const k = b.dataset.set, v = b.dataset.val; SET[k] = k === 'size' ? +v : v; saveSettings(); render(); });
  on('[data-jt]', b => { jtab = b.dataset.jt; render(); });
  on('[data-cx]', b => { const id = b.dataset.cx; cxOpen = cxOpen === id ? null : id; S.codexNew = (S.codexNew || []).filter(x => x !== id); autosave(); render(); });
  on('[data-raise]', b => { if (S.points > 0) { S.points--; S.stats[b.dataset.raise]++; S.hp = Math.min(maxHp(), S.hp + (b.dataset.raise === 'nerve' ? 4 : 0)); autosave(); render(); } });
  on('[data-unequip]', b => { unequip(b.dataset.unequip); autosave(); render(); });
  on('[data-equip]', b => { equip(b.dataset.equip, true); autosave(); render(); });
  on('[data-read]', b => { panelArg = panelArg === 'read:' + b.dataset.read ? null : 'read:' + b.dataset.read; render(); });
  on('[data-use]', b => {
    const it = R.items[b.dataset.use]; const u = it.use;
    take(b.dataset.use, 1, false);
    if (u.heal) S.hp = Math.min(maxHp(), S.hp + (typeof u.heal === 'number' ? u.heal : rnd(u.heal[0], u.heal[1])) + (u.voiceScale ? statOf('voice') : 0));
    if (u.focus) S.focus = Math.min(maxFocus(), S.focus + u.focus);
    if (u.fx) run(u.fx);
    autosave(); render();
  });
  on('[data-travel]', b => travel(b.dataset.travel));
  on('[data-buy]', b => { const sh = R.shops[panelArg]; const id = b.dataset.buy; const p = Math.max(1, Math.round(R.items[id].price * (sh.buy || 1))); if (S.gold >= p) { S.gold -= p; give(id, 1); autosave(); } render(); });
  on('[data-sell]', b => { const sh = R.shops[panelArg]; const id = b.dataset.sell; const p = Math.floor(R.items[id].price * (sh.sell || 0.4)); take(id, 1, false); S.gold += p; note('gain', `Sold ${R.items[id].name} for ${p} marks.`); autosave(); render(); });
  on('[data-save]', b => { if (!readSlot(b.dataset.save)) { saveTo(b.dataset.save); render(); } else { confirmKey = 'save:' + b.dataset.save; render(); } });
  on('[data-dosave]', b => { saveTo(b.dataset.dosave); confirmKey = null; render(); });
  on('[data-load]', b => { if (!S) return doLoad(b.dataset.load); confirmKey = 'load:' + b.dataset.load; render(); });
  on('[data-doload]', b => doLoad(b.dataset.doload));
  on('[data-del]', b => { confirmKey = 'del:' + b.dataset.del; render(); });
  on('[data-dodel]', b => { store.del('slot:' + b.dataset.dodel); confirmKey = null; render(); });
  on('[data-cancel]', () => { confirmKey = null; render(); });
  on('[data-title]', () => showTitle());
  on('[data-copy]', () => {
    const ta = $('exp'); const done = m => { const c = $('copied'); if (c) c.textContent = m; };
    try { navigator.clipboard.writeText(ta.value).then(() => done('Copied.'), () => { ta.select(); done('Selected. Press Ctrl+C to copy.'); }); }
    catch (e) { ta.select(); done('Selected. Press Ctrl+C to copy.'); }
  });
  on('[data-import]', () => { try { importText($('imp').value); } catch (e) { $('imperr').textContent = e.message; } });
}
function doLoad(slot) {
  const s = readSlot(slot);
  if (!s) return;
  try { loadState(s.state); } catch (e) { note('loss', e.message); render(); }
}

function showGame() { $('titlescreen').hidden = true; $('game').hidden = false; $('hdr').hidden = false; }
function showTitle() {
  C = null; S = null; panel = 'story';
  $('game').hidden = true; $('hdr').hidden = true;
  const ts = $('titlescreen'); ts.hidden = false;
  document.documentElement.style.setProperty('--hush', '0');
  const auto = readSlot('auto');
  let seen = []; try { seen = JSON.parse(store.get('endings') || '[]'); } catch (e) { }
  ts.innerHTML = `<div class="eyebrow">A chronicle of the drowned Fenmark</div>
    <h1>Under the <i>Bellwater</i></h1>
    <p class="lede">Every dusk, seventy-seven bells ring beneath the marsh, and the keepers of Lowgate count them. Tonight there were seventy-six.</p>
    <div class="choices" style="max-width:420px">
      ${auto ? `<button class="choice primary" id="t-cont"><span class="k">1</span><span class="t">Continue</span><span class="tag">${esc(auto.meta.name)} · day ${auto.meta.day}</span></button>` : ''}
      <button class="choice" id="t-new"><span class="k">${auto ? 2 : 1}</span><span class="t">Begin a new chronicle</span></button>
      <button class="choice" id="t-load"><span class="k">${auto ? 3 : 2}</span><span class="t">Load or import</span></button>
    </div>
    <div id="t-panel"></div>
    <p class="foot">${R.acts.map(a => `${esc(a.title)}: ${a.status}`).join(' · ')}${seen.length ? ` · endings reached: ${seen.length}` : ''}</p>`;
  if (auto) $('t-cont').onclick = () => { try { loadState(auto.state); } catch (e) { $('t-panel').innerHTML = `<p class="mini">${esc(e.message)}</p>`; } };
  $('t-new').onclick = showCreate;
  $('t-load').onclick = () => { panel = 'save'; const tp = $('t-panel'); tp.className = 'panel'; tp.innerHTML = panelSave(); bindTitlePanel(tp); };
}
function bindTitlePanel(tp) {
  // reuse panel bindings, scoped to the title panel
  const story = $('story'); const saved = story.innerHTML;
  tp.querySelectorAll('[data-load]').forEach(b => b.onclick = () => doLoad(b.dataset.load));
  tp.querySelectorAll('[data-title]').forEach(b => b.onclick = showTitle);
  tp.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { store.del('slot:' + b.dataset.del); tp.innerHTML = panelSave(); bindTitlePanel(tp); });
  tp.querySelectorAll('[data-import]').forEach(b => b.onclick = () => { try { importText(tp.querySelector('#imp').value); } catch (e) { tp.querySelector('#imperr').textContent = e.message; } });
}
function showCreate() {
  const ts = $('titlescreen');
  let pick = Object.keys(R.backgrounds)[0];
  const draw = () => {
    ts.innerHTML = `<div class="eyebrow">A new chronicle</div><h1 style="font-size:44px">Who keeps the count?</h1>
      <p class="lede">You are the apprentice of Ysolde Marr, toll-warden of Lowgate lock. Before that, you were something else.</p>
      <label class="eyebrow" for="c-name">Your name</label><div style="margin:6px 0 18px"><input type="text" id="c-name" maxlength="20" value="${esc(($('c-name') || {}).value || 'Tamsin')}" autocomplete="off"></div>
      <div class="eyebrow">Before the lock</div>
      <div class="bgcards">${Object.entries(R.backgrounds).map(([id, b]) => `<button class="bgcard${id === pick ? ' on' : ''}" data-bg="${id}"><b>${esc(b.name)}</b><small>${esc(b.desc)}</small><div class="st">${STATS.map(k => `${STAT_NAME[k].slice(0, 3)} ${b.stats[k]}`).join(' · ')}</div><div class="st" style="color:var(--bronze)">${(b.skills || []).map(s => R.skills[s] ? R.skills[s].name : s).join(', ')}</div></button>`).join('')}</div>
      <div class="choices" style="max-width:420px"><button class="choice primary" id="c-go"><span class="k">›</span><span class="t">Begin</span></button><button class="choice" id="c-back"><span class="k"></span><span class="t">Back</span></button></div>`;
    ts.querySelectorAll('[data-bg]').forEach(b => b.onclick = () => { pick = b.dataset.bg; draw(); });
    $('c-go').onclick = () => {
      const name = ($('c-name').value || '').trim().slice(0, 20) || 'Tamsin';
      newState(name, pick);
      notes = []; showGame(); go((R.backgrounds[S.bg] || {}).start || R.startScene || 'prologue.start');
    };
    $('c-back').onclick = showTitle;
  };
  draw();
}

R.scenes.defeat = R.scenes.defeat || {
  title: 'Pulled Clear',
  onEnter: [S => { const lost = Math.floor(S.gold / 3); S.gold -= lost; if (lost) note('loss', `−${lost} marks, lost somewhere in the struggle.`); }, 'day:+1'],
  text: ['You come to on your back with grey sky above you and somebody\'s coat over you. Whoever dragged you clear has gone. You hurt everywhere, and a day has passed.'],
  choices: [{ text: 'Get up.', go: '@hub' }],
};
R.scenes.gameover = R.scenes.gameover || {
  title: 'The water closes',
  text: ['The marsh takes what it is given. Somewhere above you, at dusk, someone else will count the bells.'],
  choices: [],
};
function wire() {
  document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => openPanel(b.dataset.p));
  document.addEventListener('keydown', e => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (e.key === 'Escape' && S && panel !== 'story' && !C) { panel = 'story'; render(); return; }
    if (/^[0-9]$/.test(e.key)) {
      const story = $('game').hidden ? $('titlescreen') : $('story');
      const btns = [...story.querySelectorAll('button.choice:not(:disabled)')];
      const b = btns.find(x => (x.querySelector('.k') || {}).textContent === e.key);
      if (b) { e.preventDefault(); b.click(); }
    }
  });
  window.addEventListener('beforeunload', () => { if (S && !C) autosave(); });
}
function boot(data) {
  loadSettings();
  wire();
  try { window.claude && window.claude.hot && window.claude.hot.snapshot && window.claude.hot.snapshot(() => ({ S: S && !C ? snapshot() : null })); } catch (e) { }
  if (data && data.S) { try { loadState(data.S); return; } catch (e) { } }
  showTitle();
}
R.debug = { get S() { return S; }, get C() { return C; }, go, run, test, startCombat, saveTo, readSlot, exportText, importText, finishCombat, playerAct, travel };
document.addEventListener('DOMContentLoaded', () => {
  const h = window.claude && window.claude.hot;
  if (h && h.ready) h.ready(boot); else boot((h && h.data) || {});
});
})();
