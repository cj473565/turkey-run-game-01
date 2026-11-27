// Every tuning number and colour for Turkey Run, in one place. The
// playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 620 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** The turkey: its box, its jump and how long it blinks after a hit. */
export const TURKEY = {
  x: 220,
  width: 64,
  height: 56,
  jumpVelocity: -1250,
  gravity: 2200,
  invulnerable: 1.2,
};

/** The run: metres to freedom, speed now and per level, level timing. */
export const RUN = {
  goalMetres: 1000,
  pxPerMetre: 50,
  baseSpeed: 280,
  speedPerLevel: 16,
  maxSpeed: 520,
  levelSeconds: 15,
  maxLevel: 10,
};

export const LIVES = 3;

/** Obstacles the turkey must jump: fence, hay bale and the oven. */
export const OBSTACLE = {
  fence: { width: 34, height: 48 },
  hay: { width: 64, height: 56 },
  oven: { width: 96, height: 96 },
  minGap: 560,
  gapJitter: 260,
};

/** The farmer's thrown knives: low skimmers the turkey jumps over. */
export const KNIFE = {
  width: 46,
  height: 14,
  speed: 420,
  interval: 6.0,
  intervalJitter: 2.5,
  firstDelay: 9.0,
};

/** Corn cobs: points each, laid in little arcs over the ground. */
export const CORN = {
  size: 26,
  points: 10,
  arc: 5,
};

/** How many obstacles, knives and corn cobs can exist at once. */
export const POOL_SIZE = 48;

export const PALETTE = {
  backdrop: '#2b2118',
  skyTop: '#f7c873',
  skyBottom: '#fbeed3',
  sun: '#e8862e',
  cloud: '#fff6e0',
  hillFar: '#c9a35f',
  hillNear: '#a9853f',
  barn: '#a33b2e',
  barnRoof: '#7c2b21',
  ground: '#8a6a3b',
  grass: '#6f9e4a',
  dirt: '#7a5a30',
  turkey: '#8a5230',
  tail: ['#a0522d', '#d2691e', '#e8a33c'],
  head: '#e8d9c0',
  beak: '#e8862e',
  wattle: '#d43d2f',
  leg: '#e8862e',
  farmerHat: '#d9b64a',
  farmerShirt: '#3e6b9e',
  farmerOveralls: '#2f4d6d',
  farmerSkin: '#e8b98a',
  knife: '#c9ced6',
  knifeHandle: '#7a4a26',
  fence: '#6b4a26',
  hay: '#e0b93c',
  hayDark: '#b8932a',
  oven: '#4a4a52',
  ovenDoor: '#ff7a2e',
  ovenGlow: '#ffb347',
  corn: '#f2c94c',
  cornHusk: '#5d8a3c',
  panel: '#fff8e6',
  panelEdge: '#8a6a3b',
  text: '#2b2118',
  muted: '#6b5a44',
  good: '#2e7d32',
  bad: '#b3261e',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'turkey-run.best';
