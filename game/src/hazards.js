// Dangers and pickups: flying carving knives, hot ovens, corn and feathers.
import { FARMER, PALETTE, SCORE } from './config.js';
import { ARENA } from './world.js';

export function makeHazards(stage) {
  return {
    knives: [],
    corn: stage.corn.map((spot) => ({ x: spot.x, y: spot.y, taken: false, bob: Math.random() * 6 })),
    feather: { x: stage.feather.x, y: stage.feather.y, taken: false },
    ovenHeat: 0,
  };
}

// Launch a knife from the farmer toward the turkey's current spot.
export function throwKnife(hazards, farmer, turkey) {
  const dx = turkey.x - farmer.x;
  const dy = turkey.y - farmer.y;
  const dist = Math.hypot(dx, dy) || 1;
  hazards.knives.push({
    x: farmer.x + (dx / dist) * 20,
    y: farmer.y + (dy / dist) * 20,
    vx: (dx / dist) * FARMER.knifeSpeed,
    vy: (dy / dist) * FARMER.knifeSpeed,
    angle: Math.atan2(dy, dx),
    spin: 0,
    life: 2.4,
    closeShaveCounted: false,
  });
}

function knifeHitsSolid(knife, stage) {
  if (knife.x < ARENA.left || knife.x > ARENA.right || knife.y < ARENA.top || knife.y > ARENA.bottom) return true;
  const solids = stage.obstacles.concat(stage.ovens);
  return solids.some(
    (rect) => knife.x > rect.x - 3 && knife.x < rect.x + rect.w + 3 && knife.y > rect.y - 3 && knife.y < rect.y + rect.h + 3,
  );
}

// Advance knives, ovens and pickups; returns score events for the caller.
export function updateHazards(hazards, turkey, stage, dt) {
  const events = [];
  hazards.ovenHeat = (hazards.ovenHeat + dt) % 1;

  for (const knife of hazards.knives) {
    knife.x += knife.vx * dt;
    knife.y += knife.vy * dt;
    knife.spin += dt * 18;
    knife.life -= dt;
    const dist = Math.hypot(knife.x - turkey.x, knife.y - turkey.y);
    if (dist < turkey.r + 7) {
      knife.life = 0;
      events.push({ type: 'knife-hit', x: knife.x, y: knife.y });
    } else if (!knife.closeShaveCounted && dist < turkey.r + 22 && turkey.dashTimer > 0) {
      knife.closeShaveCounted = true;
      events.push({ type: 'close-shave', x: turkey.x, y: turkey.y - 24, points: SCORE.closeShave });
    }
    if (knifeHitsSolid(knife, stage)) knife.life = Math.min(knife.life, 0);
  }
  hazards.knives = hazards.knives.filter((knife) => knife.life > 0);

  // Ovens burn on contact with their hot front zone.
  for (const oven of stage.ovens) {
    const hot = { x: oven.x - 6, y: oven.y - 6, w: oven.w + 12, h: oven.h + 12 };
    const nearX = Math.max(hot.x, Math.min(hot.x + hot.w, turkey.x));
    const nearY = Math.max(hot.y, Math.min(hot.y + hot.h, turkey.y));
    if (Math.hypot(turkey.x - nearX, turkey.y - nearY) < turkey.r) {
      events.push({ type: 'oven-hit', x: nearX, y: nearY });
    }
  }

  for (const cob of hazards.corn) {
    if (!cob.taken && Math.hypot(cob.x - turkey.x, cob.y - turkey.y) < turkey.r + 12) {
      cob.taken = true;
      events.push({ type: 'corn', x: cob.x, y: cob.y, points: SCORE.corn });
    }
  }
  if (!hazards.feather.taken && Math.hypot(hazards.feather.x - turkey.x, hazards.feather.y - turkey.y) < turkey.r + 12) {
    hazards.feather.taken = true;
    events.push({ type: 'feather', x: hazards.feather.x, y: hazards.feather.y, points: SCORE.feather });
  }
  return events;
}

export function cornCollected(hazards) {
  return hazards.corn.filter((cob) => cob.taken).length;
}

export function drawCorn(ctx, cob, time) {
  if (cob.taken) return;
  const bobY = Math.sin(time * 3 + cob.bob) * 3;
  ctx.save();
  ctx.translate(cob.x, cob.y + bobY);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(1, 10 - bobY, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.cornLeaf;
  ctx.beginPath();
  ctx.ellipse(-7, 6, 5, 9, 0.5, 0, Math.PI * 2);
  ctx.ellipse(7, 6, 5, 9, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.corn;
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9a521';
  ctx.lineWidth = 1.4;
  for (let row = -2; row <= 2; row++) {
    ctx.beginPath();
    ctx.moveTo(-7, row * 5);
    ctx.lineTo(7, row * 5);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawFeather(ctx, feather, time) {
  if (feather.taken) return;
  const bobY = Math.sin(time * 2.4) * 3;
  ctx.save();
  ctx.translate(feather.x, feather.y + bobY);
  ctx.rotate(Math.sin(time * 2) * 0.25);
  ctx.fillStyle = PALETTE.accent;
  ctx.beginPath();
  ctx.ellipse(0, 0, 6, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c77d0a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, -13);
  ctx.lineTo(0, 15);
  ctx.stroke();
  ctx.restore();
}

export function drawKnife(ctx, knife) {
  ctx.save();
  ctx.translate(knife.x, knife.y);
  ctx.rotate(knife.angle + knife.spin);
  ctx.fillStyle = PALETTE.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(0, -3);
  ctx.lineTo(16, 0);
  ctx.lineTo(0, 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.knifeHandle;
  ctx.fillRect(-10, -2.5, 10, 5);
  ctx.restore();
}

export function drawOven(ctx, oven, heatPhase) {
  ctx.save();
  ctx.fillStyle = PALETTE.ovenBody;
  ctx.fillRect(oven.x, oven.y, oven.w, oven.h);
  ctx.fillStyle = '#33333b';
  ctx.fillRect(oven.x + 8, oven.y + 14, oven.w - 16, oven.h - 22);
  const glow = 0.55 + Math.sin(heatPhase * Math.PI * 2) * 0.25;
  ctx.fillStyle = `rgba(255,123,47,${glow})`;
  ctx.fillRect(oven.x + 13, oven.y + 19, oven.w - 26, oven.h - 32);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(oven.x + 20, oven.y + 26, oven.w - 40, 6);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OVEN', oven.x + oven.w / 2, oven.y + 11);
  // Heat shimmer above the oven.
  ctx.strokeStyle = 'rgba(255,150,80,0.65)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const waveX = oven.x + 18 + i * ((oven.w - 36) / 2);
    const lift = (heatPhase + i * 0.33) % 1;
    ctx.beginPath();
    ctx.moveTo(waveX, oven.y - 4 - lift * 8);
    ctx.quadraticCurveTo(waveX + 4, oven.y - 10 - lift * 8, waveX, oven.y - 16 - lift * 8);
    ctx.stroke();
  }
  ctx.restore();
}
