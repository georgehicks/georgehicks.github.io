// MicroDrills engine: home, set sheet, card player, recall check, spacing. Content lives in decks/*.js.
(() => {
  'use strict';
  const K = { progress: 'microdrills.progress', settings: 'microdrills.settings', resume: 'microdrills.resume' };
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { toast('Could not save on this device'); } };

  let progress = load(K.progress, {});
  const settings = Object.assign({ max: 60, topic: 'all' }, load(K.settings, {}));
  const topicOf = id => TOPICS.find(t => t.id === id);
  const setOf = id => SETS.find(s => s.id === id);

  /* ---------- spacing ---------- */
  const dayNum = d => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  const today = () => dayNum(new Date());
  function status(id) {
    const p = progress[id];
    if (!p) return { kind: 'new', label: 'New' };
    const left = p.due - today();
    if (left <= 0) return { kind: 'due', label: 'Due', left };
    return { kind: 'rest', label: left === 1 ? 'Tomorrow' : `In ${left}d`, left };
  }
  const STEPS = [1, 3, 7, 14, 30];
  const choices = () => [...STEPS.filter(d => d < settings.max), settings.max];
  // the interval to recommend: a weak check comes back soon, a clean one stretches the last gap
  function suggest(score, prev) {
    let want;
    if (score == null) want = 3;
    else if (score < 0.6) want = 1;
    else if (score < 1) want = Math.max(3, Math.min(prev || 3, 7));
    else want = prev ? prev * 2.5 : 7;
    const c = choices();
    return c.reduce((best, d) => Math.abs(d - want) < Math.abs(best - want) ? d : best, c[0]);
  }
  function record(id, days, how, score) {
    const before = progress[id] ? JSON.parse(JSON.stringify(progress[id])) : null;
    const p = progress[id] || { history: [] };
    p.due = today() + days; p.interval = days;
    if (score != null) p.score = score;
    p.history = [...(p.history || []), { d: today(), how, days, score }].slice(-20);
    progress[id] = p;
    save(K.progress, progress);
    return () => { if (before) progress[id] = before; else delete progress[id]; save(K.progress, progress); };
  }

  /* ---------- toast & sheet ---------- */
  let toastTimer;
  function toast(msg, undo) {
    const el = $('#toast');
    el.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button>Undo</button>' : ''}`;
    el.classList.add('on');
    if (undo) $('button', el).onclick = () => { undo(); el.classList.remove('on'); home(); };
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('on'), undo ? 6000 : 2600);
  }
  function openSheet(html, accent) {
    const w = $('#sheet');
    w.style.setProperty('--ac', accent || '#a78bfa');
    $('.panel', w).innerHTML = '<div class="grab"></div>' + html;
    $('.panel', w).scrollTop = 0;
    w.classList.add('on');
  }
  const closeSheet = () => $('#sheet').classList.remove('on');

  function good(id) {
    const undo = record(id, settings.max, 'good');
    closeSheet(); home();
    toast(`Good. Resting ${settings.max} days`, undo);
  }

  /* ---------- home ---------- */
  function ring(id, color) {
    const p = progress[id], st = status(id);
    const frac = st.kind === 'rest' ? Math.min(1, st.left / Math.max(1, p.interval)) : 0;
    const mid = st.kind === 'rest' ? '✓' : st.kind === 'due' ? '↻' : '';
    return `<svg class="ring" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="none" stroke="#2a3049" stroke-width="4"/>`
      + (frac ? `<circle cx="20" cy="20" r="16" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" pathLength="100" stroke-dasharray="${Math.max(4, frac * 100)} 100" transform="rotate(-90 20 20)"/>` : '')
      + (st.kind === 'due' ? `<circle cx="20" cy="20" r="16" fill="none" stroke="${color}" stroke-width="4" stroke-dasharray="4 6"/>` : '')
      + (st.kind === 'new' ? `<circle cx="20" cy="20" r="5" fill="${color}"/>` : `<text x="20" y="25" text-anchor="middle" fill="${color}" font-size="15" font-weight="800">${mid}</text>`)
      + '</svg>';
  }

  function queue(list) {
    const due = list.filter(s => status(s.id).kind === 'due').sort((a, b) => progress[a.id].due - progress[b.id].due);
    return [...due, ...list.filter(s => status(s.id).kind === 'new')];
  }

  function home() {
    $('#player').classList.remove('on');
    const shown = settings.topic === 'all' ? SETS : SETS.filter(s => s.topic === settings.topic);
    const q = queue(shown), next = q[0];
    const resting = SETS.filter(s => status(s.id).kind === 'rest').length;
    const resume = load(K.resume, null);
    let hero;
    if (next) {
      const t = topicOf(next.topic), st = status(next.id);
      const mid = resume && resume.set === next.id && resume.card > 0;
      hero = `<section class="hero" style="--ac:${t.color}">
        <div class="kicker">${st.kind === 'due' ? 'Due for review' : 'Up next'} · ${esc(t.name)}</div>
        <h2>${esc(next.title)}</h2><p>${esc(next.blurb)}</p>
        <div class="row"><button class="btn primary" data-open="${next.id}">${mid ? 'Resume' : 'Open'}</button>
        <button class="btn" data-good="${next.id}">✓ Good</button></div></section>`;
    } else {
      const soon = shown.slice().sort((a, b) => progress[a.id].due - progress[b.id].due)[0];
      hero = `<section class="hero calm"><div class="kicker">All rested</div><h2>Nothing due. Nice.</h2>
        <p>Next back: <b>${esc(soon.title)}</b>, ${status(soon.id).label.toLowerCase()}. Open any set below if you want more.</p></section>`;
    }
    const groups = TOPICS.filter(t => settings.topic === 'all' || t.id === settings.topic).map(t => {
      const sets = SETS.filter(s => s.topic === t.id);
      return `<section class="group" style="--ac:${t.color}"><h3><i></i>${esc(t.name)}<span>${sets.filter(s => status(s.id).kind === 'rest').length}/${sets.length} fresh</span></h3>
        ${sets.map(s => { const st = status(s.id), p = progress[s.id];
          return `<button class="setrow" data-set="${s.id}">${ring(s.id, t.color)}<span class="txt"><b>${esc(s.title)}</b>
            <small>${s.cards.length} cards${p && p.score != null ? ` · last check ${Math.round(p.score * s.quiz.length)}/${s.quiz.length}` : ''}</small></span>
            <span class="pill ${st.kind}">${st.label}</span></button>`; }).join('')}</section>`;
    }).join('');
    $('#home').innerHTML = `<header><div><h1>Micro<span>Drills</span></h1>
        <div class="sub">${resting} of ${SETS.length} sets fresh · ${queue(SETS).length} waiting</div></div>
        <button class="icon" id="gear" aria-label="Settings">⚙︎</button></header>
      <nav class="chips">${[{ id: 'all', name: 'All', color: '#eceefa' }, ...TOPICS].map(t =>
        `<button class="chip${settings.topic === t.id ? ' on' : ''}" style="--ac:${t.color}" data-topic="${t.id}">${esc(t.name)}</button>`).join('')}</nav>
      ${hero}${groups}`;
  }

  function setSheet(id) {
    const s = setOf(id), t = topicOf(s.topic), p = progress[id], st = status(id);
    const resume = load(K.resume, null);
    const at = resume && resume.set === id ? resume.card : 0;
    const when = p ? (st.kind === 'rest' ? `Resting. Back ${st.label.toLowerCase()}.` : 'Due now.') : 'Not started yet.';
    const last = p && p.history.length ? p.history[p.history.length - 1] : null;
    openSheet(`<div class="kicker">${esc(t.name)}</div><h2>${esc(s.title)}</h2><p class="blurb">${esc(s.blurb)}</p>
      <ol class="toc">${s.cards.map(c => `<li>${esc(c.t)}</li>`).join('')}</ol>
      <p class="when">${when}${last ? ` Reviewed ${p.history.length}×.` : ''}</p>
      <button class="btn primary wide" data-open="${id}">${at ? `Resume at card ${at + 1}` : 'Open'}</button>
      <button class="btn wide" data-good="${id}">✓ Good · rest ${settings.max} days</button>
      <div class="links">${at ? `<button data-restart="${id}">Start over</button>` : ''}<button data-quiz="${id}">Quiz me first</button><button data-sheet="${id}">Cheat sheet</button></div>`, t.color);
  }

  function settingsSheet() {
    openSheet(`<h2>Settings</h2><p class="blurb">“Good” rests a set for the longest gap:</p>
      <div class="seg">${[30, 60, 90, 180].map(d => `<button class="${settings.max === d ? 'on' : ''}" data-max="${d}">${d} days</button>`).join('')}</div>
      <button class="btn wide danger" data-reset>Reset all progress</button>
      <p class="when" id="ver">Progress stays on this device.</p>`);
    if (window.caches) caches.keys().then(keys => {
      const v = keys.filter(k => k.startsWith('microdrills-')).map(k => k.split('-').pop())[0];
      if (v && $('#ver')) $('#ver').textContent = `Progress stays on this device. Version ${v}.`;
    });
  }

  function cheat(id) {
    const s = setOf(id), t = topicOf(s.topic);
    openSheet(`<div class="kicker">Cheat sheet</div><h2>${esc(s.title)}</h2>
      ${s.cards.map(c => `<div class="cheat"><b>${esc(c.t)}</b><p>${esc(c.key)}</p><p class="say">“${esc(c.say)}”</p></div>`).join('')}`, t.color);
  }

  /* ---------- player ---------- */
  let run = null; // { set, mode:'cards'|'quiz'|'done', card, step, q, right, answered, order, quizOnly, days }

  function start(id, quizOnly, fromStart) {
    closeSheet();
    const s = setOf(id), r = load(K.resume, null);
    const card = !quizOnly && !fromStart && r && r.set === id ? Math.min(r.card, s.cards.length - 1) : 0;
    run = { set: s, mode: 'cards', card, step: 1, q: 0, right: 0, quizOnly };
    const p = $('#player');
    p.style.setProperty('--ac', topicOf(s.topic).color);
    p.classList.add('on');
    if (quizOnly) startQuiz(); else showCard();
  }

  function bar() {
    const s = run.set, n = s.cards.length;
    const fill = i => {
      if (run.mode === 'done') return 1;
      if (i < n) return run.mode === 'quiz' || i < run.card ? 1 : i === run.card ? run.step / s.cards[i].steps.length : 0;
      return run.mode === 'quiz' ? (run.q + (run.answered ? 1 : 0)) / s.quiz.length : 0;
    };
    $('#bar').innerHTML = [...Array(n + 1)].map((_, i) => `<i class="${i === n ? 'q' : ''}"><b style="width:${fill(i) * 100}%"></b></i>`).join('');
  }

  function foot(label, back, extra) {
    $('#foot').innerHTML = `${back ? '<button class="btn back" data-back aria-label="Back">‹</button>' : ''}${extra || ''}${label ? `<button class="btn primary" data-next>${label}</button>` : ''}`;
  }

  function showCard() {
    const s = run.set, c = s.cards[run.card];
    run.mode = 'cards';
    $('#stage').innerHTML = `<div class="enter"><div class="kicker">Card ${run.card + 1} of ${s.cards.length} · ${esc(s.title)}</div><h2>${esc(c.t)}</h2>
      <div class="art" data-next><svg viewBox="0 0 360 ${c.h || 270}" role="img" aria-label="${esc(c.steps.join(' '))}">${c.draw()}</svg></div>
      <div class="dots">${c.steps.map((_, i) => `<button data-step="${i + 1}" aria-label="Step ${i + 1}"></button>`).join('')}</div>
      <p class="caption" aria-live="polite"></p>
      <div class="extras"><div class="key"><span>The nature of it</span>${esc(c.key)}</div>
        <div class="say"><span>Say it in an interview</span>${esc(c.say)}</div>
        <div class="trap"><span>Watch out</span>${esc(c.trap)}</div></div></div>`;
    $('#stage').scrollTop = 0;
    save(K.resume, { set: s.id, card: run.card });
    showStep();
  }

  function showStep() {
    const s = run.set, c = s.cards[run.card], total = c.steps.length, step = run.step;
    $$('.art .k').forEach(g => {
      const on = +g.dataset.s <= step && !(g.dataset.u && step >= +g.dataset.u);
      g.classList.toggle('on', on);
    });
    $$('.dots button').forEach((d, i) => d.classList.toggle('on', i < step));
    const cap = $('.caption');
    cap.textContent = c.steps[step - 1];
    cap.classList.remove('fade'); void cap.offsetWidth; cap.classList.add('fade');
    $('.extras').classList.toggle('on', step === total);
    const last = run.card === s.cards.length - 1;
    foot(step < total ? 'Show me' : last ? 'Check yourself' : 'Next card', run.card > 0 || step > 1);
    bar();
  }

  function startQuiz() {
    run.mode = 'quiz'; run.q = 0; run.right = 0;
    localStorage.removeItem('microdrills.resume');
    showQuestion();
  }

  function showQuestion() {
    const s = run.set, item = s.quiz[run.q];
    run.answered = false;
    const order = item.a.map((_, i) => i).sort(() => Math.random() - 0.5);
    $('#stage').innerHTML = `<div class="enter"><div class="kicker">Recall check ${run.q + 1} of ${s.quiz.length}</div><h2 class="question">${esc(item.q)}</h2>
      <div class="opts">${order.map(i => `<button data-answer="${i}">${esc(item.a[i])}</button>`).join('')}</div><div class="why" aria-live="polite"></div></div>`;
    $('#stage').scrollTop = 0;
    foot('', false, `<button class="btn ghost" data-skip>${run.quizOnly ? 'Show me the cards' : 'Skip the check'}</button>`);
    bar();
  }

  function answer(btn) {
    if (run.answered) return;
    run.answered = true;
    const item = run.set.quiz[run.q], ok = btn.dataset.answer === '0';
    if (ok) run.right++;
    $$('.opts button').forEach(b => {
      b.disabled = true;
      if (b.dataset.answer === '0') b.classList.add('right');
      else if (b === btn) b.classList.add('wrong');
    });
    $('.why').innerHTML = `<b>${ok ? 'Yes.' : 'Not quite.'}</b> ${esc(item.why)}`;
    foot(run.q === run.set.quiz.length - 1 ? 'Finish' : 'Next question', false);
    bar();
    $('.why').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function finish(skipped) {
    const s = run.set, n = s.quiz.length;
    run.mode = 'done';
    run.score = skipped ? null : run.right / n;
    run.days = suggest(run.score, progress[s.id] && progress[s.id].interval);
    run.rec = run.days;
    const headline = skipped ? 'Walkthrough done' : run.score === 1 ? 'Clean sweep' : run.score >= 0.6 ? 'Solid. One to sharpen' : 'Worth another pass';
    $('#stage').innerHTML = `<div class="enter"><div class="done"><div class="big">${skipped ? '✓' : `${run.right}/${n}`}</div><h2>${headline}</h2></div>
      <div class="when-q">Bring this set back in</div>
      <div class="days">${choices().map(d => `<button data-days="${d}" class="${d === run.days ? 'on' : ''}">${d === 1 ? '1 day' : d + ' days'}${d === run.rec ? '<small>suggested</small>' : ''}</button>`).join('')}</div>
      <div class="when-q">Take these with you</div>
      <ul class="recap">${s.cards.map(c => `<li><b>${esc(c.t)}</b>${esc(c.key)}</li>`).join('')}</ul></div>`;
    $('#stage').scrollTop = 0;
    doneFoot();
    bar();
  }
  const doneFoot = () => foot(`Done · back in ${run.days === 1 ? '1 day' : run.days + ' days'}`, false);

  function next() {
    if (!run) return;
    if (run.mode === 'cards') {
      const c = run.set.cards[run.card];
      if (run.step < c.steps.length) { run.step++; showStep(); }
      else if (run.card < run.set.cards.length - 1) { run.card++; run.step = 1; showCard(); }
      else startQuiz();
    } else if (run.mode === 'quiz') {
      if (!run.answered) return;
      if (run.q < run.set.quiz.length - 1) { run.q++; showQuestion(); } else finish(false);
    } else {
      const undo = record(run.set.id, run.days, run.quizOnly ? 'quiz' : 'open', run.score);
      localStorage.removeItem('microdrills.resume');
      const days = run.days;
      run = null; home();
      toast(`Scheduled. Back in ${days === 1 ? '1 day' : days + ' days'}`, undo);
    }
  }

  function back() {
    if (!run || run.mode !== 'cards') return;
    if (run.step > 1) { run.step--; showStep(); }
    else if (run.card > 0) { run.card--; run.step = run.set.cards[run.card].steps.length; showCard(); }
  }

  /* ---------- events ---------- */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-set],[data-open],[data-good],[data-restart],[data-quiz],[data-sheet],[data-topic],[data-max],[data-reset],[data-next],[data-back],[data-step],[data-answer],[data-skip],[data-days],[data-close],#gear,#scrim');
    if (!t) return;
    const d = t.dataset;
    if (t.id === 'gear') settingsSheet();
    else if (t.id === 'scrim') closeSheet();
    else if (d.set) setSheet(d.set);
    else if (d.open) start(d.open);
    else if (d.good) good(d.good);
    else if (d.restart) start(d.restart, false, true);
    else if (d.quiz) start(d.quiz, true);
    else if (d.sheet) cheat(d.sheet);
    else if (d.topic) { settings.topic = d.topic; save(K.settings, settings); home(); }
    else if (d.max) { settings.max = +d.max; save(K.settings, settings); settingsSheet(); home(); }
    else if (d.reset != null) {
      if (!t.dataset.armed) { t.dataset.armed = '1'; t.textContent = 'Tap again to erase everything'; return; }
      progress = {}; localStorage.removeItem('microdrills.progress'); localStorage.removeItem('microdrills.resume');
      closeSheet(); home(); toast('Progress reset');
    }
    else if (d.next != null) next();
    else if (d.back != null) back();
    else if (d.step) { run.step = +d.step; showStep(); }
    else if (d.answer) answer(t);
    else if (d.skip != null) {
      if (run.quizOnly) { run.quizOnly = false; run.card = 0; run.step = 1; showCard(); } else finish(true);
    }
    else if (d.days) {
      run.days = +d.days;
      $$('.days button').forEach(b => b.classList.toggle('on', +b.dataset.days === run.days));
      doneFoot();
    }
    else if (d.close != null) { run = null; home(); }
  });

  // swipe left / right between steps and cards
  let sx = null, sy = 0;
  $('#stage').addEventListener('touchstart', e => { sx = e.touches.length === 1 ? e.touches[0].clientX : null; sy = e.touches[0].clientY; }, { passive: true });
  $('#stage').addEventListener('touchend', e => {
    if (sx == null || !run || run.mode !== 'cards') return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    sx = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6) dx < 0 ? next() : back();
  }, { passive: true });
  document.addEventListener('keydown', e => {
    if (!run) return;
    if (e.key === 'ArrowRight') next(); else if (e.key === 'ArrowLeft') back();
  });
  // a due date can arrive while the app sits in the background
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !run) home(); });

  home();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
