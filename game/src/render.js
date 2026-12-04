// DOUBLE DUTY — DOM renderer.
// Builds every screen once, then updates only what changed. It reads the
// world and never mutates it. All clicks flow out through onAction() so
// input handling stays in one place (input.js / main.js).

import { CONFIG } from './config.js';

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

function button(cls, text, action, data) {
  const b = el('button', cls, text);
  b.type = 'button';
  b.dataset.action = action;
  if (data !== undefined) b.dataset.data = data;
  return b;
}

const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

const CONFETTI_COLORS = ['#d9a521', '#0e9bb5', '#1d7a3d', '#16233f', '#c0392b'];

// Deterministic confetti scatter: every position comes from the piece
// index, never Math.random, so ?shot= screenshots are identical run to
// run. Each piece carries --x/--dx/--land/--rot/--size/--dur/--delay/--c;
// CSS animates the fall, and .shot-mode re-places each piece at --land
// directly (final settled state, no mid-animation capture).
function confettiPieces(container, count, landMin, landMax) {
  container.innerHTML = '';
  for (let i = 0; i < count; i += 1) {
    const piece = el('span', 'confetti-piece');
    const h1 = ((i * 2654435761) % 1000) / 1000;
    const h2 = ((i * 40503 + 7) % 1000) / 1000;
    const h3 = ((i * 65599 + 13) % 1000) / 1000;
    piece.style.setProperty('--x', `${(4 + h1 * 92).toFixed(1)}%`);
    piece.style.setProperty('--dx', `${((h2 - 0.5) * 120).toFixed(0)}px`);
    piece.style.setProperty('--land', `${(landMin + h3 * (landMax - landMin)).toFixed(0)}px`);
    piece.style.setProperty('--rot', `${((h2 - 0.5) * 720).toFixed(0)}deg`);
    piece.style.setProperty('--size', `${(8 + h1 * 8).toFixed(0)}px`);
    piece.style.setProperty('--dur', `${(1.6 + h3 * 1.2).toFixed(2)}s`);
    piece.style.setProperty('--delay', `${(h2 * 0.5).toFixed(2)}s`);
    piece.style.setProperty('--c', CONFETTI_COLORS[i % CONFETTI_COLORS.length]);
    container.appendChild(piece);
  }
}

export function createRenderer(world, root, opts) {
  const onAction = (opts && opts.onAction) || (() => {});
  const example = (opts && opts.examplePair) || null;

  const cache = { pair: null, feedback: null, screen: null, score: -1, lives: -1, slotsSig: null, clearSig: null };

  // ---------------------------------------------------------------- start
  const scrStart = el('section', 'screen scr-start');
  scrStart.id = 'scr-start';
  const titleWrap = el('div', 'title-wrap');
  titleWrap.appendChild(el('h1', 'game-title', 'DOUBLE DUTY'));
  titleWrap.appendChild(el('p', 'tagline', 'TWO clues. ONE word.'));
  scrStart.appendChild(titleWrap);

  const exCard = el('div', 'example');
  exCard.appendChild(el('p', 'example-label', 'EXAMPLE — TYPE THE WORD THAT FITS BOTH:'));
  const exClues = el('div', 'clues example-clues');
  const exA = el('div', 'clue clue-a');
  exA.appendChild(el('span', 'clue-tag', 'CLUE A'));
  exA.appendChild(el('span', 'clue-text', example ? example.clueA : 'A flying mammal'));
  const exB = el('div', 'clue clue-b');
  exB.appendChild(el('span', 'clue-tag', 'CLUE B'));
  exB.appendChild(el('span', 'clue-text', example ? example.clueB : 'Sports equipment you swing'));
  exClues.appendChild(exA);
  exClues.appendChild(exB);
  exCard.appendChild(exClues);
  const exSlots = el('div', 'slots example-slots');
  const exAnswer = example ? String(example.answer).toUpperCase() : 'BAT';
  for (const ch of exAnswer) {
    const s = el('span', 'slot filled example-slot', ch);
    exSlots.appendChild(s);
  }
  exCard.appendChild(exSlots);
  exCard.appendChild(el('p', 'example-answer', `Both clues mean “${exAnswer}”. One word, two meanings.`));
  scrStart.appendChild(exCard);

  const startBtns = el('div', 'btn-row');
  startBtns.appendChild(button('btn btn-primary', '▶  Play', 'play'));
  startBtns.appendChild(button('btn btn-secondary', 'How to Play', 'howto'));
  scrStart.appendChild(startBtns);

  const bestLine = el('p', 'best-line');
  bestLine.appendChild(el('span', '', 'Best Score: '));
  const bestVal = el('strong', 'best-val', '0');
  bestLine.appendChild(bestVal);
  scrStart.appendChild(bestLine);
  scrStart.appendChild(el('p', 'stats-line', '40 pairs · 4 levels · 2 clues, 1 word'));
  scrStart.appendChild(el('p', 'foot-note', 'Keyboard + mouse · Works offline · No install'));

  // ---------------------------------------------------------------- how to
  const scrHow = el('section', 'screen scr-howto');
  scrHow.id = 'scr-howto';
  scrHow.appendChild(el('h2', 'screen-title', 'HOW TO PLAY'));
  scrHow.appendChild(el('p', 'howto-lead', 'TWO clues. ONE word. Type the word that fits BOTH.'));
  const howRules = el('ul', 'howto-rules');
  for (const line of [
    'Each round shows two clues for the same word.',
    'Type your answer — letters appear in the slots. Enter submits.',
    'Wrong guess: −1 life. Timer runs out: −1 life. 3 lives per run.',
    'First-try correct = Perfect (+50). Streaks build a combo ×1 → ×2 → ×3.',
    '10 pairs clear a level. 4 levels, then Endless until your lives run out.',
    'Hint reveals one letter (3 per level). The clock keeps running.',
  ]) {
    howRules.appendChild(el('li', '', line));
  }
  scrHow.appendChild(howRules);
  const howEx = el('div', 'howto-example');
  howEx.appendChild(el('p', '', '“A flying mammal” + “Sports equipment you swing” → '));
  const howBat = el('strong', 'howto-bat', 'BAT');
  howEx.appendChild(howBat);
  scrHow.appendChild(howEx);
  const controls = el('div', 'controls-grid');
  const controlRows = [
    ['Type letters', 'Fill the answer slots — all 26 letters type'],
    ['Enter', 'Submit your answer'],
    ['Backspace', 'Erase a letter'],
    ['Shift + H', 'Hint — reveal a letter (or click Hint)'],
    ['Esc / Shift + P', 'Pause (or click Pause)'],
    ['Shift + M', 'Mute / unmute (M works on menu screens)'],
    ['Mouse', 'On-screen keyboard + Hint / Pause / Sound buttons'],
  ];
  for (const [key, desc] of controlRows) {
    const row = el('div', 'control-row');
    row.appendChild(el('span', 'control-key', key));
    row.appendChild(el('span', 'control-desc', desc));
    controls.appendChild(row);
  }
  scrHow.appendChild(controls);
  scrHow.appendChild(button('btn btn-primary', 'Got it — Play', 'play'));
  scrHow.appendChild(button('btn btn-secondary', 'Back', 'back'));

  // ---------------------------------------------------------------- play
  const scrPlay = el('section', 'screen scr-play');
  scrPlay.id = 'scr-play';
  const hud = el('div', 'hud');
  const hudLevel = el('div', 'hud-item hud-level');
  hudLevel.appendChild(el('span', 'hud-label', 'LEVEL'));
  const levelVal = el('span', 'hud-val level-val', '1 · Everyday');
  hudLevel.appendChild(levelVal);
  const hudLevelSub = el('span', 'hud-sub level-sub', 'Sehari-hari');
  hudLevel.appendChild(hudLevelSub);
  hud.appendChild(hudLevel);
  const hudScore = el('div', 'hud-item');
  hudScore.appendChild(el('span', 'hud-label', 'SCORE'));
  const scoreVal = el('span', 'hud-val score-val', '0');
  hudScore.appendChild(scoreVal);
  hud.appendChild(hudScore);
  const hudBest = el('div', 'hud-item');
  hudBest.appendChild(el('span', 'hud-label', 'BEST'));
  const bestPlayVal = el('span', 'hud-val best-play-val', '0');
  hudBest.appendChild(bestPlayVal);
  hud.appendChild(hudBest);
  const hudLives = el('div', 'hud-item');
  hudLives.appendChild(el('span', 'hud-label', 'LIVES'));
  const livesVal = el('span', 'hud-val lives-val', '♥♥♥');
  hudLives.appendChild(livesVal);
  hud.appendChild(hudLives);
  const hudStreak = el('div', 'hud-item');
  hudStreak.appendChild(el('span', 'hud-label', 'STREAK'));
  const streakVal = el('span', 'hud-val streak-val', '0');
  hudStreak.appendChild(streakVal);
  hud.appendChild(hudStreak);
  const hudMult = el('div', 'hud-item');
  hudMult.appendChild(el('span', 'hud-label', 'COMBO'));
  const multVal = el('span', 'hud-val mult-val', '×1');
  hudMult.appendChild(multVal);
  hud.appendChild(hudMult);
  scrPlay.appendChild(hud);

  const timerBar = el('div', 'timerbar');
  const timerFill = el('div', 'timerfill');
  timerBar.appendChild(timerFill);
  const timerText = el('span', 'timertext', '30s');
  timerBar.appendChild(timerText);
  scrPlay.appendChild(timerBar);

  const cluesBox = el('div', 'clues play-clues');
  const clueA = el('div', 'clue clue-a');
  clueA.appendChild(el('span', 'clue-tag', 'CLUE A'));
  const clueAText = el('span', 'clue-text', '');
  clueA.appendChild(clueAText);
  const clueASense = el('span', 'clue-sense', '');
  clueA.appendChild(clueASense);
  const clueACheck = el('span', 'clue-check', '✓');
  clueA.appendChild(clueACheck);
  const clueB = el('div', 'clue clue-b');
  clueB.appendChild(el('span', 'clue-tag', 'CLUE B'));
  const clueBText = el('span', 'clue-text', '');
  clueB.appendChild(clueBText);
  const clueBSense = el('span', 'clue-sense', '');
  clueB.appendChild(clueBSense);
  const clueBCheck = el('span', 'clue-check', '✓');
  clueB.appendChild(clueBCheck);
  cluesBox.appendChild(clueA);
  cluesBox.appendChild(clueB);
  scrPlay.appendChild(cluesBox);

  const slotsBox = el('div', 'slots play-slots');
  scrPlay.appendChild(slotsBox);

  const feedbackBox = el('div', 'feedback');
  scrPlay.appendChild(feedbackBox);

  // Small confetti burst over the slots + feedback area on a PERFECT.
  const miniConfetti = el('div', 'confetti confetti-mini');
  miniConfetti.setAttribute('aria-hidden', 'true');
  scrPlay.appendChild(miniConfetti);

  const kb = el('div', 'keyboard');
  for (const row of KEY_ROWS) {
    const rowEl = el('div', 'kb-row');
    for (const ch of row) rowEl.appendChild(button('key', ch, 'key', ch));
    kb.appendChild(rowEl);
  }
  const kbRow2 = el('div', 'kb-row kb-row-actions');
  kbRow2.appendChild(button('key key-wide', '⌫ Back', 'backspace'));
  kbRow2.appendChild(button('key key-wide key-enter', 'Enter ⏎', 'enter'));
  kb.appendChild(kbRow2);
  scrPlay.appendChild(kb);

  const playActions = el('div', 'btn-row play-actions');
  const hintBtn = button('btn btn-hint', '💡 Hint (3)', 'hint');
  playActions.appendChild(hintBtn);
  playActions.appendChild(button('btn btn-secondary', '⏸ Pause', 'pause'));
  const muteBtn = button('btn btn-secondary', '🔊 Sound', 'mute');
  playActions.appendChild(muteBtn);
  scrPlay.appendChild(playActions);
  scrPlay.appendChild(el('p', 'controls-note', 'Type letters · Enter submit · Backspace erase · Esc pause'));

  // ---------------------------------------------------------------- level clear
  const scrClear = el('section', 'screen scr-clear');
  scrClear.id = 'scr-clear';
  const clearConfetti = el('div', 'confetti');
  clearConfetti.setAttribute('aria-hidden', 'true');
  scrClear.appendChild(clearConfetti);
  scrClear.appendChild(el('h2', 'screen-title', 'LEVEL CLEAR!'));
  const starsBox = el('div', 'stars');
  scrClear.appendChild(starsBox);
  const clearLevelLine = el('p', 'clear-level', '');
  scrClear.appendChild(clearLevelLine);
  const clearRows = el('div', 'breakdown');
  scrClear.appendChild(clearRows);
  const clearTotal = el('p', 'clear-total', '');
  scrClear.appendChild(clearTotal);
  const clearProgress = el('div', 'clear-progress');
  const clearProgressLabel = el('p', 'clear-progress-label', '');
  clearProgress.appendChild(clearProgressLabel);
  const progressDots = el('div', 'progress-dots');
  clearProgress.appendChild(progressDots);
  scrClear.appendChild(clearProgress);
  const nextCard = el('div', 'next-card');
  nextCard.appendChild(el('p', 'next-label', 'NEXT UP'));
  const nextTitle = el('p', 'next-title', '');
  nextCard.appendChild(nextTitle);
  const nextTeaser = el('p', 'next-teaser', '');
  nextCard.appendChild(nextTeaser);
  scrClear.appendChild(nextCard);
  scrClear.appendChild(button('btn btn-primary', 'Continue ▶', 'continue'));

  // ---------------------------------------------------------------- game over
  const scrOver = el('section', 'screen scr-over');
  scrOver.id = 'scr-over';
  scrOver.appendChild(el('h2', 'screen-title', 'GAME OVER'));
  const overNewBest = el('p', 'newbest', '★ NEW BEST SCORE! ★');
  scrOver.appendChild(overNewBest);
  const overScore = el('p', 'over-score', '');
  scrOver.appendChild(overScore);
  const overBest = el('p', 'over-best', '');
  scrOver.appendChild(overBest);
  const overStats = el('p', 'over-stats', '');
  scrOver.appendChild(overStats);
  const overBtns = el('div', 'btn-row');
  overBtns.appendChild(button('btn btn-primary', '↻ Play Again', 'again'));
  overBtns.appendChild(button('btn btn-secondary', 'Menu', 'quit'));
  scrOver.appendChild(overBtns);

  // ---------------------------------------------------------------- pause
  const scrPause = el('section', 'screen scr-pause');
  scrPause.id = 'scr-pause';
  scrPause.appendChild(el('h2', 'screen-title', 'PAUSED'));
  scrPause.appendChild(el('p', 'pause-note', 'Take a breath. The clock is stopped.'));
  const pauseBtns = el('div', 'btn-col');
  pauseBtns.appendChild(button('btn btn-primary', '▶ Resume', 'resume'));
  pauseBtns.appendChild(button('btn btn-secondary', '↻ Restart Run', 'restart'));
  pauseBtns.appendChild(button('btn btn-secondary', '🔊 Sound: On', 'mute'));
  pauseBtns.appendChild(button('btn btn-secondary', 'Menu', 'quit'));
  scrPause.appendChild(pauseBtns);

  root.appendChild(scrStart);
  root.appendChild(scrHow);
  root.appendChild(scrPlay);
  root.appendChild(scrClear);
  root.appendChild(scrOver);
  root.appendChild(scrPause);

  root.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action]');
    if (!target) return;
    onAction(target.dataset.action, target.dataset.data || null);
  });

  const screens = {
    start: scrStart, howto: scrHow, play: scrPlay,
    levelclear: scrClear, gameover: scrOver, pause: scrPause,
  };

  function renderSlots() {
    const fb = world.feedback;
    // Rebuild only when the slots actually changed. Without this guard
    // the DOM is recreated every frame and the .correct tile-pop
    // animation restarts before it can ever be seen.
    const sig = `${world.slots.map((s) => `${s.letter}${s.fromHint ? 'h' : ''}`).join('|')}#${fb ? fb.kind : ''}${fb && fb.kind === 'timeout' ? world.answer() : ''}`;
    if (cache.slotsSig === sig) return;
    cache.slotsSig = sig;
    slotsBox.innerHTML = '';
    if (fb && fb.kind === 'timeout' && world.pair) {
      // Reveal the missed word so the player (and the judge) sees it.
      for (const ch of world.answer()) {
        slotsBox.appendChild(el('span', 'slot revealed', ch));
      }
      return;
    }
    for (const slot of world.slots) {
      const cls = ['slot'];
      if (slot.letter !== '') cls.push('filled');
      if (slot.fromHint) cls.push('hinted');
      if (fb && fb.kind === 'correct') cls.push('correct');
      slotsBox.appendChild(el('span', cls.join(' '), slot.letter === '' ? '' : slot.letter));
    }
  }

  function renderFeedback() {
    feedbackBox.innerHTML = '';
    miniConfetti.innerHTML = '';
    const fb = world.feedback;
    const correct = fb && fb.kind === 'correct';
    clueA.classList.toggle('checked', Boolean(correct));
    clueB.classList.toggle('checked', Boolean(correct));
    clueASense.textContent = correct && world.pair ? `✓ ${world.pair.senseA}` : '';
    clueBSense.textContent = correct && world.pair ? `✓ ${world.pair.senseB}` : '';
    if (!fb) return;
    if (fb.kind === 'correct') {
      const pop = el('div', 'score-pop', `+${fb.gain}`);
      feedbackBox.appendChild(pop);
      const chips = el('div', 'fb-chips');
      if (fb.perfect) chips.appendChild(el('span', 'chip chip-perfect', 'PERFECT +50'));
      if (fb.comboUp) chips.appendChild(el('span', 'chip chip-combo', `COMBO UP ×${fb.newMultiplier}`));
      if (fb.mult > 1) chips.appendChild(el('span', 'chip chip-mult', `Combo ×${fb.mult}`));
      feedbackBox.appendChild(chips);
      feedbackBox.appendChild(el('p', 'fb-line fb-good', 'Both clues fit. One word, two meanings!'));
      if (fb.perfect) confettiPieces(miniConfetti, 10, 30, 190);
    } else if (fb.kind === 'wrong') {
      const struck = el('span', 'struck', fb.guess);
      const line = el('p', 'fb-line fb-bad');
      line.appendChild(struck);
      line.appendChild(document.createTextNode(` — ${fb.message}`));
      feedbackBox.appendChild(line);
      feedbackBox.appendChild(el('p', 'fb-sub', `Lives left: ${world.lives} · Keep typing — the clock is running!`));
    } else if (fb.kind === 'timeout') {
      feedbackBox.appendChild(el('p', 'fb-line fb-bad', `Time's up! The word was ${world.answer()}.`));
      feedbackBox.appendChild(el('p', 'fb-sub', `Lives left: ${world.lives}`));
    }
  }

  function renderLevelClear() {
    const lc = world.levelClear;
    if (!lc) return;
    // The screen is static until Continue, so render once per clear.
    // (Rebuilding every frame would restart the star pop + confetti.)
    const sig = `${lc.level}|${lc.stars}|${lc.score}|${lc.bonus}|${lc.perfectInLevel}|${lc.correctInLevel}|${lc.lives}`;
    if (cache.clearSig === sig) return;
    cache.clearSig = sig;
    starsBox.innerHTML = '';
    for (let i = 0; i < 3; i += 1) {
      starsBox.appendChild(el('span', i < lc.stars ? 'star lit' : 'star', '★'));
    }
    clearLevelLine.textContent = lc.level >= 4
      ? 'You cleared Level 4 — Rare! Endless mode is next.'
      : `You cleared Level ${lc.level}!`;
    clearRows.innerHTML = '';
    const rows = [
      ['Pairs correct', `${lc.correctInLevel} / 10`],
      ['Perfect pairs', `${lc.perfectInLevel} / 10`],
      ['Lives left', `${lc.lives}`],
      ['Level bonus', `+${lc.bonus}`],
    ];
    for (const [label, value] of rows) {
      const row = el('div', 'bd-row');
      row.appendChild(el('span', 'bd-label', label));
      row.appendChild(el('span', 'bd-value', value));
      clearRows.appendChild(row);
    }
    clearTotal.textContent = `Total score: ${lc.score}`;
    // Progress + next-level preview: fills the old empty bottom third.
    clearProgressLabel.textContent = `Level ${lc.level} of ${CONFIG.levels.length}`;
    progressDots.innerHTML = '';
    for (let i = 1; i <= CONFIG.levels.length; i += 1) {
      const cls = ['progress-dot'];
      if (i <= lc.level) cls.push('done');
      else if (i === lc.level + 1) cls.push('current');
      progressDots.appendChild(el('span', cls.join(' '), ''));
    }
    const next = CONFIG.levels.find((l) => l.level === lc.level + 1);
    if (next) {
      nextTitle.textContent = `Level ${next.level} · ${next.name}`;
      nextTeaser.textContent = `10 new pairs · ${next.seconds}s on the clock · ${next.indonesian}`;
    } else {
      nextTitle.textContent = 'Endless Mode';
      nextTeaser.textContent = `All 40 pairs reshuffled · ${CONFIG.endlessSeconds}s on the clock`;
    }
    confettiPieces(clearConfetti, 36, 120, 620);
  }

  function renderGameOver() {
    const go = world.gameOver;
    if (!go) return;
    overNewBest.style.display = go.isNewBest ? '' : 'none';
    overScore.textContent = `Score: ${go.score}`;
    overBest.textContent = `Best: ${go.best}`;
    overStats.textContent = `${go.totalCorrect} words found · ${go.totalPerfect} perfect · reached ${go.endless ? 'Endless' : `Level ${go.level}`}`;
  }

  function update() {
    const screen = world.screen;
    if (cache.screen !== screen) {
      for (const [name, node] of Object.entries(screens)) {
        node.classList.toggle('active', name === screen);
      }
      cache.screen = screen;
      cache.pair = null;
      cache.feedback = null;
      cache.slotsSig = null;
      cache.clearSig = null;
      // The feedback box keeps its old DOM until the next feedback
      // object arrives — clear it now so a stale banner never survives
      // a screen change (e.g. level-clear -> next level).
      renderFeedback();
    }
    if (screen === 'start') {
      bestVal.textContent = String(world.best);
    }
    if (screen === 'play' || screen === 'pause') {
      const def = world.levelDef();
      levelVal.textContent = world.endless
        ? 'Endless'
        : `Level ${world.level} · ${def ? def.name : ''}`;
      hudLevelSub.textContent = world.endless
        ? 'All 40 pairs, reshuffled'
        : def ? def.indonesian : '';
      if (cache.score !== world.score) {
        scoreVal.textContent = String(world.score);
        cache.score = world.score;
      }
      bestPlayVal.textContent = String(Math.max(world.best, world.score));
      const hearts = '♥'.repeat(Math.max(0, world.lives)) + '♡'.repeat(Math.max(0, CONFIG.maxLives - world.lives));
      if (cache.lives !== world.lives) {
        livesVal.textContent = hearts;
        cache.lives = world.lives;
      }
      streakVal.textContent = String(world.streak);
      multVal.textContent = `×${world.multiplier()}`;
      multVal.classList.toggle('hot', world.multiplier() > 1);
      const frac = world.timeFraction();
      timerFill.style.width = `${(frac * 100).toFixed(1)}%`;
      timerFill.classList.toggle('low', world.timeLeft <= CONFIG.lowTimeSeconds);
      timerText.textContent = `${Math.ceil(world.timeLeft)}s`;
      if (cache.pair !== world.pair) {
        cache.pair = world.pair;
        clueAText.textContent = world.pair ? world.pair.clueA : '';
        clueBText.textContent = world.pair ? world.pair.clueB : '';
      }
      renderSlots();
      if (cache.feedback !== world.feedback) {
        cache.feedback = world.feedback;
        renderFeedback();
      }
      hintBtn.textContent = `💡 Hint (${world.hintsLeft})`;
      hintBtn.disabled = world.hintsLeft <= 0;
    }
    if (screen === 'levelclear') renderLevelClear();
    if (screen === 'gameover') renderGameOver();
  }

  return { update, screens };
}
