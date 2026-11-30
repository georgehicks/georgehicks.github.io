/* Couple Games — tests. Open tests.html. Content tests keep the writing honest; lock tests keep text from ever being selectable. */
(function () {
  var out = document.getElementById('out'), fails = 0;
  function t(name, ok, why) { if (!ok) fails++; var d = document.createElement('div'); d.className = ok ? 'ok' : 'no'; d.textContent = (ok ? 'PASS  ' : 'FAIL  ') + name + (ok ? '' : '  —  ' + (why || '')); out.appendChild(d); }

  // ---------- content ----------
  var S = CoupleContent.SPIN, ids = S.map(function (w) { return w.id; }), all = [];
  t('twelve wedges', S.length === 12, S.length);
  t('wheel order lists every wedge once', CoupleContent.SPIN_ORDER.length === 12 && CoupleContent.SPIN_ORDER.slice().sort().join() === ids.slice().sort().join());
  t('wedge hues are unique', new Set(S.map(function (w) { return w.hue; })).size === S.length);
  S.forEach(function (w) {
    var pools = w.pool ? { pool: w.pool } : w.rungs;
    if (w.pool) t(w.id + ': pool has 20+ cards', w.pool.length >= 20, w.pool.length);
    else ['L', 'C', 'D'].forEach(function (r) { t(w.id + ' ' + r + ': 6+ cards', (w.rungs[r] || []).length >= 6, (w.rungs[r] || []).length); });
    Object.keys(pools).forEach(function (k) { pools[k].forEach(function (q) { all.push(q); }); });
  });
  var seen = {}, dups = []; all.forEach(function (q) { var k = q.toLowerCase(); if (seen[k]) dups.push(q); seen[k] = 1; });
  t('no duplicate cards (' + all.length + ' cards)', !dups.length, dups.join(' | '));
  var long = all.filter(function (q) { return q.length > 175; }); t('every card fits a phone card (175 chars)', !long.length, long.join(' | '));
  var short = all.filter(function (q) { return q.length < 24; }); t('no card is a fragment', !short.length, short.join(' | '));
  var plain = all.filter(function (q) { return /[“”"]/.test(q) || /  /.test(q); }); t('no straight quotes or double spaces', !plain.length, plain.join(' | '));
  var yes = all.filter(function (q) { return /^(Do|Are|Is|Have|Has|Would|Can|Did|Will) you\b/.test(q); }); t('no plain yes/no openers', !yes.length, yes.join(' | '));

  // ---------- Mind Meld ----------
  var M = CoupleContent.MIND || [], mh = {}, mdup = [], mbad = [], mlong = [], mtok = [];
  M.forEach(function (c) {
    var k = c.q.toLowerCase(); if (mh[k]) mdup.push(c.q); mh[k] = 1;
    if (!c.o || c.o.length !== 4 || new Set(c.o).size !== 4) mbad.push(c.q);
    if (c.q.length > 120 || c.o.some(function (o) { return o.length > 40; })) mlong.push(c.q);
    var left = c.q.replace(/\{(S’s|S|is|has|does|es|s|their|they)\}/g, ''); if (/[{}]/.test(left) || /\{/.test(c.o.join(''))) mtok.push(c.q);
  });
  t('Mind Meld: 100+ prompts (' + M.length + ')', M.length >= 100, M.length);
  t('Mind Meld: no duplicate prompts', !mdup.length, mdup.join(' | '));
  t('Mind Meld: every prompt has four different options', !mbad.length, mbad.join(' | '));
  t('Mind Meld: prompts and options fit half a phone', !mlong.length, mlong.join(' | '));
  t('Mind Meld: only known grammar tokens', !mtok.length, mtok.join(' | '));
  var odd = M.filter(function (c) { return /you (is|has|does|wakes|reaches)\b/i.test(c.q.replace(/\{S\}/g, 'you').replace(/\{is\}/g, 'are').replace(/\{has\}/g, 'have').replace(/\{does\}/g, 'do')); });
  t('Mind Meld: second-person grammar reads right', !odd.length, odd.map(function (c) { return c.q; }).join(' | '));

  // ---------- Same Page ----------
  var SP = CoupleContent.PAGE || [], spd = SP.filter(function (q, i) { return SP.indexOf(q) !== i; }), spl = SP.filter(function (q) { return q.length > 80 || !/^I\b|^We\b|^Our\b/.test(q); });
  t('Same Page: 60+ statements (' + SP.length + ')', SP.length >= 60, SP.length);
  t('Same Page: no duplicates', !spd.length, spd.join(' | '));
  t('Same Page: first-person, short enough', !spl.length, spl.join(' | '));

  // ---------- Stage ----------
  var ST = CoupleContent.STAGE || [], SN = CoupleContent.STAGE_NOTES || [], std = ST.filter(function (x, i) { return ST.findIndex(function (y) { return y.t === x.t; }) !== i; });
  t('Stage: 45+ scenes (' + ST.length + ')', ST.length >= 45, ST.length);
  t('Stage: no duplicate titles', !std.length, std.map(function (x) { return x.t; }).join(' | '));
  t('Stage: every scene has both parts, not too long for half a screen', ST.every(function (x) { return x.a && x.b && x.a.length < 190 && x.b.length < 190; }), ST.filter(function (x) { return !(x.a && x.b && x.a.length < 190 && x.b.length < 190); }).map(function (x) { return x.t; }).join(' | '));
  t('Stage: 20+ director’s notes', SN.length >= 20, SN.length);

  // ---------- Haul ----------
  if (window.CoupleHaul) CoupleHaul.levels.forEach(function (lv, i) { var r = CoupleHaul.check(i, false, 2); t('Haul: ' + lv.title + ' is solvable with 2 units of clearance on every side', r.ok, r.why); });

  // ---------- Duel room: pure logic ----------
  if (window.CoupleDarts) { var R = 100, ds = function (dx, dy) { return CoupleDarts.score(dx, dy, R); };
    t('Darts: bullseye 50, outer bull 25', ds(0, 0).pts === 50 && ds(7, 0).pts === 25);
    t('Darts: top is 20, with treble and double rings', ds(0, -80).label === '20' && ds(0, -60).label === 'Treble 20' && ds(0, -97).label === 'Double 20');
    t('Darts: 6 on the right, 3 at the bottom, 11 on the left, 20 flanked by 1 and 5', ds(80, 0).label === '6' && ds(0, 80).label === '3' && ds(-80, 0).label === '11' && ds(25, -76).label === '1' && ds(-25, -76).label === '5');
    t('Darts: off the board is a miss', ds(120, 0).pts === 0); }
  if (window.CoupleJenga) { var J = CoupleJenga, full = [[1, 1, 1], [1, 1, 1], [1, 1, 1], [1, 1, 1]].map(function (r) { return r.map(Boolean); }), withBase = function (row) { return [row].concat(full.slice(1)); };
    t('Block Tower: a full tower is stable', J.minMargin(full) > 1);
    t('Block Tower: a row of only the middle block holds', J.minMargin(withBase([false, true, false])) >= 0);
    t('Block Tower: a row of only an edge block cannot hold', J.minMargin(withBase([true, false, false])) < 0);
    t('Block Tower: an emptied row cannot hold', J.minMargin(withBase([false, false, false])) < 0);
    t('Block Tower: the top row is never pullable', !J.pullable(full, 3) && J.pullable(full, 2)); }
  t('Favours: every one reads with a name and has no stray braces', CoupleKit.FAVOURS.length >= 20 && CoupleKit.FAVOURS.every(function (f) { return !/[{}]/.test(f.replace(/\{W\}/g, '')); }));

  // ---------- the selection lock ----------
  var sc = document.getElementById('scratch'); sc.innerHTML = '<div><p>text</p><button>b</button><h2>h</h2><span>s</span><canvas></canvas><img alt=""></div><input type="text">';
  var bad = CoupleKit.audit(sc); t('every element is user-select:none (inputs excepted)', !bad.length, bad.map(function (e) { return e.tagName; }).join());
  var inp = getComputedStyle(sc.querySelector('input')); t('name inputs can still be typed in', (inp.userSelect || inp.webkitUserSelect) !== 'none');
  CoupleKit.lock(); var p = sc.querySelector('p'), rg = document.createRange(); rg.selectNodeContents(p); var sel = getSelection(); sel.removeAllRanges(); sel.addRange(rg);
  setTimeout(function () {
    t('a forced selection is cleared', getSelection().toString().length === 0, getSelection().toString());
    var e = new Event('selectstart', { bubbles: true, cancelable: true }); p.dispatchEvent(e); t('selectstart is refused', e.defaultPrevented);
    var c = new Event('contextmenu', { bubbles: true, cancelable: true }); p.dispatchEvent(c); t('contextmenu (long-press callout) is refused', c.defaultPrevented);
    var d = new Event('dragstart', { bubbles: true, cancelable: true }); p.dispatchEvent(d); t('dragstart is refused', d.defaultPrevented);
    var h = document.createElement('h3'); h.textContent = fails ? fails + ' FAILED' : 'All passed'; h.className = fails ? 'no' : 'ok'; out.insertBefore(h, out.firstChild.nextSibling);
    document.title = fails ? 'FAIL ' + fails : 'PASS';
  }, 150);
})();
