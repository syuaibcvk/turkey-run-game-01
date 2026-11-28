// Screenshot staging: ?shot=title|farm|kitchen|escaped freezes a real scene.
import { STAGES } from './world.js';
import { makeTurkey } from './turkey.js';
import { makeFarmer } from './farmer.js';
import { makeHazards } from './hazards.js';
import { makeParticles, popupText } from './render.js';

export function shotNameFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  return ['title', 'farm', 'kitchen', 'escaped'].includes(shot) ? shot : null;
}

function stagedGame(stageIndex) {
  const stage = STAGES[stageIndex];
  return {
    mode: 'play',
    stageIndex,
    stage,
    turkey: makeTurkey(stage.turkeyStart),
    farmer: makeFarmer(stage.farmerStart),
    hazards: makeHazards(stage),
    particles: makeParticles(),
    score: 0,
    bestScore: 0,
    elapsed: 0,
    stagesCleared: stageIndex,
    exitUnlocked: false,
    bannerTimer: 0,
    frozen: true,
  };
}

// Build the frozen game state a screenshot name asks for.
export function stageShot(shot) {
  if (shot === 'title') {
    const game = stagedGame(0);
    game.mode = 'title';
    return game;
  }
  if (shot === 'farm') {
    const game = stagedGame(0);
    game.score = 350;
    game.elapsed = 24;
    game.turkey.x = 478;
    game.turkey.y = 322;
    game.turkey.facing = -0.5;
    game.turkey.moving = true;
    game.turkey.stepPhase = 2.2;
    game.farmer.x = 372;
    game.farmer.y = 352;
    game.farmer.facing = -0.42;
    game.farmer.state = 'chase';
    game.farmer.spottedFlash = 0.6;
    game.farmer.stepPhase = 1.4;
    game.hazards.corn[0].taken = true;
    game.hazards.corn[1].taken = true;
    game.hazards.knives.push({ x: 520, y: 265, vx: 300, vy: -120, angle: -0.4, spin: 1.2, life: 1, closeShaveCounted: true });
    popupText(game.particles, 420, 292, '+100 🌽');
    return game;
  }
  if (shot === 'kitchen') {
    const game = stagedGame(2);
    game.score = 1250;
    game.elapsed = 71;
    game.stagesCleared = 2;
    game.exitUnlocked = true;
    game.turkey.x = 500;
    game.turkey.y = 300;
    game.turkey.facing = -0.9;
    game.turkey.moving = true;
    game.turkey.dashTimer = 0.08;
    game.turkey.hearts = 2;
    game.turkey.stepPhase = 3.1;
    game.farmer.x = 610;
    game.farmer.y = 360;
    game.farmer.facing = -2.2;
    game.farmer.state = 'chase';
    game.farmer.windup = 0.3;
    game.farmer.stepPhase = 0.8;
    game.hazards.corn.forEach((cob) => {
      cob.taken = true;
    });
    game.hazards.knives.push({ x: 545, y: 275, vx: -260, vy: -140, angle: -2.65, spin: 2.4, life: 1, closeShaveCounted: true });
    popupText(game.particles, 500, 250, 'Close shave +50!');
    return game;
  }
  const game = stagedGame(2);
  game.mode = 'escaped';
  game.score = 2100;
  game.bestScore = 2100;
  game.elapsed = 96;
  game.stagesCleared = 3;
  return game;
}
