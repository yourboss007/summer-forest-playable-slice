const DEADZONE = 0.18;

function applyDeadzone(v) {
  const a = Math.abs(v);
  if (a < DEADZONE) return 0;
  return Math.sign(v) * ((a - DEADZONE) / (1 - DEADZONE));
}

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pressed = new Set();
    this.mouse = { dx: 0, dy: 0, down: false };
    this.gamepadIndex = null;
    this.prevButtons = [];
    this.padPressed = new Set();
    this.axes = { lx: 0, ly: 0, rx: 0, ry: 0 };
    this.connected = false;

    window.addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) {
        e.preventDefault();
      }
      if (!this.keys.has(e.code)) this.pressed.add(e.code);
      this.keys.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => {
      this.keys.clear();
      this.mouse.down = false;
    });
    canvas.addEventListener('mousedown', (e) => {
      this.mouse.down = true;
      canvas.focus();
      if (e.button === 0) this.pressed.add('MouseLeft');
    });
    window.addEventListener('mouseup', () => {
      this.mouse.down = false;
    });
    window.addEventListener('mousemove', (e) => {
      if (this.mouse.down || document.pointerLockElement === canvas) {
        this.mouse.dx += e.movementX;
        this.mouse.dy += e.movementY;
      }
    });
    window.addEventListener('gamepadconnected', (e) => {
      this.gamepadIndex = e.gamepad.index;
      this.connected = true;
    });
    window.addEventListener('gamepaddisconnected', (e) => {
      if (this.gamepadIndex === e.gamepad.index) {
        this.gamepadIndex = null;
        this.connected = false;
      }
    });
  }

  beginFrame() {
    this.padPressed.clear();
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let pad = this.gamepadIndex != null ? pads[this.gamepadIndex] : null;
    if (!pad) {
      pad = [...pads].find((p) => p);
      this.gamepadIndex = pad ? pad.index : null;
    }
    this.connected = !!pad;
    this.axes.lx = 0;
    this.axes.ly = 0;
    this.axes.rx = 0;
    this.axes.ry = 0;
    if (pad) {
      this.axes.lx = applyDeadzone(pad.axes[0] || 0);
      this.axes.ly = applyDeadzone(pad.axes[1] || 0);
      this.axes.rx = applyDeadzone(pad.axes[2] || 0);
      this.axes.ry = applyDeadzone(pad.axes[3] || 0);
      pad.buttons.forEach((btn, i) => {
        const down = btn.pressed || btn.value > 0.5;
        const was = this.prevButtons[i];
        if (down && !was) this.padPressed.add(i);
        this.prevButtons[i] = down;
      });
    }
  }

  endFrame() {
    this.pressed.clear();
    this.mouse.dx = 0;
    this.mouse.dy = 0;
  }

  keyDown(code) {
    return this.keys.has(code);
  }

  keyPressed(code) {
    return this.pressed.has(code);
  }

  padDown(index) {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = this.gamepadIndex != null ? pads[this.gamepadIndex] : null;
    if (!pad || !pad.buttons[index]) return false;
    return pad.buttons[index].pressed || pad.buttons[index].value > 0.5;
  }

  padPressedBtn(index) {
    return this.padPressed.has(index);
  }

  moveVector() {
    let x = this.axes.lx;
    let y = this.axes.ly;
    if (this.keyDown('KeyA') || this.keyDown('ArrowLeft')) x -= 1;
    if (this.keyDown('KeyD') || this.keyDown('ArrowRight')) x += 1;
    if (this.keyDown('KeyW') || this.keyDown('ArrowUp')) y -= 1;
    if (this.keyDown('KeyS') || this.keyDown('ArrowDown')) y += 1;
    const len = Math.hypot(x, y);
    if (len > 1) {
      x /= len;
      y /= len;
    }
    return { x, y };
  }

  lookVector() {
    let x = this.axes.rx + this.mouse.dx * 0.045;
    let y = this.axes.ry + this.mouse.dy * 0.045;
    if (this.padDown(4)) x -= 0.85;
    if (this.padDown(5)) x += 0.85;
    if (this.keyDown('KeyQ')) x -= 1;
    if (this.keyDown('KeyE')) x += 1;
    return { x, y };
  }

  jumpPressed() {
    return this.keyPressed('Space') || this.padPressedBtn(0) || this.pressed.has('MouseLeft');
  }

  jumpDown() {
    return this.keyDown('Space') || this.padDown(0);
  }

  chargePressed() {
    return this.keyPressed('ShiftLeft') || this.keyPressed('ShiftRight') || this.padPressedBtn(1) || this.padDown(7);
  }

  chargeDown() {
    return this.keyDown('ShiftLeft') || this.keyDown('ShiftRight') || this.padDown(1) || this.padDown(7);
  }

  flamePressed() {
    return this.keyPressed('KeyF') || this.padPressedBtn(2) || this.padDown(6);
  }

  flameDown() {
    return this.keyDown('KeyF') || this.padDown(2) || this.padDown(6);
  }

  hoverPressed() {
    return this.keyPressed('KeyR') || this.keyPressed('ControlLeft') || this.padPressedBtn(3);
  }

  gemFinderDown() {
    const bothShoulders = this.padDown(4) && this.padDown(5);
    return bothShoulders || this.padDown(10) || this.keyDown('Tab') || this.keyDown('KeyC');
  }

  pausePressed() {
    return this.keyPressed('Escape') || this.keyPressed('KeyP') || this.padPressedBtn(9);
  }

  confirmPressed() {
    return this.jumpPressed() || this.keyPressed('Enter') || this.padPressedBtn(0);
  }

  legendPressed() {
    return this.keyPressed('KeyH') || this.padPressedBtn(8);
  }

  mutePressed() {
    return this.keyPressed('KeyM');
  }

  retroPressed() {
    return this.keyPressed('KeyT');
  }

  recenterPressed() {
    return this.keyPressed('KeyV') || this.padPressedBtn(11);
  }
}
