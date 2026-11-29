// Ember Clash — all drawing: dusk arena, fighters, HUD, titles and banners.
// Every sprite is drawn from code; the game ships no image files.

import { ARENA, MATCH } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawStage(ctx, time) {
  // Dusk sky.
  const sky = ctx.createLinearGradient(0, 0, 0, ARENA.floorY);
  sky.addColorStop(0, '#2b1b4d');
  sky.addColorStop(0.55, '#7a2d4f');
  sky.addColorStop(1, '#e8703f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, ARENA.width, ARENA.floorY + 2);

  // Low ember sun.
  const sunX = 640;
  const sunY = 430;
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 190);
  glow.addColorStop(0, 'rgba(255, 214, 120, 0.95)');
  glow.addColorStop(0.4, 'rgba(255, 150, 80, 0.45)');
  glow.addColorStop(1, 'rgba(255, 150, 80, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = '#ffd678';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 52, 0, Math.PI * 2);
  ctx.fill();

  // Mountain ridges.
  ctx.fillStyle = '#3a2350';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.lineTo(180, 380); ctx.lineTo(340, 500); ctx.lineTo(520, 360);
  ctx.lineTo(700, 505); ctx.lineTo(880, 390); ctx.lineTo(1060, 510);
  ctx.lineTo(1280, 400); ctx.lineTo(1280, 560); ctx.lineTo(0, 560);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2c1a40';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(220, 470); ctx.lineTo(430, 545); ctx.lineTo(660, 460);
  ctx.lineTo(900, 550); ctx.lineTo(1120, 475); ctx.lineTo(1280, 545);
  ctx.lineTo(1280, 610); ctx.lineTo(0, 610);
  ctx.closePath(); ctx.fill();

  // Ember gate (torii-style) framing the arena.
  ctx.fillStyle = '#1d1226';
  ctx.fillRect(96, 210, 22, 330);
  ctx.fillRect(1162, 210, 22, 330);
  ctx.fillRect(70, 196, 1140, 20);
  ctx.fillRect(96, 246, 1088, 12);
  ctx.fillStyle = '#e8442e';
  ctx.fillRect(70, 188, 1140, 10);

  // Paper lanterns swaying gently.
  for (const lx of [210, 1070]) {
    const sway = Math.sin(time / 38 + lx) * 4;
    ctx.strokeStyle = '#1d1226';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(lx, 258); ctx.lineTo(lx + sway, 300); ctx.stroke();
    ctx.fillStyle = '#ffb02e';
    ctx.beginPath(); ctx.ellipse(lx + sway, 322, 17, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8442e';
    ctx.fillRect(lx + sway - 17, 314, 34, 5);
    ctx.fillRect(lx + sway - 17, 326, 34, 5);
  }

  // Wooden floor.
  const floor = ctx.createLinearGradient(0, ARENA.floorY, 0, ARENA.height);
  floor.addColorStop(0, '#6b4a2f');
  floor.addColorStop(1, '#3d2718');
  ctx.fillStyle = floor;
  ctx.fillRect(0, ARENA.floorY, ARENA.width, ARENA.height - ARENA.floorY);
  ctx.fillStyle = 'rgba(255, 220, 160, 0.14)';
  for (let x = 0; x < ARENA.width; x += 128) {
    ctx.fillRect(x, ARENA.floorY, 3, ARENA.height - ARENA.floorY);
  }
  ctx.fillStyle = '#2a1a10';
  ctx.fillRect(0, ARENA.floorY - 4, ARENA.width, 4);
  // Centre rope line.
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.5)';
  ctx.lineWidth = 3;
  ctx.setLineDash([14, 10]);
  ctx.beginPath(); ctx.moveTo(640, ARENA.floorY + 8); ctx.lineTo(640, ARENA.height - 6); ctx.stroke();
  ctx.setLineDash([]);
}

// One fighter, drawn as a vector character with a pose per state.
export function drawFighter(ctx, f) {
  const d = f.def;
  const dir = f.facing;
  const x = f.x;
  const y = f.y;
  const ko = f.state === 'ko';
  const hit = f.state === 'hit';
  const lean = hit ? -0.28 * dir : (f.state === 'blockstun' ? -0.12 * dir : 0);

  ctx.save();
  ctx.translate(x, y);
  // Fighters read clearly even when the screenshot is shrunk to a contact sheet.
  ctx.scale(1.22, 1.22);
  if (ko) {
    ctx.translate(0, -14);
  } else {
    ctx.rotate(lean);
  }
  // Ground shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 4, ko ? 62 : 44, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  const skin = d.skin;
  const cloth = d.primary;
  const trim = d.secondary;
  const dark = d.dark;
  const accent = d.accent;

  if (ko) {
    // Lying flat, stars circling.
    drawLimb(ctx, -46, -12, 44, -10, 9, dark);
    drawLimb(ctx, -40, -12, -8, -14, 9, dark);
    ctx.fillStyle = cloth;
    roundRect(ctx, -52, -26, 96, 20, 8); ctx.fill();
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(52, -16, 15, 0, Math.PI * 2); ctx.fill();
    // Headband knot on the fallen fighter.
    ctx.fillStyle = trim;
    ctx.fillRect(38, -30, 10, 6);
    ctx.restore();
    return;
  }

  const bob = f.state === 'walk' ? Math.sin(f.walkPhase) * 2 : 0;
  const crouch = f.state === 'block' ? 10 : 0;
  const airLift = f.onGround ? 0 : -Math.min(30, Math.abs(f.vy) * 1.2);
  const hipY = -62 + bob * 0.4 + crouch - airLift * 0.4;
  const shoulderY = hipY - 44;

  // Back leg, front leg.
  const step = f.state === 'walk' ? Math.sin(f.walkPhase) * 14 : 6;
  const kicking = f.state === 'kick';
  const kickReach = kicking ? 52 : 0;
  const kickLift = kicking ? -26 : 0;
  drawLimb(ctx, -6, hipY, -16 - step, -2, 9, dark);
  if (kicking) {
    drawLimb(ctx, 4, hipY, dir * (30 + kickReach), -2 + kickLift, 10, cloth);
    drawLimb(ctx, dir * (30 + kickReach), -2 + kickLift, dir * (52 + kickReach), -2 + kickLift, 8, skin);
  } else {
    drawLimb(ctx, 6, hipY, 16 + step, -2, 9, dark);
  }

  // Torso (gi top) with belt.
  ctx.fillStyle = cloth;
  roundRect(ctx, -24, shoulderY, 48, hipY - shoulderY + 10, 10); ctx.fill();
  ctx.fillStyle = trim;
  ctx.fillRect(-24, shoulderY + 14, 48, 4);
  ctx.fillStyle = '#241722';
  ctx.fillRect(-24, hipY - 2, 48, 8);
  ctx.fillStyle = accent;
  ctx.fillRect(-4, hipY - 2, 8, 8);

  // Head with fighter-specific silhouette.
  const headY = shoulderY - 20;
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(0, headY, 17, 0, Math.PI * 2); ctx.fill();
  if (d.id === 'roka') {
    // Fox ears + headband.
    ctx.fillStyle = cloth;
    ctx.beginPath(); ctx.moveTo(-13, headY - 10); ctx.lineTo(-17, headY - 30); ctx.lineTo(-5, headY - 16); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(13, headY - 10); ctx.lineTo(17, headY - 30); ctx.lineTo(5, headY - 16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = accent;
    ctx.fillRect(-17, headY - 12, 34, 5);
    ctx.fillRect(17, headY - 12, 12, 3);
  } else {
    // Heron crest sweeping back.
    ctx.fillStyle = trim;
    ctx.beginPath(); ctx.moveTo(-4, headY - 14); ctx.quadraticCurveTo(-34, headY - 34, -44, headY - 18); ctx.quadraticCurveTo(-26, headY - 16, -8, headY - 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = accent;
    ctx.fillRect(-17, headY - 12, 34, 4);
  }
  // Eyes: determined, facing forward.
  ctx.fillStyle = '#1c1210';
  ctx.fillRect(dir * 4 - 2, headY - 4, 5, 3);
  ctx.fillRect(dir * 10 - 2, headY - 4, 5, 3);

  // Arms: pose per state.
  const punching = f.state === 'punch';
  const punchReach = punching ? 46 : 0;
  if (f.state === 'block' || f.state === 'blockstun') {
    // Guard up, forearms crossed in front.
    drawLimb(ctx, -14, shoulderY + 8, dir * 22, shoulderY - 6, 9, skin);
    drawLimb(ctx, 14, shoulderY + 8, dir * 26, shoulderY - 16, 9, skin);
    ctx.fillStyle = 'rgba(160, 220, 255, 0.25)';
    ctx.beginPath(); ctx.arc(dir * 24, shoulderY - 10, 20, 0, Math.PI * 2); ctx.fill();
  } else if (punching) {
    drawLimb(ctx, -12, shoulderY + 8, -14, shoulderY + 26, 9, cloth);
    drawLimb(ctx, 12, shoulderY + 6, dir * (24 + punchReach), shoulderY - 2, 10, skin);
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(dir * (28 + punchReach), shoulderY - 2, 9, 0, Math.PI * 2); ctx.fill();
  } else if (kicking) {
    drawLimb(ctx, -12, shoulderY + 8, -16, shoulderY + 28, 9, cloth);
    drawLimb(ctx, 12, shoulderY + 8, dir * 26, shoulderY + 22, 9, cloth);
  } else {
    const swing = f.state === 'walk' ? Math.sin(f.walkPhase) * 8 : 0;
    drawLimb(ctx, -14, shoulderY + 8, -20 - swing, shoulderY + 30, 9, cloth);
    drawLimb(ctx, 14, shoulderY + 8, 20 + swing, shoulderY + 30, 9, cloth);
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(-20 - swing, shoulderY + 32, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(20 + swing, shoulderY + 32, 8, 0, Math.PI * 2); ctx.fill();
  }

  // Hit flash.
  if (hit) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    roundRect(ctx, -26, shoulderY - 38, 52, hipY - shoulderY + 48, 12); ctx.fill();
  }
  ctx.restore();
}

function drawLimb(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function drawParticles(ctx, particles) {
  for (const p of particles.list) {
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    if (p.ring) {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

function healthBar(ctx, x, y, w, hp, color, flip) {
  ctx.fillStyle = 'rgba(10, 6, 16, 0.75)';
  roundRect(ctx, x - 3, y - 3, w + 6, 26, 6); ctx.fill();
  ctx.fillStyle = '#3a2b4d';
  ctx.fillRect(x, y, w, 20);
  const fillW = Math.max(0, (w * hp) / 100);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, color);
  grad.addColorStop(1, '#ffe66d');
  ctx.fillStyle = grad;
  if (flip) ctx.fillRect(x + w - fillW, y, fillW, 20);
  else ctx.fillRect(x, y, fillW, 20);
  ctx.fillStyle = hp <= 25 ? '#ff5a4e' : '#ffffff';
  if (hp <= 25) {
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('LOW', x + 6, y + 15);
  }
}

export function drawHUD(ctx, game) {
  const f1 = game.fighters[0];
  const f2 = game.fighters[1];
  ctx.textBaseline = 'middle';

  // Names.
  ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = f1.def.secondary;
  ctx.fillText(f1.name, 40, 34);
  ctx.font = '15px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#cbb8d8';
  ctx.fillText(f1.title, 40, 58);
  ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = f2.def.secondary;
  ctx.fillText(f2.name, 1240, 34);
  ctx.font = '15px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#cbb8d8';
  ctx.fillText(f2.title, 1240, 58);

  // Health bars.
  healthBar(ctx, 40, 74, 480, f1.hp, f1.def.primary, false);
  healthBar(ctx, 760, 74, 480, f2.hp, f2.def.primary, true);

  // Round pips.
  for (let i = 0; i < MATCH.roundsToWin; i += 1) {
    ctx.fillStyle = i < f1.roundsWon ? '#ffd166' : 'rgba(255,255,255,0.22)';
    ctx.beginPath(); ctx.arc(56 + i * 26, 116, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i < f2.roundsWon ? '#ffd166' : 'rgba(255,255,255,0.22)';
    ctx.beginPath(); ctx.arc(1224 - i * 26, 116, 9, 0, Math.PI * 2); ctx.fill();
  }

  // Timer.
  ctx.fillStyle = 'rgba(10, 6, 16, 0.8)';
  ctx.beginPath(); ctx.arc(640, 74, 40, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(640, 74, 40, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = game.timeLeft <= 10 ? '#ff5a4e' : '#ffffff';
  ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(game.timeLeft))), 640, 76);

  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#cbb8d8';
  ctx.fillText('ROUND ' + game.round, 640, 128);

  // Bottom control strip.
  ctx.fillStyle = 'rgba(10, 6, 16, 0.55)';
  ctx.fillRect(0, 690, ARENA.width, 30);
  ctx.fillStyle = '#d8c8e8';
  ctx.font = '14px "Trebuchet MS", sans-serif';
  ctx.fillText('P1  A/D move · W jump · S block · F punch · G kick      P2  ←/→ move · ↑ jump · ↓ block · K punch · L kick      R rematch', 640, 705);
}

function banner(ctx, big, small, color) {
  ctx.fillStyle = 'rgba(10, 6, 16, 0.62)';
  ctx.fillRect(0, 250, ARENA.width, 150);
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.font = 'bold 84px "Trebuchet MS", sans-serif';
  ctx.fillText(big, 640, 310);
  if (small) {
    ctx.fillStyle = '#f3e9d2';
    ctx.font = '24px "Trebuchet MS", sans-serif';
    ctx.fillText(small, 640, 366);
  }
}

export function drawTitle(ctx, time) {
  ctx.fillStyle = 'rgba(12, 6, 22, 0.45)';
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  ctx.textAlign = 'center';
  const pulse = 1 + Math.sin(time / 22) * 0.02;
  ctx.save();
  ctx.translate(640, 250);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 96px "Trebuchet MS", sans-serif';
  ctx.fillText('EMBER CLASH', 0, 0);
  ctx.restore();
  ctx.fillStyle = '#f3e9d2';
  ctx.font = '28px "Trebuchet MS", sans-serif';
  ctx.fillText('A two-player fighting game under the ember gate', 640, 310);
  ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ff9a3d';
  ctx.fillText('ROKA  the Ember Ronin   —   VS   —   NIXA  the Storm Heron', 640, 360);

  // Start button.
  const bx = 520;
  const by = 420;
  const bw = 240;
  const bh = 64;
  ctx.fillStyle = '#e8442e';
  roundRect(ctx, bx, by, bw, bh, 12); ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  roundRect(ctx, bx, by, bw, bh, 12); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.fillText('▶  FIGHT', 640, by + 33);

  ctx.fillStyle = '#d8c8e8';
  ctx.font = '17px "Trebuchet MS", sans-serif';
  ctx.fillText('Player 1:  A / D move · W jump · S block · F punch · G kick', 640, 530);
  ctx.fillText('Player 2:  ← / → move · ↑ jump · ↓ block · K punch · L kick', 640, 558);
  ctx.fillStyle = '#9d8bb0';
  ctx.font = '15px "Trebuchet MS", sans-serif';
  ctx.fillText('First to 2 rounds wins · 60 seconds a round · Punch is fast and short, kick is slow and long', 640, 596);
  ctx.fillText('Press ENTER or click FIGHT to begin', 640, 626);
}

export function drawOverlays(ctx, game) {
  if (game.phase === 'intro') {
    banner(ctx, 'ROUND ' + game.round, 'First to ' + MATCH.roundsToWin + ' rounds takes the match', '#ffd166');
  } else if (game.phase === 'fightCall') {
    banner(ctx, 'FIGHT!', '', '#ff5a4e');
  } else if (game.phase === 'roundEnd') {
    const winner = game.roundWinner;
    banner(ctx, 'K.O.!', winner ? winner.name + ' takes round ' + game.round : 'Time — higher health takes it', winner ? winner.def.secondary : '#ffd166');
  } else if (game.phase === 'matchEnd') {
    const winner = game.matchWinner;
    ctx.fillStyle = 'rgba(12, 6, 22, 0.55)';
    ctx.fillRect(0, 0, ARENA.width, ARENA.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 88px "Trebuchet MS", sans-serif';
    ctx.fillText((winner ? winner.name : '') + ' WINS!', 640, 280);
    ctx.fillStyle = '#f3e9d2';
    ctx.font = '26px "Trebuchet MS", sans-serif';
    ctx.fillText((winner ? winner.title + ' — ' : '') + 'Champion of the Ember Gate', 640, 340);
    ctx.font = '20px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#d8c8e8';
    ctx.fillText('Rounds: ' + game.fighters[0].roundsWon + ' – ' + game.fighters[1].roundsWon, 640, 388);
    ctx.fillStyle = '#e8442e';
    roundRect(ctx, 520, 430, 240, 60, 12); ctx.fill();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    roundRect(ctx, 520, 430, 240, 60, 12); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
    ctx.fillText('REMATCH  (R)', 640, 461);
    ctx.fillStyle = '#9d8bb0';
    ctx.font = '15px "Trebuchet MS", sans-serif';
    ctx.fillText('Press R or click REMATCH to fight again', 640, 530);
  }
}
