// Gobble Run v2 — boot and the one loop.
// Input is read every frame, the world advances in fixed 1/60 s steps
// (several in a slow frame, none in a fast one), and the renderer paints
// what is there. Screens: title, play, paused, caught, escaped.
// ?seed=N fixes the spawn pattern. ?shot=title|action|kitchen|escaped|caught
// (with &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.
// A debug snapshot at window.__game exposes the live state for play-testing.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, ACTION_RESTART, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

// The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed.
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const sfx = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function describeScreen(screen, state) {
  if (screen === SCREEN_TITLE) return 'Gobble Run. Title screen. Press Enter to start.';
  if (screen === SCREEN_PLAY) return `Running. Score ${Math.floor(state.score)}, ${Math.floor(state.distance)} metres, ${state.hearts} hearts.`;
  if (screen === SCREEN_PAUSED) return 'Paused. Press P to keep running.';
  if (screen === SCREEN_CAUGHT) return `Caught. Score ${Math.floor(state.score)}. Press R to run again.`;
  return `Escaped. Score ${Math.floor(state.score)}. Press R to run again.`;
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(scene.screen, world.state, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  // The play-test hook: a plain snapshot of the live state, read by the
  // automated driver to press keys like a human player would.
  window.__game = {
    get screen() { return screen; },
    get state() { return world.state; },
    get best() { return best; },
    start() { world.reset(); screen = SCREEN_PLAY; },
  };

  function startRun() {
    sfx.unlock();
    sfx.gobble();
    world.reset();
    screen = SCREEN_PLAY;
  }

  function frame(now) {
    const elapsed = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;

    if (input.wasPressed(ACTION_MUTE)) {
      input.consume(ACTION_MUTE);
      sfx.setMuted(!sfx.isMuted());
    }

    if (screen === SCREEN_TITLE) {
      world.state.time += elapsed;
      if (input.wasPressed(ACTION_CONFIRM)) {
        input.consume(ACTION_CONFIRM);
        startRun();
      }
    } else if (screen === SCREEN_PLAY) {
      if (input.wasPressed(ACTION_PAUSE)) {
        input.consume(ACTION_PAUSE);
        screen = SCREEN_PAUSED;
      } else {
        accumulator += elapsed;
        while (accumulator >= STEP) {
          world.update(STEP, input, sfx);
          accumulator -= STEP;
          if (world.state.screen !== SCREEN_PLAY) {
            screen = world.state.screen;
            best = Math.max(best, world.state.best);
            if (screen === SCREEN_ESCAPED) { sfx.fanfare(); saveBest(world.state.best); }
            if (screen === SCREEN_CAUGHT) { sfx.caught(); saveBest(world.state.best); }
            break;
          }
        }
        input.consumeAll();
      }
    } else if (screen === SCREEN_PAUSED) {
      if (input.wasPressed(ACTION_PAUSE)) {
        input.consume(ACTION_PAUSE);
        screen = SCREEN_PLAY;
        last = performance.now();
      }
      if (input.wasPressed(ACTION_RESTART)) {
        input.consume(ACTION_RESTART);
        startRun();
      }
    } else if (screen === SCREEN_CAUGHT || screen === SCREEN_ESCAPED) {
      world.state.time += elapsed;
      if (input.wasPressed(ACTION_RESTART) || input.wasPressed(ACTION_CONFIRM)) {
        input.consume(ACTION_RESTART);
        input.consume(ACTION_CONFIRM);
        startRun();
      }
    }

    renderer.draw(screen, world.state, best);
    status.textContent = describeScreen(screen, world.state);
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', () => renderer.fitCanvas());
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
