// Ember Clash — staged screenshot scenes behind ?shot=title|fight|block|ko.
// Each scene sets the world to one exact, readable moment of a real match:
// the title screen, a punch landing, a block absorbing a hit, and the KO winner screen.
// The main loop freezes combat in shot mode and re-bursts the scene's particles,
// so the frame a screenshot catches is always the staged moment.
import { FLOOR_Y } from './config.js';
import { setFighterState } from './fighters.js';
import {
  spawnHitSparks, spawnIceShards, spawnBlockSparks, spawnConfetti, spawnKoStars, spawnEmber,
} from './particles.js';

function placeForFight(world, rokaX, nixaX, rokaHp, nixaHp, timer, round) {
  const [a, b] = world.fighters;
  a.x = rokaX; b.x = nixaX;
  a.y = FLOOR_Y; b.y = FLOOR_Y;
  a.hp = rokaHp; b.hp = nixaHp;
  a.facing = 1; b.facing = -1;
  a.vx = 0; b.vx = 0; a.vy = 0; b.vy = 0;
  world.round = round;
  world.timer = timer;
  world.phase = 'fight';
  world.announcement = '';
  world.hitStop = 0;
  world.shake = 0;
}

/** Set `world` to the named scene. Unknown names fall back to the title. */
export function stageShot(world, name) {
  const [a, b] = world.fighters;
  world.particles.list.length = 0;
  if (name === 'fight') {
    placeForFight(world, 560, 700, 100, 78, 47, 1);
    setFighterState(a, 'attack');
    a.attackKind = 'punch';
    a.attackTimer = 10;
    setFighterState(b, 'hit');
    b.stateTime = 0.1;
    b.flash = 8;
    spawnHitSparks(world.particles.list, 640, FLOOR_Y - 110, 26);
    spawnIceShards(world.particles.list, 640, FLOOR_Y - 110, 12);
    for (let i = 0; i < 8; i += 1) spawnEmber(world.particles.list, 200 + i * 110, FLOOR_Y - 40 - i * 12);
    return 'fight';
  }
  if (name === 'block') {
    placeForFight(world, 570, 700, 100, 94, 38, 2);
    a.wins = 1; b.wins = 0;
    setFighterState(a, 'attack');
    a.attackKind = 'punch';
    a.attackTimer = 8;
    setFighterState(b, 'block');
    spawnBlockSparks(world.particles.list, 660, FLOOR_Y - 105, 16);
    for (let i = 0; i < 8; i += 1) spawnEmber(world.particles.list, 200 + i * 110, FLOOR_Y - 40 - i * 12);
    return 'block';
  }
  if (name === 'ko') {
    placeForFight(world, 400, 780, 62, 0, 12, 2);
    a.wins = 2; b.wins = 0;
    setFighterState(b, 'ko');
    setFighterState(a, 'idle');
    a.facing = 1;
    world.winner = a;
    world.phase = 'winner';
    world.phaseTime = 0;
    world.announcement = 'ROKA WINS!';
    spawnKoStars(world.particles.list, b.x, b.y);
    spawnConfetti(world.particles.list, 640, 120, 70);
    return 'ko';
  }
  // Title (default).
  world.phase = 'title';
  world.announcement = '';
  world.round = 1;
  world.timer = 60;
  a.x = 420; b.x = 860;
  a.y = FLOOR_Y; b.y = FLOOR_Y;
  a.hp = 100; b.hp = 100;
  a.wins = 0; b.wins = 0;
  setFighterState(a, 'idle');
  setFighterState(b, 'idle');
  for (let i = 0; i < 10; i += 1) spawnEmber(world.particles.list, 150 + i * 110, FLOOR_Y - 30 - i * 10);
  return 'title';
}

/** Re-burst a scene's signature particles so a late screenshot still shows them. */
export function refreshShotParticles(world, name) {
  if (name === 'fight') {
    spawnHitSparks(world.particles.list, 640, FLOOR_Y - 110, 6);
    spawnIceShards(world.particles.list, 640, FLOOR_Y - 110, 3);
  } else if (name === 'block') {
    spawnBlockSparks(world.particles.list, 660, FLOOR_Y - 105, 5);
  } else if (name === 'ko') {
    spawnConfetti(world.particles.list, 640, 110, 6);
    spawnKoStars(world.particles.list, world.fighters[1].x, world.fighters[1].y);
  }
}
