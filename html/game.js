import { SwitchPage } from './utils/switchPage.js';
import { GenerateId } from './utils/id.js';
import { IsKeyPressed, KEYS } from './utils/controls.js';

export class Game {
  constructor(id, playerId, host = false) {
    this.id = id;
    this.playerId = playerId;
    this.host = host;
    lobbyId.innerHTML = id;
    SwitchPage('lobby');
    startGameButton.style.display = host ? 'block' : 'none';
    startGameButton.onclick = () => {
      this.sio.emit('start');
    };
    this.setupSocketIo();
    this.objects = {};
    gameDiv.innerHTML = '';
    this.divs = {};
  }

  networkUpdate(data) {
    Object.assign(this.objects, data);
  }

  initHostObjects() {
    for (let i = 0; i < 5; i++) {
      this.objects['' + i] = {
        x: 0,
        y: i * 50,
        speed: Math.random() * 5,
      };
    }
  }

  updateHostObjects() {
    let update = {};
    for (let i = 0; i < 5; i++) {
      const key = '' + i;
      this.objects[key].x += this.objects[key].speed;
      if (this.objects[key].x > 500 || this.objects[key].x < 0) {
        this.objects[key].speed *= -1;
        this.objects[key].x += this.objects[key].speed;
      }
      update[key] = {
        x: this.objects[key].x,
        y: this.objects[key].y,
      };
    }
    return update;
  }

  initMeObject() {
    this.meId = GenerateId();
    this.objects[this.meId] = { x: Math.random() * 500, y: Math.random() * 500 };
  }

  updateMeObject() {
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
      tdx *= 2;
      tdy *= 2;
      this.objects[this.meId].x += tdx;
      this.objects[this.meId].y += tdy;
      return { [this.meId]: { x: this.objects[this.meId].x, y: this.objects[this.meId].y } };
    }
    return {};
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
      },
    });
    this.sio.on('start', () => {
      SwitchPage('game');
      this.initObjects();
      this.drawInterval = setInterval(this.draw.bind(this), 50);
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
    Object.keys(this.objects).forEach((key) => {
      if (!(key in this.divs)) {
        this.divs[key] = document.createElement('div');
        Object.assign(this.divs[key].style, {
          position: 'absolute',
          width: '30px',
          height: '30px',
          backgroundColor: 'red',
        });
        gameDiv.appendChild(this.divs[key]);
      }
      Object.assign(this.divs[key].style, {
        left: this.objects[key].x + 'px',
        top: this.objects[key].y + 'px',
      });
    });
  }
}
