import { RandomDirectionAi } from '../randomDirectionAi.js';
import { IsKeyPressed, KEYS } from '../utils/controls.js';
import { GetDistance } from '../utils/geom.js';
import { showAchievement } from '../utils/popups.js';

const HIT_RADIUS = 50;
const COLOR_DELAY = 40;
const NUM_HOST_OBJECTS = 50;
const MAX_X = 1000;
const MAX_Y = 700;

export class ColorChangeMode {
  constructor(isHost = false, hitKey = KEYS.HIT) {
    this.nextKill = 0;
    this.futureUpdates = {};
    this.hitKey = hitKey;
  }

  playerDead() {}

  randomColor() {
    function rnd() {
      return Math.floor(Math.random() * 150 + 50).toString(16);
    }
    return '#' + rnd() + rnd() + rnd();
  }

  randObject(object) {
    object.x = Math.random() * MAX_X;
    object.y = Math.random() * MAX_Y;
    object.color = this.randomColor();
    return object;
  }

  initHostObjects(objects) {
    for (let i = 0; i < NUM_HOST_OBJECTS; i++) {
      objects['' + i] = this.randObject({
        dx: 0,
        dy: 0,
        num_moves: Math.floor(Math.random() * 100),
      });
    }
  }

  updateHostObjects(objects) {
    let update = {};
    for (let i = 0; i < NUM_HOST_OBJECTS; i++) {
      const key = '' + i;
      const prevX = objects[key].x,
        prevY = objects[key].y;
      RandomDirectionAi(objects[key]);
      if (prevX != objects[key].x || prevY != objects[key].y) {
        update[key] = { x: objects[key].x, y: objects[key].y };
      }
    }
    return update;
  }

  initPlayerObjects(objects, playerId) {
    this.playerId = playerId;
    objects[playerId] = this.randObject({});
  }

  updatePlayerObjects(objects) {
    this.nextKill--;
    if (IsKeyPressed(this.hitKey)) {
      if (this.nextKill <= 0) {
        this.nextKill = 20 * 5;
        const meObj = objects[this.playerId];
        const kills = Object.entries(objects).filter(
          ([k, obj]) => k != this.playerId && GetDistance(obj, meObj) < HIT_RADIUS
        );
        kills.forEach(([k, obj]) => {
          if (!(k in this.futureUpdates)) {
            this.futureUpdates[k] = {
              update: { color: meObj.color },
              delay: COLOR_DELAY,
            };
          }
        });
        if (kills.length == 3) {
          showAchievement('Triple kill');
        }
        if (kills.length == 4) {
          showAchievement('Overkill');
        }
        if (kills.length > 4) {
          showAchievement('Killtacular');
        }
      }
    }
    let update = {};
    Object.keys(this.futureUpdates).forEach((fKey) => {
      this.futureUpdates[fKey].delay -= 1;
      if (this.futureUpdates[fKey].delay < 0) {
        Object.assign(objects[fKey], this.futureUpdates[fKey].update);
        update[fKey] = this.futureUpdates[fKey].update;
        delete this.futureUpdates[fKey];
      }
    });
    return update;
  }
}
