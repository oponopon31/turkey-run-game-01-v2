// Gobble Run v2 — deterministic screenshot staging for ?shot=.
// Each shot builds a fixed, lively scene from the seeded world and paints
// it twice, then sets window.__shotReady so a screenshot tool knows the
// frame is settled. The same seed always gives the same picture.
import { FIELD, GOAL_METERS } from './config.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_CAUGHT, SCREEN_ESCAPED } from './render.js';

// A busy mid-chase moment: hazards ahead, corn in the air, the farmer close.
function stageAction(world) {
  const s = world.state;
  s.screen = SCREEN_PLAY;
  s.distance = 640;
  s.score = 2840;
  s.corn = 7;
  s.hearts = 3;
  s.stamina = 82;
  s.stage = 1;
  s.farmerGap = 84;
  s.combo = 2;
  s.turkey.runPhase = 2.4;
  s.hazards = [
    { kind: 'fence', x: 640, y: FIELD.groundY - 66, w: 56, h: 66, passed: false, closest: 9999, roll: 0, slipped: false },
    { kind: 'pumpkin', x: 830, y: FIELD.groundY - 56, w: 56, h: 56, passed: false, closest: 9999, roll: 0.7, slipped: false },
    { kind: 'knife', x: 1010, y: FIELD.groundY - 125, w: 80, h: 26, passed: false, closest: 9999, roll: 0, slipped: false },
  ];
  s.pickups = [
    { kind: 'corn', x: 560, y: FIELD.groundY - 34, taken: false, bob: 1 },
    { kind: 'corn', x: 606, y: FIELD.groundY - 34, taken: false, bob: 2 },
    { kind: 'corn', x: 652, y: FIELD.groundY - 34, taken: false, bob: 3 },
    { kind: 'feather', x: 900, y: FIELD.groundY - 190, taken: false, bob: 1 },
  ];
  s.haystacks = [
    { x: 1140, y: FIELD.groundY - 92, w: 132, h: 92, used: false },
  ];
  s.particles = [];
  return { screen: SCREEN_PLAY, best: 0 };
}

// The kitchen at its most dangerous: the great oven ahead, knives in flight.
function stageKitchen(world) {
  const s = world.state;
  s.screen = SCREEN_PLAY;
  s.distance = 1240;
  s.score = 5120;
  s.corn = 11;
  s.hearts = 2;
  s.stamina = 64;
  s.stage = 2;
  s.farmerGap = 62;
  s.combo = 0;
  s.turkey.runPhase = 1.2;
  s.hazards = [
    { kind: 'oven', x: 700, y: FIELD.groundY - 110, w: 130, h: 110, passed: false, closest: 9999, roll: 0, slipped: false },
    { kind: 'knife', x: 980, y: FIELD.groundY - 125, w: 80, h: 26, passed: false, closest: 9999, roll: 0, slipped: false },
    { kind: 'pot', x: 1120, y: FIELD.groundY - 150, w: 84, h: 70, passed: false, closest: 9999, roll: 0, slipped: false },
  ];
  s.pickups = [
    { kind: 'corn', x: 600, y: FIELD.groundY - 150, taken: false, bob: 1 },
    { kind: 'corn', x: 646, y: FIELD.groundY - 150, taken: false, bob: 2 },
    { kind: 'feather', x: 880, y: FIELD.groundY - 190, taken: false, bob: 0 },
  ];
  s.haystacks = [];
  s.particles = [];
  return { screen: SCREEN_PLAY, best: 0 };
}

export function stageShot(name, world) {
  const s = world.state;
  s.time = 1.5;
  if (name === 'title') {
    s.screen = SCREEN_TITLE;
    s.distance = 0;
    s.score = 0;
    s.hearts = 3;
    s.stage = 0;
    s.farmerGap = 190;
    s.hazards = [];
    s.pickups = [];
    s.haystacks = [];
    s.particles = [];
    return { screen: SCREEN_TITLE, best: 5420 };
  }
  if (name === 'action') return stageAction(world);
  if (name === 'kitchen') return stageKitchen(world);
  if (name === 'escaped') {
    s.screen = SCREEN_ESCAPED;
    s.distance = GOAL_METERS;
    s.score = 9840;
    s.hearts = 2;
    s.stage = 2;
    s.endStats = { distance: GOAL_METERS, score: 9840, hearts: 2, time: 168.4, nearMisses: 14, corn: 58 };
    s.best = 9840;
    s.hazards = [];
    s.pickups = [];
    s.haystacks = [];
    s.particles = [];
    return { screen: SCREEN_ESCAPED, best: 9840 };
  }
  if (name === 'caught') {
    s.screen = SCREEN_CAUGHT;
    s.distance = 880;
    s.score = 3120;
    s.hearts = 0;
    s.stage = 1;
    s.endStats = { distance: 880, score: 3120, hearts: 0, time: 96.2, nearMisses: 5, corn: 21 };
    s.best = 5420;
    return { screen: SCREEN_CAUGHT, best: 5420 };
  }
  return { screen: SCREEN_TITLE, best: 0 };
}
