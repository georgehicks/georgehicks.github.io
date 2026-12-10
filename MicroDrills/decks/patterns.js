SETS.push({
  id: 'pat-gof', topic: 'patterns', title: 'Five patterns you already use',
  blurb: 'Observer, Strategy, Adapter, Decorator and Factory, as the problems they solve.',
  cards: [
    {
      t: 'Observer: "tell me when it changes"', h: 250,
      steps: [
        'Something changes, and several parts of the app care.',
        'Instead of the source calling each one by name, they subscribe.',
        'On change it notifies the list. New listeners join without editing the source.',
      ],
      draw() {
        let out = D.box(16, 92, 100, 60, 'Cart', { c: 'amber', sub: 'the subject' });
        ['Badge', 'Total', 'Analytics'].forEach((l, i) => {
          const y = 20 + i * 72;
          out += D.box(236, y, 108, 44, l, { c: 'blue' });
          out += D.arrow(234, y + 22, 120, 122, { c: 'dim', s: 2, u: 3, dash: true });
          out += D.arrow(118, 122, 234, y + 22, { c: 'amber', s: 3 }) + D.flow(`M118 122 L234 ${y + 22}`, { c: 'amber', s: 3 });
        });
        out += D.text(168, 24, 'subscribe', { s: 2, u: 3, c: 'dim' }) + D.text(150, 190, 'notify()', { s: 3, c: 'amber', mono: true });
        out += D.box(236, 222, 108, 26, '+ Toast', { c: 'green', s: 3, dash: true, size: 12 });
        return out;
      },
      key: 'The publisher does not know who is listening. That is the decoupling.',
      say: 'DOM events, reactive state and webhooks are all this idea.',
      trap: 'Forget to unsubscribe and you leak memory and run handlers for screens that are gone.',
    },
    {
      t: 'Strategy: swap the algorithm', h: 260,
      steps: [
        'A growing if/else picks between ways of doing one job.',
        'Give each way its own function or object, all with the same shape.',
        'The caller takes one and uses it. A new way is a new piece, with no edit to the caller.',
      ],
      draw() {
        return D.box(40, 20, 280, 130, '', { c: 'red', u: 2, fill: 0.07 })
          + D.text(60, 85, 'if (type === "card") { … }\nelse if (type === "paypal") { … }\nelse if (type === "bank") { … }\nelse if (type === "…") { … }', { a: 'start', mono: true, size: 12, u: 2 })
          + D.box(110, 16, 140, 52, 'Checkout', { c: 'amber', s: 2, sub: 'pay(amount)', mono: true })
          + D.box(132, 92, 96, 36, 'a strategy', { c: 'ink', s: 2, dash: true, size: 12 })
          + D.arrow(180, 70, 180, 90, { s: 2 })
          + ['Card', 'PayPal', 'Bank'].map((l, i) => D.box(14 + i * 114, 178, 104, 52, l, { c: 'blue', s: 2, sub: 'pay()', mono: true })).join('')
          + D.arrow(66, 176, 160, 132, { c: 'blue', s: 3 }) + D.flow('M66 176 L160 132', { c: 'blue', s: 3 })
          + D.arrow(180, 176, 180, 132, { c: 'line', s: 3, head: false, dash: true }) + D.arrow(294, 176, 200, 132, { c: 'line', s: 3, head: false, dash: true })
          + D.text(180, 248, 'plug one in at runtime', { c: 'dim', s: 3, size: 12 });
      },
      key: 'Swap the algorithm, keep the caller.',
      say: 'With first-class functions a strategy is often just a function you pass in, like a sort comparator.',
      trap: 'Two stable branches do not need a pattern. An if is fine.',
    },
    {
      t: 'Adapter: translate at the edge', h: 250,
      steps: [
        'Your code expects one shape. The library offers another.',
        'An adapter sits between them and translates.',
        'Change vendors by writing a new adapter. Your code never notices.',
      ],
      draw() {
        return D.box(8, 62, 96, 62, 'Your code', { c: 'blue', sub: 'send(msg)', mono: true })
          + D.box(254, 62, 98, 62, 'Vendor A', { c: 'red', sub: 'postV2({…})', mono: true })
          + D.text(180, 93, '✕', { c: 'red', size: 26, u: 2 })
          + D.box(132, 62, 96, 62, 'Adapter', { c: 'amber', s: 2, sub: 'translates' })
          + D.arrow(106, 93, 130, 93, { s: 2, c: 'ink' }) + D.arrow(230, 93, 252, 93, { s: 2, c: 'ink' })
          + D.flow('M106 93 L252 93', { s: 2, c: 'amber', r: 3 })
          + D.box(132, 160, 96, 54, 'Adapter 2', { c: 'amber', s: 3, dash: true })
          + D.box(254, 160, 98, 54, 'Vendor B', { c: 'green', s: 3, sub: 'emit(x, y)', mono: true })
          + D.arrow(56, 126, 130, 186, { s: 3, c: 'green' }) + D.arrow(230, 187, 252, 187, { s: 3, c: 'green' })
          + D.text(62, 200, 'unchanged', { c: 'green', s: 3, w: 700 });
      },
      key: 'Translate at the boundary so foreign shapes do not spread through your code.',
      say: 'I wrap third-party SDKs this way, which also makes them easy to fake in tests.',
      trap: 'An adapter changes an interface to fit. A facade simplifies one. They are not the same.',
    },
    {
      t: 'Decorator: wrap to add', h: 270,
      steps: [
        'Start with a handler that does the real work.',
        'Wrap it: same interface, one extra duty, such as auth.',
        'Stack wrappers. A request passes in through each layer and back out.',
      ],
      draw() {
        return D.box(14, 20, 332, 226, '', { c: 'violet', s: 3, fill: 0.07 }) + D.text(180, 36, 'logging', { s: 3, c: 'violet', w: 800 })
          + D.box(54, 50, 252, 166, '', { c: 'blue', s: 2, fill: 0.08 }) + D.text(180, 66, 'auth', { s: 2, c: 'blue', w: 800 })
          + D.box(108, 96, 144, 76, 'getOrders()', { c: 'amber', sub: 'the real work', mono: true })
          + D.arrow(4, 134, 106, 134, { c: 'green', s: 3 }) + D.arrow(254, 134, 356, 134, { c: 'green', s: 3 })
          + D.flow('M4 134 L356 134', { c: 'green', s: 3, dur: 2.6, count: 2 })
          + D.text(40, 122, 'request', { s: 3, c: 'green', size: 11 }) + D.text(322, 122, 'response', { s: 3, c: 'green', size: 11 })
          + D.text(180, 262, 'logging(auth(getOrders))', { s: 3, mono: true, c: 'dim' });
      },
      key: 'Add behaviour by wrapping, not by editing.',
      say: 'HTTP middleware is the everyday form. Order matters: authenticate before anything that needs to know the user.',
      trap: 'A deep stack of wrappers makes control flow hard to trace.',
    },
    {
      t: 'Factory: one place that builds', h: 260,
      steps: [
        'Creating the right object takes decisions: which type, with what settings.',
        'Put those decisions in one place.',
        'Callers ask for what they need and get something with a known interface.',
      ],
      draw() {
        let out = '';
        [0, 1, 2].forEach(i => {
          const y = 18 + i * 78;
          out += D.box(8, y, 106, 62, 'caller ' + (i + 1), { c: 'line', sub: 'if prod…\nif test…', mono: true, size: 12, u: 2 });
          out += D.box(8, y, 106, 62, 'caller ' + (i + 1), { c: 'blue', s: 2, size: 12 });
          out += D.arrow(116, y + 31, 136, 127, { s: 2, c: 'dim' });
        });
        out += D.text(240, 127, 'the same choices,\ncopied three times', { c: 'red', u: 2, w: 700 });
        out += D.box(140, 90, 100, 74, 'Factory', { c: 'amber', s: 2, sub: 'makeStore()', mono: true });
        ['S3 store', 'Disk store', 'Fake store'].forEach((l, i) => {
          out += D.box(266, 36 + i * 74, 86, 40, l, { c: 'green', s: 3, size: 12 }) + D.arrow(242, 127, 264, 56 + i * 74, { c: 'green', s: 3 });
        });
        out += D.text(180, 250, 'all share: save() · load()', { s: 3, mono: true, c: 'dim' });
        return out;
      },
      key: 'Separate choosing and building from using.',
      say: 'It centralises construction so config or tests can substitute implementations. Dependency injection takes this further.',
      trap: 'A factory around one plain constructor is only noise.',
    },
  ],
  quiz: [
    { q: 'Several widgets must refresh when the cart changes, and more are coming.',
      a: ['Observer', 'Factory', 'Adapter'],
      why: 'Widgets subscribe, and the cart never needs to know their names.' },
    { q: 'A new vendor SDK uses method names unlike the interface your code expects.',
      a: ['Adapter', 'Decorator', 'Observer'],
      why: 'Translate at the edge and leave the rest of the code alone.' },
    { q: 'You want retries and timing logs around an API client without changing it.',
      a: ['Decorator', 'Strategy', 'Factory'],
      why: 'Wrap it with the same interface and add the duty outside.' },
  ],
});

SETS.push({
  id: 'pat-fail', topic: 'patterns', title: 'Patterns for when things fail',
  blurb: 'Timeouts, retries, idempotency, circuit breakers and queues.',
  cards: [
    {
      t: 'Timeouts', h: 250,
      steps: [
        'Over a network a call may not fail. It may just hang.',
        'Waiting calls pile up until the caller runs out of room too.',
        'A timeout turns "forever" into an error you can handle.',
      ],
      draw() {
        let out = D.box(10, 80, 100, 90, 'Your API', { c: 'blue' }) + D.box(250, 80, 100, 90, 'Slow\nservice', { c: 'red' })
          + D.arrow(112, 125, 248, 125, { c: 'dim', dash: true }) + D.text(180, 108, '…', { size: 22, c: 'dim', u: 3 });
        for (let i = 0; i < 5; i++) out += D.box(118 + i * 24, 140 + i * 9, 30, 22, '⏳', { c: 'amber', s: 2, u: 3, size: 11, r: 5 });
        out += D.text(180, 224, 'threads and connections used up', { c: 'amber', s: 2, u: 3, w: 700 });
        out += D.circle(180, 62, 22, '2s', { c: 'green', s: 3 }) + D.mark(180, 125, '✕', { s: 3, c: 'red' })
          + D.arrow(166, 150, 114, 150, { c: 'green', s: 3, label: 'error, now', ly: 16, tc: 'green' })
          + D.text(180, 224, 'give up, free the resource, respond', { c: 'green', s: 3, w: 700 });
        return out;
      },
      key: 'Every remote call needs a deadline.',
      say: 'I set it from how long the caller can afford to wait, and pass the remaining time downstream.',
      trap: 'A timeout does not mean it did not happen. The other side may have finished the work.',
    },
    {
      t: 'Retry, politely', h: 260,
      steps: [
        'Many failures are brief, so trying again often works.',
        'Back off: wait longer each time, and stop after a few tries.',
        'Add randomness, so a thousand clients do not all return at the same instant.',
      ],
      draw() {
        const tl = (y, c, s, xs) => D.line(20, y, 345, y, { c: 'line', s }) + xs.map(x => D.circle(x, y, 7, '', { c, s, fill: 0.9 })).join('');
        return D.text(20, 22, 'hammering', { a: 'start', c: 'red', w: 700, u: 2 }) + tl(46, 'red', 0, [30, 46, 62, 78, 94, 110, 126, 142])
          + D.text(20, 88, 'backoff', { a: 'start', c: 'amber', w: 700, s: 2 }) + tl(126, 'amber', 2, [30, 70, 150, 310])
          + D.text(50, 111, '1s', { s: 2, size: 11, c: 'dim' }) + D.text(110, 111, '2s', { s: 2, size: 11, c: 'dim' }) + D.text(230, 111, '4s', { s: 2, size: 11, c: 'dim' })
          + D.text(20, 172, 'backoff + jitter, three clients', { a: 'start', c: 'green', w: 700, s: 3 })
          + tl(194, 'green', 3, [30, 62, 138, 268]) + tl(218, 'blue', 3, [30, 84, 176, 330]) + tl(242, 'violet', 3, [30, 74, 124, 296]);
      },
      key: 'Retry with backoff, jitter and a limit.',
      say: 'Retry only transient errors such as timeouts, 429 and 503, never a 400, and do it at one layer.',
      trap: 'Three layers that each try three times make 27 calls to a service already struggling.',
    },
    {
      t: 'Idempotency', h: 270,
      steps: [
        'The charge succeeds, but the reply gets lost.',
        'The client retries. With no protection, you charge twice.',
        'Send a unique key. The server remembers it and returns the first result instead.',
      ],
      draw() {
        return D.box(10, 10, 90, 36, 'Client', { c: 'blue' }) + D.box(260, 10, 90, 36, 'Server', { c: 'amber' })
          + D.line(55, 48, 55, 262, { c: 'line', dash: true }) + D.line(305, 48, 305, 262, { c: 'line', dash: true })
          + D.arrow(55, 74, 303, 74, { c: 'ink', label: 'charge $20' }) + D.mark(330, 74, '$')
          + D.arrow(303, 106, 160, 106, { c: 'red', dash: true, head: false }) + D.mark(150, 106, '✕', { c: 'red' })
          + D.arrow(55, 140, 303, 140, { c: 'ink', s: 2, u: 3, label: 'retry: charge $20' }) + D.mark(330, 140, '$', { s: 2, u: 3, c: 'red' })
          + D.text(180, 168, 'charged twice', { c: 'red', s: 2, u: 3, w: 800 })
          + D.arrow(55, 150, 303, 150, { c: 'ink', s: 3, label: 'retry: charge $20, key=a91' })
          + D.box(244, 166, 108, 40, 'seen a91', { c: 'green', s: 3, sub: 'don\'t redo', size: 12 })
          + D.arrow(303, 232, 57, 232, { c: 'green', s: 3, label: 'same receipt as before' });
      },
      key: 'Idempotent means doing it twice has the same effect as once. That is what makes retries safe.',
      say: 'GET, PUT and DELETE are defined as idempotent and POST is not, so payment APIs accept idempotency keys.',
      trap: 'Create the key once per intention, not once per attempt.',
    },
    {
      t: 'Circuit breaker', h: 270,
      steps: [
        'Closed: calls flow through, and failures are counted.',
        'Too many failures and it opens. Calls fail at once, and the sick service gets air.',
        'After a pause it goes half-open and lets a trial through. Success closes it; failure opens it again.',
      ],
      draw() {
        return D.circle(70, 70, 48, 'Closed', { c: 'green' }) + D.text(70, 134, 'calls pass', { c: 'green', size: 12 })
          + D.circle(290, 70, 48, 'Open', { c: 'red', s: 2 }) + D.text(290, 134, 'fail fast', { c: 'red', size: 12, s: 2 })
          + D.arrow(122, 60, 238, 60, { c: 'red', s: 2, bend: -18, label: 'too many failures', ly: -22, tc: 'red' })
          + D.circle(180, 204, 48, 'Half-\nopen', { c: 'amber', s: 3 }) + D.text(180, 262, 'one trial call', { c: 'amber', size: 12, s: 3 })
          + D.arrow(286, 150, 232, 204, { c: 'amber', s: 3, bend: 12 }) + D.text(314, 188, 'after a\npause', { s: 3, size: 11, c: 'amber' })
          + D.arrow(130, 204, 66, 148, { c: 'green', s: 3, bend: 14 }) + D.text(60, 196, 'success', { s: 3, size: 11, c: 'green' })
          + D.arrow(212, 166, 254, 108, { c: 'red', s: 3 }) + D.text(206, 130, 'failure', { s: 3, size: 11, c: 'red' });
      },
      key: 'Stop knocking on a door that is down.',
      say: 'Pair it with a fallback: cached data, a default, or a clear "temporarily unavailable".',
      trap: 'It is not a retry. Retries handle blips; the breaker handles outages.',
    },
    {
      t: 'Queues and backpressure', h: 250,
      steps: [
        'Traffic arrives in bursts, but work gets done at a steady rate.',
        'A queue holds the difference, so the caller is not kept waiting.',
        'Bound the queue, and set aside messages that keep failing (a dead-letter queue).',
      ],
      draw() {
        let out = D.box(8, 60, 76, 70, 'Burst', { c: 'pink', sub: '500 jobs' }) + D.box(276, 60, 76, 70, 'Worker', { c: 'blue', sub: '10 / sec' })
          + D.arrow(86, 95, 112, 95) + D.arrow(248, 95, 274, 95)
          + D.box(114, 72, 132, 46, '', { c: 'amber', s: 2 }) + D.text(180, 58, 'queue', { s: 2, c: 'amber', w: 700 });
        for (let i = 0; i < 6; i++) out += D.box(121 + i * 20, 80, 16, 30, '', { c: 'amber', s: 2, r: 3, fill: 0.8 });
        out += D.flow('M10 150 L180 150', { c: 'pink', count: 5, dur: 1 }) + D.flow('M182 150 L350 150', { c: 'blue', count: 2, dur: 2.4 });
        out += D.arrow(180, 120, 180, 182, { c: 'red', s: 3 }) + D.box(110, 184, 140, 40, 'dead letters', { c: 'red', s: 3, sub: 'look at these later' })
          + D.text(180, 30, 'full? reject or slow the sender', { s: 3, c: 'amber', size: 12 });
        return out;
      },
      key: 'A queue absorbs spikes. It cannot fix a permanent shortage of capacity.',
      say: 'Most queues deliver at least once, so consumers must be idempotent.',
      trap: 'An unbounded queue only hides the outage until memory or patience runs out.',
    },
  ],
  quiz: [
    { q: 'A payment request timed out. What now?',
      a: ['Retry with the same idempotency key', 'Retry with a new key so it counts as fresh', 'Assume it failed and ask the user to pay again'],
      why: 'You cannot know whether it happened. The same key makes asking again safe.' },
    { q: 'A dependency has been down for five minutes and every request waits 10 s on it.',
      a: ['A circuit breaker with a fallback', 'More retries on each request', 'A longer timeout'],
      why: 'Fail fast, protect yourself and give it room to recover.' },
    { q: 'Why add jitter to backoff?',
      a: ['So clients do not all retry at the same moment', 'So each retry comes faster than the last', 'So error timing is harder to guess'],
      why: 'Synchronised retries arrive as repeated spikes. Randomness spreads them out.' },
  ],
});
