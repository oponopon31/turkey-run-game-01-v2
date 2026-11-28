// Gobble Run v2 — the HUD: big, high-contrast, uncluttered. Score and
// distance top-left, hearts and stamina top-right, the stage name and the
// Forest Gate progress across the top, and the FARMER danger meter as a
// red bar that fills as he closes in. A flashing message line for events.
import { FIELD, GOAL_METERS, STAGES, TURKEY, FARMER } from './config.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(20, 14, 8, 0.72)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 20, size / 20);
  ctx.fillStyle = filled ? '#e02323' : 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-11, -4, -6, -12, 0, -6);
  ctx.bezierCurveTo(6, -12, 11, -4, 0, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawHud(ctx, state) {
  const stage = STAGES[state.stage];
  ctx.save();
  ctx.textBaseline = 'alphabetic';

  // Top-left: score, distance, corn pouch.
  panel(ctx, 16, 14, 300, 86);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${Math.floor(state.score)}`, 30, 48);
  ctx.font = 'bold 18px sans-serif';
  ctx.fillStyle = '#ffd94a';
  ctx.fillText(`${Math.floor(state.distance)} m / ${GOAL_METERS} m`, 30, 76);
  ctx.fillStyle = '#ffb020';
  ctx.beginPath();
  ctx.ellipse(280, 66, 9, 6, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(`x${state.corn}`, 292, 73);

  // Top-right: hearts and stamina.
  panel(ctx, FIELD.width - 316, 14, 300, 86);
  for (let i = 0; i < 3; i += 1) drawHeart(ctx, FIELD.width - 286 + i * 34, 44, 26, i < state.hearts);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.roundRect(FIELD.width - 292, 66, 252, 16, 8);
  ctx.fill();
  ctx.fillStyle = state.stamina > 25 ? '#7ddc4a' : '#e02323';
  ctx.beginPath();
  ctx.roundRect(FIELD.width - 292, 66, Math.max(8, 252 * (state.stamina / TURKEY.maxStamina)), 16, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DASH', FIELD.width - 166, 78);

  // Top-centre: stage name + Forest Gate progress.
  panel(ctx, 340, 14, 600, 86);
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(stage.name, 640, 44);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.roundRect(370, 58, 500, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#7ddc4a';
  ctx.beginPath();
  ctx.roundRect(370, 58, Math.max(8, 500 * Math.min(1, state.distance / GOAL_METERS)), 16, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('FOREST GATE', 640, 90);
  // Gate marker at the end of the progress bar.
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(866, 52, 4, 28);
  ctx.fillStyle = '#7ddc4a';
  ctx.beginPath();
  ctx.moveTo(868, 44); ctx.lineTo(880, 52); ctx.lineTo(868, 60);
  ctx.closePath(); ctx.fill();

  // FARMER danger meter: a red bar under the top-left panel that fills
  // as he closes in. Empty = safe, full = about to be grabbed.
  const danger = 1 - Math.max(0, Math.min(1, (state.farmerGap - FARMER.catchGap) / (320 - FARMER.catchGap)));
  panel(ctx, 16, 110, 300, 46);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('FARMER', 28, 130);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.roundRect(104, 118, 196, 16, 8);
  ctx.fill();
  ctx.fillStyle = danger > 0.7 ? '#e02323' : danger > 0.4 ? '#ff8a1a' : '#ffd94a';
  ctx.beginPath();
  ctx.roundRect(104, 118, Math.max(8, 196 * danger), 16, 8);
  ctx.fill();
  if (state.farmerPecking > 0) {
    ctx.fillStyle = '#7ddc4a';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('PECKING!', 28, 150);
  }

  // Combo badge when a near-miss streak is running.
  if (state.combo >= 2) {
    panel(ctx, FIELD.width - 316, 110, 300, 46);
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`COMBO x${state.combo}`, FIELD.width - 166, 141);
  }

  // Flash message line, centre screen.
  if (state.messageTimer > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, state.messageTimer);
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(20,14,8,0.8)';
    ctx.strokeText(state.message, 640, 190);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(state.message, 640, 190);
    ctx.restore();
  }

  // Golden feather timer.
  if (state.turkey.feather > 0) {
    panel(ctx, 480, 110, 320, 46);
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`GOLDEN RUSH ${state.turkey.feather.toFixed(1)}s`, 640, 141);
  }

  ctx.restore();
}
