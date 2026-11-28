// The turkey: movement, sprint stamina, dash, hiding and drawing.
import { TURKEY, PALETTE } from './config.js';
import { moveDirection, sprintHeld, takeDash, input } from './input.js';
import { collideWithSolids, insideCircle } from './world.js';

export function makeTurkey(start) {
  return {
    x: start.x,
    y: start.y,
    r: TURKEY.radius,
    vx: 0,
    vy: 0,
    facing: -Math.PI / 2,
    hearts: TURKEY.maxHearts,
    stamina: TURKEY.staminaMax,
    dashTimer: 0,
    dashCooldown: 0,
    dashDirX: 0,
    dashDirY: -1,
    invulnerable: 0,
    hidden: false,
    moving: false,
    stepPhase: 0,
    hurtFlash: 0,
  };
}

// Advance the turkey one step; returns events the caller turns into sound.
export function updateTurkey(turkey, stage, dt) {
  const events = [];
  const dir = moveDirection();
  turkey.moving = dir.x !== 0 || dir.y !== 0;
  if (turkey.moving) turkey.facing = Math.atan2(dir.y, dir.x);

  turkey.dashCooldown = Math.max(0, turkey.dashCooldown - dt);
  turkey.invulnerable = Math.max(0, turkey.invulnerable - dt);
  turkey.hurtFlash = Math.max(0, turkey.hurtFlash - dt);

  const inMud = stage.mudPuddles.some((puddle) => insideCircle(turkey.x, turkey.y, puddle));
  turkey.hidden = stage.hideSpots.some((spot) => insideCircle(turkey.x, turkey.y, spot)) && !sprintHeld();

  if (takeDash() && turkey.dashCooldown <= 0 && turkey.dashTimer <= 0) {
    // Dash toward the mouse when it is away from the turkey, else facing.
    const toMouseX = input.mouseX - turkey.x;
    const toMouseY = input.mouseY - turkey.y;
    const mouseDist = Math.hypot(toMouseX, toMouseY);
    if (mouseDist > 24) {
      turkey.dashDirX = toMouseX / mouseDist;
      turkey.dashDirY = toMouseY / mouseDist;
    } else if (turkey.moving) {
      turkey.dashDirX = dir.x;
      turkey.dashDirY = dir.y;
    } else {
      turkey.dashDirX = Math.cos(turkey.facing);
      turkey.dashDirY = Math.sin(turkey.facing);
    }
    turkey.facing = Math.atan2(turkey.dashDirY, turkey.dashDirX);
    turkey.dashTimer = TURKEY.dashTime;
    turkey.dashCooldown = TURKEY.dashCooldown;
    events.push('dash');
  }

  const sprinting = sprintHeld() && turkey.moving && turkey.stamina > 1 && turkey.dashTimer <= 0;
  if (sprinting) {
    turkey.stamina = Math.max(0, turkey.stamina - TURKEY.staminaDrain * dt);
  } else {
    turkey.stamina = Math.min(TURKEY.staminaMax, turkey.stamina + TURKEY.staminaRegen * dt);
  }

  let speed = sprinting ? TURKEY.sprintSpeed : TURKEY.walkSpeed;
  if (inMud) speed *= 0.55;
  if (turkey.dashTimer > 0) {
    turkey.dashTimer -= dt;
    turkey.vx = turkey.dashDirX * TURKEY.dashSpeed;
    turkey.vy = turkey.dashDirY * TURKEY.dashSpeed;
  } else {
    turkey.vx = dir.x * speed;
    turkey.vy = dir.y * speed;
  }
  turkey.x += turkey.vx * dt;
  turkey.y += turkey.vy * dt;
  collideWithSolids(turkey, stage);
  if (turkey.moving || turkey.dashTimer > 0) turkey.stepPhase += dt * 14;
  return events;
}

// Apply a hit: lose a heart unless invulnerable; knock the turkey away.
export function hurtTurkey(turkey, fromX, fromY) {
  if (turkey.invulnerable > 0 || turkey.dashTimer > 0) return false;
  turkey.hearts -= 1;
  turkey.invulnerable = TURKEY.invulnerableTime;
  turkey.hurtFlash = 0.35;
  const dx = turkey.x - fromX;
  const dy = turkey.y - fromY;
  const len = Math.hypot(dx, dy) || 1;
  turkey.x += (dx / len) * 34;
  turkey.y += (dy / len) * 34;
  return true;
}

export function drawTurkey(ctx, turkey, time) {
  const blink = turkey.invulnerable > 0 && Math.floor(time * 14) % 2 === 0;
  ctx.save();
  ctx.translate(turkey.x, turkey.y);
  // Soft shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(2, 10, 17, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.rotate(turkey.facing + Math.PI / 2);
  ctx.globalAlpha = blink ? 0.45 : turkey.hidden ? 0.75 : 1;
  // Tail fan behind the body.
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.32);
    ctx.fillStyle = PALETTE.turkeyTail;
    ctx.beginPath();
    ctx.ellipse(0, 17, 6, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyTailTip;
    ctx.beginPath();
    ctx.ellipse(0, 26, 5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Feet paddling while moving.
  const stride = turkey.moving ? Math.sin(turkey.stepPhase) * 5 : 0;
  ctx.strokeStyle = PALETTE.beak;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-6, 8);
  ctx.lineTo(-7, 14 + stride);
  ctx.moveTo(6, 8);
  ctx.lineTo(7, 14 - stride);
  ctx.stroke();
  // Body.
  ctx.fillStyle = turkey.hurtFlash > 0 ? '#e88a7a' : PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, 0, 15, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyDark;
  ctx.beginPath();
  ctx.ellipse(-9, 2, 5, 10, 0.3, 0, Math.PI * 2);
  ctx.ellipse(9, 2, 5, 10, -0.3, 0, Math.PI * 2);
  ctx.fill();
  // Head, beak and wattle.
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.arc(0, -16, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.beak;
  ctx.beginPath();
  ctx.moveTo(-4, -21);
  ctx.lineTo(4, -21);
  ctx.lineTo(0, -28);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wattle;
  ctx.beginPath();
  ctx.ellipse(0, -12, 3, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(-3, -18, 1.6, 0, Math.PI * 2);
  ctx.arc(3, -18, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (turkey.hidden) {
    ctx.save();
    ctx.fillStyle = PALETTE.safe;
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDDEN', turkey.x, turkey.y - 34);
    ctx.restore();
  }
}
