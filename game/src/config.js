// DOUBLE DUTY — tuning, scoring, colours, sizes.
// One place for every number the game balances on, so a tweak never
// means hunting through the state machine or the renderer.

export const CONFIG = {
  // --- levels: 4 x 10 pairs, then endless ---------------------------------
  levels: [
    { level: 1, name: 'Everyday', indonesian: 'Sehari-hari', seconds: 30, pairs: 10 },
    { level: 2, name: 'Common', indonesian: 'Umum', seconds: 25, pairs: 10 },
    { level: 3, name: 'Tricky', indonesian: 'Licik', seconds: 20, pairs: 10 },
    { level: 4, name: 'Rare', indonesian: 'Langka', seconds: 15, pairs: 10 },
  ],
  endlessSeconds: 12,
  pairsPerLevel: 10,
  totalPairs: 40,

  // --- lives, hints ---------------------------------------------------------
  startLives: 3,
  maxLives: 3,
  hintsPerLevel: 3,

  // --- scoring ---------------------------------------------------------------
  // correct answer: 100 + 5 x seconds left + 25 x streak (streak bonus capped)
  baseScore: 100,
  perSecondLeft: 5,
  perStreak: 25,
  streakBonusCap: 200,
  perfectBonus: 50, // first-try correct
  // combo multiplier: every 4 correct in a row raises x1 -> x2 -> x3
  comboStep: 4,
  maxMultiplier: 3,
  levelClearBase: 500,
  levelClearPerLife: 100,

  // --- stars ------------------------------------------------------------------
  starsTwoPerfect: 8, // >=8 perfect pairs in a level -> 2 stars
  starsThreePerfect: 10, // all 10 perfect -> 3 stars

  // --- feel ---------------------------------------------------------------------
  feedbackMs: 1900, // how long a correct/wrong banner stays before advancing
  levelClearMs: 0, // level-clear screen waits for the player, no auto-advance
  lowTimeSeconds: 5, // timer bar turns red under this
  tickSoundAtSeconds: 5,

  // --- palette: clean light paper, navy ink, gold clue A, cyan clue B ---------
  colors: {
    paper: '#fdf8ec',
    card: '#ffffff',
    ink: '#16233f',
    inkSoft: '#4a5878',
    gold: '#b8860b',
    goldBright: '#d9a521',
    goldSoft: '#fdf3d0',
    cyan: '#0e7d96',
    cyanBright: '#0e9bb5',
    cyanSoft: '#ddf3f7',
    green: '#1d7a3d',
    greenSoft: '#e2f4e6',
    red: '#c0392b',
    redSoft: '#fdecea',
    line: '#e3dcc8',
  },

  // --- sizes: answer letters stay huge so they read in a 768x480 contact sheet
  sizes: {
    answerLetterPx: 54,
    answerSlotPx: 64,
    clueFontPx: 30,
    titlePx: 92,
  },
};

export const LEVELS = CONFIG.levels;
export const LEVEL_SECONDS = Object.fromEntries(
  CONFIG.levels.map((l) => [l.level, l.seconds]),
);
