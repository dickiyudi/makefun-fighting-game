// Ember Clash — the rules: match flow, physics, combat, rounds, best-of-3.
// One file, one job: the whole game state and one fixed 1/60s step that moves it.
import {
  ARENA_LEFT, ARENA_RIGHT, FLOOR_Y, GRAVITY, WALK_SPEED, JUMP_SPEED,
  ROUND_TIME, ROUNDS_TO_WIN, PUNCH, KICK, BLOCK_PUSHBACK, HIT_PUSHBACK,
  HIT_STOP_MS, SHAKE_HARD, SHAKE_SOFT,
  ANNOUNCE_ROUND_SECONDS, ANNOUNCE_FIGHT_SECONDS, BETWEEN_ROUNDS_SECONDS,
  WINNER_HOLD_SECONDS,
} from './config.js';
import { createFighter, setFighterState } from './fighters.js';
import {
  createParticles, spawnEmber, spawnHitSparks, spawnIceShards,
  spawnBlockSparks, spawnConfetti, spawnKoStars, stepParticles,
} from './particles.js';
import { playPunch, playKick, playBlock, playKo, playBell, playTick, playJump, playWin } from './audio.js';

export const STEP = 1 / 60;

export function createWorld() {
  const world = {
    phase: 'title',
    phaseTime: 0,
    round: 1,
    timer: ROUND_TIME,
    time: 0,
    hitStop: 0,
    shake: 0,
    shakeX: 0,
    shakeY: 0,
    winner: null,
    roundWinner: null,
    announcement: '',
    particles: createParticles(),
    fighters: [
      createFighter('roka', 420, 1),
      createFighter('nixa', 860, -1),
    ],
    lastTickSecond: -1,
    koStarsSpawned: false,
    confettiSpawned: false,
  };
  world.fighters[0].y = FLOOR_Y;
  world.fighters[1].y = FLOOR_Y;
  return world;
}

function placeFighters(world) {
  const [a, b] = world.fighters;
  a.x = 420; b.x = 860;
  a.y = FLOOR_Y; b.y = FLOOR_Y;
  a.vx = 0; b.vx = 0;
  a.vy = 0; b.vy = 0;
  a.hp = 100; b.hp = 100;
  a.facing = 1; b.facing = -1;
  a.attackKind = null; b.attackKind = null;
  a.attackTimer = 0; b.attackTimer = 0;
  a.attackHasHit = false; b.attackHasHit = false;
  a.flash = 0; b.flash = 0;
  setFighterState(a, 'idle');
  setFighterState(b, 'idle');
  world.koStarsSpawned = false;
}

export function startMatch(world) {
  world.fighters[0].wins = 0;
  world.fighters[1].wins = 0;
  world.round = 1;
  world.winner = null;
  world.confettiSpawned = false;
  startRound(world);
}

export function startRound(world) {
  placeFighters(world);
  world.timer = ROUND_TIME;
  world.phase = 'announce';
  world.phaseTime = 0;
  world.announcement = `ROUND ${world.round}`;
  world.roundWinner = null;
  world.lastTickSecond = -1;
  playBell();
}

/** End the current round: award it, then move to the next round or the winner screen. */
function endRound(world, winner) {
  world.roundWinner = winner;
  if (winner) winner.wins += 1;
  if (winner && winner.wins >= ROUNDS_TO_WIN) {
    world.winner = winner;
    world.phase = 'winner';
    world.phaseTime = 0;
    world.announcement = `${winner.def.name} WINS!`;
    playKo();
    playWin();
    return;
  }
  world.phase = 'between';
  world.phaseTime = 0;
  world.announcement = winner ? `${winner.def.name} TAKES ROUND ${world.round}` : 'DRAW!';
  playKo();
}

function startAttack(f, kind) {
  f.attackKind = kind;
  const move = kind === 'punch' ? PUNCH : KICK;
  f.attackTimer = move.startup + move.active + move.recover;
  f.attackHasHit = false;
  f.vx = f.facing * move.lunge * 0.6;
  setFighterState(f, 'attack');
}

function resolveAttack(world, attacker, defender) {
  const move = attacker.attackKind === 'punch' ? PUNCH : KICK;
  const dx = defender.x - attacker.x;
  const facingSign = Math.sign(dx) || attacker.facing;
  const inRange = Math.abs(dx) < move.range + defender.width / 2 && Math.abs(defender.y - attacker.y) < 130;
  const facingRight = facingSign === attacker.facing;
  if (!inRange || !facingRight) return;
  attacker.attackHasHit = true;
  const hitX = attacker.x + attacker.facing * (move.range * 0.6);
  const hitY = attacker.y - 110;
  const defenderBlocking = defender.state === 'block' && defender.facing === -facingSign;
  if (defenderBlocking) {
    spawnBlockSparks(world.particles.list, hitX, hitY);
    defender.x += facingSign * BLOCK_PUSHBACK;
    world.shake = Math.max(world.shake, SHAKE_SOFT);
    playBlock();
    return;
  }
  defender.hp = Math.max(0, defender.hp - move.damage);
  defender.flash = 10;
  defender.x += facingSign * HIT_PUSHBACK;
  setFighterState(defender, 'hit');
  defender.stateTime = 0;
  spawnHitSparks(world.particles.list, hitX, hitY, move.damage > 10 ? 22 : 14);
  if (defender.def.id === 'nixa') spawnIceShards(world.particles.list, hitX, hitY);
  world.hitStop = HIT_STOP_MS / 1000;
  world.shake = Math.max(world.shake, move.damage > 10 ? SHAKE_HARD : SHAKE_SOFT);
  if (move.damage > 10) playKick(); else playPunch();
  if (defender.hp <= 0) {
    setFighterState(defender, 'ko');
    spawnKoStars(world.particles.list, defender.x, defender.y);
    world.koStarsSpawned = true;
    world.shake = SHAKE_HARD + 4;
    endRound(world, attacker);
  }
}

function stepFighter(world, f, foe, input) {
  f.stateTime += STEP;
  if (f.flash > 0) f.flash -= 1;

  // Attacking: run the attack clock, land the hit in the active window.
  if (f.state === 'attack') {
    f.attackTimer -= 1;
    const move = f.attackKind === 'punch' ? PUNCH : KICK;
    const elapsed = move.startup + move.active + move.recover - f.attackTimer;
    if (!f.attackHasHit && elapsed >= move.startup && elapsed < move.startup + move.active) {
      resolveAttack(world, f, foe);
    }
    if (f.attackTimer <= 0) {
      f.attackKind = null;
      setFighterState(f, 'idle');
    }
    f.vx *= 0.85;
  } else if (f.state === 'hit') {
    // Staggered: brief lockout, then back to idle.
    f.vx *= 0.8;
    if (f.stateTime > 0.32) setFighterState(f, 'idle');
  } else if (f.state === 'ko') {
    f.vx = 0;
  } else {
    // Free: walk, jump, block, or start an attack.
    let moveDir = 0;
    if (input.left) moveDir -= 1;
    if (input.right) moveDir += 1;
    if (moveDir !== 0 && !input.block) {
      f.vx = moveDir * WALK_SPEED;
      if (f.onGround) setFighterState(f, 'walk');
      f.walkPhase += 0.35;
    } else {
      f.vx = 0;
      if (f.onGround && f.state !== 'block') setFighterState(f, 'idle');
    }
    if (input.block && f.onGround) {
      setFighterState(f, 'block');
      f.vx = 0;
    } else if (f.state === 'block' && !input.block) {
      setFighterState(f, 'idle');
    }
    if (input.jump && f.onGround) {
      f.vy = -JUMP_SPEED;
      f.onGround = false;
      setFighterState(f, 'jump');
      playJump();
    }
    if (input.punch && f.onGround) startAttack(f, 'punch');
    else if (input.kick && f.onGround) startAttack(f, 'kick');
  }

  // Face the foe whenever free on the ground.
  if (f.onGround && f.state !== 'attack' && f.state !== 'hit' && f.state !== 'ko') {
    f.facing = foe.x >= f.x ? 1 : -1;
  }

  // Gravity and floor.
  f.vy += GRAVITY;
  f.x += f.vx;
  f.y += f.vy;
  if (f.y >= FLOOR_Y) {
    f.y = FLOOR_Y;
    f.vy = 0;
    if (!f.onGround) {
      f.onGround = true;
      if (f.state === 'jump') setFighterState(f, 'idle');
    }
  }
  // Stay inside the arena.
  f.x = Math.max(ARENA_LEFT + f.width / 2, Math.min(ARENA_RIGHT - f.width / 2, f.x));
}

function separateFighters(world) {
  const [a, b] = world.fighters;
  const minGap = 58;
  const dx = b.x - a.x;
  if (Math.abs(dx) < minGap && Math.abs(a.y - b.y) < 120) {
    const push = (minGap - Math.abs(dx)) / 2;
    const sign = dx >= 0 ? 1 : -1;
    a.x = Math.max(ARENA_LEFT + a.width / 2, a.x - push * sign);
    b.x = Math.min(ARENA_RIGHT - b.width / 2, b.x + push * sign);
  }
}

/** One fixed step of the whole match. Inputs are {left,right,jump,block,punch,kick}. */
export function stepWorld(world, input1, input2) {
  world.time += 1;
  stepParticles(world.particles.list);
  // Ambient embers drift up through the arena.
  if (world.time % 9 === 0) {
    spawnEmber(world.particles.list, ARENA_LEFT + Math.random() * (ARENA_RIGHT - ARENA_LEFT), FLOOR_Y + 60);
  }
  if (world.shake > 0) {
    world.shake *= 0.88;
    if (world.shake < 0.3) world.shake = 0;
    world.shakeX = (Math.random() - 0.5) * world.shake;
    world.shakeY = (Math.random() - 0.5) * world.shake;
  }

  if (world.phase === 'announce') {
    world.phaseTime += STEP;
    if (world.phaseTime >= ANNOUNCE_ROUND_SECONDS) {
      world.announcement = 'FIGHT!';
    }
    if (world.phaseTime >= ANNOUNCE_ROUND_SECONDS + ANNOUNCE_FIGHT_SECONDS) {
      world.phase = 'fight';
      world.phaseTime = 0;
      world.announcement = '';
    }
    return;
  }

  if (world.phase === 'between') {
    world.phaseTime += STEP;
    if (world.phaseTime >= BETWEEN_ROUNDS_SECONDS) {
      world.round += 1;
      startRound(world);
    }
    return;
  }

  if (world.phase === 'winner') {
    world.phaseTime += STEP;
    if (!world.confettiSpawned) {
      world.confettiSpawned = true;
      spawnConfetti(world.particles.list, 640, 120, 90);
    } else if (world.time % 45 === 0 && world.phaseTime < 6) {
      spawnConfetti(world.particles.list, 640, 100, 24);
    }
    return;
  }

  if (world.phase !== 'fight') return;

  // Hit-stop freezes the fighters (but not the particles) for a beat.
  if (world.hitStop > 0) {
    world.hitStop -= STEP;
    return;
  }

  // Round timer.
  world.timer -= STEP;
  const whole = Math.ceil(world.timer);
  if (whole <= 5 && whole !== world.lastTickSecond && whole > 0) {
    world.lastTickSecond = whole;
    playTick();
  }
  if (world.timer <= 0) {
    world.timer = 0;
    const [a, b] = world.fighters;
    if (a.hp === b.hp) endRound(world, null);
    else endRound(world, a.hp > b.hp ? a : b);
    return;
  }

  stepFighter(world, world.fighters[0], world.fighters[1], input1);
  stepFighter(world, world.fighters[1], world.fighters[0], input2);
  separateFighters(world);
}
