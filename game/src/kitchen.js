// Gobble Run v2 — the kitchen leg: the farmyard is gone and the run goes
// indoors, past checkered tiles, a long worktop, hanging copper pots and a
// window glowing orange with dusk. The Forest Gate waits past the back door.
import { FIELD, STAGES } from './config.js';

export function drawKitchenBackdrop(ctx, state, offset) {
  const stage = STAGES[2];
  // Warm wall above the tiles.
  const wall = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
  wall.addColorStop(0, '#7a3b46');
  wall.addColorStop(1, '#c96f3f');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);
  // A dusk window with the last light coming through.
  const wx = 980 - (offset * 0.1 % 1400);
  ctx.fillStyle = '#2e1d12';
  ctx.fillRect(wx, 90, 170, 190);
  ctx.fillStyle = '#ff9a52';
  ctx.fillRect(wx + 10, 100, 150, 170);
  ctx.fillStyle = '#ffcf8a';
  ctx.beginPath();
  ctx.arc(wx + 85, 150, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e1d12';
  ctx.fillRect(wx + 80, 100, 10, 170);
  ctx.fillRect(wx + 10, 180, 150, 10);
  // Hanging copper pots along the wall, drifting with the parallax.
  for (let i = 0; i < 5; i += 1) {
    const px = ((i * 300 - offset * 0.35) % 1500 + 1500) % 1500 - 100;
    ctx.strokeStyle = '#5d4630';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, 60); ctx.stroke();
    ctx.fillStyle = '#b87333';
    ctx.beginPath();
    ctx.ellipse(px, 92, 34, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5426';
    ctx.beginPath();
    ctx.ellipse(px, 72, 34, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Checkered floor tiles.
  const tile = 64;
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 22; col += 1) {
      const tx = ((col * tile - offset) % (22 * tile) + 22 * tile) % (22 * tile) - tile;
      ctx.fillStyle = (row + col) % 2 === 0 ? '#e8dcc8' : '#8a4a3c';
      ctx.fillRect(tx, FIELD.groundY + row * tile, tile, tile);
    }
  }
  // A long worktop runs along the back of the kitchen.
  ctx.fillStyle = '#6b4a35';
  ctx.fillRect(0, FIELD.groundY - 46, FIELD.width, 46);
  ctx.fillStyle = '#8a6a4a';
  ctx.fillRect(0, FIELD.groundY - 52, FIELD.width, 8);
  // Jars and a cutting board on the worktop.
  for (let i = 0; i < 6; i += 1) {
    const jx = ((i * 260 - offset * 0.6) % 1560 + 1560) % 1560 - 80;
    ctx.fillStyle = i % 2 === 0 ? '#7fae4e' : '#c0392b';
    ctx.beginPath();
    ctx.roundRect(jx, FIELD.groundY - 92, 34, 40, 6);
    ctx.fill();
    ctx.fillStyle = '#e8dcc8';
    ctx.fillRect(jx + 4, FIELD.groundY - 96, 26, 6);
  }
  void stage;
}
