# makefun-harbour-twice

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Bxxxxxsh/makefun-harbour-twice/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Bxxxxxsh/makefun-harbour-twice/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Harbour, Twice** — the same harbour, painted twice, but something changed
between the two sittings. A spot-the-difference game across three hand-drawn
canvas harbours: Dawn Harbour (7 differences), the Noon Fish Market (8), and
the Midnight Lighthouse (9) — 24 in all. A pennant changes colour, a gull
appears from nowhere, the harbour cat slips away, a fish jumps at midnight.

Every picture is drawn with canvas paths at runtime — there are no image
files. A seeded generator keeps stars, lit windows and wavelets identical on
both sides, so the only differences are the ones that count.

- Big "still hiding" counter, gold rings with ticks on everything found
- 2½ minutes per harbour, a timer bar that reddens under 30 seconds
- Wrong clicks cost 5 seconds; finding differences in a row builds a streak
  bonus; three pulsing-ring hints per harbour
- Star ratings, a scene menu, and synthesized sounds (found chime that
  climbs with your streak, harbour bell, foghorn) — no audio files either
- Keyboard play: arrow keys move a brass ring, Enter guesses, H hints,
  1/2/3 change harbour, R restarts

## Run it

```sh
node serve.ts        # then open http://localhost:8077/
```

Or just open `game/index.html` in a desktop browser — it is plain static
files with no network requests. `node main.ts` writes the game, its
screenshots and `dossier.json` (built through the kit's vendored library)
to the output folder, byte-identically on every run.

---

<sub>Entered on [make.fun](https://make.fun/?ref=z9k3194f&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
