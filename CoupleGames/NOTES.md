# Couple Games — build notes (folder: CoupleGames; storage keys start `couple.`; cache prefix `couplegames-`)

Questions, co-op games and rituals for two people sharing one phone, around a home scene called **Our Oasis** that only grows. Design and decisions: `DESIGN.md`.
Version bump = `CACHE` in `sw.js` (Settings > This app derives the version from it).

## Files
`index.html` (shell) · `base.css` (palette, the selection lock, home, overlays) · `kit.js` (`CoupleKit`: storage, selection lock, sound, canvas, loop, game frame) ·
`app.js` (home, rooms, Settings, first-run names, the GAMES list; a game without a module shows "Soon") · `oasis.js` (home scene) · `music.js` (Bloom Scroll's generative music, renamed `CoupleMusic`) ·
`spinner.js` + `spinner-content.js` (game and its 228 cards) · `tests.html`/`tests.js` · `sw.js` · icons (`icon.svg` plus flat PNGs for the iPhone Home Screen).

## House rules that are code, not just words
- **Nothing is selectable** (base.css `*{user-select:none;-webkit-touch-callout:none}` + `K.lock()`: selectstart / contextmenu / dragstart / gesture* refused, two-finger touchmove refused, `selectionchange` clears any slipped selection). Only the two name inputs opt back in (iOS can't type into a user-select:none input). `K.audit()` lists anything selectable; tests.html and Settings > About run it. **Real check is a long-press and a two-finger mash on every screen on the iPhone.**
- Seats: Rose = seat a, Sky = seat b, gold = us. Names are optional (first run / Settings).
- No scores between the two of you, no streaks, nothing decays. Oasis counters (`couple.oasis`): `talked`, `spins`, `days`.
- Ignores Reduce Motion on purpose. Tap-first, no typing in play.
- Add a game: write `CoupleX` with `{ id, title, blurb, music, make(host, api) -> { stop, resize } }`, add its `<script>` to index.html and sw.js ASSETS, give the GAMES entry `mod: 'CoupleX'`.

## The Spinner (v1)
Twelve wedges (Us Then, What If, Small Joys, Dare, Dream Big, Faith & Wonder, Taste Test, Story Time, Home & Days, Spark, Family Tree, Hard & True). Ten topics have Light / Closer / Deep (6 each); Dare and Story Time are pools of 24.
The wheel lands on Light or Closer only; Deep only through **Go deeper**. Readers alternate. Questions don't repeat until a pool is exhausted (`couple.spin.seen`, hashes). **We talked about it** (or We did it / We told our stories) sends lanterns up and adds a lantern + star to the Oasis; **Not tonight** costs nothing.
Wheel is pre-rendered once per size into an offscreen canvas and rotated per frame; ticks are a short filtered blip per peg; physics = exponential decay + constant decel, then an eased settle onto the wedge under the pointer (checked numerically: ~uniform landings, ~3.4 s per spin). Tap = a gentle random spin; flick speed is clamped 5.5-22 rad/s.

## Content
Original wording, written for this app; inspired by the Gottman Institute's published research (Love Maps, bids, 5:1, fondness and admiration); **not their cards**. Faith wedge is in the faith voice (Scripture-anchored, no clinical phrasing). Plan: George reviews batches (keep / cut / fix) before more ship. `tests.js` flags duplicates, over-long cards, fragments, straight quotes and plain yes/no openers.

## Not verified
- **Everything on a real iPhone**: touch feel of the flick, sound (ticks/bells need a tap first and the ringer switch on), the selection lock under a long-press and a two-finger mash, Home Screen icon (delete and re-add to see a change), safe areas.
- Desktop pane only so far: home, names, settings, ten spins, lantern, counters, tests (44 passing).
