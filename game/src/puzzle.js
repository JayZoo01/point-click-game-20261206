// The puzzle: one small story, five steps, each solved from what the
// scene tells you — never by combining everything with everything.
// Bram remembers what you have done, and his lines change with it.
//
// Steps: talk to Bram → key under the mat → unlock the tower door →
// take the oil can → fill the lamp → matches from the cabinet → light.
// The lamp lit is the win: the beam sweeps, dawn breaks, the ship is safe.

import { chime } from './audio.js';

export function createGame() {
  return {
    screen: 'title', // title | play | win
    scene: 'cliff', // cliff | lamp
    dawn: false,
    beamAngle: Math.PI - 0.3,
    beamSweeping: false,
    wren: { x: 640, y: 520, dir: -1, targetX: null, phase: 0, walking: false },
    flags: {
      talkedBram: false,
      matLifted: false,
      keyTaken: false,
      doorOpen: false,
      oilTaken: false,
      lampFilled: false,
      cabinetOpen: false,
      matchesTaken: false,
      lit: false,
    },
    inv: [], // { id, name } — the strip shows what Wren carries
    selected: null, // id of the selected inventory item, or null
    dialogue: null, // { speaker, text } shown in the dialogue bar
    pendingAction: null, // runs when Wren arrives at the clicked spot
    pendingScene: null,
    steps: 0,
    startedAt: null,
    elapsed: 0,
    winAt: 0,
    hover: null,
    gullX: -40,
    gullY: 120,
  };
}

export function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}

export function dismissDialogue(state) {
  state.dialogue = null;
}

function addItem(state, id, name) {
  if (!state.inv.some((it) => it.id === id)) {
    state.inv.push({ id, name });
    chime('pickup');
  }
}

// Bram remembers: the line he gives depends on how far the night has come.
export function bramLine(state) {
  const f = state.flags;
  if (f.lit) return 'There she burns, girl! The Merryweather will see her from ten miles out. You did what keepers do.';
  if (f.lampFilled) return 'She’s thirsty no more. Strike a match and give the sea its star back — the matches sleep in the cabinet, and the tower key wakes it.';
  if (f.doorOpen) return 'In you go. The oil’s on the shelf, mind the steps — and the lamp won’t drink without it.';
  if (f.keyTaken) return 'Aye, that’s the one. The tower door’s been waiting forty years for a keeper who knocks.';
  if (f.talkedBram) return 'The key’s under the mat, same as always. Lift it and go — the ship won’t wait on the tide.';
  return 'You’re the new keeper? Then listen close. The lamp’s dark, the Merryweather’s out there in it, and the key’s under the mat — same as always. Mind the wind.';
}

// Walk Wren to x, then do the action. Walking answers at once: the
// action runs the moment she arrives, never before.
export function walkTo(state, x, action) {
  state.wren.targetX = Math.max(60, Math.min(1220, x));
  state.wren.walking = true;
  state.pendingAction = action;
}

function stepDone(state) {
  state.steps += 1;
}

// What happens when Wren reaches a hotspot and uses it with no item,
// or with the selected item. Returns nothing; it says its line.
export function useHotspot(state, id) {
  const f = state.flags;
  const sel = state.selected;
  dismissDialogue(state);

  if (state.scene === 'cliff') {
    if (id === 'bram') {
      walkTo(state, 400, () => {
        f.talkedBram = true;
        chime('talk');
        say(state, 'Bram', bramLine(state));
      });
    } else if (id === 'mat') {
      walkTo(state, 260, () => {
        if (f.keyTaken) {
          say(state, 'Wren', 'Just the mat now. The key’s in my pocket, where it belongs.');
        } else {
          f.matLifted = true;
          f.keyTaken = true;
          stepDone(state);
          addItem(state, 'key', 'Brass key');
          say(state, 'Wren', 'Under the mat — a brass key, warm from the cottage wall. This opens the tower.');
        }
      });
    } else if (id === 'door') {
      walkTo(state, 940, () => {
        if (f.doorOpen) {
          state.scene = 'lamp';
          state.wren.x = 640;
          state.wren.y = 520;
          state.wren.targetX = null;
          say(state, 'Wren', 'The lamp room. Salt, brass, and old oil — and the great lens, dark as a held breath.');
        } else if (sel === 'key') {
          f.doorOpen = true;
          stepDone(state);
          chime('unlock');
          say(state, 'Wren', 'The key turns like it was oiled yesterday. The tower door swings open — stairs wind up into the dark.');
        } else if (state.inv.some((it) => it.id === 'key')) {
          say(state, 'Wren', 'Locked. I have the key — I should select it first, then the door.');
        } else {
          chime('error');
          say(state, 'Wren', 'Locked. The keyhole is shaped like a brass key — and the mat by the cottage looks lifted often.');
        }
      });
    } else if (id === 'window') {
      walkTo(state, 190, () => {
        say(state, 'Wren', 'Supper’s laid inside — bread, cheese, and a note: “Wind NE. Ship due by midnight. — B.”');
      });
    } else if (id === 'gull') {
      say(state, 'Wren', 'The gull screams and wheels away. Even the birds are nervous tonight.');
      state.gullX = -60;
    }
    return;
  }

  // Lamp room.
  if (id === 'lamp') {
    walkTo(state, 640, () => {
      if (f.lit) {
        say(state, 'Wren', 'The lens turns, the beam sweeps, and the whole sea answers back.');
      } else if (sel === 'oil' && !f.lampFilled) {
        f.lampFilled = true;
        stepDone(state);
        state.inv = state.inv.filter((it) => it.id !== 'oil');
        state.selected = null;
        chime('pickup');
        say(state, 'Wren', 'Oil glugs into the reservoir. The wick drinks it up — now it only wants a flame.');
      } else if (sel === 'matches' && f.lampFilled) {
        lightTheLamp(state);
      } else if (!f.lampFilled) {
        chime('error');
        say(state, 'Wren', 'The wick is dry as old rope. It needs oil first — the can on the shelf.');
      } else {
        say(state, 'Wren', 'The lamp is full, but I have nothing to light it with. Matches — where would a keeper keep matches?');
      }
    });
  } else if (id === 'shelf') {
    walkTo(state, 1060, () => {
      if (f.oilTaken) {
        say(state, 'Wren', 'Only spare wicks left on the shelf.');
      } else {
        f.oilTaken = true;
        stepDone(state);
        addItem(state, 'oil', 'Oil can');
        say(state, 'Wren', 'A full can of lamp oil, heavy and honest. The lamp will drink well tonight.');
      }
    });
  } else if (id === 'cabinet') {
    walkTo(state, 1060, () => {
      if (f.cabinetOpen) {
        if (f.matchesTaken) {
          say(state, 'Wren', 'The cabinet stands open, empty but for the smell of matches.');
        } else {
          f.matchesTaken = true;
          stepDone(state);
          addItem(state, 'matches', 'Matches');
          say(state, 'Wren', 'A box of matches, dry as tinder. One strike and the night changes.');
        }
      } else if (sel === 'key') {
        f.cabinetOpen = true;
        stepDone(state);
        chime('unlock');
        say(state, 'Wren', 'The little brass lock gives way. Inside: a box of matches, waiting like a held breath.');
      } else {
        chime('error');
        say(state, 'Wren', 'Locked. A small brass lock — the tower key might fit it.');
      }
    });
  } else if (id === 'porthole') {
    walkTo(state, 170, () => {
      say(state, 'Wren', 'Through the glass: black water, white caps, and one small lantern far out. The Merryweather, waiting.');
    });
  } else if (id === 'stairs') {
    walkTo(state, 150, () => {
      state.scene = 'cliff';
      state.wren.x = 940;
      state.wren.y = 520;
      state.wren.targetX = null;
      say(state, 'Wren', 'Back out into the wind. The tower stands over me, dark — for now.');
    });
  }
}

function lightTheLamp(state) {
  const f = state.flags;
  f.lit = true;
  stepDone(state);
  state.inv = state.inv.filter((it) => it.id !== 'matches');
  state.selected = null;
  chime('light');
  say(state, 'Wren', 'The wick catches — gold, then white. The lens wakes, and the light goes out to find the ship.');
  state.pendingScene = 'dawn';
  state.beamSweeping = true;
}

// Called every frame: walks Wren, sweeps the beam, counts the clock.
export function tick(state, dt, now) {
  const w = state.wren;
  if (w.targetX !== null) {
    const dx = w.targetX - w.x;
    const step = 150 * dt;
    w.dir = dx >= 0 ? 1 : -1;
    if (Math.abs(dx) <= step) {
      w.x = w.targetX;
      w.targetX = null;
      w.walking = false;
      w.phase = 0;
      const action = state.pendingAction;
      state.pendingAction = null;
      if (action) action();
    } else {
      w.x += Math.sign(dx) * step;
      w.phase += dt * 9;
      w.walking = true;
    }
  }
  if (state.flags.lit && state.beamSweeping) {
    state.beamAngle += dt * 0.45;
    // The beam sweeps the sea to the left, finding the ship.
    if (state.beamAngle > Math.PI + 0.35) state.beamAngle = Math.PI - 0.35;
  }
  if (state.screen === 'play' && state.startedAt !== null) {
    state.elapsed = (now - state.startedAt) / 1000;
  }
  // The dawn break, a breath after the lamp catches.
  if (state.pendingScene === 'dawn' && state.flags.lit) {
    state.winAt += dt;
    if (state.winAt > 2.2) {
      state.pendingScene = null;
      state.scene = 'cliff';
      state.dawn = true;
      state.wren.x = 640;
      state.wren.y = 520;
      state.wren.targetX = null;
      state.screen = 'win';
      chime('win');
    }
  }
  // The gull crosses now and then.
  if (state.scene === 'cliff') {
    state.gullX += dt * 46;
    if (state.gullX > 1340) {
      state.gullX = -60;
      state.gullY = 90 + Math.random() * 120;
    }
  }
}

export function startGame(state, now) {
  state.screen = 'play';
  state.startedAt = now;
  say(state, 'Wren', 'First night as keeper, and the lamp is dark. Bram is waiting by the cottage — keepers talk to keepers.');
}

export function restart(state, now) {
  const fresh = createGame();
  Object.assign(state, fresh);
  startGame(state, now);
}
