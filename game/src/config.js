// Gobble Dash tuning: every speed, timer and colour in one place.
export const VIEW_W = 960;
export const VIEW_H = 540;
export const WALL = 28; // arena wall thickness in pixels

export const TURKEY = {
  radius: 16,
  walkSpeed: 205,
  sprintSpeed: 300,
  dashSpeed: 560,
  dashTime: 0.16,
  dashCooldown: 1.1,
  staminaMax: 100,
  staminaDrain: 34,
  staminaRegen: 22,
  invulnerableTime: 1.4,
  maxHearts: 3,
};

export const FARMER = {
  radius: 18,
  patrolSpeed: 92,
  searchSpeed: 128,
  chaseSpeed: 196,
  visionRange: 250,
  visionHalfAngle: 0.62, // radians either side of facing
  knifeRange: 330,
  knifeWindup: 0.45,
  knifeCooldown: 2.1,
  knifeSpeed: 380,
  loseSightTime: 2.2,
  searchTime: 4.5,
  stunTime: 1.1,
};

export const SCORE = {
  corn: 100,
  feather: 250,
  closeShave: 50,
  stageClear: 400,
  heartBonus: 300,
};

export const CORN_PER_STAGE = 3;

// Stage difficulty grows from farmyard to kitchen.
export const STAGE_TUNING = [
  { farmerSpeedMul: 0.92, visionMul: 0.92, knifeCooldownMul: 1.25 },
  { farmerSpeedMul: 1.0, visionMul: 1.0, knifeCooldownMul: 1.0 },
  { farmerSpeedMul: 1.1, visionMul: 1.08, knifeCooldownMul: 0.82 },
];

export const PALETTE = {
  cream: '#fff3d6',
  ink: '#33200f',
  turkeyBody: '#8a5a33',
  turkeyDark: '#6b4226',
  turkeyTail: '#b5772f',
  turkeyTailTip: '#e8b34b',
  wattle: '#d64541',
  beak: '#f2a541',
  farmerSkin: '#f0c297',
  farmerShirt: '#b23a2e',
  farmerOveralls: '#3e5f8a',
  farmerHat: '#e8c15a',
  corn: '#f7c948',
  cornLeaf: '#5f9e4d',
  hay: '#e3b341',
  hayDark: '#c08f2a',
  ovenBody: '#4a4a52',
  ovenGlow: '#ff7b2f',
  knifeBlade: '#dfe6ee',
  knifeHandle: '#7a4a2b',
  heart: '#e5484d',
  hudPanel: 'rgba(43,26,16,0.82)',
  accent: '#ffb703',
  danger: '#ff5964',
  safe: '#7bc96f',
};
