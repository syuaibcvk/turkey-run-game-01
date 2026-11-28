// Stage layouts and geometry: farmyard, barn and kitchen arenas.
import { VIEW_W, VIEW_H, WALL } from './config.js';

export const ARENA = { left: WALL, top: WALL, right: VIEW_W - WALL, bottom: VIEW_H - WALL };

// Obstacle kinds: 'fence' | 'crate' | 'table' block movement and sight.
// Hide spots are walk-in circles; mud slows the turkey; ovens burn.
export const STAGES = [
  {
    name: 'Stage 1 · Farmyard',
    shortName: 'FARMYARD',
    floor: 'grass',
    turkeyStart: { x: 110, y: 440 },
    farmerStart: { x: 830, y: 120 },
    exit: { x: 850, y: 112, w: 84, h: 30, label: 'BARN DOOR' },
    obstacles: [
      { x: 250, y: 150, w: 150, h: 22, kind: 'fence' },
      { x: 560, y: 150, w: 150, h: 22, kind: 'fence' },
      { x: 250, y: 360, w: 150, h: 22, kind: 'fence' },
      { x: 560, y: 360, w: 150, h: 22, kind: 'fence' },
      { x: 455, y: 240, w: 50, h: 50, kind: 'crate' },
    ],
    hideSpots: [
      { x: 150, y: 150, r: 44 },
      { x: 810, y: 300, r: 44 },
      { x: 480, y: 440, r: 44 },
    ],
    mudPuddles: [
      { x: 480, y: 130, r: 42 },
      { x: 180, y: 320, r: 36 },
    ],
    ovens: [],
    corn: [
      { x: 150, y: 250 },
      { x: 480, y: 330 },
      { x: 810, y: 170 },
    ],
    feather: { x: 640, y: 110 },
    patrol: [
      { x: 180, y: 110 },
      { x: 780, y: 110 },
      { x: 780, y: 430 },
      { x: 180, y: 430 },
    ],
  },
  {
    name: 'Stage 2 · The Barn',
    shortName: 'THE BARN',
    floor: 'wood',
    turkeyStart: { x: 110, y: 120 },
    farmerStart: { x: 480, y: 270 },
    exit: { x: 850, y: 470, w: 84, h: 30, label: 'BACK DOOR' },
    obstacles: [
      { x: 220, y: 120, w: 60, h: 60, kind: 'crate' },
      { x: 680, y: 120, w: 60, h: 60, kind: 'crate' },
      { x: 220, y: 360, w: 60, h: 60, kind: 'crate' },
      { x: 680, y: 360, w: 60, h: 60, kind: 'crate' },
      { x: 400, y: 90, w: 160, h: 24, kind: 'fence' },
      { x: 400, y: 426, w: 160, h: 24, kind: 'fence' },
      { x: 455, y: 245, w: 50, h: 50, kind: 'crate' },
    ],
    hideSpots: [
      { x: 130, y: 270, r: 46 },
      { x: 830, y: 270, r: 46 },
      { x: 480, y: 150, r: 40 },
    ],
    mudPuddles: [{ x: 480, y: 390, r: 38 }],
    ovens: [],
    corn: [
      { x: 850, y: 110 },
      { x: 110, y: 440 },
      { x: 480, y: 330 },
    ],
    feather: { x: 850, y: 430 },
    patrol: [
      { x: 480, y: 110 },
      { x: 830, y: 270 },
      { x: 480, y: 430 },
      { x: 130, y: 270 },
    ],
  },
  {
    name: 'Stage 3 · The Kitchen',
    shortName: 'THE KITCHEN',
    floor: 'tile',
    turkeyStart: { x: 110, y: 440 },
    farmerStart: { x: 830, y: 440 },
    exit: { x: 850, y: 112, w: 84, h: 30, label: 'WINDOW' },
    obstacles: [
      { x: 200, y: 200, w: 170, h: 46, kind: 'table' },
      { x: 590, y: 200, w: 170, h: 46, kind: 'table' },
      { x: 395, y: 330, w: 170, h: 46, kind: 'table' },
      { x: 110, y: 90, w: 46, h: 90, kind: 'crate' },
      { x: 804, y: 330, w: 46, h: 90, kind: 'crate' },
    ],
    hideSpots: [
      { x: 480, y: 120, r: 42 },
      { x: 140, y: 300, r: 42 },
      { x: 820, y: 150, r: 42 },
    ],
    mudPuddles: [],
    ovens: [
      { x: 300, y: 84, w: 92, h: 52 },
      { x: 568, y: 84, w: 92, h: 52 },
      { x: 434, y: 440, w: 92, h: 52 },
    ],
    corn: [
      { x: 140, y: 120 },
      { x: 480, y: 270 },
      { x: 820, y: 270 },
    ],
    feather: { x: 480, y: 408 },
    patrol: [
      { x: 180, y: 140 },
      { x: 780, y: 140 },
      { x: 780, y: 430 },
      { x: 180, y: 430 },
    ],
  },
];

export function clampToArena(body) {
  body.x = Math.max(ARENA.left + body.r, Math.min(ARENA.right - body.r, body.x));
  body.y = Math.max(ARENA.top + body.r, Math.min(ARENA.bottom - body.r, body.y));
}

// Push a circle out of every solid rect (ovens count as solid too).
export function collideWithSolids(body, stage) {
  const solids = stage.obstacles.concat(stage.ovens);
  for (const rect of solids) {
    const nearX = Math.max(rect.x, Math.min(rect.x + rect.w, body.x));
    const nearY = Math.max(rect.y, Math.min(rect.y + rect.h, body.y));
    const dx = body.x - nearX;
    const dy = body.y - nearY;
    const distSq = dx * dx + dy * dy;
    if (distSq >= body.r * body.r) continue;
    if (distSq > 0.0001) {
      const dist = Math.sqrt(distSq);
      body.x = nearX + (dx / dist) * body.r;
      body.y = nearY + (dy / dist) * body.r;
    } else {
      body.y = rect.y - body.r;
    }
  }
  clampToArena(body);
}

function segmentHitsRect(x1, y1, x2, y2, rect) {
  // Slab test: true when the segment crosses the rect interior.
  const dx = x2 - x1;
  const dy = y2 - y1;
  let tMin = 0;
  let tMax = 1;
  if (Math.abs(dx) < 1e-9) {
    if (x1 < rect.x || x1 > rect.x + rect.w) return false;
  } else {
    let t1 = (rect.x - x1) / dx;
    let t2 = (rect.x + rect.w - x1) / dx;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return false;
  }
  if (Math.abs(dy) < 1e-9) {
    if (y1 < rect.y || y1 > rect.y + rect.h) return false;
  } else {
    let t1 = (rect.y - y1) / dy;
    let t2 = (rect.y + rect.h - y1) / dy;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return false;
  }
  return tMax > 0.02 && tMin < 0.98;
}

// True when nothing solid stands between two points.
export function lineOfSightClear(x1, y1, x2, y2, stage) {
  const solids = stage.obstacles.concat(stage.ovens);
  for (const rect of solids) {
    if (segmentHitsRect(x1, y1, x2, y2, rect)) return false;
  }
  return true;
}

export function insideCircle(x, y, circle) {
  const dx = x - circle.x;
  const dy = y - circle.y;
  return dx * dx + dy * dy <= circle.r * circle.r;
}

export function distanceBetween(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}
