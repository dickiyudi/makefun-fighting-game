// Ember Clash — particles: drifting embers, hit sparks, ice shards, block sparks, confetti.
// One file, one job: spawn, step and draw every little flying thing.
export function createParticles() {
  return { list: [] };
}

function add(list, p) {
  if (list.length > 420) list.shift();
  list.push(p);
}

/** Slow embers that always drift up through the arena. */
export function spawnEmber(list, x, y) {
  add(list, {
    kind: 'ember', x, y,
    vx: (Math.random() - 0.5) * 0.3,
    vy: -0.4 - Math.random() * 0.7,
    life: 200 + Math.random() * 160,
    maxLife: 360,
    size: 2 + Math.random() * 2.5,
    hue: 20 + Math.random() * 25,
  });
}

/** Fiery burst where a punch or kick lands. */
export function spawnHitSparks(list, x, y, count = 16) {
  for (let i = 0; i < count; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const sp = 2 + Math.random() * 5;
    add(list, {
      kind: 'spark', x, y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1,
      life: 22 + Math.random() * 14, maxLife: 36,
      size: 2 + Math.random() * 3.5, hue: 15 + Math.random() * 30,
    });
  }
}

/** Pale blue ice shards when NIXA is struck. */
export function spawnIceShards(list, x, y, count = 12) {
  for (let i = 0; i < count; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const sp = 1.5 + Math.random() * 4;
    add(list, {
      kind: 'ice', x, y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.5,
      life: 26 + Math.random() * 16, maxLife: 42,
      size: 3 + Math.random() * 4, hue: 200,
      rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
    });
  }
}

/** Electric blue star-burst where a block absorbs a hit. */
export function spawnBlockSparks(list, x, y, count = 14) {
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
    const sp = 2.5 + Math.random() * 2.5;
    add(list, {
      kind: 'block', x, y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      life: 16 + Math.random() * 10, maxLife: 26,
      size: 2.5 + Math.random() * 2, hue: 210,
    });
  }
}

/** Winner confetti: orange embers and gold stars raining down. */
export function spawnConfetti(list, x, y, count = 60) {
  for (let i = 0; i < count; i += 1) {
    add(list, {
      kind: Math.random() < 0.5 ? 'confetti' : 'ember',
      x: x + (Math.random() - 0.5) * 500, y: y + (Math.random() - 0.5) * 40,
      vx: (Math.random() - 0.5) * 1.6, vy: 1 + Math.random() * 2.2,
      life: 120 + Math.random() * 120, maxLife: 240,
      size: 3 + Math.random() * 4,
      hue: [20, 35, 48, 200][Math.floor(Math.random() * 4)],
      rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.2,
    });
  }
}

/** Spinning gold stars above a KO'd fighter. */
export function spawnKoStars(list, x, y) {
  for (let i = 0; i < 5; i += 1) {
    add(list, {
      kind: 'star', x, y, vx: 0, vy: 0,
      life: 200, maxLife: 200,
      size: 6, hue: 48,
      angle: (i / 5) * Math.PI * 2,
    });
  }
}

export function stepParticles(list) {
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const p = list[i];
    p.life -= 1;
    if (p.life <= 0) { list.splice(i, 1); continue; }
    p.x += p.vx;
    p.y += p.vy;
    if (p.kind === 'spark' || p.kind === 'ice') p.vy += 0.12;
    if (p.kind === 'confetti') { p.vy += 0.02; p.rot += p.vr; }
    if (p.kind === 'star') p.angle += 0.06;
    if (p.kind === 'ember') p.x += Math.sin(p.life * 0.05) * 0.2;
  }
}

function drawStar(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(a) * rr;
    const py = y + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

export function drawParticles(ctx, list) {
  for (const p of list) {
    const alpha = Math.max(0, Math.min(1, p.life / (p.maxLife * 0.5)));
    if (p.kind === 'ember') {
      ctx.fillStyle = `hsla(${p.hue}, 95%, 60%, ${alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'spark') {
      ctx.fillStyle = `hsla(${p.hue}, 100%, 62%, ${alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * alpha + 0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'ice') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot || 0);
      ctx.fillStyle = `rgba(190,235,255,${alpha})`;
      ctx.fillRect(-p.size / 2, -p.size / 6, p.size, p.size / 3);
      ctx.restore();
    } else if (p.kind === 'block') {
      ctx.strokeStyle = `hsla(${p.hue}, 100%, 75%, ${alpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p.x - p.size * 2, p.y);
      ctx.lineTo(p.x + p.size * 2, p.y);
      ctx.moveTo(p.x, p.y - p.size * 2);
      ctx.lineTo(p.x, p.y + p.size * 2);
      ctx.stroke();
    } else if (p.kind === 'confetti') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot || 0);
      ctx.fillStyle = `hsla(${p.hue}, 95%, 60%, ${alpha})`;
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      ctx.restore();
    } else if (p.kind === 'star') {
      const sx = p.x + Math.cos(p.angle) * 46;
      const sy = p.y + Math.sin(p.angle) * 14 - 40;
      ctx.fillStyle = `rgba(255,210,62,${Math.min(1, p.life / 60)})`;
      drawStar(ctx, sx, sy, p.size);
    }
  }
}
