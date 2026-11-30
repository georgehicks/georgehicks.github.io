# Duel room: expert UX assessment (2026-11-29, after v7)

Method: each game is scored 1-5 on six lenses that matter for a couple sharing a phone at a restaurant table: **Clarity** (do you know what to do and why you lost a point, without being told), **Core loop** (is there a real decision or skill in the first 20 seconds, and does it deepen), **Juice** (does every action answer back with sight, sound and weight), **Art identity** (does it look like a made thing with a point of view, and like part of this app), **Comebacks and tension** (can the trailing player still win, is there a moment), and **Couple fit** (one phone, two thumbs, 1-5 minutes, funny when it goes wrong). The honest summary is that the logic of all eleven works but they are prototypes: flat vector art, one mechanic each, almost no onboarding, and several that reward patience rather than play.

| Game | Clar | Loop | Juice | Art | Tension | Fit | Biggest problems | Plan |
|---|---|---|---|---|---|---|---|---|
| Car Race | 3 | 2 | 2 | 2 | 2 | 4 | Top-down lanes with only left/right: no sense of speed, no curves, no sight of the rival. | Rebuild as pseudo-3D road (curves, hills of colour, roadside palms, speed streaks); a ghost of the rival car ahead; off-road penalty; boost and oil mischief kept; howto. |
| Tanks | 3 | 2 | 3 | 3 | 2 | 3 | Auto-aim and auto-fire remove skill; arenas can stall; bricks never feel like a resource. | Manual fire with a second finger (or one-thumb auto mode), a bounce-path preview, two-hit bricks with cracks, scorch marks and tread tracks, shrinking arena after 40 s, a ricochet power-up, announcer banners. |
| Street Fight | 2 | 2 | 3 | 2 | 2 | 3 | Stick-figure fighters, six gestures with no teaching, no variety between fighters, no build-up or payoff. | Three fighters with different stats, a super meter and a flick-down super, a combo counter, proper character art and a living background, a gesture lesson on first play. |
| Cannon Duel | 3 | 3 | 3 | 3 | 2 | 3 | You can't see where your last shot landed, so aiming is guesswork; nothing to do but fire; weak explosions. | Last-shot marker and angle/power readout, limited move per turn, supply-drop crates (ammo and heals), shell icons, parallax sky, big layered explosions, floating damage numbers. |
| Ping Pong | 4 | 3 | 2 | 2 | 2 | 4 | Plain table, ball never feels hit, no spin or smash, a runaway lead can't be closed. | Smash (fast swipe on contact), curving spin, real hit feedback (squash, flash, shake), serve by tap, Chaos mode with pickups (big paddle, slow-mo, twin ball), better table and paddles. |
| Darts | 4 | 4 | 3 | 3 | 3 | 4 | Single mode; no checkout help (so bust feels random); the board is nice but the pub around it is empty. | Quick 201 and Around the Clock (new, 1-2 min), checkout hints, announcer calls, dart flight and board wobble, a chalkboard and a pub wall. |
| Block Tower | 2 | 3 | 2 | 2 | 3 | 3 | You can't tell which pull is dangerous until it falls; the cutaway is abstract; no pressure to move. | Touch a block and it shows Safe / Shaky / Deadly, per-row stability ticks, a 15 s turn clock, visible lean, dust and a real collapse, better block art. |
| Connect Four | 5 | 3 | 2 | 3 | 2 | 4 | A solved-feeling game with no twist; the win is quiet. | Pop Out variant (pop your own bottom disc once), glossier board and table, drop trails, a louder win, a column glow. |
| Memory Cards | 5 | 2 | 2 | 2 | 1 | 3 | Pure recall with nothing at stake between flips; a leader can't be caught; emoji on blue. | Streak bonus, a Sparkle pair (match it and every card flashes for a second), a turn clock, designed cards (foil border, oasis back), felt table. |
| Hand Slap | 3 | 2 | 3 | 2 | 3 | 5 | One trick repeated; rules never change; pads are blank circles. | Four rule rounds that rotate with a banner (Quick Draw, Snap, Not the Red, Count to Three), hand glyph pads, shock rings, screen flash. |
| Blackjack | 4 | 3 | 2 | 3 | 3 | 3 | Static layout, instant dealing, no suspense at the dealer's reveal. | Felt table, chip stacks, deal and flip animation, a slow dealer reveal, a final all-in hand. |

## Cross-cutting findings
1. **Onboarding is missing.** Nothing teaches a game. Add a first-play How to play card to every Duel game (and a ? button to reopen it).
2. **Art has no shared point of view.** The Oasis and Spinner have a dusk-and-gold identity; the Duel games are default-looking. Rule: dusk palette, gold for "us", Rose and Sky always the two players, soft glows, a painted background layer in every game, never flat grey.
3. **Every action needs three answers**: a movement (squash, recoil, shake), a particle or glow, a sound. Several games give one.
4. **Clarity of loss.** After every point, say why in a word ("false start", "too fast", "ricochet!").
5. **Comebacks.** Add catch-up (tow, power-ups, supply drops) so the trailing player has a live chance.
6. **Pacing for a restaurant table**: every game stays 1-5 minutes, with an anti-stall rule where two careful players could draw it out (shrinking arena, turn clocks).

**Status 2026-11-30: all three batches built (v8, v9, v10); bot- and script-tested only, nothing played on an iPhone yet.**

Build order: batch 1 Car Race, Tanks, Street Fight; batch 2 Cannon Duel, Ping Pong, Darts; batch 3 Block Tower, Connect Four, Memory Cards, Hand Slap, Blackjack.
