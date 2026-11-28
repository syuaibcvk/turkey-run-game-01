// Scene rendering: floors, fences, hay, exits, particles and popups.
import { VIEW_W, VIEW_H, WALL, PALETTE } from './config.js';
import { ARENA } from './world.js';
import { drawCorn, drawFeather, drawKnife, drawOven } from './hazards.js';
import { drawTurkey } from './turkey.js';
import { drawFarmer } from './farmer.js';

export function makeParticles() {
  return { bursts: [], popups: [] };
}

export function burstFeathers(particles, x, y, count = 10) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 110;
    particles.bursts.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 30,
      life: 0.7,
      maxLife: 0.7,
      size: 3 + Math.random() * 4,
      spin: Math.random() * 6,
    });
  }
}

export function popupText(particles, x, y, text, color = PALETTE.accent) {
  particles.popups.push({ x, y, text, color, life: 1.1 });
}

export function updateParticles(particles, dt) {
  for (const p of particles.bursts) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 160 * dt;
    p.life -= dt;
  }
  particles.bursts = particles.bursts.filter((p) => p.life > 0);
  for (const p of particles.popups) {
    p.y -= 34 * dt;
    p.life -= dt;
  }
  particles.popups = particles.popups.filter((p) => p.life > 0);
}

function drawFloor(ctx, stage) {
  if (stage.floor === 'grass') {
    ctx.fillStyle = '#7a9a3d';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#86a845';
    for (let x = 0; x < VIEW_W; x += 64) {
      for (let y = 0; y < VIEW_H; y += 64) {
        if (((x + y) / 64) % 2 === 0) ctx.fillRect(x, y, 64, 64);
      }
    }
    // Scattered autumn leaves.
    ctx.fillStyle = '#c96f2e';
    const leaves = [[90, 90], [330, 470], [640, 80], [880, 470], [520, 200], [120, 380], [760, 330]];
    for (const [x, y] of leaves) {
      ctx.beginPath();
      ctx.ellipse(x, y, 7, 4, 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage.floor === 'wood') {
    ctx.fillStyle = '#8a6238';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.strokeStyle = '#75522e';
    ctx.lineWidth = 2;
    for (let y = 0; y < VIEW_H; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW_W, y);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    for (let x = 0; x < VIEW_W; x += 120) ctx.fillRect(x, 0, 3, VIEW_H);
  } else {
    ctx.fillStyle = '#e8e0cc';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    for (let x = 0; x < VIEW_W; x += 48) {
      for (let y = 0; y < VIEW_H; y += 48) {
        if (((x + y) / 48) % 2 === 0) {
          ctx.fillStyle = '#d8cdb2';
          ctx.fillRect(x, y, 48, 48);
        }
      }
    }
    ctx.strokeStyle = '#b8ab8c';
    ctx.lineWidth = 1;
    for (let x = 0; x <= VIEW_W; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, VIEW_H);
      ctx.stroke();
    }
    for (let y = 0; y <= VIEW_H; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW_W, y);
      ctx.stroke();
    }
  }
}

function drawWalls(ctx, stage) {
  ctx.fillStyle = stage.floor === 'tile' ? '#9c4a2f' : '#6e4525';
  ctx.fillRect(0, 0, VIEW_W, WALL);
  ctx.fillRect(0, VIEW_H - WALL, VIEW_W, WALL);
  ctx.fillRect(0, 0, WALL, VIEW_H);
  ctx.fillRect(VIEW_W - WALL, 0, WALL, VIEW_H);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  ctx.strokeRect(ARENA.left, ARENA.top, ARENA.right - ARENA.left, ARENA.bottom - ARENA.top);
}

function drawObstacle(ctx, rect) {
  if (rect.kind === 'fence') {
    ctx.fillStyle = '#a4713b';
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    ctx.fillStyle = '#8a5a2b';
    const posts = Math.max(2, Math.floor(rect.w / 28));
    for (let i = 0; i <= posts; i++) {
      ctx.fillRect(rect.x + (rect.w / posts) * i - 3, rect.y - 4, 6, rect.h + 8);
    }
  } else if (rect.kind === 'table') {
    ctx.fillStyle = '#7a4a2b';
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    ctx.fillStyle = '#fff6e0';
    ctx.fillRect(rect.x + 6, rect.y + 6, rect.w - 12, rect.h - 12);
    ctx.fillStyle = '#c9d6df';
    ctx.beginPath();
    ctx.arc(rect.x + rect.w / 2, rect.y + rect.h / 2, 13, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#b07d3c';
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 3;
    ctx.strokeRect(rect.x + 3, rect.y + 3, rect.w - 6, rect.h - 6);
    ctx.beginPath();
    ctx.moveTo(rect.x, rect.y);
    ctx.lineTo(rect.x + rect.w, rect.y + rect.h);
    ctx.moveTo(rect.x + rect.w, rect.y);
    ctx.lineTo(rect.x, rect.y + rect.h);
    ctx.stroke();
  }
}

function drawHideSpot(ctx, spot, stage) {
  ctx.save();
  ctx.fillStyle = stage.floor === 'tile' ? '#d9c9a3' : PALETTE.hay;
  ctx.beginPath();
  ctx.arc(spot.x, spot.y, spot.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = stage.floor === 'tile' ? '#b3a075' : PALETTE.hayDark;
  ctx.lineWidth = 3;
  for (let ring = 1; ring <= 3; ring++) {
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, (spot.r / 3.4) * ring, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(stage.floor === 'tile' ? 'HIDE' : 'HAY · HIDE', spot.x, spot.y + spot.r + 14);
  ctx.restore();
}

function drawExit(ctx, stage, unlocked, time) {
  const exit = stage.exit;
  ctx.save();
  ctx.fillStyle = unlocked ? PALETTE.safe : '#8d8d93';
  ctx.fillRect(exit.x - exit.w / 2, exit.y - exit.h / 2, exit.w, exit.h);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.strokeRect(exit.x - exit.w / 2, exit.y - exit.h / 2, exit.w, exit.h);
  if (unlocked) {
    const pulse = 0.35 + Math.sin(time * 5) * 0.15;
    ctx.fillStyle = `rgba(255,255,255,${pulse})`;
    ctx.fillRect(exit.x - exit.w / 2 + 5, exit.y - exit.h / 2 + 5, exit.w - 10, exit.h - 10);
  }
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(unlocked ? `EXIT → ${exit.label}` : `🔒 ${exit.label}`, exit.x, exit.y + 4);
  ctx.restore();
}

// Draw the whole arena for one frame.
export function drawScene(ctx, game, time) {
  const stage = game.stage;
  drawFloor(ctx, stage);
  for (const puddle of stage.mudPuddles) {
    ctx.fillStyle = '#5d4326';
    ctx.beginPath();
    ctx.ellipse(puddle.x, puddle.y, puddle.r, puddle.r * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6f5130';
    ctx.beginPath();
    ctx.ellipse(puddle.x - 8, puddle.y - 5, puddle.r * 0.4, puddle.r * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const spot of stage.hideSpots) drawHideSpot(ctx, spot, stage);
  for (const rect of stage.obstacles) drawObstacle(ctx, rect);
  for (const oven of stage.ovens) drawOven(ctx, oven, game.hazards.ovenHeat);
  drawExit(ctx, stage, game.exitUnlocked, time);
  drawWalls(ctx, stage);
  for (const cob of game.hazards.corn) drawCorn(ctx, cob, time);
  drawFeather(ctx, game.hazards.feather, time);
  drawFarmer(ctx, game.farmer, time);
  drawTurkey(ctx, game.turkey, time);
  for (const knife of game.hazards.knives) drawKnife(ctx, knife);
  // Feather bursts and score popups on top.
  for (const p of game.particles.bursts) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.spin + p.life * 6);
    ctx.fillStyle = PALETTE.turkeyTailTip;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 17px system-ui, sans-serif';
  for (const p of game.particles.popups) {
    ctx.globalAlpha = Math.min(1, p.life);
    ctx.fillStyle = p.color;
    ctx.strokeStyle = 'rgba(51,32,15,0.85)';
    ctx.lineWidth = 3;
    ctx.strokeText(p.text, p.x, p.y);
    ctx.fillText(p.text, p.x, p.y);
  }
  ctx.restore();
  if (game.turkey.hurtFlash > 0) {
    ctx.fillStyle = `rgba(229,72,77,${game.turkey.hurtFlash * 0.5})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}
