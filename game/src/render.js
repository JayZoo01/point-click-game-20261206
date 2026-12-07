// The frame, composed: scene, people, hotspot hints, dialogue bar,
// inventory strip, and the title and win screens over it all. The
// cursor label — the hotspot's name beside the pointer — is drawn last,
// so the player always knows what will answer back.

import { PAL, W, H, PLAY_H, TITLE_FONT, SUB_FONT, LABEL_FONT } from './config.js';
import { drawExterior, drawLampRoom } from './art.js';
import { drawWren, drawBram, drawGull } from './character.js';
import { drawHotspotHints, drawHover } from './hotspots.js';
import { drawDialogueBar } from './dialogue.js';
import { drawInventory } from './inventory.js';

function drawTitle(ctx, state, t) {
  drawExterior(ctx, state, t);
  // Dusk darkens the scene behind the title.
  ctx.fillStyle = 'rgba(10, 8, 24, 0.55)';
  ctx.fillRect(0, 0, W, PLAY_H);
  ctx.fillStyle = '#f6ead0';
  ctx.font = TITLE_FONT;
  ctx.textAlign = 'center';
  ctx.fillText('The Last Light', W / 2, 250);
  ctx.fillText('of Emberwick', W / 2, 322);
  ctx.fillStyle = PAL.gold;
  ctx.font = SUB_FONT;
  ctx.fillText('A point-and-click tale of one dark lamp, one old sailor, and a ship out in the storm.', W / 2, 372);
  ctx.fillStyle = PAL.ink;
  ctx.font = '20px Georgia, serif';
  const blink = 0.65 + 0.35 * Math.abs(Math.sin(t * 2.2));
  ctx.globalAlpha = blink;
  ctx.fillText('— Click anywhere to begin —', W / 2, 440);
  ctx.globalAlpha = 1;
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = PAL.inkDim;
  ctx.fillText('Mouse to look · click to walk and use · 1–3 select an object · Tab wanders the hotspots · M mutes', W / 2, 486);
  ctx.textAlign = 'left';
}

function drawWin(ctx, state, t) {
  drawExterior(ctx, state, t);
  // Dawn light washing over the panel.
  ctx.fillStyle = 'rgba(10, 8, 24, 0.45)';
  ctx.fillRect(0, 0, W, PLAY_H);
  const px = W / 2 - 300;
  const py = 150;
  ctx.fillStyle = PAL.panel;
  ctx.strokeStyle = PAL.gold;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(px, py, 600, 250, 16);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PAL.gold;
  ctx.font = '700 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The light is back.', W / 2, py + 62);
  ctx.fillStyle = PAL.ink;
  ctx.font = '19px Georgia, serif';
  ctx.fillText('The beam finds the Merryweather, and she turns', W / 2, py + 108);
  ctx.fillText('for home through the breaking dawn.', W / 2, py + 136);
  ctx.fillStyle = PAL.inkDim;
  ctx.font = '17px Georgia, serif';
  const mins = Math.floor(state.elapsed / 60);
  const secs = Math.floor(state.elapsed % 60);
  ctx.fillText(`Finished in ${state.steps} deeds · ${mins}:${String(secs).padStart(2, '0')}`, W / 2, py + 182);
  ctx.fillStyle = PAL.gold;
  ctx.font = '18px Georgia, serif';
  ctx.globalAlpha = 0.65 + 0.35 * Math.abs(Math.sin(t * 2.2));
  ctx.fillText('— Press R to keep the light, another night —', W / 2, py + 222);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

export function render(ctx, state, t, mouse) {
  ctx.clearRect(0, 0, W, H);
  if (state.screen === 'title') {
    drawTitle(ctx, state, t);
    drawDialogueBar(ctx, state);
    drawInventory(ctx, state);
    return;
  }
  if (state.scene === 'cliff') {
    drawExterior(ctx, state, t);
    drawGull(ctx, state.gullX, state.gullY, t);
    drawBram(ctx, 360, 470, t);
    drawWren(ctx, state.wren.x, state.wren.y, state.wren.dir, state.wren.phase);
  } else {
    drawLampRoom(ctx, state, t);
    drawWren(ctx, state.wren.x, state.wren.y, state.wren.dir, state.wren.phase);
  }
  if (state.screen === 'play') {
    drawHotspotHints(ctx, state, t);
    if (state.hover) drawHover(ctx, state.hover, t);
  }
  // On the win screen the story is over: no hint line, just the panel.
  if (state.screen !== 'win') drawDialogueBar(ctx, state);
  drawInventory(ctx, state);
  if (state.screen === 'win') {
    drawWin(ctx, state, t);
    return;
  }

  // The cursor label: what the hotspot under the pointer will do.
  if (state.hover && state.screen === 'play' && mouse) {
    const label = state.hover.label;
    ctx.font = LABEL_FONT;
    const tw = ctx.measureText(label).width;
    let lx = mouse.x + 18;
    let ly = mouse.y - 14;
    if (lx + tw + 20 > W) lx = mouse.x - tw - 28;
    if (ly < 12) ly = mouse.y + 26;
    ctx.fillStyle = 'rgba(16, 14, 32, 0.9)';
    ctx.strokeStyle = PAL.gold;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(lx, ly - 16, tw + 20, 26, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PAL.gold;
    ctx.fillText(label, lx + 10, ly + 2);
  }
}
