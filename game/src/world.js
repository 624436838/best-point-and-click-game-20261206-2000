// The game's rules and state, with no drawing and no browser in it: Wren's walk, the
// hotspots, the two-item puzzle chain, the inventory, the dialogue line and the win.
// step() advances the walk and the lamp-lighting sequence and returns what happened
// as bit flags, so the caller can play sounds without the world knowing about audio.
import { FLOOR_Y, HOTSPOTS, WALK, WIN_DELAY } from './config.js';
import {
  INTRO_LINE, LAMP_LINES, PICKUP_LINES, WINDOW_LINES, WRONG_USE_LINES,
  WIN_LINE, HINT_LINE, catLine,
} from './dialogue.js';

export const EVENT_NONE = 0;
export const EVENT_STEP = 1;
export const EVENT_PICKUP = 2;
export const EVENT_POUR = 4;
export const EVENT_STRIKE = 8;
export const EVENT_IGNITE = 16;
export const EVENT_MEOW = 32;
export const EVENT_DENY = 64;
export const EVENT_WIN = 128;

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_WON = 2;

function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id) || null;
}

export function createWorld(random) {
  const state = {
    screen: SCREEN_TITLE,
    // Wren's walk: x is where she is, targetX where she is going, pending what she
    // does when she arrives.
    wren: { x: 640, targetX: 640, facing: 1, walking: false, bob: 0 },
    flags: {
      metCat: false, hasOil: false, hasMatches: false,
      lampOiled: false, lampLit: false, lookedWindow: false,
    },
    inventory: [],
    selected: null,
    dialogue: null,
    dialogueShown: 0,
    typing: false,
    hovered: null,
    clicks: 0,
    elapsed: 0,
    winTimer: -1,
    litAt: 0,
    pendingAction: null,
    stepTimer: 0,
  };

  function reset() {
    state.screen = SCREEN_TITLE;
    state.wren.x = 640;
    state.wren.targetX = 640;
    state.wren.facing = 1;
    state.wren.walking = false;
    state.flags = {
      metCat: false, hasOil: false, hasMatches: false,
      lampOiled: false, lampLit: false, lookedWindow: false,
    };
    state.inventory = [];
    state.selected = null;
    state.dialogue = null;
    state.dialogueShown = 0;
    state.typing = false;
    state.clicks = 0;
    state.elapsed = 0;
    state.winTimer = -1;
    state.pendingAction = null;
  }

  function say(line) {
    state.dialogue = line;
    state.dialogueShown = 0;
    state.typing = true;
  }

  function startGame() {
    state.screen = SCREEN_PLAY;
    say(INTRO_LINE);
  }

  function pickUp(itemId) {
    const f = state.flags;
    if (itemId === 'oil' && !f.hasOil) {
      f.hasOil = true;
      state.inventory.push('oil');
      say(PICKUP_LINES.oil);
      return EVENT_PICKUP;
    }
    if (itemId === 'matches' && !f.hasMatches) {
      f.hasMatches = true;
      state.inventory.push('matches');
      say(PICKUP_LINES.matches);
      return EVENT_PICKUP;
    }
    say(itemId === 'oil' ? PICKUP_LINES.oilGone : PICKUP_LINES.matchesGone);
    return EVENT_DENY;
  }

  function useLamp() {
    const f = state.flags;
    if (f.lampLit) {
      say(LAMP_LINES.alreadyLit);
      return EVENT_NONE;
    }
    if (!f.lampOiled) {
      if (!f.hasOil) {
        say(f.hasMatches ? LAMP_LINES.needOil : LAMP_LINES.dark);
        return EVENT_DENY;
      }
      f.lampOiled = true;
      say(LAMP_LINES.needSpark);
      return EVENT_POUR;
    }
    if (!f.hasMatches) {
      say(LAMP_LINES.needSpark);
      return EVENT_DENY;
    }
    // Oil in, matches in hand: strike, and the lamp catches.
    f.lampLit = true;
    state.litAt = state.elapsed;
    state.winTimer = WIN_DELAY;
    say(LAMP_LINES.lit);
    return EVENT_STRIKE | EVENT_IGNITE;
  }

  function useItemOn(itemId, hotspotId) {
    const f = state.flags;
    if (hotspotId === 'lamp') return useLamp();
    if (hotspotId === 'cat') {
      say(itemId === 'matches' ? WRONG_USE_LINES.matchesOnCat : WRONG_USE_LINES.oilOnCat);
      return EVENT_MEOW;
    }
    if (hotspotId === 'window') {
      say(itemId === 'matches' ? WRONG_USE_LINES.matchesOnWindow : WRONG_USE_LINES.oilOnWindow);
      return EVENT_DENY;
    }
    say(WRONG_USE_LINES.itemOnItem);
    return EVENT_DENY;
  }

  function actOn(hotspotId) {
    const f = state.flags;
    if (hotspotId === 'lamp') return useLamp();
    if (hotspotId === 'oil' || hotspotId === 'matches') return pickUp(hotspotId);
    if (hotspotId === 'cat') {
      f.metCat = true;
      say(catLine(f));
      return EVENT_MEOW;
    }
    if (hotspotId === 'window') {
      if (f.lampLit) say(WINDOW_LINES.lit);
      else if (!f.lookedWindow) { f.lookedWindow = true; say(WINDOW_LINES.first); }
      else say(WINDOW_LINES.later);
      return EVENT_NONE;
    }
    return EVENT_NONE;
  }

  /** Walk to a hotspot, then do the action (or use the selected item on it). */
  function goTo(hotspotId) {
    const hotspot = hotspotById(hotspotId);
    if (!hotspot || state.screen !== SCREEN_PLAY) return EVENT_NONE;
    state.clicks += 1;
    const itemId = state.selected;
    state.selected = null;
    state.wren.targetX = hotspot.standX;
    state.wren.facing = hotspot.standX >= state.wren.x ? 1 : -1;
    state.wren.walking = true;
    state.pendingAction = { hotspotId, itemId };
    return EVENT_NONE;
  }

  function finishWalk() {
    const pending = state.pendingAction;
    state.pendingAction = null;
    if (!pending) return EVENT_NONE;
    if (pending.itemId) return useItemOn(pending.itemId, pending.hotspotId);
    return actOn(pending.hotspotId);
  }

  function selectItem(itemId) {
    if (!state.inventory.includes(itemId)) return;
    state.selected = state.selected === itemId ? null : itemId;
  }

  function hint() {
    say(HINT_LINE);
    return EVENT_MEOW;
  }

  /** Advance one fixed step (dt seconds); returns the events that happened. */
  function step(dt) {
    let events = EVENT_NONE;
    if (state.screen === SCREEN_PLAY) state.elapsed += dt;
    // Typewriter: reveal the dialogue a few characters per step.
    if (state.typing && state.dialogue) {
      state.dialogueShown += dt * 55;
      if (state.dialogueShown >= state.dialogue.text.length) {
        state.dialogueShown = state.dialogue.text.length;
        state.typing = false;
      }
    }
    // The walk: move toward targetX, step sound every 0.34 s, act on arrival.
    const wren = state.wren;
    if (wren.walking) {
      const dx = wren.targetX - wren.x;
      const stepLen = WALK.speed * dt;
      if (Math.abs(dx) <= Math.max(stepLen, WALK.arrive)) {
        wren.x = wren.targetX;
        wren.walking = false;
        events |= finishWalk();
      } else {
        wren.x += Math.sign(dx) * stepLen;
        wren.facing = Math.sign(dx);
        wren.bob += dt * 11;
        state.stepTimer += dt;
        if (state.stepTimer >= 0.34) {
          state.stepTimer = 0;
          events |= EVENT_STEP;
        }
      }
    }
    // After the lamp catches, the beam sweeps, then the win banner.
    if (state.winTimer > 0) {
      state.winTimer -= dt;
      if (state.winTimer <= 0) {
        state.screen = SCREEN_WON;
        say(WIN_LINE);
        events |= EVENT_WIN;
      }
    }
    return events;
  }

  return {
    state,
    reset,
    startGame,
    goTo,
    selectItem,
    hint,
    say,
    step,
    hotspotById,
  };
}
