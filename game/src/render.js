// Ember Clash — everything drawn on screen: arena, fighters, HUD, announcements,
// title screen and winner screen. One file, one job: turn the world into a picture.
import { CANVAS_WIDTH, CANVAS_HEIGHT, FLOOR_Y, ROUND_TIME } from './config.js';
import { drawSky, drawFloor, drawTorch } from './arena.js';
import { drawFighter } from './fighters.js';
import { drawParticles } from './particles.js';

const TITLE_FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function outlinedText(ctx, text, x, y, font, fill, outlineWidth = 6) {
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(20,8,4,0.9)';
  ctx.lineWidth = outlineWidth;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

/** One round pip: a glowing ball for a won round, an empty ring otherwise. */
function drawPip(ctx, x, y, won, color) {
  ctx.beginPath();
  ctx.arc(x, y, 9, 0, Math.PI * 2);
  if (won) {
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x - 2, y - 2, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
}

function drawHealthBar(ctx, f, x, y, w, flip) {
  const def = f.def;
  // Frame.
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRect(ctx, x - 4, y - 4, w + 8, 34, 8);
  ctx.fill();
  ctx.strokeStyle = '#ffd23e';
  ctx.lineWidth = 2.5;
  roundRect(ctx, x - 4, y - 4, w + 8, 34, 8);
  ctx.stroke();
  // Empty bar.
  ctx.fillStyle = '#2a0d08';
  ctx.fillRect(x, y, w, 26);
  // Fill, draining from the side facing the centre.
  const frac = Math.max(0, f.hp / f.maxHp);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  if (flip) {
    grad.addColorStop(0, def.hpDark);
    grad.addColorStop(1, def.hpColor);
  } else {
    grad.addColorStop(0, def.hpColor);
    grad.addColorStop(1, def.hpDark);
  }
  ctx.fillStyle = grad;
  const fillW = Math.round(w * frac);
  if (flip) ctx.fillRect(x + w - fillW, y, fillW, 26);
  else ctx.fillRect(x, y, fillW, 26);
  // Low-health pulse.
  if (frac <= 0.25 && frac > 0) {
    ctx.fillStyle = `rgba(255,255,255,${0.25 + 0.2 * Math.sin(Date.now() / 120)})`;
    ctx.fillRect(flip ? x + w - fillW : x, y, fillW, 26);
  }
  // Segment ticks.
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  for (let i = 1; i < 5; i += 1) ctx.fillRect(x + (w / 5) * i - 1, y, 2, 26);
}

function drawHud(ctx, world) {
  const [a, b] = world.fighters;
  // Names above the bars.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `900 26px ${TITLE_FONT}`;
  ctx.fillStyle = '#ffb347';
  ctx.shadowColor = '#000';
  ctx.shadowBlur = 6;
  ctx.fillText('ROKA  •  EMBER', 36, 40);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#aee6ff';
  ctx.fillText('NIXA  •  FROST', 1244, 40);
  ctx.shadowBlur = 0;

  drawHealthBar(ctx, a, 32, 52, 470, false);
  drawHealthBar(ctx, b, 778, 52, 470, true);

  // Round pips under the names.
  for (let i = 0; i < 2; i += 1) {
    drawPip(ctx, 60 + i * 28, 108, a.wins > i, '#ff5a1f');
    drawPip(ctx, 1220 - i * 28, 108, b.wins > i, '#35b6ff');
  }
  ctx.font = `700 13px ${TITLE_FONT}`;
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText(`ROUND ${world.round}  •  BEST OF 3`, 100, 112);
  ctx.textAlign = 'right';
  ctx.fillText('FIRST TO 2 ROUNDS', 1180, 112);

  // Timer in a ring at the top centre.
  const cx = 640;
  const cy = 66;
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath();
  ctx.arc(cx, cy, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd23e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 34, 0, Math.PI * 2);
  ctx.stroke();
  // Ring drains with the timer.
  ctx.strokeStyle = world.timer <= 10 ? '#ff3b30' : '#ff8a3c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, 29, -Math.PI / 2, -Math.PI / 2 + (world.timer / ROUND_TIME) * Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = world.timer <= 10 ? '#ff6b5e' : '#ffffff';
  ctx.font = `900 30px ${TITLE_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(Math.ceil(Math.max(0, world.timer))), cx, cy + 1);
}

function drawAnnouncement(ctx, world) {
  if (!world.announcement) return;
  if (world.phase === 'between' || world.phase === 'winner') return; // those screens draw their own text.
  const big = world.phase === 'winner' || world.announcement.includes('WINS');
  const size = big ? 92 : 84;
  const y = world.phase === 'winner' ? 300 : 300;
  const fill = world.announcement.includes('ROKA') ? '#ffb347' : world.announcement.includes('NIXA') ? '#aee6ff' : '#ffd23e';
  ctx.save();
  if (world.phase === 'fight' || world.announcement === 'FIGHT!') {
    ctx.globalAlpha = 1;
  }
  outlinedText(ctx, world.announcement, 640, y, `900 ${size}px ${TITLE_FONT}`, fill, 10);
  ctx.restore();
}

function drawControlsBar(ctx, world) {
  ctx.fillStyle = 'rgba(10,5,10,0.72)';
  ctx.fillRect(0, CANVAS_HEIGHT - 34, CANVAS_WIDTH, 34);
  ctx.font = `700 15px ${TITLE_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd9a0';
  ctx.fillText('P1  A/D gerak   W lompat   S blok   F pukul   G tendang', 320, CANVAS_HEIGHT - 17);
  ctx.fillStyle = '#bfe6ff';
  ctx.fillText('P2  ←/→ gerak   ↑ lompat   ↓ blok   K pukul   L tendang', 960, CANVAS_HEIGHT - 17);
}

function drawTitleScreen(ctx, world) {
  ctx.fillStyle = 'rgba(12,4,20,0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  // Title with a flame gradient.
  const grad = ctx.createLinearGradient(0, 130, 0, 260);
  grad.addColorStop(0, '#ffe9a8');
  grad.addColorStop(0.5, '#ff8a3c');
  grad.addColorStop(1, '#ff3b1f');
  outlinedText(ctx, 'EMBER CLASH', 640, 190, `900 104px ${TITLE_FONT}`, grad, 12);
  outlinedText(ctx, 'Api melawan Es  •  Duel dua pemain di Dojo Gunung Berapi', 640, 262, `700 26px ${TITLE_FONT}`, '#ffe9c9', 5);
  outlinedText(ctx, 'Best of 3  •  60 detik per ronde  •  Siapa yang jatuh duluan, kalah!', 640, 296, `700 19px ${TITLE_FONT}`, '#ffd9a0', 4);

  // Fighter cards.
  drawFighterCard(ctx, 400, 380, world.fighters[0], 'P1', ['A / D — Gerak', 'W — Lompat', 'S — Blok', 'F — Pukul', 'G — Tendang']);
  drawFighterCard(ctx, 880, 380, world.fighters[1], 'P2', ['← / → — Gerak', '↑ — Lompat', '↓ — Blok', 'K — Pukul', 'L — Tendang']);

  // Start prompt, pulsing.
  const pulse = 0.65 + 0.35 * Math.sin(world.time * 0.08);
  ctx.globalAlpha = pulse;
  outlinedText(ctx, 'TEKAN ENTER / KLIK UNTUK MULAI', 640, 585, `900 30px ${TITLE_FONT}`, '#ffffff', 6);
  ctx.globalAlpha = 1;
  ctx.font = `700 15px ${TITLE_FONT}`;
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText('Pukul cepat tapi lemah — tendang lambat tapi jauh & kuat. Blok menahan semua damage!', 640, 622);
}

function drawFighterCard(ctx, cx, cy, f, label, controls) {
  const def = f.def;
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  roundRect(ctx, cx - 170, cy - 66, 340, 164, 14);
  ctx.fill();
  ctx.strokeStyle = def.accent;
  ctx.lineWidth = 3;
  roundRect(ctx, cx - 170, cy - 66, 340, 164, 14);
  ctx.stroke();
  ctx.font = `900 22px ${TITLE_FONT}`;
  ctx.textAlign = 'left';
  ctx.fillStyle = def.glow;
  ctx.fillText(`${label} — ${def.name}`, cx - 150, cy - 34);
  ctx.font = `700 15px ${TITLE_FONT}`;
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText(def.title, cx - 150, cy - 10);
  ctx.font = `700 15px ${TITLE_FONT}`;
  controls.forEach((line, i) => {
    ctx.fillStyle = i >= 3 ? '#ffd23e' : 'rgba(255,255,255,0.9)';
    ctx.fillText(line, cx - 150, cy + 14 + i * 17);
  });
  // Mini portrait: the fighter's head.
  ctx.save();
  ctx.translate(cx + 118, cy + 8);
  ctx.fillStyle = def.body;
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = def.skin;
  ctx.beginPath();
  ctx.arc(0, -4, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a0d05';
  ctx.fillRect(2, -8, 4, 6);
  ctx.fillRect(10, -8, 4, 6);
  ctx.restore();
}

function drawWinnerScreen(ctx, world) {
  ctx.fillStyle = 'rgba(12,4,20,0.45)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const winner = world.winner;
  const fill = winner.def.id === 'roka' ? '#ffb347' : '#aee6ff';
  outlinedText(ctx, `${winner.def.name} WINS!`, 640, 250, `900 96px ${TITLE_FONT}`, fill, 12);
  outlinedText(ctx, `Skor ronde:  ROKA ${world.fighters[0].wins}  —  ${world.fighters[1].wins} NIXA`, 640, 330, `800 28px ${TITLE_FONT}`, '#ffffff', 5);
  outlinedText(ctx, winner.def.id === 'roka' ? 'Api membakar arena — ROKA sang juara dojo!' : 'Es membekukan arena — NIXA sang juara dojo!', 640, 372, `700 22px ${TITLE_FONT}`, '#ffe9c9', 4);
  const pulse = 0.65 + 0.35 * Math.sin(world.time * 0.08);
  ctx.globalAlpha = pulse;
  outlinedText(ctx, 'MAIN LAGI  (R)', 640, 450, `900 34px ${TITLE_FONT}`, '#ffd23e', 6);
  ctx.globalAlpha = 1;
}

/** Draw the whole frame for the current world. */
export function drawScene(ctx, world) {
  ctx.save();
  if (world.shake > 0.5) ctx.translate(world.shakeX || 0, world.shakeY || 0);
  drawSky(ctx, world.time);
  drawTorch(ctx, 120, world.time);
  drawTorch(ctx, 1160, world.time);
  drawFloor(ctx, world.time);
  // Block shields glow in front of a guarding fighter.
  for (const f of world.fighters) drawFighter(ctx, f, world.time);
  for (const f of world.fighters) {
    if (f.state === 'block') {
      const sx = f.x + f.facing * 44;
      const sy = f.y - 105;
      const shield = ctx.createRadialGradient(sx, sy, 6, sx, sy, 62);
      shield.addColorStop(0, 'rgba(140,220,255,0.5)');
      shield.addColorStop(1, 'rgba(140,220,255,0)');
      ctx.fillStyle = shield;
      ctx.beginPath();
      ctx.arc(sx, sy, 62, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(190,235,255,0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sx, sy, 46, -1.2, 1.2);
      ctx.stroke();
    }
  }
  drawParticles(ctx, world.particles.list);
  ctx.restore();

  if (world.phase === 'title') {
    drawTitleScreen(ctx, world);
    return;
  }
  drawHud(ctx, world);
  drawAnnouncement(ctx, world);
  if (world.phase === 'fight' || world.phase === 'announce') drawControlsBar(ctx, world);
  if (world.phase === 'winner') drawWinnerScreen(ctx, world);
  if (world.phase === 'between') {
    outlinedText(ctx, world.announcement, 640, 430, `800 34px ${TITLE_FONT}`, '#ffffff', 6);
  }
}
