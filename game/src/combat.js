// Ember Clash — combat resolution: reach checks, hit sparks and particles.
// Pure hit logic lives here so the match loop stays readable.

import { MOVES } from './config.js';

export class Particles {
  constructor() {
    this.list = [];
  }

  spark(x, y, color, count, speed) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const v = speed * (0.4 + Math.random() * 0.8);
      this.list.push({
        x, y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v - 1.5,
        life: 14 + Math.floor(Math.random() * 10),
        maxLife: 24,
        size: 2 + Math.random() * 3.5,
        color,
      });
    }
  }

  ring(x, y, color) {
    this.list.push({ x, y, vx: 0, vy: 0, life: 12, maxLife: 12, size: 6, color, ring: true });
  }

  update() {
    for (const p of this.list) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.25;
      p.life -= 1;
      if (p.ring) p.size += 5;
    }
    this.list = this.list.filter((p) => p.life > 0 && p.y < 640);
  }
}

// One attacker's active frames against one defender. Returns 'hit' | 'blocked' | 'ko' | null.
export function resolveAttack(attacker, defender, particles, sfx) {
  if (!attacker.attackActive || attacker.hasHitThisSwing) return null;
  if (defender.state === 'ko') return null; // already down; the round is over
  const move = MOVES[attacker.attackName];
  const distance = Math.abs(defender.x - attacker.x);
  const inFront = (defender.x - attacker.x) * attacker.facing > 0;
  const verticalClose = Math.abs(defender.y - attacker.y) < 90;
  if (!inFront || distance > move.range + 34 || !verticalClose) return null;

  attacker.hasHitThisSwing = true;
  const result = defender.takeHit(move, attacker);
  const hitX = attacker.x + attacker.facing * (move.range * 0.62);
  const hitY = attacker.y - (attacker.attackName === 'kick' ? 62 : 88);
  if (result === 'blocked') {
    particles.spark(hitX, hitY, '#9fd8ff', 8, 3.5);
    particles.ring(hitX, hitY, '#7cc4ff');
    if (sfx) sfx.block();
    return 'blocked';
  }
  if (result === 'hit' || result === 'ko') {
    const color = attacker.attackName === 'kick' ? '#ffb02e' : '#ffe66d';
    particles.spark(hitX, hitY, color, attacker.attackName === 'kick' ? 18 : 12, 5);
    particles.ring(hitX, hitY, color);
    if (sfx) {
      if (result === 'ko') sfx.ko();
      else if (attacker.attackName === 'kick') sfx.kick();
      else sfx.punch();
    }
    return result;
  }
  return null;
}
