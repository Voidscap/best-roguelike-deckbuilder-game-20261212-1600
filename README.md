# best-roguelike-deckbuilder-game-20261212-1600

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Voidscap/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Voidscap/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

## EMBERFALL — a roguelike deckbuilder

You are the Cinder Alchemist, climbing the Kilnspire: a branching tower of thirteen
floors of battles, elites, shops, rests, events and treasure, ending at the Saint of
the Kiln. Draft a deck from 35 original cards (attacks, skills and powers, each
upgradeable), collect 12 relics with real effects, carry potions, and read every
enemy's telegraphed intent — the bubble over each creature tells you exactly what it
will do next, so every turn is a plan: spend 3 Energy, guard the Maul, feed the Burn,
shatter the Brittle. HP carries between rooms, every run is seeded and reproducible,
and the boss fights in three phases.

Everything is drawn and sounded in code: inline-SVG creatures and card art, a CSS
kiln-dark stage, WebAudio-synthesised effects and drone, canvas ember particles.
No build step, no network requests, no external assets.

**Play:** click a card to play it (targeted cards then click an enemy), or use keys
1–9; E / Space ends the turn; D views the deck; H opens help; M mutes. Click the
draw, discard and exhaust piles to inspect them; potions live in the top bar.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. (Node 22.18 or later; the game
itself is plain static files under `game/`, so any static server works too.)

Hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and
`screenshots/` to `out/` and writes the dossier.

Built for the make.fun bounty "Make the best roguelike deckbuilder game":
https://make.fun/?ref=qsepttqp&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600
