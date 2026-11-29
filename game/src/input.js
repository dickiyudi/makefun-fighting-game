// Ember Clash — keyboard and mouse input.
// Holds the live key set plus edge-triggered "just pressed" keys, cleared once per frame.

export class Input {
  constructor() {
    this.down = new Set();
    this.pressed = new Set();
    this.mouse = { x: 0, y: 0, clicked: false };
    this._onKeyDown = (event) => {
      if (event.code === 'ArrowUp' || event.code === 'ArrowDown' ||
          event.code === 'ArrowLeft' || event.code === 'ArrowRight' ||
          event.code === 'Space') {
        event.preventDefault();
      }
      if (!event.repeat) this.pressed.add(event.code);
      this.down.add(event.code);
    };
    this._onKeyUp = (event) => {
      this.down.delete(event.code);
    };
    this._onMouse = (event) => {
      const rect = event.target.getBoundingClientRect();
      this.mouse.x = (event.clientX - rect.left) * (1280 / rect.width);
      this.mouse.y = (event.clientY - rect.top) * (720 / rect.height);
      this.mouse.clicked = true;
    };
    this._onBlur = () => {
      this.down.clear();
      this.pressed.clear();
    };
  }

  attach(canvas) {
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
    canvas.addEventListener('mousedown', this._onMouse);
  }

  isDown(code) {
    return this.down.has(code);
  }

  wasPressed(code) {
    return this.pressed.has(code);
  }

  // Direction held for a fighter's control map: -1, 0 or 1.
  moveAxis(controls) {
    const left = this.isDown(controls.left) ? 1 : 0;
    const right = this.isDown(controls.right) ? 1 : 0;
    return right - left;
  }

  // Drop every held key when the window loses focus, so a fighter never
  // keeps walking after the player alt-tabs away mid-round.
  endFrame() {
    this.pressed.clear();
    this.mouse.clicked = false;
  }

  clearAll() {
    this.down.clear();
    this.pressed.clear();
    this.mouse.clicked = false;
  }
}
