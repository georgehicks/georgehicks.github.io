SETS.push({
  id: 'int-story', topic: 'interview', title: 'Tell your story',
  blurb: 'The questions every interview asks: you, a hard moment, a mistake, and your own questions.',
  cards: [
    {
      t: '"Tell me about yourself"', h: 250,
      steps: [
        'Start with now: your role, and the one thing you do well.',
        'Then the path: one or two moments that explain how you got good at it.',
        'End with next: why this job is the natural step. About 60 to 90 seconds in all.',
      ],
      draw() {
        const col = (x, c, s, head, body) => D.box(x, 40, 104, 150, head, { c, s, size: 17, w: 800, sub: body });
        return col(10, 'green', 1, 'Now', 'role\nstrength\none proof')
          + col(128, 'blue', 2, 'Path', 'the turn\nthe lesson\nthe growth') + D.arrow(116, 115, 126, 115, { s: 2 })
          + col(246, 'violet', 3, 'Next', 'why them\nwhy this\nrole') + D.arrow(234, 115, 244, 115, { s: 3 })
          + D.line(10, 214, 350, 214, { s: 3, c: 'amber' }) + D.text(180, 232, '60 to 90 seconds, then stop', { s: 3, c: 'amber', w: 700 });
      },
      key: 'Present, past, future: a trailer for the interview, not your life story.',
      say: '"I\'m a front-end developer who likes making slow screens fast. Last year I cut our checkout load time, and I want to do that where performance is the product."',
      trap: 'Reading the résumé aloud. They already have it.',
    },
    {
      t: 'STAR: answer with one story', h: 260,
      steps: [
        'For "tell me about a time…", pick one real event, not a habit.',
        'Set the scene briefly: the Situation, and the Task that fell to you.',
        'Spend most of the answer on your Actions.',
        'Finish with the Result, with a number if you have one, and what you learned.',
      ],
      draw() {
        const part = (x, w, l, name, c, s) => D.box(x, 70, w, 76, l, { c, s, size: 22, w: 800 }) + D.text(x + w / 2, 162, name, { c, s, size: 11 });
        return D.text(180, 34, '"Tell me about a time you…"', { w: 700, size: 15 })
          + part(10, 46, 'S', 'Situation', 'blue', 2) + part(60, 46, 'T', 'Task', 'violet', 2)
          + part(110, 176, 'A', 'Action: what you did', 'green', 3) + part(290, 60, 'R', 'Result', 'amber', 4)
          + D.text(33, 190, '10%', { s: 2, c: 'faint', size: 11 }) + D.text(83, 190, '10%', { s: 2, c: 'faint', size: 11 })
          + D.text(198, 190, 'about 60% of your time', { s: 3, c: 'green', size: 12, w: 700 })
          + D.text(320, 190, '20%', { s: 4, c: 'faint', size: 11 })
          + D.text(180, 230, '"I" for your part, "we" for the team\'s', { s: 3, c: 'dim' });
      },
      key: 'The Action is the interview. Everything else is setup and proof.',
      say: '"The release was blocked by a flaky test suite. It was mine to sort out, so I measured which tests failed most, fixed the top five, and failures fell from daily to monthly."',
      trap: 'A long setup, a vague "we did it", and no result.',
    },
    {
      t: 'A time you disagreed', h: 260,
      steps: [
        'They want to see how you act when you and a colleague pull different ways.',
        'Show that you understood their view before arguing yours.',
        'Move to the shared goal and test with evidence, not volume.',
        'Say how it ended, and that you backed the decision, even if it was not yours.',
      ],
      draw() {
        return D.box(14, 20, 120, 46, 'Your view', { c: 'blue' }) + D.box(226, 20, 120, 46, 'Their view', { c: 'pink' })
          + D.arrow(136, 34, 224, 34, { s: 2, c: 'green', label: 'first, listen', both: false })
          + D.box(90, 100, 180, 46, 'Shared goal', { c: 'green', s: 3 })
          + D.arrow(74, 68, 130, 98, { c: 'blue', s: 3 }) + D.arrow(286, 68, 230, 98, { c: 'pink', s: 3 })
          + D.box(90, 160, 180, 38, 'a spike, a metric, a user', { c: 'amber', s: 3, size: 12 })
          + D.arrow(180, 200, 180, 214, { s: 4 }) + D.box(60, 216, 240, 36, 'Decide, then commit', { c: 'violet', s: 4 });
      },
      key: 'Disagree with the idea, stay on the side of the person.',
      say: '"We disagreed on adding a cache. I asked what they were worried about, we measured for a day, and went with their option. I built it."',
      trap: 'A story where you were simply right and they were foolish.',
    },
    {
      t: 'A mistake you made', h: 260,
      steps: [
        'Pick a real mistake with a real cost. "I work too hard" is not one.',
        'Own it plainly, and say how you limited the damage.',
        'Then the change that stops it happening again. That is the point of the question.',
      ],
      draw() {
        return D.box(110, 14, 140, 48, 'My mistake', { c: 'red', sub: 'with a cost' })
          + D.arrow(252, 44, 300, 108, { c: 'dim', s: 2, bend: -20 })
          + D.box(228, 112, 122, 52, 'Contain it', { c: 'amber', s: 2, sub: 'told, rolled back' })
          + D.arrow(284, 168, 224, 212, { c: 'dim', s: 3, bend: -18 })
          + D.box(118, 196, 104, 52, 'Learn', { c: 'blue', s: 3, sub: 'why it got through' })
          + D.arrow(116, 218, 70, 170, { c: 'dim', s: 3, bend: -18 })
          + D.box(10, 112, 132, 52, 'Prevent', { c: 'green', s: 3, sub: 'a test, a check' })
          + D.text(180, 130, 'own it', { c: 'ink', s: 2, w: 800 });
      },
      key: 'The mistake is the setup. What you changed is the answer.',
      say: '"I ran a migration without a dry run and broke search for an hour. I rolled back, told the team, and added a dry-run step to the pipeline."',
      trap: 'Blaming the process, a teammate or the deadline.',
    },
    {
      t: 'Your questions for them', h: 260,
      steps: [
        '"Do you have questions for us?" is still part of the interview.',
        'Ask about how the work really happens.',
        'And about what success and growth look like for you.',
      ],
      draw() {
        const q = (y, tag, text, c, s) => D.box(10, y, 76, 44, tag, { c, s, size: 12 }) + D.box(94, y, 256, 44, text, { c: 'line', s, size: 12 });
        return D.text(180, 20, '"Any questions for us?"', { w: 700, size: 15 })
          + q(42, 'Work', 'How does a change get to production?', 'blue', 2)
          + q(94, 'Team', 'What does the team disagree about?', 'violet', 2)
          + q(146, 'Success', 'What would make you glad in 6 months?', 'green', 3)
          + q(198, 'Growth', 'How do people here get better?', 'amber', 3);
      },
      key: 'Good questions show how you will work, and help you decide too.',
      say: '"What is the hardest part of this role that the job ad does not mention?"',
      trap: 'Saying "no, I think you covered it".',
    },
  ],
  quiz: [
    { q: 'You have 90 seconds for "tell me about yourself". Best shape?',
      a: ['What you do now, how you got there, why this role', 'Every job in date order from your first one', 'Your hobbies, then your education, then your goals'],
      why: 'Present, past, future keeps it relevant and ends on them.' },
    { q: 'In a STAR answer, where should most of the time go?',
      a: ['The actions you personally took', 'The background of the company and project', 'The list of tools the team used'],
      why: 'Interviewers are judging what you did and how you decided.' },
    { q: 'Asked about a failure, which answer lands best?',
      a: ['A real mistake, how you contained it, and what you changed', 'A strength dressed up as a weakness', 'A project that failed because others let you down'],
      why: 'Ownership plus a concrete change shows judgment.' },
  ],
});

SETS.push({
  id: 'int-think', topic: 'interview', title: 'Think out loud',
  blurb: 'How to run a coding round: clarify, solve simply, improve, test, and handle not knowing.',
  cards: [
    {
      t: 'Clarify before you code', h: 260,
      steps: [
        'The question is vague on purpose. Do not start typing.',
        'Ask about inputs, outputs, size and the odd cases.',
        'Say it back in your own words and get a yes.',
      ],
      draw() {
        return D.box(60, 14, 240, 44, '"Find the duplicates."', { c: 'dim', size: 14 })
          + D.box(10, 80, 164, 56, 'Input?', { c: 'blue', s: 2, sub: 'numbers? sorted?' }) + D.box(186, 80, 164, 56, 'Output?', { c: 'blue', s: 2, sub: 'which ones? once?' })
          + D.box(10, 146, 164, 56, 'How big?', { c: 'amber', s: 2, sub: '10 or 10 million?' }) + D.box(186, 146, 164, 56, 'Odd cases?', { c: 'amber', s: 2, sub: 'empty? negatives?' })
          + D.arrow(180, 204, 180, 216, { s: 3 })
          + D.box(30, 218, 300, 36, '"So: return each repeated value once?"', { c: 'green', s: 3, size: 12 });
      },
      key: 'Two minutes of questions can save twenty minutes of solving the wrong problem.',
      say: '"Before I start: can the list be empty, and do I care about the order of the result?"',
      trap: 'Assuming the easy version, then discovering the real one halfway through.',
    },
    {
      t: 'Simple first, then better', h: 260,
      steps: [
        'Work a small example by hand.',
        'State the plain solution and its cost, even if it is slow.',
        'Then improve it: what work is being repeated? A map or a set often removes it.',
      ],
      draw() {
        return D.code(60, 14, 240, 38, 'in: [3,1,3,2,1]  →  out: [3,1]')
          + D.box(20, 150, 150, 80, 'Compare every pair', { c: 'amber', s: 2, size: 12, sub: 'time O(n²)\nspace O(1)' })
          + D.box(190, 80, 150, 80, 'Remember with a set', { c: 'green', s: 3, size: 12, sub: 'time O(n)\nspace O(n)' })
          + D.arrow(96, 146, 186, 112, { s: 3, c: 'green', bend: -24 })
          + D.text(264, 196, 'trade memory\nfor speed', { s: 3, c: 'green', w: 700, size: 12 })
          + D.text(70, 134, 'start here', { s: 2, c: 'amber', size: 12 });
      },
      key: 'A working simple answer beats an unfinished clever one.',
      say: '"The straightforward way checks every pair, which is O(n²). If I remember what I have seen in a set, it becomes O(n) for some memory."',
      trap: 'Silently hunting for the optimal trick and running out of time with nothing.',
    },
    {
      t: 'Narrate as you go', h: 250,
      steps: [
        'Silence gives the interviewer nothing to score, and no way to help.',
        'Say your plan, your choices and your doubts as you make them.',
        'Then a hint becomes a course correction instead of a rescue.',
      ],
      draw() {
        const lane = (y, c, s, name) => D.text(14, y - 28, name, { a: 'start', c, s, w: 800, size: 12 }) + D.line(14, y, 346, y, { c: 'line', s, sw: 3 });
        const say = (x, y, t, c, s) => D.circle(x, y, 8, '', { c, s, fill: 0.9 }) + D.text(x, y + 24, t, { s, size: 11 });
        return lane(54, 'red', 1, 'Silent') + D.text(180, 78, '· · ·  10 minutes of typing  · · ·', { c: 'faint', size: 12 })
          + lane(140, 'green', 2, 'Narrated') + say(40, 140, 'the plan', 'green', 2) + say(120, 140, 'why a map', 'green', 2) + say(220, 140, 'not sure\nabout this', 'amber', 2) + say(316, 140, 'testing it', 'green', 2)
          + D.box(160, 204, 120, 36, 'hint: "sorted?"', { c: 'blue', s: 3, size: 12 }) + D.arrow(220, 202, 220, 184, { c: 'blue', s: 3 });
      },
      key: 'They are hiring how you think, so let them hear it.',
      say: '"I am going to try a map keyed by value. My worry is memory if this is huge, so tell me if that matters here."',
      trap: 'Narrating every keystroke. Share decisions, not syntax.',
    },
    {
      t: 'Test it before they do', h: 270,
      steps: [
        'Do not announce "done" the moment it compiles in your head.',
        'Walk your example through the code, line by line.',
        'Then try the edges that break most solutions.',
      ],
      draw() {
        return D.code(40, 14, 280, 92, 'seen = set(); dup = set()\nfor x in nums:\n    if x in seen: dup.add(x)\n    seen.add(x)\nreturn list(dup)')
          + D.box(40, 120, 280, 34, '[3,1,3] → seen {3,1}, dup {3} ✓', { c: 'green', s: 2, size: 12, mono: true })
          + ['empty', 'one item', 'all same', 'negatives', 'very large', 'no answer'].map((l, i) =>
            D.box(14 + (i % 3) * 114, 170 + Math.floor(i / 3) * 46, 104, 36, l, { c: 'amber', s: 3, size: 12 })).join('');
      },
      key: 'Finding your own bug is a stronger signal than never having one.',
      say: '"Let me trace [3,1,3] through it, then check the empty list."',
      trap: 'Testing only the example you designed the code around.',
    },
    {
      t: 'When you do not know', h: 260,
      steps: [
        'Everyone hits the edge of what they know. They want to see what you do there.',
        'Say what you do know that is close to it.',
        'Reason forward, label it as a guess, and say how you would check.',
      ],
      draw() {
        return D.circle(180, 140, 124, '', { c: 'red', s: 1, fill: 0.03, dash: true }) + D.text(180, 34, 'never met it', { c: 'red', size: 12 })
          + D.circle(130, 170, 62, 'what I\nknow', { c: 'green', s: 2, size: 12 })
          + D.circle(240, 100, 8, '?', { c: 'amber', fill: 0.9, size: 11 })
          + D.arrow(166, 142, 228, 106, { c: 'amber', s: 3 })
          + D.text(248, 130, '"my guess is…\nI\'d check by…"', { c: 'amber', s: 3, w: 700, size: 12 });
      },
      key: 'Honest reasoning beats a confident bluff.',
      say: '"I have not used that. It sounds like a queue, so I would expect at-least-once delivery, and I would confirm that in the docs."',
      trap: 'Bluffing. One follow-up question exposes it, and then everything else is doubted.',
    },
  ],
  quiz: [
    { q: 'You are asked to "design a function that merges user records". First move?',
      a: ['Ask what counts as the same user and what wins a conflict', 'Start coding the loop and adjust as you learn', 'Recite the fastest merge algorithm you know'],
      why: 'The hidden requirements are the question.' },
    { q: 'You see a slow O(n²) solution but not yet a faster one. What now?',
      a: ['Say it, with its cost, then look for the repeated work', 'Stay quiet until the optimal idea arrives', 'Say you cannot solve this one and move on'],
      why: 'A stated baseline earns credit and gives you something to improve.' },
    { q: 'Asked about a tool you have never used. Best answer?',
      a: ['Say so, reason from something similar, and say how you would check', 'Describe it confidently from its name', 'Say "no" and wait for the next question'],
      why: 'It shows honesty and how you learn.' },
  ],
});
