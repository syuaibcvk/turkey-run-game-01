// The farmer: patrols, chases, searches and corners; throws carving knives.
import { FARMER, PALETTE, STAGE_TUNING } from './config.js';
import { collideWithSolids, lineOfSightClear, distanceBetween } from './world.js';

export function makeFarmer(start) {
  return {
    x: start.x,
    y: start.y,
    r: FARMER.radius,
    facing: Math.PI,
    state: 'patrol', // patrol | chase | search | stun
    patrolIndex: 0,
    lastSeenX: start.x,
    lastSeenY: start.y,
    loseTimer: 0,
    searchTimer: 0,
    searchLookTimer: 0,
    knifeTimer: 1.2,
    windup: 0,
    stunTimer: 0,
    stepPhase: 0,
    spottedFlash: 0,
    canSeeTurkey: false,
  };
}

function angleGap(a, b) {
  let gap = a - b;
  while (gap > Math.PI) gap -= Math.PI * 2;
  while (gap < -Math.PI) gap += Math.PI * 2;
  return Math.abs(gap);
}

// Sight test: range, vision cone (or point-blank), line of sight, hiding.
export function farmerSeesTurkey(farmer, turkey, stage, stageIndex) {
  if (turkey.hidden) return false;
  const tuning = STAGE_TUNING[stageIndex];
  const dist = distanceBetween(farmer, turkey);
  const range = FARMER.visionRange * tuning.visionMul;
  if (dist > range && dist > 52) return false;
  if (dist > 52) {
    const toTurkey = Math.atan2(turkey.y - farmer.y, turkey.x - farmer.x);
    if (angleGap(toTurkey, farmer.facing) > FARMER.visionHalfAngle) return false;
  }
  return lineOfSightClear(farmer.x, farmer.y, turkey.x, turkey.y, stage);
}

function moveToward(farmer, targetX, targetY, speed, stage, dt) {
  const dx = targetX - farmer.x;
  const dy = targetY - farmer.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 4) return true;
  farmer.facing = Math.atan2(dy, dx);
  farmer.x += (dx / dist) * speed * dt;
  farmer.y += (dy / dist) * speed * dt;
  farmer.stepPhase += dt * 11;
  collideWithSolids(farmer, stage);
  return dist < 14;
}

// Advance the farmer; returns events: spotted, lost, knife-thrown, grab.
export function updateFarmer(farmer, turkey, stage, stageIndex, dt, throwKnife) {
  const events = [];
  const tuning = STAGE_TUNING[stageIndex];
  farmer.spottedFlash = Math.max(0, farmer.spottedFlash - dt);
  farmer.canSeeTurkey = farmer.state !== 'stun' && farmerSeesTurkey(farmer, turkey, stage, stageIndex);

  if (farmer.state === 'stun') {
    farmer.stunTimer -= dt;
    if (farmer.stunTimer <= 0) farmer.state = 'search';
    return events;
  }

  if (farmer.canSeeTurkey) {
    if (farmer.state !== 'chase') {
      farmer.spottedFlash = 0.7;
      events.push('spotted');
    }
    farmer.state = 'chase';
    farmer.lastSeenX = turkey.x;
    farmer.lastSeenY = turkey.y;
    farmer.loseTimer = 0;
  } else if (farmer.state === 'chase') {
    farmer.loseTimer += dt;
    if (farmer.loseTimer >= FARMER.loseSightTime) {
      farmer.state = 'search';
      farmer.searchTimer = FARMER.searchTime;
      farmer.searchLookTimer = 0;
      events.push('lost');
    }
  }

  if (farmer.state === 'patrol') {
    const waypoint = stage.patrol[farmer.patrolIndex % stage.patrol.length];
    if (moveToward(farmer, waypoint.x, waypoint.y, FARMER.patrolSpeed * tuning.farmerSpeedMul, stage, dt)) {
      farmer.patrolIndex += 1;
    }
  } else if (farmer.state === 'chase') {
    // Cornering: the farmer quickens when the turkey is near a wall.
    const nearWall = turkey.x < 90 || turkey.x > 870 || turkey.y < 90 || turkey.y > 450;
    const speed = FARMER.chaseSpeed * tuning.farmerSpeedMul * (nearWall ? 1.07 : 1);
    moveToward(farmer, turkey.x, turkey.y, speed, stage, dt);
    // Knife throw: wind up with a clear telegraph, then throw.
    farmer.knifeTimer -= dt;
    const dist = distanceBetween(farmer, turkey);
    if (farmer.windup > 0) {
      farmer.windup -= dt;
      if (farmer.windup <= 0) {
        throwKnife(farmer, turkey);
        farmer.knifeTimer = FARMER.knifeCooldown * tuning.knifeCooldownMul;
        events.push('knife');
      }
    } else if (
      farmer.knifeTimer <= 0 &&
      dist > 90 &&
      dist < FARMER.knifeRange &&
      lineOfSightClear(farmer.x, farmer.y, turkey.x, turkey.y, stage)
    ) {
      farmer.windup = FARMER.knifeWindup;
      events.push('windup');
    }
    if (dist < farmer.r + turkey.r + 2) events.push('grab');
  } else if (farmer.state === 'search') {
    farmer.searchTimer -= dt;
    const arrived = moveToward(farmer, farmer.lastSeenX, farmer.lastSeenY, FARMER.searchSpeed * tuning.farmerSpeedMul, stage, dt);
    if (arrived) {
      farmer.searchLookTimer += dt;
      farmer.facing += dt * 2.4; // look around the last-seen spot
    }
    if (farmer.searchTimer <= 0) farmer.state = 'patrol';
  }
  return events;
}

export function stunFarmer(farmer) {
  farmer.state = 'stun';
  farmer.stunTimer = FARMER.stunTime;
  farmer.windup = 0;
  farmer.lastSeenX = farmer.x;
  farmer.lastSeenY = farmer.y;
}

export function drawFarmer(ctx, farmer, time) {
  ctx.save();
  ctx.translate(farmer.x, farmer.y);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(2, 12, 19, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Vision cone while hunting.
  if (farmer.state === 'chase' || farmer.state === 'search' || farmer.state === 'patrol') {
    ctx.save();
    ctx.rotate(farmer.facing);
    ctx.fillStyle = farmer.state === 'chase' ? 'rgba(255,89,100,0.13)' : 'rgba(255,183,3,0.10)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 150, -FARMER.visionHalfAngle, FARMER.visionHalfAngle);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.rotate(farmer.facing + Math.PI / 2);
  const stride = Math.sin(farmer.stepPhase) * 4;
  // Legs in overalls.
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(-11, 6, 8, 12 + stride);
  ctx.fillRect(3, 6, 8, 12 - stride);
  // Torso: red shirt with overall bib.
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.beginPath();
  ctx.ellipse(0, -2, 15, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(-8, -6, 16, 14);
  // Arms; right arm raises the carving knife during wind-up.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-13, -4);
  ctx.lineTo(-19, 6);
  ctx.moveTo(13, -4);
  ctx.lineTo(19, farmer.windup > 0 ? -12 : 6);
  ctx.stroke();
  if (farmer.windup > 0) {
    ctx.save();
    ctx.translate(19, -14);
    ctx.rotate(-0.6 + Math.sin(time * 30) * 0.08);
    ctx.fillStyle = PALETTE.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(4, -20);
    ctx.lineTo(8, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.knifeHandle;
    ctx.fillRect(2, 0, 5, 7);
    ctx.restore();
  }
  // Head and straw hat.
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.beginPath();
  ctx.arc(0, -16, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(0, -18, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-7, -26, 14, 7);
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(-3, -15, 1.5, 0, Math.PI * 2);
  ctx.arc(3, -15, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Alert marks: spotted flash, search question, stun stars.
  ctx.save();
  ctx.textAlign = 'center';
  if (farmer.spottedFlash > 0) {
    ctx.fillStyle = PALETTE.danger;
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText('!', farmer.x, farmer.y - 38);
  } else if (farmer.state === 'search') {
    ctx.fillStyle = PALETTE.accent;
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('?', farmer.x, farmer.y - 38);
  } else if (farmer.state === 'stun') {
    ctx.fillStyle = PALETTE.accent;
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText('✦ ✦ ✦', farmer.x, farmer.y - 38);
  }
  ctx.restore();
}
