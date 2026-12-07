// The screenshot scenes behind ?shot=lit|start|play|won (with &seed=N). Each one sets
// the real world to a state a short game really reaches — never a mock render — and
// returns the screen to draw, so the frame is what playing looks like and the same
// seed always gives the same frame. The cover (lit) shows the whole game at once:
// the painted room, Wren at the lamp, the lit beam, a dialogue line, and both
// inventory objects in the strip.
import { SCREEN_PLAY, SCREEN_WON } from './world.js';
import { catLine, LAMP_LINES, PICKUP_LINES } from './dialogue.js';

/** The fixed animation time each shot paints at, so rain and waves never move. */
export const SHOT_TIME = 8.4;

export function stageShot(name, world) {
  const state = world.state;
  world.reset();
  world.startGame();
  state.elapsed = 96;
  state.clicks = 7;
  state.dialogueShown = 999;
  state.typing = false;

  if (name === 'start') {
    // Opening: Wren mid-room, Brine's first hint on screen, hotspots pulsing.
    state.wren.x = 520;
    state.wren.targetX = 520;
    state.elapsed = 12;
    state.clicks = 0;
    state.dialogue = catLine(state.flags);
    state.flags.metCat = true;
    return { screen: SCREEN_PLAY };
  }

  if (name === 'play') {
    // Mid-game: the oil can collected, Wren at the shelf, one object in the pack.
    state.flags.hasOil = true;
    state.inventory = ['oil'];
    state.wren.x = 190;
    state.wren.targetX = 190;
    state.wren.facing = 1;
    state.dialogue = PICKUP_LINES.oil;
    return { screen: SCREEN_PLAY };
  }

  if (name === 'won') {
    // The win banner over the lit room.
    state.flags.hasOil = true;
    state.flags.hasMatches = true;
    state.flags.lampOiled = true;
    state.flags.lampLit = true;
    state.inventory = ['oil', 'matches'];
    state.wren.x = 640;
    state.wren.targetX = 640;
    state.litAt = 94;
    state.elapsed = 132;
    state.clicks = 9;
    state.screen = SCREEN_WON;
    state.dialogue = {
      speaker: 'Wren',
      text: 'The Marigold is turning for the safe channel. Mothlight burns again — and so do I, a little.',
    };
    return { screen: SCREEN_WON };
  }

  // Default (lit): the cover. Both objects in the pack, Wren at the lamp, the beam
  // sweeping the sea, the lamp lit.
  state.flags.hasOil = true;
  state.flags.hasMatches = true;
  state.flags.lampOiled = true;
  state.flags.lampLit = true;
  state.inventory = ['oil', 'matches'];
  state.wren.x = 640;
  state.wren.targetX = 640;
  state.wren.facing = -1;
  state.litAt = 94;
  state.dialogue = LAMP_LINES.lit;
  return { screen: SCREEN_PLAY };
}
