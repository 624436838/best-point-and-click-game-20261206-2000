// Every tuning number, colour and hotspot in one place. The scene is a fixed 1280x720
// logical area; the renderer scales it to the window, so no rule below depends on the
// screen size. Mothlight is a point-and-click adventure: Wren, apprentice keeper of the
// Mothlight lighthouse, must relight the great lamp before the ship reaches the rocks.
export const FIELD = { width: 1280, height: 720 };

// The floor line Wren walks on; hotspots name the x where she stands to use them.
// The dialogue bar (560-638) and inventory strip (648-720) cover the scene's foot,
// so the floor sits at 520 and every figure stands fully above the dialogue bar.
export const FLOOR_Y = 520;

export const WALK = { speed: 300, arrive: 6 };

export const PALETTE = {
  skyTop: '#1b2340',
  skyMid: '#3a4a6e',
  skyLow: '#c97e4a',
  sea: '#1d3247',
  seaLight: '#3f6d8a',
  wall: '#4a3a2e',
  wallDark: '#38291f',
  floor: '#5d4128',
  floorLight: '#7a5736',
  brass: '#c9a227',
  brassDark: '#8a6d1c',
  glassDark: '#232c3d',
  lampGlow: '#ffd97a',
  flame: '#ff9d2e',
  coat: '#e8b73c',
  scarf: '#c0392b',
  skin: '#f2c9a0',
  hair: '#5a3a22',
  cat: '#8a8f98',
  catDark: '#5f646d',
  panel: 'rgba(16, 18, 30, 0.88)',
  panelEdge: '#c9a227',
  text: '#f4ead2',
  muted: '#b8ab8d',
  gold: '#ffd97a',
  danger: '#e5534b',
};

// Hotspots: id, label, verb, rect in the scene, the x Wren stands at to use it.
export const HOTSPOTS = [
  {
    id: 'lamp',
    label: 'The great lamp',
    verb: 'Light',
    rect: { x: 556, y: 140, w: 168, h: 380 },
    standX: 640,
    hint: 'The lamp that guides ships home.',
  },
  {
    id: 'oil',
    label: 'Brass oil can',
    verb: 'Take',
    rect: { x: 96, y: 396, w: 110, h: 96 },
    standX: 190,
    hint: 'Heavy, and it sloshes.',
  },
  {
    id: 'matches',
    label: 'Box of matches',
    verb: 'Take',
    rect: { x: 1064, y: 420, w: 96, h: 64 },
    standX: 1080,
    hint: 'Old keeper\'s matches, dry as bone.',
  },
  {
    id: 'cat',
    label: 'Brine the cat',
    verb: 'Talk to',
    rect: { x: 852, y: 440, w: 130, h: 80 },
    standX: 900,
    hint: 'The lighthouse cat. He knows this room.',
  },
  {
    id: 'window',
    label: 'The storm window',
    verb: 'Look at',
    rect: { x: 300, y: 120, w: 190, h: 300 },
    standX: 400,
    hint: 'Rain, black sea, and a ship coming in.',
  },
];

export const ITEMS = {
  oil: { id: 'oil', name: 'Oil can', blurb: 'Whale oil, for the lamp.' },
  matches: { id: 'matches', name: 'Matches', blurb: 'One good strike.' },
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Seconds a lit lamp takes to sweep its beam before the win banner. */
export const WIN_DELAY = 2.2;
