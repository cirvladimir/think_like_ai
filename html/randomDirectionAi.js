const PLAYER_SPEED = 5;
const MAX_X = 1000;
const MAX_Y = 700;

function maxMoves(dx, x, max) {
  if (dx == 0) {
    return 999999;
  }
  return Math.max((max - x) / dx, (0 - x) / dx);
}

function chooseRandDir(obj) {
  if (obj.dx != 0 && obj.dy != 0) {
    // Wait for 2-20 seconds.
    obj.dx = 0;
    obj.dy = 0;
    obj.num_moves = Math.floor(Math.random() * 360 + 40);
    return;
  }

  // Direction likelyhood.
  function dist_likelyhood(x) {
    return Math.min(1, Math.max(0, (x - 50) / 200));
  }

  function chooseDist(ar) {
    const sum = ar.reduce((acc, x) => acc + x, 0);
    let rng = Math.random() * sum;
    let i = 0;
    while (i < ar.length) {
      rng -= ar[i];
      if (rng < 0) {
        return i;
      }
      i++;
    }
    return i - 1;
  }

  const x_minus_like = dist_likelyhood(obj.x);
  const x_plus_like = dist_likelyhood(MAX_X - obj.x);
  const y_minus_like = dist_likelyhood(obj.y);
  const y_plus_like = dist_likelyhood(MAX_Y - obj.y);
  if (Math.random() < 0.2) {
    // Go diagonally.
    obj.dx = chooseDist([x_minus_like, x_plus_like]) == 0 ? -1 : 1;
    obj.dy = chooseDist([y_minus_like, y_plus_like]) == 0 ? -1 : 1;
    obj.dx *= PLAYER_SPEED / Math.sqrt(2);
    obj.dy *= PLAYER_SPEED / Math.sqrt(2);
  } else {
    // Go straight.
    const dir = chooseDist([x_minus_like, x_plus_like, y_minus_like, y_plus_like]);
    switch (dir) {
      case 0:
        obj.dx = -PLAYER_SPEED;
        break;
      case 1:
        obj.dx = PLAYER_SPEED;
        break;
      case 2:
        obj.dy = -PLAYER_SPEED;
        break;
      default:
        obj.dy = PLAYER_SPEED;
        break;
    }
  }
  obj.num_moves = Math.floor(Math.random() * 40 + 10);
  obj.num_moves = Math.min(obj.num_moves, maxMoves(obj.dx, obj.x, MAX_X));
  obj.num_moves = Math.min(obj.num_moves, maxMoves(obj.dy, obj.y, MAX_Y));
  return obj;
}

export function RandomDirectionAi(obj) {
  if (obj.num_moves <= 0) {
    chooseRandDir(obj);
  }
  obj.num_moves--;
  obj.x += obj.dx;
  obj.y += obj.dy;
}
