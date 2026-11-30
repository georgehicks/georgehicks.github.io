# CoupleGames — design (no code yet)

Two of you, one evening, a small collection of games that are *for the two of you*: some that help you know each other better
(Gottman-style Love Maps, bids, appreciation), some where you win or lose **together** (the zombie oasis), and a few quick
rituals that just make you laugh or sync up. Same house style as Bloom Scroll, so it feels like one place, not a bag of mini-apps.

Status (2026-11-29): the ten games below are **confirmed and all built** (see NOTES.md), plus eleven Duel-room games added later the same day (v6), all rebuilt on 2026-11-30 as v8-v10; none has been played on an iPhone yet. Decisions marked **OPEN** need George.

**The confirmed ten** (supersedes the first roster tables further down, which are kept for the reasoning):
1. The Spinner (absorbs Deep Well, Fireflies, Date Night, Dream Draft as wedges and modes) 2. Mind Meld 3. Same Page 4. Pray Together
5. Haul (carry a sofa up a stairwell, one end per thumb; pivot) 6. Oasis Watch 7. Heartbeat 8. Call It Out (voices) 9. Stage (phone as director, in-the-room acting)
10. Tilt Together (hold the phone between you and tilt as one; needs a motion permission, untested on iPhone). Bench: One Hand Each, Duet Rhythm, Bid Catcher, Soft Start, Our Story.
Rooms: Hearth (1-4), Watch (5-8), Roam (9-10). Build order: Spinner (done), Mind Meld, Oasis Watch, Haul, Same Page, Heartbeat, Pray Together, Call It Out, Stage, Tilt Together.

## The one idea that makes it cohere: "Our Oasis"
The home screen is a small living place, drawn on a canvas, dusk-lit like Bloom Scroll: a fire, a few palms, a spring, a cabin.
Every game feeds it, so the games are *chapters of one world* rather than a menu of unrelated things:
- The zombie game (**Oasis Watch**) defends *this* place, so the stakes are the thing you have been growing.
- Question games light lanterns / plant a tree for each question you actually talked about (not for being "right").
- Appreciations become fireflies. Dreams you drafted become stars in the sky. A finished Heartbeat adds a ripple on the spring.
- **No streaks, no decay, no scores between the two of you.** Missing a month never withers anything (same rule as Bloom Scroll:
  no scores or streaks). It only grows, and it shows "Together: N evenings".
- Colour is the seat: **Rose** is one of you, **Sky** the other, **Gold** is "us". Every game uses the same two colours for the same two people.
  (Palette is Bloom Scroll's: bg #0E1120, surface #171B2E, ink #EDE8DC, gold #F2C879, rose #E9788A, sky #8FD3FF, sage #9BE8B5; serif headings, system sans body.)

## House rules (carried over from Bloom Scroll and your feedback)
1. **Shared fate, except in the Duel room.** (Added 2026-11-29 when George asked for competitive games: Connect Four, Memory, Hand Slap, Blackjack, Ping Pong, Darts, Car Race, Cannon Duel, Tanks, Street Fight, Block Tower.) Duel games are properly competitive but stay friendly: no scores kept between sessions, no sting when you lose, both of you count as having played, and the winner may Claim a Favour (a loving or silly forfeit from `K.FAVOURS`). Everywhere else: There is no versus score. Even the guessing games score *the pair* ("you read each other 7 of 10") and the interesting
   part is the gap, not who won. Nobody loses alone.
2. **Tap-first, no keyboard** anywhere in play. Questions are answered by picking or by saying it out loud to each other. Typing is only
   ever an optional "add your own" at the end of a deck.
3. **Touch games use play-area gestures** (drag / tap / hold), never D-pads or button rows to watch.
4. **Ignore Reduce Motion** (his iPhone has it on); never gate effects on `prefers-reduced-motion`.
5. **Each game gets its own win celebration and its own chime**, never shared confetti (cheers.js pattern). No sting on losing: it rests and begins again.
6. **One kit for everything**: a `CoupleKit` descended from `gamekit.js` (level picker, strip, win card, `api.win`, re-fit on resize,
   no-select, music, chimes). A game is `{ id, title, blurb, room, modes, levels, make(host, api) }`.
7. **iPhone is the target.** Desktop-pane tests are not evidence. Build self-diagnostics and fallbacks; say "iPhone untested" until it is tested.
8. **Safety / faith voice**: when a card goes somewhere tender (grief, conflict, intimacy) the app says what is true plainly, in God's terms where
   it speaks of care; no clinical or policy phrasing, and it never leads with care. An optional **Faith deck** (prayer, forgiveness, how you each
   meet God) is its own deck, off by default.
9. Stack: vanilla JS, no build, no dependencies, offline, `sw.js` `CACHE = 'couplegames-vN'`, version bump = that one line.
10. **Nothing is ever selectable.** Two people mashing one screen is exactly when iOS starts selecting paragraphs, raising the copy/lookup callout
    or the magnifier loupe (a hazard in some Bloom Scroll games). The lock is global and in the shell from the first commit, not per game:
    `*{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}`, `touch-action:manipulation`
    on the page and `none` on canvases, `selectstart` / `contextmenu` / `dragstart` / `gesturestart` prevented on `document`, `draggable=false` on
    images, `overscroll-behavior:none`, viewport `user-scalable=no`, no inputs anywhere in play. A test walks every element and asserts the
    computed `user-select` is none and that a synthetic long-press leaves `getSelection()` empty; the real check is a long-press and a
    two-finger mash on the iPhone, on every screen.
11. **Content is half the product, not filler.** Every deck gets written, read aloud, and cut down, with the same care as the code (see below).

## Content is the product (decided 2026-11-29)
George wants real, fun, specific content, not placeholders. So the plan includes writing it, in batches he reviews (keep / cut / fix, with a
tap-through review page) before it ships. Targets: Spinner ~350 questions over 12 wedges and three rungs; Mind Meld ~150 prompts with four
good options each; Same Page ~80 statements; Pray Together ~24 short sessions; Stage ~120 scenes. A card passes only if it is
specific, answerable in about 30 seconds, asks for a story rather than yes/no, and makes someone laugh or lean in. No "love language" clichés,
no therapy-speak, no two cards with the same shape in a row. Original wording, inspired by published research, never copied.

**New in this round:** a **Spinner** (a wheel of conversation topics that lands on a question, with wildcards) is the front door to the Hearth,
and absorbs Deep Well, Fireflies, Date Night Roulette and Dream Draft as wedges and modes. And **carrying games**: "Haul" (working name; the
inspiration is the Friends couch-up-the-stairwell "pivot" scene, our own mechanics and name): a long load, one end per thumb, where the verb is
*pivot* (one of you pins your end, the other swings). Loads: sofa up a stairwell, a Christmas tree through a doorway, a tray of drinks across a
party, a ladder round a corner, a canoe over rocks. Beyond-thumbs inputs also in scope: voice (shouting, optional mic), phone tilt, in-the-room
acting where the phone is only the director. Mic and tilt need permission prompts on iOS and are untested.

## The three rooms (and the v1 roster)
Rooms are just shelves on the home screen; each game belongs to one.

### Hearth — know each other (cards, no board)
| Game | How it plays | Why it works |
|---|---|---|
| **Mind Meld** | A question about *the other person* ("What would I order at a restaurant I have never been to?"). Each of you picks an answer for the other from four options **in secret**, then both reveal at once with a flip. Matches glow; misses open a "tell me why" prompt. | Gottman Love Maps: you learn the answer *and* find where your map is stale. Pair score is "how well we read each other". |
| **Deep Well** | One deck climbs in three rungs (Light, Closer, Deep). Take turns: one reads, both answer aloud, then **Ask back** (the card hands the question to the other) or **Go deeper**. A bucket on the screen fills as you go; no timer, no score. | Escalating self-disclosure (the "36 questions" idea, original wording). |
| **Same Page** | A statement ("I feel appreciated lately"). Each of you drags a thumb along a slider **at the same time**, reveal together; the gap between the two marks is drawn as a thread. Small gap = a cheer; big gap = "Tell me more" (not a failure). | A gentle state-of-the-union; the gap is the conversation. |
| **Fireflies** (appreciation) | Pick from specific prompts ("Something you did this week that I noticed…") and say it out loud; each spoken one is a firefly that rises into the Oasis night. Five to one is the rule: you can't finish without five. | Gottman's 5:1 ratio, fondness and admiration. |
| **Dream Draft** | Each round three dream cards (a trip, a habit, a someday-house). Take turns drafting: you each keep one, the third goes to the other. After eight rounds you have "Our list" (stars in the sky; kept on the device). | Shared meaning and aspirations, made playful. |

### Watch — cooperative action (shared fate, own gestures)
| Game | How it plays |
|---|---|
| **Oasis Watch** (the zombie game) | The oasis in the middle at dusk; the horde walks in from the dark at the edges. Your guns sit at the bottom-left (Rose) and bottom-right (Sky); **drag in your own half to aim, release to fire** (hold to charge a heavier shot). The shared spring is the home's health. What makes it *couple* play: **ammo is shared by hand-off** (tap the other side to throw them a clip when they run dry), a **crossfire bonus** when both of you hit the same zombie, **brutes need two guns** (one stuns, one finishes), and **flares** you must call out and fire together to clear a swarm. Nights are waves; dawn is the win (own celebration: sunrise over the palms); Endless asks how long you will stay, like Bloom Scroll's Pass. |
| **One Hand Each** | One lantern in a thorn maze. **You own left and right; they own up and down.** Neither of you can move it alone, so the whole game is saying "wait, wait, now!". Levels add moving thorns and doors that need both to hold. |
| **Heartbeat** | Each of you holds a thumb on your half; a pulse swells on your side. Let go together on the beat. Two pulses slowly drift together as you get in sync, then it plays a short two-part tune only if you stay together. 60 seconds, the ritual opener or the wind-down. |

### Later (the shelf is meant to grow)
Kitchen Rush (Overcooked-lite hand-offs), Duet Rhythm (alternating lanes, music from the generator), Lantern Bridge (build a path together,
each placing alternate planks), Back-to-Back (see "Link" below), Would You Rather: Us, Memory Lane (match photos from your own library, local only).

**v1 slice** (smallest thing that proves the house): the shell + Our Oasis home + the kit, then **Mind Meld, Deep Well, Oasis Watch, One Hand Each, Heartbeat**.
Five games, five different gestures, three rooms touched. Everything else slots into the same kit.

## The hard question: how do two people use one phone?  (**OPEN**)
Everything above is written for **one device** the two of you share. That decides how the games feel, so it is the first thing to settle:

- **Shared device, two thumb zones (recommended for v1).** Phone propped or in two hands, portrait on the couch; left half is Rose's, right half Sky's.
  Works offline, nothing to pair, fits the static-hosting stack. The seat zones are an abstraction (`seat 0/1` each with their own pointer region), so a
  game never reads "the screen", it reads "seat A's gesture".
  - For the secret-answer games (Mind Meld, Same Page), the screen is split top/bottom with the top half rotated 180° so you can sit **across** from each other
    with the phone flat between you; or "cover and lock" a card and hand it over. Both are in the kit.
- **Two phones, linked (later, `Link` mode).** Each of you has your own screen: your own gun, your own *secret* hand, and real asymmetric games where you
  talk each other through something only one of you can see (Back-to-Back). It is the better product for the guessing games, but GitHub Pages has no server, so
  pairing has to be peer-to-peer (WebRTC with a QR/short-code handshake, or a free public signalling relay). iOS standalone PWAs and corporate/home Wi-Fi make that
  riskier, and it cannot be proven without two real iPhones. Because games are written against *seats*, adding Link later only swaps where a seat's input comes from.
- **Both** are not mutually exclusive; the recommendation is ship one-device first, design the seat abstraction now so Link is an addition, not a rewrite.

## Architecture sketch
```
CoupleGames/
  index.html        shell + CSS (palette, safe areas, overlay)
  app.js            home (Our Oasis), rooms, settings, who-is-Rose/who-is-Sky names (stored locally)
  kit.js            CoupleKit: seats (zones, pointer routing), level picker, strip, api.win/cheer, loop, re-fit, no-select
  oasis.js          the home canvas: grows from `couple.oasis` (counts only, no decay)
  cheers.js         one celebration per game + chimes
  music.js          port of Bloom Scroll's generative music (families, no files)
  decks/            hearth decks as plain JS (love maps, deep rungs, appreciations, dreams, same-page statements, faith deck)
  mindmeld.js deepwell.js samepage.js fireflies.js dreamdraft.js
  oasiswatch.js onehandeach.js heartbeat.js
  manifest.json icon.svg icon-192/512.png apple-touch-icon.png   (a PNG touch icon is required for the iPhone Home Screen)
  sw.js             network-first, CACHE 'couplegames-vN'
  tests.html tests.js   (bots drive the co-op games on a fake frame clock; decks validated for duplicates and length)
  NOTES.md
```
Storage keys start `couple.`; nothing leaves the device; no accounts, no analytics.

## Content notes
- Question wording is **original**, inspired by the Gottman Institute's published research (Love Maps, bids, 5:1, fondness and admiration) and the
  widely-circulated "closeness" question idea; it is not their card deck and does not copy it. Same labelling as Bloom Scroll's relationship cards.
- Every deck has a "Skip, not tonight" that costs nothing. Cards about conflict or intimacy are in their own Deep rung and never appear by surprise.
- Spoken readings of cards (the Bloom Scroll pre-built clip pipeline) are possible later; not planned for v1.

## Quality bar (what "extraordinary" means here, concretely)
1. Home loads straight into Our Oasis, one big **Play something** button and three rooms; no menu forest.
2. Every game: a one-sentence pitch, a 10-second teach by doing (first round is the tutorial), then a tuned difficulty for **two** people, not one doubled.
3. Hand-painted-feeling canvas art generated in code (offscreen caches like Bloom Scroll), pill HUDs, glow, particles, a chime on every meaningful beat.
4. Own celebration per game; win card is the only shared UI.
5. Re-fit on Safari toolbar changes; 44 px minimum targets; no text selection; one-thumb-per-side reach zones checked at iPhone 15 size (393 × 659 up to 393 × 852).
6. Self-diagnostics on a hidden "About" page: version, storage, audio unlocked, last error.

## Risks and honest unknowns
- Two thumbs on one iPhone is cramped for Oasis Watch. Mitigation: landscape propped is an option, and **iPad** is a first-class target for the split-screen games.
  Needs a real test with the two of you before any tuning.
- Multi-touch on iOS PWAs (two simultaneous pointers) must be verified; Pointer Events with `touch-action:none` and per-pointer capture is the plan.
- Question quality is the product for the Hearth games; budget real time to write 300+ good cards, and have both of you read them.
- Audio only plays after a tap, and iOS needs the ringer switch on for Web Audio.
