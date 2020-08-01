import { GenerateId } from './utils/id.js';
import { SwitchPage } from './utils/SwitchPage.js';
import { Game } from './game.js';
import { InitControls } from './utils/controls.js';

async function connectToGame(id, playerId) {
  const res = await (await fetch(`/connect?id=${id}&playerId=${playerId}`)).json();
  if (!res.found) {
    alert('Maybe wrong game id.');
    SwitchPage('welcome');
  } else {
    const game = new Game(id, playerId);
  }
}

async function createGame(playerId) {
  const res = await (await fetch(`/create?playerId=${playerId}`)).json();
  if (!res.id) {
    alert(res.error);
    SwitchPage('welcome');
  } else {
    const game = new Game(res.id, playerId, true);
  }
}

window.addEventListener('load', () => {
  let data = localStorage.getItem('data');
  if (!data) {
    data = {
      playerId: GenerateId(),
    };
    localStorage.setItem('data', JSON.stringify(data));
  } else {
    data = JSON.parse(data);
  }

  joinGameButton.onclick = () => {
    SwitchPage('loading');
    connectToGame(gameIdInput.value, data.playerId);
  };
  createGameButton.onclick = () => {
    createGame(data.playerId);
  };
  InitControls();
});
