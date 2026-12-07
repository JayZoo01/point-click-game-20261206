// The Last Light of Emberwick — configuration.
// One place for every number the game tunes by: canvas size, palette,
// layout of the dialogue bar and inventory strip, and walk speed.
// Nothing here loads anything; the game is plain canvas paint.

export const W = 1280;
export const H = 720;

// The dialogue bar sits above the inventory strip at the bottom.
export const DIALOGUE_H = 96;
export const INV_H = 68;
export const PLAY_H = H - DIALOGUE_H - INV_H;

// Walk speed of the keeper, in canvas pixels per second.
export const WALK_SPEED = 150;

// Palette: one dusk, painted in three bands — indigo sky, ember horizon,
// teal sea — with warm amber light wherever a lamp burns.
export const PAL = {
  skyTop: '#141a38',
  skyMid: '#2c2a55',
  skyLow: '#7a4a63',
  horizon: '#e07840',
  horizonSoft: '#f2a35e',
  seaDeep: '#0d2b3a',
  seaMid: '#14506b',
  seaLight: '#2b7d8f',
  moon: '#f6e8c8',
  cliff: '#1c1a2e',
  cliffEdge: '#2e2a4a',
  grass: '#3d5a3a',
  towerWhite: '#e8ddc8',
  towerRed: '#a03d2e',
  towerDark: '#241f33',
  cottageWall: '#c9a878',
  cottageRoof: '#5a3230',
  windowWarm: '#ffc46b',
  windowGlow: 'rgba(255, 196, 107, 0.35)',
  cloak: '#b3312a',
  cloakDark: '#7e211d',
  skin: '#f0c9a0',
  hair: '#3a2a1e',
  peacoat: '#2b3a55',
  beard: '#e8e4da',
  brass: '#d9a441',
  brassDark: '#9a6f24',
  oil: '#7a5a2e',
  ink: '#efe8d8',
  inkDim: '#b9b2a2',
  panel: 'rgba(16, 14, 32, 0.82)',
  panelEdge: '#5a4a78',
  gold: '#e8b64c',
  hotspotGlow: 'rgba(232, 182, 76, 0.55)',
  beam: 'rgba(255, 236, 170, 0.28)',
};

// Hotspot label shown beside the cursor while hovering.
export const LABEL_FONT = '600 15px Georgia, serif';
export const DIALOGUE_FONT = '17px Georgia, serif';
export const DIALOGUE_NAME_FONT = '700 14px Georgia, serif';
export const TITLE_FONT = '700 64px Georgia, serif';
export const SUB_FONT = 'italic 21px Georgia, serif';
