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
