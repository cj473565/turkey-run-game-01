// The screenshot scenes behind ?shot=start|play|end. Each one plays the
// real rules forward from a fresh world for a fixed number of steps,
// steered by a simple autopilot (jump when the next fence, bale, oven or
// knife is close enough to clear, stay down otherwise), so the frame is
// what a short game really looks like and the same seed always gives the
// same frame.
import { FIELD, RUN, STEP, TURKEY } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 4;
const PLAY_SECONDS = 24;
const END_LIMIT_SECONDS = 600;
/**
 * How far ahead, in pixels, the autopilot starts its jump, per threat:
 * the oven is tall, so it is jumped late; fences are low, so they are
 * jumped early. The play scene's pilot clears everything; the end
 * scene's jumps late on every threat, so it clips an obstacle once the
 * run speeds up, as a hurried player does.
 */
const LEAD_PLAY = { oven: 100, hay: 130, fence: 160, knife: 150 };
const LEAD_END = { oven: 55, hay: 70, fence: 85, knife: 80 };

/**
 * The next thing the turkey must clear, picked by time to impact:
 * obstacles ahead close at the run's speed, knives thrown from behind
 * close at their own speed. The jump it triggers clears either.
 */
function nextThreat(state) {
  let best = null;
  let bestTime = Infinity;
  for (const o of state.obstacles) {
    if (!o.active) continue;
    if (o.x + o.width < TURKEY.x) continue;
    const gap = o.x - (TURKEY.x + TURKEY.width);
    const time = gap / state.speed;
    if (time < bestTime) {
      bestTime = time;
      best = { kind: o.kind === 2 ? 'oven' : o.kind === 1 ? 'hay' : 'fence', gap };
    }
  }
  // Knives come from behind, thrown by the farmer: they approach from the
  // left, so they are measured by how close they are behind the turkey.
  for (const k of state.knives) {
    if (!k.active) continue;
    if (k.x > TURKEY.x + TURKEY.width) continue;
    const behind = TURKEY.x - (k.x + k.width);
    const time = behind / 420;
    if (time < bestTime) {
      bestTime = time;
      best = { kind: 'knife', gap: behind };
    }
  }
  return best;
}

/** Jump when the next threat is inside its lead distance and we are down. */
function autopilot(state, leads) {
  const threat = nextThreat(state);
  if (threat === null) return false;
  if (!state.turkey.grounded) return false;
  return threat.gap < leads[threat.kind] && threat.gap > -20;
}

/**
 * Set `world` to the named scene (start, play or end; any other name is
 * start) and return the screen to draw over it and the best score.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    for (let i = 0; i < START_SECONDS / STEP; i += 1) world.step(STEP, false, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  const leads = name === 'end' ? LEAD_END : LEAD_PLAY;
  for (let i = 0; i < limit / STEP; i += 1) {
    if (world.step(STEP, autopilot(world.state, leads), false) & EVENT_OVER) break;
  }
  const over = world.state.lives === 0 || world.state.escaped;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}
