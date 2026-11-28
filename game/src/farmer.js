// Gobble Run v2 — the farmer, drawn big and menacing right behind the
// turkey: a wide-brimmed hat, a red angry face, a striped shirt under a
// blue apron, and a raised cleaver that glints as he runs. When he stops
// to peck a decoy he bends down and pecks at the corn instead.
import { FIELD, TURKEY, FARMER } from './config.js';

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawFarmer(ctx, state) {
  const pecking = state.farmerPecking > 0;
  // The farmer's x follows the gap: the smaller the gap, the closer he looms.
  const gap = Math.max(0, state.farmerGap);
  const x = TURKEY.x - gap - 30;
  const ground = FIELD.groundY;
  const runPhase = state.turkey.runPhase * 1.15;
  const legSwing = pecking ? 0 : Math.sin(runPhase) * 16;

  ctx.save();
  ctx.translate(x, ground);

  if (pecking) {
    // Bent double over the decoy corn, pecking at it.
    ctx.translate(0, 26);
    ctx.rotate(0.35);
  }

  // Legs: heavy work boots pounding the ground.
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-10, -52); ctx.lineTo(-10 + legSwing, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -52); ctx.lineTo(10 - legSwing, -2); ctx.stroke();
  ctx.fillStyle = '#2e2012';
  ellipse(ctx, -10 + legSwing, -4, 12, 6);
  ellipse(ctx, 10 - legSwing, -4, 12, 6);

  // Body: striped shirt under a blue apron.
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.roundRect(-30, -118, 60, 70, 12);
  ctx.fill();
  ctx.fillStyle = '#f5f0e6';
  for (let i = 0; i < 3; i += 1) ctx.fillRect(-30, -108 + i * 22, 60, 7);
  ctx.fillStyle = '#2c5d8a';
  ctx.beginPath();
  ctx.roundRect(-24, -104, 48, 58, 8);
  ctx.fill();
  ctx.fillStyle = '#24486b';
  ctx.fillRect(-24, -104, 48, 10);

  // The arm with the cleaver, raised high and glinting.
  const armSwing = pecking ? 1.1 : Math.sin(runPhase) * 0.2 - 0.5;
  ctx.save();
  ctx.translate(22, -104);
  ctx.rotate(armSwing);
  ctx.strokeStyle = '#e8b88a';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(26, -30); ctx.stroke();
  // Cleaver: a wide steel blade with a dark handle.
  ctx.translate(26, -30);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(-4, -4, 16, 8);
  ctx.fillStyle = '#dfe6ea';
  ctx.beginPath();
  ctx.moveTo(12, -14); ctx.lineTo(44, -12); ctx.lineTo(44, 12); ctx.lineTo(12, 12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(16, -10); ctx.lineTo(30, -9); ctx.lineTo(16, -4);
  ctx.closePath(); ctx.fill();
  ctx.restore();

  // The other arm pumps as he runs.
  ctx.strokeStyle = '#e8b88a';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(-22, -104); ctx.lineTo(-38, -78 + Math.sin(runPhase) * 8); ctx.stroke();

  // Head: red with anger, a big moustache, gritted teeth.
  ctx.fillStyle = '#e8b88a';
  ellipse(ctx, 0, -138, 20, 19);
  // Angry brows, slanted down toward the nose.
  ctx.strokeStyle = '#4a2c14';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-14, -150); ctx.lineTo(-2, -144); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14, -150); ctx.lineTo(2, -144); ctx.stroke();
  // Eyes, narrowed.
  ctx.fillStyle = '#ffffff';
  ellipse(ctx, -8, -142, 4.5, 3.5);
  ellipse(ctx, 8, -142, 4.5, 3.5);
  ctx.fillStyle = '#1c1410';
  ctx.beginPath(); ctx.arc(-7, -142, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(9, -142, 1.8, 0, Math.PI * 2); ctx.fill();
  // Moustache and open shouting mouth.
  ctx.fillStyle = '#4a2c14';
  ellipse(ctx, 0, -130, 12, 4);
  ctx.fillStyle = '#7a1f1f';
  ellipse(ctx, 0, -122, 7, 5);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-5, -124, 10, 2);

  // Wide-brimmed straw hat with a dark band.
  ctx.fillStyle = '#e0b64f';
  ctx.beginPath();
  ctx.ellipse(0, -154, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -158, 19, 12, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#7a4a22';
  ctx.fillRect(-19, -158, 38, 5);

  ctx.restore();

  // When the farmer is pecking, draw the decoy corn he is after.
  if (pecking) {
    ctx.fillStyle = '#ffd94a';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.ellipse(x + 40 + i * 12, ground - 6, 6, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // A red danger glow pulses under him when he is close enough to grab.
  if (gap < 70) {
    ctx.save();
    ctx.globalAlpha = 0.25 + 0.15 * Math.sin(state.time * 8);
    ctx.fillStyle = '#e02323';
    ctx.beginPath();
    ctx.ellipse(x + 20, ground - 2, 70, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export { FARMER };
