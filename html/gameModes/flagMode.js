import { OffDistance, GetDistance } from '../utils/geom.js';
import { RandomDirectionAi } from '../randomDirectionAi.js';
import { showAchievement } from '../utils/popups.js';
import { IsKeyPressed, KEYS } from '../utils/controls.js';
import { RandInt } from '../utils/random.js';

const HIT_RADIUS = 50;
const COLOR_DELAY = 40;
const ZONE_RAD = 100;
const NUM_HOST_OBJECTS = 4;
const MAX_X = 1000;
const MAX_Y = 700;
const PLAYER_SPEED = 5;

export class FlagMode {
  constructor(isHost) {
    this.nextKill = 0;
    this.isHost = isHost;
    this.reviving = -1;
  }

  haveFlag(objects) {
    return 'flag' in objects && objects['flag'].held == this.playerId;
  }

  initHostObjects(objects) {
    for (let i = 0; i < NUM_HOST_OBJECTS; i++) {
      objects['' + i] = this.randObject({
        dx: 0,
        dy: 0,
        num_moves: Math.floor(Math.random() * 100),
      });
    }
    objects['flag'] = {
      x: MAX_X + 100,
      y: MAX_Y / 2,
      img: './img/flag.png',
      held: false,
    };
  }

  randomColor() {
    function rnd() {
      return Math.floor(Math.random() * 150 + 50).toString(16);
    }
    return '#' + rnd() + rnd() + rnd();
  }

  randObject(object) {
    object.x = Math.random() * MAX_X;
    object.y = Math.random() * MAX_Y;
    return object;
  }

  updateHostObjects(objects) {
    let update = {};
    let aliveNpcs = 0;
    let maxKey = 0;
    Object.keys(objects)
      .filter((key) => key.length < 4)
      .forEach((key) => {
        maxKey = Math.max(maxKey, parseInt(key));
        if (objects[key].dead) {
          delete objects[key];
          return;
        }
        aliveNpcs += 1;

        const prevX = objects[key].x,
          prevY = objects[key].y;
        RandomDirectionAi(objects[key]);
        if (prevX != objects[key].x || prevY != objects[key].y) {
          update[key] = { x: objects[key].x, y: objects[key].y };
        }
      });
    const prob = Math.abs(0.005 * Math.pow(aliveNpcs - NUM_HOST_OBJECTS, 2));
    if (Math.random() < prob) {
      if (aliveNpcs < NUM_HOST_OBJECTS) {
        const nextKey = maxKey + 1 + '';
        const newObj = {
          x: 400,
          y: -50,
          dx: 0,
          dy: PLAYER_SPEED,
          num_moves: RandInt(20, 30),
        };
        update[nextKey] = {
          x: newObj.x,
          y: newObj.y,
        };
        objects[nextKey] = newObj;
      } else {
      }
    }
    return update;
  }

  playerDead(objects) {
    this.reviving = 80;
    objects[this.playerId].dead = true;
  }

  initPlayerObjects(objects, playerId) {
    this.playerId = playerId;
    objects[playerId] = this.randObject({ score: 0 });
  }

  updatePlayerObjects(objects, prevUpdate) {
    if (this.reviving > 0) {
      if (this.reviving % 20 == 0) {
        showAchievement(this.reviving / 20, 800);
      }
      this.reviving -= 1;
      if (this.reviving == 40) {
        this.nextX = RandInt(200, 800);
        objects[this.playerId].dead = false;
        return {
          [this.playerId]: {
            dead: false,
          },
        };
      }
      if (this.reviving < 40) {
        const update = {};
        update[this.playerId] = {
          x: this.nextX,
          y: (40 - this.reviving) * PLAYER_SPEED - 40,
        };
        Object.assign(objects[this.playerId], update[this.playerId]);
        return update;
      }
      return {};
    }
    let update = {};
    this.nextKill--;
    if ('flag' in objects) {
      if (!objects['flag'].held && GetDistance(objects['flag'], objects[this.playerId]) < 30) {
        objects['flag'].held = this.playerId;
        update['flag'] = {
          held: this.playerId,
        };
      }
    }
    if (this.haveFlag(objects)) {
      objects['flag'].x = objects[this.playerId].x - 5;
      objects['flag'].y = objects[this.playerId].y - 10;
      if (!('flag' in update)) {
        update['flag'] = {};
      }
      Object.assign(update['flag'], {
        x: objects['flag'].x,
        y: objects['flag'].y,
      });
      if (objects[this.playerId].x < 150) {
        update['flag'] = {
          x: MAX_X + 100,
          y: MAX_Y / 2,
          held: false,
        };
        Object.assign(objects['flag'], update['flag']);
        if (!(this.playerId in prevUpdate)) {
          prevUpdate[this.playerId] = {};
          update[this.playerId] = {};
        }
        objects[this.playerId].score = objects[this.playerId].score + 1;
        prevUpdate[this.playerId].score = objects[this.playerId].score;
        update[this.playerId].score = objects[this.playerId].score;
      }
    }
    if (IsKeyPressed(KEYS.HIT)) {
      if (this.nextKill <= 0) {
        this.nextKill = 20 * 1;
        const meObj = objects[this.playerId];
        const kills = Object.entries(objects).filter(
          ([k, obj]) => k != this.playerId && k != 'flag' && GetDistance(obj, meObj) < HIT_RADIUS
        );
        kills.forEach(([k, obj]) => {
          if (objects['flag'].held == k) {
            objects['flag'].held = this.playerId;
            update['flag'] = { held: this.playerId };
          }
          update[k] = {
            update: { dead: true },
            delay: 0,
          };
          objects[k].dead = true;
        });
        if (this.playerId in prevUpdate) {
          update[this.playerId] = prevUpdate[this.playerId];
        } else {
          update[this.playerId] = {};
        }
        update[this.playerId].shoot = true;
        objects[this.playerId].shoot = true;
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
    return update;
  }
}
