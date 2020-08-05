import { MovePlayer } from '../player.js';

export class DoubleMode {
  constructor(mode, isHost) {
    this.mode1 = new mode(isHost);
    this.mode2 = new mode(false, /* hitKey= */ 16);
  }

  playerDead(objects) {
    this.mode1.playerDead(objects);
  }

  player2Dead(objects) {
    this.mode2.playerDead(objects);
  }

  updateHostObjects(objects) {
    return this.mode1.updateHostObjects(objects);
  }

  updatePlayerObjects(objects, update) {
    Object.assign(update, this.mode1.updatePlayerObjects(objects, update));
    const p2Move = MovePlayer(objects[this.playerId + '_'], this.playerId + '_', 5, [
      38,
      40,
      37,
      39,
    ]);
    Object.assign(update, p2Move);
    Object.assign(update, this.mode2.updatePlayerObjects(objects, update));
    if (this.playerId in update && update[this.playerId].dead === true) {
      this.mode1.playerDead();
    }
    if (this.playerId + '_' in update && update[this.playerId + '_'].dead === true) {
      this.mode2.playerDead();
    }
    return update;
  }

  initHostObjects(objects) {
    this.mode1.initHostObjects(objects);
  }

  initPlayerObjects(objects, playerId) {
    this.playerId = playerId;
    this.mode1.initPlayerObjects(objects, playerId);
    this.mode2.initPlayerObjects(objects, playerId + '_');
  }
}
