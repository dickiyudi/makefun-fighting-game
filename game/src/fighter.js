// Ember Clash — one fighter: physics, attacks, blocking and hurt states.
// A fighter is a small state machine; the match (game.js) owns rounds and the timer.

import { ARENA, MATCH, MOVES, BLOCK_DAMAGE } from './config.js';

export const STATES = {
  IDLE: 'idle',
  WALK: 'walk',
  JUMP: 'jump',
  PUNCH: 'punch',
  KICK: 'kick',
  BLOCK: 'block',
  HIT: 'hit',
  BLOCKSTUN: 'blockstun',
  KO: 'ko',
  WIN: 'win',
};

export class Fighter {
  constructor(def, facing) {
    this.def = def;
    this.name = def.name;
    this.title = def.title;
    this.x = def.homeX;
    this.y = ARENA.floorY;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing; // 1 faces right, -1 faces left
    this.hp = 100;
    this.state = STATES.IDLE;
    this.stateTimer = 0;
    this.attackName = null;
    this.attackTimer = 0;
    this.hasHitThisSwing = false;
    this.walkPhase = 0;
    this.roundsWon = 0;
    this.onGround = true;
  }

  get busy() {
    return this.state === STATES.PUNCH || this.state === STATES.KICK ||
      this.state === STATES.HIT || this.state === STATES.BLOCKSTUN ||
      this.state === STATES.KO;
  }

  get attacking() {
    return this.state === STATES.PUNCH || this.state === STATES.KICK;
  }

  get blocking() {
    return this.state === STATES.BLOCK;
  }

  get alive() {
    return this.hp > 0 && this.state !== STATES.KO;
  }

  reset(homeX, facing) {
    this.x = homeX;
    this.y = ARENA.floorY;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    this.hp = 100;
    this.state = STATES.IDLE;
    this.stateTimer = 0;
    this.attackName = null;
    this.attackTimer = 0;
    this.hasHitThisSwing = false;
    this.walkPhase = 0;
    this.onGround = true;
  }

  startAttack(name) {
    const move = MOVES[name];
    this.attackName = name;
    this.state = name === 'punch' ? STATES.PUNCH : STATES.KICK;
    this.attackTimer = move.startup + move.active + move.recovery;
    this.stateTimer = this.attackTimer;
    this.hasHitThisSwing = false;
    this.vx = 0;
  }

  // Is the striking limb out right now? Combat checks range only during this window.
  get attackActive() {
    if (!this.attacking || !this.attackName) return false;
    const move = MOVES[this.attackName];
    const elapsed = move.startup + move.active + move.recovery - this.attackTimer;
    return elapsed >= move.startup && elapsed < move.startup + move.active;
  }

  get attackReach() {
    if (!this.attackName) return 0;
    return MOVES[this.attackName].range;
  }

  takeHit(move, attacker) {
    if (this.state === STATES.KO) return 'none';
    const dir = attacker.x <= this.x ? 1 : -1;
    // Guard works only while facing the attacker: push direction is away
    // from the attacker, so a guarding fighter faces the opposite way.
    if (this.blocking && this.onGround && this.facing === -dir) {
      this.hp = Math.max(0, this.hp - BLOCK_DAMAGE);
      this.state = STATES.BLOCKSTUN;
      this.stateTimer = move.blockstun;
      this.x += dir * move.blockPush;
      return 'blocked';
    }
    this.hp = Math.max(0, this.hp - move.damage);
    this.x += dir * move.push;
    if (this.hp <= 0) {
      this.state = STATES.KO;
      this.stateTimer = 9999;
      this.vy = -6;
      this.onGround = false;
      return 'ko';
    }
    this.state = STATES.HIT;
    this.stateTimer = move.hitstun;
    this.attackName = null;
    return 'hit';
  }

  faceOpponent(opponent) {
    if (!this.busy && this.onGround) {
      this.facing = opponent.x >= this.x ? 1 : -1;
    }
  }

  update(input, controls, opponent) {
    if (this.state === STATES.KO || this.state === STATES.WIN) {
      this.applyPhysics();
      return;
    }
    if (this.stateTimer > 0) this.stateTimer -= 1;
    if (this.attacking) {
      this.attackTimer -= 1;
      if (this.attackTimer <= 0) {
        this.state = STATES.IDLE;
        this.attackName = null;
      }
      this.applyPhysics();
      return;
    }
    if (this.state === STATES.HIT || this.state === STATES.BLOCKSTUN) {
      if (this.stateTimer <= 0) this.state = STATES.IDLE;
      this.applyPhysics();
      return;
    }

    const axis = input.moveAxis(controls);
    const wantBlock = input.isDown(controls.block) && this.onGround;

    if (wantBlock) {
      this.state = STATES.BLOCK;
      this.vx = 0;
    } else if (input.wasPressed(controls.punch)) {
      this.startAttack('punch');
    } else if (input.wasPressed(controls.kick)) {
      this.startAttack('kick');
    } else if (input.wasPressed(controls.jump) && this.onGround) {
      this.vy = MATCH.jumpVelocity;
      this.onGround = false;
      this.state = STATES.JUMP;
    } else if (axis !== 0) {
      this.vx = axis * MATCH.walkSpeed;
      this.state = this.onGround ? STATES.WALK : STATES.JUMP;
      this.walkPhase += 0.22;
      // Never walk past the opponent: bodies stop at arm's length.
      const gap = (opponent.x - this.x) * axis;
      if (gap > 0 && gap < MATCH.fighterRadius * 2 && this.onGround && opponent.onGround) {
        this.vx = 0;
        this.state = STATES.IDLE;
      }
    } else {
      this.vx = 0;
      this.state = this.onGround ? STATES.IDLE : STATES.JUMP;
    }

    this.faceOpponent(opponent);
    this.applyPhysics();
  }

  applyPhysics() {
    this.x += this.vx;
    this.y += this.vy;
    if (!this.onGround) {
      this.vy += MATCH.gravity;
      if (this.y >= ARENA.floorY) {
        this.y = ARENA.floorY;
        this.vy = 0;
        this.onGround = true;
        if (this.state === STATES.JUMP) this.state = STATES.IDLE;
      }
    }
    if (this.x < ARENA.leftBound) this.x = ARENA.leftBound;
    if (this.x > ARENA.rightBound) this.x = ARENA.rightBound;
  }
}
