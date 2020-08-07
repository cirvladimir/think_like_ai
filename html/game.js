import { SwitchPage } from './utils/switchPage.js';
import { showFatality, showAchievement } from './utils/popups.js';
import { KingOfTheHillMode } from './gameModes/kingOfTHeHillMode.js';
import { ColorChangeMode } from './gameModes/colorChangeMode.js';
import { MovePlayer } from './player.js';
import { FlagMode } from './gameModes/flagMode.js';
import { DoubleMode } from './gameModes/doubleMode.js';

const PLAYER_SPEED = 5;
const ZONE_RAD = 100;

export class Game {
  constructor(id, playerId, playerName, host = false) {
    this.id = id;
    this.playerId = playerId;
    this.playerName = playerName;
    this.isHost = host;
    lobbyId.innerHTML = id;
    SwitchPage('lobby');
    hostControlsDiv.style.display = host ? 'block' : 'none';
    startGameButton.onclick = () => {
      this.sio.emit('start', gameModeSelect.value, twoPlayerInput.checked);
    };
    this.setupSocketIo();
    this.objects = {};
    gameDiv.innerHTML = '';
    gameDiv.style.width = '1350px';
    gameDiv.style.height = '750px';
    gameDiv.style.overflow = 'hidden';
    this.divs = {};
    this.futureUpdates = {};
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
      if (k == this.playerId) {
        showFatality();
        this.gameMode.playerDead(this.objects);
      }
      if (k == this.playerId + '_') {
        showFatality();
        this.gameMode.player2Dead(this.objects);
      }
    });
  }

  updateObjects() {
    let update = {};

    if (this.isHost) {
      Object.assign(update, this.gameMode.updateHostObjects(this.objects));
    }

    Object.assign(update, MovePlayer(this.objects[this.playerId], this.playerId, PLAYER_SPEED));
    Object.assign(update, this.gameMode.updatePlayerObjects(this.objects, update));

    if (Object.keys(update).length > 0) {
      this.sio.emit('update', update);
    }
  }

  initObjects() {
    this.objects = {};
    if (this.isHost) {
      this.gameMode.initHostObjects(this.objects);
    }
    this.gameMode.initPlayerObjects(this.objects, this.playerId);
    this.sio.emit('update', this.objects);
    if (this.gameType == 'flag') {
      let nd = document.createElement('div');
      Object.assign(nd.style, {
        zIndex: 0,
        width: '150px',
        height: '700px',
        backgroundColor: '#ffb',
      });
      gameDiv.appendChild(nd);
    }
  }

  setupSocketIo() {
    this.sio = new io({
      query: {
        gameId: this.id,
        playerId: this.playerId,
        playerName: this.playerName,
      },
    });
    this.sio.on('start', (playerNames, gameType, twoPlayer) => {
      this.playerNames = playerNames;
      this.gameType = gameType;
      if (twoPlayer) {
        if (gameType == 'kingOfTheHill') {
          this.gameMode = new DoubleMode(KingOfTheHillMode, this.isHost);
        } else if (gameType == 'flag') {
          this.gameMode = new DoubleMode(FlagMode, this.isHost);
        } else {
          this.gameMode = new DoubleMode(ColorChangeMode, this.isHost);
        }
      } else {
        if (gameType == 'kingOfTheHill') {
          this.gameMode = new KingOfTheHillMode();
        } else if (gameType == 'flag') {
          this.gameMode = new FlagMode(this.isHost);
        } else {
          this.gameMode = new ColorChangeMode();
        }
      }
      if (gameType == 'kingOfTheHill' || gameType == 'flag') {
        scoreDiv.style.display = 'block';
      }
      this.initObjects();

      this.drawInterval = setInterval(this.draw.bind(this), 50);

      this.audio = new Audio('music1.mp3');
      this.audio.play();
      SwitchPage('game');
    });
    this.sio.on('update', (data) => {
      this.networkUpdate(data);
    });
  }

  createDiv(obj, key) {
    this.divs[key] = document.createElement('div');
    Object.assign(this.divs[key].style, {
      position: 'absolute',
      width: '30px',
      height: '30px',
      zIndex: '1',
      backgroundSize: 'contain',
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
    if (this.gameType == 'flag' && key != 'flag') {
      obj.px = obj.x;
      obj.py = obj.y;
      obj.pa = 0;
      this.divs[key].style.backgroundImage = 'url("./img/chicken.png")';
    }
    gameDiv.appendChild(this.divs[key]);
  }

  updateDiv(obj, div, key) {
    Object.assign(div.style, {
      left: obj.x + 'px',
      top: obj.y + 'px',
      backgroundColor: obj.color,
      backgroundImage: obj.img && 'url(' + obj.img + ')',
    });
    if (this.gameType == 'flag' && key != 'flag') {
      if (obj.px == obj.x && obj.py == obj.y) {
        obj.pa = 0;
        div.style.backgroundImage = 'url("./img/chicken.png")';
      } else {
        obj.pa += 1;
        if (obj.pa % 16 < 8) {
          div.style.backgroundImage = 'url("./img/chicken1.png")';
        } else {
          div.style.backgroundImage = 'url("./img/chicken2.png")';
        }
      }
      if (obj.shoot == true) {
        delete obj.shoot;
        obj.shootAnim = 1;
      }
      if (obj.shootAnim) {
        obj.shootAnim++;
        if (obj.shootAnim < 4) {
          div.style.backgroundImage = 'url("./img/chicken.png")';
        } else if (obj.shootAnim < 8) {
          div.style.backgroundImage = 'url("./img/chickens1.png")';
        } else if (obj.shootAnim < 12) {
          div.style.backgroundImage = 'url("./img/chickens2.png")';
        } else if (obj.shootAnim < 16) {
          div.style.backgroundImage = 'url("./img/chickens3.png")';
        } else if (obj.shootAnim < 20) {
          div.style.backgroundImage = 'url("./img/chickens2.png")';
        } else if (obj.shootAnim < 24) {
          div.style.backgroundImage = 'url("./img/chickens1.png")';
        } else {
          delete obj.shootAnim;
        }
      }
      obj.px = obj.x;
      obj.py = obj.y;
    }
  }

  draw() {
    this.updateObjects();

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
          if (key.length < 4) {
            delete this.objects[key];
          }
        }
        return;
      }
      if (!this.objects[key].dead) {
        if (!(key in this.divs)) {
          this.createDiv(this.objects[key], key);
        }
        this.updateDiv(this.objects[key], this.divs[key], key);
      } else if (key in this.divs) {
        gameDiv.removeChild(this.divs[div]);
        delete this.divs[div];
      }
    });
    let futureGameOver = false;
    if (this.gameType == 'kingOfTheHill' && numAlivePlayers == 1 && !this.gameOver) {
      // this.gameOver = true;
      futureGameOver = true;
      winner = alivePlayer;
    }
    if (this.gameType == 'kingOfTheHill' || this.gameType == 'flag') {
      scoreDiv.innerHTML = scoresStr;
      if (!this.gameOver) {
        if (winner != null) {
          showAchievement(winner + ' won!');
          this.gameOver = true;
          this.audio.pause();
          this.audio = new Audio('music.mp3');
          this.audio.play();
        }
      }
    }
    if (futureGameOver) {
      this.gameOver = true;
    }
  }
}
