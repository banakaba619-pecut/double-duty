// DOUBLE DUTY — pure state machine, no DOM.
// Every rule lives here: rounds, levels, lives, streaks, combos, hints,
// scoring, stars, endless mode. The renderer only reads this state;
// input only calls its methods. Shots drive it through the same methods
// a player would, so staged screenshots show real game states.

import { CONFIG } from './config.js';
import { mulberry32, shuffled } from './random.js';

export const SCREENS = ['start', 'howto', 'play', 'levelclear', 'gameover', 'pause'];

export function groupByLevel(clues) {
  const byLevel = new Map();
  for (const entry of clues || []) {
    const level = Number(entry.level) || 1;
    if (!byLevel.has(level)) byLevel.set(level, []);
    byLevel.get(level).push(entry);
  }
  return byLevel;
}

export function createWorld(clues, seed) {
  const byLevel = groupByLevel(clues);
  const allPairs = (clues || []).slice();
  const rng = mulberry32(seed >>> 0);

  const world = {
    // --- identity -----------------------------------------------------------
    seed: seed >>> 0,
    screen: 'start',
    paused: false,

    // --- run state ------------------------------------------------------------
    level: 1,
    endless: false,
    queue: [],
    queueIndex: 0,
    pair: null,
    slots: [], // { letter: '' | 'A', fromHint: boolean } per answer slot
    attemptsThisRound: 0,
    attemptedInLevel: 0,
    correctInLevel: 0,
    perfectInLevel: 0,

    // --- timers -----------------------------------------------------------------
    timeLeft: 0,
    timeMax: 30,

    // --- resources --------------------------------------------------------------
    lives: CONFIG.startLives,
    hintsLeft: CONFIG.hintsPerLevel,
    score: 0,
    best: 0,
    streak: 0, // consecutive correct answers
    totalCorrect: 0,
    totalPerfect: 0,

    // --- transient ---------------------------------------------------------------
    feedback: null, // { kind, blocking, ... } — see submit()/tick()
    feedbackElapsed: 0,
    pendingGameOver: false,
    levelClear: null, // { level, stars, bonus, perfectInLevel, correctInLevel, score, lives }
    gameOver: null, // { score, best, isNewBest, totalCorrect, totalPerfect }
    lastGain: null, // { gain, perfect, mult } — drives the "+230" popup

    // --- derived ------------------------------------------------------------------
    multiplier() {
      return Math.min(
        CONFIG.maxMultiplier,
        1 + Math.floor(this.streak / CONFIG.comboStep),
      );
    },
    timeFraction() {
      return this.timeMax > 0 ? Math.max(0, this.timeLeft / this.timeMax) : 0;
    },
    levelDef() {
      return CONFIG.levels.find((l) => l.level === this.level) || null;
    },
    levelName() {
      if (this.endless) return 'Endless';
      const def = this.levelDef();
      return def ? def.name : `Level ${this.level}`;
    },
    levelSeconds() {
      if (this.endless) return CONFIG.endlessSeconds;
      const def = this.levelDef();
      return def ? def.seconds : 30;
    },
    currentGuess() {
      return this.slots.map((s) => s.letter).join('');
    },
    isComplete() {
      return this.slots.length > 0 && this.slots.every((s) => s.letter !== '');
    },
    answer() {
      return this.pair ? String(this.pair.answer).toUpperCase() : '';
    },

    // --- screens --------------------------------------------------------------------
    showHowTo() {
      this.screen = 'howto';
    },
    backToStart() {
      this.screen = 'start';
      this.feedback = null;
    },
    quitToStart() {
      this.screen = 'start';
      this.feedback = null;
      this.paused = false;
    },

    // --- run lifecycle -----------------------------------------------------------------
    startRun() {
      this.score = 0;
      this.streak = 0;
      this.totalCorrect = 0;
      this.totalPerfect = 0;
      this.lives = CONFIG.startLives;
      this.level = 1;
      this.endless = false;
      this.levelClear = null;
      this.gameOver = null;
      this.pendingGameOver = false;
      this.dealLevel(1);
      this.screen = 'play';
      this.paused = false;
    },

    dealLevel(level) {
      const pairs = byLevel.get(level) || [];
      this.queue = shuffled(pairs, rng);
      this.queueIndex = 0;
      this.attemptedInLevel = 0;
      this.correctInLevel = 0;
      this.perfectInLevel = 0;
      this.hintsLeft = CONFIG.hintsPerLevel;
      this.loadPair();
    },

    startEndless() {
      this.endless = true;
      this.level = 5;
      this.queue = shuffled(allPairs, rng);
      this.queueIndex = 0;
      this.attemptedInLevel = 0;
      this.correctInLevel = 0;
      this.perfectInLevel = 0;
      this.hintsLeft = CONFIG.hintsPerLevel;
      this.loadPair();
      this.screen = 'play';
      this.paused = false;
    },

    loadPair() {
      if (this.queueIndex >= this.queue.length) {
        // Endless reshuffles the whole pool; a level never runs dry.
        if (this.endless) {
          this.queue = shuffled(allPairs, rng);
          this.queueIndex = 0;
        } else {
          return;
        }
      }
      this.pair = this.queue[this.queueIndex];
      const answer = this.answer();
      this.slots = answer.split('').map(() => ({ letter: '', fromHint: false }));
      this.attemptsThisRound = 0;
      this.feedback = null;
      this.feedbackElapsed = 0;
      this.timeMax = this.levelSeconds();
      this.timeLeft = this.timeMax;
    },

    // --- typing -------------------------------------------------------------------------
    typeLetter(raw) {
      if (this.screen !== 'play' || this.paused) return false;
      if (this.feedback && this.feedback.blocking) return false;
      const ch = String(raw || '').toUpperCase();
      if (!/^[A-Z]$/.test(ch)) return false;
      const slot = this.slots.find((s) => s.letter === '');
      if (!slot) return false;
      slot.letter = ch;
      return true;
    },

    backspace() {
      if (this.screen !== 'play' || this.paused) return false;
      if (this.feedback && this.feedback.blocking) return false;
      for (let i = this.slots.length - 1; i >= 0; i -= 1) {
        if (this.slots[i].letter !== '' && !this.slots[i].fromHint) {
          this.slots[i].letter = '';
          return true;
        }
      }
      return false;
    },

    useHint() {
      if (this.screen !== 'play' || this.paused) return { ok: false };
      if (this.feedback && this.feedback.blocking) return { ok: false };
      if (this.hintsLeft <= 0) return { ok: false, reason: 'no-hints' };
      const answer = this.answer();
      const idx = this.slots.findIndex((s) => s.letter === '');
      if (idx === -1) return { ok: false, reason: 'full' };
      this.slots[idx].letter = answer[idx];
      this.slots[idx].fromHint = true;
      this.hintsLeft -= 1;
      return { ok: true, index: idx, letter: answer[idx] };
    },

    // --- submitting -----------------------------------------------------------------------
    submit() {
      if (this.screen !== 'play' || this.paused) return { ok: false };
      if (this.feedback && this.feedback.blocking) return { ok: false };
      if (!this.isComplete()) return { ok: false, reason: 'incomplete' };
      const guess = this.currentGuess();
      const answer = this.answer();
      if (guess === answer) return this._correct();
      return this._wrong(guess);
    },

    _correct() {
      const secondsLeft = Math.max(0, Math.floor(this.timeLeft));
      const streakBefore = this.streak;
      const mult = this.multiplier();
      const streakBonus = Math.min(CONFIG.perStreak * streakBefore, CONFIG.streakBonusCap);
      const base = CONFIG.baseScore + CONFIG.perSecondLeft * secondsLeft + streakBonus;
      const perfect = this.attemptsThisRound === 0;
      const gain = base * mult + (perfect ? CONFIG.perfectBonus : 0);
      this.score += gain;
      this.streak += 1;
      this.totalCorrect += 1;
      this.correctInLevel += 1;
      if (perfect) {
        this.perfectInLevel += 1;
        this.totalPerfect += 1;
      }
      this.attemptedInLevel += 1;
      this.lastGain = { gain, perfect, mult, streak: this.streak, newMultiplier: this.multiplier() };
      this.feedback = {
        kind: 'correct',
        blocking: true,
        gain,
        perfect,
        mult,
        streak: this.streak,
        newMultiplier: this.multiplier(),
        comboUp: this.multiplier() > mult,
      };
      this.feedbackElapsed = 0;
      return { ok: true, correct: true, gain, perfect, mult };
    },

    _wrong(guess) {
      this.lives -= 1;
      this.streak = 0;
      this.attemptsThisRound += 1;
      // The wrong guess stays visible, struck through, while the player
      // immediately retypes — the clock keeps running, per the rules.
      const otherAnswer = (byLevel.get(this.level) || [])
        .some((p) => String(p.answer).toUpperCase() === guess);
      const message = otherAnswer
        ? 'That fits a different clue — not this one.'
        : 'Not the word. Try again!';
      this.feedback = { kind: 'wrong', blocking: false, guess, message };
      this.feedbackElapsed = 0;
      // Clear typed (non-hint) letters so the player starts the retry clean.
      for (const s of this.slots) if (!s.fromHint) s.letter = '';
      if (this.lives <= 0) this.pendingGameOver = true;
      return { ok: true, correct: false, lives: this.lives };
    },

    // --- clock ------------------------------------------------------------------------------
    tick(dt) {
      if (this.screen !== 'play' || this.paused) return null;
      if (this.feedback && this.feedback.blocking) return null;
      const before = Math.ceil(this.timeLeft);
      this.timeLeft = Math.max(0, this.timeLeft - dt);
      const after = Math.ceil(this.timeLeft);
      if (this.timeLeft <= 0) {
        this._timeout();
        return { event: 'timeout' };
      }
      if (after < before && after <= CONFIG.tickSoundAtSeconds && after > 0) {
        return { event: 'tick', seconds: after };
      }
      return null;
    },

    _timeout() {
      this.lives -= 1;
      this.streak = 0;
      this.attemptedInLevel += 1;
      this.feedback = { kind: 'timeout', blocking: true };
      this.feedbackElapsed = 0;
      if (this.lives <= 0) this.pendingGameOver = true;
    },

    // --- feedback / level flow ------------------------------------------------------------------
    updateFeedback(dt) {
      if (!this.feedback) return null;
      this.feedbackElapsed += dt;
      if (this.feedback.blocking && this.feedbackElapsed >= CONFIG.feedbackMs / 1000) {
        return this.advanceAfterFeedback();
      }
      if (!this.feedback.blocking && this.feedbackElapsed >= CONFIG.feedbackMs / 1000) {
        // A wrong guess banner fades on its own; the round goes on.
        if (this.pendingGameOver) return this.doGameOver();
        this.feedback = null;
        this.feedbackElapsed = 0;
      }
      return null;
    },

    advanceAfterFeedback() {
      this.feedback = null;
      this.feedbackElapsed = 0;
      if (this.pendingGameOver) return this.doGameOver();
      if (!this.endless && this.attemptedInLevel >= CONFIG.pairsPerLevel) {
        return this.doLevelClear();
      }
      this.queueIndex += 1;
      this.loadPair();
      return null;
    },

    doLevelClear() {
      const perfect = this.perfectInLevel;
      const stars = perfect >= CONFIG.starsThreePerfect
        ? 3
        : perfect >= CONFIG.starsTwoPerfect
          ? 2
          : 1;
      const bonus = CONFIG.levelClearBase + CONFIG.levelClearPerLife * this.lives;
      this.score += bonus;
      this.levelClear = {
        level: this.level,
        stars,
        bonus,
        perfectInLevel: perfect,
        correctInLevel: this.correctInLevel,
        score: this.score,
        lives: this.lives,
      };
      this.screen = 'levelclear';
      return { event: 'levelclear', levelClear: this.levelClear };
    },

    continueAfterClear() {
      if (this.screen !== 'levelclear' || !this.levelClear) return;
      // +1 life on level-up, capped at 3.
      this.lives = Math.min(CONFIG.maxLives, this.lives + 1);
      const cleared = this.levelClear.level;
      this.levelClear = null;
      if (cleared >= 4) {
        this.startEndless();
      } else {
        this.level = cleared + 1;
        this.dealLevel(this.level);
        this.screen = 'play';
        this.paused = false;
      }
    },

    doGameOver() {
      this.pendingGameOver = false;
      const isNewBest = this.score > this.best;
      if (isNewBest) this.best = this.score;
      this.gameOver = {
        score: this.score,
        best: this.best,
        isNewBest,
        totalCorrect: this.totalCorrect,
        totalPerfect: this.totalPerfect,
        level: this.level,
        endless: this.endless,
      };
      this.screen = 'gameover';
      return { event: 'gameover', gameOver: this.gameOver };
    },

    // --- pause -------------------------------------------------------------------------------------
    pause() {
      if (this.screen !== 'play' || this.paused) return false;
      this.paused = true;
      this.screen = 'pause';
      return true;
    },
    resume() {
      if (this.screen !== 'pause') return false;
      this.paused = false;
      this.screen = 'play';
      return true;
    },
    togglePause() {
      if (this.screen === 'play') return this.pause();
      if (this.screen === 'pause') return this.resume();
      return false;
    },
  };

  return world;
}
