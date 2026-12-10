SETS.push({
  id: 'react-model', topic: 'react', title: 'React: UI is a function of state',
  blurb: 'What triggers a render, what React actually changes, and why keys matter.',
  cards: [
    {
      t: 'UI = f(state)', h: 260,
      steps: [
        'By hand, you change the page step by step and hope every step is covered.',
        'In React you describe what the screen should look like for the current state.',
        'Change the state and React works out which updates the page needs.',
      ],
      draw() {
        return D.code(20, 40, 320, 110, "badge.textContent = count\nif (count > 0) badge.hidden = false\ntotal.textContent = sum\nbutton.disabled = count === 0\n// …and the one you forgot", { u: 2, c: 'red' })
          + D.box(14, 76, 92, 56, 'state', { c: 'amber', s: 2, sub: 'count: 2' })
          + D.box(134, 76, 92, 56, 'your\ncomponent', { c: 'blue', s: 2 })
          + D.box(254, 76, 92, 56, 'UI', { c: 'green', s: 2, sub: '🛒 2' })
          + D.arrow(108, 104, 132, 104, { s: 2 }) + D.arrow(228, 104, 252, 104, { s: 2 })
          + D.arrow(300, 136, 60, 136, { c: 'amber', s: 3, bend: -60, dash: true })
          + D.flow('M60 104 L300 104', { c: 'amber', s: 3, r: 3 })
          + D.text(180, 214, 'click → set new state → render again', { s: 3, c: 'amber', w: 700, size: 12 });
      },
      key: 'You declare the result for a given state. React handles the transitions.',
      say: 'React is declarative: UI is derived from state, so there is one place to change and the screen follows.',
      trap: 'Editing the DOM directly in a React component. The next render may undo or fight it.',
    },
    {
      t: 'What triggers a render', h: 270,
      steps: [
        'A component renders when it first appears, and when its own state changes.',
        'By default, everything beneath it renders again too.',
        'Parents and siblings are untouched. So keep state close to where it is used.',
      ],
      draw() {
        const node = (x, y, l, c, o = {}) => D.box(x, y, 88, 38, l, { c, size: 12, ...o });
        const link = (x1, x2, y1) => D.line(x1, y1, x2, y1 + 26, { c: 'line' });
        return link(180, 90, 48) + link(180, 270, 48) + link(90, 50, 124) + link(90, 142, 124) + link(270, 270, 124)
          + node(136, 12, 'App', 'line') + node(46, 88, 'Cart', 'line') + node(226, 88, 'Header', 'line')
          + node(6, 164, 'Items', 'line') + node(98, 164, 'Total', 'line') + node(226, 164, 'Search', 'line')
          + D.box(46, 88, 88, 38, 'Cart ⚡', { c: 'amber', fill: 0.5, size: 12 })
          + node(6, 164, 'Items', 'amber', { s: 2 }) + node(98, 164, 'Total', 'amber', { s: 2 })
          + D.text(90, 224, 'these render', { s: 2, c: 'amber', w: 700 })
          + D.text(270, 224, 'these do not', { s: 3, c: 'dim', w: 700 })
          + D.text(180, 256, 'a context change also re-renders its readers', { s: 3, c: 'faint', size: 11 });
      },
      key: 'State changes ripple downward, never sideways or up.',
      say: 'A re-render is just React calling the function again. It is usually cheap, and I optimise only when measuring says so.',
      trap: '"A component re-renders only when its props change." By default it renders whenever its parent does.',
    },
    {
      t: 'Render, then commit', h: 260,
      steps: [
        'Render: React calls your components to get a description of the UI.',
        'Compare: it checks that description against the previous one.',
        'Commit: only the differences are written to the real DOM.',
      ],
      draw() {
        const list = (x, s, title, items, hl) => D.box(x, 40, 104, 140, '', { c: 'line', s, fill: 0.05 }) + D.text(x + 52, 26, title, { s, w: 800, size: 12 })
          + items.map((l, i) => D.box(x + 10, 52 + i * 40, 84, 32, l, { c: i === hl ? 'green' : 'dim', s, size: 12, fill: i === hl ? 0.45 : 0.12 })).join('');
        return list(10, 1, 'before', ['Milk', 'Eggs'], -1) + list(128, 1, 'new render', ['Milk', 'Eggs', 'Bread'], -1)
          + D.text(180, 200, '≠ one new row', { s: 2, c: 'amber', w: 700 }) + D.box(138, 132, 84, 32, 'Bread', { c: 'amber', s: 2, size: 12, fill: 0.45 })
          + list(246, 3, 'real DOM', ['Milk', 'Eggs', 'Bread'], 2) + D.arrow(234, 148, 254, 148, { c: 'green', s: 3 })
          + D.text(180, 232, '1 DOM insert, not a rebuilt list', { s: 3, c: 'green', w: 700 });
      },
      key: 'Rendering is calculating. Committing is changing the page.',
      say: 'The comparison step is called reconciliation. It is why re-rendering a component does not mean rebuilding its DOM.',
      trap: 'Putting side effects in the render body. Render must be pure, because React may call it more than once.',
    },
    {
      t: 'Keys: who is who in a list', h: 270,
      steps: [
        'Each row keeps its own state. Here, a note typed next to "Eggs".',
        'Keyed by position, adding a row on top shifts everything: the note lands on the wrong item.',
        'Keyed by a stable id, the note stays with Eggs wherever it moves.',
      ],
      draw() {
        const row = (x, y, k, item, note, c, o) => D.box(x, y, 164, 34, '', { c, ...o }) + D.text(x + 10, y + 17, k, { a: 'start', mono: true, size: 10.5, c: 'faint', ...o })
          + D.text(x + 52, y + 17, item, { a: 'start', size: 12, ...o }) + (note ? D.text(x + 154, y + 17, note, { a: 'end', size: 11, c: 'amber', ...o }) : '');
        return row(98, 20, 'key 0', 'Milk', '', 'line', {}) + row(98, 60, 'key 1', 'Eggs', '“x12”', 'amber', {})
          + D.text(90, 122, 'key = position', { s: 2, c: 'red', w: 800 })
          + row(8, 138, 'key 0', 'Bread', '', 'line', { s: 2 }) + row(8, 178, 'key 1', 'Milk', '“x12”', 'red', { s: 2 }) + row(8, 218, 'key 2', 'Eggs', '', 'line', { s: 2 })
          + D.text(270, 122, 'key = item.id', { s: 3, c: 'green', w: 800 })
          + row(188, 138, 'id c', 'Bread', '', 'line', { s: 3 }) + row(188, 178, 'id a', 'Milk', '', 'line', { s: 3 }) + row(188, 218, 'id b', 'Eggs', '“x12”', 'green', { s: 3 })
          + D.text(180, 262, 'React matches rows by key, not by what they show', { s: 3, c: 'dim', size: 11 });
      },
      key: 'A key is an identity. Give each item one that stays with it.',
      say: 'Index keys are only safe if the list never reorders, inserts or deletes.',
      trap: 'key={Math.random()} makes every row new on every render, so all of their state is thrown away.',
    },
    {
      t: 'State is a snapshot', h: 260,
      steps: [
        'Within one render, count is a fixed value. Setting state does not change it.',
        'So three calls with count + 1 all say "make it 1".',
        'Pass a function and each update receives the latest value.',
      ],
      draw() {
        return D.code(20, 12, 150, 80, '// count is 0\nsetCount(count + 1)\nsetCount(count + 1)\nsetCount(count + 1)', { size: 11 })
          + D.arrow(95, 96, 95, 132, { s: 2, c: 'red' }) + D.box(30, 136, 130, 56, 'count = 1', { c: 'red', s: 2, sub: '0+1, 0+1, 0+1', mono: true })
          + D.code(190, 12, 160, 80, '// count is 0\nsetCount(c => c + 1)\nsetCount(c => c + 1)\nsetCount(c => c + 1)', { size: 11, s: 3 })
          + D.arrow(270, 96, 270, 132, { s: 3, c: 'green' }) + D.box(205, 136, 130, 56, 'count = 3', { c: 'green', s: 3, sub: '0→1→2→3', mono: true })
          + D.text(180, 228, 'updates are queued, then one render', { s: 3, c: 'dim', size: 12 });
      },
      key: 'Setting state asks for a new render. It does not change the variable you are holding.',
      say: 'If the next value depends on the previous one, I use the updater form.',
      trap: 'Logging state right after setting it and thinking the update failed.',
    },
  ],
  quiz: [
    { q: 'A list lets people reorder rows that contain text inputs. Typed text jumps to the wrong row. Likely cause?',
      a: ['Rows are keyed by their index', 'The inputs are inside a list', 'React cannot reorder inputs'],
      why: 'With index keys, state stays with the position, not the item.' },
    { q: 'A parent\'s state changes. A child receives no props. Does the child render?',
      a: ['Yes, by default it renders with its parent', 'No, its props did not change', 'Only if it has state of its own'],
      why: 'Skipping it needs memoisation, or moving it out of that subtree.' },
    { q: 'You call setName("Ana") and the next line logs the old name. Why?',
      a: ['This render\'s value is a snapshot; the new one arrives next render', 'setName silently failed to run', 'The log runs on a different thread from the state'],
      why: 'The variable belongs to the current render.' },
  ],
});

SETS.push({
  id: 'react-hooks', topic: 'react', title: 'React: data flow and effects',
  blurb: 'Where state should live, when to use an effect, and when memoising helps.',
  cards: [
    {
      t: 'Data down, events up', h: 260,
      steps: [
        'Two components need the same value.',
        'Move the state up to their nearest shared parent.',
        'The parent passes the value down, and children report changes by calling a function.',
      ],
      draw() {
        return D.box(14, 160, 140, 60, 'SearchBox', { c: 'blue', sub: 'types a query' }) + D.box(206, 160, 140, 60, 'Results', { c: 'teal', sub: 'filters by it' })
          + D.text(180, 192, '?', { size: 24, c: 'red', u: 2 })
          + D.box(100, 20, 160, 60, 'Page', { c: 'amber', s: 2, sub: 'query lives here' })
          + D.arrow(230, 82, 286, 156, { c: 'amber', s: 3, label: 'query', lx: 28, ly: 0, tc: 'amber', mono: true })
          + D.arrow(130, 82, 74, 156, { c: 'amber', s: 3 }) + D.arrow(100, 158, 156, 84, { c: 'pink', s: 3, dash: true })
          + D.text(54, 108, 'onChange', { c: 'pink', s: 3, mono: true, size: 11 })
          + D.text(180, 246, 'one source of truth', { s: 3, c: 'amber', w: 700 });
      },
      key: 'State lives at the lowest component that covers everyone who needs it.',
      say: 'I lift state when siblings share it, and reach for context or a store only when passing it down gets painful.',
      trap: 'Two copies of the same state kept "in sync". They will drift.',
    },
    {
      t: 'Do not store what you can compute', h: 260,
      steps: [
        'It is tempting to keep a total in state next to the items.',
        'Now every change must update both, and one day one will be missed.',
        'Calculate it during render instead. It can never be out of date.',
      ],
      draw() {
        return D.box(30, 24, 130, 60, 'items', { c: 'amber', sub: '3 in the cart' }) + D.box(200, 24, 130, 60, 'total', { c: 'blue', sub: 'also in state', u: 3 })
          + D.arrow(162, 54, 198, 54, { c: 'dim', both: true, dash: true, u: 3 })
          + D.box(200, 24, 130, 60, 'total: $42', { c: 'red', s: 2, u: 3, sub: 'stale!' })
          + D.box(200, 24, 130, 60, 'total', { c: 'green', s: 3, sub: 'computed' }) + D.arrow(162, 54, 198, 54, { c: 'green', s: 3 })
          + D.code(30, 130, 300, 62, 'const [items, setItems] = useState([])\nconst total = sum(items)   // no state', { s: 3, c: 'green' });
      },
      key: 'Keep the smallest state that everything else can be derived from.',
      say: 'Derived values are computed in render, and memoised only if the calculation is measurably expensive.',
      trap: 'An effect that copies props into state: an extra render and a window where the two disagree.',
    },
    {
      t: 'Effects sync with the outside', h: 270,
      steps: [
        'An effect connects your component to something React does not manage.',
        'When what it depends on changes, React first runs the cleanup…',
        '…then the effect again with the new value. On removal, cleanup runs once more.',
      ],
      draw() {
        const ev = (y, l, c, s) => D.circle(36, y, 9, '', { c, s, fill: 0.9 }) + D.box(60, y - 17, 290, 34, l, { c, s, size: 12, mono: true });
        return D.code(10, 10, 340, 80, "useEffect(() => {\n  const chat = connect(roomId)\n  return () => chat.close()\n}, [roomId])")
          + D.line(36, 108, 36, 252, { c: 'line' })
          + ev(112, 'roomId "a" → connect(a)', 'green', 1) + ev(158, 'roomId "b" → close a', 'red', 2)
          + ev(204, 'then connect(b)', 'green', 3) + ev(250, 'component removed → close b', 'red', 3);
      },
      key: 'Think "keep this in sync", not "run this on mount".',
      say: 'Effects are for subscriptions, timers, network and non-React widgets. Work caused by a click belongs in the click handler.',
      trap: 'Leaving a used value out of the dependency list to stop re-runs. The effect then sees old data.',
    },
    {
      t: 'The out-of-order response', h: 270,
      steps: [
        'The user types "r", then "re". Two requests are now in flight.',
        'The first one is slower and arrives last, overwriting the newer results.',
        'Cleanup marks the old request ignored, or aborts it.',
      ],
      draw() {
        return D.text(14, 18, 'time →', { a: 'start', c: 'faint', size: 11 })
          + D.circle(40, 60, 16, 'r', { c: 'blue' }) + D.circle(100, 130, 16, 're', { c: 'violet', size: 12 })
          + D.arrow(58, 60, 304, 60, { c: 'blue', label: 'slow request', u: 3 })
          + D.arrow(118, 130, 220, 130, { c: 'violet', label: 'fast request' }) + D.box(224, 112, 76, 36, '"re" ✓', { c: 'violet', size: 12 })
          + D.box(236, 184, 114, 44, 'screen shows\n"r" results', { c: 'red', s: 2, u: 3, size: 11.5 }) + D.arrow(310, 64, 310, 180, { c: 'red', s: 2, u: 3 })
          + D.arrow(58, 60, 160, 60, { c: 'blue', s: 3, dash: true, label: 'abort()', tc: 'red' }) + D.mark(172, 60, '✕', { s: 3, c: 'red' })
          + D.code(14, 184, 332, 66, 'const ac = new AbortController()\nfetch(url, { signal: ac.signal })…\nreturn () => ac.abort()', { s: 3, c: 'green' });
      },
      key: 'Responses do not arrive in the order you asked. Guard against the late one.',
      say: 'This race is why data fetching is usually handed to a framework or query library that handles cancelling and caching.',
      trap: 'It never shows on a fast local network, then appears for real users.',
    },
    {
      t: 'Memo: measure first', h: 260,
      steps: [
        'A memoised child skips rendering if its props are the same as last time.',
        'But a new object or function is a different value on every render, so the memo is useless.',
        'useMemo and useCallback keep the same reference. Use them where it is measured to matter.',
      ],
      draw() {
        return D.box(14, 30, 120, 52, 'Parent', { c: 'amber', sub: 're-renders' }) + D.box(226, 30, 120, 52, 'Chart', { c: 'blue', sub: 'memo' })
          + D.arrow(136, 56, 224, 56, { label: 'data', mono: true }) + D.mark(346, 30, '✓', { u: 2 })
          + D.code(14, 100, 332, 44, '<Chart options={{ dark: true }} />', { s: 2, c: 'red' })
          + D.text(180, 162, 'new object each time → renders anyway', { s: 2, c: 'red', w: 700, size: 12 }) + D.mark(346, 30, '✕', { s: 2, u: 3, c: 'red' })
          + D.code(14, 180, 332, 62, 'const options = useMemo(\n  () => ({ dark: true }), [])\n<Chart options={options} />', { s: 3, c: 'green' }) + D.mark(346, 30, '✓', { s: 3 });
      },
      key: 'React compares props by reference. Memoising only works if the references hold still.',
      say: 'I profile first. Often moving state down, or passing elements as children, fixes it with no memo at all.',
      trap: 'Wrapping everything "to be safe". It adds noise and comparisons, and one fresh object defeats it.',
    },
  ],
  quiz: [
    { q: 'You need a full name from first and last name state. Best approach?',
      a: ['Join them during render', 'Keep fullName in state and update it in an effect', 'Keep fullName in state and set it in both handlers'],
      why: 'Derived values do not need state.' },
    { q: 'Which of these belongs in an effect?',
      a: ['Subscribing to a websocket for the current room', 'Adding an item when a button is clicked', 'Filtering a list that is already in state'],
      why: 'Effects synchronise with external systems. The others are an event handler and a render calculation.' },
    { q: 'A memoised child still renders every time. What do you check first?',
      a: ['Whether a prop is a new object or function each render', 'Whether the child has too many lines', 'Whether the parent uses too many hooks'],
      why: 'A fresh reference makes the props look changed.' },
  ],
});
