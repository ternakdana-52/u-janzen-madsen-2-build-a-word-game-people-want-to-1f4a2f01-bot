// Keyboard and mouse, read as actions the loop consumes once a frame.
// Clicks land on rack tiles (the renderer owns the same tile rectangles),
// keys 1-8 pick tiles directly, arrows move the focus cursor, Enter picks
// the focused tile, Space starts or restarts, P pauses.
import { RACK, RACK_COLS } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
/** Enter on the play screen: pick the focused tile. */
export const ACTION_PICK = 4;

/** Rack tile rectangles, in logical pixels — the same layout render.js draws. */
export function tileRect(index) {
  const col = index % RACK_COLS;
  const row = Math.floor(index / RACK_COLS);
  return {
    x: RACK.x + col * (RACK.tileWidth + RACK.gapX),
    y: RACK.y + row * (RACK.tileHeight + RACK.gapY),
    width: RACK.tileWidth,
    height: RACK.tileHeight,
  };
}

export function createInput(canvas) {
  let actions = 0;
  let pick = -1; // rack index to pick, or -1
  let focusDelta = 0;

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    const point = toLogical(event);
    for (let index = 0; index < 8; index += 1) {
      const r = tileRect(index);
      if (point.x >= r.x && point.x <= r.x + r.width && point.y >= r.y && point.y <= r.y + r.height) {
        pick = index;
        return;
      }
    }
    // A click anywhere else is a confirm (start, restart).
    actions |= ACTION_CONFIRM;
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key;
    if (key >= '1' && key <= '8') {
      pick = Number(key) - 1;
    } else if (key === 'ArrowLeft') {
      focusDelta -= 1;
    } else if (key === 'ArrowRight') {
      focusDelta += 1;
    } else if (key === 'ArrowUp') {
      focusDelta -= RACK_COLS;
    } else if (key === 'ArrowDown') {
      focusDelta += RACK_COLS;
    } else if (key === 'Enter') {
      actions |= ACTION_CONFIRM | ACTION_PICK;
    } else if (key === ' ') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (key === 'p' || key === 'P' || key === 'Escape') {
      actions |= ACTION_PAUSE;
    }
  });

  return {
    /** Actions since the last call, then cleared. */
    takeActions() {
      const out = actions;
      actions = 0;
      return out;
    },
    /** A tile pick since the last call, or -1, then cleared. */
    takePick() {
      const out = pick;
      pick = -1;
      return out;
    },
    /** Focus movement since the last call, or 0, then cleared. */
    takeFocusDelta() {
      const out = focusDelta;
      focusDelta = 0;
      return out;
    },
  };
}
