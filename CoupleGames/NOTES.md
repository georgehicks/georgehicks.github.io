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

## The ten games (v3)
All ten are built; v1 was the shell and the Spinner, v2 added update detection, Mind Meld, Same Page, Heartbeat and Pray Together, v3 added Oasis Watch, Haul, Call It Out, Stage and Tilt Together.
- **Update detection** (`K.watchUpdates`, `K.reload`, in kit.js; the bar and Settings buttons in app.js): the one version lives in `sw.js` (`CACHE = 'couplegames-vN'`). The running version is read from a no-store fetch of sw.js at load; it is fetched again when the app returns to the front, every five minutes while showing, and when a new service worker takes control. A different number shows "A new version is ready. Reload". Reload updates the worker, deletes `couplegames-*` caches and reloads. Settings has Check for a new version and Reload the app.
- **Mind Meld** (`mindmeld.js`, 101 prompts in `mindmeld-content.js`): ten rounds, subject picks their real answer, guesser guesses it, both reveal. Prompts use `{S}` `{S’s}` `{their}` `{they}` and verb tokens `{is} {has} {does} {s} {es}` so one line reads right to both people. Across (top half rotated) or beside.
- **Same Page** (`samepage.js`, 64 statements): eight statements, two sliders at once, gap shown with a thread. Widest gap becomes "worth a talk" (We talked about it adds a lantern).
- **Heartbeat** (`heartbeat.js`): hold both lights; phases attract and the two natural speeds ease to one (otherwise they lock at a fixed offset and never read as in step); in step after ~6 s; the release gap in ms is the result.
- **Pray Together** (`pray.js`): be still (20 s gate), thanks, a weight each, a BSB verse, a blessing, Amen. Verses come from Bloom Scroll's text.js; Numbers 6:24-26 was checked against bible.helloao.org. Finishing adds a lantern.
- **Oasis Watch** (`watch.js`): your own thumb aims and holds to fire. Ammo is limited and only the partner can refill it (shoot the crate marked for them; your own bullets pass through yours). Brutes have a shield in each colour and are untouchable until both are down. Calm / Long / Black nights; dawn is a win; Endless asks 5/10/15 minutes and offers +5, +3, +2, +1 more. Bots: a competent pair wins Calm and Long untouched, a lone gun loses by night 5.
- **Haul** (`haul.js`): a rigid rod, one end per thumb (floating stick; hold still to PIN). Four loads: sofa, Christmas tree, ladder, piano. Every level is checked solvable by a search over position and angle with clearance (`CoupleHaul.check(i, withPath, margin)`, run in tests.html at margin 2), and bots follow the found path with zero bumps. Lesson: the rod collision samples a disc every 1.6 units; sparser sampling let door posts slip through and made "safe" paths unsafe.
- **Call It Out** (`callitout.js`): instructions on your half name a control on THEIR panel; you shout it, they find it. Tap, toggle and hold controls with silly names, shared hull, panels reshuffle every eight calls on harder skies.
- **Stage** (`stage.js`, 48 scenes + 24 director's notes in `stage-content.js`): hold your half to read your part, both Ready, 3-2-1, ninety seconds under a spotlight, a Director's Note at 45 s, curtains and applause at Cut. Encore swaps parts.
- **Tilt Together** (`tilt.js`): marble maze steered by the phone's tilt (iOS permission asked from the tap that starts it); touch-drag fallback; holes only off the solution path. Mazes are generated and every one is solvable; the goal is chosen far across the tray. Bots clear all three tray sizes.

## Not verified
- **Everything on a real iPhone**: touch feel of the flick, sound (ticks/bells need a tap first and the ringer switch on), the selection lock under a long-press and a two-finger mash, Home Screen icon (delete and re-add to see a change), safe areas.
- **Two thumbs at once**: Oasis Watch, Haul and Heartbeat need two simultaneous pointers on one iPhone screen; the plan is Pointer Events with per-pointer capture (`K.seats`), untested on iOS.
- **Motion sensors**: Tilt Together's permission prompt and axes, and whether holding a phone between two people feels good, are untested.
- Desktop pane only so far, driven by scripts and bots on a fake frame clock (the pane barely runs animation frames): every game plays through; tests.html has 63 checks passing. Balance for Oasis Watch and the carry levels is bot-tuned, not human-tuned.
