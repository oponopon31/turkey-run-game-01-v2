// Gobble Run v2 — every hazard, drawn large enough to read at a glance:
// fences and pumpkins to jump, puddles to jump (or splash through), flying
// carving knives and hanging pots to slide under, and the kitchen's great
// oven, wide and glowing, to clear in one leap.
import { FIELD } from './config.js';

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawFence(ctx, h) {
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(h.x, h.y + 8, 8, h.h - 8);
  ctx.fillRect(h.x + h.w - 8, h.y + 8, 8, h.h - 8);
  ctx.fillStyle = '#9c6b3d';
  ctx.fillRect(h.x - 6, h.y, h.w + 12, 12);
  ctx.fillRect(h.x - 6, h.y + 30, h.w + 12, 12);
  ctx.fillStyle = '#c08a4e';
  ctx.fillRect(h.x - 6, h.y, h.w + 12, 4);
  // A warning sign nailed to the middle rail.
  ctx.fillStyle = '#f2d38a';
  ctx.fillRect(h.x + h.w / 2 - 12, h.y + 44, 24, 18);
  ctx.fillStyle = '#8a2f2f';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', h.x + h.w / 2, h.y + 58);
}

function drawPuddle(ctx, h, time) {
  ctx.fillStyle = '#5fa8c8';
  ctx.beginPath();
  ctx.ellipse(h.x + h.w / 2, h.y + h.h / 2, h.w / 2, h.h / 2 + 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9fd4e8';
  ctx.beginPath();
  ctx.ellipse(h.x + h.w / 2 - 12, h.y + h.h / 2, h.w / 5, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(h.x + h.w / 2, h.y + h.h / 2, h.w / 3 + Math.sin(time * 3 + h.x) * 3, 4, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawPumpkin(ctx, h) {
  ctx.save();
  ctx.translate(h.x + h.w / 2, h.y + h.h / 2);
  ctx.rotate(h.roll || 0);
  ctx.fillStyle = '#e07b28';
  ellipse(ctx, 0, 0, 30, 27);
  ctx.fillStyle = '#c85f14';
  ellipse(ctx, -12, 0, 8, 24);
  ellipse(ctx, 12, 0, 8, 24);
  ctx.fillStyle = '#5d8a2e';
  ctx.fillRect(-3, -32, 6, 10);
  // A carved, grinning face rolling toward the turkey.
  ctx.fillStyle = '#2e1d12';
  ctx.beginPath(); ctx.moveTo(-16, -8); ctx.lineTo(-8, -2); ctx.lineTo(-16, 2); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(16, -8); ctx.lineTo(8, -2); ctx.lineTo(16, 2); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-14, 10); ctx.lineTo(14, 10); ctx.lineTo(0, 18); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawKnife(ctx, h, time) {
  // A carving knife flying flat at head height — slide under it.
  const bob = Math.sin(time * 6 + h.x * 0.02) * 4;
  ctx.save();
  ctx.translate(h.x, h.y + bob);
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(0, 8, 26, 10);
  ctx.fillStyle = '#dfe6ea';
  ctx.beginPath();
  ctx.moveTo(26, 2); ctx.lineTo(92, 6); ctx.lineTo(96, 13); ctx.lineTo(26, 20);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(30, 6); ctx.lineTo(70, 8); ctx.lineTo(30, 12);
  ctx.closePath(); ctx.fill();
  // Speed lines behind the blade.
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-8, 6); ctx.lineTo(-28, 6); ctx.moveTo(-4, 18); ctx.lineTo(-22, 18); ctx.stroke();
  ctx.restore();
}

function drawPot(ctx, h, time) {
  // A copper pot hanging from a hook, swinging low — slide under it.
  const swing = Math.sin(time * 2.4 + h.x * 0.01) * 0.12;
  ctx.save();
  ctx.translate(h.x + h.w / 2, h.y - 8);
  ctx.strokeStyle = '#5d4630';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, -FIELD.groundY + h.y + 8); ctx.lineTo(0, 0); ctx.stroke();
  ctx.rotate(swing);
  ctx.fillStyle = '#b87333';
  ctx.beginPath();
  ctx.ellipse(0, 34, 42, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5426';
  ctx.beginPath();
  ctx.ellipse(0, 8, 42, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e1d12';
  ctx.beginPath();
  ctx.ellipse(0, 8, 32, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d98a4e';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-42, 30); ctx.lineTo(-54, 22); ctx.moveTo(42, 30); ctx.lineTo(54, 22); ctx.stroke();
  ctx.restore();
}

function drawOven(ctx, h, time) {
  // The kitchen's great oven: wide, glowing, and far too hot to touch.
  const glow = 0.5 + 0.2 * Math.sin(time * 4);
  ctx.save();
  ctx.fillStyle = '#3d3d46';
  ctx.beginPath();
  ctx.roundRect(h.x, h.y, h.w, h.h, 10);
  ctx.fill();
  ctx.fillStyle = '#52525e';
  ctx.beginPath();
  ctx.roundRect(h.x + 8, h.y + 8, h.w - 16, 26, 6);
  ctx.fill();
  // Glowing oven window with a roast inside.
  ctx.save();
  ctx.globalAlpha = glow + 0.3;
  ctx.fillStyle = '#ff7a1a';
  ctx.beginPath();
  ctx.roundRect(h.x + 22, h.y + 44, h.w - 44, 52, 8);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#8a5426';
  ellipse(ctx, h.x + h.w / 2, h.y + 72, 34, 12);
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath(); ctx.moveTo(h.x + h.w / 2 - 20, h.y + 66); ctx.lineTo(h.x + h.w / 2 + 20, h.y + 66); ctx.lineTo(h.x + h.w / 2, h.y + 58); ctx.closePath(); ctx.fill();
  // Control knobs and a hot handle.
  ctx.fillStyle = '#dfe6ea';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath(); ctx.arc(h.x + 30 + i * 22, h.y + 21, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#c8ccd2';
  ctx.fillRect(h.x + 14, h.y + 40, h.w - 28, 6);
  // Flame licks from the top vent.
  ctx.fillStyle = '#ffb020';
  ctx.beginPath();
  ctx.moveTo(h.x + 30, h.y);
  ctx.quadraticCurveTo(h.x + 36, h.y - 18 - Math.sin(time * 7) * 4, h.x + 44, h.y);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawHazard(ctx, h, time) {
  switch (h.kind) {
    case 'fence': drawFence(ctx, h); break;
    case 'puddle': drawPuddle(ctx, h, time); break;
    case 'pumpkin': drawPumpkin(ctx, h); break;
    case 'knife': drawKnife(ctx, h, time); break;
    case 'pot': drawPot(ctx, h, time); break;
    case 'oven': drawOven(ctx, h, time); break;
    default: break;
  }
}

// Corn, golden feathers and haystacks: the good things on the road.
export function drawPickup(ctx, p, time) {
  const bob = Math.sin(p.bob) * 3;
  if (p.kind === 'corn') {
    ctx.save();
    ctx.translate(p.x, p.y + bob);
    ctx.rotate(-0.5);
    ctx.fillStyle = '#ffd94a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c89a1e';
    ctx.lineWidth = 1.5;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath(); ctx.moveTo(i * 4, -12); ctx.lineTo(i * 4, 12); ctx.stroke();
    }
    ctx.fillStyle = '#5d8a2e';
    ctx.beginPath();
    ctx.moveTo(-6, 12); ctx.lineTo(0, 22); ctx.lineTo(6, 12);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  } else {
    // Golden feather: glowing, floating, worth the jump.
    ctx.save();
    ctx.translate(p.x, p.y + bob);
    ctx.globalAlpha = 0.35 + 0.2 * Math.sin(time * 6);
    ctx.fillStyle = '#ffd94a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.rotate(-0.6 + Math.sin(time * 3) * 0.15);
    ctx.fillStyle = '#f2b705';
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.ellipse(0, -6, 3, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawHaystack(ctx, hay, time) {
  ctx.save();
  ctx.translate(hay.x + hay.w / 2, hay.y + hay.h);
  ctx.fillStyle = '#d9a83c';
  ctx.beginPath();
  ctx.moveTo(-hay.w / 2, 0);
  ctx.quadraticCurveTo(-hay.w / 2, -hay.h, 0, -hay.h);
  ctx.quadraticCurveTo(hay.w / 2, -hay.h, hay.w / 2, 0);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#a87c1e';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 20, -hay.h + 14);
    ctx.quadraticCurveTo(i * 20 + 6, -hay.h / 2, i * 20 - 4, -8);
    ctx.stroke();
  }
  if (!hay.used) {
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDE!', 0, -hay.h - 8);
  }
  ctx.restore();
}
