// The screenshot scenes behind ?shot=start|play|end. Each one plays the
// real rules forward from a fresh world for a fixed number of steps, steered
// by a simple autopilot that forges a pair whenever it sees one, so the
// frame is what a short game really looks like and the same seed always
// gives the same frame. The end scene's pilot also makes wrong picks, so it
// runs out of sparks — as a hurried player does.
import { STEP } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { EVENT_OVER } from './world.js';

const START_SECONDS = 2;
const PLAY_SECONDS = 24;
const END_LIMIT_SECONDS = 600;
/** Steps between autopilot picks: the play scene forges at a human pace. */
const PLAY_PICK_EVERY = 90;
/** The end scene's pilot is hurried, so it misses more. */
const END_PICK_EVERY = 30;

  /** A forgeable pair on the rack, or null. */
function findForgeablePair(world) {
  const first = world.findPair();
  if (first === -1) return null;
  const rackNow = world.state.rack;
  for (let j = 0; j < rackNow.length; j += 1) {
    if (j === first) continue;
    if (world.probeForge(first, j)) return [first, j];
  }
  return null;
}

/** Play `seconds` of the world forward, forging a pair every `pickEvery` steps. */
function playForward(world, seconds, careless, pickEvery) {
  const steps = Math.floor(seconds / STEP);
  let sincePick = pickEvery;
  let picks = 0;
  for (let index = 0; index < steps; index += 1) {
    const events = world.step(STEP, true);
    if (events & EVENT_OVER) break;
    sincePick += 1;
    if (sincePick < pickEvery || world.state.lockout > 0) continue;
    sincePick = 0;
    picks += 1;
    const pair = findForgeablePair(world);
    if (pair === null) continue;
    if (careless && picks % 3 === 0) {
      // Every third pick, grab a dud pair instead: sparks drain.
      const dud = world.findDudPair();
      if (dud !== null) {
        world.selectTile(dud[0]);
        world.selectTile(dud[1]);
        continue;
      }
    }
    world.selectTile(pair[0]);
    world.selectTile(pair[1]);
  }
}

/**
 * Set `world` to the named scene (start, play or end; any other name is
 * start) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) world.step(STEP, false);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    playForward(world, PLAY_SECONDS, false, PLAY_PICK_EVERY);
    return { screen: world.state.over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
  }
  // End: a careless pilot that misses every third forge, with the clock
  // already short, so the round ends on the frame.
  world.state.timeLeft = 12;
  playForward(world, END_LIMIT_SECONDS, true, END_PICK_EVERY);
  if (!world.state.over) {
    // The pilot survived: spend the last sparks on dud pairs.
    for (let guard = 0; guard < 12 && !world.state.over; guard += 1) {
      const dud = world.findDudPair();
      if (dud === null) break;
      world.selectTile(dud[0]);
      world.selectTile(dud[1]);
      world.step(STEP, true);
    }
  }
  return { screen: SCREEN_OVER, best: world.state.score };
}
