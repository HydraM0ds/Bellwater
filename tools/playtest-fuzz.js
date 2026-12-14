// Random-play tester for Under the Bellwater. Paste into the page; call fuzz(steps).
(() => {
  const D = RPG.debug;
  const F = window.F = window.F || { picked: {}, scenes: {}, issues: [], endings: {}, deaths: 0, episodes: 0, steps: 0, errs: [] };
  if (!F.hooked) {
    F.hooked = true;
    const ce = console.error.bind(console);
    console.error = (...a) => { F.errs.push((D.S && D.S.scene) + ': ' + a.map(String).join(' ')); ce(...a); };
    window.addEventListener('error', e => F.errs.push((D.S && D.S.scene) + ': ' + e.message));
  }
  const $ = s => document.querySelector(s);
  const issue = (k, m) => { const key = k + '|' + m; if (!F.issues.includes(key)) F.issues.push(key); };
  function newGame() {
    F.episodes++; F.epSteps = 0;
    const t = $('[data-act=title]'); if (t) t.click();
    $('#t-new').click();
    const bgs = [...document.querySelectorAll('[data-bg]')]; bgs[Math.floor(Math.random() * bgs.length)].click();
    $('#c-go').click();
    F.cheat = Math.random() < 0.85;
  }
  function combatStep() {
    const C = D.C;
    if (C.over) { const b = $('[data-c=finish]'); if (b) b.click(); else issue('combat', 'over but no finish button at ' + D.S.scene); return; }
    if (F.cheat && !C.cheated) { C.cheated = true; C.foes.forEach(f => f.hp = Math.min(f.hp, 3)); }
    const end = $('[data-c=endure]'); if (end) return end.click();
    const t = C.foes.find(f => f.hp > 0);
    if (!t) { issue('combat', 'no live foe but not over at ' + D.S.scene); return; }
    D.playerAct('attack', null, t);
  }
  function step() {
    F.steps++; F.epSteps++;
    const S = D.S;
    if (!S || !$('#story') || !$('#story').offsetParent && !$('#story').innerHTML) return newGame();
    if (D.C) return combatStep();
    const sc = RPG.scenes[S.scene];
    F.scenes[S.scene] = (F.scenes[S.scene] || 0) + 1;
    const txt = $('#story').innerText;
    if (/undefined|NaN|\[object|\{[a-zA-Z_]+\}|Missing scene/.test(txt)) issue('text', S.scene + ': ' + (txt.match(/.{0,40}(undefined|NaN|\[object|\{[a-zA-Z_]+\}|Missing scene).{0,40}/) || [''])[0]);
    if (sc && sc.ending) { F.endings[sc.ending] = (F.endings[sc.ending] || 0) + 1; return newGame(); }
    if (S.scene === 'gameover') { F.deaths++; return newGame(); }
    if (F.epSteps > 3000) { issue('long', 'episode stuck around ' + S.scene + ' act ' + S.act); return newGame(); }
    const btns = [...document.querySelectorAll('#story .choice[data-i]')].filter(b => !b.disabled);
    if (!btns.length) {
      // a non-story panel (shop/map) may be open: go back to the hub
      if (!document.querySelector('#story .text')) { D.go(S.scene); return; }
      issue('deadend', S.scene); return newGame();
    }
    const opts = btns.map(b => {
      const t = b.querySelector('.t').textContent, tag = (b.querySelector('.tag') || {}).textContent || '';
      const key = S.scene + '#' + t;
      let w = 1 / Math.pow(1 + (F.picked[key] || 0), 2);
      if (tag === 'trade') w *= 0.05;
      if (/rest/.test(tag)) w *= 0.3;
      return { b, t, tag, key, w };
    });
    let r = Math.random() * opts.reduce((a, o) => a + o.w, 0), o = opts[opts.length - 1];
    for (const x of opts) { r -= x.w; if (r <= 0) { o = x; break; } }
    F.picked[o.key] = (F.picked[o.key] || 0) + 1;
    if (o.tag === 'trade') { o.b.click(); D.go(S.scene); return; }
    if (/^Set out for somewhere else/.test(o.t)) {
      const reg = RPG.regions[S.region];
      const links = Object.keys(reg.links || {}).filter(id => S.regions.includes(id) && D.test(RPG.regions[id].open));
      if (!links.length) { issue('travel', 'no links from ' + S.region); return; }
      D.travel(links[Math.floor(Math.random() * links.length)]); return;
    }
    o.b.click();
  }
  window.fuzz = n => { const t0 = performance.now(); for (let i = 0; i < n; i++) { try { step(); } catch (e) { F.errs.push('THROW ' + (D.S && D.S.scene) + ': ' + e.message); try { newGame(); } catch (e2) { } } } return { ms: Math.round(performance.now() - t0), steps: F.steps, episodes: F.episodes, scenesSeen: Object.keys(F.scenes).length, total: Object.keys(RPG.scenes).length, endings: F.endings, deaths: F.deaths, issues: F.issues.slice(0, 40), errs: [...new Set(F.errs)].slice(0, 20) }; };
  window.unseen = () => Object.keys(RPG.scenes).filter(id => !F.scenes[id]);
})();
'loaded'
