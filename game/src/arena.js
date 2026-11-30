// Ember Clash v3 — the volcano dojo at dusk.
// Painted every frame from canvas shapes only: a purple-orange dusk sky, the
// smoking volcano, a glowing lava pool, stone floor, pillars and two torches
// whose flames flicker. Nothing here ever fights the fighters for attention.
// All art is canvas shapes: no image files are loaded at all.
import { GROUND_Y, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';

export const TORCH_POSITIONS = [
  { x: 92, y: GROUND_Y },
  { x: VIEW_WIDTH - 92, y: GROUND_Y },
];

/** The static-plus-flicker backdrop. `time` is seconds since the match began. */
export function drawArena(ctx, time) {
  // Dusk sky.
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, '#1b1035');
  sky.addColorStop(0.45, '#5b2350');
  sky.addColorStop(0.8, '#c94b2a');
  sky.addColorStop(1, '#e07b2e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_WIDTH, GROUND_Y + 4);

  // Low sun and drifting smoke.
  const sun = ctx.createRadialGradient(640, 470, 8, 640, 470, 190);
  sun.addColorStop(0, 'rgba(255,214,120,0.95)');
  sun.addColorStop(0.35, 'rgba(255,150,60,0.55)');
  sun.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(380, 240, 520, 460);
  ctx.fillStyle = '#ffd678';
  ctx.beginPath();
  ctx.arc(640, 470, 46, 0, Math.PI * 2);
  ctx.fill();

  // Volcano silhouette with a lava-lit crater.
  ctx.fillStyle = '#241028';
  ctx.beginPath();
  ctx.moveTo(330, GROUND_Y);
  ctx.lineTo(520, 300);
  ctx.lineTo(580, 300);
  ctx.lineTo(600, 330);
  ctx.lineTo(640, 330);
  ctx.lineTo(660, 300);
  ctx.lineTo(720, 300);
  ctx.lineTo(910, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ff5a1a';
  ctx.beginPath();
  ctx.moveTo(580, 300);
  ctx.lineTo(600, 330);
  ctx.lineTo(640, 330);
  ctx.lineTo(660, 300);
  ctx.lineTo(640, 312);
  ctx.lineTo(620, 300);
  ctx.lineTo(600, 312);
  ctx.closePath();
  ctx.fill();
  // Smoke puffs rising from the crater.
  ctx.fillStyle = 'rgba(90,70,110,0.5)';
  for (let i = 0; i < 3; i += 1) {
    const rise = ((time * 22 + i * 47) % 140) / 140;
    ctx.beginPath();
    ctx.arc(620 + i * 12 - 12, 290 - rise * 130, 12 + rise * 26, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant hills.
  ctx.fillStyle = '#3a1a3a';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  ctx.quadraticCurveTo(200, 500, 420, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(860, GROUND_Y);
  ctx.quadraticCurveTo(1080, 505, 1280, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Lava pool glowing along the back of the floor.
  const lava = ctx.createLinearGradient(0, GROUND_Y - 26, 0, GROUND_Y + 14);
  lava.addColorStop(0, '#ff8a1e');
  lava.addColorStop(0.5, '#ff4d00');
  lava.addColorStop(1, '#a81e00');
  ctx.fillStyle = lava;
  ctx.fillRect(0, GROUND_Y - 22, VIEW_WIDTH, 40);
  ctx.fillStyle = 'rgba(255,220,90,0.85)';
  for (let i = 0; i < 9; i += 1) {
    const bx = ((i * 173 + time * 26) % (VIEW_WIDTH + 80)) - 40;
    ctx.beginPath();
    ctx.ellipse(bx, GROUND_Y - 8 + Math.sin(time * 2 + i * 1.7) * 3, 16 + (i % 3) * 7, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stone dojo floor.
  const floor = ctx.createLinearGradient(0, GROUND_Y + 14, 0, VIEW_HEIGHT);
  floor.addColorStop(0, '#4a3348');
  floor.addColorStop(1, '#241a26');
  ctx.fillStyle = floor;
  ctx.fillRect(0, GROUND_Y + 18, VIEW_WIDTH, VIEW_HEIGHT - GROUND_Y - 18);
  ctx.strokeStyle = 'rgba(255,255,255,0.09)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= VIEW_WIDTH; x += 160) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 18);
    ctx.lineTo(x - 40, VIEW_HEIGHT);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y + 62);
  ctx.lineTo(VIEW_WIDTH, GROUND_Y + 62);
  ctx.stroke();

  // Pillars framing the ring.
  for (const px of [150, 1130]) {
    ctx.fillStyle = '#2c1c30';
    ctx.fillRect(px - 26, 330, 52, GROUND_Y - 330);
    ctx.fillStyle = '#5a3a55';
    ctx.fillRect(px - 34, 318, 68, 18);
    ctx.fillRect(px - 34, GROUND_Y - 14, 68, 14);
    ctx.fillStyle = '#ff8a2a';
    ctx.fillRect(px - 20, 352, 40, 8);
  }

  drawTorches(ctx, time);
}

/** Two torches whose flames wobble; called from drawArena. */
export function drawTorches(ctx, time) {
  for (const torch of TORCH_POSITIONS) {
    ctx.fillStyle = '#3a2418';
    ctx.fillRect(torch.x - 5, torch.y - 118, 10, 118);
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(torch.x - 11, torch.y - 128, 22, 14);
    const flicker = Math.sin(time * 11 + torch.x) * 4 + Math.sin(time * 23 + torch.x * 2) * 2;
    const flame = ctx.createRadialGradient(torch.x, torch.y - 152, 2, torch.x, torch.y - 152, 30);
    flame.addColorStop(0, 'rgba(255,240,150,0.95)');
    flame.addColorStop(0.45, 'rgba(255,140,30,0.8)');
    flame.addColorStop(1, 'rgba(255,60,0,0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.ellipse(torch.x + flicker * 0.4, torch.y - 152, 16, 26 + flicker * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
