// Main loop and game states: title -> playing -> paused -> won.
// The loop moves Pip, answers pending hotspot uses on arrival, paints the
// room, and freezes the world once a staged screenshot scene is ready.

import { VIEW_H, VIEW_W, WALK_SPEED } from './config.js';
import { createAudio } from './audio.js';
import { installInput } from './input.js';
import { renderScene } from './render.js';
import { installShots } from './shots.js';
import { createUI } from './ui.js';
import { createWorld } from './world.js';
import { hashString } from './random.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1) || 1;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const game = {
  canvas,
  state: 'title', // title | playing | paused | won
  world: createWorld(hashString('marrow-bay') ^ seed),
  hover: null,
  mouse: null,
  audio: createAudio(),
  fx: [],
  actions: {},
  ui: null,
  shots: null,
  steerKeys: null,
  tryPendingUse: null,
  onAction(result) {
    if (!result) return;
    if (result.sound) game.audio.play(result.sound);
    if (result.log) game.logLine = result.log;
    if (game.world.flags.solved && game.state === 'playing') {
      game.state = 'won';
      setTimeout(() => game.ui.showEnd(), 900);
    }
  },
};

game.ui = createUI(game);

game.actions.launch = () => {
  if (game.state === 'won') return;
  game.state = 'playing';
  game.ui.hideTitle();
  game.ui.hideEnd();
  game.audio.startAmbience();
  game.world.startedAt = Date.now();
};

game.actions.pause = () => {
  if (game.state === 'playing') {
    game.state = 'paused';
    game.ui.showPause();
  } else if (game.state === 'paused') {
    game.state = 'playing';
    game.ui.hidePause();
  }
};

game.actions.restart = () => {
  const fresh = createWorld(hashString('marrow-bay') ^ seed);
  game.world = fresh;
  game.state = 'playing';
  game.ui.hideEnd();
  game.ui.hidePause();
  game.ui.hideTitle();
};

installInput(game);
game.shots = installShots(game);

document.getElementById('btn-begin').addEventListener('click', () => {
  game.audio.blip();
  game.actions.launch();
});
document.getElementById('btn-resume').addEventListener('click', () => game.actions.pause());
document.getElementById('btn-again').addEventListener('click', () => {
  game.audio.blip();
  game.actions.restart();
});

// Pip's walk: ease toward his target, then answer any pending hotspot use.
function stepPip(dt) {
  const world = game.world;
  const p = world.pip;
  if (!p.walking) return;
  const dx = p.tx - p.x;
  const dy = p.ty - p.y;
  const dist = Math.hypot(dx, dy);
  const step = WALK_SPEED * dt;
  if (dist <= step) {
    p.x = p.tx;
    p.y = p.ty;
    p.walking = false;
    game.tryPendingUse();
    return;
  }
  p.x += (dx / dist) * step;
  p.y += (dy / dist) * step;
  p.facing = dx !== 0 ? Math.sign(dx) : p.facing;
  p.stepPhase += dt * 9;
}

let last = performance.now();
let firstFrame = true;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const world = game.world;

  if (!game.shots.ready) {
    world.time += dt;
    if (game.state === 'playing') {
      game.steerKeys(dt);
      stepPip(dt);
      game.tryPendingUse();
    }
    game.shots.drive();
  }

  renderScene(ctx, game);
  game.ui.update();

  // Staged shots freeze on their ready frame; expose the flag for the
  // screenshot driver so it knows when to capture.
  if (firstFrame) {
    firstFrame = false;
    window.__gameReady = true;
  }
  window.__shotReady = game.shots.active ? game.shots.ready : true;
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
