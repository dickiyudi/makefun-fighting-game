// Ember Clash — keyboard input for two players on one keyboard.
// P1: A/D move, W jump, S block, F punch, G kick.
// P2: Arrow keys move/jump/block, K punch, L kick. Enter starts, R rematches.
const KEYS = new Set();
const PRESSED = new Set();

export const P1_KEYS = { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', punch: 'KeyF', kick: 'KeyG' };
export const P2_KEYS = { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', punch: 'KeyK', kick: 'KeyL' };

export function initInput() {
  window.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) event.preventDefault();
    if (!event.repeat) PRESSED.add(event.code);
    KEYS.add(event.code);
  });
  window.addEventListener('keyup', (event) => {
    KEYS.delete(event.code);
  });
  window.addEventListener('blur', () => {
    KEYS.clear();
    PRESSED.clear();
  });
}

export function isDown(code) {
  return KEYS.has(code);
}

/** True only on the frame the key went down; callers consume it each frame. */
export function wasPressed(code) {
  return PRESSED.has(code);
}

export function endFrameInput() {
  PRESSED.clear();
}

/** Read one player's held movement + freshly pressed attack buttons. */
export function readPlayerInput(map) {
  return {
    left: isDown(map.left),
    right: isDown(map.right),
    jump: wasPressed(map.jump),
    block: isDown(map.block),
    punch: wasPressed(map.punch),
    kick: wasPressed(map.kick),
  };
}

/** Convenience: was Enter, Space or a click-equivalent pressed this frame? */
export function startPressed() {
  return wasPressed('Enter') || wasPressed('Space') || wasPressed('NumpadEnter');
}
