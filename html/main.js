import { GenerateId } from './utils/id.js';
import { SwitchPage } from './utils/SwitchPage.js';
import { Game } from './game.js';
import { InitControls } from './utils/controls.js';

async function connectToGame(id, playerId, playerName) {
  const res = await (await fetch(`/connect?id=${id}&playerId=${playerId}`)).json();
  if (!res.found) {
    alert('Maybe wrong game id.');
    SwitchPage('welcome');
  } else {
    const game = new Game(id, playerId, playerName);
  }
}

async function createGame(playerId, playerName) {
  const res = await (await fetch(`/create?playerId=${playerId}`)).json();
  if (!res.id) {
    alert(res.error);
    SwitchPage('welcome');
  } else {
    const game = new Game(res.id, playerId, playerName, true);
  }
}

window.addEventListener('load', () => {
  let data = localStorage.getItem('data');
  if (!data) {
    data = {
      playerId: GenerateId(),
      playerName: GenerateId(),
    };
    localStorage.setItem('data', JSON.stringify(data));
  } else {
    data = JSON.parse(data);
    if (!data.playerName) {
      data.playerName = GenerateId();
    }
    localStorage.setItem('data', JSON.stringify(data));
  }

  joinGameButton.onclick = () => {
    SwitchPage('loading');
    connectToGame(gameIdInput.value.trim(), data.playerId, data.playerName);
  };
  createGameButton.onclick = () => {
    createGame(data.playerId, data.playerName);
  };
  nameInput.value = data.playerName;
  nameInput.onchange = () => {
    data.playerName = nameInput.value;
    localStorage.setItem('data', JSON.stringify(data));
  };
  InitControls();
});
