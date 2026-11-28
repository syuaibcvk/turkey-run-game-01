// HUD and screens: score bar, title, pause, caught and escaped menus.
import { VIEW_W, VIEW_H, PALETTE, CORN_PER_STAGE, TURKEY } from './config.js';
import { cornCollected } from './hazards.js';
import { isMuted } from './audio.js';

export function formatTime(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function panel(ctx, x, y, w, h, radius = 14) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = PALETTE.hudPanel;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,243,214,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawHeart(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = filled ? PALETTE.heart : 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-11, -4, -6, -12, 0, -6);
  ctx.bezierCurveTo(6, -12, 11, -4, 0, 6);
  ctx.fill();
  ctx.restore();
}

// Top HUD: hearts, score, corn goal, stage, timer, stamina and dash.
export function drawHud(ctx, game) {
  ctx.save();
  panel(ctx, 12, 8, VIEW_W - 24, 52, 12);
  for (let i = 0; i < TURKEY.maxHearts; i++) {
    drawHeart(ctx, 36 + i * 26, 34, i < game.turkey.hearts);
  }
  ctx.fillStyle = PALETTE.cream;
  ctx.textAlign = 'left';
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.fillText(`SCORE ${game.score}`, 128, 42);
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.corn;
  ctx.fillText(`🌽 ${cornCollected(game.hazards)}/${CORN_PER_STAGE}`, 300, 41);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText(game.stage.shortName, 392, 41);
  ctx.fillText(`⏱ ${formatTime(game.elapsed)}`, 548, 41);
  // Farmer alert state, readable at a glance.
  ctx.font = 'bold 16px system-ui, sans-serif';
  if (game.farmer.state === 'chase') {
    ctx.fillStyle = PALETTE.danger;
    ctx.fillText('⚠ SPOTTED!', 650, 41);
  } else if (game.farmer.state === 'search') {
    ctx.fillStyle = PALETTE.accent;
    ctx.fillText('? SEARCHING', 650, 41);
  } else if (game.turkey.hidden) {
    ctx.fillStyle = PALETTE.safe;
    ctx.fillText('HIDDEN ✓', 650, 41);
  } else {
    ctx.fillStyle = PALETTE.safe;
    ctx.fillText('UNSEEN', 650, 41);
  }
  // Stamina bar.
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(796, 24, 110, 10);
  ctx.fillStyle = game.turkey.stamina > 25 ? PALETTE.safe : PALETTE.danger;
  ctx.fillRect(796, 24, (game.turkey.stamina / TURKEY.staminaMax) * 110, 10);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText(game.turkey.dashCooldown <= 0 ? 'DASH READY (Click/Space)' : 'DASH…', 796, 50);
  if (isMuted()) {
    ctx.textAlign = 'right';
    ctx.fillText('MUTED (M)', VIEW_W - 20, 50);
  }
  ctx.restore();
  // Objective line under the bar.
  ctx.save();
  ctx.fillStyle = 'rgba(43,26,16,0.72)';
  ctx.beginPath();
  ctx.roundRect(VIEW_W / 2 - 250, 64, 500, 26, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.textAlign = 'center';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText(
    game.exitUnlocked ? 'Exit open — run for it!' : `Grab ${CORN_PER_STAGE} corn to open the exit · hide in hay · dodge knives & ovens`,
    VIEW_W / 2,
    82,
  );
  ctx.restore();
}

export function drawStageBanner(ctx, game) {
  if (game.bannerTimer <= 0) return;
  const alpha = Math.min(1, game.bannerTimer);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(43,26,16,0.78)';
  ctx.fillRect(0, VIEW_H / 2 - 52, VIEW_W, 104);
  ctx.fillStyle = PALETTE.cream;
  ctx.textAlign = 'center';
  ctx.font = 'bold 38px system-ui, sans-serif';
  ctx.fillText(game.stage.name, VIEW_W / 2, VIEW_H / 2 - 2);
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.accent;
  ctx.fillText(game.stageIndex === 2 ? 'Dodge the ovens. Reach the window!' : 'The farmer is coming — keep moving!', VIEW_W / 2, VIEW_H / 2 + 30);
  ctx.restore();
}

function drawButton(ctx, button, hover) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(button.x, button.y, button.w, button.h, 12);
  ctx.fillStyle = hover ? PALETTE.accent : '#c96f2e';
  ctx.fill();
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = hover ? PALETTE.ink : PALETTE.cream;
  ctx.textAlign = 'center';
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.fillText(button.label, button.x + button.w / 2, button.y + button.h / 2 + 7);
  ctx.restore();
}

export function titleButtons() {
  return [
    { id: 'play', label: '▶  START ESCAPE', x: VIEW_W / 2 - 140, y: 330, w: 280, h: 54 },
    { id: 'how', label: 'HOW TO PLAY', x: VIEW_W / 2 - 140, y: 396, w: 280, h: 46 },
  ];
}

export function endButtons() {
  return [{ id: 'again', label: '↻  RUN AGAIN', x: VIEW_W / 2 - 140, y: 390, w: 280, h: 54 }];
}

export function hitButton(buttons, x, y) {
  return buttons.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) ?? null;
}

export function drawTitle(ctx, game, mouseX, mouseY) {
  ctx.save();
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, '#f7b267');
  grad.addColorStop(0.55, '#e07a3f');
  grad.addColorStop(1, '#8a4b2a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Setting sun and farm silhouette.
  ctx.fillStyle = '#ffe3a3';
  ctx.beginPath();
  ctx.arc(VIEW_W / 2, 210, 86, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d3420';
  ctx.fillRect(0, 400, VIEW_W, 140);
  ctx.fillRect(70, 330, 130, 80);
  ctx.beginPath();
  ctx.moveTo(60, 332);
  ctx.lineTo(135, 292);
  ctx.lineTo(210, 332);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(740, 318, 16, 92);
  ctx.beginPath();
  ctx.arc(748, 300, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText('GOBBLE DASH', VIEW_W / 2, 112);
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillStyle = '#5d2c12';
  ctx.fillText('The Great Thanksgiving Escape', VIEW_W / 2, 148);
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText('You are the turkey. Dinner is at six. Run!', VIEW_W / 2, 196);
  // Hero turkey and farmer silhouettes flanking the title.
  drawHeroTurkey(ctx, 245, 258);
  drawHeroFarmer(ctx, 682, 258);
  for (const button of titleButtons()) {
    drawButton(ctx, button, hitButton([button], mouseX, mouseY) !== null);
  }
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText('WASD / Arrows move · Shift sprint · Click or Space dash · P pause · M mute', VIEW_W / 2, 486);
  ctx.fillText('Farmyard → Barn → Kitchen · 3 corn opens each exit', VIEW_W / 2, 510);
  ctx.restore();
}

function drawHeroTurkey(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = PALETTE.turkeyTail;
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.3);
    ctx.beginPath();
    ctx.ellipse(0, -34, 11, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, 8, 30, 32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -22, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.beak;
  ctx.beginPath();
  ctx.moveTo(-7, -30);
  ctx.lineTo(7, -30);
  ctx.lineTo(0, -42);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wattle;
  ctx.beginPath();
  ctx.ellipse(0, -14, 5, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(-5, -25, 3, 0, Math.PI * 2);
  ctx.arc(5, -25, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHeroFarmer(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.beginPath();
  ctx.ellipse(0, 14, 28, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(-15, 8, 30, 26);
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.beginPath();
  ctx.arc(0, -22, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(0, -27, 26, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-13, -42, 26, 14);
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(-5, -20, 3, 0, Math.PI * 2);
  ctx.arc(5, -20, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(24, 6);
  ctx.lineTo(38, -14);
  ctx.stroke();
  ctx.fillStyle = PALETTE.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(34, -16);
  ctx.lineTo(44, -40);
  ctx.lineTo(50, -14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawHowTo(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(43,26,16,0.94)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 36px system-ui, sans-serif';
  ctx.fillText('HOW TO PLAY', VIEW_W / 2, 84);
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.textAlign = 'left';
  const lines = [
    '🏃  WASD / Arrow keys — run.  Shift — sprint (uses stamina).',
    '💨  Click or Space — dash toward the mouse. Dash through knives!',
    '🌽  Grab 3 corn in each stage to unlock the exit, then escape.',
    '🌾  Hide in hay (don’t sprint) — the farmer loses your trail.',
    '🔪  The farmer throws carving knives. Watch the wind-up, dodge!',
    '🔥  Ovens burn. Mud slows you. A grab costs a heart — 3 hearts total.',
    '⭐  Golden feathers: +250. Close-shave dashes: +50. Beat your score!',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 120, 150 + i * 42));
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('Click or press Enter to go back', VIEW_W / 2, 478);
  ctx.restore();
}

export function drawPause(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(43,26,16,0.82)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillText('PAUSED', VIEW_W / 2, 240);
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText('P or Esc to resume · R to restart · M to mute', VIEW_W / 2, 286);
  ctx.restore();
}

export function drawEnd(ctx, game, mouseX, mouseY) {
  const escaped = game.mode === 'escaped';
  ctx.save();
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  if (escaped) {
    grad.addColorStop(0, '#ffe3a3');
    grad.addColorStop(1, '#7bc96f');
  } else {
    grad.addColorStop(0, '#4a2c1a');
    grad.addColorStop(1, '#241207');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? PALETTE.ink : PALETTE.cream;
  ctx.font = 'bold 56px system-ui, sans-serif';
  ctx.fillText(escaped ? '🦃 YOU ESCAPED!' : '🍗 CAUGHT!', VIEW_W / 2, 150);
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.fillText(
    escaped ? 'No turkey on the table this year. Happy Thanksgiving!' : 'The farmer wins this round… dinner is served.',
    VIEW_W / 2,
    192,
  );
  if (escaped) drawHeroTurkey(ctx, VIEW_W / 2, 268);
  else drawHeroFarmer(ctx, VIEW_W / 2, 268);
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText(`FINAL SCORE ${game.score}`, VIEW_W / 2, 348);
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText(`Time ${formatTime(game.elapsed)} · Stages cleared ${game.stagesCleared}/3 · Best ${game.bestScore}`, VIEW_W / 2, 376);
  for (const button of endButtons()) {
    drawButton(ctx, button, hitButton([button], mouseX, mouseY) !== null);
  }
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText('or press R / Enter', VIEW_W / 2, 466);
  ctx.restore();
}
