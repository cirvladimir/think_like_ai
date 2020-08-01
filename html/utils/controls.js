let keysHeld = {};

export function InitControls() {
  document.onkeydown = (evt) => {
    keysHeld[evt.keyCode] = true;
  };
  document.onkeyup = (evt) => {
    keysHeld[evt.keyCode] = false;
  };
}

export const KEYS = {
  UP: 'W'.charCodeAt(0),
  DOWN: 'S'.charCodeAt(0),
  LEFT: 'A'.charCodeAt(0),
  RIGHT: 'D'.charCodeAt(0),
  HIT: 32,
};

export function IsKeyPressed(key) {
  return !!keysHeld[key];
}
