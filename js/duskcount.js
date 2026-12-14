/* Dusk count minigame (Acts I-III): tenor = 10, treble = 1, echo = 0; each stroke also shows as a ripple.
   Act I in order (no echo on the first try); Act II shuffled with echoes; Act III faster with more echoes.
   State: S.pendingCount {n, prev, day} (set by engine advanceDay), S.flags.count_streak / count_true / count_tries. */
(function () {
  'use strict';
  const R = window.RPG; if (!R) return;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const fmt = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>');
  const rand = n => Math.floor(Math.random() * n);

  R.addItems({
    knot_cord: { name: 'Keeper\'s knot-cord', type: 'charm', slot: 'charm', focusMax: 2, bonus: { wits: 1, voice: 1 }, price: 0,
      desc: 'A cord with a knot for every dusk you counted true. Ysolde would call it vanity. She would wear it anyway.' },
  });

  let st = null; // { day, phase: ask|play|answer|done, seq, i, timer, result }

  function plan(S) {
    const n = S.pendingCount.n, act = S.act, tries = S.flags.count_tries || 0;
    const seq = [].concat(Array(Math.floor(n / 10)).fill('t'), Array(n % 10).fill('o'));
    if (act >= 2) for (let i = seq.length - 1; i > 0; i--) { const j = rand(i + 1); [seq[i], seq[j]] = [seq[j], seq[i]]; }
    const echoes = act === 1 ? (tries === 0 ? 0 : rand(2)) : act === 2 ? 1 + rand(2) : 2 + rand(3);
    for (let k = 0; k < echoes; k++) seq.splice(1 + rand(seq.length), 0, 'e');
    const gap = act === 1 ? [1250, 1650] : act === 2 ? [950, 1350] : [700, 1100];
    return { seq, gap };
  }

  function box(S) {
    const p = S.pendingCount;
    if (!st || st.day !== p.day) st = { day: p.day, phase: 'ask' };
    let h = `<div class="dusk" id="duskbox"><div class="dhead">Dusk · the count</div>`;
    const key = `<div class="key"><span><i class="kt"></i>tenor: ten</span><span><i class="ko"></i>treble: one</span><span><i class="ke"></i>echo: count nothing</span></div>`;
    if (st.phase === 'ask') {
      h += `<p>${S.act === 3 ? 'Down here the bells are close enough to feel in your teeth.' : 'The light goes, and under the water the bells begin.'} Ysolde's way: the deep <b>tenor</b> rings once for every ten, the high <b>treble</b> once for every one. An <b>echo</b> rings faint, with no strike. Never count an echo.</p>${key}`;
      h += `<div class="dbtns"><button class="btn hot" data-dc="listen">Listen and count</button><button class="btn" data-dc="skip">Take the tally from memory</button><button class="btn" data-dc="never">Stop asking at dusk</button></div>`;
    } else if (st.phase === 'play') {
      h += key + `<div class="dwater" id="dwater"></div><p class="mini">Listening… keep your own count.</p>`;
    } else if (st.phase === 'answer') {
      h += `<div class="dwater" id="dwater"></div><p>The last stroke fades. How many bells?</p><div class="dbtns"><input id="dval" type="number" min="0" max="77" inputmode="numeric" aria-label="Your count"><button class="btn hot" data-dc="give">Give the count</button></div>`;
    } else {
      h += st.result.map(r => `<p class="${r[0]}">${fmt(r[1])}</p>`).join('') + `<div class="dbtns"><button class="btn hot" data-dc="close">Go on</button></div>`;
    }
    return h + '</div>';
  }

  function ripple(kind) {
    const w = document.getElementById('dwater'); if (!w) return;
    const x = 12 + Math.random() * 76, y = 45 + Math.random() * 35;
    const r = document.createElement('span'); r.className = 'dring ' + kind; r.style.left = x + '%'; r.style.top = y + '%'; w.appendChild(r);
    if (kind === 't') { const r2 = r.cloneNode(); r2.style.animationDelay = '.35s'; w.appendChild(r2); setTimeout(() => r2.remove(), 3200); }
    if (kind !== 'e') { const s = document.createElement('span'); s.className = 'dspark'; s.style.left = x + '%'; s.style.top = y + '%'; w.appendChild(s); setTimeout(() => s.remove(), 600); }
    setTimeout(() => r.remove(), 3600);
    if (R.sound && R.sound.strike) R.sound.strike(kind);
  }

  function play() {
    const S = R.api.S; const pl = plan(S);
    st.phase = 'play'; st.seq = pl.seq; st.i = 0;
    S.flags.count_tries = (S.flags.count_tries || 0) + 1;
    R.api.refresh();
    const step = () => {
      if (!st || st.phase !== 'play') return;
      if (st.i >= st.seq.length) { st.timer = setTimeout(() => { st.phase = 'answer'; R.api.refresh(); }, 2200); return; }
      const k = st.seq[st.i++]; ripple(k);
      const [a, b] = pl.gap; st.timer = setTimeout(step, (k === 't' ? 300 : 0) + a + Math.random() * (b - a));
    };
    st.timer = setTimeout(step, 1400);
  }

  function voiceFor(S, ok, guess, n) {
    const with_ = S.party.filter(id => S.comp[id] && !S.comp[id].dead && !S.comp[id].atGate && S.flags.absent !== id);
    if (!with_.length) return null;
    const id = with_[rand(with_.length)];
    const L = {
      wren: ok ? ['Wren: "Show-off."', 'Wren: "Same as me. I mean it. I got the same. Shut up."'] : ['Wren: "Don\'t look at me, love, I stopped at the first tenor."', 'Wren: "Close enough for the quay."'],
      mosk: ok ? ['Mosk ties one knot in his cord and shows it you. That is all the praise there is.', 'Mosk: "Aye. That\'s it."'] : ['Mosk: "Ye counted the echo." He doesn\'t say it unkindly.', 'Mosk says nothing, which is worse.'],
      pell: ok ? ['Pell: "Bells forgive me, I lost count at forty. You didn\'t."', 'Pell writes the number in her little book, under your name.'] : ['Pell: "The trebles run together, don\'t they? It took me years."', 'Pell: "Don\'t worry. The bells don\'t mind being miscounted. Only we do."'],
    }[id];
    return L ? L[rand(L.length)] : null;
  }

  function judge(guess) {
    const S = R.api.S, p = S.pendingCount, n = p.n, ok = guess === n;
    const res = [];
    if (ok) {
      S.flags.count_streak = (S.flags.count_streak || 0) + 1; S.flags.count_true = (S.flags.count_true || 0) + 1;
      const ys = S.flags.ysolde_state;
      res.push(['good', `**${n}.** ` + (ys === 'lost' ? 'Nobody checks your count now. You check it anyway, against her book, and it is right.' : ys === 'lucid' || S.flags.found_ysolde ? 'Ysolde never says well done. She would nod. The nod is the well done.' : 'True. You write it in the tally-book in your best hand.')]);
      R.api.run('xp:' + (10 + 5 * S.act));
      if (S.flags.count_streak >= 3 && !S.flags.got_knot_cord) { S.flags.got_knot_cord = true; R.api.run(['give:knot_cord', 'log:Counted three dusks true in a row.']); res.push(['good', 'Three dusks true in a row. You knot a cord to remember them by. (*Keeper\'s knot-cord* added to your pack.)']); }
      else if (S.flags.count_streak > 1) res.push(['mini', `${S.flags.count_streak} dusks true in a row.`]);
    } else {
      S.flags.count_streak = 0;
      const why = guess > n ? 'Too many. You counted an echo, or heard a ten as a one.' : 'Too few. A stroke slipped past you, or a tenor sounded like a treble.';
      res.push(['bad', `You make it ${guess}. The tally makes it **${n}**. ${why}`]);
    }
    if (n < p.prev) res.push(['', `${p.prev - n === 1 ? 'One more bell' : (p.prev - n) + ' more bells'} silent since the last count.`]);
    const v = voiceFor(S, ok, guess, n); if (v) res.push(['', v]);
    R.api.chronicle(`You counted the dusk yourself${ok ? ', and counted true' : ''}: ${n}.`);
    st.phase = 'done'; st.result = res;
    R.api.refresh();
  }

  function finish(msg) {
    const S = R.api.S; const n = S.pendingCount && S.pendingCount.n;
    if (st && st.timer) clearTimeout(st.timer);
    S.pendingCount = null; st = null;
    if (msg) R.api.note('check', msg.replace('{n}', n));
    R.api.refresh();
  }

  function bind(el) {
    const b = el.querySelector('#duskbox'); if (!b) return;
    b.querySelectorAll('[data-dc]').forEach(x => x.onclick = () => {
      const a = x.dataset.dc;
      if (a === 'listen') play();
      else if (a === 'skip') finish('You take the tally from memory: {n}.');
      else if (a === 'never') { R.api.S.flags.no_dusk_count = true; finish('You take the tally from memory: {n}. (You will not be asked at dusk again; a hub can turn it back on.)'); }
      else if (a === 'give') { const v = parseInt(b.querySelector('#dval').value, 10); if (v >= 0 && v <= 99) judge(v); }
      else if (a === 'close') finish();
    });
    const inp = b.querySelector('#dval');
    if (inp) { inp.focus(); inp.onkeydown = e => { if (e.key === 'Enter') { const v = parseInt(inp.value, 10); if (v >= 0 && v <= 99) judge(v); } }; }
  }

  R.duskCount = { box, bind, get state() { return st; } };
})();
