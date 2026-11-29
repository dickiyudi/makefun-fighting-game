// Ember Clash — boot, frame loop and screenshot poses.
// The loop runs at the display's refresh rate; the game logic steps once per frame.

import { Input } from './input.js';
import { Sfx } from './audio.js';
import { Game, PHASES } from './game.js';
import { STATES } from './fighter.js';
import { drawStage, drawFighter, drawParticles, drawHUD, drawTitle, drawOverlays } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = new Input();
input.attach(canvas);
const sfx = new Sfx();
const game = new Game(sfx);

// Screenshot poses, for the maker's own screenshots (?shot=title|fight|ko|block).
// They set up a real game state; nothing here is a mock or an image.
function pose(kind) {
  const [f1, f2] = game.fighters;
  if (kind === 'title') {
    game.phase = PHASES.TITLE;
    return;
  }
  if (kind === 'fight') {
    game.startMatch();
    game.phase = PHASES.FIGHT;
    f1.x = 560; f2.x = 700;
    f1.hp = 62; f2.hp = 48;
    f1.state = STATES.KICK;
    f1.attackName = 'kick';
    f1.attackTimer = 20;
    f1.facing = 1;
    f2.state = STATES.HIT;
    f2.stateTimer = 10;
    f2.facing = -1;
    game.particles.spark(668, 520, '#ffb02e', 16, 5);
    game.particles.ring(668, 520, '#ffb02e');
    return;
  }
  if (kind === 'block') {
    game.startMatch();
    game.phase = PHASES.FIGHT;
    f1.x = 540; f2.x = 660;
    f1.hp = 84; f2.hp = 71;
    f1.state = STATES.PUNCH;
    f1.attackName = 'punch';
    f1.attackTimer = 12;
    f1.facing = 1;
    f2.state = STATES.BLOCK;
    f2.facing = -1;
    game.particles.spark(620, 520, '#9fd8ff', 10, 3.5);
    game.particles.ring(620, 520, '#7cc4ff');
    return;
  }
  if (kind === 'ko') {
    game.startMatch();
    game.phase = PHASES.MATCH_END;
    f1.roundsWon = 2; f2.roundsWon = 0;
    f1.hp = 34; f2.hp = 0;
    f1.x = 420; f2.x = 860;
    f1.state = STATES.WIN;
    f1.facing = 1;
    f2.state = STATES.KO;
    f2.facing = -1;
    game.matchWinner = f1;
    game.roundWinner = f1;
    return;
  }
}

// A posed state is live game state, so the running match would walk it away
// within a second. While a ?shot= pose is active, hold it: re-apply the pose
// every frame and keep fresh sparks flying, so the maker's screenshot catches
// the exact moment. Real play (no ?shot=) is untouched.
function holdPose(kind) {
  const [f1, f2] = game.fighters;
  const freshSparks = game.frameCount % 12 === 0;
  if (kind === 'title') {
    f1.x = 210; f2.x = 1070;
    return;
  }
  if (kind === 'fight') {
    game.phase = PHASES.FIGHT;
    game.timeLeft = 60;
    f1.x = 560; f2.x = 700;
    f1.hp = 62; f2.hp = 48;
    f1.state = STATES.KICK;
    f1.attackName = 'kick';
    f1.attackTimer = 20;
    f1.facing = 1;
    f1.hasHitThisSwing = true;
    f2.state = STATES.HIT;
    f2.stateTimer = 10;
    f2.facing = -1;
    if (freshSparks) {
      game.particles.spark(668, 520, '#ffb02e', 8, 5);
      game.particles.ring(668, 520, '#ffb02e');
    }
    return;
  }
  if (kind === 'block') {
    game.phase = PHASES.FIGHT;
    game.timeLeft = 60;
    f1.x = 540; f2.x = 660;
    f1.hp = 84; f2.hp = 71;
    f1.state = STATES.PUNCH;
    f1.attackName = 'punch';
    f1.attackTimer = 12;
    f1.facing = 1;
    f1.hasHitThisSwing = true;
    f2.state = STATES.BLOCK;
    f2.facing = -1;
    if (freshSparks) {
      game.particles.spark(620, 520, '#9fd8ff', 6, 3.5);
      game.particles.ring(620, 520, '#7cc4ff');
    }
    return;
  }
  if (kind === 'ko') {
    game.phase = PHASES.MATCH_END;
    f1.roundsWon = 2; f2.roundsWon = 0;
    f1.hp = 34; f2.hp = 0;
    f1.x = 420; f2.x = 860;
    f1.state = STATES.WIN;
    f1.facing = 1;
    f2.state = STATES.KO;
    f2.facing = -1;
    game.matchWinner = f1;
    game.roundWinner = f1;
  }
}

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) pose(shot);

// Debug handle for the maker's play-testing and screenshots.
window.__fight = { game, pose, STATES, PHASES };

function frame() {
  if (shot) holdPose(shot);
  game.update(input);
  ctx.save();
  if (game.shake > 0.5) {
    ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
  }
  drawStage(ctx, game.frameCount);
  drawFighter(ctx, game.fighters[0]);
  drawFighter(ctx, game.fighters[1]);
  drawParticles(ctx, game.particles);
  if (game.phase !== PHASES.TITLE) drawHUD(ctx, game);
  if (game.phase === PHASES.TITLE) drawTitle(ctx, game.frameCount);
  drawOverlays(ctx, game);
  ctx.restore();
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
