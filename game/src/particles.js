// Ember Clash v3 — hit sparks, embers, block flashes and the floating
// damage numbers. One small system owns every short-lived visual effect so
// the world only has to ask for a burst, a spark or a number. Sparks fade
// by life; numbers rise for 0.9 s and then fade out.
export function createParticles() {
  const sparks = [];
  const floats = [];

  function burst(x, y, color, count, speed, life) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const power = speed * (0.35 + Math.random() * 0.65);
      sparks.push({
        x, y,
        vx: Math.cos(angle) * power,
        vy: Math.sin(angle) * power - speed * 0.25,
        life: life * (0.6 + Math.random() * 0.6),
        maxLife: life,
        size: 2 + Math.random() * 4,
        color,
        gravity: 500,
      });
    }
  }

  return {
    sparks,
    floats,
    /** A spray of coloured sparks at a hit point. */
    burst,
    /** One rising ember from the lava, for the arena's ambient drift. */
    ember(x, y) {
      sparks.push({
        x, y,
        vx: (Math.random() - 0.5) * 22,
        vy: -34 - Math.random() * 42,
        life: 2.4 + Math.random() * 1.6,
        maxLife: 4,
        size: 2 + Math.random() * 2.5,
        color: Math.random() < 0.7 ? '#ff9a2a' : '#ffd23e',
        gravity: -12,
      });
    },
    /** The pale-blue star flash and sparks of a successful block. */
    blockSpark(x, y) {
      burst(x, y, '#bfe9ff', 14, 260, 0.45);
      burst(x, y, '#ffffff', 6, 160, 0.3);
    },
    /** A damage number that rises and fades above the point it was dealt. */
    damageNumber(x, y, text, color) {
      floats.push({ x, y, text, color, life: 0.9, maxLife: 0.9 });
    },
    /** Advance every spark and floating number by `dt` seconds. */
    update(dt) {
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const p = sparks[i];
        p.life -= dt;
        if (p.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      for (let i = floats.length - 1; i >= 0; i -= 1) {
        const f = floats[i];
        f.life -= dt;
        f.y -= 66 * dt;
        if (f.life <= 0) floats.splice(i, 1);
      }
    },
    /** Paint sparks, then the floating numbers, on top of the fighters. */
    draw(ctx) {
      for (const p of sparks) {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      for (const f of floats) {
        const alpha = Math.max(0, f.life / f.maxLife);
        ctx.globalAlpha = alpha;
        ctx.font = '900 30px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 5;
        ctx.strokeStyle = 'rgba(0,0,0,0.75)';
        ctx.strokeText(f.text, f.x, f.y);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
      }
      ctx.globalAlpha = 1;
    },
    /** Empty both lists (a fresh round starts clean). */
    clear() {
      sparks.length = 0;
      floats.length = 0;
    },
  };
}
