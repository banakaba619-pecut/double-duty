// DOUBLE DUTY — autopilot staging for the 4 screenshots.
// Every shot is reached through the REAL game rules (world methods, fixed
// seed): no fake states, no hand-drawn screens. The shot name comes from
// ?shot=, the seed from ?seed=. After staging, main.js sets
// window.__shotReady so the screenshot runner knows the frame is final.
//
//   start    -> title screen with a solved example pair
//   play     -> mid-play: 4 correct in a row (combo x2), typing the 5th word
//   feedback -> right after a correct answer: checks, meanings, +points popup
//   end      -> level-clear: all 10 perfect, 3 stars, score breakdown

import { CONFIG } from './config.js';

function answerCurrentPair(world, secondsLeft) {
  // Type the whole answer and submit it, with a chosen clock reading so
  // the score popup is a real computed number.
  world.timeLeft = secondsLeft;
  const answer = world.answer();
  for (const ch of answer) world.typeLetter(ch);
  const result = world.submit();
  if (!result.ok || !result.correct) {
    throw new Error(`shots: autopilot failed to answer "${answer}"`);
  }
  // Skip the feedback wait: jump straight to the next pair / level screen.
  world.advanceAfterFeedback();
  return result;
}

export function stageShot(world, shot, seed) {
  switch (shot) {
    case 'start': {
      // Title screen is the default screen; just make sure we are there.
      world.backToStart();
      break;
    }
    case 'play': {
      world.startRun();
      // Four correct answers in a row -> streak 4 -> combo x2 for the 5th.
      // Generous clocks keep the numbers round and the timer bar healthy.
      answerCurrentPair(world, 20);
      answerCurrentPair(world, 18);
      answerCurrentPair(world, 22);
      answerCurrentPair(world, 16);
      // Fifth pair: type the first two letters, leave the rest blank.
      world.timeLeft = 18;
      const answer = world.answer();
      world.typeLetter(answer[0]);
      world.typeLetter(answer[1]);
      break;
    }
    case 'feedback': {
      world.startRun();
      // Three correct first, then the staged answer with 12s left:
      // (100 + 5*12 + 25*3) x1 + 50 perfect = 285, streak 4 -> combo x2.
      answerCurrentPair(world, 20);
      answerCurrentPair(world, 18);
      answerCurrentPair(world, 22);
      world.timeLeft = 12;
      const answer = world.answer();
      for (const ch of answer) world.typeLetter(ch);
      const result = world.submit();
      if (!result.ok || !result.correct) {
        throw new Error(`shots: feedback staging failed on "${answer}"`);
      }
      // Leave the feedback banner up; do NOT advance.
      break;
    }
    case 'end': {
      world.startRun();
      // All 10 pairs of level 1, first try, varied clocks -> 3 stars.
      // Scores: (100 + 5*t + 25*s) + 50 perfect, s = 0..9 (capped at 200).
      const clocks = [24, 22, 26, 20, 25, 21, 23, 19, 24, 22];
      for (const t of clocks) answerCurrentPair(world, t);
      // world is now on the level-clear screen (advanceAfterFeedback
      // after the 10th pair triggers doLevelClear).
      if (world.screen !== 'levelclear') {
        throw new Error(`shots: expected levelclear, got ${world.screen}`);
      }
      break;
    }
    default:
      // Unknown ?shot=: plain title screen.
      world.backToStart();
      break;
  }
  return world;
}

export const SHOT_NAMES = ['start', 'play', 'feedback', 'end'];
export const SHOT_CONFIG = CONFIG;
