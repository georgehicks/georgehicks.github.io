SETS.push({
  id: 'js-core', topic: 'js', title: 'JavaScript: what they ask',
  blurb: 'The event loop, async/await, closures and references.',
  cards: [
    {
      t: 'One thread and a queue', h: 270,
      steps: [
        'Your JavaScript runs one thing at a time, on the call stack.',
        'Timers, clicks and network replies wait their turn in a queue.',
        'When the stack is empty, the event loop moves the next callback onto it.',
      ],
      draw() {
        let out = D.box(14, 40, 140, 190, '', { c: 'amber', fill: 0.05 }) + D.text(84, 26, 'Call stack', { c: 'amber', w: 800 })
          + D.box(26, 184, 116, 34, 'main()', { c: 'amber', mono: true }) + D.box(26, 144, 116, 34, 'render()', { c: 'amber', mono: true });
        out += D.text(276, 26, 'Queue', { s: 2, c: 'blue', w: 800 });
        ['click', 'timer', 'response'].forEach((l, i) => out += D.box(206, 40 + i * 42, 140, 34, l, { c: 'blue', s: 2, mono: true }));
        out += D.arrow(204, 168, 156, 168, { c: 'green', s: 3 }) + D.flow('M276 150 C276 200 220 200 156 168', { c: 'green', s: 3 })
          + D.text(276, 196, 'event loop:\n"stack empty?\nnext!"', { s: 3, c: 'green', size: 12 })
          + D.text(180, 254, 'a long loop here freezes the whole page', { s: 3, c: 'red', size: 12 });
        return out;
      },
      key: 'Nothing interrupts running code. Everything else waits for the stack to empty.',
      say: 'Async work is done by the browser or runtime; only the callback comes back to the single thread.',
      trap: 'setTimeout(fn, 0) does not run now. It runs after the current code and anything queued ahead.',
    },
    {
      t: 'Promises jump the queue', h: 280,
      steps: [
        'Four lines. What order do they print?',
        'Synchronous code runs first: 1, then 4.',
        'Promise callbacks are microtasks: all of them run before the next task. So 3.',
        'The timer is an ordinary task, so 2 comes last.',
      ],
      draw() {
        const out = (x, l, c, s) => D.circle(x, 238, 22, l, { c, s, size: 17 });
        return D.code(10, 10, 340, 80, 'log(1)\nsetTimeout(() => log(2), 0)\nPromise.resolve().then(() => log(3))\nlog(4)')
          + D.box(10, 108, 164, 66, 'microtasks', { c: 'violet', s: 3, sub: 'then, await' }) + D.box(186, 108, 164, 66, 'tasks', { c: 'blue', s: 3, sub: 'timers, events, I/O' })
          + D.text(180, 188, 'drain all of the left, then one from the right', { s: 3, c: 'dim', size: 11 })
          + out(60, '1', 'green', 2) + out(130, '4', 'green', 2) + out(210, '3', 'violet', 3) + out(290, '2', 'blue', 4)
          + D.arrow(84, 238, 106, 238, { s: 2 }) + D.arrow(154, 238, 186, 238, { s: 3 }) + D.arrow(234, 238, 266, 238, { s: 4 });
      },
      key: 'Sync code, then every microtask, then the next task.',
      say: 'That is why a promise chain that keeps queuing itself can starve timers and rendering.',
      trap: 'Answering 1 4 2 3 because the timeout was written first.',
    },
    {
      t: 'await pauses the function', h: 260,
      steps: [
        'await suspends this function, not the thread. Other code keeps running.',
        'Awaiting one after another makes independent requests wait in line.',
        'Start them together, then await them all.',
      ],
      draw() {
        const bar = (x, y, w, l, c, o) => D.box(x, y, w, 30, l, { c, size: 12, fill: 0.45, r: 6, ...o });
        return D.code(10, 10, 340, 46, 'const user = await getUser()\nconst news = await getNews()', { u: 3 })
          + D.code(10, 10, 340, 46, 'const [user, news] =\n  await Promise.all([getUser(), getNews()])', { s: 3, c: 'green' })
          + D.text(14, 82, 'one after another', { a: 'start', s: 2, c: 'red', w: 700, size: 12 })
          + bar(14, 96, 150, 'user', 'red', { s: 2 }) + bar(166, 96, 150, 'news', 'red', { s: 2 }) + D.text(344, 111, '2s', { s: 2, c: 'red', w: 800 })
          + D.text(14, 160, 'together', { a: 'start', s: 3, c: 'green', w: 700, size: 12 })
          + bar(14, 174, 150, 'user', 'green', { s: 3 }) + bar(14, 208, 150, 'news', 'green', { s: 3 }) + D.text(190, 208, '1s', { s: 3, c: 'green', w: 800 });
      },
      key: 'await is a pause point. Anything independent should be started before you pause.',
      say: 'Promise.all fails fast on the first rejection; allSettled waits for every result.',
      trap: 'Forgetting that await inside forEach is not waited for. Use for…of, or map with Promise.all.',
    },
    {
      t: 'Closures: functions remember', h: 260,
      steps: [
        'makeCounter has a local variable, n.',
        'It returns a function that uses n.',
        'makeCounter has finished, yet n lives on, private to that function.',
      ],
      draw() {
        return D.code(10, 10, 340, 100, 'function makeCounter() {\n  let n = 0\n  return () => ++n\n}\nconst next = makeCounter()')
          + D.box(30, 140, 130, 52, 'next', { c: 'blue', s: 2, sub: '() => ++n', mono: true })
          + D.arrow(162, 166, 206, 166, { c: 'green', s: 3 })
          + D.box(210, 132, 120, 68, '🎒 n = 2', { c: 'green', s: 3, sub: 'kept alive', mono: true })
          + D.text(180, 230, 'next() → 1    next() → 2', { s: 3, mono: true, c: 'dim' });
      },
      key: 'A function carries the variables from where it was created, not from where it is called.',
      say: 'Closures give private state, and they are behind callbacks, modules and React hooks.',
      trap: 'It captures the variable of that moment\'s scope. In React, an old closure can keep reading an old render\'s value.',
    },
    {
      t: 'Same value or same thing?', h: 260,
      steps: [
        'Primitives like numbers and strings are copied by value.',
        'Objects are not copied: both names refer to one object.',
        'Spread makes a new outer object. Nested objects are still shared.',
      ],
      draw() {
        return D.code(10, 12, 160, 46, 'let x = 1, y = x\ny = 2   // x is 1') + D.box(186, 12, 70, 46, 'x: 1', { c: 'teal', mono: true }) + D.box(272, 12, 70, 46, 'y: 2', { c: 'teal', mono: true })
          + D.code(10, 84, 160, 46, 'const b = a\nb.n = 2  // a.n too', { s: 2 }) + D.box(186, 84, 40, 46, 'a', { c: 'blue', s: 2, mono: true }) + D.box(232, 84, 40, 46, 'b', { c: 'blue', s: 2, mono: true })
          + D.box(296, 84, 54, 46, 'n: 2', { c: 'amber', s: 2, mono: true }) + D.arrow(206, 132, 306, 132, { c: 'amber', s: 2, bend: 16 }) + D.arrow(274, 107, 294, 107, { c: 'amber', s: 2 })
          + D.code(10, 164, 160, 46, 'const c = { ...a }', { s: 3 })
          + D.box(186, 164, 60, 36, 'a', { c: 'blue', s: 3, mono: true }) + D.box(186, 214, 60, 36, 'c', { c: 'violet', s: 3, mono: true })
          + D.box(284, 188, 66, 38, 'a.tags', { c: 'red', s: 3, mono: true, size: 12 }) + D.arrow(248, 182, 282, 200, { c: 'red', s: 3 }) + D.arrow(248, 232, 282, 214, { c: 'red', s: 3 });
      },
      key: 'A variable holding an object holds a reference to it.',
      say: 'It is why React and other tools ask for new objects on change: they compare references.',
      trap: 'Thinking const makes an object unchangeable. It only stops the name being reassigned.',
    },
  ],
  quiz: [
    { q: 'A click handler runs a 3-second loop. What does the user see?',
      a: ['The page ignores input until the loop ends', 'The loop runs in the background', 'Only that button stops responding'],
      why: 'One thread: nothing else runs until the stack empties.' },
    { q: 'Which prints first: a resolved promise\'s then, or a setTimeout of 0?',
      a: ['The then callback', 'The timeout callback', 'It is random from run to run'],
      why: 'Microtasks run before the next task.' },
    { q: 'copy = { ...user }; copy.address.city = "Oslo". What happens to user?',
      a: ['Its city changes too', 'It stays unchanged', 'It throws an error'],
      why: 'Spread is shallow: address is the same object in both.' },
  ],
});
