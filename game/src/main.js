// Entry point: canvas setup, the game loop, and the screenshot mode.
// ?shot=cover|talk|lamp|win stages a fixed scene and freezes the clock
// at t = 2.0 so the frame is deterministic; without it the game plays live.

import { W, H } from './config.js';
import { createGame, tick } from './puzzle.js';
import { render } from './render.js';
import { createInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const state = createGame();
const mouse = createInput(canvas, state);

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const shotMode = shot !== null;

if (shotMode) {
  applyShot(state, shot);
}

const status = document.getElementById('status');
function announce() {
  if (!status) return;
  if (state.screen === 'title') status.textContent = 'The Last Light of Emberwick. Click to begin.';
  else if (state.dialogue) status.textContent = `${state.dialogue.speaker}: ${state.dialogue.text}`;
  else status.textContent = 'Playing The Last Light of Emberwick.';
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  // In shot mode the clock is frozen: the same URL, the same frame.
  const t = shotMode ? 2.0 : now / 1000;
  if (!shotMode) tick(state, dt, now);
  else if (state.flags.lit && state.beamSweeping) state.beamAngle = Math.PI - 0.25;
  render(ctx, state, t, mouse);
  announce();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
