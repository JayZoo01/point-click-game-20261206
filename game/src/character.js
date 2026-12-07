// The people. Wren, the new keeper, in a red cloak that reads by
// silhouette against the dusk; Bram, the old sailor, in a navy peacoat
// with a white beard, waiting by the cottage; and a gull that crosses
// the sky when the wind is up.

import { PAL } from './config.js';

// Wren, mid-stride. dir: 1 faces right, -1 faces left.
// phase advances while she walks; 0 is standing still.
export function drawWren(ctx, x, y, dir, phase) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  const bob = phase === 0 ? 0 : Math.abs(Math.sin(phase)) * -3;
  const step = phase === 0 ? 0 : Math.sin(phase) * 7;
  ctx.translate(0, bob);

  // Cloak: one red shape, head to hem.
  ctx.fillStyle = PAL.cloak;
  ctx.beginPath();
  ctx.moveTo(0, -58);
  ctx.quadraticCurveTo(14, -52, 15, -30);
  ctx.quadraticCurveTo(17, -8, 12, 0);
  ctx.lineTo(-12, 0);
  ctx.quadraticCurveTo(-17, -8, -15, -30);
  ctx.quadraticCurveTo(-14, -52, 0, -58);
  ctx.closePath();
  ctx.fill();
  // Cloak fold and clasp.
  ctx.strokeStyle = PAL.cloakDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.lineTo(0, -6);
  ctx.stroke();
  ctx.fillStyle = PAL.brass;
  ctx.beginPath();
  ctx.arc(0, -46, 3, 0, Math.PI * 2);
  ctx.fill();
  // Hood and face.
  ctx.fillStyle = PAL.cloakDark;
  ctx.beginPath();
  ctx.arc(0, -62, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAL.skin;
  ctx.beginPath();
  ctx.arc(3, -60, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAL.hair;
  ctx.beginPath();
  ctx.arc(1, -66, 8, Math.PI, Math.PI * 2);
  ctx.fill();
  // Boots, stepping.
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.ellipse(-5 + step * 0.4, -2, 5, 3, 0, 0, Math.PI * 2);
  ctx.ellipse(6 - step * 0.4, -2, 5, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  // A small satchel at her side.
  ctx.fillStyle = '#6a4a2a';
  ctx.fillRect(-16, -28, 9, 12);
  ctx.restore();
}

// Bram, leaning on the cottage wall, cap low over his eyes.
export function drawBram(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  const sway = Math.sin(t * 0.8) * 1.5;
  ctx.translate(sway, 0);
  // Peacoat.
  ctx.fillStyle = PAL.peacoat;
  ctx.beginPath();
  ctx.moveTo(0, -64);
  ctx.quadraticCurveTo(16, -58, 17, -32);
  ctx.lineTo(18, 0);
  ctx.lineTo(-18, 0);
  ctx.lineTo(-17, -32);
  ctx.quadraticCurveTo(-16, -58, 0, -64);
  ctx.closePath();
  ctx.fill();
  // Brass buttons.
  ctx.fillStyle = PAL.brass;
  for (const by of [-48, -36, -24]) {
    ctx.beginPath();
    ctx.arc(-4, by, 2, 0, Math.PI * 2);
    ctx.arc(4, by, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // White beard and face.
  ctx.fillStyle = PAL.skin;
  ctx.beginPath();
  ctx.arc(0, -70, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAL.beard;
  ctx.beginPath();
  ctx.moveTo(-9, -66);
  ctx.quadraticCurveTo(0, -44, 9, -66);
  ctx.quadraticCurveTo(4, -58, 0, -58);
  ctx.quadraticCurveTo(-4, -58, -9, -66);
  ctx.closePath();
  ctx.fill();
  // Cap.
  ctx.fillStyle = '#1e2a44';
  ctx.beginPath();
  ctx.arc(0, -76, 11, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-12, -78, 24, 4);
  // His walking stick, planted in the grass.
  ctx.strokeStyle = '#6a4a2a';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(22, -52);
  ctx.lineTo(24, 0);
  ctx.stroke();
  ctx.restore();
}

// A gull crossing the sky; x moves with t, y bobs.
export function drawGull(ctx, x, y, t) {
  const flap = Math.sin(t * 6) * 0.5;
  ctx.strokeStyle = '#e8e4da';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 12, y);
  ctx.quadraticCurveTo(x - 5, y - 6 - flap * 6, x, y);
  ctx.quadraticCurveTo(x + 5, y - 6 - flap * 6, x + 12, y);
  ctx.stroke();
}
