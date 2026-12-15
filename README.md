# Dozen Harbors — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/miswa-ungkala/dozen-harbors-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/miswa-ungkala/dozen-harbors-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Twelve picture-postcard harbours, eight differences hiding in each — 96 in all.
Every scene is painted live from canvas shapes (no image files, no network):
Lantern Harbor, Spice Market, Observatory Hill, Glass Greenhouse, Corner
Bakery, Night Train Yard, Umbrella Beach, Pine Cabin, Old Library, Coral
Aquarium, Harvest Festival and Clockmaker Row.

## How to play

Open `game/index.html` in a desktop browser, or serve the folder:

    python3 -m http.server 8080 --directory game

- Click either picture where it differs from its twin. Found differences ring
  green on both sides and tick off in the checklist rail.
- Differences come in five flavours: a prop recoloured, vanished, grown,
  shifted, or swapped for another prop.
- Score rewards speed and streaks: combo bonuses, flawless and no-hint
  bonuses, three hints per postcard, a 2.2x zoom lens, a postcard map with
  cleared/best tracking, and progress saved between visits.
- Keyboard: arrows move the cursor, Tab switches picture, Enter marks,
  H hint, Z zoom, M map, N next harbour, R restart.

## Layout

- `game/` — the static game (index.html + ES modules under `src/`).
- `screenshots/` — four real renders; the first is the cover.
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` (Node 22, standard library only).

Built for the make.fun bounty
[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).
Join make.fun with referral code `sg70sg70`: https://make.fun/r/sg70sg70
