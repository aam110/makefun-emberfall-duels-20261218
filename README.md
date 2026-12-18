# Emberfall Duels — 5 Rivals, 36 Unique Cards, 12 Relics

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/aam110/makefun-emberfall-duels-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/aam110/makefun-emberfall-duels-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A complete, original tavern card-duel campaign for the make.fun bounty
[Make the best card game](https://make.fun/bounty/best-card-game-20261218-0000).

## The game

Climb a five-rival campaign — Mira the Spark, Captain Brine, Old Mother
Briar, the Gilded Broker, and Vael, Eclipse Sovereign — each with their own
portrait, deck style, life total, and signature power. You duel at 30 life
with a 30-card deck drawn from **36 unique named cards** across four
factions (Ember ◆ burn, Tide ● draw, Thorn ▲ heal, Void ★ stun, plus Gild ✦
shield). Every card shows a readable mana cost, attack, health, faction
suit, and effect: burn, draw, heal, shield, stun, blast, and summon.
Three relics ride in your HUD with counts (Ember Flask ×3, Iron Sigil ×2,
Oracle Lens ×1; nine more unlock across the campaign), and the full
side panel tracks objective, score, gold, both life totals, mana gems,
deck/discard counts, the campaign map, the faction legend, and a duel log.

Win to earn each rival's medal and unlock the next; lose and rematch with a
new line. All art is procedural Canvas 2D and all sound is WebAudio
oscillators — no network, no external files.

**How to play:** click a hand card, then click its target; keys `1`–`7` select cards, `Space` ends your turn, and `Q`/`W`/`E` trigger your three relics.

## Controls

- Mouse: click a hand card, then click a target (or click twice to play);
  click your creature, then a foe or the rival portrait to attack.
- Keyboard: `1`–`7` select a card, `Enter` play/confirm, `Space` end turn,
  `Q`/`W`/`E` use relics, `Tab` cycle creatures, `Esc` title menu.

## Run

Open `game/index.html` in a desktop browser (or serve `game/` statically).
`main.ts` (Node 22) copies `game/` and `screenshots/` to
`$MAKEFUN_OUTPUT_DIR` (default `/output`) and writes `dossier.json` via
`vendor/makefun-game.ts`.

## Layout

- `game/src/data.js` — factions, 36 cards, 12 relics, 5 rivals
- `game/src/engine.js` — seeded RNG, duel rules, rival AI, relics, staging
- `game/src/render.js` — tavern table, card art, portraits, HUD, overlays
- `game/src/main.js` — mouse/keyboard input, procedural sound, game loop
- `screenshots/` — four staged renders: full table, relic battle, victory, defeat
