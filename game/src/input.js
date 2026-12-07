// Input: mouse and keyboard, translated into game coordinates.
// The canvas is fixed at 1280×720 and letterboxed by CSS, so every
// pointer position is scaled back through the canvas's own rectangle.

import { W, H } from './config.js';
import { hitHotspot, hotspotsFor } from './hotspots.js';
import { inventoryHit } from './inventory.js';
import { useHotspot, dismissDialogue, startGame, restart, walkTo, say } from './puzzle.js';
import { chime, toggleMute } from './audio.js';

export function createInput(canvas, state) {
  const mouse = { x: 0, y: 0, inside: false };

  function toGame(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * W,
      y: ((e.clientY - r.top) / r.height) * H,
    };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toGame(e);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
    if (state.screen === 'play' && !state.dialogue) {
      state.hover = hitHotspot(state, p.x, p.y);
    } else {
      state.hover = null;
    }
    canvas.style.cursor = state.hover ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    mouse.inside = false;
    state.hover = null;
  });

  canvas.addEventListener('click', (e) => {
    const p = toGame(e);
    mouse.x = p.x;
    mouse.y = p.y;
    handleClick(state, p.x, p.y);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'm' || e.key === 'M') {
      const muted = toggleMute();
      state.dialogue = { speaker: 'Wren', text: muted ? 'The night goes quiet.' : 'The night hums again.' };
      return;
    }
    if (state.screen === 'title') {
      if (e.key === 'Enter' || e.key === ' ') startGame(state, performance.now());
      return;
    }
    if (state.screen === 'win') {
      if (e.key === 'r' || e.key === 'R') restart(state, performance.now());
      return;
    }
    if (e.key === 'Escape') {
      if (state.dialogue) dismissDialogue(state);
      state.selected = null;
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      cycleHotspot(state);
      return;
    }
    if (e.key === 'Enter') {
      if (state.hover) useHotspot(state, state.hover.id);
      return;
    }
    const num = Number.parseInt(e.key, 10);
    if (num >= 1 && num <= state.inv.length) {
      const id = state.inv[num - 1].id;
      state.selected = state.selected === id ? null : id;
      chime('talk');
    }
  });

  return mouse;
}

// Tab walks the hotspots in order, moving the keeper's attention with it.
function cycleHotspot(state) {
  const list = hotspotsFor(state);
  if (!list.length) return;
  const cur = list.findIndex((h) => state.hover && h.id === state.hover.id);
  state.hover = list[(cur + 1) % list.length];
}

function handleClick(state, x, y) {
  if (state.screen === 'title') {
    startGame(state, performance.now());
    return;
  }
  if (state.screen === 'win') return;
  // A line up is dismissed by the click, and the click ends there.
  if (state.dialogue) {
    dismissDialogue(state);
    return;
  }
  // Inventory first: a click on a slot selects, never walks.
  const item = inventoryHit(state, x, y);
  if (item) {
    state.selected = state.selected === item ? null : item;
    chime('talk');
    return;
  }
  const hs = hitHotspot(state, x, y);
  if (hs) {
    useHotspot(state, hs.id);
  } else if (state.scene === 'cliff' && y < 556) {
    // An empty click is a walk: Wren strolls to the path.
    walkTo(state, x, () => {
      if (Math.random() < 0.5) say(state, 'Wren', 'Wind, salt, and the smell of rain that hasn’t fallen yet.');
    });
  }
}
