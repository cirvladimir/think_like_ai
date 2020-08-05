import { default as express } from 'express';
import { default as bodyParser } from 'body-parser';
import { default as socketio } from 'socket.io';
import { default as http } from 'http';
import { GenerateId } from './html/utils/id.js';

const app = express();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

let games = {};

const httpServer = http.createServer(app);
const io_socket = socketio.listen(httpServer);
// io_socket.use(socket_io_shared_session(expressSession, { autoSave: true }));
io_socket.on('connection', async (socket) => {
  console.log('New ws Connection!');
  const { gameId, playerId, playerName } = socket.handshake.query;
  if (!(gameId in games)) {
    return;
  }
  games[gameId].connectedPlayers[playerId] = socket;
  games[gameId].playerNames[playerId] = playerName;
  if (games[gameId].host == playerId) {
    socket.on('start', (gameType, twoPlayer) => {
      if (
        !games[gameId].started &&
        games[gameId].players.length == Object.keys(games[gameId].connectedPlayers).length
      ) {
        games[gameId].started = true;
        games[gameId].players.forEach((pId) =>
          games[gameId].connectedPlayers[pId].emit(
            'start',
            games[gameId].playerNames,
            gameType,
            twoPlayer
          )
        );
      }
    });
  }
  socket.on('update', (data) => {
    // console.log(games[gameId].players);
    // console.log(Object.keys(games[gameId].connectedPlayers));
    games[gameId].players.forEach(
      (pId) => pId != playerId && games[gameId].connectedPlayers[pId].emit('update', data)
    );
  });
});

const MAX_GAMES = 1000;

app.get('/connect', (req, res) => {
  const { id, playerId } = req.query;
  if (id in games) {
    if (games[id].players.indexOf(playerId) == -1) {
      games[id].players.push(playerId);
    }
    res.json({ found: true });
  } else {
    res.json({ found: false });
  }
});
app.get('/create', (req, res) => {
  const { playerId } = req.query;
  if (Object.keys(games).length >= MAX_GAMES) {
    res.json({ error: 'Too many games.' });
  } else {
    const id = GenerateId();
    games[id] = {
      host: playerId,
      players: [playerId],
      connectedPlayers: {},
      started: false,
      playerNames: {},
    };
    res.json({ id });
  }
});
app.get('/start', (req, res) => {});

app.use(express.static('html'));

httpServer.listen(8000, () => {});
