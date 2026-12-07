// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps (several in a slow frame, none in a fast one), and the renderer paints
// what is there. The game moves between three screens: title, play and won.
// ?seed=N fixes the storm. ?shot=lit|start|play|won (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady.
import { createRandom } from './random.js';
import {
  ACTION_ADVANCE, ACTION_HINT, ACTION_MUTE, ACTION_RESTART, ACTION_START,
  createInput,
} from './input.js';
import { createSound } from './sound.js';
import {
  EVENT_DENY, EVENT_IGNITE, EVENT_MEOW, EVENT_PICKUP, EVENT_POUR,
  EVENT_STEP, EVENT_STRIKE, EVENT_WIN, SCREEN_PLAY, SCREEN_TITLE,
  SCREEN_WON, createWorld,
} from './world.js';
import { createRenderer } from './render.js';
import { SHOT_TIME, stageShot } from './shots.js';

const STEP = 1 / 60;
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
// Test hook (read-only state for the maker's own playtest driver): the game itself
// never reads it.
window.__mothlight = world;
const renderer = createRenderer(canvas, createRandom(seed + 7));
const sound = createSound();

function playEvent(events) {
  if (events & EVENT_STEP) sound.step();
  if (events & EVENT_PICKUP) sound.pickup();
  if (events & EVENT_POUR) sound.pour();
  if (events & EVENT_STRIKE) sound.strike();
  if (events & EVENT_IGNITE) sound.ignite();
  if (events & EVENT_MEOW) sound.meow();
  if (events & EVENT_DENY) sound.deny();
  if (events & EVENT_WIN) sound.win();
}

function runShot(name) {
  const scene = stageShot(name, world);
  const state = world.state;
  state.screen = scene.screen;
  let painted = 0;
  function paint() {
    renderer.draw(state, SHOT_TIME, { x: -1, y: -1 }, null);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let last = performance.now();
  let accumulator = 0;

  function announce(message) {
    status.textContent = message;
  }

  function handleClick() {
    const click = input.takeClick();
    if (!click) return;
    sound.unlock();
    const state = world.state;
    if (state.screen === SCREEN_TITLE) {
      world.startGame();
      sound.startRain();
      announce('Playing. Relight the great lamp.');
      return;
    }
    if (state.screen === SCREEN_WON) {
      world.reset();
      announce('Mothlight. Click to begin.');
      return;
    }
    // A click while dialogue types finishes the line instead of walking.
    if (state.typing) {
      state.dialogueShown = state.dialogue ? state.dialogue.text.length : 0;
      state.typing = false;
      return;
    }
    if (click.slot) {
      world.selectItem(click.slot);
      sound.click();
      return;
    }
    if (click.hotspot) {
      sound.click();
      world.goTo(click.hotspot.id);
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    const state = world.state;
    if (actions & ACTION_MUTE) {
      const muted = sound.toggleMute();
      announce(muted ? 'Sound muted.' : 'Sound on.');
    }
    if (actions & ACTION_HINT && state.screen === SCREEN_PLAY) playEvent(world.hint());
    if (actions & ACTION_RESTART && state.screen === SCREEN_WON) world.reset();
    if (actions & ACTION_START && state.screen === SCREEN_TITLE) {
      world.startGame();
      sound.startRain();
    }
    if (actions & ACTION_ADVANCE && state.typing) {
      state.dialogueShown = state.dialogue ? state.dialogue.text.length : 0;
      state.typing = false;
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleClick();
    handleActions();
    const state = world.state;
    while (accumulator >= STEP) {
      const events = world.step(STEP);
      playEvent(events);
      accumulator -= STEP;
      if (state.screen === SCREEN_WON && events & EVENT_WIN) {
        announce('The ship is safe. The lamp burns again.');
      }
    }
    // The cursor says what answers back: a pointer over anything usable.
    canvas.style.cursor = input.hovered && state.screen === SCREEN_PLAY ? 'pointer' : 'default';
    renderer.draw(state, now / 1000, input.mouse, input.hovered);
  }

  announce('Mothlight. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
