import { OffDistance, GetDistance } from '../utils/geom.js';
import { RandomDirectionAi } from '../randomDirectionAi.js';
import { showAchievement } from '../utils/popups.js';
import { IsKeyPressed, KEYS } from '../utils/controls.js';
import { RandInt } from '../utils/random.js';

const HIT_RADIUS = 50;
const COLOR_DELAY = 40;
const ZONE_RAD = 100;
const NUM_HOST_OBJECTS = 50;
const MAX_X = 1000;
const MAX_Y = 700;

export class KingOfTheHillMode {
         constructor() {
           this.nextKill = 0;
           this.playerDead = false;
           this.futureUpdates = {};
         }

         playerDead() {}

         initHostObjects(objects) {
           for (let i = 0; i < NUM_HOST_OBJECTS; i++) {
             objects['' + i] = this.randObject({
               dx: 0,
               dy: 0,
               num_moves: Math.floor(Math.random() * 100),
             });
           }
           objects['zone'] = this.randomZone();
         }

         randomZone() {
           return {
             x: RandInt(0, MAX_X - ZONE_RAD),
             y: RandInt(0, MAX_Y - ZONE_RAD),
             num_moves: 200,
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
           object.img = 'img/' + RandInt(1, 152) + '.png';
           return object;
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
           objects['zone'].num_moves--;
           if (objects['zone'].num_moves < 0) {
             objects['zone'] = this.randomZone();
             update['zone'] = { x: objects['zone'].x, y: objects['zone'].y };
           }
           return update;
         }

         initPlayerObjects(objects, playerId) {
           this.playerId = playerId;
           objects[playerId] = this.randObject({ score: 0 });
         }

         updatePlayerObjects(objects) {
           if (this.playerDead) {
             return {};
           }
           this.nextKill--;
           if (IsKeyPressed(KEYS.HIT)) {
             if (this.nextKill <= 0) {
               this.nextKill = 20 * 5;
               const meObj = objects[this.playerId];
               const kills = Object.entries(objects).filter(
                 ([k, obj]) =>
                   k != 'zone' && k != this.playerId && GetDistance(obj, meObj) < HIT_RADIUS
               );
               kills.forEach(([k, obj]) => {
                 if (!(k in this.futureUpdates)) {
                   this.futureUpdates[k] = {
                     update: { dead: true },
                     delay: 0,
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
           if ('zone' in objects) {
             if (
               OffDistance(
                 objects[this.playerId],
                 objects['zone'],
                 30,
                 30,
                 ZONE_RAD * 2,
                 ZONE_RAD * 2
               ) < ZONE_RAD
             ) {
               if (this.playerId in this.futureUpdates) {
                 this.futureUpdates[this.playerId].update.score++;
               } else {
                 this.futureUpdates[this.playerId] = {
                   update: { score: objects[this.playerId].score + 1 },
                   delay: COLOR_DELAY,
                 };
                 // this.futureUpdates[this.playerId].update.score++;
               }
               objects[this.playerId].score = this.futureUpdates[this.playerId].update.score;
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
