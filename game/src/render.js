// Gobble Run v2 — the renderer: paints the world onto the canvas.
// Sky and parallax shift from dawn farmyard to golden corn field to a
// dusky kitchen, and the Forest Gate stands at the end of the road.
// Screens: title, play, paused, caught, escaped.
import { FIELD, GOAL_METERS, STAGES } from './config.js';
import { drawTurkey } from './turkey.js';
import { drawFarmer } from './farmer.js';
import { drawHazard, drawPickup, drawHaystack } from './hazards.js';
import { drawKitchenBackdrop } from './kitchen.js';
import { drawHud } from './hud.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fitCanvas() {
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    canvas.width = Math.floor(FIELD.width * scale * window.devicePixelRatio);
    canvas.height = Math.floor(FIELD.height * scale * window.devicePixelRatio);
    canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
    canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
  }

  function drawSky(state, offset) {
    const stage = STAGES[state.stage];
    const sky = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
    sky.addColorStop(0, stage.skyTop);
    sky.addColorStop(0.55, stage.skyMid);
    sky.addColorStop(1, stage.skyLow);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.groundY + 2);

    if (state.stage < 2) {
      // Sun, low in the sky so it stays clear of the HUD panels.
      const sunX = 1080;
      const sunY = 250;
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath(); ctx.arc(sunX, sunY, 46, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe27a';
      ctx.beginPath(); ctx.arc(sunX, sunY, 36, 0, Math.PI * 2); ctx.fill();
      // Drifting clouds, below the HUD line.
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      for (let i = 0; i < 4; i += 1) {
        const cx = ((i * 380 - offset * 0.12) % 1520 + 1520) % 1520 - 120;
        const cy = 170 + i * 28;
        ellipse(ctx, cx, cy, 52, 18);
        ellipse(ctx, cx + 34, cy + 6, 38, 14);
        ellipse(ctx, cx - 36, cy + 8, 34, 12);
      }
      // Far tree line.
      ctx.fillStyle = state.stage === 0 ? '#5d8a4a' : '#8a6a2e';
      for (let i = 0; i < 9; i += 1) {
        const tx = ((i * 170 - offset * 0.25) % 1530 + 1530) % 1530 - 80;
        ctx.beginPath();
        ctx.moveTo(tx, FIELD.groundY);
        ctx.lineTo(tx + 30, FIELD.groundY - 90 - (i % 3) * 14);
        ctx.lineTo(tx + 60, FIELD.groundY);
        ctx.closePath(); ctx.fill();
      }
      // A red barn on the horizon in the farmyard.
      if (state.stage === 0) {
        const bx = 900 - (offset * 0.25 % 1600);
        ctx.fillStyle = '#a83226';
        ctx.fillRect(bx, FIELD.groundY - 110, 150, 110);
        ctx.fillStyle = '#7a241a';
        ctx.beginPath();
        ctx.moveTo(bx - 10, FIELD.groundY - 110);
        ctx.lineTo(bx + 75, FIELD.groundY - 160);
        ctx.lineTo(bx + 160, FIELD.groundY - 110);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#f5f0e6';
        ctx.fillRect(bx + 55, FIELD.groundY - 70, 40, 70);
      }
    }
    // Fence posts scrolling past in the mid-ground.
    if (state.stage < 2) {
      ctx.fillStyle = '#7a5230';
      for (let i = 0; i < 10; i += 1) {
        const fx = ((i * 150 - offset * 0.55) % 1500 + 1500) % 1500 - 60;
        ctx.fillRect(fx, FIELD.groundY - 64, 10, 64);
      }
      ctx.fillStyle = '#9c6b3d';
      ctx.fillRect(0, FIELD.groundY - 56, FIELD.width, 8);
      ctx.fillRect(0, FIELD.groundY - 30, FIELD.width, 8);
    }
  }

  function drawGround(state, offset) {
    const stage = STAGES[state.stage];
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.fillStyle = stage.grass;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, 10);
    // Grass tufts and dirt clods scrolling with the ground.
    for (let i = 0; i < 24; i += 1) {
      const gx = ((i * 67 - offset) % 1608 + 1608) % 1608 - 160;
      ctx.strokeStyle = stage.grass;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(gx, FIELD.groundY + 10);
      ctx.lineTo(gx - 4, FIELD.groundY + 2);
      ctx.moveTo(gx + 6, FIELD.groundY + 10);
      ctx.lineTo(gx + 10, FIELD.groundY + 3);
      ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ellipse(ctx, gx + 30, FIELD.groundY + 70 + (i % 4) * 12, 14, 4);
    }
  }

  function drawGate(state) {
    // The Forest Gate: two great trees and a garland, standing at the goal.
    const remaining = GOAL_METERS - state.distance;
    if (remaining > 260) return;
    const gx = 1180 + (remaining - 260) * 2.2;
    ctx.save();
    ctx.fillStyle = '#4a3520';
    ctx.fillRect(gx - 90, FIELD.groundY - 260, 26, 260);
    ctx.fillRect(gx + 64, FIELD.groundY - 260, 26, 260);
    ctx.fillStyle = '#2e5d2e';
    ellipse(ctx, gx - 77, FIELD.groundY - 280, 60, 70);
    ellipse(ctx, gx + 77, FIELD.groundY - 280, 60, 70);
    ellipse(ctx, gx - 40, FIELD.groundY - 310, 50, 46);
    ellipse(ctx, gx + 40, FIELD.groundY - 310, 50, 46);
    ctx.strokeStyle = '#7ddc4a';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(gx - 78, FIELD.groundY - 252);
    ctx.quadraticCurveTo(gx, FIELD.groundY - 300, gx + 78, FIELD.groundY - 252);
    ctx.stroke();
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FOREST GATE', gx, FIELD.groundY - 262);
    ctx.restore();
  }

  function drawDecoys(state) {
    for (const d of state.decoys) {
      ctx.fillStyle = '#ffd94a';
      ctx.beginPath();
      ctx.ellipse(d.x, d.y, 7, 5, -0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawParticles(state) {
    for (const p of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function bigText(text, y, size, color) {
    ctx.font = `bold ${size}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 8;
    ctx.strokeStyle = 'rgba(20,14,8,0.85)';
    ctx.strokeText(text, FIELD.width / 2, y);
    ctx.fillStyle = color;
    ctx.fillText(text, FIELD.width / 2, y);
  }

  function drawTitle(state, best) {
    drawSky(state, 400);
    drawGround(state, 400);
    // The turkey poses centre-stage, the farmer looming behind.
    const savedGap = state.farmerGap;
    state.farmerGap = 190;
    drawFarmer(ctx, state);
    state.farmerGap = savedGap;
    drawTurkey(ctx, state);
    ctx.fillStyle = 'rgba(20,14,8,0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    bigText('GOBBLE RUN', 150, 84, '#ffd94a');
    bigText('Escape the Thanksgiving Table', 205, 34, '#ffffff');
    // How to play panel, with the start prompt as its last line.
    ctx.fillStyle = 'rgba(20,14,8,0.72)';
    ctx.beginPath();
    ctx.roundRect(340, 250, 600, 268, 16);
    ctx.fill();
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOW TO PLAY', 640, 288);
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px sans-serif';
    const lines = [
      'SPACE / W / click — jump (twice for a double jump)',
      'DOWN / S — slide under knives and pots',
      'SHIFT — dash (uses stamina)',
      'X — throw corn: the farmer stops to peck it',
      'Slide into a haystack to hide from the farmer',
      'Reach the Forest Gate, 1600 m away, to escape',
    ];
    lines.forEach((line, i) => ctx.fillText(line, 640, 322 + i * 27));
    const pulse = 0.6 + 0.4 * Math.sin(state.time * 4);
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#7ddc4a';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('Press ENTER or click to start', 640, 496);
    ctx.restore();
    ctx.fillStyle = '#ffffff';
    ctx.font = '18px sans-serif';
    ctx.fillText('P pause   •   M mute   •   R restart', 640, 620);
    if (best > 0) {
      ctx.fillStyle = '#ffd94a';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(`Best score: ${best}`, 640, 660);
    }
  }

  function drawPaused(state) {
    ctx.fillStyle = 'rgba(20,14,8,0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    bigText('PAUSED', 320, 64, '#ffffff');
    ctx.fillStyle = '#ffffff';
    ctx.font = '24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Press P to keep running', 640, 380);
  }

  function drawCaught(state) {
    ctx.fillStyle = 'rgba(40,8,8,0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    bigText('CAUGHT!', 170, 84, '#ff5a4a');
    ctx.fillStyle = '#ffffff';
    ctx.font = '26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('The farmer has you. The oven was so close…', 640, 230);
    const s = state.endStats || { distance: 0, score: 0, time: 0, nearMisses: 0 };
    ctx.font = '22px sans-serif';
    ctx.fillText(`Distance: ${s.distance} m    Score: ${s.score}`, 640, 300);
    ctx.fillText(`Time: ${s.time.toFixed(1)} s    Near misses: ${s.nearMisses}`, 640, 340);
    bigText('Press R or ENTER to run again', 430, 28, '#7ddc4a');
  }

  function drawEscaped(state) {
    // Golden dusk sky and the gate, the turkey free at last.
    const sky = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    sky.addColorStop(0, '#2e5d2e');
    sky.addColorStop(0.6, '#7fae4e');
    sky.addColorStop(1, '#ffd94a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#2e5d2e';
    for (let i = 0; i < 8; i += 1) {
      const tx = 60 + i * 170;
      ctx.beginPath();
      ctx.moveTo(tx, FIELD.height);
      ctx.lineTo(tx + 40, FIELD.height - 220);
      ctx.lineTo(tx + 80, FIELD.height);
      ctx.closePath(); ctx.fill();
    }
    // The gate stands off to the right, clear of the centred stats text.
    drawGate({ ...state, distance: GOAL_METERS - 187 });
    drawTurkey(ctx, state);
    bigText('ESCAPED!', 150, 84, '#7ddc4a');
    ctx.fillStyle = '#ffffff';
    ctx.font = '26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('The turkey is free — Thanksgiving is cancelled!', 640, 210);
    const s = state.endStats || { distance: 0, score: 0, time: 0, nearMisses: 0, hearts: 0 };
    ctx.font = '22px sans-serif';
    ctx.fillText(`Distance: ${s.distance} m    Score: ${s.score}`, 640, 280);
    ctx.fillText(`Time: ${s.time.toFixed(1)} s    Hearts left: ${s.hearts}    Near misses: ${s.nearMisses}`, 640, 320);
    if (s.score >= state.best && s.score > 0) {
      ctx.fillStyle = '#ffd94a';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('NEW BEST SCORE!', 640, 370);
    }
    bigText('Press R or ENTER to run again', 450, 28, '#ffffff');
  }

  function draw(screen, state, best) {
    fitCanvas();
    const scale = canvas.width / FIELD.width;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const shakeX = state.shake > 0 ? (Math.random() - 0.5) * state.shake : 0;
    const shakeY = state.shake > 0 ? (Math.random() - 0.5) * state.shake : 0;
    ctx.save();
    ctx.translate(shakeX, shakeY);
    const offset = state.distance * 55;

    if (screen === SCREEN_TITLE) { drawTitle(state, best); ctx.restore(); return; }
    if (screen === SCREEN_ESCAPED) { drawEscaped(state); ctx.restore(); return; }

    if (state.stage === 2) drawKitchenBackdrop(ctx, state, offset);
    else drawSky(state, offset);
    drawGround(state, offset);
    drawGate(state);
    for (const hay of state.haystacks) drawHaystack(ctx, hay, state.time);
    for (const h of state.hazards) drawHazard(ctx, h, state.time);
    for (const p of state.pickups) drawPickup(ctx, p, state.time);
    drawDecoys(state);
    if (!state.turkey.hidden) drawTurkey(ctx, state);
    drawFarmer(ctx, state);
    drawParticles(state);
    drawHud(ctx, state);

    if (screen === SCREEN_PAUSED) drawPaused(state);
    if (screen === SCREEN_CAUGHT) drawCaught(state);
    ctx.restore();
  }

  return { draw, fitCanvas };
}
