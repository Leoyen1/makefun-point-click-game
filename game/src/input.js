// Mouse and keyboard input: click to walk, click a hotspot to use it,
// click an inventory item then a hotspot to use the item there.
// The cursor always says what will answer back.

import { FLOOR, HOTSPOTS, REACH } from './config.js';
import { hasItem, useHotspot, walkTo } from './world.js';

export function installInput(game) {
  const canvas = game.canvas;
  const world = game.world;

  function canvasPoint(evt) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((evt.clientX - rect.left) / rect.width) * canvas.width,
      y: ((evt.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function hotspotAt(x, y) {
    for (const hs of HOTSPOTS) {
      if (x >= hs.rect.x && x <= hs.rect.x + hs.rect.w &&
          y >= hs.rect.y && y <= hs.rect.y + hs.rect.h) {
        return hs;
      }
    }
    return null;
  }

  function arriveAndUse(hs) {
    // Walk to the hotspot's approach point, then use it on arrival.
    const p = world.pip;
    const dist = Math.hypot(p.x - hs.approach.x, p.y - hs.approach.y);
    if (dist <= REACH) {
      finishUse(hs);
    } else {
      world.pendingUse = { kind: 'hotspot', id: hs.id };
      walkTo(world, hs.approach.x, hs.approach.y);
    }
  }

  function finishUse(hs) {
    world.pendingUse = null;
    const result = useHotspot(world, hs.id);
    game.onAction(result);
  }

  canvas.addEventListener('mousemove', (evt) => {
    const pt = canvasPoint(evt);
    const hs = hotspotAt(pt.x, pt.y);
    game.hover = hs ? hs.id : null;
    game.mouse = pt;
    canvas.style.cursor = hs ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    game.hover = null;
  });

  canvas.addEventListener('click', (evt) => {
    if (game.state !== 'playing') return;
    const pt = canvasPoint(evt);
    world.clicks += 1;
    const hs = hotspotAt(pt.x, pt.y);
    if (hs) {
      game.audio.blip();
      arriveAndUse(hs);
      return;
    }
    // Empty floor: walk there. A click on the wall walks to the floor below it.
    const y = Math.max(FLOOR.top, Math.min(FLOOR.bottom, pt.y));
    world.pendingUse = null;
    walkTo(world, pt.x, y);
  });

  // Keyboard: arrows / WASD walk, E uses the nearest hotspot,
  // 1 and 2 pick inventory items, M mutes, P pauses.
  const keys = new Set();
  window.addEventListener('keydown', (evt) => {
    // P toggles pause from either state, so it can always resume.
    if (evt.key.toLowerCase() === 'p') {
      game.actions.pause();
      return;
    }
    if (game.state !== 'playing') {
      if (evt.key === 'Enter' && game.state === 'title') game.actions.launch();
      return;
    }
    keys.add(evt.key.toLowerCase());
    if (evt.key === '1' && hasItem(world, 'key')) game.ui.selectInventory('key');
    if (evt.key === '2' && hasItem(world, 'map')) game.ui.selectInventory('map');
    if (evt.key.toLowerCase() === 'm') game.audio.toggleMute();
    if (evt.key.toLowerCase() === 'e') {
      let best = null;
      let bestDist = Infinity;
      for (const hs of HOTSPOTS) {
        const d = Math.hypot(world.pip.x - hs.approach.x, world.pip.y - hs.approach.y);
        if (d < bestDist) { bestDist = d; best = hs; }
      }
      if (best && bestDist < 320) {
        game.audio.blip();
        arriveAndUse(best);
      }
    }
  });
  window.addEventListener('keyup', (evt) => keys.delete(evt.key.toLowerCase()));

  // Each frame, held arrow keys steer Pip directly.
  game.steerKeys = (dt) => {
    if (game.state !== 'playing') return;
    let dx = 0, dy = 0;
    if (keys.has('arrowleft') || keys.has('a')) dx -= 1;
    if (keys.has('arrowright') || keys.has('d')) dx += 1;
    if (keys.has('arrowup') || keys.has('w')) dy -= 1;
    if (keys.has('arrowdown') || keys.has('s')) dy += 1;
    if (!dx && !dy) return;
    const p = world.pip;
    const len = Math.hypot(dx, dy);
    const nx = Math.max(FLOOR.left, Math.min(FLOOR.right, p.x + (dx / len) * 230 * dt));
    const ny = Math.max(FLOOR.top, Math.min(FLOOR.bottom, p.y + (dy / len) * 230 * dt));
    p.tx = nx; p.ty = ny;
    p.x = nx; p.y = ny;
    p.walking = true;
    p.facing = dx !== 0 ? Math.sign(dx) : p.facing;
    p.stepPhase += dt * 9;
    world.pendingUse = null;
  };

  // Called by the main loop when Pip arrives at a pending hotspot.
  game.tryPendingUse = () => {
    if (!world.pendingUse) return;
    const hs = HOTSPOTS.find((h) => h.id === world.pendingUse.id);
    if (!hs) { world.pendingUse = null; return; }
    const d = Math.hypot(world.pip.x - hs.approach.x, world.pip.y - hs.approach.y);
    if (d <= REACH) finishUse(hs);
  };
}
