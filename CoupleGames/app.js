/* Couple Games — shell: Our Oasis home, the rooms, Settings, first-run names. Games register in GAMES; one without a module is shown as "Soon". */
(function () {
  'use strict';
  var K = CoupleKit; K.lock();
  window.addEventListener('error', function (e) { K.set('lasterr', String(e.message || e).slice(0, 160)); });
  window.addEventListener('unhandledrejection', function (e) { K.set('lasterr', String((e.reason && e.reason.message) || e.reason || '').slice(0, 160)); });

  var ROOMS = [
    { id: 'hearth', title: 'Hearth', sub: 'Get to know each other' },
    { id: 'watch', title: 'Watch', sub: 'Win or lose together' },
    { id: 'roam', title: 'Roam', sub: 'Eyes up, phone down' },
    { id: 'duel', title: 'Duel', sub: 'A friendly rivalry. Winner claims a favour' }
  ];
  var GAMES = [
    { id: 'spinner', m: 0, room: 'hearth', title: 'The Spinner', blurb: 'Flick the wheel. Land on a question.', mod: 'CoupleSpinner' },
    { id: 'mindmeld', m: 4, room: 'hearth', title: 'Mind Meld', blurb: 'Guess each other in secret, then reveal together.', mod: 'CoupleMindMeld' },
    { id: 'samepage', m: 3, room: 'hearth', title: 'Same Page', blurb: 'Slide at the same moment. Talk about the gap.', mod: 'CouplePage' },
    { id: 'pray', m: 5, room: 'hearth', title: 'Pray Together', blurb: 'A short evening: thanks, a burden each, a blessing.', mod: 'CouplePray' },
    { id: 'haul', m: 2, room: 'watch', title: 'Haul', blurb: 'Carry a sofa up the stairs. One end each. Pivot!', mod: 'CoupleHaul' },
    { id: 'oasiswatch', m: 4, room: 'watch', title: 'Oasis Watch', blurb: 'Hold the oasis against the horde, a gun each.', mod: 'CoupleWatch' },
    { id: 'heartbeat', m: 1, room: 'watch', title: 'Heartbeat', blurb: 'Hold, drift together, let go on the same beat.', mod: 'CoupleHeartbeat' },
    { id: 'callitout', m: 3, room: 'watch', title: 'Call It Out', blurb: 'Your screen runs their controls. Shout it.', mod: 'CoupleCall' },
    { id: 'stage', m: 2, room: 'roam', title: 'Stage', blurb: 'The phone is the director. You do the acting.', mod: 'CoupleStage' },
    { id: 'tilt', m: 2, room: 'roam', title: 'Tilt Together', blurb: 'Hold the phone between you and steer as one.', mod: 'CoupleTilt' },
    { id: 'connect4', m: 3, room: 'duel', title: 'Connect Four', blurb: 'Drop discs. Four in a row wins.', mod: 'CoupleConnect' },
    { id: 'memory', m: 3, room: 'duel', title: 'Memory Cards', blurb: 'Flip pairs, or beat the clock together.', mod: 'CoupleMemory' },
    { id: 'slap', m: 2, room: 'duel', title: 'Hand Slap', blurb: 'Slap the hand. Miss, and you swap.', mod: 'CoupleSlap' },
    { id: 'blackjack', m: 3, room: 'duel', title: 'Blackjack', blurb: 'Two of you against the dealer, chips only.', mod: 'CoupleBlackjack' },
    { id: 'hockey', m: 2, room: 'duel', title: 'Air Hockey', blurb: 'A thumb each. Flick, bank, score.', mod: 'CoupleHockey' },
    { id: 'darts', m: 4, room: 'duel', title: 'Darts', blurb: 'Count down to zero, or around the clock.', mod: 'CoupleDarts' },
    { id: 'race', m: 1, room: 'duel', title: 'Car Race', blurb: 'Two lanes, one finish line, oil slicks.', mod: 'CoupleRace' },
    { id: 'cannon', m: 4, room: 'duel', title: 'Cannon Duel', blurb: 'Both fire at once. Shells, wind, wrecked ground.', mod: 'CoupleCannon' },
    { id: 'tanks', m: 3, room: 'duel', title: 'Tanks', blurb: 'Ricochets, walls and a duel in the maze.', mod: 'CoupleTanks' },
    { id: 'fight', m: 3, room: 'duel', title: 'Street Fight', blurb: 'Punch, kick, block, fireball.', mod: 'CoupleFight' }
  ];
  var app = document.getElementById('app'), oasis = null, homeEl = null, last = K.get('lastgame', '');

  function ready() { return GAMES.filter(function (g) { return g.mod && window[g.mod]; }); }
  function open(g) {
    if (!g.mod || !window[g.mod]) { K.toast(g.title + ' is still being built'); return; }
    K.set('lastgame', g.id); last = g.id; K.unlock();
    K.openGame(window[g.mod], function () { refresh(); });
  }

  function evenings(s) { var e = K.evenings(s); return e ? e + (e === 1 ? ' evening' : ' evenings') + ' together' : 'A place for the two of you'; }
  function refresh() { var s = K.stats(); if (!homeEl) return; homeEl.querySelector('.hero-t p').textContent = evenings(s) + (s.talked ? ' · ' + s.talked + ' talked through' : '') + (s.played ? ' · ' + s.played + ' won together' : ''); if (oasis) oasis.refresh(s); }

  function home() {
    app.innerHTML = ''; var s = K.stats(), nm = K.names();
    homeEl = K.el('div', 'screen'); app.appendChild(homeEl);
    var hero = K.el('div', 'hero'); hero.style.height = Math.round(Math.max(240, Math.min(360, window.innerHeight * 0.38))) + 'px';
    hero.appendChild(K.el('div', 'hero-t', '<h1>Our Oasis</h1><p></p>'));
    var gear = K.btn('gear', '⚙', settings); gear.setAttribute('aria-label', 'Settings'); hero.appendChild(gear);
    var mute = K.btn('gear', K.soundOn() ? '🔊' : '🔇', function () { var on = !K.soundOn(); K.set('sound', on); mute.textContent = on ? '🔊' : '🔇'; K.toast(on ? 'Sound on' : 'Quiet. No sound.'); if (!on && window.CoupleMusic) { try { CoupleMusic.fadeOut(0.5); } catch (e) {} } });
    mute.style.right = '3.6rem'; mute.style.fontSize = '1.05rem'; mute.setAttribute('aria-label', 'Sound on or off'); hero.appendChild(mute);
    homeEl.appendChild(hero);
    var sc = K.el('div', 'scroll'); homeEl.appendChild(sc);
    var go = K.btn('btn primary go', 'Something quick', function () {
      // waiting for the food: a short one, not the one you played last
      var r = ready().filter(function (g) { return g.id !== last && g.m && g.m <= 3; }); if (!r.length) r = ready(); open(r[K.ri(0, r.length - 1)]);
    });
    sc.appendChild(go);
    ROOMS.forEach(function (r) {
      sc.appendChild(K.el('div', 'room-t', '<h2>' + r.title + '</h2><span>' + r.sub + '</span>'));
      var grid = K.el('div', 'tiles');
      GAMES.filter(function (g) { return g.room === r.id; }).forEach(function (g) {
        var live = g.mod && window[g.mod], t = K.btn('tile' + (live ? '' : ' soon'), '<b>' + g.title + '</b><span>' + g.blurb + '</span>' + (live ? '<i class="mins">' + (g.m ? 'about ' + g.m + ' min' : 'as long as you like') + '</i>' : '<em>Soon</em>'), function () { open(g); });
        grid.appendChild(t);
      });
      sc.appendChild(grid);
    });
    sc.appendChild(K.el('div', 'small', '<p style="text-align:center;margin:2rem 0 0">Nothing here counts against either of you.</p>'));
    oasis = CoupleOasis.mount(hero, s); refresh();
  }

  // ---------- settings ----------
  function settings() {
    var ov = K.el('div', 'overlay'), bar = K.el('div', 'gbar'), sc = K.el('div', 'scroll sheet'), nm = K.names();
    bar.appendChild(K.btn('', '‹ Back', function () { ov.remove(); home(); })); ov.appendChild(bar); ov.appendChild(sc); document.body.appendChild(ov);
    function seg(cur, opts, set) {
      var d = K.el('div', 'seg'); opts.forEach(function (o) { var b = K.btn(cur === o[0] ? 'on' : '', o[1], function () { set(o[0]); [].forEach.call(d.children, function (x) { x.classList.remove('on'); }); b.classList.add('on'); }); d.appendChild(b); }); return d;
    }
    sc.appendChild(K.el('h2', '', 'Settings'));
    sc.appendChild(K.el('div', 'label', 'The two of you'));
    ['a', 'b'].forEach(function (k) {
      var f = K.el('div', 'field', '<span class="dot ' + k + '" style="width:1em;height:1em"></span>'), i = document.createElement('input'); i.type = 'text'; i.maxLength = 14; i.value = nm[k].name; i.setAttribute('autocomplete', 'off'); i.setAttribute('autocapitalize', 'words'); i.setAttribute('aria-label', k === 'a' ? 'First name' : 'Second name');
      i.addEventListener('change', function () { var n = K.get('names', null) || {}; n[k] = i.value.trim() || (k === 'a' ? 'Rose' : 'Sky'); K.set('names', n); });
      f.appendChild(i); sc.appendChild(f);
    });
    sc.appendChild(K.el('div', 'label', 'Sound'));
    var r1 = K.el('div', 'row', '<b>Ticks and bells</b>'); r1.appendChild(seg(K.soundOn() ? 'on' : 'off', [['on', 'On'], ['off', 'Off']], function (v) { K.set('sound', v === 'on'); })); sc.appendChild(r1);
    var r2 = K.el('div', 'row', '<b>Music</b>'); r2.appendChild(seg(K.get('music', 'action'), [['off', 'Off'], ['action', 'Action games'], ['always', 'Always']], function (v) { K.set('music', v); })); sc.appendChild(r2);
    sc.appendChild(K.el('div', 'small', '<p>Conversation games stay quiet unless you choose Always. On an iPhone the ringer switch must be on for sound.</p>'));
    sc.appendChild(K.el('div', 'label', 'Turn-taking games'));
    var r3 = K.el('div', 'row', '<b>Turn the screen</b>'); r3.appendChild(seg(K.get('flip', true) !== false ? 'on' : 'off', [['on', 'On'], ['off', 'Off']], function (v) { K.set('flip', v === 'on'); })); sc.appendChild(r3);
    sc.appendChild(K.el('div', 'small', '<p>In Darts, Connect Four, Memory Cards (taking turns) and the Spinner, the screen turns to face whoever is up, so you never have to pick the phone up and spin it. ' + 'Rose faces the far side of the table, Sky the near side.</p>'));
    sc.appendChild(K.el('div', 'label', 'Question content'));
    var fbox = K.el('div', 'flagbox'); sc.appendChild(fbox);
    function paintFlags() {
      var l = K.flags.list(); fbox.innerHTML = '';
      fbox.appendChild(K.el('div', 'small', '<p>Tap ⚐ at the top of any question game to flag the question on screen. Flags are remembered. Copy them here and paste them wherever you refine the content.</p>'));
      var cp = K.btn('btn primary', l.length ? 'Copy ' + l.length + ' flagged' : 'Nothing flagged yet', function () { var txt = K.flags.text(); K.flags.copy(txt).then(function (ok) { if (ok) { cp.textContent = 'Copied ' + l.length + ' ✓'; setTimeout(paintFlags, 2500); return; } cp.textContent = 'Couldn’t copy automatically. Select the text below and copy it'; var ta = document.createElement('textarea'); ta.value = txt; ta.readOnly = true; ta.rows = 8; ta.style.cssText = 'width:100%;margin:.4rem 0;border-radius:10px;background:#0f1324;color:#EDE8DC;border:1px solid var(--border);padding:.5rem;font-size:.8rem'; fbox.insertBefore(ta, cp.nextSibling); ta.focus(); ta.select(); }); });
      cp.disabled = !l.length; cp.style.cssText = 'width:100%;margin:.2rem 0 .6rem'; fbox.appendChild(cp);
      if (l.length) {
        var ul = K.el('div', 'flaglist'); l.forEach(function (x) { var r = K.el('div', 'flagrow', '<div><small>' + esc(x.g) + (x.n ? ' · ' + esc(x.n) : '') + '</small><span>' + esc(x.t) + '</span></div>'); var rm = K.btn('', '✕', function () { K.flags.remove(x.id); paintFlags(); }); rm.setAttribute('aria-label', 'Remove flag'); r.appendChild(rm); ul.appendChild(r); }); fbox.appendChild(ul);
        var clr = K.btn('btn ghost', 'Clear all flags', function () { if (clr._armed) { K.flags.clear(); paintFlags(); return; } clr._armed = true; clr.textContent = 'Tap again to clear ' + l.length + ' flags'; setTimeout(function () { clr._armed = false; clr.textContent = 'Clear all flags'; }, 3500); }); clr.style.cssText = 'width:100%;margin-top:.5rem'; fbox.appendChild(clr);
      }
    }
    function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
    paintFlags();
    sc.appendChild(K.el('div', 'label', 'This app'));
    var d = K.el('div', 'diag'); sc.appendChild(d);
    function diag(v) {
      var bad = K.audit(document.body).filter(function (e) { return !ov.contains(e) || true; }).length, s = K.stats();
      d.innerHTML = 'version ' + v + '<br>selection lock: ' + (bad ? bad + ' selectable element(s)' : 'on, nothing selectable') + '<br>audio: ' + K.audioState() + '<br>questions seen: ' + (K.get('spin.seen', []).length) +
        '<br>talked through: ' + s.talked + ' · spins: ' + s.spins + ' · evenings: ' + K.evenings(s) + '<br>last error: ' + (K.get('lasterr', '') || 'none');
    }
    function ver() { var r = K.version.running; return r == null ? 'unknown' : 'v' + r; }
    diag(ver()); K.version.ready.then(function () { diag(ver()); });
    var chk = K.btn('btn', 'Check for a new version', function () {
      chk.textContent = 'Checking…';
      checkNow().then(function (v) {
        if (v == null) chk.textContent = 'Couldn’t reach the server. Try again online';
        else if (v !== K.version.running) { chk.textContent = 'Version v' + v + ' is ready'; showUpd(); }
        else chk.textContent = 'You have the latest (v' + v + ')';
        setTimeout(function () { chk.textContent = 'Check for a new version'; }, 4000);
      });
    });
    chk.style.cssText = 'margin-top:.9rem;width:100%'; sc.appendChild(chk);
    var rl = K.btn('btn ghost', 'Reload the app', K.reload); rl.style.cssText = 'margin-top:.5rem;width:100%'; sc.appendChild(rl);
    var reset = K.btn('btn ghost', 'Start the oasis over', function () {
      if (reset._armed) { K.reset(); ov.remove(); home(); return; } reset._armed = true; reset.textContent = 'Tap again to erase the oasis and your names'; setTimeout(function () { reset._armed = false; reset.textContent = 'Start the oasis over'; }, 4000);
    });
    reset.style.cssText = 'margin-top:1.4rem;width:100%'; sc.appendChild(reset);
  }

  // ---------- first run: who is who ----------
  function names() {
    var ov = K.el('div', 'overlay'), sc = K.el('div', 'scroll sheet'); ov.appendChild(sc); document.body.appendChild(ov); sc.style.paddingTop = 'calc(var(--top) + 2.2rem)';
    sc.appendChild(K.el('h2', '', 'Who’s playing?'));
    sc.appendChild(K.el('p', 'small', 'Rose and Sky are the two colours of you, in every game. Give them names, or keep them.'));
    var ins = {}; ['a', 'b'].forEach(function (k) {
      var f = K.el('div', 'field', '<span class="dot ' + k + '" style="width:1em;height:1em"></span>'), i = document.createElement('input'); i.type = 'text'; i.maxLength = 14; i.placeholder = k === 'a' ? 'Rose' : 'Sky'; i.setAttribute('autocomplete', 'off'); i.setAttribute('autocapitalize', 'words'); i.setAttribute('aria-label', k === 'a' ? 'First name' : 'Second name');
      ins[k] = i; f.appendChild(i); sc.appendChild(f);
    });
    var done = K.btn('btn primary go', 'Enter the oasis', function () { K.set('names', { a: ins.a.value.trim() || 'Rose', b: ins.b.value.trim() || 'Sky' }); K.set('named', true); ov.remove(); home(); });
    done.style.marginTop = '1.6rem'; sc.appendChild(done);
  }

  // ---------- a new version is ready ----------
  var updBar = K.el('div', 'updbar', '<span>A new version is ready.</span>'); updBar.appendChild(K.btn('', 'Reload', K.reload)); document.body.appendChild(updBar);
  function showUpd() { updBar.classList.add('show'); }
  var checkNow = K.watchUpdates(showUpd);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(function (reg) { try { reg.update(); } catch (e) {} }).catch(function () {});
  home(); if (!K.get('named', false)) names();
})();
