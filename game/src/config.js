// Every tuning number and colour in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule
// below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** Seconds on the clock when a round starts. */
export const ROUND_SECONDS = 90;

/** Sparks (lives) a round starts with; a wrong forge costs one. */
export const SPARKS = 3;

/** Tiles on the rack, laid out as RACK_COLS columns. */
export const RACK_SIZE = 8;
export const RACK_COLS = 4;

/** Seconds a wrong forge locks the rack (the player reads the feedback). */
export const LOCKOUT_SECONDS = 0.7;

/** Seconds a forge message stays on screen. */
export const MESSAGE_SECONDS = 2.2;

/** Forges needed for each level up (levels bring hot tiles). */
export const FORGES_PER_LEVEL = 5;

/** Level from which a rack tile burns hot (forging with it doubles points). */
export const HOT_FROM_LEVEL = 2;

/** Points per letter of the forged word, before multipliers. */
export const POINTS_PER_LETTER = 10;

/** Rack geometry, in logical pixels. */
export const RACK = {
  x: 160,
  y: 250,
  tileWidth: 240,
  tileHeight: 92,
  gapX: 16,
  gapY: 16,
};

export const PALETTE = {
  backdrop: '#14101f',
  ember: '#2a1a2e',
  panel: '#221a33',
  panelEdge: '#4a3a63',
  tile: '#2e2547',
  tileEdge: '#6b5a94',
  tileHot: '#4a2410',
  tileHotEdge: '#ff8c1a',
  selected: '#ffd23f',
  text: '#f5f0ff',
  muted: '#a89cc4',
  good: '#4ade80',
  bad: '#f87171',
  gold: '#ffd23f',
  emberOrange: '#ff8c1a',
  chain: '#7dd3fc',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'wordforge.best';
