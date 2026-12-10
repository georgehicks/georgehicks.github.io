SETS.push({
  id: 'ux-laws', topic: 'ux', title: 'Five laws behind good screens',
  blurb: 'Fitts, Hick, recognition, chunking and Jakob: why a layout feels easy or hard.',
  cards: [
    {
      t: 'Fitts: size and distance', h: 290,
      steps: [
        'The smaller and farther a target is, the longer it takes to hit.',
        'On a phone held in one hand, the thumb has an easy zone: low on the screen.',
        'So the main action is big and low. Risky ones are kept out of the easy path.',
      ],
      draw() {
        return D.box(110, 6, 140, 278, '', { c: 'dim', fill: 0.04, r: 24 })
          + D.box(220, 18, 18, 18, '×', { c: 'red', r: 5 })
          + D.text(55, 27, 'tiny and far:\nslow', { c: 'red', size: 12, w: 700 }) + D.arrow(100, 27, 214, 27, { c: 'red' })
          + D.path('M110 130 C170 130 250 190 250 284 L134 284 Q110 284 110 260 Z', { c: 'green', fill: 'green', fo: 0.13, s: 2, dash: true })
          + D.text(158, 190, 'easy reach', { c: 'green', s: 2, size: 12, w: 700 })
          + D.circle(236, 276, 8, '', { c: 'amber', s: 2, fill: 0.9 }) + D.text(304, 268, 'thumb\npivots here', { c: 'amber', s: 2, size: 11 })
          + D.box(124, 224, 112, 40, 'Save', { c: 'green', s: 3, fill: 0.5 })
          + D.text(55, 244, 'big and close:\nfast', { c: 'green', s: 3, size: 12, w: 700 }) + D.arrow(100, 244, 120, 244, { c: 'green', s: 3 })
          + D.box(124, 54, 60, 26, 'Delete', { c: 'red', s: 3, size: 11, r: 7 });
      },
      key: 'Big and close is fast. Make the likely action the easy one.',
      say: 'Touch targets of about 44×44 pt on Apple or 48×48 dp in Material, with space between neighbours.',
      trap: 'A small icon can still have a large hit area. Judge the tappable region, not the drawing.',
    },
    {
      t: 'Hick: choices cost time', h: 250,
      steps: [
        'The more equal choices on screen, the longer it takes to decide.',
        'Grouping, ordering and a clear default cut the work.',
        'Progressive disclosure: show the common few, keep the rest one tap away.',
      ],
      draw() {
        let out = '';
        for (let i = 0; i < 16; i++) out += D.box(14 + (i % 4) * 84, 24 + Math.floor(i / 4) * 50, 76, 40, 'Option', { c: 'red', size: 11, u: 2 });
        out += D.text(180, 236, '16 equal buttons: where to start?', { c: 'red', u: 2, w: 700 });
        ['Share', 'Edit', 'Export'].forEach((g, i) => {
          const x = 14 + i * 114;
          out += D.box(x, 18, 104, 164, '', { c: 'amber', s: 2, u: 3, fill: 0.06 }) + D.text(x + 52, 34, g, { s: 2, u: 3, w: 800, c: 'amber' });
          for (let j = 0; j < 3; j++) out += D.box(x + 8, 50 + j * 42, 88, 34, g + ' ' + (j + 1), { c: 'line', s: 2, u: 3, size: 11 });
        });
        out += D.text(180, 236, 'Pick a group, then pick inside it', { c: 'amber', s: 2, u: 3, w: 700 });
        out += D.box(40, 30, 280, 54, 'Share', { c: 'green', s: 3, fill: 0.45, size: 16, sub: 'what most people came for' })
          + D.box(40, 96, 134, 44, 'Edit', { c: 'ink', s: 3 }) + D.box(186, 96, 134, 44, 'Export', { c: 'ink', s: 3 })
          + D.box(110, 156, 140, 38, 'More ⌄', { c: 'dim', s: 3, dash: true })
          + D.text(180, 236, '1 default, 2 common, the rest on request', { c: 'green', s: 3, w: 700 });
        return out;
      },
      key: 'Do not delete power. Stage it.',
      say: 'Hick\'s law is about choosing among comparable options. For long lists, search and sensible ordering matter more than raw count.',
      trap: 'Hiding everything in menus trades deciding time for hunting time.',
    },
    {
      t: 'Recognition beats recall', h: 250,
      steps: [
        'Recall means pulling it from memory with no cues. Slow and error-prone.',
        'Recognition means seeing it and picking it. Far easier.',
        'Recents, autocomplete and visible labels turn recall into recognition.',
      ],
      draw() {
        return D.box(8, 14, 164, 218, '', { c: 'red', fill: 0.05 })
          + D.text(90, 32, 'RECALL', { c: 'red', w: 800, size: 12 })
          + D.box(20, 90, 140, 40, '> ▌', { c: 'line', mono: true })
          + D.text(90, 160, 'What was that\ncommand again?', { c: 'dim', size: 12 })
          + D.box(188, 14, 164, 218, '', { c: 'green', s: 2, fill: 0.05 })
          + D.text(270, 32, 'RECOGNITION', { c: 'green', w: 800, size: 12, s: 2 })
          + ['＋ New project', '⤴ Deploy', '↻ Roll back'].map((l, i) => D.box(200, 50 + i * 40, 140, 32, l, { c: 'line', s: 2, size: 12, r: 8 })).join('')
          + D.text(270, 180, 'recent', { s: 3, size: 11, c: 'faint' })
          + D.box(200, 190, 140, 32, 'deploy api → prod', { c: 'amber', s: 3, size: 12, r: 8 });
      },
      key: 'Put the information on the screen, not in the user\'s head.',
      say: 'It is one of Nielsen\'s ten heuristics, and why we prefer pickers, examples and recents over blank fields.',
      trap: 'Icon-only toolbars bring recall back. Label anything that is not universal.',
    },
    {
      t: 'Chunking: working memory is small', h: 250,
      steps: [
        'Try holding sixteen digits in your head. Working memory fits only a few items.',
        'Group them, and each group becomes one item.',
        'Forms work the same way: sections of related fields, one idea at a time.',
      ],
      draw() {
        let out = D.box(20, 18, 320, 48, '4719036258241975', { c: 'red', mono: true, size: 19, u: 2 })
          + D.text(180, 84, '16 separate things', { c: 'red', u: 2 });
        ['4719', '0362', '5824', '1975'].forEach((g, i) => out += D.box(20 + i * 82, 18, 74, 48, g, { c: 'green', s: 2, mono: true, size: 18 }));
        out += D.text(180, 84, '4 chunks', { c: 'green', s: 2, w: 700 });
        ['Who', 'Where', 'Payment'].forEach((t, i) => {
          const x = 20 + i * 110;
          out += D.box(x, 106, 100, 130, '', { c: 'amber', s: 3, fill: 0.05 }) + D.text(x + 50, 124, t, { s: 3, w: 800, c: 'amber' });
          for (let j = 0; j < 3; j++) out += D.box(x + 12, 140 + j * 30, 76, 20, '', { c: 'line', s: 3, r: 5 });
        });
        return out;
      },
      key: 'People can juggle about four chunks. Design so they never have to hold more.',
      say: 'I avoid making users carry information between screens. Show it where it is needed.',
      trap: '"7 ± 2" does not mean menus must have seven items. Visible options need no memorising.',
    },
    {
      t: 'Jakob: familiar wins', h: 270,
      steps: [
        'People spend most of their time in products that are not yours.',
        'So they arrive expecting yours to work like those.',
        'Spend novelty where it is your actual value. Stay conventional everywhere else.',
      ],
      draw() {
        const phone = (x, label, c, s) => D.box(x, 10, 100, 200, '', { c, s, r: 18, fill: 0.04 })
          + D.box(x + 10, 24, 40, 14, '', { c: 'line', s, r: 4 }) + D.text(x + 50, 228, label, { c, s, size: 12, w: 700 });
        return phone(10, 'Most apps', 'dim', 1) + D.circle(92, 32, 11, '🛒', { c: 'ink', size: 11 })
          + phone(130, 'What they expect', 'green', 2) + D.circle(212, 32, 11, '🛒', { c: 'green', s: 2, size: 11 })
          + D.arrow(112, 32, 128, 32, { c: 'green', s: 2 })
          + phone(250, 'Surprise!', 'red', 3) + D.circle(270, 190, 11, '🧺', { c: 'red', s: 3, size: 11 })
          + D.text(332, 32, '?', { s: 3, c: 'red', size: 18, w: 800 })
          + D.text(180, 254, 'Every surprise is something to learn', { s: 3, c: 'dim', size: 12 });
      },
      key: 'A convention is free learning. Breaking one needs a payoff bigger than the relearning.',
      say: 'I follow platform guidelines for navigation and controls, and usability-test anything novel.',
      trap: 'A "cleaner" redesign that moves familiar things often tests worse at first.',
    },
  ],
  quiz: [
    { q: 'People keep hitting Delete when reaching for Save. Best first change?',
      a: ['Separate them, make Save primary, and let Delete be undone', 'Add a one-time tutorial explaining the two buttons', 'Make both buttons the same size and colour'],
      why: 'Fix the target (Fitts) and make the slip recoverable. Tutorials do not move buttons.' },
    { q: 'Which of these reduces what the user must recall?',
      a: ['Listing recently used projects', 'Asking them to type the exact project ID', 'Replacing menu labels with fresh icons'],
      why: 'A visible list is recognised. IDs and unlabeled icons have to be remembered.' },
    { q: 'A settings page has 40 options and people feel lost. A good move?',
      a: ['Group them and tuck advanced ones behind a disclosure', 'Delete thirty-five of them without asking anyone', 'Show all forty in one flat alphabetical list'],
      why: 'Grouping and progressive disclosure cut decision time without removing capability.' },
  ],
});

SETS.push({
  id: 'ux-states', topic: 'ux', title: 'Every screen has states',
  blurb: 'Loading, empty, error, partial and undo: the parts a mockup leaves out.',
  cards: [
    {
      t: 'Design all five', h: 268,
      steps: [
        'A mockup usually shows one state: full of tidy data.',
        'But real people meet empty and loading first.',
        'Then things half-load, or fail. A screen has five states to design.',
      ],
      draw() {
        const screen = (x, y, name, c, s) => D.box(x, y, 104, 108, '', { c, s, r: 14, fill: 0.05 }) + D.text(x + 52, y + 122, name, { c, s, size: 12, w: 700 });
        const rows = (x, y, k, c, s, dash) => [...Array(k)].map((_, i) => D.box(x + 12, y + 14 + i * 22, 80, 14, '', { c, s, r: 4, dash })).join('');
        return screen(128, 6, 'Ideal', 'green', 1) + rows(128, 6, 4, 'green', 1)
          + screen(10, 6, 'Empty', 'blue', 2) + D.text(62, 48, 'No trips yet', { s: 2, size: 11 }) + D.box(26, 68, 72, 24, '+ Add one', { c: 'blue', s: 2, size: 11, r: 7 })
          + screen(246, 6, 'Loading', 'violet', 2) + rows(246, 6, 4, 'line', 2, true)
          + screen(68, 134, 'Partial', 'amber', 3) + rows(68, 134, 2, 'amber', 3) + D.text(120, 200, 'more didn\'t\nload · Retry', { s: 3, size: 10.5, c: 'dim' })
          + screen(188, 134, 'Error', 'red', 3) + D.text(240, 172, 'Can\'t reach\nthe server', { s: 3, size: 11 }) + D.box(204, 198, 72, 24, 'Retry', { c: 'red', s: 3, size: 11, r: 7 });
      },
      key: 'A screen is not designed until ideal, empty, loading, partial and error all are.',
      say: 'I ask what this looks like with zero, one and ten thousand items, and when offline.',
      trap: 'A blank screen reads as broken. An empty state says what belongs here and offers the next step.',
    },
    {
      t: 'Three time limits', h: 240,
      steps: [
        'Under about 0.1 s feels instant, as if you did it yourself.',
        'Around 1 s the wait is noticed, but the train of thought survives.',
        'Past about 10 s attention leaves. Show progress and free the person to do other things.',
      ],
      draw() {
        const stop = (x, t, feel, show, c, s) => D.circle(x, 70, 11, '', { c, s, fill: 0.9 }) + D.text(x, 34, t, { c, s, size: 18, w: 800 })
          + D.box(x - 52, 104, 104, 44, feel, { c, s, size: 12 }) + D.arrow(x, 150, x, 166, { c, s })
          + D.box(x - 52, 170, 104, 58, show, { c, s, size: 11.5, fill: 0.06 });
        return D.line(14, 70, 346, 70, { c: 'line', sw: 3 }) + D.flow('M14 70 L346 70', { c: 'ink', r: 3, dur: 3 })
          + stop(62, '0.1 s', 'Instant', 'just show\nthe result', 'green', 1)
          + stop(180, '1 s', 'Still flowing', 'a spinner or\nskeleton', 'amber', 2)
          + stop(298, '10 s', 'Gone', 'progress bar,\nbackground it', 'red', 3);
      },
      key: '0.1, 1 and 10 seconds: instant, flowing, gone.',
      say: 'Skeletons or spinners for short waits; real progress and background work for long ones.',
      trap: 'A spinner for a 100 ms load only flickers. Delay it a beat before showing it.',
    },
    {
      t: 'Optimistic updates', h: 270,
      steps: [
        'Pessimistic: tap, wait for the server, then change the screen.',
        'Optimistic: change the screen at once and send the request behind it.',
        'If it fails, roll back, say so plainly, and offer a retry.',
      ],
      draw() {
        return D.text(14, 18, 'Wait for the server', { a: 'start', c: 'dim', w: 700, size: 12 })
          + D.circle(34, 50, 16, '♡', { c: 'ink', size: 16 }) + D.arrow(54, 50, 276, 50, { c: 'dim', dash: true, label: '600 ms of nothing…' })
          + D.circle(300, 50, 16, '♥', { c: 'pink', size: 16 })
          + D.text(14, 104, 'Assume success', { a: 'start', c: 'green', w: 700, size: 12, s: 2 })
          + D.circle(34, 138, 16, '♡', { c: 'ink', s: 2, size: 16 }) + D.arrow(54, 138, 82, 138, { c: 'green', s: 2 })
          + D.circle(104, 138, 16, '♥', { c: 'pink', s: 2, size: 16 })
          + D.arrow(124, 138, 300, 138, { c: 'dim', s: 2, dash: true, label: 'request, in the background' })
          + D.mark(318, 138, '✓', { s: 2 })
          + D.arrow(318, 152, 318, 200, { c: 'red', s: 3, label: 'fails', lx: -22, ly: 4, tc: 'red' })
          + D.circle(318, 220, 16, '♡', { c: 'red', s: 3, size: 16 })
          + D.box(40, 200, 240, 42, 'Couldn\'t save. Retry', { c: 'red', s: 3 }) + D.arrow(300, 221, 284, 221, { c: 'red', s: 3 });
      },
      key: 'Assume success when failure is rare and easy to reverse.',
      say: 'Great for likes, toggles and reordering. I would not do it for payments.',
      trap: 'A silent rollback is the worst outcome: the person believes it saved.',
    },
    {
      t: 'Errors that help', h: 270,
      steps: [
        'A code and an OK button tell the person nothing.',
        'Say what happened, in their words, right where it happened.',
        'Then say what to do next, and keep what they typed.',
      ],
      draw() {
        return D.box(70, 40, 220, 120, '', { c: 'red', u: 2 }) + D.text(180, 78, 'Error 0x80004005', { u: 2, w: 800, size: 16 })
          + D.box(136, 108, 88, 34, 'OK', { c: 'line', u: 2 })
          + D.text(180, 192, 'What broke? What now?', { c: 'red', u: 2, w: 700 })
          + D.text(40, 34, 'Email', { a: 'start', c: 'dim', size: 12, s: 2 })
          + D.box(40, 46, 280, 42, 'sam@example', { c: 'red', s: 2, mono: true, fill: 0.08 })
          + D.text(40, 106, 'That email is missing its ending.', { a: 'start', c: 'red', s: 2, w: 700 })
          + D.text(40, 128, 'Add something like ".com".', { a: 'start', c: 'ink', s: 3 })
          + D.box(40, 160, 280, 42, 'Create account', { c: 'green', s: 3, fill: 0.4 })
          + D.text(180, 228, 'Their input is still there ↑', { c: 'green', s: 3, size: 12 });
      },
      key: 'What happened, why, what now. And never lose their input.',
      say: 'Better still, prevent the error: constraints, good defaults, and validation once a field is left.',
      trap: 'Validating on every keystroke scolds people for not having finished.',
    },
    {
      t: 'Undo beats "Are you sure?"', h: 270,
      steps: [
        'Ask "Are you sure?" every time and people tap Yes by reflex.',
        'Do the action, and offer Undo instead.',
        'Keep real confirmation for what truly cannot be undone, and make it specific.',
      ],
      draw() {
        let out = '';
        [0, 1, 2].forEach(i => out += D.box(60 + i * 18, 30 + i * 34, 204, 92, '', { c: 'amber', u: 2, fill: 0.1 }));
        out += D.text(198, 124, 'Are you sure?', { u: 2, w: 800, size: 15 }) + D.box(158, 140, 80, 26, 'Yes, yes', { c: 'amber', u: 2, size: 12 })
          + D.text(180, 222, 'Dialog fatigue: nobody reads it', { c: 'amber', u: 2, w: 700 });
        out += D.box(30, 22, 300, 36, 'Weekly report', { c: 'line', s: 2 }) + D.box(30, 66, 300, 36, 'Old draft', { c: 'line', s: 2, dash: true, tc: 'faint' })
          + D.box(30, 112, 300, 42, '', { c: 'green', s: 2, u: 3, fill: 0.3 }) + D.text(48, 133, 'Draft deleted', { a: 'start', s: 2, u: 3 })
          + D.text(310, 133, 'UNDO', { a: 'end', s: 2, u: 3, w: 800, c: 'green' })
          + D.box(50, 112, 260, 140, '', { c: 'red', s: 3 }) + D.text(180, 138, 'Delete project "Atlas"?', { s: 3, w: 800, size: 14 })
          + D.text(180, 168, '212 files. This cannot be undone.', { s: 3, c: 'dim', size: 12 })
          + D.box(66, 194, 100, 40, 'Cancel', { c: 'line', s: 3 }) + D.box(180, 194, 114, 40, 'Delete project', { c: 'red', s: 3, fill: 0.45, size: 12 });
        return out;
      },
      key: 'Reversibility is kinder than interrogation.',
      say: 'Soft delete makes undo cheap. Irreversible actions get a confirmation that names the thing.',
      trap: 'OK and Cancel are ambiguous on a destructive dialog. Label the button with the verb.',
    },
  ],
  quiz: [
    { q: 'Building a report takes 40 seconds. Best experience?',
      a: ['Run it in the background with progress, and say when it is ready', 'Block the screen with a spinner until it finishes', 'Leave the page blank until the report appears'],
      why: 'Past about 10 s people need progress and the freedom to leave.' },
    { q: 'Which is safest to update optimistically?',
      a: ['Starring a message', 'Charging a credit card', 'Permanently deleting an account'],
      why: 'It rarely fails and is trivial to reverse. The others are costly to get wrong.' },
    { q: 'A brand-new user opens an empty dashboard. It should…',
      a: ['Explain what will appear and offer the first action', 'Show a spinner until some data exists', 'Show nothing at all, to keep it clean'],
      why: 'The empty state is onboarding: say what belongs here and how to start.' },
  ],
});
