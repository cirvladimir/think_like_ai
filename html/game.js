import { SwitchPage } from './utils/switchPage.js';
import { GenerateId } from './utils/id.js';
import { IsKeyPressed, KEYS } from './utils/controls.js';
import { GetDistance, OffDistance } from './utils/geom.js';
import { showFatality, showAchievement } from './utils/popups.js';
import { RandomDirectionAi } from './utils/randomDirectionAi.js';

const PLAYER_SPEED = 5;
const HIT_RADIUS = 50;
const COLOR_DELAY = 40;
const NUM_HOST_OBJECTS = 50;
const MAX_X = 1000;
const MAX_Y = 700;
const ZONE_RAD = 100;
const KING_OF_THE_HILL = 'kingOfTheHill';
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min) + min);
}

export class Game {
  constructor(id, playerId, playerName, host = false) {
    this.id = id;
    this.playerId = playerId;
    this.playerName = playerName;
    this.host = host;
    lobbyId.innerHTML = id;
    SwitchPage('lobby');
    hostControlsDiv.style.display = host ? 'block' : 'none';
    startGameButton.onclick = () => {
      this.sio.emit('start', gameModeSelect.value);
    };
    this.setupSocketIo();
    this.objects = {};
    gameDiv.innerHTML = '';
    this.divs = {};
    this.futureUpdates = {};
    this.dead = false;
    this.gameOver = false;
    this.nextKill = 0;
  }

  networkUpdate(data) {
    Object.entries(data).forEach(([k, v]) => {
      if (!(k in this.objects)) {
        this.objects[k] = v;
      } else {
        Object.assign(this.objects[k], v);
      }
      if (k == this.playerId && !this.objects[this.playerId].dead) {
        showFatality();
        this.dead = true;
      }
    });
  }

  randomColor() {
    function rnd() {
      return Math.floor(Math.random() * 150 + 50).toString(16);
    }
    return '#' + rnd() + rnd() + rnd();
  }

  randomZone() {
    this.objects['zone'] = {
      x: randInt(0, MAX_X - ZONE_RAD),
      y: randInt(0, MAX_Y - ZONE_RAD),
      num_moves: 200,
    };
  }

  initHostObjects() {
    for (let i = 0; i < NUM_HOST_OBJECTS; i++) {
      this.objects['' + i] = this.randObject({
        dx: 0,
        dy: 0,
        num_moves: Math.floor(Math.random() * 100),
      });
    }
    if (this.gameType == KING_OF_THE_HILL) {
      this.randomZone();
    }
  }

  updateHostObjects() {
    let update = {};
    for (let i = 0; i < NUM_HOST_OBJECTS; i++) {
      const key = '' + i;
      const prevX = this.objects[key].x,
        prevY = this.objects[key].y;
      RandomDirectionAi(this.objects[key]);
      if (prevX != this.objects[key].x || prevY != this.objects[key].y) {
        update[key] = { x: this.objects[key].x, y: this.objects[key].y };
      }
    }
    if (this.gameType == KING_OF_THE_HILL) {
      this.objects['zone'].num_moves--;
      if (this.objects['zone'].num_moves < 0) {
        this.randomZone();
        update['zone'] = { x: this.objects['zone'].x, y: this.objects['zone'].y };
      }
    }
    return update;
  }

  randObject(object) {
    object.x = Math.random() * MAX_X;
    object.y = Math.random() * MAX_Y;
    object.color = this.randomColor();
    object.img = 'img/' + randInt(1, 152) + '.png';
    return object;
  }

  initMeObject() {
    this.objects[this.playerId] = this.randObject({ score: 0 });
  }

  updateMeObject() {
    let update = {};
    let tdx = 0,
      tdy = 0;
    [
      { key: KEYS.UP, dx: 0, dy: -1 },
      { key: KEYS.DOWN, dx: 0, dy: 1 },
      { key: KEYS.LEFT, dx: -1, dy: 0 },
      { key: KEYS.RIGHT, dx: 1, dy: 0 },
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
      tdx *= PLAYER_SPEED;
      tdy *= PLAYER_SPEED;
      this.objects[this.playerId].x += tdx;
      this.objects[this.playerId].y += tdy;
      update[this.playerId] = {
        x: this.objects[this.playerId].x,
        y: this.objects[this.playerId].y,
      };
    }
    this.nextKill--;
    if (!this.dead && IsKeyPressed(KEYS.HIT)) {
      if (this.nextKill <= 0) {
        this.nextKill = 20 * 5;
        const meObj = this.objects[this.playerId];
        const kills = Object.entries(this.objects).filter(
          ([k, obj]) => k != this.playerId && k != 'zone' && GetDistance(obj, meObj) < HIT_RADIUS
        );
        kills.forEach(([k, obj]) => {
          if (!(k in this.futureUpdates)) {
            if (this.gameType == 'colorChange') {
              this.futureUpdates[k] = {
                update: { color: meObj.color },
                delay: COLOR_DELAY,
              };
            } else {
              this.futureUpdates[k] = {
                update: { dead: true },
                delay: 0,
              };
            }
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
    if (this.gameType == KING_OF_THE_HILL && 'zone' in this.objects) {
      if (
        !this.dead &&
        OffDistance(
          this.objects[this.playerId],
          this.objects['zone'],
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
            update: { score: this.objects[this.playerId].score + 1 },
            delay: COLOR_DELAY,
          };
          // this.futureUpdates[this.playerId].update.score++;
        }
        this.objects[this.playerId].score = this.futureUpdates[this.playerId].update.score;
      }
    }
    Object.keys(this.futureUpdates).forEach((fKey) => {
      this.futureUpdates[fKey].delay -= 1;
      if (this.futureUpdates[fKey].delay < 0) {
        Object.assign(this.objects[fKey], this.futureUpdates[fKey].update);
        update[fKey] = this.futureUpdates[fKey].update;
        delete this.futureUpdates[fKey];
      }
    });
    return update;
  }

  initObjects() {
    if (this.host) {
      this.initHostObjects();
    }
    this.initMeObject();
    this.sio.emit('update', this.objects);
  }

  setupSocketIo() {
    this.sio = new io({
      query: {
        gameId: this.id,
        playerId: this.playerId,
        playerName: this.playerName,
      },
    });
    this.sio.on('start', (playerNames, gameType) => {
      this.playerNames = playerNames;
      this.gameType = gameType;
      SwitchPage('game');
      this.initObjects();
      this.drawInterval = setInterval(this.draw.bind(this), 50);
      if (gameType == 'kingOfTheHill') {
        scoreDiv.style.display = 'block';
      }
      this.audio = new Audio('music1.mp3');
      this.audio.play();
    });
    this.sio.on('update', (data) => {
      this.networkUpdate(data);
    });
  }

  draw() {
    const totalUpdate = {};
    if (this.host) {
      Object.assign(totalUpdate, this.updateHostObjects());
    }
    Object.assign(totalUpdate, this.updateMeObject());
    if (Object.keys(totalUpdate).length > 0) {
      this.sio.emit('update', totalUpdate);
    }
    let scoresStr = '';
    let winner = null;
    let numAlivePlayers = Object.keys(this.playerNames).length;
    let alivePlayer = '';
    Object.keys(this.objects).forEach((key) => {
      if (key in this.playerNames) {
        scoresStr += this.playerNames[key] + ':' + this.objects[key].score + ' ';
        if (this.objects[key].dead) {
          numAlivePlayers--;
        } else {
          alivePlayer = this.playerNames[key];
        }
        if (this.objects[key].score > 600) {
          winner = this.playerNames[key];
        }
      }
      if (this.objects[key].dead) {
        if (key in this.divs) {
          this.divs[key].style.display = 'none';
          delete this.divs[key];
        }
        return;
      }
      if (!(key in this.divs)) {
        this.divs[key] = document.createElement('div');
        Object.assign(this.divs[key].style, {
          position: 'absolute',
          width: '30px',
          height: '30px',
          zIndex: '1',
        });
        if (key == 'zone') {
          Object.assign(this.divs[key].style, {
            position: 'absolute',
            borderWidth: ZONE_RAD + 'px',
            borderHeight: ZONE_RAD + 'px',
            borderRadius: ZONE_RAD + 'px',
            borderStyle: 'solid',
            borderColor: 'yellow',
            width: 0,
            height: 0,
            zIndex: '0',
          });
        }
        gameDiv.appendChild(this.divs[key]);
      }
      Object.assign(this.divs[key].style, {
        left: this.objects[key].x + 'px',
        top: this.objects[key].y + 'px',
        backgroundColor: this.objects[key].color,
      });
      if (key != 'zone') {
        this.divs[key].style.zIndex = this.objects[key].color == '#fff' ? '-1' : '1';
      }
      if (this.gameType == KING_OF_THE_HILL) {
        Object.assign(this.divs[key].style, {
          background: 'url(' + this.objects[key].img + ')',
        });
      } else {
        Object.assign(this.divs[key].style, {
          backgroundColor: this.objects[key].color,
        });
      }
    });
    let futureGameOver = false;
    if (numAlivePlayers == 1 && !this.gameOver) {
      // this.gameOver = true;
      futureGameOver = true;
      winner = alivePlayer;
    }
    if (this.gameType == 'kingOfTheHill') {
      scoreDiv.innerHTML = scoresStr;
      if (!this.gameOver) {
        if (winner != null) {
          showAchievement(winner + ' won!');
          this.gameOver = true;
          this.audio.pause();
          // this.audio = new Audio('music.mp3');
          // this.audio.play();
        }
      }
    }
    if (futureGameOver) {
      this.gameOver = true;
    }
  }
}
