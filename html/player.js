import { KEYS, IsKeyPressed } from './utils/controls.js';

export function MovePlayer(
  player,
  playerId,
  playerSpeed,
  controls = [KEYS.UP, KEYS.DOWN, KEYS.LEFT, KEYS.RIGHT]
) {
  let update = {};
  let tdx = 0,
    tdy = 0;
  [
    { key: controls[0], dx: 0, dy: -1 },
    { key: controls[1], dx: 0, dy: 1 },
    { key: controls[2], dx: -1, dy: 0 },
    { key: controls[3], dx: 1, dy: 0 },
  ].forEach(({ key, dx, dy }) => {
    if (IsKeyPressed(key)) {
      tdx += dx;
      tdy += dy;
    }
  });
  if (tdx != 0 || tdy != 0) {
    if (tdx != 0 && tdy != 0) {
      tdx /= Math.sqrt(2);
      tdy /= Math.sqrt(2);
    }
    tdx *= playerSpeed;
    tdy *= playerSpeed;
    player.x += tdx;
    player.y += tdy;
    update[playerId] = {
      x: player.x,
      y: player.y,
    };
    return update;
  }
  return {};
}
