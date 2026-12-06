# DOUBLE DUTY — Two clues, one word

[![DOUBLE DUTY](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/banakaba619-pecut/double-duty/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/banakaba619-pecut/double-duty/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**TWO clues. ONE word.** Every round shows two clues for the *same* word —
one word, two meanings. Type the word that fits **both**.

> “A flying mammal” + “Sports equipment you swing” → **BAT**

## The wordplay

Most word games ask for *a* word. DOUBLE DUTY asks for the *one* word that
does double duty: a polyseme — a word with two genuinely different senses.
Both clues are on screen at once, and the judge (or the player) can verify
the answer just by reading them: the word has to fit clue A *and* clue B.
No hidden mechanics, no trivia to trust — the twist is the game itself.

40 clue pairs, 10 per level, every answer a common English word with two
real senses. Level 1 is everyday words (BAT, BARK, NAIL, SEAL, FAN);
Level 4 is the rare ones (MINT, STALK, FLUKE, POUND, QUARRY).

## How to play

1. Read the two clue cards — gold is Clue A, cyan is Clue B.
2. **Type** your answer. Letters appear in the answer slots.
3. **Enter** submits. **Backspace** erases a letter.
4. Correct on the first try = **Perfect (+50)**. Both clues get a green
   check and the two meanings are shown.
5. Wrong guess = **−1 life** (3 lives per run). The wrong word is shown
   struck through — keep typing while the clock runs.
6. Timer runs out = **−1 life** and the round is lost.
7. Clear 10 pairs to finish a level: **+1 life** (max 3) and a level bonus
   of **500 + 100 × lives left**. Stars: 1★ finish, 2★ with ≥8 Perfect,
   3★ with all 10 Perfect.
8. After Level 4 comes **Endless**: all 40 pairs reshuffled, 12 seconds
   each, until your lives run out.

## Scoring

Per correct answer: **100 + 5 × seconds left + 25 × streak** (streak bonus
capped at +200). Every 4 correct in a row raises the combo multiplier
**×1 → ×2 → ×3**. Timers shrink as you climb: 30s → 25s → 20s → 15s per
pair, 12s in Endless.

## Controls

| Key / click | Does |
|---|---|
| Type letters | Fill the answer slots (all 26 letters type) |
| Enter | Submit your answer |
| Backspace | Erase a letter |
| Shift+H (or Hint button) | Hint — reveal one letter (3 per level, clock keeps running) |
| Esc or Shift+P (or Pause button) | Pause |
| Shift+M (or Sound button; M on menu screens) | Mute / unmute |
| Mouse | On-screen keyboard, Hint and Pause buttons |

> Why Shift+H / Shift+P / Shift+M? H, P and M are also answer letters
> (MATCH, MINT, PUPIL, POUND) — a plain H, P or M must type its letter,
> or those words could never be entered. The Shift versions and the
> on-screen buttons always work during play.

All controls are listed on the How to Play screen and in the footer of the
play screen.

## Play locally

No install, no network — static files only.

```sh
node serve.ts        # then open http://localhost:8080/game/index.html
```

Or serve `game/` with any static server and open `index.html`. Best score
is kept in your browser (localStorage, key `double-duty.best`). Sounds are
synthesised with WebAudio; there are no audio files.

## Files

| Path | What it does |
|---|---|
| `game/index.html` | Shell: mounts the UI, loads the game |
| `game/styles.css` | Light paper theme, gold/cyan clue cards |
| `game/src/main.js` | Boot, rAF loop, screen router, `?shot=` / `?seed=` |
| `game/src/config.js` | Tuning: timers, scoring, colours, sizes |
| `game/src/random.js` | mulberry32 seeded RNG |
| `game/src/world.js` | Pure state machine: rounds, levels, lives, streaks, hints |
| `game/src/clues-data.js` | The 40 clue pairs (10 per level) |
| `game/src/render.js` | DOM render: clue cards, slots, HUD, feedback |
| `game/src/input.js` | Keyboard + clicks, anti-double |
| `game/src/audio.js` | WebAudio synth: ding / buzz / fanfare / tick |
| `game/src/shots.js` | Autopilot staging for the 4 screenshots |
| `game/src/storage.js` | Best score in localStorage |
| `main.ts` | Entry point: copies `game/` + `screenshots/` to `/output`, writes `dossier.json` |
| `serve.ts` | Tiny static dev server (port 8080) |
| `shots.json` | The 4 screenshot definitions |
| `vendor/makefun-game.ts` | Dossier builder (vendored, unchanged) |

## Screenshots

Four staged renders at 1280×720 (seed 1, real game rules):

1. `1-cover.jpg` — title screen with a solved example pair
2. `2-play.jpg` — mid-play, typing the 5th word at combo ×2
3. `3-feedback.jpg` — right after a correct answer: both clues checked, meanings, score popup
4. `4-levelclear.jpg` — level clear: 3 stars and the score breakdown

## License

MIT — see [LICENSE](LICENSE).
