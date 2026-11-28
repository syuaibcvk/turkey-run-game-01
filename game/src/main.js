// Gobble Dash: game state, main loop and stage flow.
import { VIEW_W, VIEW_H, SCORE, CORN_PER_STAGE } from './config.js';
import { installInput, input, takeClicks, takeConfirm, takePause, takeMute, takeRestart } from './input.js';
import { STAGES } from './world.js';
import { makeTurkey, updateTurkey, hurtTurkey } from './turkey.js';
import { makeFarmer, updateFarmer, stunFarmer } from './farmer.js';
import { makeHazards, updateHazards, throwKnife, cornCollected } from './hazards.js';
import { makeParticles, burstFeathers, popupText, updateParticles, drawScene } from './render.js';
import { drawHud, drawStageBanner, drawTitle, drawHowTo, drawPause, drawEnd, titleButtons, endButtons, hitButton } from './hud.js';
import * as sound from './audio.js';
import { shotNameFromUrl, stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

let viewScale = 1;
let viewOffsetX = 0;
let viewOffsetY = 0;
function fitCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  viewScale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
  viewOffsetX = (canvas.width - VIEW_W * viewScale) / 2;
  viewOffsetY = (canvas.height - VIEW_H * viewScale) / 2;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function toGameCoords(clientX, clientY) {
  return {
    x: (clientX - viewOffsetX) / viewScale,
    y: (clientY - viewOffsetY) / viewScale,
  };
}
installInput(canvas, toGameCoords);

function newGame() {
  return {
    mode: 'title',
    stageIndex: 0,
    stage: STAGES[0],
    turkey: makeTurkey(STAGES[0].turkeyStart),
    farmer: makeFarmer(STAGES[0].farmerStart),
    hazards: makeHazards(STAGES[0]),
    particles: makeParticles(),
    score: 0,
    bestScore: 0,
    elapsed: 0,
    stagesCleared: 0,
    exitUnlocked: false,
    bannerTimer: 0,
    frozen: false,
  };
}

let game = newGame();

function startStage(index, keepScore) {
  game.stageIndex = index;
  game.stage = STAGES[index];
  const hearts = keepScore ? game.turkey.hearts : 3;
  game.turkey = makeTurkey(game.stage.turkeyStart);
  game.turkey.hearts = hearts;
  game.farmer = makeFarmer(game.stage.farmerStart);
  game.hazards = makeHazards(game.stage);
  game.particles = makeParticles();
  game.exitUnlocked = false;
  game.bannerTimer = 1.8;
  game.mode = 'play';
  statusLine.textContent = `${game.stage.name}. Grab ${CORN_PER_STAGE} corn, then escape.`;
}

function startRun() {
  game.score = 0;
  game.elapsed = 0;
  game.stagesCleared = 0;
  sound.startMusic();
  sound.gobble();
  startStage(0, false);
}

function endRun(mode) {
  game.mode = mode;
  game.bestScore = Math.max(game.bestScore, game.score);
  if (mode === 'escaped') sound.escapedFanfare();
  else sound.caughtSting();
  statusLine.textContent = mode === 'escaped' ? 'You escaped! Final score ' + game.score : 'Caught! Final score ' + game.score;
}

function applyHit(fromX, fromY) {
  if (!hurtTurkey(game.turkey, fromX, fromY)) return;
  burstFeathers(game.particles, game.turkey.x, game.turkey.y, 12);
  sound.hurtThud();
  if (game.turkey.hearts <= 0) endRun('caught');
}

function handleHazardEvents(events) {
  for (const event of events) {
    if (event.type === 'corn') {
      game.score += event.points;
      game.turkey.stamina = Math.min(100, game.turkey.stamina + 25);
      popupText(game.particles, event.x, event.y - 18, `+${event.points} 🌽`);
      sound.cornChime();
      if (cornCollected(game.hazards) >= CORN_PER_STAGE && !game.exitUnlocked) {
        game.exitUnlocked = true;
        popupText(game.particles, game.stage.exit.x, game.stage.exit.y + 34, 'EXIT OPEN!');
        sound.stageFanfare();
      }
    } else if (event.type === 'feather') {
      game.score += event.points;
      if (game.turkey.hearts < 3) game.turkey.hearts += 1;
      popupText(game.particles, event.x, event.y - 18, `+${event.points} ⭐`);
      sound.featherChime();
    } else if (event.type === 'close-shave') {
      game.score += event.points;
      popupText(game.particles, event.x, event.y, `Close shave +${event.points}!`);
      sound.closeShave();
    } else if (event.type === 'knife-hit') {
      applyHit(event.x, event.y);
    } else if (event.type === 'oven-hit') {
      applyHit(event.x, event.y);
    }
  }
}

function handleFarmerEvents(events) {
  for (const event of events) {
    if (event === 'spotted') sound.spottedSting();
    else if (event === 'knife') sound.knifeThrow();
    else if (event === 'grab') {
      applyHit(game.farmer.x, game.farmer.y);
      if (game.mode === 'play') stunFarmer(game.farmer);
    }
  }
}

function checkExit() {
  if (!game.exitUnlocked) return;
  const exit = game.stage.exit;
  const inside =
    Math.abs(game.turkey.x - exit.x) < exit.w / 2 && Math.abs(game.turkey.y - exit.y) < exit.h / 2 + 8;
  if (!inside) return;
  game.stagesCleared += 1;
  game.score += SCORE.stageClear;
  sound.stageFanfare();
  if (game.stageIndex >= STAGES.length - 1) {
    game.score += game.turkey.hearts * SCORE.heartBonus;
    endRun('escaped');
  } else {
    startStage(game.stageIndex + 1, true);
  }
}

function updatePlay(dt) {
  game.elapsed += dt;
  game.bannerTimer = Math.max(0, game.bannerTimer - dt);
  const turkeyEvents = updateTurkey(game.turkey, game.stage, dt);
  if (turkeyEvents.includes('dash')) {
    sound.dashWhoosh();
    burstFeathers(game.particles, game.turkey.x, game.turkey.y, 4);
  }
  const farmerEvents = updateFarmer(game.farmer, game.turkey, game.stage, game.stageIndex, dt, (farmer, turkey) =>
    throwKnife(game.hazards, farmer, turkey),
  );
  handleFarmerEvents(farmerEvents);
  if (game.mode !== 'play') return;
  handleHazardEvents(updateHazards(game.hazards, game.turkey, game.stage, dt));
  if (game.mode !== 'play') return;
  updateParticles(game.particles, dt);
  checkExit();
}

function updateMenus() {
  const clicks = takeClicks();
  if (takeMute()) sound.toggleMute();
  if (game.mode === 'title') {
    for (const click of clicks) {
      const hit = hitButton(titleButtons(), click.x, click.y);
      if (hit?.id === 'play') startRun();
      else if (hit?.id === 'how') game.mode = 'howto';
    }
    if (takeConfirm()) startRun();
  } else if (game.mode === 'howto') {
    if (clicks.length > 0 || takeConfirm()) game.mode = 'title';
  } else if (game.mode === 'play') {
    if (takePause()) game.mode = 'pause';
    if (takeRestart()) startRun();
  } else if (game.mode === 'pause') {
    if (takePause()) game.mode = 'play';
    if (takeRestart()) startRun();
  } else if (game.mode === 'caught' || game.mode === 'escaped') {
    for (const click of clicks) {
      if (hitButton(endButtons(), click.x, click.y)) startRun();
    }
    if (takeConfirm() || takeRestart()) startRun();
  }
}

function draw(time) {
  ctx.fillStyle = '#2b1a10';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(viewOffsetX, viewOffsetY);
  ctx.scale(viewScale, viewScale);
  if (game.mode === 'title') {
    drawTitle(ctx, game, input.mouseX, input.mouseY);
  } else if (game.mode === 'howto') {
    drawHowTo(ctx);
  } else if (game.mode === 'caught' || game.mode === 'escaped') {
    drawEnd(ctx, game, input.mouseX, input.mouseY);
  } else {
    drawScene(ctx, game, time);
    drawHud(ctx, game);
    drawStageBanner(ctx, game);
    if (game.mode === 'pause') drawPause(ctx);
  }
  ctx.restore();
}

const shot = shotNameFromUrl();
if (shot) game = stageShot(shot);

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!game.frozen) {
    updateMenus();
    if (game.mode === 'play') updatePlay(dt);
  }
  draw(game.frozen ? 1.2 : now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
