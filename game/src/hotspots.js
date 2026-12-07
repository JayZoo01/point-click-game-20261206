// Hotspots: the things in the scene that answer back. Each one knows its
// place, its label (which changes as the story moves), and how it looks:
// a soft golden shimmer that says "usable" even in a still screenshot,
// and a bright glow with a label while the cursor rests on it.

import { PAL } from './config.js';

function labelFor(state, id) {
  const f = state.flags;
  if (state.scene === 'cliff') {
    if (id === 'bram') return f.talkedBram ? 'Talk to Bram' : 'Talk to Bram — the old sailor';
    if (id === 'mat') return f.keyTaken ? 'The doormat' : 'Lift the doormat';
    if (id === 'door') return f.doorOpen ? 'Enter the tower' : 'The tower door — locked';
    if (id === 'window') return 'Peer through the window';
    if (id === 'gull') return 'A gull';
  } else {
    if (id === 'lamp') {
      if (f.lit) return 'The great lamp — burning!';
      if (f.lampFilled) return 'Light the lamp';
      return 'The great lamp — the wick is dry';
    }
    if (id === 'shelf') return f.oilTaken ? 'The shelf — spare wicks' : 'Take the oil can';
    if (id === 'cabinet') return f.cabinetOpen ? 'The cabinet — open' : 'The locked cabinet';
    if (id === 'porthole') return 'Look through the porthole';
    if (id === 'stairs') return 'Down to the cliff';
  }
  return id;
}

// Hotspots for the current scene, in draw order.
export function hotspotsFor(state) {
  if (state.scene === 'cliff') {
    const list = [
      { id: 'window', x: 112, y: 404, w: 76, h: 62 },
      { id: 'mat', x: 204, y: 458, w: 70, h: 32 },
      { id: 'bram', x: 318, y: 378, w: 84, h: 100 },
      { id: 'door', x: 956, y: 380, w: 92, h: 95 },
    ];
    if (state.gullX > -30 && state.gullX < 1310) {
      list.push({ id: 'gull', x: state.gullX - 22, y: state.gullY - 16, w: 44, h: 32 });
    }
    return list.map((h) => ({ ...h, label: labelFor(state, h.id) }));
  }
  const list = [
    { id: 'porthole', x: 76, y: 76, w: 188, h: 188, circle: true },
    { id: 'lamp', x: 490, y: 100, w: 300, h: 300, circle: true },
    { id: 'shelf', x: 978, y: 118, w: 204, h: 84 },
    { id: 'cabinet', x: 1062, y: 268, w: 116, h: 134 },
    { id: 'stairs', x: 58, y: 494, w: 184, h: 62 },
  ];
  return list.map((h) => ({ ...h, label: labelFor(state, h.id) }));
}

export function hitHotspot(state, x, y) {
  const list = hotspotsFor(state);
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const h = list[i];
    if (h.circle) {
      const cx = h.x + h.w / 2;
      const cy = h.y + h.h / 2;
      const r = h.w / 2;
      if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) return h;
    } else if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
      return h;
    }
  }
  return null;
}

// The always-on shimmer: a small golden pulse on every usable hotspot,
// so the scene reads as interactive even before the cursor arrives.
export function drawHotspotHints(ctx, state, t) {
  const pulse = 0.45 + 0.3 * Math.sin(t * 2.4);
  for (const h of hotspotsFor(state)) {
    ctx.save();
    ctx.globalAlpha = pulse * 0.8;
    ctx.strokeStyle = PAL.gold;
    ctx.lineWidth = 2;
    const cx = h.x + h.w / 2;
    const cy = h.y + h.h / 2;
    if (h.circle) {
      ctx.beginPath();
      ctx.arc(cx, cy, h.w / 2 - 4 + Math.sin(t * 2.4) * 2, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      const pad = 4 + Math.sin(t * 2.4) * 1.5;
      ctx.beginPath();
      ctx.roundRect(h.x - pad, h.y - pad, h.w + pad * 2, h.h + pad * 2, 10);
      ctx.stroke();
    }
    // A small golden spark at the hotspot's heart.
    ctx.globalAlpha = pulse;
    ctx.fillStyle = PAL.gold;
    ctx.beginPath();
    ctx.arc(cx, h.y + 10, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// The hover glow: bright outline around the hotspot under the cursor.
export function drawHover(ctx, hs, t) {
  if (!hs) return;
  ctx.save();
  ctx.strokeStyle = PAL.hotspotGlow;
  ctx.lineWidth = 3;
  ctx.shadowColor = PAL.gold;
  ctx.shadowBlur = 14;
  const cx = hs.x + hs.w / 2;
  const cy = hs.y + hs.h / 2;
  if (hs.circle) {
    ctx.beginPath();
    ctx.arc(cx, cy, hs.w / 2 + 2, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.roundRect(hs.x - 3, hs.y - 3, hs.w + 6, hs.h + 6, 10);
    ctx.stroke();
  }
  ctx.restore();
}
