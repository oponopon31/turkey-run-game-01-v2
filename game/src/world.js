// Gobble Run v2 — the simulation: one turkey, one farmer, and 1600 m of
// farmyard, corn field and kitchen between the bird and the Forest Gate.
// Fixed 1/60 s steps. The turkey runs at a fixed screen x; the world scrolls
// left past it. Hazards are jumped (fence, puddle, pumpkin, oven) or slid
// under (flying knife, hanging pot). The farmer closes in on every mistake
// and falls behind on every clever move: corn, decoys and haystack hides.
import { FIELD, STEP, GOAL_METERS, STAGES, TURKEY, FARMER, HAZARDS, PICKUPS, SCORE } from './config.js';

const PX_PER_METER = 55;

function stageAt(distance) {
  for (let i = STAGES.length - 1; i >= 0; i -= 1) {
    if (distance >= STAGES[i].from) return i;
  }
  return 0;
}

function hazardSize(kind) {
  switch (kind) {
    case 'fence': return { w: 56, h: 66 };
    case 'puddle': return { w: 120, h: 14 };
    case 'pumpkin': return { w: 56, h: 56 };
    case 'knife': return { w: 80, h: 26 };
    case 'pot': return { w: 84, h: 70 };
    case 'oven': return { w: 130, h: 110 };
    default: return { w: 60, h: 60 };
  }
}

function kindsForStage(stage) {
  if (stage === 0) return ['fence', 'puddle', 'pumpkin', 'fence', 'pumpkin'];
  if (stage === 1) return ['fence', 'pumpkin', 'knife', 'puddle', 'fence', 'knife'];
  return ['oven', 'knife', 'pot', 'fence', 'oven', 'knife', 'pumpkin'];
}

export function createWorld(random) {
  const state = {
    screen: 'title',
    time: 0,
    distance: 0,
    score: 0,
    best: 0,
    hearts: 3,
    corn: 0,
    stamina: TURKEY.maxStamina,
    stage: 0,
    farmerGap: FARMER.startGap,
    farmerPecking: 0,
    combo: 0,
    nearMisses: 0,
    jumpsUsed: 0,
    slidesUsed: 0,
    dashesUsed: 0,
    decoysUsed: 0,
    hidesUsed: 0,
    shake: 0,
    slowmo: 0,
    timeScale: 1,
    scrollSpeed: 0,
    turkey: {
      feetY: FIELD.groundY, vy: 0, jumps: 0, jumpBuffer: 0, sliding: false, slideTimer: 0,
      hiding: false, hideTimer: 0, invuln: 0, feather: 0, hidden: false,
      squash: 0, runPhase: 0, stepHigh: false,
    },
    hazards: [],
    pickups: [],
    haystacks: [],
    decoys: [],
    particles: [],
    spawnTimer: 1.2,
    cornTimer: 0.6,
    featherTimer: 14,
    hayTimer: 9,
    message: '',
    messageTimer: 0,
    endStats: null,
  };

  function reset() {
    state.screen = 'play';
    state.time = 0;
    state.distance = 0;
    state.score = 0;
    state.hearts = 3;
    state.corn = 0;
    state.stamina = TURKEY.maxStamina;
    state.stage = 0;
    state.farmerGap = FARMER.startGap;
    state.farmerPecking = 0;
    state.combo = 0;
    state.nearMisses = 0;
    state.jumpsUsed = 0;
    state.slidesUsed = 0;
    state.dashesUsed = 0;
    state.decoysUsed = 0;
    state.hidesUsed = 0;
    state.shake = 0;
    state.slowmo = 0;
    state.timeScale = 1;
    state.turkey.feetY = FIELD.groundY;
    state.turkey.vy = 0;
    state.turkey.jumps = 0;
    state.turkey.sliding = false;
    state.turkey.hiding = false;
    state.turkey.invuln = 0;
    state.turkey.feather = 0;
    state.turkey.hidden = false;
    state.turkey.runPhase = 0;
    state.hazards = [];
    state.pickups = [];
    state.haystacks = [];
    state.decoys = [];
    state.particles = [];
    state.spawnTimer = 1.4;
    state.cornTimer = 0.5;
    state.featherTimer = 14;
    state.hayTimer = 9;
    state.message = '';
    state.messageTimer = 0;
    state.endStats = null;
  }

  function flash(message) {
    state.message = message;
    state.messageTimer = 1.6;
  }

  function burst(x, y, color, count, speed) {
    for (let i = 0; i < count; i += 1) {
      const a = random.range(0, Math.PI * 2);
      const v = random.range(speed * 0.4, speed);
      state.particles.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
        life: random.range(0.4, 0.9), maxLife: 0.9,
        color, size: random.range(3, 7), spin: random.range(-6, 6), angle: random.range(0, 6),
      });
    }
  }

  function dust(x, y) {
    state.particles.push({
      x, y, vx: random.range(-40, -10), vy: random.range(-50, -10),
      life: 0.5, maxLife: 0.5, color: '#cbb98f', size: random.range(4, 8),
      spin: 0, angle: 0,
    });
  }

  function turkeyBox() {
    const t = state.turkey;
    const h = t.sliding ? 56 : TURKEY.height;
    const top = t.feetY - h;
    return { x: TURKEY.x, y: top, w: TURKEY.width, h };
  }

  function hitTurkey() {
    const t = state.turkey;
    if (t.invuln > 0 || t.feather > 0 || t.hidden) return;
    state.hearts -= 1;
    state.combo = 0;
    state.farmerGap = Math.max(FARMER.catchGap + 6, state.farmerGap - FARMER.hitClose);
    t.invuln = TURKEY.invulnerable;
    t.squash = 1;
    state.shake = 14;
    burst(TURKEY.x + 40, t.feetY - 60, '#ffffff', 14, 260);
    burst(TURKEY.x + 40, t.feetY - 60, '#8a5a2b', 10, 200);
    if (state.hearts <= 0) {
      finish('caught');
    }
  }

  function finish(kind) {
    state.screen = kind;
    state.endStats = {
      distance: Math.floor(state.distance),
      score: Math.floor(state.score),
      hearts: state.hearts,
      time: state.time,
      nearMisses: state.nearMisses,
      corn: state.corn,
    };
    if (Math.floor(state.score) > state.best) state.best = Math.floor(state.score);
    state.shake = kind === 'caught' ? 18 : 0;
  }

  function spawnHazard() {
    const stage = state.stage;
    const kind = random.pick(kindsForStage(stage));
    const size = hazardSize(kind);
    const y = kind === 'knife'
      ? FIELD.groundY - 125
      : kind === 'pot'
        ? FIELD.groundY - 150
        : FIELD.groundY - size.h;
    state.hazards.push({
      kind, x: FIELD.width + 60, y, w: size.w, h: size.h,
      passed: false, closest: 9999, roll: 0, slipped: false,
    });
  }

  function spawnCornCluster() {
    const baseY = random.chance(0.45) ? FIELD.groundY - 150 : FIELD.groundY - 34;
    for (let i = 0; i < 3; i += 1) {
      state.pickups.push({
        kind: 'corn', x: FIELD.width + 60 + i * 46, y: baseY,
        taken: false, bob: random.range(0, 6),
      });
    }
  }

  function spawnFeather() {
    state.pickups.push({
      kind: 'feather', x: FIELD.width + 60, y: FIELD.groundY - 190,
      taken: false, bob: 0,
    });
  }

  function spawnHaystack() {
    state.haystacks.push({ x: FIELD.width + 60, y: FIELD.groundY - 92, w: 132, h: 92, used: false });
  }

  function updatePlaying(dt, input, sfx) {
    const t = state.turkey;
    state.time += dt;
    const progress = Math.min(1, state.distance / GOAL_METERS);
    state.stage = stageAt(state.distance);

    // Dashing burns stamina; standing still is never an option — the run goes on.
    const wantDash = input.isHeld('dash') && state.stamina > 1 && !t.hiding;
    if (wantDash) {
      state.stamina = Math.max(0, state.stamina - TURKEY.dashDrain * dt);
      if (state.stamina <= 0) flash('WINDED!');
    } else {
      state.stamina = Math.min(TURKEY.maxStamina, state.stamina + TURKEY.staminaRegen * dt);
    }
    const speedM = (t.feather > 0 ? TURKEY.runSpeed + 2.5 : TURKEY.runSpeed)
      + (wantDash ? TURKEY.dashSpeed - TURKEY.runSpeed : 0);
    state.scrollSpeed = speedM * PX_PER_METER;
    state.distance += speedM * dt;
    state.score += SCORE.perMeter * speedM * dt;

    // --- Turkey vertical motion: jump, double jump, gravity, landing squash.
    // A jump pressed a hair before landing is buffered and fires on touchdown,
    // so the controls forgive human timing instead of punishing it.
    if (input.wasPressed('jump') && !t.hiding) {
      if (t.feetY >= FIELD.groundY - 1 && t.jumps === 0) {
        t.vy = -TURKEY.jumpVelocity;
        t.jumps = 1;
        state.jumpsUsed += 1;
        sfx.jump();
        dust(TURKEY.x + 20, FIELD.groundY);
      } else if (t.jumps === 1) {
        t.vy = -TURKEY.doubleJumpVelocity;
        t.jumps = 2;
        state.jumpsUsed += 1;
        sfx.doubleJump();
        burst(TURKEY.x + 30, t.feetY - 10, '#ffffff', 6, 120);
      } else {
        t.jumpBuffer = 0.15;
      }
      input.consume('jump');
    }
    if (t.jumpBuffer > 0) t.jumpBuffer -= dt;
    t.vy += TURKEY.gravity * dt;
    t.feetY += t.vy * dt;
    if (t.feetY >= FIELD.groundY) {
      if (t.vy > 500) { t.squash = 0.6; dust(TURKEY.x + 20, FIELD.groundY); }
      t.feetY = FIELD.groundY;
      t.vy = 0;
      t.jumps = 0;
      if (t.jumpBuffer > 0) {
        t.jumpBuffer = 0;
        t.vy = -TURKEY.jumpVelocity;
        t.jumps = 1;
        state.jumpsUsed += 1;
        sfx.jump();
        dust(TURKEY.x + 20, FIELD.groundY);
      }
    }

    // --- Slide: low and fast, and the only way under a flying knife.
    if (input.wasPressed('slide') && !t.hiding) {
      if (t.feetY >= FIELD.groundY - 1) {
        t.sliding = true;
        t.slideTimer = TURKEY.slideTime;
        state.slidesUsed += 1;
        sfx.slide();
      }
      input.consume('slide');
    }
    if (t.sliding) {
      t.slideTimer -= dt;
      if (t.slideTimer <= 0) t.sliding = false;
    }

    // --- Corn decoy: toss corn behind; the farmer stops to peck it.
    if (input.wasPressed('decoy')) {
      input.consume('decoy');
      if (state.corn >= PICKUPS.decoyCornCost) {
        state.corn -= PICKUPS.decoyCornCost;
        state.decoysUsed += 1;
        state.decoys.push({ x: TURKEY.x - 30, y: FIELD.groundY - 8, vx: -260, vy: -260, life: 0.9 });
        state.farmerGap = Math.min(320, state.farmerGap + FARMER.decoyPushback);
        state.farmerPecking = FARMER.decoyPause;
        state.score += SCORE.decoyBonus;
        flash('DECOY! The farmer stops to peck');
        sfx.decoy();
      } else {
        flash(`Need ${PICKUPS.decoyCornCost} corn for a decoy`);
      }
    }

    // --- Haystack hide: slide into a haystack and vanish for a moment.
    if (t.hiding) {
      t.hideTimer -= dt;
      if (t.hideTimer <= 0) { t.hiding = false; t.hidden = false; }
    }

    // --- Timers.
    if (t.invuln > 0) t.invuln -= dt;
    if (t.feather > 0) t.feather -= dt;
    if (t.squash > 0) t.squash = Math.max(0, t.squash - dt * 3);
    if (state.messageTimer > 0) state.messageTimer -= dt;
    if (state.slowmo > 0) { state.slowmo -= dt; state.timeScale = 0.35; }
    else state.timeScale = 1;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 30);
    if (state.farmerPecking > 0) state.farmerPecking -= dt;

    // --- The farmer: gains on mistakes, loses ground on clever play.
    // He creeps closer every second the run goes on; corn, decoys and
    // haystack hides are what push him back.
    if (state.farmerPecking <= 0) {
      state.farmerGap -= FARMER.driftForward * dt;
      if (state.farmerGap <= FARMER.catchGap) finish('caught');
    }

    // --- Run cycle + footsteps.
    t.runPhase += dt * (wantDash ? 16 : 11);
    if (t.feetY >= FIELD.groundY - 1 && !t.sliding && Math.floor(t.runPhase) !== Math.floor(t.runPhase - dt * 11)) {
      t.stepHigh = !t.stepHigh;
      sfx.step(t.stepHigh);
      if (random.chance(0.5)) dust(TURKEY.x + 10, FIELD.groundY);
    }

    // --- Spawning.
    const gap = HAZARDS.gapEarly + (HAZARDS.gapLate - HAZARDS.gapEarly) * progress;
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnHazard();
      state.spawnTimer = gap / state.scrollSpeed + random.range(0, 0.5);
    }
    state.cornTimer -= dt;
    if (state.cornTimer <= 0) { spawnCornCluster(); state.cornTimer = PICKUPS.cornInterval + random.range(0, 0.9); }
    state.featherTimer -= dt;
    if (state.featherTimer <= 0) { spawnFeather(); state.featherTimer = PICKUPS.featherInterval + random.range(0, 8); }
    state.hayTimer -= dt;
    if (state.hayTimer <= 0) { spawnHaystack(); state.hayTimer = 17 + random.range(0, 6); }

    // --- Move and collide with hazards.
    const box = turkeyBox();
    for (const h of state.hazards) {
      h.x -= state.scrollSpeed * dt;
      if (h.kind === 'pumpkin') h.roll += dt * 9;
      // Track how close this hazard came: a near miss is a pass within a beak's length.
      if (h.x < box.x + box.w && h.x + h.w > box.x) {
        const verticalGap = box.y > h.y + h.h
          ? box.y - (h.y + h.h)
          : h.y > box.y + box.h
            ? h.y - (box.y + box.h)
            : 0;
        if (verticalGap < h.closest) h.closest = verticalGap;
      }
      const overlaps = h.x < box.x + box.w - 14 && h.x + h.w > box.x + 14
        && h.y < box.y + box.h - 4 && h.y + h.h > box.y + 4;
      if (overlaps && !h.passed) {
        if (h.kind === 'puddle') {
          if (!h.slipped) {
            h.slipped = true;
            state.farmerGap = Math.max(FARMER.catchGap + 6, state.farmerGap - 15);
            flash('SPLASH! The farmer gains');
            burst(box.x + 40, FIELD.groundY - 6, '#7fb8d8', 10, 180);
            sfx.hit();
          }
        } else if (t.feather > 0) {
          // A golden feather smashes straight through hazards.
          h.passed = true;
          burst(h.x + h.w / 2, h.y + h.h / 2, '#ffd94a', 12, 240);
          state.score += 50;
        } else {
          h.passed = true;
          hitTurkey();
        }
      }
      if (!h.passed && h.x + h.w < box.x) {
        h.passed = true;
        if (h.closest > 0 && h.closest < HAZARDS.nearMissWindow && h.kind !== 'puddle') {
          state.combo += 1;
          state.nearMisses += 1;
          const bonus = SCORE.nearMiss + SCORE.comboStep * (state.combo - 1);
          state.score += bonus;
          state.slowmo = 0.35;
          flash(state.combo > 1 ? `NEAR MISS x${state.combo}! +${bonus}` : `NEAR MISS! +${bonus}`);
          sfx.nearMiss();
        }
      }
    }
    state.hazards = state.hazards.filter((h) => h.x + h.w > -80);

    // --- Haystacks: slide into one to hide.
    for (const hay of state.haystacks) {
      hay.x -= state.scrollSpeed * dt;
      const overlaps = hay.x < box.x + box.w && hay.x + hay.w > box.x
        && box.y + box.h > hay.y + 30;
      if (overlaps && !hay.used && t.sliding && !t.hiding) {
        hay.used = true;
        t.hiding = true;
        t.hidden = true;
        t.hideTimer = 1.5;
        state.hidesUsed += 1;
        state.farmerGap = Math.min(320, state.farmerGap + FARMER.hidePushback);
        state.score += SCORE.hideBonus;
        flash(`HIDDEN IN THE HAY! +${SCORE.hideBonus}`);
        sfx.gobble();
      }
    }
    state.haystacks = state.haystacks.filter((h) => h.x + h.w > -80);

    // --- Pickups: corn feeds the decoy pouch, feathers grant a golden rush.
    for (const p of state.pickups) {
      p.x -= state.scrollSpeed * dt;
      p.bob += dt * 5;
      const px = p.x - (box.x + box.w / 2);
      const py = (p.y - 14) - (box.y + box.h / 2);
      if (!p.taken && Math.abs(px) < 52 && Math.abs(py) < 56) {
        p.taken = true;
        if (p.kind === 'corn') {
          state.corn += 1;
          state.score += PICKUPS.cornPoints;
          state.farmerGap = Math.min(320, state.farmerGap + FARMER.cornPushback);
          sfx.corn();
          burst(p.x, p.y, '#ffd94a', 5, 120);
        } else {
          t.feather = PICKUPS.featherSeconds;
          state.score += 150;
          flash('GOLDEN FEATHER! Fast and untouchable');
          sfx.feather();
          burst(p.x, p.y, '#ffd94a', 16, 260);
        }
      }
    }
    state.pickups = state.pickups.filter((p) => !p.taken && p.x > -40);

    // --- Thrown decoy corn arcs behind the turkey.
    for (const d of state.decoys) {
      d.vy += 900 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.y > FIELD.groundY - 6) { d.y = FIELD.groundY - 6; d.vy = 0; d.vx = 0; }
      d.life -= dt;
    }
    state.decoys = state.decoys.filter((d) => d.life > 0);

    // --- Particles.
    for (const p of state.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 300 * dt;
      p.angle += p.spin * dt;
    }
    state.particles = state.particles.filter((p) => p.life > 0);

    // --- The Forest Gate: reach it and the turkey is free.
    if (state.distance >= GOAL_METERS) {
      state.distance = GOAL_METERS;
      finish('escaped');
    }
  }

  function update(dt, input, sfx) {
    if (state.screen === 'play') {
      // Slow-mo stretches real time: scale the step, not the clock.
      const scaled = dt * state.timeScale;
      updatePlaying(scaled, input, sfx);
      if (state.screen === 'play' && input.wasPressed('pause')) {
        input.consume('pause');
        state.screen = 'paused';
      }
    }
  }

  return { state, reset, update, finish };
}
