// Ember Clash — entry point: canvas setup, the fixed-step loop, phase transitions,
// and the ?shot= screenshot mode. No network, no assets: everything is drawn code.
import { CANVAS_WIDTH, CANVAS_HEIGHT } from './config.js';
import { createWorld, startMatch, startRound, stepWorld, STEP } from './world.js';
import { drawScene } from './render.js';
import { initInput, readPlayerInput, startPressed, wasPressed, endFrameInput, P1_KEYS, P2_KEYS } from './input.js';
import { ensureAudio } from './audio.js';
import { stageShot, refreshShotParticles } from './shots.js';
import { stepParticles } from './particles.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const world = createWorld();
let shotMode = null;

initInput();

if (shotName) {
  shotMode = stageShot(world, shotName);
  // In shot mode combat is frozen: only time and particles move, so the staged
  // moment is exactly what the screenshot catches.
  setInterval(() => refreshShotParticles(world, shotMode), 400);
}

canvas.addEventListener('pointerdown', () => {
  ensureAudio();
  if (world.phase === 'title') startMatch(world);
  else if (world.phase === 'winner') startMatch(world);
});

let accumulator = 0;
let lastTime = performance.now();

function frame(now) {
  const delta = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;

  if (shotMode) {
    world.time += 1;
    stepParticles(world.particles.list);
    drawScene(ctx, world);
    requestAnimationFrame(frame);
    return;
  }

  accumulator += delta;
  let steps = 0;
  while (accumulator >= STEP && steps < 5) {
    if (world.phase === 'title' && startPressed()) {
      ensureAudio();
      startMatch(world);
    } else if (world.phase === 'winner' && (wasPressed('KeyR') || startPressed())) {
      ensureAudio();
      startMatch(world);
    }
    const input1 = readPlayerInput(P1_KEYS);
    const input2 = readPlayerInput(P2_KEYS);
    stepWorld(world, input1, input2);
    endFrameInput();
    accumulator -= STEP;
    steps += 1;
  }
  if (steps === 5) accumulator = 0;

  drawScene(ctx, world);
  requestAnimationFrame(frame);
}

// Test and debug hook: Puppeteer drives the real game through this handle.
window.__ember = {
  world,
  shotMode,
  startMatch: () => startMatch(world),
  startRound: () => startRound(world),
  phase: () => world.phase,
  hp: () => [world.fighters[0].hp, world.fighters[1].hp],
  wins: () => [world.fighters[0].wins, world.fighters[1].wins],
  timer: () => world.timer,
  round: () => world.round,
  positions: () => [world.fighters[0].x, world.fighters[1].x],
  states: () => [world.fighters[0].state, world.fighters[1].state],
};

requestAnimationFrame(frame);
