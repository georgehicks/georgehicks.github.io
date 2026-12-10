# Writing MicroDrills content

A **set** is about five cards plus a three-question recall check. Sets live in `decks/<file>.js` and push into `SETS`; topics are in `decks/index.js`. A new deck file also needs a `<script>` tag in `index.html` and an entry in `sw.js` ASSETS. Bump `CACHE` in `sw.js` with any release.

The catalog, search and Today screens build themselves from these lists. After editing, run from the repo root:

```bash
/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc _scripts/check-microdrills.js
```

Every acronym goes in `GLOSS` (`decks/index.js`), which spells it out under the card's title. The check lists any that are missing.

## Teaching rules

- Teach the nature of the thing: ideas that will still be true in five years. Leave out versions, prices, vendor features.
- One idea per card. If the title needs "and", it is probably two cards.
- The drawing carries the explanation. Reveal it in 2–5 steps, one short caption per step; show the problem before the fix.
- `key` is the one sentence to remember. `say` is how a good candidate would put it. `trap` is the mistake people actually make.
- Quiz with situations, not definitions. Keep the wrong answers as plausible and about as long as the right one. `why` explains the reasoning.
- Never rename a set's `id`: saved progress is keyed on it.

## Format

```js
SETS.push({
  id: 'ai-example', topic: 'ai', title: 'Short title', blurb: 'One line on what this teaches.',
  cards: [{
    t: 'Card title', h: 260,              // h = drawing height; width is always 360
    steps: ['Caption 1', 'Caption 2'],
    draw() { return D.box(10, 10, 100, 40, 'Client', { c: 'blue' })
                  + D.arrow(112, 30, 200, 30, { s: 2 }); },
    key: '…', say: '…', trap: '…',
  }],
  quiz: [{ q: '…', a: ['Right answer', 'Wrong', 'Wrong'], why: '…' }],   // first answer is correct; order is shuffled
});
```

## Drawing kit (`draw.js`)

`D.box(x, y, w, h, label, o)`, `D.circle(x, y, r, label, o)`, `D.text(x, y, str, o)`, `D.arrow(x1, y1, x2, y2, o)`, `D.line(…)`, `D.path(d, o)`, `D.flow(d, o)` (moving dots), `D.mark(x, y, glyph, o)`, `D.code(x, y, w, h, str, o)` (a code panel).

Options: `s` step it appears on, `u` step it disappears on, `c` colour (`ink dim line violet pink amber teal blue green red`), `sub` second line in a box, `mono`, `dash`, `fill` (0–1), `size`, and for arrows `bend`, `label`, `lx`/`ly`, `both`. `\n` breaks a line.

Keep text at 10.5 or larger and check every card on a narrow phone.
