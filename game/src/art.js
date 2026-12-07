// The painted scenes. Everything the eye sees is drawn here with canvas
// gradients and shapes — no image files, no network. Two scenes:
// the cliff at dusk (the lighthouse, the cottage, the sea) and the lamp
// room inside the tower. `lit` means the great lamp burns; `dawn` is the
// win shot, when the storm breaks and morning comes up over the sea.

import { PAL, W, PLAY_H } from './config.js';
import { mulberry32, range } from './random.js';

// Stars and wave crests are seeded once, so every frame paints the same sky.
const starRng = mulberry32(20261206);
const STARS = Array.from({ length: 90 }, () => ({
  x: starRng() * W,
  y: starRng() * 300,
  r: range(starRng, 0.6, 1.8),
  tw: range(starRng, 0, Math.PI * 2),
}));
const waveRng = mulberry32(77);
const WAVES = Array.from({ length: 26 }, () => ({
  x: waveRng() * W,
  y: 340 + waveRng() * 120,
  len: range(waveRng, 30, 110),
  speed: range(waveRng, 6, 18),
  phase: range(waveRng, 0, Math.PI * 2),
}));
const cloudRng = mulberry32(41);
const CLOUDS = Array.from({ length: 6 }, () => ({
  x: cloudRng() * W,
  y: 40 + cloudRng() * 150,
  w: range(cloudRng, 140, 300),
  h: range(cloudRng, 18, 34),
  speed: range(cloudRng, 2, 5),
}));

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSky(ctx, t, dawn) {
  const g = ctx.createLinearGradient(0, 0, 0, 340);
  if (dawn) {
    g.addColorStop(0, '#3a4a7a');
    g.addColorStop(0.55, '#c97e6a');
    g.addColorStop(1, '#f7c489');
  } else {
    g.addColorStop(0, PAL.skyTop);
    g.addColorStop(0.55, PAL.skyMid);
    g.addColorStop(0.85, PAL.skyLow);
    g.addColorStop(1, PAL.horizon);
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 340);

  // Stars, fading as dawn comes.
  ctx.fillStyle = '#f6ead0';
  for (const s of STARS) {
    const a = dawn ? 0.25 : 0.35 + 0.55 * Math.abs(Math.sin(t * 0.7 + s.tw));
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Moon, low and large, clear of the tower.
  ctx.fillStyle = PAL.moon;
  ctx.beginPath();
  ctx.arc(860, 92, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(214, 196, 160, 0.5)';
  ctx.beginPath();
  ctx.arc(850, 85, 6, 0, Math.PI * 2);
  ctx.arc(870, 101, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(246, 232, 200, 0.14)';
  ctx.beginPath();
  ctx.arc(860, 92, 46, 0, Math.PI * 2);
  ctx.fill();

  // Slow clouds catching the ember light.
  for (const c of CLOUDS) {
    const x = ((c.x + t * c.speed) % (W + 320)) - 160;
    ctx.fillStyle = dawn ? 'rgba(255, 214, 170, 0.22)' : 'rgba(232, 130, 90, 0.12)';
    ellipse(ctx, x, c.y, c.w / 2, c.h / 2);
    ellipse(ctx, x + c.w * 0.28, c.y + 6, c.w * 0.3, c.h * 0.5);
  }
}

function drawSea(ctx, t, dawn) {
  const g = ctx.createLinearGradient(0, 330, 0, 480);
  if (dawn) {
    g.addColorStop(0, '#e8a06a');
    g.addColorStop(0.4, '#3f7d8f');
    g.addColorStop(1, '#123a4e');
  } else {
    g.addColorStop(0, PAL.horizonSoft);
    g.addColorStop(0.25, '#8a5a6a');
    g.addColorStop(0.6, PAL.seaMid);
    g.addColorStop(1, PAL.seaDeep);
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 330, W, 150);

  // The Merryweather, far out, waiting for the light — clear water
  // between the cottage and the tower, so she is never hidden.
  const shipX = 620 + Math.sin(t * 0.12) * 6;
  const shipY = 356 + Math.sin(t * 0.5) * 2;
  ctx.fillStyle = '#10182a';
  ctx.beginPath();
  ctx.moveTo(shipX - 42, shipY);
  ctx.lineTo(shipX + 42, shipY);
  ctx.lineTo(shipX + 30, shipY + 12);
  ctx.lineTo(shipX - 30, shipY + 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(shipX - 4, shipY - 34, 3, 34);
  ctx.beginPath();
  ctx.moveTo(shipX - 2, shipY - 34);
  ctx.lineTo(shipX + 22, shipY - 12);
  ctx.lineTo(shipX - 2, shipY - 12);
  ctx.closePath();
  ctx.fill();
  // Her little lantern, the only light on the water until the lamp burns.
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(shipX + 26, shipY - 4, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 217, 138, 0.25)';
  ctx.beginPath();
  ctx.arc(shipX + 26, shipY - 4, 9, 0, Math.PI * 2);
  ctx.fill();

  // Wave crests drifting.
  ctx.strokeStyle = 'rgba(180, 220, 230, 0.35)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (const wv of WAVES) {
    const x = ((wv.x + t * wv.speed) % (W + 140)) - 70;
    ctx.globalAlpha = 0.25 + 0.2 * Math.sin(t + wv.phase);
    ctx.beginPath();
    ctx.moveTo(x, wv.y);
    ctx.quadraticCurveTo(x + wv.len / 2, wv.y - 4, x + wv.len, wv.y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawCliff(ctx) {
  // The headland the lighthouse stands on.
  ctx.fillStyle = PAL.cliff;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(180, 440, 420, 462);
  ctx.quadraticCurveTo(640, 480, 860, 458);
  ctx.quadraticCurveTo(1080, 440, 1280, 466);
  ctx.lineTo(1280, PLAY_H);
  ctx.lineTo(0, PLAY_H);
  ctx.closePath();
  ctx.fill();
  // Grassy edge catching the last light.
  ctx.fillStyle = PAL.grass;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(180, 440, 420, 462);
  ctx.quadraticCurveTo(640, 480, 860, 458);
  ctx.quadraticCurveTo(1080, 440, 1280, 466);
  ctx.lineTo(1280, 478);
  ctx.quadraticCurveTo(1080, 452, 860, 470);
  ctx.quadraticCurveTo(640, 492, 420, 474);
  ctx.quadraticCurveTo(180, 452, 0, 482);
  ctx.closePath();
  ctx.fill();

  // The winding path from the cottage to the tower, thin and worn.
  ctx.strokeStyle = '#7a6547';
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(250, 520);
  ctx.quadraticCurveTo(430, 500, 560, 522);
  ctx.quadraticCurveTo(760, 548, 990, 512);
  ctx.stroke();
  ctx.strokeStyle = '#96794f';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(250, 520);
  ctx.quadraticCurveTo(430, 500, 560, 522);
  ctx.quadraticCurveTo(760, 548, 990, 512);
  ctx.stroke();
}

function drawLighthouse(ctx, t, lit, beamAngle) {
  const bx = 1000;
  const baseY = 470;
  // Tower: white bands and ember-red bands, slightly tapered.
  ctx.fillStyle = PAL.towerWhite;
  ctx.beginPath();
  ctx.moveTo(bx - 52, baseY);
  ctx.lineTo(bx - 34, 190);
  ctx.lineTo(bx + 34, 190);
  ctx.lineTo(bx + 52, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PAL.towerRed;
  ctx.beginPath();
  ctx.moveTo(bx - 47, 400);
  ctx.lineTo(bx - 40, 320);
  ctx.lineTo(bx + 40, 320);
  ctx.lineTo(bx + 47, 400);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(bx - 38, 250);
  ctx.lineTo(bx - 34, 190);
  ctx.lineTo(bx + 34, 190);
  ctx.lineTo(bx + 38, 250);
  ctx.closePath();
  ctx.fill();
  // Stone base.
  ctx.fillStyle = '#4a4038';
  ctx.beginPath();
  ctx.moveTo(bx - 62, baseY);
  ctx.lineTo(bx - 54, 428);
  ctx.lineTo(bx + 54, 428);
  ctx.lineTo(bx + 62, baseY);
  ctx.closePath();
  ctx.fill();
  // Gallery railing.
  ctx.strokeStyle = '#241f33';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(bx - 46, 190);
  ctx.lineTo(bx + 46, 190);
  ctx.moveTo(bx - 46, 176);
  ctx.lineTo(bx + 46, 176);
  ctx.stroke();
  for (let i = -4; i <= 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(bx + i * 10, 190);
    ctx.lineTo(bx + i * 10, 176);
    ctx.stroke();
  }
  // Lamp room: dark glass until lit, then a burning heart.
  ctx.fillStyle = '#1a1626';
  ctx.fillRect(bx - 30, 138, 60, 40);
  if (lit) {
    const glow = ctx.createRadialGradient(bx, 158, 4, bx, 158, 90);
    glow.addColorStop(0, 'rgba(255, 240, 190, 0.95)');
    glow.addColorStop(0.4, 'rgba(255, 210, 120, 0.45)');
    glow.addColorStop(1, 'rgba(255, 210, 120, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(bx, 158, 90, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3c8';
    ctx.beginPath();
    ctx.arc(bx, 158, 14, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#2c2740';
    ctx.fillRect(bx - 22, 144, 44, 28);
    ctx.strokeStyle = '#4a4468';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx - 22, 144, 44, 28);
    ctx.beginPath();
    ctx.moveTo(bx, 144);
    ctx.lineTo(bx, 172);
    ctx.stroke();
  }
  // Roof cap.
  ctx.fillStyle = PAL.towerRed;
  ctx.beginPath();
  ctx.moveTo(bx - 36, 140);
  ctx.lineTo(bx, 112);
  ctx.lineTo(bx + 36, 140);
  ctx.closePath();
  ctx.fill();

  // The beam, sweeping the sea when the lamp burns.
  if (lit) {
    const a = beamAngle;
    ctx.save();
    ctx.translate(bx, 158);
    ctx.rotate(a);
    const beam = ctx.createLinearGradient(0, 0, 900, 0);
    beam.addColorStop(0, 'rgba(255, 240, 190, 0.75)');
    beam.addColorStop(1, 'rgba(255, 240, 190, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(900, -95);
    ctx.lineTo(900, 95);
    ctx.lineTo(0, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // The door, with its brass keyhole.
  ctx.fillStyle = '#3a2c22';
  rr(ctx, bx - 16, baseY - 62, 32, 62, 6);
  ctx.fill();
  ctx.fillStyle = PAL.brass;
  ctx.beginPath();
  ctx.arc(bx + 8, baseY - 30, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawCottage(ctx, t, matLifted) {
  const x = 96;
  const y = 392;
  // Walls and roof.
  ctx.fillStyle = PAL.cottageWall;
  ctx.fillRect(x, y, 190, 78);
  ctx.fillStyle = PAL.cottageRoof;
  ctx.beginPath();
  ctx.moveTo(x - 14, y);
  ctx.lineTo(x + 95, y - 52);
  ctx.lineTo(x + 204, y);
  ctx.closePath();
  ctx.fill();
  // Chimney with drifting smoke.
  ctx.fillStyle = '#6a4a42';
  ctx.fillRect(x + 148, y - 78, 24, 40);
  for (let i = 0; i < 4; i += 1) {
    const sy = y - 84 - ((t * 14 + i * 22) % 88);
    const sx = x + 160 + Math.sin(t + i * 1.7) * 6 + i * 3;
    ctx.fillStyle = `rgba(220, 214, 205, ${0.22 - i * 0.045})`;
    ellipse(ctx, sx, sy, 8 + i * 3, 5 + i * 2);
  }
  // Warm window, with a supper table inside.
  ctx.fillStyle = '#4a3226';
  ctx.fillRect(x + 26, y + 20, 52, 44);
  ctx.fillStyle = PAL.windowWarm;
  ctx.fillRect(x + 31, y + 25, 42, 34);
  ctx.fillStyle = 'rgba(255, 196, 107, 0.18)';
  ctx.beginPath();
  ctx.arc(x + 52, y + 42, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3226';
  ctx.fillRect(x + 50, y + 25, 4, 34);
  ctx.fillRect(x + 31, y + 40, 42, 4);
  // Door with a doormat.
  ctx.fillStyle = '#5a3a28';
  rr(ctx, x + 118, y + 14, 46, 64, 4);
  ctx.fill();
  ctx.fillStyle = PAL.brass;
  ctx.beginPath();
  ctx.arc(x + 152, y + 48, 3, 0, Math.PI * 2);
  ctx.fill();
  // The mat: lifted, it shows the keyhole of the story.
  ctx.fillStyle = matLifted ? '#7a5c40' : '#8a6a48';
  ctx.save();
  ctx.translate(x + 141, y + 84);
  if (matLifted) ctx.rotate(-0.5);
  rr(ctx, -28, -6, 56, 12, 4);
  ctx.fill();
  ctx.restore();
  // A potted geranium by the wall.
  ctx.fillStyle = '#a03d2e';
  ctx.beginPath();
  ctx.arc(x + 12, y + 62, 5, 0, Math.PI * 2);
  ctx.arc(x + 22, y + 56, 5, 0, Math.PI * 2);
  ctx.arc(x + 6, y + 54, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3d5a3a';
  ellipse(ctx, x + 14, y + 70, 10, 4);
}

// The cliff at dusk, whole.
export function drawExterior(ctx, state, t) {
  const dawn = state.dawn;
  drawSky(ctx, t, dawn);
  drawSea(ctx, t, dawn);
  drawCliff(ctx);
  drawCottage(ctx, t, state.flags.matLifted);
  drawLighthouse(ctx, t, state.flags.lit, state.beamAngle);
}

// The lamp room inside the tower.
export function drawLampRoom(ctx, state, t) {
  // Round stone walls, lamplit.
  const g = ctx.createLinearGradient(0, 0, 0, PLAY_H);
  if (state.flags.lit) {
    g.addColorStop(0, '#6a4a2a');
    g.addColorStop(0.6, '#3a2c20');
    g.addColorStop(1, '#241a14');
  } else {
    g.addColorStop(0, '#2c2740');
    g.addColorStop(0.6, '#1e1a2e');
    g.addColorStop(1, '#14121f');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, PLAY_H);
  // Wooden floor.
  ctx.fillStyle = '#4a3524';
  ctx.fillRect(0, 470, W, PLAY_H - 470);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let y = 486; y < PLAY_H; y += 18) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  // Round porthole: the storm sea outside.
  ctx.fillStyle = '#14121f';
  ctx.beginPath();
  ctx.arc(170, 170, 92, 0, Math.PI * 2);
  ctx.fill();
  const sea = ctx.createLinearGradient(0, 90, 0, 250);
  sea.addColorStop(0, '#e07840');
  sea.addColorStop(0.5, '#14506b');
  sea.addColorStop(1, '#0d2b3a');
  ctx.fillStyle = sea;
  ctx.beginPath();
  ctx.arc(170, 170, 80, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(180, 220, 230, 0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    const wy = 130 + i * 26;
    ctx.beginPath();
    ctx.moveTo(100, wy);
    ctx.quadraticCurveTo(170, wy - 6 + Math.sin(t + i) * 3, 240, wy);
    ctx.stroke();
  }
  ctx.strokeStyle = '#8a6a48';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(170, 170, 86, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(170, 84);
  ctx.lineTo(170, 256);
  ctx.moveTo(84, 170);
  ctx.lineTo(256, 170);
  ctx.stroke();

  // The great lens: concentric glass rings on a brass pedestal.
  const lx = 640;
  const ly = 250;
  const lit = state.flags.lit;
  if (lit) {
    const glow = ctx.createRadialGradient(lx, ly, 10, lx, ly, 260);
    glow.addColorStop(0, 'rgba(255, 240, 190, 0.85)');
    glow.addColorStop(0.5, 'rgba(255, 210, 120, 0.28)');
    glow.addColorStop(1, 'rgba(255, 210, 120, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly, 260, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#6a5230';
  ctx.fillRect(lx - 90, 400, 180, 70);
  ctx.fillStyle = '#8a6a48';
  ctx.fillRect(lx - 100, 392, 200, 14);
  for (let r = 150; r > 0; r -= 30) {
    ctx.fillStyle = lit ? 'rgba(255, 236, 170, 0.85)' : 'rgba(150, 180, 200, 0.16)';
    ctx.beginPath();
    ctx.arc(lx, ly, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = lit ? '#d9a441' : '#5a5478';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  // The lamp flame.
  if (lit) {
    ctx.fillStyle = '#fff3c8';
    ctx.beginPath();
    ctx.arc(lx, ly, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff9a3c';
    ctx.beginPath();
    ctx.ellipse(lx, ly - 6, 7, 12 + Math.sin(t * 6) * 2, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#3a2c20';
    ctx.beginPath();
    ctx.arc(lx, ly, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a7a5a';
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('the wick is dry', lx, ly + 46);
    ctx.textAlign = 'left';
  }

  // Shelf with the oil can.
  ctx.fillStyle = '#5a3a28';
  ctx.fillRect(980, 180, 200, 12);
  ctx.fillRect(980, 300, 200, 12);
  if (!state.flags.oilTaken) {
    drawOilCan(ctx, 1060, 150, 1);
  }
  ctx.fillStyle = '#8a7a5a';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('lamp oil · spare wicks', 990, 172);

  // The cabinet, locked until the brass key turns.
  const cx = 1120;
  const cy = 330;
  ctx.fillStyle = '#4a2c1e';
  rr(ctx, cx - 55, cy - 60, 110, 130, 6);
  ctx.fill();
  ctx.strokeStyle = '#2c1a10';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 60);
  ctx.lineTo(cx, cy + 70);
  ctx.stroke();
  ctx.fillStyle = PAL.brass;
  ctx.beginPath();
  ctx.arc(cx, cy + 6, 5, 0, Math.PI * 2);
  ctx.fill();
  if (state.flags.cabinetOpen) {
    ctx.fillStyle = '#2c1a10';
    ctx.fillRect(cx - 48, cy - 52, 44, 116);
    if (!state.flags.matchesTaken) drawMatches(ctx, cx - 26, cy - 20, 1);
  }

  // Stairs down, back to the cliff.
  ctx.fillStyle = '#241a14';
  ctx.beginPath();
  ctx.moveTo(60, PLAY_H);
  ctx.lineTo(240, PLAY_H);
  ctx.lineTo(240, 500);
  ctx.lineTo(60, 500);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a7a5a';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('▼ down to the cliff', 76, 528);
}

// Small props, drawn where the inventory and the room need them.
export function drawOilCan(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#7a5a2e';
  rr(ctx, -16, -12, 32, 26, 5);
  ctx.fill();
  ctx.fillStyle = '#9a6f24';
  ctx.fillRect(8, -22, 14, 12);
  ctx.beginPath();
  ctx.moveTo(22, -18);
  ctx.lineTo(34, -26);
  ctx.lineTo(34, -10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PAL.brass;
  ctx.fillRect(-22, -8, 6, 16);
  ctx.restore();
}

export function drawBrassKey(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = PAL.brass;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-10, 0, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-1, 0);
  ctx.lineTo(24, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(16, 9);
  ctx.moveTo(22, 0);
  ctx.lineTo(22, 9);
  ctx.stroke();
  ctx.restore();
}

export function drawMatches(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#a03d2e';
  rr(ctx, -12, -8, 24, 18, 3);
  ctx.fill();
  ctx.fillStyle = '#efe8d8';
  ctx.fillRect(-12, -2, 24, 4);
  ctx.strokeStyle = '#c9a878';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 7, 10);
    ctx.lineTo(i * 7 + 3, 18);
    ctx.stroke();
  }
  ctx.restore();
}
