// Ember Clash — the match: phases, rounds, timer, hitstop and shake.
// Owns the two fighters and turns their states into a best-of-3 match.

import { ARENA, MATCH, FIGHTER_DEFS, CONTROLS } from './config.js';
import { Fighter, STATES } from './fighter.js';
import { Particles, resolveAttack } from './combat.js';

export const PHASES = {
  TITLE: 'title',
  INTRO: 'intro',
  FIGHT_CALL: 'fightCall',
  FIGHT: 'fight',
  ROUND_END: 'roundEnd',
  MATCH_END: 'matchEnd',
};

export class Game {
  constructor(sfx) {
    this.sfx = sfx;
    this.fighters = [
      new Fighter(FIGHTER_DEFS.roka, 1),
      new Fighter(FIGHTER_DEFS.nixa, -1),
    ];
    this.particles = new Particles();
    this.phase = PHASES.TITLE;
    this.phaseTimer = 0;
    this.round = 1;
    this.timeLeft = MATCH.roundTimeSeconds;
    this.frameCount = 0;
    this.hitstop = 0;
    this.shake = 0;
    this.roundWinner = null;
    this.matchWinner = null;
    this.timeAccumulator = 0;
    // On the title screen the fighters stand wide, clear of the control text.
    this.fighters[0].x = 210;
    this.fighters[1].x = 1070;
  }

  startMatch() {
    this.fighters[0].roundsWon = 0;
    this.fighters[1].roundsWon = 0;
    this.round = 1;
    this.beginRound();
  }

  beginRound() {
    this.fighters[0].reset(FIGHTER_DEFS.roka.homeX, 1);
    this.fighters[1].reset(FIGHTER_DEFS.nixa.homeX, -1);
    this.timeLeft = MATCH.roundTimeSeconds;
    this.roundWinner = null;
    this.hitstop = 0;
    this.shake = 0;
    this.phase = PHASES.INTRO;
    this.phaseTimer = 75;
    this.sfx.bell();
  }

  endRound(winner, reason) {
    this.roundWinner = winner;
    if (winner) winner.roundsWon += 1;
    this.phase = PHASES.ROUND_END;
    this.phaseTimer = 110;
    this.shake = 0;
    if (winner && winner.roundsWon >= MATCH.roundsToWin) {
      this.matchWinner = winner;
      const loser = this.fighters.find((f) => f !== winner);
      if (loser.state !== STATES.KO) {
        loser.state = STATES.KO;
        loser.stateTimer = 9999;
      }
      winner.state = STATES.WIN;
    }
    if (reason === 'ko') this.shake = 14;
  }

  update(input) {
    this.frameCount += 1;
    this.particles.update();
    if (this.shake > 0) this.shake *= 0.88;
    if (this.shake < 0.3) this.shake = 0;

    if (this.phase === PHASES.TITLE) {
      this.fighters[0].faceOpponent(this.fighters[1]);
      this.fighters[1].faceOpponent(this.fighters[0]);
      this.fighters[0].walkPhase += 0.02;
      this.fighters[1].walkPhase += 0.02;
      if (input.wasPressed('Enter') || input.wasPressed('Space') || this.clickedButton(input, 520, 420, 240, 64)) {
        this.sfx.ensure();
        this.sfx.click();
        this.startMatch();
      }
      return;
    }

    if (this.phase === PHASES.INTRO) {
      this.phaseTimer -= 1;
      if (this.phaseTimer <= 0) {
        this.phase = PHASES.FIGHT_CALL;
        this.phaseTimer = 28;
      }
      return;
    }

    if (this.phase === PHASES.FIGHT_CALL) {
      this.phaseTimer -= 1;
      if (this.phaseTimer <= 0) this.phase = PHASES.FIGHT;
      return;
    }

    if (this.phase === PHASES.ROUND_END) {
      this.phaseTimer -= 1;
      this.fighters[0].applyPhysics();
      this.fighters[1].applyPhysics();
      if (this.phaseTimer <= 0) {
        if (this.matchWinner) {
          this.phase = PHASES.MATCH_END;
        } else {
          this.round += 1;
          this.beginRound();
        }
      }
      return;
    }

    if (this.phase === PHASES.MATCH_END) {
      if (input.wasPressed('KeyR') || this.clickedButton(input, 520, 430, 240, 60)) {
        this.sfx.ensure();
        this.sfx.click();
        this.startMatch();
      }
      return;
    }

    // PHASES.FIGHT
    if (this.hitstop > 0) {
      this.hitstop -= 1;
      return;
    }
    this.timeAccumulator += 1;
    if (this.timeAccumulator >= 60) {
      this.timeAccumulator = 0;
      this.timeLeft -= 1;
    }

    const [f1, f2] = this.fighters;
    f1.update(input, CONTROLS.p1, f2);
    f2.update(input, CONTROLS.p2, f1);
    this.separateBodies();

    for (const [attacker, defender] of [[f1, f2], [f2, f1]]) {
      const result = resolveAttack(attacker, defender, this.particles, this.sfx);
      if (result === 'hit' || result === 'blocked') {
        const move = attacker.attackName;
        this.hitstop = move === 'kick' ? 7 : 4;
        if (move === 'kick') this.shake = 5;
      }
      if (result === 'ko') {
        this.hitstop = 26;
        this.shake = 16;
        this.endRound(attacker, 'ko');
        return;
      }
    }

    if (this.timeLeft <= 0) {
      const winner = f1.hp === f2.hp ? null : (f1.hp > f2.hp ? f1 : f2);
      if (!winner) {
        // Dead heat on time: the round is replayed.
        this.roundWinner = null;
        this.phase = PHASES.ROUND_END;
        this.phaseTimer = 90;
      } else {
        this.endRound(winner, 'time');
      }
    }
  }

  // Bodies never overlap: push them apart when they touch.
  separateBodies() {
    const [f1, f2] = this.fighters;
    if (!f1.onGround || !f2.onGround) return;
    const minGap = 56;
    const gap = f2.x - f1.x;
    if (Math.abs(gap) < minGap) {
      const push = (minGap - Math.abs(gap)) / 2;
      const dir = gap >= 0 ? 1 : -1;
      f1.x = Math.max(ARENA.leftBound, f1.x - push * dir);
      f2.x = Math.min(ARENA.rightBound, f2.x + push * dir);
    }
  }

  clickedButton(input, x, y, w, h) {
    return input.mouse.clicked && input.mouse.x >= x && input.mouse.x <= x + w &&
      input.mouse.y >= y && input.mouse.y <= y + h;
  }
}
