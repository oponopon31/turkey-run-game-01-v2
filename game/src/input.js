// Gobble Run v2 — keyboard + mouse input, edge-triggered.
// The world polls held keys (dash, slide) and consumes pressed actions
// (jump, decoy, pause) once per press, so a held key never double-fires.
export const ACTION_JUMP = 'jump';
export const ACTION_SLIDE = 'slide';
export const ACTION_DASH = 'dash';
export const ACTION_DECOY = 'decoy';
export const ACTION_CONFIRM = 'confirm';
export const ACTION_PAUSE = 'pause';
export const ACTION_MUTE = 'mute';
export const ACTION_RESTART = 'restart';

const KEY_MAP = {
  Space: ACTION_JUMP,
  ArrowUp: ACTION_JUMP,
  KeyW: ACTION_JUMP,
  ArrowDown: ACTION_SLIDE,
  KeyS: ACTION_SLIDE,
  ShiftLeft: ACTION_DASH,
  ShiftRight: ACTION_DASH,
  KeyX: ACTION_DECOY,
  Enter: ACTION_CONFIRM,
  KeyP: ACTION_PAUSE,
  Escape: ACTION_PAUSE,
  KeyM: ACTION_MUTE,
  KeyR: ACTION_RESTART,
};

export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  let pointerDown = false;

  function onKeyDown(event) {
    const action = KEY_MAP[event.code];
    if (!action) return;
    event.preventDefault();
    if (!event.repeat) pressed.add(action);
    held.add(action);
  }
  function onKeyUp(event) {
    const action = KEY_MAP[event.code];
    if (action) held.delete(action);
  }
  function onPointerDown(event) {
    event.preventDefault();
    pointerDown = true;
    pressed.add(ACTION_JUMP);
    pressed.add(ACTION_CONFIRM);
  }
  function onPointerUp() { pointerDown = false; }
  function onBlur() { held.clear(); }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);

  return {
    isHeld(action) { return held.has(action); },
    // True once per physical press; the world consumes it.
    wasPressed(action) { return pressed.has(action); },
    consume(action) { pressed.delete(action); },
    consumeAll() { pressed.clear(); },
    pointerIsDown() { return pointerDown; },
  };
}
