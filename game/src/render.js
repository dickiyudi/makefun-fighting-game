// Ember Clash v3 — everything the player sees, painted on one canvas.
// The arena, the two distinct fighters, projectiles, sparks, the HUD with
// health, timer, round pips and special meters, and the title, intro, K.O.
// and winner screens. The renderer reads world state and changes nothing.
import { GROUND_Y, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { drawArena } from './arena.js';

function text(ctx, str, x, y, font, fill, align = 'center', stroke = 'rgba(0,0,0,0.8)', lineWidth = 6) {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (stroke) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = stroke;
    ctx.strokeText(str, x, y);
  }
  ctx.fillStyle = fill;
  ctx.fillText(str, x, y);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Draw one fighter from its state: idle bob, walk, jump, attack, block, hit, KO. */
export function drawFighter(ctx, fighter, time) {
  const def = fighter.def;
  const cx = fighter.x + fighter.width / 2;
  const feet = fighter.y + fighter.height;
  const bob = fighter.onGround && !fighter.attack && fighter.state !== 'ko'
    ? Math.sin(time * 3 + (fighter.id === 'nixa' ? 1.4 : 0)) * 2.5 : 0;
  const lean = fighter.state === 'hit' || fighter.hitTimer > 0 ? -0.16 * fighter.facing : 0;

  // Ground shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(cx, GROUND_Y + 8, fighter.width * 0.62, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  if (fighter.state === 'ko') {
    // Fallen flat on the floor: the upright body squashed low, centred on
    // the fighter's feet, with X eyes drawn by the head code.
    ctx.translate(cx, GROUND_Y + 2);
    ctx.scale(1, 0.36);
    ctx.translate(-fighter.width / 2, -fighter.height);
  } else {
    ctx.translate(cx, feet + bob);
    ctx.rotate(lean);
    ctx.scale(fighter.facing, 1);
    ctx.translate(-fighter.width / 2, -fighter.height);
  }
  const w = fighter.width;
  const h = fighter.height;
  const isRoka = fighter.id === 'roka';
  const legSwing = fighter.state === 'walk' ? Math.sin(fighter.walkPhase) * 10 : 0;
  const airTuck = fighter.onGround ? 0 : 14;

  // Legs.
  ctx.fillStyle = def.dark;
  if (isRoka) {
    ctx.fillRect(w * 0.22 + legSwing * 0.4, h - 46, 18, 46 - airTuck);
    ctx.fillRect(w * 0.58 - legSwing * 0.4, h - 46, 18, 46 - airTuck);
    ctx.fillStyle = '#2c1a12';
    ctx.fillRect(w * 0.2 + legSwing * 0.4, h - 10, 22, 10);
    ctx.fillRect(w * 0.56 - legSwing * 0.4, h - 10, 22, 10);
  } else {
    ctx.fillRect(w * 0.3 + legSwing * 0.4, h - 52, 11, 52 - airTuck);
    ctx.fillRect(w * 0.56 - legSwing * 0.4, h - 52, 11, 52 - airTuck);
    ctx.fillStyle = '#dfe9f5';
    ctx.fillRect(w * 0.28 + legSwing * 0.4, h - 8, 15, 8);
    ctx.fillRect(w * 0.54 - legSwing * 0.4, h - 8, 15, 8);
  }

  // Torso.
  const torso = ctx.createLinearGradient(0, h - 108, 0, h - 40);
  torso.addColorStop(0, def.light);
  torso.addColorStop(0.5, def.color);
  torso.addColorStop(1, def.dark);
  ctx.fillStyle = torso;
  if (isRoka) {
    roundRect(ctx, w * 0.1, h - 112, w * 0.8, 72, 14);
    ctx.fill();
    ctx.fillStyle = '#3a1508';
    ctx.fillRect(w * 0.1, h - 52, w * 0.8, 12);
    ctx.fillStyle = def.accent;
    ctx.fillRect(w * 0.42, h - 52, 14, 12);
  } else {
    roundRect(ctx, w * 0.2, h - 106, w * 0.6, 62, 12);
    ctx.fill();
    ctx.fillStyle = def.accent;
    ctx.fillRect(w * 0.2, h - 58, w * 0.6, 6);
    // Ice scarf trailing behind.
    ctx.fillStyle = def.light;
    ctx.beginPath();
    ctx.moveTo(w * 0.24, h - 100);
    ctx.lineTo(w * 0.02, h - 78 + Math.sin(time * 4) * 4);
    ctx.lineTo(w * 0.24, h - 84);
    ctx.closePath();
    ctx.fill();
  }

  // Head.
  const headY = h - 138;
  ctx.fillStyle = def.skin;
  ctx.beginPath();
  ctx.arc(w * 0.52, headY, isRoka ? 21 : 18, 0, Math.PI * 2);
  ctx.fill();
  // Eyes: glowing, forward-looking.
  ctx.fillStyle = fighter.state === 'ko' ? '#222' : '#ffffff';
  ctx.beginPath();
  ctx.arc(w * 0.6, headY - 2, 4.5, 0, Math.PI * 2);
  ctx.fill();
  if (fighter.state === 'ko') {
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.55, headY - 7);
    ctx.lineTo(w * 0.65, headY + 3);
    ctx.moveTo(w * 0.65, headY - 7);
    ctx.lineTo(w * 0.55, headY + 3);
    ctx.stroke();
  } else {
    ctx.fillStyle = def.id === 'roka' ? '#ffdf3e' : '#0a2a66';
    ctx.beginPath();
    ctx.arc(w * 0.62, headY - 2, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  if (isRoka) {
    // Flame horns and burning hair.
    ctx.fillStyle = '#ffdf3e';
    ctx.beginPath();
    ctx.moveTo(w * 0.34, headY - 14);
    ctx.lineTo(w * 0.26, headY - 42);
    ctx.lineTo(w * 0.46, headY - 22);
    ctx.closePath();
    ctx.moveTo(w * 0.7, headY - 14);
    ctx.lineTo(w * 0.78, headY - 42);
    ctx.lineTo(w * 0.58, headY - 22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ff5a1a';
    ctx.beginPath();
    ctx.moveTo(w * 0.36, headY - 16);
    ctx.quadraticCurveTo(w * 0.3, headY - 34, w * 0.44, headY - 30);
    ctx.quadraticCurveTo(w * 0.52, headY - 20, w * 0.66, headY - 30);
    ctx.quadraticCurveTo(w * 0.72, headY - 18, w * 0.68, headY - 14);
    ctx.closePath();
    ctx.fill();
  } else {
    // Ice crown: three pale spikes.
    ctx.fillStyle = '#dff6ff';
    for (let i = 0; i < 3; i += 1) {
      const sx = w * 0.36 + i * w * 0.16;
      ctx.beginPath();
      ctx.moveTo(sx - 6, headY - 14);
      ctx.lineTo(sx, headY - 38 - (i === 1 ? 8 : 0));
      ctx.lineTo(sx + 6, headY - 14);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#bfe9ff';
    ctx.fillRect(w * 0.34, headY - 16, w * 0.36, 5);
  }

  // Arms: pose depends on the fighter's state.
  const attacking = fighter.attack;
  const punchExt = attacking && attacking.kind === 'punch'
    ? Math.min(1, Math.max(0, (attacking.timer - attacking.move.startup) / 0.08)) : 0;
  const kickExt = attacking && attacking.kind === 'kick'
    ? Math.min(1, Math.max(0, (attacking.timer - attacking.move.startup) / 0.08)) : 0;
  ctx.fillStyle = def.skin;
  if (fighter.blocking) {
    // Both forearms up in front, with a guard glow.
    ctx.fillRect(w * 0.72, h - 108, 12, 52);
    ctx.fillRect(w * 0.82, h - 100, 12, 44);
    ctx.strokeStyle = def.accent;
    ctx.lineWidth = 4;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(w * 0.86, h - 82, 30, -1.2, 1.2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  } else if (attacking && attacking.kind === 'punch') {
    ctx.fillRect(w * 0.62, h - 106, 14, 34);
    ctx.fillRect(w * 0.66, h - 104 + punchExt * 4, 26 + punchExt * 42, 13);
    ctx.fillStyle = def.dark;
    ctx.beginPath();
    ctx.arc(w * 0.94 + punchExt * 42, h - 97 + punchExt * 4, isRoka ? 12 : 9, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillRect(w * 0.62, h - 106, 13, 40);
    ctx.beginPath();
    ctx.arc(w * 0.68, h - 62, isRoka ? 11 : 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Kick leg extended forward.
  if (kickExt > 0) {
    ctx.fillStyle = def.dark;
    ctx.fillRect(w * 0.6, h - 52, 30 + kickExt * 52, 13);
    ctx.fillStyle = '#2c1a12';
    ctx.fillRect(w * 0.88 + kickExt * 52, h - 54, 16, 17);
  }
  // Slow (ice) tint.
  if (fighter.slowTimer > 0) {
    ctx.fillStyle = 'rgba(127,227,255,0.35)';
    ctx.fillRect(0, 0, w, h);
  }
  // Hit flash.
  if (fighter.flashTimer > 0) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();

  // Name tag above the head during a fight.
  if (fighter.state !== 'ko') {
    text(ctx, fighter.name, cx, fighter.y - 14, '900 17px Arial, sans-serif', def.light, 'center', 'rgba(0,0,0,0.85)', 4);
  }
}

/** A fireball or ice blast crossing the screen, with its glow. */
function drawProjectile(ctx, p, time) {
  const glow = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.radius + 16);
  glow.addColorStop(0, p.color);
  glow.addColorStop(0.5, p.kind === 'fireball' ? 'rgba(255,90,26,0.55)' : 'rgba(127,227,255,0.55)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.radius + 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.kind === 'fireball' ? '#ff7a1a' : '#aee9ff';
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.kind === 'fireball' ? '#ffd23e' : '#ffffff';
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.radius * 0.55, 0, Math.PI * 2);
  ctx.fill();
  if (p.kind === 'iceblast') {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      const a = time * 6 + i * 2.1;
      ctx.beginPath();
      ctx.moveTo(p.x + Math.cos(a) * p.radius * 0.4, p.y + Math.sin(a) * p.radius * 0.4);
      ctx.lineTo(p.x + Math.cos(a) * (p.radius + 8), p.y + Math.sin(a) * (p.radius + 8));
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#ffdf3e';
    ctx.beginPath();
    ctx.moveTo(p.x - p.radius * 0.4, p.y - p.radius * 0.5);
    ctx.quadraticCurveTo(p.x, p.y - p.radius * 1.3, p.x + p.radius * 0.4, p.y - p.radius * 0.4);
    ctx.quadraticCurveTo(p.x, p.y - p.radius * 0.2, p.x - p.radius * 0.4, p.y - p.radius * 0.5);
    ctx.fill();
  }
}

/** Health bars, timer, round pips and the special meters. */
function drawHud(ctx, world) {
  const [f1, f2] = world.fighters;
  const barW = 500;
  const barH = 30;
  const y = 26;
  text(ctx, 'ROKA  •  P1', 44, 16, '900 15px Arial, sans-serif', '#ffb347', 'left', null, 0);
  text(ctx, 'P2  •  NIXA', 1236, 16, '900 15px Arial, sans-serif', '#9fdcff', 'right', null, 0);

  function hpBar(x, fighter, flip) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    roundRect(ctx, x, y, barW, barH, 6);
    ctx.fill();
    const frac = Math.max(0, fighter.hp / fighter.maxHp);
    const grad = ctx.createLinearGradient(x, y, x + barW, y);
    if (flip) {
      grad.addColorStop(0, fighter.def.dark);
      grad.addColorStop(1, fighter.def.light);
    } else {
      grad.addColorStop(0, fighter.def.light);
      grad.addColorStop(1, fighter.def.dark);
    }
    ctx.fillStyle = grad;
    const fw = barW * frac;
    if (fw > 2) {
      roundRect(ctx, flip ? x + barW - fw : x, y + 2, fw, barH - 4, 5);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 17px Arial, sans-serif';
    ctx.textAlign = flip ? 'right' : 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(fighter.hp), flip ? x + barW - 10 : x + 10, y + barH / 2 + 1);
  }
  hpBar(44, f1, false);
  hpBar(736, f2, true);

  // Timer in the middle.
  ctx.fillStyle = '#1b1035';
  ctx.strokeStyle = '#ffd23e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(640, 42, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  text(ctx, String(Math.ceil(world.timer)), 640, 43, '900 30px Arial, sans-serif', '#ffffff', 'center', null, 0);

  // Round pips under each bar.
  for (let i = 0; i < 2; i += 1) {
    ctx.fillStyle = i < f1.wins ? '#ffd23e' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(66 + i * 26, 74, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i < f2.wins ? '#8ef1ff' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(1214 - i * 26, 74, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Special meters with a flashing READY when full.
  function meterBar(x, fighter, flip) {
    const label = fighter.def.special.label;
    const ready = fighter.meter >= 100;
    const pulse = ready ? 0.55 + 0.45 * Math.sin(world.time * 10) : 1;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    roundRect(ctx, x, 88, 300, 14, 5);
    ctx.fill();
    const fillW = 300 * (fighter.meter / 100);
    if (fillW > 2) {
      ctx.globalAlpha = pulse;
      ctx.fillStyle = fighter.def.accent;
      roundRect(ctx, flip ? x + 300 - fillW : x, 90, fillW, 10, 4);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.font = '900 13px Arial, sans-serif';
    ctx.textAlign = flip ? 'right' : 'left';
    ctx.fillStyle = ready ? '#ffffff' : 'rgba(255,255,255,0.75)';
    const labelText = ready ? `${label} READY!` : `SPECIAL ${Math.floor(fighter.meter)}%`;
    ctx.fillText(labelText, flip ? x + 300 : x, 118);
    if (ready) {
      ctx.fillStyle = '#ffd23e';
      ctx.font = '900 15px Arial, sans-serif';
      ctx.fillText('★ READY ★', flip ? x + 300 : x, 136);
    }
  }
  meterBar(44, f1, false);
  meterBar(936, f2, true);

  // Combo callouts above the attacker.
  for (const fighter of world.fighters) {
    if (fighter.combo >= 2 && fighter.comboTimer > 0) {
      const cx = fighter.x + fighter.width / 2;
      const scale = 1 + 0.12 * Math.sin(world.time * 14);
      ctx.save();
      ctx.translate(cx, fighter.y - 52);
      ctx.scale(scale, scale);
      text(ctx, `x${fighter.combo} COMBO!`, 0, 0, '900 30px Arial, sans-serif', '#ffd23e');
      ctx.restore();
    }
  }

  // Small control reminder at the bottom.
  ctx.font = '700 13px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fillText('P1: A/D move · W jump · S block · F punch · G kick · H special      P2: ←/→ move · ↑ jump · ↓ block · K punch · L kick · ; special', 640, 706);
}

/** The title screen: big name, both fighters posed, controls, best-of-3. */
function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(10,6,20,0.42)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  text(ctx, 'EMBER CLASH', 640, 108, '900 96px Arial, sans-serif', '#ffb347', 'center', 'rgba(60,10,0,0.9)', 10);
  text(ctx, 'VOLCANO DOJO  •  TWO-PLAYER FIGHT', 640, 168, '900 22px Arial, sans-serif', '#ffffff', 'center', 'rgba(0,0,0,0.8)', 5);
  text(ctx, 'ROKA — Flame Horn', 420, 396, '900 24px Arial, sans-serif', '#ffb347', 'center', 'rgba(0,0,0,0.85)', 5);
  text(ctx, 'NIXA — Ice Crown', 860, 396, '900 24px Arial, sans-serif', '#9fdcff', 'center', 'rgba(0,0,0,0.85)', 5);
  text(ctx, 'Best of 3  —  First to 2 rounds', 640, 448, '900 24px Arial, sans-serif', '#ffd23e', 'center', 'rgba(0,0,0,0.85)', 5);

  // Control cards.
  const cards = [
    { x: 240, title: 'PLAYER 1 — ROKA', lines: ['A / D — Move', 'W — Jump', 'S — Block', 'F — Punch   G — Kick', 'H — FIREBALL (full meter)'] },
    { x: 760, title: 'PLAYER 2 — NIXA', lines: ['← / → — Move', '↑ — Jump', '↓ — Block', 'K — Punch   L — Kick', '; — ICE BLAST (full meter)'] },
  ];
  for (const card of cards) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    roundRect(ctx, card.x, 478, 280, 132, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, card.title, card.x + 140, 500, '900 17px Arial, sans-serif', '#ffffff', 'center', null, 0);
    card.lines.forEach((line, i) => {
      text(ctx, line, card.x + 140, 526 + i * 20, '700 14px Arial, sans-serif', 'rgba(255,255,255,0.85)', 'center', null, 0);
    });
  }
  const blink = 0.6 + 0.4 * Math.sin(world.time * 5);
  ctx.globalAlpha = blink;
  text(ctx, 'PRESS ENTER TO START', 640, 662, '900 30px Arial, sans-serif', '#ffffff', 'center', 'rgba(0,0,0,0.85)', 6);
  ctx.globalAlpha = 1;
}

/** Create the renderer for a canvas fixed at 1280×720. */
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function draw(world, fx) {
    ctx.save();
    if (world.shake > 0) {
      ctx.translate((Math.random() - 0.5) * world.shake, (Math.random() - 0.5) * world.shake);
    }
    drawArena(ctx, world.time);
    for (const p of world.projectiles) drawProjectile(ctx, p, world.time);
    for (const fighter of world.fighters) drawFighter(ctx, fighter, world.time);
    fx.draw(ctx);
    ctx.restore();

    if (world.screen !== 'title') drawHud(ctx, world);

    if (world.screen === 'title') {
      drawTitle(ctx, world);
    } else if (world.screen === 'intro') {
      if (world.introTimer < 0.95) {
        const zoom = 1 + Math.max(0, 0.95 - world.introTimer) * 0.9;
        ctx.save();
        ctx.translate(640, 330);
        ctx.scale(zoom, zoom);
        text(ctx, `ROUND ${world.round}`, 0, 0, '900 84px Arial, sans-serif', '#ffffff');
        ctx.restore();
      } else {
        const pop = 1 + Math.max(0, 0.25 - (world.introTimer - 0.95)) * 1.6;
        ctx.save();
        ctx.translate(640, 330);
        ctx.scale(pop, pop);
        text(ctx, 'FIGHT!', 0, 0, '900 110px Arial, sans-serif', '#ffd23e');
        ctx.restore();
      }
    } else if (world.screen === 'roundEnd') {
      const pop = 1 + Math.max(0, 0.3 - world.koTimer) * 1.2;
      ctx.save();
      ctx.translate(640, 300);
      ctx.scale(pop, pop);
      text(ctx, 'K.O.!', 0, 0, '900 120px Arial, sans-serif', '#ff3b1a');
      ctx.restore();
      if (world.roundWinner) {
        text(ctx, `${world.roundWinner.name} WINS THE ROUND`, 640, 400, '900 34px Arial, sans-serif', '#ffffff');
        text(ctx, `ROKA ${world.fighters[0].wins}  —  ${world.fighters[1].wins} NIXA`, 640, 448, '900 26px Arial, sans-serif', '#ffd23e');
      }
    } else if (world.screen === 'winner' && world.matchWinner) {
      ctx.fillStyle = 'rgba(10,6,20,0.62)';
      ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
      text(ctx, `${world.matchWinner.name} WINS!`, 640, 260, '900 96px Arial, sans-serif', world.matchWinner.def.light);
      text(ctx, 'CHAMPION OF THE EMBER DOJO', 640, 330, '900 26px Arial, sans-serif', '#ffffff');
      text(ctx, `ROKA ${world.fighters[0].wins}  —  ${world.fighters[1].wins} NIXA`, 640, 392, '900 34px Arial, sans-serif', '#ffd23e');
      const blink = 0.6 + 0.4 * Math.sin(world.time * 5);
      ctx.globalAlpha = blink;
      text(ctx, 'PRESS R FOR REMATCH', 640, 470, '900 30px Arial, sans-serif', '#ffffff');
      ctx.globalAlpha = 1;
    }

    // Special flash over the whole frame.
    if (world.flash) {
      ctx.globalAlpha = Math.min(0.4, world.flash.timer * 1.6);
      ctx.fillStyle = world.flash.color;
      ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
      ctx.globalAlpha = 1;
    }
  }

  return { draw };
}
