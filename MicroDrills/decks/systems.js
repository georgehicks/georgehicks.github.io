SETS.push({
  id: 'sys-blocks', topic: 'systems', title: 'System design building blocks',
  blurb: 'A way to run the question, then load balancers, caches, replicas and shards.',
  cards: [
    {
      t: 'A way to run the question', h: 270,
      steps: [
        '"Design a URL shortener." Do not draw boxes yet.',
        'Agree what it must do, and roughly how much traffic and data.',
        'Then the interface and the data.',
        'Only then the boxes, followed by where it breaks first.',
      ],
      draw() {
        const st = (y, n, l, c, s) => D.circle(34, y + 18, 15, n, { c, s }) + D.box(60, y, 290, 36, l, { c, s, size: 12 });
        return st(10, '1', 'Requirements: what must it do?', 'blue', 2) + st(62, '2', 'Numbers: 100 writes, 10k reads a second', 'blue', 2)
          + st(114, '3', 'API and data: POST /links, code → URL', 'violet', 3) + st(166, '4', 'Boxes: the simplest design that works', 'green', 4)
          + st(218, '5', 'Bottlenecks and trade-offs', 'amber', 4);
      },
      key: 'Requirements, numbers, interface, simple design, then stress it.',
      say: '"Reads far outnumber writes, so I will design for cheap reads. Is a second of delay on new links acceptable?"',
      trap: 'Opening with sharding and queues before knowing there is one user or a million.',
    },
    {
      t: 'Load balancer, stateless servers', h: 260,
      steps: [
        'One server has a limit, and when it dies everything dies.',
        'Run several behind a load balancer, which shares out requests.',
        'Keep session data out of the servers, so any of them can answer anyone.',
      ],
      draw() {
        let out = D.box(130, 10, 100, 34, 'users', { c: 'dim' }) + D.box(130, 110, 100, 44, 'server', { c: 'red', u: 2 }) + D.arrow(180, 46, 180, 108, { u: 2 })
          + D.text(180, 178, 'a single point of failure', { u: 2, c: 'red', w: 700 })
          + D.box(100, 66, 160, 36, 'load balancer', { c: 'violet', s: 2 }) + D.arrow(180, 46, 180, 64, { s: 2 });
        [0, 1, 2].forEach(i => out += D.box(20 + i * 112, 130, 96, 40, 'server ' + (i + 1), { c: 'green', s: 2, size: 12 }) + D.arrow(180, 104, 68 + i * 112, 128, { s: 2 })
          + D.arrow(68 + i * 112, 172, 180, 208, { c: 'teal', s: 3 }));
        out += D.box(90, 210, 180, 40, 'shared sessions + data', { c: 'teal', s: 3, size: 12 });
        return out;
      },
      key: 'Make servers interchangeable and you can add more, or lose one, freely.',
      say: 'Horizontal scaling adds machines; vertical makes one bigger. I scale up until it stops being sensible, then out.',
      trap: 'Forgetting the load balancer and database can be single points of failure too.',
    },
    {
      t: 'Cache the common reads', h: 260,
      steps: [
        'Look in the cache first.',
        'On a miss, read the database and keep a copy for next time.',
        'On a change, delete the copy, or it keeps serving the old value.',
      ],
      draw() {
        return D.box(10, 100, 80, 50, 'app', { c: 'blue' }) + D.box(140, 20, 110, 54, 'cache', { c: 'green', sub: 'memory: fast' }) + D.box(260, 190, 94, 54, 'database', { c: 'amber', sub: 'the truth' })
          + D.arrow(70, 98, 138, 54, { c: 'green', label: '1 get', lx: -18, ly: -6, mono: true })
          + D.arrow(78, 152, 258, 210, { c: 'amber', s: 2, label: '2 miss: read', lx: -24, ly: 16, mono: true })
          + D.arrow(86, 112, 190, 78, { c: 'green', s: 2, label: '3 store', lx: 18, ly: 12, mono: true })
          + D.arrow(92, 138, 258, 196, { c: 'red', s: 3, dash: true }) + D.text(212, 156, 'write…', { s: 3, c: 'red', mono: true, size: 12 })
          + D.mark(250, 24, '✕', { s: 3, c: 'red' }) + D.text(306, 54, 'then drop\nthe copy', { s: 3, c: 'red', size: 12 });
      },
      key: 'A cache trades freshness for speed. Decide how stale is acceptable.',
      say: 'This is cache-aside, with a time-to-live as a safety net in case an invalidation is missed.',
      trap: 'A popular key expiring and thousands of requests hitting the database at once.',
    },
    {
      t: 'Replicas', h: 260,
      steps: [
        'Reads are overloading one database.',
        'Add replicas: writes go to the primary, which copies them out to the others.',
        'Copies lag a little, so a user may not see their own change at once.',
      ],
      draw() {
        return D.box(130, 20, 100, 40, 'app', { c: 'blue' })
          + D.box(30, 140, 110, 54, 'primary', { c: 'amber', sub: 'writes' }) + D.arrow(150, 62, 90, 138, { c: 'amber', label: 'write', lx: -22, ly: 0 })
          + D.box(220, 112, 120, 44, 'replica 1', { c: 'teal', s: 2, sub: 'reads' }) + D.box(220, 178, 120, 44, 'replica 2', { c: 'teal', s: 2, sub: 'reads' })
          + D.arrow(142, 160, 218, 134, { s: 2, dash: true }) + D.arrow(142, 176, 218, 200, { s: 2, dash: true }) + D.arrow(210, 62, 280, 110, { c: 'teal', s: 2, label: 'read', lx: 22, ly: -2 })
          + D.text(180, 244, 'lag: "where is the comment I just posted?"', { s: 3, c: 'red', size: 12, w: 700 });
      },
      key: 'Replicas scale reads and survive failures. They do not scale writes.',
      say: 'For read-your-own-writes I would read from the primary just after that user writes.',
      trap: 'Assuming a replica is a backup. A bad delete replicates too.',
    },
    {
      t: 'Sharding', h: 260,
      steps: [
        'Writes or data outgrow one primary.',
        'Split the data across several databases by a shard key.',
        'Choose the key badly and one shard takes most of the load.',
      ],
      draw() {
        const db = (x, l, sub, c, o) => D.box(x, 120, 100, 80, l, { c, sub, ...o });
        return D.box(110, 14, 140, 44, 'router', { c: 'violet', s: 2, sub: 'by user id', size: 12 })
          + D.box(130, 120, 100, 80, 'one database', { c: 'red', u: 2, sub: 'full', size: 12 })
          + db(10, 'shard 1', 'ids 0,3,6', 'teal', { s: 2 }) + db(130, 'shard 2', 'ids 1,4,7', 'teal', { s: 2 }) + db(250, 'shard 3', 'ids 2,5,8', 'teal', { s: 2 })
          + D.arrow(180, 60, 60, 118, { s: 2 }) + D.arrow(180, 60, 180, 118, { s: 2 }) + D.arrow(180, 60, 300, 118, { s: 2 })
          + db(130, 'shard 2 🔥', 'one huge\ncustomer', 'red', { s: 3 }) + D.text(180, 232, 'a hot shard: split by load, not just count', { s: 3, c: 'red', size: 12 });
      },
      key: 'Sharding scales writes, and makes anything that spans shards harder.',
      say: 'I shard late. Better queries, indexes, caching and a bigger machine come first.',
      trap: 'Picking a key such as signup date, so every new write lands on the newest shard.',
    },
  ],
  quiz: [
    { q: 'First step when asked to design a chat app?',
      a: ['Pin down features and scale', 'Draw the microservices', 'Choose the database'],
      why: 'The design follows from what it must do and how much.' },
    { q: 'Reads are 100 times writes and the database is straining. Cheapest first moves?',
      a: ['Index well, then cache or add read replicas', 'Shard immediately', 'Rewrite it as microservices'],
      why: 'Sharding is for write or data limits and is costly to undo.' },
    { q: 'A user updates their name, reloads and sees the old one. Likely with replicas?',
      a: ['Replication lag', 'A failed write', 'A wrong shard key'],
      why: 'The read reached a copy that had not caught up.' },
  ],
});

SETS.push({
  id: 'sys-data', topic: 'systems', title: 'Databases: indexes and transactions',
  blurb: 'Why a query is slow, and how data stays right when many write at once.',
  cards: [
    {
      t: 'What an index does', h: 260,
      steps: [
        'Without an index, finding one email means reading every row.',
        'An index is a sorted structure, so the database can jump to the match.',
        'The cost: it takes space, and every write must update it.',
      ],
      draw() {
        let out = D.text(70, 16, 'table scan', { c: 'red', w: 800, size: 12 });
        for (let i = 0; i < 7; i++) out += D.box(14, 28 + i * 28, 112, 22, 'row ' + (i + 1), { c: 'red', size: 11, r: 4 });
        out += D.text(266, 16, 'B-tree index', { s: 2, c: 'green', w: 800, size: 12 })
          + D.box(234, 32, 64, 30, 'm', { c: 'green', s: 2, mono: true }) + D.box(180, 96, 64, 30, 'f', { c: 'green', s: 2, mono: true }) + D.box(286, 96, 64, 30, 't', { c: 'line', s: 2, mono: true })
          + D.box(150, 160, 64, 30, 'a–e', { c: 'line', s: 2, mono: true }) + D.box(224, 160, 70, 30, 'sam@ ✓', { c: 'green', s: 2, mono: true, size: 11 })
          + D.arrow(250, 64, 218, 94, { c: 'green', s: 2 }) + D.arrow(280, 64, 312, 94, { c: 'line', s: 2 }) + D.arrow(200, 128, 186, 158, { c: 'line', s: 2 }) + D.arrow(224, 128, 256, 158, { c: 'green', s: 2 })
          + D.text(266, 220, 'every INSERT updates\nthe table and the index', { s: 3, c: 'amber', size: 12, w: 700 });
        return out;
      },
      key: 'An index makes reads fast by doing extra work on every write.',
      say: 'I index what I filter, join and sort on, and read the query plan to confirm it is used.',
      trap: 'Indexing every column. Writes slow down and most indexes are never used.',
    },
    {
      t: 'Column order matters', h: 260,
      steps: [
        'An index on (last, first) is sorted by last name, then first.',
        'Searching by last name, or both, can use it.',
        'Searching by first name alone usually cannot: those are scattered.',
      ],
      draw() {
        const rows = [['Diaz', 'Ana'], ['Diaz', 'Ben'], ['Okafor', 'Ana'], ['Okafor', 'Zed'], ['Wu', 'Ana']];
        const r = (i, c, o) => D.box(80, 22 + i * 30, 200, 24, rows[i].join(',  '), { c, r: 5, size: 12, mono: true, ...o });
        return rows.map((_, i) => r(i, 'line', {})).join('') + r(2, 'green', { s: 2, u: 3, fill: 0.45 }) + r(3, 'green', { s: 2, u: 3, fill: 0.45 })
          + D.text(180, 192, "WHERE last = 'Okafor'  → one block ✓", { s: 2, u: 3, c: 'green', mono: true, size: 12 })
          + [0, 2, 4].map(i => r(i, 'red', { s: 3, fill: 0.45 })).join('')
          + D.text(180, 192, "WHERE first = 'Ana'  → all over ✕", { s: 3, c: 'red', mono: true, size: 12 })
          + D.text(180, 232, 'like a phone book', { s: 3, c: 'dim' });
      },
      key: 'A composite index is used from the left. Put the columns you always filter on first.',
      say: 'For WHERE team = ? ORDER BY created, I would index (team, created).',
      trap: 'Wrapping the column in a function, such as lower(email), which a plain index cannot serve.',
    },
    {
      t: 'Transactions: all or nothing', h: 260,
      steps: [
        'Moving money takes two writes.',
        'If the system fails between them, money vanishes.',
        'Inside a transaction, both happen or neither does.',
      ],
      draw() {
        return D.box(30, 30, 120, 60, 'Ana', { c: 'blue', sub: '$100 → $60' }) + D.box(210, 30, 120, 60, 'Ben', { c: 'teal', sub: '$0 → $40' })
          + D.arrow(152, 60, 208, 60, { c: 'amber', label: '$40' })
          + D.mark(180, 112, '⚡', { s: 2, u: 3, c: 'red', r: 14 }) + D.text(180, 142, 'crash: Ana paid, Ben got nothing', { s: 2, u: 3, c: 'red', w: 700, size: 12 })
          + D.code(60, 108, 240, 80, 'BEGIN\n  UPDATE … ana − 40\n  UPDATE … ben + 40\nCOMMIT   // or ROLLBACK', { s: 3, c: 'green' })
          + D.text(180, 220, 'ACID: Atomic, Consistent,\nIsolated, Durable', { s: 3, c: 'dim', size: 12 });
      },
      key: 'A transaction turns several changes into one that either happened or did not.',
      say: 'Isolation levels trade safety for speed: how much one transaction can see of another in progress.',
      trap: 'Calling a slow outside service while a transaction is open. Locks are held the whole time.',
    },
    {
      t: 'Two writers, one row', h: 270,
      steps: [
        'Two requests read stock = 1 at the same moment.',
        'Both decide it is available and both write 0. One item, sold twice.',
        'Let the database check and change in one step.',
      ],
      draw() {
        return D.box(130, 10, 100, 36, 'stock: 1', { c: 'amber', mono: true })
          + D.box(14, 80, 100, 36, 'buyer A', { c: 'blue' }) + D.box(246, 80, 100, 36, 'buyer B', { c: 'violet' })
          + D.arrow(130, 40, 70, 78, { c: 'blue', label: 'reads 1', lx: -20, ly: -4 }) + D.arrow(230, 40, 290, 78, { c: 'violet', label: 'reads 1', lx: 20, ly: -4 })
          + D.box(14, 140, 100, 36, 'sold ✓', { c: 'red', s: 2 }) + D.box(246, 140, 100, 36, 'sold ✓', { c: 'red', s: 2 })
          + D.arrow(64, 118, 64, 138, { s: 2 }) + D.arrow(296, 118, 296, 138, { s: 2 })
          + D.code(10, 196, 340, 62, 'UPDATE items SET stock = stock - 1\n WHERE id = 7 AND stock > 0\n-- 0 rows changed → sold out', { s: 3, c: 'green' });
      },
      key: 'Read, decide, write is a race. Make the decision and the write one atomic step.',
      say: 'Options are an atomic conditional update, a row lock with SELECT … FOR UPDATE, or optimistic version numbers.',
      trap: 'Believing a transaction alone fixes this at every isolation level. It may not.',
    },
    {
      t: 'The N+1 query', h: 260,
      steps: [
        'You fetch 50 posts with one query.',
        'Then loop and fetch each author: 50 more round trips.',
        'Fetch them together with a join, or one query for all the ids.',
      ],
      draw() {
        let out = D.box(10, 100, 70, 50, 'app', { c: 'blue' }) + D.box(280, 100, 70, 50, 'db', { c: 'amber' })
          + D.arrow(82, 110, 278, 110, { c: 'ink', label: '1: SELECT posts', mono: true });
        for (let i = 0; i < 8; i++) out += D.line(82, 136 + i * 9, 278, 136 + i * 9, { c: 'red', s: 2, u: 3 });
        out += D.text(180, 224, '+ 50 SELECT author …', { s: 2, u: 3, c: 'red', mono: true, w: 700 })
          + D.arrow(82, 140, 278, 140, { c: 'green', s: 3, label: 'WHERE id IN (…)', ly: 14, mono: true })
          + D.text(180, 200, '2 queries instead of 51', { s: 3, c: 'green', w: 800 });
        return out;
      },
      key: 'A query inside a loop is a query per row. Batch it.',
      say: 'ORMs make this easy to miss, so I log queries and look for the repeated one.',
      trap: 'It looks fine with 5 rows in development and falls over with 5,000 in production.',
    },
  ],
  quiz: [
    { q: 'A table has an index on (team_id, created_at). Which query cannot use it well?',
      a: ['Filtering only by created_at', 'Filtering only by team_id', 'Filtering by team_id, sorted by created_at'],
      why: 'The index is sorted by team first.' },
    { q: 'A page makes 201 queries to list 200 orders with their customers. Name and fix?',
      a: ['N+1: load the customers in one batch or join', 'Missing transaction: wrap them all in one', 'Replication lag: read from the primary'],
      why: 'One query per row is the pattern.' },
    { q: 'Two people book the last seat at the same moment. What prevents it?',
      a: ['An atomic conditional update or a row lock', 'Checking availability in the browser first', 'Adding an index on the seat number'],
      why: 'The check and the write must be one step on the database.' },
  ],
});
