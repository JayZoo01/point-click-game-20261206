// The dialogue bar: the line the game is saying right now, with the
// speaker's name above it. Bram's lines carry the story; Wren's carry
// what she notices. One line at a time, always readable at a glance.

import { PAL, W, DIALOGUE_H, INV_H, H, DIALOGUE_FONT, DIALOGUE_NAME_FONT } from './config.js';

export function drawDialogueBar(ctx, state) {
  const y = H - DIALOGUE_H - INV_H;
  ctx.fillStyle = PAL.panel;
  ctx.fillRect(0, y, W, DIALOGUE_H);
  ctx.strokeStyle = PAL.panelEdge;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, y);
  ctx.lineTo(W, y);
  ctx.stroke();

  const d = state.dialogue;
  if (!d) {
    ctx.fillStyle = PAL.inkDim;
    ctx.font = 'italic 15px Georgia, serif';
    ctx.textAlign = 'center';
    const hint = state.scene === 'cliff'
      ? 'Click something in the scene — or press Tab to wander the hotspots.'
      : 'Click something in the lamp room — Tab wanders the hotspots.';
    ctx.fillText(hint, W / 2, y + DIALOGUE_H / 2 + 5);
    ctx.textAlign = 'left';
    return;
  }
  // Speaker's name, in gold.
  ctx.fillStyle = PAL.gold;
  ctx.font = DIALOGUE_NAME_FONT;
  ctx.fillText(d.speaker.toUpperCase(), 28, y + 26);
  // The line, wrapped to the bar.
  ctx.fillStyle = PAL.ink;
  ctx.font = DIALOGUE_FONT;
  const words = d.text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > W - 120 && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  lines.slice(0, 2).forEach((ln, i) => {
    ctx.fillText(ln, 28, y + 52 + i * 24);
  });
  // "Click to continue" when a line is up.
  ctx.fillStyle = PAL.inkDim;
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('click to continue ▸', W - 24, y + DIALOGUE_H - 12);
  ctx.textAlign = 'left';
}
