// Ember Clash v3 — the four deterministic screenshot scenes behind
// ?shot=title|fight|block|ko (&seed=). Each stages a real match state and
// paints it, so a screenshot is a frame the game itself can reach.
import { GROUND_Y } from './config.js';
import { startMatch } from './world.js';

/** Stage `name` on `world` (title, fight, block or ko) and return its screen. */
export function stageShot(name, world, fx) {
  if (name === 'fight') {
    startMatch(world);
    world.screen = 'fight';
    world.timer = 47;
    const [f1, f2] = world.fighters;
    f1.x = 500;
    f2.x = 690;
    f1.facing = 1;
    f2.facing = -1;
    f1.hp = 100;
    f2.hp = 62;
    f1.meter = 85;
    f2.meter = 100;
    f1.combo = 3;
    f1.comboTimer = 1.0;
    world.projectiles.push({
      kind: 'fireball', owner: f1, x: 640, y: f1.y + 62, vx: 470,
      damage: 18, slow: 0, color: '#ff7a1a', radius: 22, life: 2.2,
    });
    fx.damageNumber(760, 420, '-12', '#ff8a2a');
    fx.damageNumber(700, 380, '-8', '#ffd23e');
    fx.burst(740, 470, '#ff6a1a', 16, 320, 0.5);
    fx.burst(740, 470, '#ffffff', 6, 200, 0.3);
    return 'fight';
  }
  if (name === 'block') {
    startMatch(world);
    world.screen = 'fight';
    world.timer = 52;
    const [f1, f2] = world.fighters;
    f1.x = 520;
    f2.x = 640;
    f1.facing = 1;
    f2.facing = -1;
    f1.hp = 100;
    f2.hp = 96;
    f1.meter = 40;
    f2.meter = 55;
    f2.blocking = true;
    f2.state = 'block';
    f1.attack = { kind: 'punch', move: f1.def.punch, timer: 0.14, hasHit: false };
    f1.state = 'attack';
    fx.blockSpark(660, f2.y + 60);
    fx.burst(660, f2.y + 60, '#bfe9ff', 10, 240, 0.4);
    return 'fight';
  }
  if (name === 'ko') {
    startMatch(world);
    const [f1, f2] = world.fighters;
    f2.hp = 0;
    f2.state = 'ko';
    f2.y = GROUND_Y - f2.height;
    f1.wins = 1;
    world.roundWinner = f1;
    world.timer = 12;
    world.koTimer = 0.55;
    world.screen = 'roundEnd';
    fx.burst(760, 480, '#ff6a1a', 22, 360, 0.6);
    fx.burst(760, 480, '#ffd23e', 10, 260, 0.5);
    fx.damageNumber(760, 400, '-12', '#ff8a2a');
    return 'roundEnd';
  }
  // title (and anything unknown): a fresh match posed on the title screen.
  startMatch(world);
  world.screen = 'title';
  world.round = 1;
  world.fighters[0].wins = 0;
  world.fighters[1].wins = 0;
  return 'title';
}
