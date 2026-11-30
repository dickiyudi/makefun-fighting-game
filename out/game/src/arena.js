// Ember Clash — the volcano dojo at sunset: sky, sun, mountains, torches, floor.
// One file, one job: everything behind the fighters, drawn before them each frame.
import { CANVAS_WIDTH, CANVAS_HEIGHT, FLOOR_Y } from './config.js';

/** Sunset sky, low sun, twin volcanoes and a distant ridge. */
export function drawSky(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  sky.addColorStop(0, '#2b1a4d');
  sky.addColorStop(0.38, '#6b2a63');
  sky.addColorStop(0.62, '#c94b3a');
  sky.addColorStop(0.85, '#ff8a3c');
  sky.addColorStop(1, '#ffb347');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, FLOOR_Y + 2);

  // Low sun, half sunk behind the ridge, with a soft halo.
  const sunX = 640;
  const sunY = 468;
  const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 190);
  halo.addColorStop(0, 'rgba(255,220,140,0.85)');
  halo.addColorStop(0.5, 'rgba(255,150,60,0.35)');
  halo.addColorStop(1, 'rgba(255,150,60,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 58, 0, Math.PI * 2);
  ctx.fill();

  // Stars fading in at the top of the dusk sky.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  const stars = [[80, 60], [200, 34], [340, 80], [520, 44], [760, 56], [900, 30], [1060, 70], [1180, 42], [430, 110], [980, 110]];
  for (const [sx, sy] of stars) {
    const tw = 0.4 + 0.3 * Math.sin(time * 0.03 + sx);
    ctx.globalAlpha = tw;
    ctx.fillRect(sx, sy, 3, 3);
  }
  ctx.globalAlpha = 1;

  // Distant ridge.
  ctx.fillStyle = '#4a2350';
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y);
  ctx.lineTo(0, 470);
  ctx.lineTo(180, 400);
  ctx.lineTo(340, 462);
  ctx.lineTo(520, 410);
  ctx.lineTo(700, 470);
  ctx.lineTo(900, 405);
  ctx.lineTo(1080, 462);
  ctx.lineTo(1280, 420);
  ctx.lineTo(1280, FLOOR_Y);
  ctx.closePath();
  ctx.fill();

  // Left volcano with a lava glow at its crater.
  drawVolcano(ctx, 210, 500, 300, 210, time, true);
  // Right volcano, taller and darker.
  drawVolcano(ctx, 1070, 505, 340, 240, time, false);
}

function drawVolcano(ctx, cx, baseY, w, h, time, glowing) {
  ctx.fillStyle = '#3a1c40';
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, baseY);
  ctx.lineTo(cx - 42, baseY - h + 26);
  ctx.lineTo(cx + 42, baseY - h + 26);
  ctx.lineTo(cx + w / 2, baseY);
  ctx.closePath();
  ctx.fill();
  // Crater lava.
  const pulse = 0.55 + 0.25 * Math.sin(time * 0.05 + cx);
  ctx.fillStyle = `rgba(255,110,20,${pulse})`;
  ctx.beginPath();
  ctx.ellipse(cx, baseY - h + 26, 42, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // Lava drips running down the slope.
  ctx.fillStyle = 'rgba(255,140,40,0.8)';
  ctx.fillRect(cx - 18, baseY - h + 30, 6, 46);
  ctx.fillRect(cx + 10, baseY - h + 30, 5, 30);
  if (glowing) {
    ctx.fillStyle = 'rgba(255,120,30,0.5)';
    ctx.beginPath();
    ctx.arc(cx, baseY - h + 10, 26 + 6 * Math.sin(time * 0.04), 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Stone floor with a centre line, cracks and warm torchlight pools. */
export function drawFloor(ctx, time) {
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, CANVAS_HEIGHT);
  floor.addColorStop(0, '#6b4a3a');
  floor.addColorStop(0.25, '#54402f');
  floor.addColorStop(1, '#2e2118');
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, CANVAS_WIDTH, CANVAS_HEIGHT - FLOOR_Y);

  // Flagstones.
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= CANVAS_WIDTH; x += 106) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y);
    ctx.lineTo(x - 18, CANVAS_HEIGHT);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 652);
  ctx.lineTo(CANVAS_WIDTH, 652);
  ctx.stroke();

  // Centre line: a carved, glowing seam down the middle of the dojo.
  ctx.fillStyle = '#ffd23e';
  ctx.fillRect(636, FLOOR_Y + 6, 8, CANVAS_HEIGHT - FLOOR_Y - 6);
  ctx.fillStyle = 'rgba(255,210,62,0.35)';
  ctx.fillRect(628, FLOOR_Y + 6, 24, CANVAS_HEIGHT - FLOOR_Y - 6);
  // Scattered pebbles for texture.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  for (const [px, py, pr] of [[300, 640, 4], [520, 690, 5], [760, 630, 3], [980, 685, 4], [180, 690, 3], [1120, 640, 5]]) {
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Torchlight pools on the stone.
  for (const tx of [120, 1160]) {
    const pool = ctx.createRadialGradient(tx, FLOOR_Y + 40, 4, tx, FLOOR_Y + 40, 130);
    pool.addColorStop(0, `rgba(255,170,60,${0.28 + 0.06 * Math.sin(time * 0.11 + tx)})`);
    pool.addColorStop(1, 'rgba(255,170,60,0)');
    ctx.fillStyle = pool;
    ctx.fillRect(tx - 140, FLOOR_Y, 280, CANVAS_HEIGHT - FLOOR_Y);
  }
}

/** A burning torch on a post. Flicker comes from `time`. */
export function drawTorch(ctx, x, time) {
  const flick = Math.sin(time * 0.35 + x) * 3 + Math.sin(time * 0.61 + x * 2) * 2;
  // Post.
  ctx.fillStyle = '#3a2416';
  ctx.fillRect(x - 6, FLOOR_Y - 118, 12, 118);
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(x - 10, FLOOR_Y - 128, 20, 12);
  // Glow.
  const glow = ctx.createRadialGradient(x, FLOOR_Y - 140, 4, x, FLOOR_Y - 140, 90);
  glow.addColorStop(0, 'rgba(255,190,80,0.55)');
  glow.addColorStop(1, 'rgba(255,190,80,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 95, FLOOR_Y - 235, 190, 190);
  // Flame: three layered tongues, swaying with the flicker.
  drawFlameTongue(ctx, x, FLOOR_Y - 128, 26, 46 + flick, '#ff7a1a');
  drawFlameTongue(ctx, x, FLOOR_Y - 128, 17, 32 + flick * 0.7, '#ffb347');
  drawFlameTongue(ctx, x, FLOOR_Y - 128, 9, 20 + flick * 0.5, '#ffe9a8');
}

function drawFlameTongue(ctx, x, baseY, w, h, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, baseY);
  ctx.quadraticCurveTo(x - w / 2, baseY - h * 0.7, x + 3, baseY - h);
  ctx.quadraticCurveTo(x + w / 2, baseY - h * 0.6, x + w / 2, baseY);
  ctx.closePath();
  ctx.fill();
}
