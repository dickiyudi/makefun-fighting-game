// Ember Clash v3 — keyboard input for two players on one keyboard.
// Held keys drive movement and blocking; pressed keys are edges, consumed
// once, so a punch or a jump fires exactly when the player means it.
// Arrow keys are prevented from scrolling the page while playing.
export const PLAYER_KEYS = {
  p1: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', punch: 'KeyF', kick: 'KeyG', special: 'KeyH' },
  p2: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', punch: 'KeyK', kick: 'KeyL', special: 'Semicolon' },
};

const GAME_CODES = new Set([
  'KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyF', 'KeyG', 'KeyH',
  'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyK', 'KeyL', 'Semicolon',
  'Enter', 'KeyR', 'Space',
]);

/** Attach listeners and return the live input state. */
export function createInput() {
  const held = new Set();
  const pressed = new Set();
  let clicked = false;

  function onKeyDown(event) {
    if (GAME_CODES.has(event.code)) event.preventDefault();
    if (!event.repeat) pressed.add(event.code);
    held.add(event.code);
  }

  function onKeyUp(event) {
    held.delete(event.code);
  }

  function onPointerDown() {
    clicked = true;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('pointerdown', onPointerDown);

  return {
    /** True while the physical key is down. */
    isHeld(code) {
      return held.has(code);
    },
    /** True once for the keydown; consumed so it fires a single action. */
    wasPressed(code) {
      if (!pressed.has(code)) return false;
      pressed.delete(code);
      return true;
    },
    /** True once for any pointer press on the page; consumed. */
    wasClicked() {
      if (!clicked) return false;
      clicked = false;
      return true;
    },
    /** Discard edges queued while a screen was not listening. */
    clearPressed() {
      pressed.clear();
      clicked = false;
    },
  };
}
