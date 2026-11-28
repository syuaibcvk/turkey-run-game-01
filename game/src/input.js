// Keyboard and mouse state: movement keys, dash clicks, menu buttons.
export const input = {
  keys: new Set(),
  mouseX: 480,
  mouseY: 270,
  mouseDown: false,
  dashQueued: false,
  confirmQueued: false,
  pauseQueued: false,
  muteQueued: false,
  restartQueued: false,
  clicks: [],
};

const MOVE_KEYS = ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'];

export function installInput(canvas, toGameCoords) {
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (MOVE_KEYS.includes(key) || key === ' ') event.preventDefault();
    if (event.repeat) return;
    input.keys.add(key);
    if (key === ' ') input.dashQueued = true;
    if (key === 'enter') input.confirmQueued = true;
    if (key === 'p' || key === 'escape') input.pauseQueued = true;
    if (key === 'm') input.muteQueued = true;
    if (key === 'r') input.restartQueued = true;
  });
  window.addEventListener('keyup', (event) => {
    input.keys.delete(event.key.toLowerCase());
  });
  window.addEventListener('blur', () => input.keys.clear());
  canvas.addEventListener('mousemove', (event) => {
    const point = toGameCoords(event.clientX, event.clientY);
    input.mouseX = point.x;
    input.mouseY = point.y;
  });
  canvas.addEventListener('mousedown', (event) => {
    const point = toGameCoords(event.clientX, event.clientY);
    input.mouseX = point.x;
    input.mouseY = point.y;
    input.mouseDown = true;
    input.dashQueued = true;
    input.clicks.push({ x: point.x, y: point.y });
  });
  window.addEventListener('mouseup', () => {
    input.mouseDown = false;
  });
}

// Desired move direction from keys, normalised; {x:0,y:0} when idle.
export function moveDirection() {
  let x = 0;
  let y = 0;
  if (input.keys.has('a') || input.keys.has('arrowleft')) x -= 1;
  if (input.keys.has('d') || input.keys.has('arrowright')) x += 1;
  if (input.keys.has('w') || input.keys.has('arrowup')) y -= 1;
  if (input.keys.has('s') || input.keys.has('arrowdown')) y += 1;
  const len = Math.hypot(x, y);
  if (len === 0) return { x: 0, y: 0 };
  return { x: x / len, y: y / len };
}

export function sprintHeld() {
  return input.keys.has('shift');
}

// Consume one-shot flags so each press acts exactly once.
export function takeDash() {
  const taken = input.dashQueued;
  input.dashQueued = false;
  return taken;
}
export function takeConfirm() {
  const taken = input.confirmQueued;
  input.confirmQueued = false;
  return taken;
}
export function takePause() {
  const taken = input.pauseQueued;
  input.pauseQueued = false;
  return taken;
}
export function takeMute() {
  const taken = input.muteQueued;
  input.muteQueued = false;
  return taken;
}
export function takeRestart() {
  const taken = input.restartQueued;
  input.restartQueued = false;
  return taken;
}
export function takeClicks() {
  const taken = input.clicks;
  input.clicks = [];
  return taken;
}
