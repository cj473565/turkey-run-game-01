// The game's rules and state, with no drawing and no browser in it: the
// turkey's run, the farmer behind it, the fences, hay bales and oven it
// must jump, the knives the farmer throws, the corn it collects, the
// distance to freedom and the lives it has left. step() advances one
// fixed step and returns what happened as bit flags, so the caller can
// react without the world knowing about screens or sound. Nothing here
// allocates after createWorld returns.
import { CORN, FIELD, KNIFE, LIVES, OBSTACLE, POOL_SIZE, RUN, TURKEY } from './config.js';

export const KIND_FENCE = 0;
export const KIND_HAY = 1;
export const KIND_OVEN = 2;

export const EVENT_HIT = 1;
export const EVENT_CORN = 2;
export const EVENT_OVER = 4;
export const EVENT_ESCAPED = 8;

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(random) {
  const turkey = {
    y: FIELD.groundY - TURKEY.height,
    vy: 0,
    grounded: true,
    invulnerable: 0,
  };
  const obstacles = [];
  const knives = [];
  const corns = [];
  for (let i = 0; i < POOL_SIZE; i += 1) {
    obstacles.push({ active: false, kind: KIND_FENCE, x: 0, y: 0, width: 0, height: 0, hit: false });
    knives.push({ active: false, x: 0, y: 0, width: KNIFE.width, height: KNIFE.height });
    corns.push({ active: false, x: 0, y: 0, size: CORN.size });
  }
  const state = {
    turkey,
    obstacles,
    knives,
    corns,
    scroll: 0,
    distance: 0,
    score: 0,
    cornScore: 0,
    lives: LIVES,
    level: 1,
    speed: RUN.baseSpeed,
    elapsed: 0,
    obstacleGap: 500,
    knifeTimer: KNIFE.interval,
    escaped: false,
    over: false,
  };

  function reset() {
    turkey.y = FIELD.groundY - TURKEY.height;
    turkey.vy = 0;
    turkey.grounded = true;
    turkey.invulnerable = 0;
    for (const o of obstacles) o.active = false;
    for (const k of knives) k.active = false;
    for (const c of corns) c.active = false;
    state.scroll = 0;
    state.distance = 0;
    state.score = 0;
    state.cornScore = 0;
    state.lives = LIVES;
    state.level = 1;
    state.speed = RUN.baseSpeed;
    state.elapsed = 0;
    state.obstacleGap = 500;
    state.knifeTimer = KNIFE.firstDelay;
    state.escaped = false;
    state.over = false;
  }

  function freeObstacle() {
    for (const o of obstacles) if (!o.active) return o;
    return null;
  }

  function spawnObstacle() {
    const o = freeObstacle();
    if (o === null) return;
    const roll = random();
    o.kind = roll < 0.45 ? KIND_FENCE : roll < 0.8 ? KIND_HAY : KIND_OVEN;
    const dims = o.kind === KIND_FENCE ? OBSTACLE.fence : o.kind === KIND_HAY ? OBSTACLE.hay : OBSTACLE.oven;
    o.width = dims.width;
    o.height = dims.height;
    o.x = FIELD.width + 60;
    o.y = FIELD.groundY - o.height;
    o.hit = false;
    o.active = true;
    // A corn arc over the obstacle, sometimes, to reward the jump.
    if (random() < 0.55) spawnCornArc(o.x + o.width / 2 - 68, 120);
  }

  function freeCorn() {
    for (const c of corns) if (!c.active) return c;
    return null;
  }

  function spawnCornArc(centreX, peak) {
    for (let i = 0; i < CORN.arc; i += 1) {
      const c = freeCorn();
      if (c === null) return;
      c.active = true;
      c.x = centreX + i * 34;
      const lift = Math.sin((Math.PI * i) / (CORN.arc - 1)) * peak;
      c.y = FIELD.groundY - 44 - lift;
    }
  }

  function spawnKnife() {
    const k = knives.find((item) => !item.active) ?? null;
    if (k === null) return;
    k.active = true;
    k.x = -KNIFE.width - 10;
    k.y = FIELD.groundY - KNIFE.height - 4;
  }

  /** One fixed step. `jump` is true on the frames the player asks to jump. */
  function step(dt, jump, harmless) {
    let events = 0;
    state.elapsed += dt;
    state.level = Math.min(RUN.maxLevel, 1 + Math.floor(state.elapsed / RUN.levelSeconds));
    state.speed = Math.min(RUN.maxSpeed, RUN.baseSpeed + RUN.speedPerLevel * (state.level - 1));

    if (jump && turkey.grounded) {
      turkey.vy = TURKEY.jumpVelocity;
      turkey.grounded = false;
    }
    turkey.vy += TURKEY.gravity * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= FIELD.groundY - TURKEY.height) {
      turkey.y = FIELD.groundY - TURKEY.height;
      turkey.vy = 0;
      turkey.grounded = true;
    }
    if (turkey.invulnerable > 0) turkey.invulnerable = Math.max(0, turkey.invulnerable - dt);

    state.scroll += state.speed * dt;
    state.distance = state.scroll / RUN.pxPerMetre;
    state.score = Math.floor(state.distance) + state.cornScore;

    state.obstacleGap -= state.speed * dt;
    if (state.obstacleGap <= 0) {
      spawnObstacle();
      state.obstacleGap = OBSTACLE.minGap + random() * OBSTACLE.gapJitter;
    }
    state.knifeTimer -= dt;
    if (state.knifeTimer <= 0) {
      spawnKnife();
      state.knifeTimer = KNIFE.interval + random() * KNIFE.intervalJitter;
    }

    const box = {
      x: TURKEY.x + 6,
      y: turkey.y + 4,
      width: TURKEY.width - 12,
      height: TURKEY.height - 6,
    };

    for (const o of obstacles) {
      if (!o.active) continue;
      o.x -= state.speed * dt;
      if (o.x + o.width < 0) {
        o.active = false;
        continue;
      }
      if (harmless || o.hit) continue;
      if (!overlaps(box, o)) continue;
      if (turkey.invulnerable === 0) {
        o.hit = true;
        state.lives -= 1;
        turkey.invulnerable = TURKEY.invulnerable;
        events |= EVENT_HIT;
        if (state.lives === 0) {
          state.over = true;
          events |= EVENT_OVER;
        }
      }
    }

    for (const k of knives) {
      if (!k.active) continue;
      k.x += KNIFE.speed * dt;
      if (k.x > FIELD.width + 60) {
        k.active = false;
        continue;
      }
      if (harmless) continue;
      if (turkey.invulnerable === 0 && overlaps(box, k)) {
        k.active = false;
        state.lives -= 1;
        turkey.invulnerable = TURKEY.invulnerable;
        events |= EVENT_HIT;
        if (state.lives === 0) {
          state.over = true;
          events |= EVENT_OVER;
        }
      }
    }

    for (const c of corns) {
      if (!c.active) continue;
      c.x -= state.speed * dt;
      if (c.x + c.size < 0) {
        c.active = false;
        continue;
      }
      if (harmless) continue;
      if (overlaps(box, { x: c.x, y: c.y, width: c.size, height: c.size })) {
        c.active = false;
        state.cornScore += CORN.points;
        state.score = Math.floor(state.distance) + state.cornScore;
        events |= EVENT_CORN;
      }
    }

    if (!harmless && !state.escaped && state.distance >= RUN.goalMetres) {
      state.escaped = true;
      state.over = true;
      events |= EVENT_ESCAPED | EVENT_OVER;
    }
    return events;
  }

  reset();
  return { state, reset, step };
}
