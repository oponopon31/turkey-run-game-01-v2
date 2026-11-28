// Gobble Run v2 — every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no gameplay rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720, groundY: 596 };

// One fixed simulation step (seconds): 60 updates a second, whatever the display rate.
export const STEP = 1 / 60;

// The whole escape is 1600 m: about two and a half minutes at a steady run.
export const GOAL_METERS = 1600;

// Three legs of the escape. Each leg has its own sky, palette and hazard mix.
export const STAGES = [
  { name: 'FARMYARD', from: 0, to: 520, skyTop: '#7ec8f2', skyMid: '#cfeefb', skyLow: '#ffe9b8', ground: '#8a6b3f', grass: '#7fae4e' },
  { name: 'CORN FIELD', from: 520, to: 1080, skyTop: '#5fb2e8', skyMid: '#a8dcf5', skyLow: '#ffd98a', ground: '#7d5f36', grass: '#e0a83c' },
  { name: 'THE KITCHEN', from: 1080, to: 1600, skyTop: '#3c2a4d', skyMid: '#8a4a52', skyLow: '#ff9a52', ground: '#6b4a35', grass: '#a8573c' },
];

export const TURKEY = {
  x: 300, width: 92, height: 104,
  runSpeed: 9.2,          // metres per second at a steady run
  dashSpeed: 14.5,        // metres per second while dashing
  jumpVelocity: 1080,     // px/s upward on the first jump
  doubleJumpVelocity: 820,
  gravity: 2100,          // px/s^2 pulling the bird back down
  slideTime: 0.9,        // seconds a slide lasts
  invulnerable: 2.5,      // seconds of mercy after a hit
  maxStamina: 100,
  dashDrain: 42,          // stamina per second while dashing
  staminaRegen: 16,       // stamina per second while not dashing
};

// The farmer starts this far behind the turkey (px) and closes in on every hit.
export const FARMER = {
  startGap: 150,
  catchGap: 26,           // gap at which the farmer grabs the turkey
  hitClose: 42,           // px closer after every hit
  cornPushback: 6,        // px the farmer falls behind per corn eaten
  decoyPushback: 110,     // px the farmer falls behind after a corn decoy
  decoyPause: 2.6,        // seconds the farmer stops to peck the decoy
  hidePushback: 70,       // px the farmer falls behind after a haystack hide
  driftForward: 4,        // px/s the farmer gains while the turkey dawdles
};

export const HAZARDS = {
  // px gap between hazards: generous early, tighter as the run goes on.
  gapEarly: 560, gapLate: 400,
  // A hazard closer than this to the turkey when it passes counts as a near miss.
  nearMissWindow: 46,
  // Kinds: fence + puddle + pumpkin are jumped; knife + pot are slid under.
  kinds: ['fence', 'puddle', 'pumpkin', 'knife', 'pot', 'oven'],
};

export const PICKUPS = {
  cornPoints: 25,
  cornInterval: 1.15,     // seconds between corn spawns on average
  featherSeconds: 6,      // golden feather: speed + invincible for this long
  featherInterval: 26,    // seconds between golden feathers on average
  decoyCornCost: 3,       // corn a decoy throw costs
};

export const SCORE = {
  perMeter: 2,
  nearMiss: 150,
  comboStep: 50,          // extra points per near-miss combo level
  hideBonus: 200,
  decoyBonus: 100,
};

export const BEST_KEY = 'gobble-run-v2-best';
