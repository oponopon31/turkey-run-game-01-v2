// Gobble Run v2 — the turkey, drawn big and expressive: a fanned tail of
// bronze feathers, a plump body, a flapping wing, a bobbing head with beak
// and wattle, and orange legs that run, stretch in the air, or tuck in a slide.
// Squash-and-stretch on landing and a golden shimmer while feathered.
import { FIELD, TURKEY } from './config.js';

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// One tail feather: a long rounded plume with a bright eye at the tip.
function tailFeather(ctx, x, y, angle, len, color, eye) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, 9, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = eye;
  ctx.beginPath();
  ctx.ellipse(0, -len + 12, 5.5, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e1d12';
  ctx.beginPath();
  ctx.ellipse(0, -len + 12, 2.5, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawTurkey(ctx, state) {
  const t = state.turkey;
  const x = TURKEY.x + TURKEY.width / 2;
  const ground = FIELD.groundY;
  const airborne = ground - t.feetY > 4;
  const stretch = airborne ? 1.08 : 1 - t.squash * 0.25;
  const squashX = airborne ? 0.96 : 1 + t.squash * 0.22;
  const feathered = t.feather > 0;
  const blink = t.invuln > 0 && Math.floor(state.time * 12) % 2 === 0;
  if (blink) return; // Mercy blink: the bird flashes while invulnerable.

  ctx.save();
  ctx.translate(x, t.feetY);
  ctx.scale(squashX, stretch);

  if (feathered) {
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.2 * Math.sin(state.time * 10);
    ctx.fillStyle = '#ffd94a';
    ctx.beginPath();
    ctx.ellipse(0, -52, 62, 58, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Tail fan, fanned wide behind the body.
  const fan = airborne ? 0.5 : 0.42 + Math.sin(t.runPhase * 0.5) * 0.03;
  const featherColors = ['#7a4a22', '#935c28', '#a86a2e', '#c07f35', '#8a5426'];
  for (let i = 0; i < 5; i += 1) {
    const angle = -Math.PI / 2 + (i - 2) * fan;
    tailFeather(ctx, -34, -58, angle, 62 - Math.abs(i - 2) * 6, featherColors[i], '#e8b64c');
  }

  // Legs: running strides on the ground, tucked in the air, flat in a slide.
  const legSwing = airborne ? 0 : Math.sin(t.runPhase) * 14;
  ctx.strokeStyle = '#e07b28';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  if (t.sliding) {
    ctx.beginPath(); ctx.moveTo(-6, -14); ctx.lineTo(26, -2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -14); ctx.lineTo(34, -2); ctx.stroke();
  } else if (airborne) {
    ctx.beginPath(); ctx.moveTo(-8, -16); ctx.lineTo(-14, -2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -16); ctx.lineTo(16, -4); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(-6, -16); ctx.lineTo(-6 + legSwing, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -16); ctx.lineTo(8 - legSwing, 0); ctx.stroke();
  }
  // Feet: three-toed, splayed.
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-6 + (airborne ? 0 : legSwing), -2); ctx.lineTo(-14, 0); ctx.moveTo(-6 + (airborne ? 0 : legSwing), -2); ctx.lineTo(-2, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8 - (airborne ? 0 : legSwing), -2); ctx.lineTo(0, 0); ctx.moveTo(8 - (airborne ? 0 : legSwing), -2); ctx.lineTo(16, 0); ctx.stroke();

  // Body: a plump bronze ellipse, belly lighter, sliding low when sliding.
  const bodyY = t.sliding ? -26 : -52;
  const bodyRX = t.sliding ? 52 : 42;
  const bodyRY = t.sliding ? 24 : 40;
  ctx.fillStyle = '#8a5426';
  ellipse(ctx, 0, bodyY, bodyRX, bodyRY);
  ctx.fillStyle = '#b07a3e';
  ellipse(ctx, 8, bodyY + 8, bodyRX - 14, bodyRY - 12);
  // Wing: flaps hard in the air, tucks while running.
  const flap = airborne ? Math.sin(state.time * 18) * 0.9 - 0.4 : Math.sin(t.runPhase) * 0.15;
  ctx.save();
  ctx.translate(-6, bodyY - 4);
  ctx.rotate(flap);
  ctx.fillStyle = '#6e3f1c';
  ctx.beginPath();
  ctx.ellipse(-14, 4, 26, 13, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#935c28';
  ctx.beginPath();
  ctx.ellipse(-18, 8, 18, 8, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Neck and head, bobbing with the run.
  const bob = airborne ? 0 : Math.sin(t.runPhase * 2) * 2;
  const headX = 34;
  const headY = bodyY - 34 + bob;
  ctx.strokeStyle = '#c98a4b';
  ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(18, bodyY - 18); ctx.lineTo(headX - 2, headY + 8); ctx.stroke();
  // Head.
  ctx.fillStyle = '#d98a4e';
  ellipse(ctx, headX, headY, 15, 14);
  // Wattle: the red flap under the beak.
  ctx.fillStyle = '#d92b2b';
  ctx.beginPath();
  ctx.ellipse(headX + 6, headY + 12, 5, 9, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Beak: bright yellow, pointing forward.
  ctx.fillStyle = '#f2b705';
  ctx.beginPath();
  ctx.moveTo(headX + 10, headY - 3);
  ctx.lineTo(headX + 30, headY + 2);
  ctx.lineTo(headX + 10, headY + 7);
  ctx.closePath();
  ctx.fill();
  // Snood: the fleshy drop over the beak.
  ctx.fillStyle = '#d92b2b';
  ctx.beginPath();
  ctx.ellipse(headX + 12, headY - 2, 3, 7, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Eye: wide and worried, with a white glint.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(headX + 2, headY - 4, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.beginPath(); ctx.arc(headX + 4, headY - 4, 2.6, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
}
