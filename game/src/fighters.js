// Ember Clash — the two fighters: their bodies, poses and silhouettes.
// ROKA is broad, orange-red, with small flame horns and burning gloves.
// NIXA is slim, blue-white, with a crystal ice crown and a frosty glow.
// Every pose (idle, walk, jump, attack, block, hit, KO) is drawn here from state.
import { FIGHTER_DEFS } from './config.js';

export function createFighter(id, x, facing) {
  const def = FIGHTER_DEFS[id];
  return {
    def,
    x,
    y: 0,
    vx: 0,
    vy: 0,
    facing,
    hp: 100,
    maxHp: 100,
    wins: 0,
    state: 'idle',
    stateTime: 0,
    attackKind: null,
    attackTimer: 0,
    attackHasHit: false,
    onGround: true,
    flash: 0,
    walkPhase: 0,
    width: id === 'roka' ? 62 : 52,
    height: id === 'roka' ? 178 : 186,
  };
}

export function setFighterState(f, state) {
  if (f.state === state) return;
  f.state = state;
  f.stateTime = 0;
}

/** ROKA's flame horns; NIXA's crystal crown. The silhouette difference. */
function drawHeadgear(ctx, f, hx, hy) {
  const def = f.def;
  if (def.id === 'roka') {
    ctx.fillStyle = '#ff7a1a';
    ctx.beginPath();
    ctx.moveTo(hx - 16, hy - 6);
    ctx.quadraticCurveTo(hx - 26, hy - 34, hx - 10, hy - 26);
    ctx.quadraticCurveTo(hx - 12, hy - 12, hx - 6, hy - 8);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hx + 16, hy - 6);
    ctx.quadraticCurveTo(hx + 26, hy - 34, hx + 10, hy - 26);
    ctx.quadraticCurveTo(hx + 12, hy - 12, hx + 6, hy - 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath();
    ctx.moveTo(hx - 4, hy - 14);
    ctx.quadraticCurveTo(hx, hy - 30, hx + 4, hy - 14);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#bfeaff';
    ctx.strokeStyle = '#e8f7ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(hx - 20, hy - 8);
    ctx.lineTo(hx - 14, hy - 30);
    ctx.lineTo(hx - 6, hy - 12);
    ctx.lineTo(hx, hy - 36);
    ctx.lineTo(hx + 6, hy - 12);
    ctx.lineTo(hx + 14, hy - 30);
    ctx.lineTo(hx + 20, hy - 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(hx, hy - 36, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Draw one fighter. Origin is the centre of the feet on the floor. */
export function drawFighter(ctx, f, time) {
  const def = f.def;
  const isRoka = def.id === 'roka';
  const w = f.width;
  const bob = f.state === 'idle' ? Math.sin(time * 0.09 + (isRoka ? 0 : 2)) * 3 : 0;
  const walkSwing = f.state === 'walk' ? Math.sin(f.walkPhase) * 10 : 0;

  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.facing, 1);

  if (f.state === 'ko') {
    // Lying flat on the ground, head toward the enemy.
    ctx.translate(0, -14);
    ctx.rotate(-Math.PI / 2 + 0.12);
    ctx.globalAlpha = 0.95;
  } else if (f.state === 'hit') {
    ctx.translate(-f.facing * 0, 0);
    ctx.rotate(0.06);
  }

  const bodyTop = -f.height + bob;
  const hipY = -72 + bob;
  const shoulderY = bodyTop + 34;
  const headY = bodyTop + 8;

  // Aura: ember glow for ROKA, frost glow for NIXA.
  const aura = ctx.createRadialGradient(0, -90, 10, 0, -90, 110);
  aura.addColorStop(0, isRoka ? 'rgba(255,110,20,0.30)' : 'rgba(80,190,255,0.30)');
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.fillRect(-110, -210, 220, 220);

  // Legs.
  const legSpread = isRoka ? 16 : 11;
  const legSwing = f.state === 'walk' ? walkSwing : (f.state === 'jump' ? 12 : 4);
  ctx.fillStyle = def.pants;
  ctx.fillRect(-legSpread - 7, hipY, 15, 72 - legSwing * 0.3);
  ctx.fillRect(legSpread - 8, hipY, 15, 72 + legSwing * 0.3);
  // Boots.
  ctx.fillStyle = isRoka ? '#3a1206' : '#0a2438';
  ctx.fillRect(-legSpread - 9, -6 - legSwing * 0.3, 20, 8);
  ctx.fillRect(legSpread - 10, -6 + legSwing * 0.3, 20, 8);

  // Torso: ROKA broad and barrel-chested, NIXA slim with a sash.
  ctx.fillStyle = def.body;
  ctx.beginPath();
  const chestW = isRoka ? w / 2 + 8 : w / 2 - 2;
  ctx.moveTo(-chestW, hipY);
  ctx.lineTo(-chestW - 2, shoulderY + 6);
  ctx.quadraticCurveTo(0, shoulderY - 8, chestW + 2, shoulderY + 6);
  ctx.lineTo(chestW, hipY);
  ctx.closePath();
  ctx.fill();
  // Belly shading.
  ctx.fillStyle = def.bodyDark;
  ctx.fillRect(-chestW + 4, hipY - 14, chestW * 2 - 8, 8);
  if (!isRoka) {
    // Frost sash across the chest.
    ctx.strokeStyle = '#dff4ff';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-chestW, shoulderY + 22);
    ctx.lineTo(chestW, shoulderY + 2);
    ctx.stroke();
  } else {
    // Ember belt buckle.
    ctx.fillStyle = '#ffd23e';
    ctx.fillRect(-8, hipY - 16, 16, 10);
  }

  // Back arm (simple, behind torso).
  ctx.fillStyle = def.skin;
  ctx.fillRect(-chestW - 4, shoulderY + 10, 12, 44);

  // Head.
  ctx.fillStyle = def.skin;
  ctx.beginPath();
  ctx.arc(2, headY, isRoka ? 21 : 18, 0, Math.PI * 2);
  ctx.fill();
  // Headband / hair.
  ctx.fillStyle = isRoka ? '#7a1e00' : '#eaf7ff';
  ctx.fillRect(-19, headY - 20, 42, 9);
  // Eyes: determined, facing forward.
  ctx.fillStyle = '#1a0d05';
  ctx.fillRect(8, headY - 6, 5, 7);
  ctx.fillRect(18, headY - 6, 4, 7);
  if (f.state === 'hit' || f.state === 'ko') {
    // Dizzy X eyes.
    ctx.strokeStyle = '#1a0d05';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(6, headY - 9); ctx.lineTo(15, headY + 1);
    ctx.moveTo(15, headY - 9); ctx.lineTo(6, headY + 1);
    ctx.stroke();
  }
  drawHeadgear(ctx, f, 2, headY - 14);

  // Front arm + glove: the pose changes everything.
  const armY = shoulderY + 12;
  if (f.state === 'attack') {
    const ext = f.attackKind === 'kick' ? 0 : 1;
    if (ext) {
      // Punch: arm fully extended forward, burning glove.
      const reach = f.attackKind === 'punch' ? 52 : 46;
      ctx.strokeStyle = def.skin;
      ctx.lineWidth = 13;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(6, armY);
      ctx.lineTo(6 + reach, armY - 4);
      ctx.stroke();
      ctx.fillStyle = def.glove;
      ctx.beginPath();
      ctx.arc(6 + reach + 12, armY - 4, 15, 0, Math.PI * 2);
      ctx.fill();
      if (isRoka) {
        ctx.fillStyle = 'rgba(255,190,60,0.85)';
        ctx.beginPath();
        ctx.arc(6 + reach + 12, armY - 4, 19, 0, Math.PI * 2);
        ctx.globalAlpha = 0.35;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
  } else if (f.state === 'block') {
    // Both forearms up in front, guarding the face.
    ctx.strokeStyle = def.skin;
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(4, armY);
    ctx.lineTo(26, armY - 26);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-2, armY + 8);
    ctx.lineTo(20, armY - 14);
    ctx.stroke();
    ctx.fillStyle = def.glove;
    ctx.beginPath();
    ctx.arc(26, armY - 26, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(20, armY - 14, 11, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Guard pose: front fist up near the chin.
    const guardBob = f.state === 'idle' ? Math.sin(time * 0.09) * 2 : 0;
    ctx.strokeStyle = def.skin;
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(6, armY);
    ctx.lineTo(24, armY - 18 + guardBob);
    ctx.stroke();
    ctx.fillStyle = def.glove;
    ctx.beginPath();
    ctx.arc(26, armY - 20 + guardBob, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  // Kick leg: extended forward while kicking.
  if (f.state === 'attack' && f.attackKind === 'kick') {
    ctx.strokeStyle = def.pants;
    ctx.lineWidth = 15;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(4, hipY + 6);
    ctx.lineTo(58, hipY - 22);
    ctx.stroke();
    ctx.fillStyle = isRoka ? '#3a1206' : '#0a2438';
    ctx.fillRect(56, hipY - 30, 20, 12);
  }

  // Hit flash: a white sheet over the body itself, never a floating blob.
  if (f.flash > 0) {
    ctx.globalAlpha = Math.min(0.45, f.flash / 14);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-26, -168, 56, 152, 20);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}
