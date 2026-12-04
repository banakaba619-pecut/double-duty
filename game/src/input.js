// DOUBLE DUTY — keyboard + click input, anti-double.
// One entry point for every player action: keys go through handleKey(),
// buttons through handleAction(). Repeats and double-submits are ignored
// so a held key or a double click can never cost two lives.

import {
  playClick, playType, playDing, playPerfect, playBuzz,
  ensureAudio, setMuted, isMuted,
} from './audio.js';

export function createInput(world, hooks) {
  const h = hooks || {};
  let lastSubmitAt = 0;

  function click() {
    ensureAudio();
    playClick();
  }

  function doSubmit() {
    const now = performance.now();
    if (now - lastSubmitAt < 150) return; // anti-double
    lastSubmitAt = now;
    const result = world.submit();
    if (!result.ok) return;
    if (result.correct) {
      if (result.perfect) playPerfect();
      else playDing();
    } else {
      playBuzz();
    }
    if (h.onSubmit) h.onSubmit(result);
  }

  // NOTE on H / P / M: the brief lists them as hint / pause / mute keys,
  // but in a typing game H, P and M are also answer letters (MATCH, MINT,
  // PUPIL, POUND all contain them) — a plain H/P/M must type its letter
  // or those words could never be entered. So during play a plain letter
  // always types, and the commands live on Shift+H / Shift+P / Shift+M
  // (plus the on-screen buttons); on menu and pause screens, where no
  // typing happens, plain M still toggles mute and P resumes.
  function handleKey(event) {
    if (event.repeat) return; // held key = one press
    const key = event.key;
    if (world.screen === 'start' || world.screen === 'howto') {
      if (key === 'Enter') {
        click();
        if (h.onAction) h.onAction('play');
      } else if (key === 'm' || key === 'M') {
        const muted = setMuted(!isMuted());
        if (h.onMute) h.onMute(muted);
      }
      return;
    }
    if (world.screen === 'levelclear') {
      if (key === 'Enter') {
        click();
        if (h.onAction) h.onAction('continue');
      } else if (key === 'm' || key === 'M') {
        const muted = setMuted(!isMuted());
        if (h.onMute) h.onMute(muted);
      }
      return;
    }
    if (world.screen === 'gameover') {
      if (key === 'Enter') {
        click();
        if (h.onAction) h.onAction('again');
      } else if (key === 'm' || key === 'M') {
        const muted = setMuted(!isMuted());
        if (h.onMute) h.onMute(muted);
      }
      return;
    }
    if (world.screen === 'pause') {
      if (key === 'p' || key === 'P' || key === 'Escape') {
        click();
        world.resume();
      } else if (key === 'm' || key === 'M') {
        const muted = setMuted(!isMuted());
        if (h.onMute) h.onMute(muted);
      }
      return;
    }
    if (world.screen !== 'play' || world.paused) return;
    if (key === 'Escape') {
      click();
      world.pause();
      return;
    }
    if (event.shiftKey && (key === 'H' || key === 'P' || key === 'M')) {
      if (key === 'H') {
        const r = world.useHint();
        if (r.ok && h.onHint) h.onHint(r);
      } else if (key === 'P') {
        click();
        world.pause();
      } else {
        const muted = setMuted(!isMuted());
        if (h.onMute) h.onMute(muted);
      }
      return;
    }
    if (/^[a-zA-Z]$/.test(key)) {
      if (world.typeLetter(key)) playType();
    } else if (key === 'Backspace') {
      event.preventDefault();
      if (world.backspace()) playType();
    } else if (key === 'Enter') {
      event.preventDefault();
      doSubmit();
    }
  }

  function handleAction(action, data) {
    ensureAudio();
    switch (action) {
      case 'play':
        click();
        if (h.onAction) h.onAction('play');
        break;
      case 'howto':
        click();
        if (h.onAction) h.onAction('howto');
        break;
      case 'back':
        click();
        if (h.onAction) h.onAction('back');
        break;
      case 'key':
        if (data && world.typeLetter(data)) playType();
        break;
      case 'backspace':
        if (world.backspace()) playType();
        break;
      case 'enter':
        doSubmit();
        break;
      case 'hint': {
        const r = world.useHint();
        if (r.ok) {
          playType();
          if (h.onHint) h.onHint(r);
        }
        break;
      }
      case 'pause':
        click();
        world.pause();
        if (h.onAction) h.onAction('pause-toggle');
        break;
      case 'pause-toggle':
        click();
        world.togglePause();
        break;
      case 'resume':
        click();
        world.resume();
        break;
      case 'restart':
        click();
        if (h.onAction) h.onAction('restart');
        break;
      case 'quit':
        click();
        if (h.onAction) h.onAction('quit');
        break;
      case 'continue':
        click();
        if (h.onAction) h.onAction('continue');
        break;
      case 'again':
        click();
        if (h.onAction) h.onAction('again');
        break;
      case 'mute': {
        const muted = setMuted(!isMuted());
        if (h.onMute) h.onMute(muted);
        break;
      }
      default:
        break;
    }
  }

  return { handleKey, handleAction };
}
