// The inventory strip: what Wren carries, in slots along the bottom.
// Click an object to select it — the slot lifts and glows gold — then
// click the place it belongs. Keys 1–3 select the same way.

import { PAL, W, INV_H, H } from './config.js';
import { drawBrassKey, drawOilCan, drawMatches } from './art.js';

function drawItemIcon(ctx, id, x, y) {
  if (id === 'key') drawBrassKey(ctx, x, y, 1.15);
  else if (id === 'oil') drawOilCan(ctx, x, y, 1.15);
  else if (id === 'matches') drawMatches(ctx, x, y, 1.15);
}

export function drawInventory(ctx, state) {
  const y = H - INV_H;
  ctx.fillStyle = 'rgba(12, 10, 24, 0.92)';
  ctx.fillRect(0, y, W, INV_H);
  ctx.strokeStyle = PAL.panelEdge;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, y);
  ctx.lineTo(W, y);
  ctx.stroke();

  ctx.fillStyle = PAL.inkDim;
  ctx.font = '700 12px Georgia, serif';
  ctx.fillText('INVENTORY', 28, y + 26);
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText('click an object, then click where it belongs', 28, y + 48);

  const slots = state.inv;
  const slotX = 420;
  slots.forEach((item, i) => {
    const x = slotX + i * 96;
    const selected = state.selected === item.id;
    const sy = selected ? y + 8 : y + 14;
    ctx.fillStyle = selected ? 'rgba(232, 182, 76, 0.22)' : 'rgba(255, 255, 255, 0.06)';
    ctx.strokeStyle = selected ? PAL.gold : '#4a4468';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.roundRect(x, sy, 84, 44, 8);
    ctx.fill();
    ctx.stroke();
    drawItemIcon(ctx, item.id, x + 42, sy + 22);
  });
  // Empty slots, faint, so the strip reads as a strip even early on.
  for (let i = slots.length; i < 3; i += 1) {
    const x = slotX + i * 96;
    ctx.strokeStyle = 'rgba(74, 68, 104, 0.5)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.roundRect(x, y + 14, 84, 44, 8);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // The selected item's name, beside the slots.
  if (state.selected) {
    const item = slots.find((it) => it.id === state.selected);
    if (item) {
      ctx.fillStyle = PAL.gold;
      ctx.font = '700 14px Georgia, serif';
      ctx.fillText(`Using: ${item.name}`, slotX + 3 * 96 + 12, y + 34);
    }
  }
}

// Which inventory slot, if any, sits under (x, y)?
export function inventoryHit(state, x, y) {
  const top = H - INV_H;
  if (y < top) return null;
  const slotX = 420;
  for (let i = 0; i < state.inv.length; i += 1) {
    const sx = slotX + i * 96;
    if (x >= sx && x <= sx + 84 && y >= top + 8 && y <= top + 58) {
      return state.inv[i].id;
    }
  }
  return null;
}
