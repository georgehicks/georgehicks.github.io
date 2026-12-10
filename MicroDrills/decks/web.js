SETS.push({
  id: 'web-request', topic: 'web', title: 'What happens when you hit Enter',
  blurb: 'The classic question: DNS, a secure connection, the request, caches and rendering.',
  cards: [
    {
      t: 'Find the address (DNS)', h: 260,
      steps: [
        'The browser has a name, but the network needs an IP address.',
        'It asks a resolver, which may already have the answer cached.',
        'If not, the resolver asks down the chain: root, then .com, then the domain itself.',
      ],
      draw() {
        return D.box(10, 20, 100, 48, 'Browser', { c: 'blue', sub: 'shop.com?' })
          + D.box(130, 20, 100, 48, 'Resolver', { c: 'violet', s: 2, sub: 'has a cache' }) + D.arrow(112, 44, 128, 44, { s: 2 })
          + ['root', '.com', 'shop.com'].map((l, i) => D.box(250, 20 + i * 64, 100, 46, l, { c: 'teal', s: 3, sub: ['who has .com?', 'who has shop?', 'here it is'][i] })).join('')
          + D.arrow(232, 36, 248, 36, { c: 'teal', s: 3 }) + D.arrow(214, 70, 248, 106, { c: 'teal', s: 3 }) + D.arrow(190, 70, 248, 166, { c: 'teal', s: 3 })
          + D.arrow(128, 100, 62, 72, { c: 'green', s: 3 }) + D.box(20, 98, 160, 36, '203.0.113.7', { c: 'green', s: 3, mono: true })
          + D.text(180, 236, 'answers are cached for their TTL', { s: 3, c: 'dim', size: 12 });
      },
      key: 'DNS turns names into addresses, and caches the answer at every level.',
      say: 'That caching is why a DNS change takes a while to reach everyone.',
      trap: 'Forgetting DNS entirely, or saying the browser asks the website for its own address.',
    },
    {
      t: 'Connect, securely', h: 270,
      steps: [
        'TCP opens a reliable connection with a short handshake.',
        'TLS then proves the server is who it claims, with a certificate.',
        'Both sides agree keys, and everything after is encrypted.',
      ],
      draw() {
        const m = (y, dir, l, c, s) => D.arrow(dir ? 60 : 300, y, dir ? 300 : 60, y, { c, s, label: l, mono: true });
        return D.box(14, 8, 92, 34, 'Browser', { c: 'blue' }) + D.box(254, 8, 92, 34, 'Server', { c: 'amber' })
          + D.line(60, 44, 60, 262, { c: 'line', dash: true }) + D.line(300, 44, 300, 262, { c: 'line', dash: true })
          + m(72, true, 'SYN', 'teal', 1) + m(98, false, 'SYN-ACK', 'teal', 1) + m(124, true, 'ACK', 'teal', 1)
          + m(162, true, 'hello', 'violet', 2) + m(190, false, 'certificate + key share', 'violet', 2)
          + D.box(70, 214, 220, 40, '🔒 encrypted from here', { c: 'green', s: 3 });
      },
      key: 'TCP makes it reliable. TLS makes it private and proves who you reached.',
      say: 'HTTP/3 runs on QUIC over UDP, which combines these handshakes to start faster.',
      trap: 'The padlock means the connection is private, not that the site is honest.',
    },
    {
      t: 'Request and response', h: 270,
      steps: [
        'The browser sends a method, a path and headers, sometimes with a body.',
        'The server replies with a status code, headers and a body.',
        'The first digit of the status tells you whose move it is.',
      ],
      draw() {
        return D.code(10, 10, 340, 62, 'GET /cart HTTP/1.1\nHost: shop.com\nCookie: session=…', { c: 'blue' })
          + D.code(10, 84, 340, 62, 'HTTP/1.1 200 OK\nContent-Type: text/html\n<html>…', { c: 'amber', s: 2 })
          + [['2xx', 'worked', 'green'], ['3xx', 'look elsewhere', 'blue'], ['4xx', 'you got it wrong', 'amber'], ['5xx', 'server broke', 'red']].map((r, i) =>
            D.box(10 + (i % 2) * 175, 164 + Math.floor(i / 2) * 52, 165, 44, r[0], { c: r[2], s: 3, sub: r[1] })).join('');
      },
      key: 'HTTP is a request and a reply, both plain in structure: a first line, headers, a body.',
      say: '401 means not signed in, 403 signed in but not allowed, 404 not found, 429 slow down.',
      trap: 'Returning 200 with an error inside. Caches, clients and monitoring all believe the 200.',
    },
    {
      t: 'Caching', h: 260,
      steps: [
        'The nearest copy is the fastest: first the browser, then a CDN, then the server.',
        'Cache-Control says how long a copy may be used without asking.',
        'After that, an ETag asks "has it changed?". If not, a tiny 304 comes back.',
      ],
      draw() {
        return D.box(8, 30, 90, 56, 'Browser', { c: 'blue', sub: 'cache' }) + D.box(135, 30, 90, 56, 'CDN', { c: 'violet', sub: 'near you' }) + D.box(262, 30, 90, 56, 'Origin', { c: 'amber', sub: 'your server' })
          + D.arrow(100, 58, 133, 58) + D.arrow(227, 58, 260, 58)
          + D.code(20, 108, 320, 40, 'Cache-Control: max-age=3600', { s: 2, c: 'green' })
          + D.text(180, 166, 'fresh for an hour: no request at all', { s: 2, c: 'green', size: 12 })
          + D.arrow(52, 200, 308, 200, { c: 'ink', s: 3, label: 'If-None-Match: "v7"', mono: true })
          + D.arrow(308, 230, 52, 230, { c: 'teal', s: 3, label: '304 Not Modified (no body)', mono: true });
      },
      key: 'Cache what you can, and decide up front how a stale copy gets replaced.',
      say: 'Files with a content hash in their name can be cached for a year; the HTML pointing to them should be revalidated.',
      trap: 'A long max-age on a file whose name never changes. You cannot recall it.',
    },
    {
      t: 'Draw the page', h: 270,
      steps: [
        'HTML is parsed into the DOM, a tree of elements.',
        'CSS is parsed into the CSSOM, the rules for how they look.',
        'Together they are laid out and painted. A plain script tag pauses parsing.',
      ],
      draw() {
        return D.box(14, 24, 110, 44, 'HTML', { c: 'blue' }) + D.arrow(126, 46, 158, 46) + D.box(160, 24, 110, 44, 'DOM', { c: 'blue' })
          + D.box(14, 100, 110, 44, 'CSS', { c: 'violet', s: 2 }) + D.arrow(126, 122, 158, 122, { s: 2 }) + D.box(160, 100, 110, 44, 'CSSOM', { c: 'violet', s: 2 })
          + D.arrow(272, 50, 300, 78, { s: 3 }) + D.arrow(272, 118, 300, 90, { s: 3 }) + D.circle(318, 84, 24, '＋', { c: 'green', s: 3 })
          + D.arrow(318, 110, 318, 170, { s: 3 })
          + D.box(256, 174, 96, 40, 'layout', { c: 'green', s: 3 }) + D.arrow(254, 194, 222, 194, { s: 3 }) + D.box(124, 174, 96, 40, 'paint', { c: 'green', s: 3 }) + D.text(60, 194, '👀 pixels', { s: 3 })
          + D.code(14, 228, 332, 34, '<script defer src="app.js">  // no pause', { s: 3, c: 'amber' });
      },
      key: 'Bytes become trees, trees become boxes, boxes become pixels.',
      say: 'To get content on screen sooner I cut render-blocking CSS and defer scripts.',
      trap: 'Stopping at "the server sends the page". Half the question is what the browser does next.',
    },
  ],
  quiz: [
    { q: 'A user is signed in but opens another team\'s page. Which status fits?',
      a: ['403 Forbidden', '401 Unauthorized', '500 Internal Server Error'],
      why: '401 is about who you are, 403 about what you may do.' },
    { q: 'You deploy new JavaScript but people keep running the old file. Best fix?',
      a: ['Put a content hash in the filename', 'Ask people to clear their cache', 'Raise max-age on the file'],
      why: 'A new name cannot be satisfied by an old cached copy.' },
    { q: 'What does TLS give you that TCP does not?',
      a: ['Encryption and proof of the server\'s identity', 'Guaranteed delivery in order', 'Translation of names to addresses'],
      why: 'Delivery is TCP\'s job, names are DNS\'s.' },
  ],
});

SETS.push({
  id: 'web-security', topic: 'web', title: 'Web security essentials',
  blurb: 'Identity vs permission, injection, XSS, CSRF and storing passwords.',
  cards: [
    {
      t: 'Who are you? What may you do?', h: 260,
      steps: [
        'Authentication checks identity: a password, a passkey, a token.',
        'Authorization checks permission, for this person, on this thing.',
        'Check it on the server, on every request. Hiding a button protects nothing.',
      ],
      draw() {
        return D.box(14, 20, 150, 64, 'Authentication', { c: 'blue', sub: 'who are you?', size: 13 })
          + D.box(196, 20, 150, 64, 'Authorization', { c: 'amber', s: 2, sub: 'may you do this?', size: 13 }) + D.arrow(166, 52, 194, 52, { s: 2 })
          + D.code(14, 112, 332, 40, 'GET /invoices/1002   (yours is 1001)', { s: 3, c: 'red' })
          + D.box(14, 176, 150, 60, 'no owner check', { c: 'red', s: 3, sub: 'you see theirs' }) + D.box(196, 176, 150, 60, 'owner check', { c: 'green', s: 3, sub: '403' })
          + D.arrow(100, 154, 90, 172, { c: 'red', s: 3 }) + D.arrow(260, 154, 270, 172, { c: 'green', s: 3 });
      },
      key: 'Signed in is not the same as allowed. Check ownership on every object.',
      say: 'Broken access control, such as changing an id in the URL, is one of the most common web flaws.',
      trap: 'Trusting anything the client sends about itself, such as role=admin.',
    },
    {
      t: 'Injection', h: 260,
      steps: [
        'Gluing user input into a command lets the input rewrite the command.',
        'Here a "name" becomes part of the SQL and matches every row.',
        'Send the query and the values separately, so data stays data.',
      ],
      draw() {
        return D.code(10, 20, 340, 40, '"… WHERE name = \'" + input + "\'"', { c: 'red' })
          + D.box(60, 76, 240, 34, "input:  ' OR '1'='1", { c: 'amber', s: 2, mono: true, size: 12 })
          + D.code(10, 126, 340, 40, "… WHERE name = '' OR '1'='1'", { s: 2, c: 'red' })
          + D.text(180, 182, 'every user returned', { s: 2, u: 3, c: 'red', w: 800 })
          + D.code(10, 196, 340, 54, 'db.query("… WHERE name = ?", [input])\n// the input is only ever a value', { s: 3, c: 'green' });
      },
      key: 'Never build code out of strings that contain user input.',
      say: 'Parameterised queries stop SQL injection. The same thinking applies to shell commands and prompts.',
      trap: 'Trying to strip "bad characters" yourself. Something always gets through.',
    },
    {
      t: 'Cross-site scripting (XSS)', h: 270,
      steps: [
        'An attacker posts a comment that contains a script.',
        'If the page inserts it as HTML, it runs in every reader\'s browser, as them.',
        'Escape output so it shows as text. Add a Content Security Policy as a backstop.',
      ],
      draw() {
        return D.box(8, 20, 80, 46, 'attacker', { c: 'red', size: 12 }) + D.arrow(90, 43, 112, 43, { c: 'red' })
          + D.code(114, 20, 238, 46, 'nice post <script>\nsteal()</script>', { c: 'red' })
          + D.box(60, 100, 240, 90, "reader's browser", { c: 'blue', s: 2 })
          + D.arrow(230, 68, 230, 98, { s: 2 }) + D.text(180, 168, '⚠️ script runs as you', { s: 2, u: 3, c: 'red', w: 700 })
          + D.text(180, 168, 'shown as plain text ✓', { s: 3, c: 'green', w: 700 })
          + D.code(14, 212, 332, 46, 'el.textContent = comment   // safe\nel.innerHTML = comment     // not', { s: 3, c: 'green' });
      },
      key: 'Anything a user typed is text, never markup, unless you deliberately sanitise it.',
      say: 'Frameworks like React escape by default; the risk comes back with dangerouslySetInnerHTML.',
      trap: 'Validating only on input. The fix belongs where the text is output.',
    },
    {
      t: 'Request forgery (CSRF)', h: 270,
      steps: [
        'You are signed in to your bank. The browser holds its session cookie.',
        'Another site makes your browser send a request to the bank, and the cookie goes along.',
        'SameSite cookies and a per-form token let the bank tell real requests apart.',
      ],
      draw() {
        return D.box(120, 14, 120, 54, 'Your browser', { c: 'blue', sub: '🍪 signed in' })
          + D.box(236, 120, 114, 54, 'bank.com', { c: 'amber', sub: 'sees your cookie' })
          + D.box(10, 120, 114, 54, 'evil.site', { c: 'red', s: 2, sub: 'hidden form' })
          + D.arrow(70, 118, 130, 70, { c: 'red', s: 2 }) + D.arrow(230, 70, 290, 118, { c: 'red', s: 2, label: 'POST /pay', lx: 30, ly: -6, tc: 'red', mono: true }) + D.flow('M70 118 L170 60 L290 118', { c: 'red', s: 2 })
          + D.code(20, 198, 320, 46, 'Set-Cookie: session=…; HttpOnly;\n  Secure; SameSite=Lax', { s: 3, c: 'green' }) + D.mark(236, 120, '🛡', { s: 3, c: 'green', r: 12 });
      },
      key: 'A cookie proves which browser, not that the person meant to do it.',
      say: 'I use SameSite plus anti-CSRF tokens, and never change anything on a GET.',
      trap: 'Mixing the two up: XSS runs the attacker\'s code on your site; CSRF borrows your session from theirs.',
    },
    {
      t: 'Storing passwords', h: 260,
      steps: [
        'Store the password itself and one leak exposes everyone.',
        'Store a hash instead: a one-way fingerprint.',
        'Add a unique salt and use a deliberately slow algorithm, so guessing is costly.',
      ],
      draw() {
        const row = (y, who, v, c, s) => D.box(20, y, 90, 36, who, { c: 'line', s, size: 12 }) + D.box(118, y, 222, 36, v, { c, s, mono: true, size: 12 });
        return D.box(20, 20, 90, 36, 'ana', { c: 'line', size: 12, u: 2 }) + D.box(118, 20, 222, 36, 'sunshine1', { c: 'red', mono: true, u: 2 })
          + row(20, 'ana', '9f2c1e…', 'amber', 2) + row(64, 'ben', '9f2c1e…', 'amber', 2)
          + D.text(180, 122, 'same password, same hash', { s: 2, u: 3, c: 'amber', size: 12 })
          + row(150, 'ana', 'salt k3 + 71aa…', 'green', 3) + row(194, 'ben', 'salt Qz + c40d…', 'green', 3)
          + D.text(180, 248, 'Argon2, scrypt or bcrypt', { s: 3, c: 'green', w: 700 });
      },
      key: 'You never need to read a password back, only to check a guess against it.',
      say: 'Salted, slow hashing, and ideally offload identity to a trusted provider or use passkeys.',
      trap: 'Saying "encrypt them". Encryption can be reversed, and fast hashes like SHA-256 alone are guessed quickly.',
    },
  ],
  quiz: [
    { q: 'Changing /orders/55 to /orders/56 shows a stranger\'s order. What is missing?',
      a: ['An authorization check on that order', 'A stronger password rule', 'HTTPS on the orders page'],
      why: 'The user is authenticated; ownership was never checked.' },
    { q: 'A username shows up on a profile page and runs a script. The fix?',
      a: ['Escape it when writing it into the page', 'Hash the username before storing it', 'Move the page behind a sign-in'],
      why: 'Output escaping makes it text.' },
    { q: 'How should passwords be stored?',
      a: ['Salted, with a slow password-hashing algorithm', 'Encrypted, with the key on the same server', 'Hashed once with a fast general hash'],
      why: 'One-way, unique per user and expensive to guess.' },
  ],
});
