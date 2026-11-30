// Ember Clash v3 — boot and the one loop.
// Input is read every frame, the world advances in fixed 1/60 s steps, and
// the renderer paints what is there. Screens: title, intro, fight, roundEnd
// (K.O.), winner. ?seed=N fixes the ember pattern; ?shot=title|fight|block|ko
// (&seed=N) stages that scene, paints it twice and sets window.__shotReady.
import { STEP, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createParticles } from './particles.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { createWorld, startMatch, updateWorld } from './world.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;
const status = document.getElementById('status');
const world = createWorld(seed);
const renderer = createRenderer(canvas);
const fx = createParticles();
const audio = createAudio();
const input = createInput();

/** Plain snapshot of the live match, for play-testing and automation. */
function snapshot() {
  const [f1, f2] = world.fighters;
  return {
    screen: world.screen,
    round: world.round,
    timer: Math.ceil(world.timer),
    hp1: f1.hp,
    hp2: f2.hp,
    meter1: Math.floor(f1.meter),
    meter2: Math.floor(f2.meter),
    combo1: f1.combo,
    combo2: f2.combo,
    wins1: f1.wins,
    wins2: f2.wins,
    projectiles: world.projectiles.length,
    projectileKinds: world.projectiles.map((p) => p.kind),
    floats: fx.floats.length,
    winner: world.matchWinner ? world.matchWinner.name : null,
  };
}
window.__ember = { world, snapshot };

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  stageShot(name, world, fx);
  announce(`Ember Clash screenshot scene: ${name}.`);
  let painted = 0;
  function paint() {
    renderer.draw(world, fx);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let accumulator = 0;
  let last = performance.now();

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;

    if (world.screen === 'title' && (input.wasPressed('Enter') || input.wasPressed('Space') || input.wasClicked())) {
      audio.ensure();
      startMatch(world);
      announce('Round 1. Fight!');
    } else if (world.screen === 'winner' && (input.wasPressed('KeyR') || input.wasPressed('Enter') || input.wasClicked())) {
      audio.ensure();
      startMatch(world);
      announce('Rematch. Round 1. Fight!');
    } else if (world.screen === 'title' || world.screen === 'winner') {
      input.clearPressed();
    }
    if (input.wasPressed('Enter') || input.wasPressed('Space')) audio.ensure();

    while (accumulator >= STEP) {
      updateWorld(world, input, audio, fx, STEP);
      accumulator -= STEP;
    }
    renderer.draw(world, fx);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) input.clearPressed();
  });

  announce('Ember Clash. Two-player fighting game. Press Enter to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
