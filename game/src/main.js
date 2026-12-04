// DOUBLE DUTY — boot, rAF loop, screen router, shot mode.
// Reads ?shot= / ?seed=, builds the world + renderer + input, and ticks
// the clock. In shot mode the world is staged once and then frozen, so a
// screenshot always catches the exact staged frame.

import { CLUES } from './clues-data.js';
import { createWorld } from './world.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';
import { loadBest, recordScore } from './storage.js';
import { seedFromQuery } from './random.js';
import { playTick, playLevelClear, playGameOver, setMuted } from './audio.js';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = seedFromQuery(window.location.search);
const shotMode = shotName !== null && shotName !== '';

const world = createWorld(CLUES, seed);
world.best = loadBest();

// Debug handle, only with ?debug=1: lets a test drive the world directly.
if (params.get('debug') === '1') {
  window.__world = world;
}

// The cover example is always the first Level 1 pair in file order,
// so the title screen never depends on the shuffle.
const examplePair = CLUES.find((c) => Number(c.level) === 1) || CLUES[0] || null;

const root = document.getElementById('app');

function onAction(action) {
  if (action === 'play') {
    world.startRun();
  } else if (action === 'howto') {
    world.showHowTo();
  } else if (action === 'back') {
    world.backToStart();
  } else if (action === 'restart' || action === 'again') {
    world.startRun();
  } else if (action === 'quit') {
    world.quitToStart();
  } else if (action === 'continue') {
    world.continueAfterClear();
  }
  // 'pause-toggle' is handled inside input.js via world.togglePause().
}

const input = createInput(world, {
  onAction,
  onSubmit: () => {},
  onHint: () => {},
  onMute: (muted) => {
    const labels = document.querySelectorAll('[data-action="mute"]');
    labels.forEach((b) => {
      b.textContent = muted ? '🔇 Muted' : '🔊 Sound';
    });
  },
});
const renderer = createRenderer(world, root, {
  examplePair,
  // Every button click flows through input.handleAction (keyboard and
  // mouse share one action table); flow actions bounce back to onAction.
  onAction: (action, data) => input.handleAction(action, data),
});

window.addEventListener('keydown', (event) => input.handleKey(event));

// Mute by default in shot mode: no user gesture exists, and a screenshot
// run must stay silent and deterministic.
if (shotMode) {
  setMuted(true);
  // Freeze every animation at its final state so a screenshot always
  // catches the settled frame (see the .shot-mode rules in styles.css:
  // confetti pieces are re-placed at their landing spots).
  document.documentElement.classList.add('shot-mode');
}

if (shotMode) {
  try {
    stageShot(world, shotName, seed);
  } catch (err) {
    console.error('shot staging failed:', err);
    document.getElementById('app').textContent = `Shot staging failed: ${err.message}`;
  }
  renderer.update();
  window.__shotReady = true;
} else {
  window.__shotReady = false;
}

let lastNow = performance.now();
let lastTickSecond = -1;

function frame(now) {
  const dt = Math.min(0.1, Math.max(0, (now - lastNow) / 1000));
  lastNow = now;

  if (!shotMode) {
    // Clock.
    const tickEvent = world.tick(dt);
    if (tickEvent && tickEvent.event === 'tick' && tickEvent.seconds !== lastTickSecond) {
      lastTickSecond = tickEvent.seconds;
      playTick();
    }
    // Feedback auto-advance, level-clear and game-over transitions.
    const flow = world.updateFeedback(dt);
    if (flow && flow.event === 'levelclear') playLevelClear();
    if (flow && flow.event === 'gameover') {
      // Game over is only ever reached through updateFeedback (both the
      // blocking timeout path and the non-blocking last-life path), so
      // this is the single place the best score is recorded.
      recordScore(world.score);
      playGameOver();
    }
  }

  renderer.update();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
