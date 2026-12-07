// Mouse and keyboard input: hover (with the hotspot under the cursor), clicks,
// and the keys. The canvas is scaled to the window, so every position is mapped back
// into the game's 1280x720 logical field before the world sees it.
import { FIELD, HOTSPOTS } from './config.js';

export const ACTION_NONE = 0;
export const ACTION_START = 1;
export const ACTION_RESTART = 2;
export const ACTION_HINT = 4;
export const ACTION_MUTE = 8;
export const ACTION_ADVANCE = 16;

export function createInput(canvas) {
  const state = { mouseX: -1, mouseY: -1, hovered: null, actions: 0, click: null };

  function toField(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
    const ox = (rect.width - FIELD.width * scale) / 2;
    const oy = (rect.height - FIELD.height * scale) / 2;
    return { x: (clientX - rect.left - ox) / scale, y: (clientY - rect.top - oy) / scale };
  }

  function hotspotAt(x, y) {
    for (let i = HOTSPOTS.length - 1; i >= 0; i -= 1) {
      const h = HOTSPOTS[i];
      if (x >= h.rect.x && x <= h.rect.x + h.rect.w && y >= h.rect.y && y <= h.rect.y + h.rect.h) return h;
    }
    return null;
  }

  // The inventory strip lives in the field's bottom bar; its slots are hit here.
  function inventorySlotAt(x, y) {
    if (y < 648 || y > 708) return null;
    if (x >= 470 && x <= 560) return 'oil';
    if (x >= 572 && x <= 662) return 'matches';
    return null;
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toField(event.clientX, event.clientY);
    state.mouseX = p.x;
    state.mouseY = p.y;
    state.hovered = hotspotAt(p.x, p.y);
  });

  canvas.addEventListener('mouseleave', () => {
    state.mouseX = -1;
    state.mouseY = -1;
    state.hovered = null;
  });

  canvas.addEventListener('click', (event) => {
    const p = toField(event.clientX, event.clientY);
    state.click = { x: p.x, y: p.y, hotspot: hotspotAt(p.x, p.y), slot: inventorySlotAt(p.x, p.y) };
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') state.actions |= ACTION_START | ACTION_ADVANCE;
    else if (event.key === 'h' || event.key === 'H') state.actions |= ACTION_HINT;
    else if (event.key === 'm' || event.key === 'M') state.actions |= ACTION_MUTE;
    else if (event.key === 'r' || event.key === 'R') state.actions |= ACTION_RESTART;
    else if (event.key === 'Escape') state.actions |= ACTION_ADVANCE;
  });

  return {
    get mouse() { return { x: state.mouseX, y: state.mouseY }; },
    get hovered() { return state.hovered; },
    takeClick() {
      const click = state.click;
      state.click = null;
      return click;
    },
    takeActions() {
      const actions = state.actions;
      state.actions = ACTION_NONE;
      return actions;
    },
    toField,
    hotspotAt,
  };
}
