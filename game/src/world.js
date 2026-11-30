// Ember Clash v3 — the fight itself: movement, attacks, blocks, the special
// meter and its fireball / ice blast, projectiles, combos, the 60-second
// timer, hit-stop, screen shake and the best-of-3 round flow.
// The renderer only reads this state; it never changes it.
import {
  ARENA_LEFT, ARENA_RIGHT, COMBO_WINDOW, GRAVITY, GROUND_Y, HIT_STOP_SECONDS,
  JUMP_VELOCITY, ROUNDS_TO_WIN, ROUND_TIME, WALK_SPEED,
} from './config.js';
import { bodyRect, createFighter, rectsOverlap } from './fighters.js';
import { PLAYER_KEYS } from './input.js';

const START_X = [380, 820];

/** A fresh match state, on the title screen, fighters posed at their marks. */
export function createWorld(seed) {
  const world = {
    seed,
    time: 0,
    screen: 'title',
    round: 1,
    roundWinner: null,
    matchWinner: null,
    timer: ROUND_TIME,
    introTimer: 0,
    koTimer: 0,
    hitStop: 0,
    shake: 0,
    flash: null,
    emberTimer: 0,
    projectiles: [],
    fighters: [
      createFighter('roka', START_X[0], 1),
      createFighter('nixa', START_X[1], -1),
    ],
  };
  for (const fighter of world.fighters) fighter.y = GROUND_Y - fighter.height;
  return world;
}

/** Put both fighters back on their marks with full health and empty meters. */
function resetFighters(world) {
  world.fighters[0] = createFighter('roka', START_X[0], 1);
  world.fighters[1] = createFighter('nixa', START_X[1], -1);
  for (const fighter of world.fighters) fighter.y = GROUND_Y - fighter.height;
  world.projectiles.length = 0;
}

/** Back to the title screen, wins cleared. */
export function toTitle(world) {
  world.screen = 'title';
  world.round = 1;
  world.roundWinner = null;
  world.matchWinner = null;
  world.timer = ROUND_TIME;
  world.projectiles.length = 0;
  world.flash = null;
  resetFighters(world);
  world.fighters[0].wins = 0;
  world.fighters[1].wins = 0;
}

/** Start a fresh best-of-3 match and open round 1 with its intro. */
export function startMatch(world) {
  world.fighters[0].wins = 0;
  world.fighters[1].wins = 0;
  world.round = 1;
  world.matchWinner = null;
  startRound(world);
}

/** Open the current round: fresh fighters, full timer, intro banner. */
export function startRound(world) {
  const wins = [world.fighters[0].wins, world.fighters[1].wins];
  resetFighters(world);
  world.fighters[0].wins = wins[0];
  world.fighters[1].wins = wins[1];
  world.timer = ROUND_TIME;
  world.introTimer = 0;
  world.koTimer = 0;
  world.roundWinner = null;
  world.screen = 'intro';
}

/** The contact point between attacker and defender, for sparks and numbers. */
function contactPoint(attacker, defender) {
  const x = attacker.facing > 0
    ? Math.min(attacker.x + attacker.width + 30, defender.x + defender.width / 2)
    : Math.max(attacker.x - 30, defender.x + defender.width / 2);
  return { x, y: defender.y + 58 };
}

/** Land one hit: block, damage, meter, combo, sparks, hit-stop and shake. */
function resolveHit(world, attacker, defender, move, audio, fx) {
  const point = contactPoint(attacker, defender);
  const facingAttacker = defender.facing === (attacker.x < defender.x ? -1 : 1);
  if (defender.blocking && defender.onGround && facingAttacker) {
    fx.blockSpark(point.x, point.y);
    audio.play('block');
    defender.vx = attacker.facing * 130;
    attacker.vx = -attacker.facing * 40;
    world.shake = Math.max(world.shake, 3);
    return;
  }
  defender.hp = Math.max(0, defender.hp - move.damage);
  defender.flashTimer = 0.14;
  defender.hitTimer = 0.28;
  defender.attack = null;
  defender.vx = attacker.facing * move.knock;
  defender.slowTimer = Math.max(defender.slowTimer, 0);
  attacker.meter = Math.min(100, attacker.meter + move.meter);
  if (attacker.comboTimer > 0) attacker.combo += 1;
  else attacker.combo = 1;
  attacker.comboTimer = COMBO_WINDOW;
  const color = move === attacker.def.punch ? '#ffd23e' : '#ff8a2a';
  fx.damageNumber(point.x, point.y, `-${move.damage}`, color);
  fx.burst(point.x, point.y, attacker.def.color, 16, 320, 0.5);
  fx.burst(point.x, point.y, '#ffffff', 6, 200, 0.3);
  audio.play(move === attacker.def.punch ? 'punch' : 'kick');
  world.hitStop = HIT_STOP_SECONDS;
  world.shake = 9;
  if (defender.hp <= 0) {
    defender.state = 'ko';
    defender.vy = 0;
    endRound(world, attacker, audio);
  }
}

/** Fire the special: full meter becomes a projectile crossing the screen. */
function trySpecial(world, fighter, audio, fx) {
  if (fighter.meter < 100 || fighter.attack || fighter.state === 'ko') return false;
  const spec = fighter.def.special;
  fighter.meter = 0;
  const muzzleX = fighter.facing > 0 ? fighter.x + fighter.width : fighter.x - 44;
  world.projectiles.push({
    kind: spec.kind,
    owner: fighter,
    x: muzzleX,
    y: fighter.y + 62,
    vx: fighter.facing * spec.speed,
    damage: spec.damage,
    slow: spec.slow,
    color: spec.color,
    radius: spec.kind === 'fireball' ? 22 : 18,
    life: 2.2,
  });
  world.flash = { color: spec.color, timer: 0.22 };
  fx.burst(muzzleX, fighter.y + 62, spec.color, 18, 300, 0.5);
  audio.play(spec.kind === 'fireball' ? 'fireball' : 'iceblast');
  return true;
}

/** Begin an attack of the given kind if the fighter is free to act. */
function tryAttack(fighter, kind, audio) {
  if (fighter.attack || fighter.state === 'ko' || !fighter.onGround) return;
  const move = kind === 'punch' ? fighter.def.punch : fighter.def.kick;
  fighter.attack = { kind, move, timer: 0, hasHit: false };
  fighter.state = 'attack';
  fighter.vx = 0;
  void audio;
}

/** One fighter's step: movement, jump, block, attacks and gravity. */
function updateFighter(world, fighter, opponent, input, keys, audio, fx, dt) {
  if (fighter.state === 'ko') return;
  if (fighter.flashTimer > 0) fighter.flashTimer -= dt;
  if (fighter.hitTimer > 0) {
    fighter.hitTimer -= dt;
    fighter.x += fighter.vx * dt;
    fighter.vx *= 0.86;
    fighter.x = Math.max(ARENA_LEFT, Math.min(ARENA_RIGHT - fighter.width, fighter.x));
    return;
  }
  if (fighter.slowTimer > 0) fighter.slowTimer -= dt;
  if (fighter.comboTimer > 0) {
    fighter.comboTimer -= dt;
    if (fighter.comboTimer <= 0) fighter.combo = 0;
  }

  const speedMul = fighter.slowTimer > 0 ? 0.55 : 1;
  const moveDir = (input.isHeld(keys.right) ? 1 : 0) - (input.isHeld(keys.left) ? 1 : 0);
  const wantsBlock = input.isHeld(keys.block) && fighter.onGround && !fighter.attack;

  if (fighter.attack) {
    const attack = fighter.attack;
    attack.timer += dt;
    if (!attack.hasHit && attack.timer >= attack.move.startup) {
      attack.hasHit = true;
      const reach = attack.move.range;
      const hitbox = {
        x: fighter.facing > 0 ? fighter.x + fighter.width - 8 : fighter.x - reach + 8,
        y: fighter.y + 26,
        width: reach,
        height: 76,
      };
      if (rectsOverlap(hitbox, bodyRect(opponent))) resolveHit(world, fighter, opponent, attack.move, audio, fx);
    }
    if (attack.timer >= attack.move.duration) {
      fighter.attack = null;
      fighter.state = 'idle';
    }
  } else {
    fighter.blocking = wantsBlock;
    if (wantsBlock) {
      fighter.state = 'block';
      fighter.vx = 0;
    } else {
      fighter.state = moveDir !== 0 ? 'walk' : 'idle';
      fighter.vx = moveDir * WALK_SPEED * speedMul;
      fighter.x += fighter.vx * dt;
      if (moveDir !== 0) fighter.walkPhase += dt * 11;
      if (input.wasPressed(keys.jump) && fighter.onGround) {
        fighter.vy = -JUMP_VELOCITY;
        fighter.onGround = false;
        fighter.state = 'jump';
        audio.play('jump');
      }
      if (input.wasPressed(keys.punch)) tryAttack(fighter, 'punch', audio);
      if (input.wasPressed(keys.kick)) tryAttack(fighter, 'kick', audio);
      if (input.wasPressed(keys.special)) trySpecial(world, fighter, audio, fx);
    }
  }

  if (!fighter.onGround) {
    fighter.vy += GRAVITY * dt;
    fighter.y += fighter.vy * dt;
    if (fighter.y >= GROUND_Y - fighter.height) {
      fighter.y = GROUND_Y - fighter.height;
      fighter.vy = 0;
      fighter.onGround = true;
      if (!fighter.attack) fighter.state = 'idle';
    }
  }
  fighter.x = Math.max(ARENA_LEFT, Math.min(ARENA_RIGHT - fighter.width, fighter.x));
  if (fighter.onGround && !fighter.attack && fighter.hitTimer <= 0) {
    fighter.facing = opponent.x + opponent.width / 2 > fighter.x + fighter.width / 2 ? 1 : -1;
  }
}

/** Keep the fighters from walking through each other. */
function separateFighters(a, b) {
  const overlap = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
  if (overlap <= 0) return;
  const push = overlap / 2 + 1;
  if (a.x < b.x) {
    a.x = Math.max(ARENA_LEFT, a.x - push);
    b.x = Math.min(ARENA_RIGHT - b.width, b.x + push);
  } else {
    a.x = Math.min(ARENA_RIGHT - a.width, a.x + push);
    b.x = Math.max(ARENA_LEFT, b.x - push);
  }
}

/** Move projectiles and resolve their hits. */
function updateProjectiles(world, audio, fx, dt) {
  const [f1, f2] = world.fighters;
  for (let i = world.projectiles.length - 1; i >= 0; i -= 1) {
    const p = world.projectiles[i];
    p.life -= dt;
    p.x += p.vx * dt;
    if (Math.random() < 0.6) {
      fx.burst(p.x, p.y + (Math.random() - 0.5) * 20, p.color, 1, 60, 0.35);
    }
    const target = p.owner === f1 ? f2 : f1;
    const hit = p.x + p.radius > target.x && p.x - p.radius < target.x + target.width
      && p.y > target.y && p.y < target.y + target.height;
    if (hit && target.state !== 'ko') {
      const facingAttacker = target.facing === (p.owner.x < target.x ? -1 : 1);
      if (target.blocking && target.onGround && facingAttacker) {
        fx.blockSpark(p.x, target.y + 60);
        audio.play('block');
      } else {
        target.hp = Math.max(0, target.hp - p.damage);
        target.flashTimer = 0.16;
        target.hitTimer = 0.3;
        target.attack = null;
        target.vx = (p.vx > 0 ? 1 : -1) * 320;
        if (p.slow > 0) target.slowTimer = p.slow;
        fx.damageNumber(target.x + target.width / 2, target.y + 30, `-${p.damage}`, p.color);
        fx.burst(p.x, p.y, p.color, 20, 340, 0.55);
        fx.burst(p.x, p.y, '#ffffff', 8, 220, 0.35);
        audio.play(p.kind === 'fireball' ? 'punch' : 'iceblast');
        world.hitStop = 0.05;
        world.shake = 8;
        if (target.hp <= 0) {
          target.state = 'ko';
          endRound(world, p.owner, audio);
        }
      }
      world.projectiles.splice(i, 1);
      continue;
    }
    if (p.life <= 0 || p.x < -80 || p.x > 1360) world.projectiles.splice(i, 1);
  }
}

/** Close a round: award the win, ring the bell, open the K.O. banner. */
function endRound(world, winner, audio) {
  if (world.screen !== 'fight') return;
  world.screen = 'roundEnd';
  world.roundWinner = winner;
  world.koTimer = 0;
  winner.wins += 1;
  if (winner.wins >= ROUNDS_TO_WIN) world.matchWinner = winner;
  audio.play('bell');
}

/** Advance the world one fixed step. Input edges are consumed here. */
export function updateWorld(world, input, audio, fx, dt) {
  world.time += dt;
  if (world.flash && (world.flash.timer -= dt) <= 0) world.flash = null;
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 34);
  world.emberTimer -= dt;
  if (world.emberTimer <= 0) {
    world.emberTimer = 0.14;
    fx.ember(120 + Math.random() * 1040, GROUND_Y + 6);
  }
  fx.update(dt);

  if (world.hitStop > 0) {
    world.hitStop -= dt;
    return;
  }

  if (world.screen === 'intro') {
    world.introTimer += dt;
    if (world.introTimer >= 1.7) world.screen = 'fight';
    return;
  }
  if (world.screen === 'roundEnd') {
    world.koTimer += dt;
    if (world.koTimer >= 1.9) {
      if (world.matchWinner) world.screen = 'winner';
      else {
        world.round += 1;
        startRound(world);
      }
    }
    return;
  }
  if (world.screen !== 'fight') return;

  world.timer -= dt;
  if (world.timer <= 0) {
    world.timer = 0;
    const [f1, f2] = world.fighters;
    if (f1.hp === f2.hp) {
      startRound(world);
      return;
    }
    endRound(world, f1.hp > f2.hp ? f1 : f2, audio);
    return;
  }

  const [f1, f2] = world.fighters;
  updateFighter(world, f1, f2, input, PLAYER_KEYS.p1, audio, fx, dt);
  updateFighter(world, f2, f1, input, PLAYER_KEYS.p2, audio, fx, dt);
  separateFighters(f1, f2);
  updateProjectiles(world, audio, fx, dt);
}
