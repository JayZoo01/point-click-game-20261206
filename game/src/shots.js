// Screenshot staging: ?shot=cover|talk|lamp|win puts the game into a
// fixed, deterministic state and freezes the clock, so every screenshot
// is a real render of the game's own code and the same URL always gives
// the same frame. The states are all reachable by playing: the cover is
// mid-puzzle on the cliff, the lamp room is mid-puzzle inside, and the
// win is the morning after the lamp is lit.

import { say } from './puzzle.js';

function stageCommon(state) {
  state.screen = 'play';
  state.startedAt = null;
  state.elapsed = 0;
  state.dialogue = null;
  state.selected = null;
  state.wren.targetX = null;
  state.wren.walking = false;
  state.wren.phase = 0;
  state.gullX = 480;
  state.gullY = 120;
}

// The cover: the cliff at dusk, Bram talking, the brass key and the oil
// can in the strip, Wren mid-path, the tower door open behind her.
export function stageCover(state) {
  stageCommon(state);
  state.scene = 'cliff';
  state.flags.talkedBram = true;
  state.flags.matLifted = true;
  state.flags.keyTaken = true;
  state.flags.doorOpen = true;
  state.flags.oilTaken = true;
  state.inv = [
    { id: 'key', name: 'Brass key' },
    { id: 'oil', name: 'Oil can' },
  ];
  state.selected = 'key';
  state.wren.x = 700;
  state.wren.y = 520;
  state.wren.dir = 1;
  state.wren.phase = 0.6;
  say(state, 'Bram', 'The key’s under the mat, same as always. Lift it and go — the ship won’t wait on the tide.');
}

// Talking to Bram, up close on the cliff, before the key is found.
export function stageTalk(state) {
  stageCommon(state);
  state.scene = 'cliff';
  state.flags.talkedBram = true;
  state.wren.x = 430;
  state.wren.y = 520;
  state.wren.dir = -1;
  say(state, 'Bram', 'You’re the new keeper? Then listen close. The lamp’s dark, the Merryweather’s out there in it, and the key’s under the mat — same as always.');
}

// Inside the tower: the lamp full, the matches in hand, the lens waiting.
export function stageLamp(state) {
  stageCommon(state);
  state.scene = 'lamp';
  state.flags.doorOpen = true;
  state.flags.oilTaken = true;
  state.flags.lampFilled = true;
  state.flags.cabinetOpen = true;
  state.flags.matchesTaken = true;
  state.inv = [
    { id: 'key', name: 'Brass key' },
    { id: 'matches', name: 'Matches' },
  ];
  state.selected = 'matches';
  state.wren.x = 560;
  state.wren.y = 520;
  state.wren.dir = 1;
  say(state, 'Wren', 'The lamp is full, the matches are dry. One strike and the night changes.');
}

// The morning after: the lamp burning, the beam sweeping, dawn breaking.
export function stageWin(state) {
  stageCommon(state);
  state.scene = 'cliff';
  state.flags.talkedBram = true;
  state.flags.matLifted = true;
  state.flags.keyTaken = true;
  state.flags.doorOpen = true;
  state.flags.oilTaken = true;
  state.flags.lampFilled = true;
  state.flags.cabinetOpen = true;
  state.flags.matchesTaken = true;
  state.flags.lit = true;
  state.dawn = true;
  state.beamAngle = Math.PI - 0.25;
  state.screen = 'win';
  state.steps = 7;
  state.elapsed = 214;
  state.wren.x = 700;
  state.wren.y = 520;
  state.wren.dir = 1;
  state.inv = [{ id: 'key', name: 'Brass key' }];
}

export function applyShot(state, name) {
  if (name === 'cover') stageCover(state);
  else if (name === 'talk') stageTalk(state);
  else if (name === 'lamp') stageLamp(state);
  else if (name === 'win') stageWin(state);
}
