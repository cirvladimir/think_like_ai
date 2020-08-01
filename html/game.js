import { SwitchPage } from './utils/switchPage.js';

export class Game {
  constructor(id, playerId, host = false) {
    this.id = id;
    this.playerId = playerId;
    lobbyId.innerHTML = id;
    SwitchPage('lobby');
    startGameButton.style.display = host ? 'block' : 'none';
    startGameButton.onclick = () => {
      this.sio.emit('start');
    };
    this.setupSocketIo();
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
    });
  }
}
