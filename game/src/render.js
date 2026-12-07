// Canvas painting: the keeper's study at dusk, drawn fresh every frame.
// No images, no photos — every wall, flame and face is canvas paint.
// The scene's focal point is the window and the dark lighthouse beyond it.

import { FLOOR, HOTSPOTS, MARA_POS, VIEW_H, VIEW_W } from './config.js';
import { hashString, mulberry32 } from './random.js';

// --- small paint helpers ----------------------------------------------------

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function woodPlank(ctx, x, y, w, h, tone) {
  ctx.fillStyle = tone;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(40,22,8,0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

// --- the room ----------------------------------------------------------------

function paintWallAndFloor(ctx) {
  // Plaster wall, warm from the fire, cooler toward the window.
  const wall = ctx.createLinearGradient(0, 0, VIEW_W, 0);
  wall.addColorStop(0, '#7a5a3c');
  wall.addColorStop(0.45, '#8a6a48');
  wall.addColorStop(1, '#5d4a68');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_W, 560);

  // Wainscot rail and panelling.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(0, 470, VIEW_W, 10);
  ctx.fillStyle = '#5d4128';
  ctx.fillRect(0, 480, VIEW_W, 80);
  ctx.strokeStyle = 'rgba(20,10,4,0.4)';
  for (let x = 20; x < VIEW_W; x += 90) {
    ctx.strokeRect(x, 492, 70, 56);
  }

  // Floor planks.
  const tones = ['#6b4a2c', '#755231', '#63442a', '#7d5836'];
  for (let row = 0; row < 4; row++) {
    const y = 560 + row * 60;
    for (let x = -60; x < VIEW_W; x += 210) {
      woodPlank(ctx, x + (row % 2) * 105, y, 208, 58, tones[(row + Math.floor(x / 210)) % 4]);
    }
  }
  // Soft firelight pooling on the floorboards.
  const glow = ctx.createRadialGradient(150, 640, 20, 150, 640, 420);
  glow.addColorStop(0, 'rgba(255,150,50,0.20)');
  glow.addColorStop(1, 'rgba(255,150,50,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 560, 700, 240);
}

function paintWindow(ctx, world, t) {
  const x = 900, y = 88, w = 300, h = 330;
  // Frame.
  ctx.fillStyle = '#3a2416';
  rr(ctx, x - 12, y - 12, w + 24, h + 24, 8);
  ctx.fill();
  // Dusk sky.
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#2c2a55');
  sky.addColorStop(0.55, '#7a4a6e');
  sky.addColorStop(0.8, '#d97b4a');
  sky.addColorStop(1, '#e8a35c');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // Low sun, half sunk.
  ctx.fillStyle = '#ffcf8a';
  ctx.beginPath();
  ctx.arc(x + 210, y + 235, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,207,138,0.35)';
  ctx.beginPath();
  ctx.arc(x + 210, y + 235, 44, 0, Math.PI * 2);
  ctx.fill();
  // Sea.
  ctx.fillStyle = '#3d4a6e';
  ctx.fillRect(x, y + 250, w, h - 250);
  ctx.strokeStyle = 'rgba(232,163,92,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const wy = y + 262 + i * 16;
    ctx.beginPath();
    ctx.moveTo(x + 12 + i * 22, wy);
    ctx.quadraticCurveTo(x + 60 + i * 20, wy - 4, x + 130 + i * 18, wy);
    ctx.stroke();
  }
  // The lighthouse on its rock — dark, or burning gold after the solve.
  const lx = x + 62, base = y + 252;
  ctx.fillStyle = '#241d33';
  ctx.beginPath();
  ctx.moveTo(lx - 26, base);
  ctx.lineTo(lx + 26, base);
  ctx.lineTo(lx + 14, base - 26);
  ctx.lineTo(lx - 14, base - 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2e2742';
  ctx.fillRect(lx - 11, base - 128, 22, 104);
  ctx.fillStyle = '#3a2f52';
  ctx.fillRect(lx - 15, base - 140, 30, 16);
  ctx.fillStyle = '#241d33';
  ctx.fillRect(lx - 9, base - 152, 18, 12);
  if (world.flags.solved) {
    // The relit lamp: a warm lamp room and a slow beam across the bay.
    const beam = ctx.createLinearGradient(lx, base - 146, lx + 240, base - 146);
    beam.addColorStop(0, 'rgba(255,214,120,0.55)');
    beam.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(lx, base - 152);
    ctx.lineTo(lx + 235, base - 176);
    ctx.lineTo(lx + 235, base - 128);
    ctx.lineTo(lx, base - 140);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd678';
    ctx.fillRect(lx - 9, base - 152, 18, 12);
    ctx.fillStyle = 'rgba(255,214,120,0.4)';
    ctx.beginPath();
    ctx.arc(lx, base - 146, 20 + Math.sin(t * 2) * 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#171226';
    ctx.fillRect(lx - 9, base - 152, 18, 12);
  }
  // Gulls, seeded so the same shot always shows the same birds.
  const rng = mulberry32(hashString('gulls') + 7);
  ctx.strokeStyle = 'rgba(20,16,34,0.85)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const gx = x + 30 + rng() * 200;
    const gy = y + 30 + rng() * 70;
    const flap = Math.sin(t * 3 + i * 2) * 3;
    ctx.beginPath();
    ctx.moveTo(gx - 9, gy + flap);
    ctx.quadraticCurveTo(gx, gy - 5, gx, gy);
    ctx.quadraticCurveTo(gx, gy - 5, gx + 9, gy + flap);
    ctx.stroke();
  }
  // Window crossbars and sill.
  ctx.fillStyle = '#3a2416';
  ctx.fillRect(x + w / 2 - 4, y, 8, h);
  ctx.fillRect(x, y + h / 2 - 4, w, 8);
  ctx.fillStyle = '#4a3220';
  rr(ctx, x - 22, y + h + 4, w + 44, 18, 6);
  ctx.fill();
}

function paintFireplace(ctx, t) {
  // Stone surround.
  ctx.fillStyle = '#6e6a63';
  rr(ctx, 44, 296, 216, 264, 6);
  ctx.fill();
  ctx.fillStyle = '#5b5750';
  rr(ctx, 60, 312, 184, 248, 4);
  ctx.fill();
  // Firebox.
  ctx.fillStyle = '#1c1210';
  rr(ctx, 92, 380, 120, 180, 4);
  ctx.fill();
  // Logs.
  ctx.fillStyle = '#4a2c14';
  ctx.save();
  ctx.translate(152, 520);
  ctx.rotate(0.12);
  rr(ctx, -52, -9, 104, 18, 8);
  ctx.fill();
  ctx.restore();
  // Flames, flickering with the clock.
  const flick = Math.sin(t * 7) * 0.5 + Math.sin(t * 13.7) * 0.3;
  const flames = [
    { x: 132, h: 62 + flick * 8, w: 26, c: '#e86a1e' },
    { x: 152, h: 84 + flick * 10, w: 30, c: '#f59a2e' },
    { x: 172, h: 58 + flick * 8, w: 24, c: '#e86a1e' },
  ];
  for (const f of flames) {
    ctx.fillStyle = f.c;
    ctx.beginPath();
    ctx.moveTo(f.x - f.w / 2, 522);
    ctx.quadraticCurveTo(f.x - f.w / 2, 522 - f.h * 0.7, f.x, 522 - f.h);
    ctx.quadraticCurveTo(f.x + f.w / 2, 522 - f.h * 0.7, f.x + f.w / 2, 522);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#ffd678';
  ellipse(ctx, 152, 500, 14, 18 + flick * 3);
  // Warm light spilling out of the firebox.
  const glow = ctx.createRadialGradient(152, 480, 10, 152, 480, 260);
  glow.addColorStop(0, 'rgba(255,150,50,0.28)');
  glow.addColorStop(1, 'rgba(255,150,50,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 300, 520, 340);
  // Mantel: a shell, a candle, a framed miniature of the lighthouse.
  ctx.fillStyle = '#4a3220';
  rr(ctx, 36, 282, 232, 18, 4);
  ctx.fill();
  ctx.fillStyle = '#d9c9a8';
  ellipse(ctx, 80, 276, 12, 7);
  ctx.fillStyle = '#f5e6c8';
  ctx.fillRect(196, 252, 8, 26);
  ctx.fillStyle = '#ffd678';
  ellipse(ctx, 200, 248, 5, 8 + Math.sin(t * 9) * 1.5);
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 3;
  ctx.strokeRect(118, 246, 44, 36);
  ctx.fillStyle = '#2c2a55';
  ctx.fillRect(121, 249, 38, 33);
  ctx.fillStyle = '#241d33';
  ctx.fillRect(136, 262, 8, 20);
}

function paintCoat(ctx, world) {
  // Hook and oilskin coat by the door.
  ctx.fillStyle = '#2c1e10';
  ctx.beginPath();
  ctx.arc(338, 216, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3d5a3a';
  ctx.beginPath();
  ctx.moveTo(312, 224);
  ctx.quadraticCurveTo(296, 300, 306, 396);
  ctx.lineTo(370, 396);
  ctx.quadraticCurveTo(380, 300, 364, 224);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2e4a2c';
  ctx.fillRect(330, 224, 16, 172);
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath();
  ctx.arc(338, 300, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(338, 340, 4, 0, Math.PI * 2);
  ctx.fill();
  // A brass glint in the pocket while the key still waits there.
  if (!world.flags.keyFound) {
    const g = 0.5 + Math.sin(world.time * 3) * 0.5;
    ctx.fillStyle = `rgba(255,214,120,${0.45 + g * 0.5})`;
    ctx.beginPath();
    ctx.arc(322, 372, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintDesk(ctx, world) {
  // Desk body and top.
  ctx.fillStyle = '#5d4128';
  rr(ctx, 400, 440, 300, 120, 6);
  ctx.fill();
  ctx.fillStyle = '#6f4f30';
  rr(ctx, 388, 428, 324, 18, 6);
  ctx.fill();
  // The drawer — shut with a brass lock, or hanging open.
  const d = { x: 428, y: 486, w: 150, h: 62 };
  if (world.flags.drawerOpen) {
    ctx.fillStyle = '#3a2416';
    ctx.fillRect(d.x, d.y, d.w, d.h);
    ctx.fillStyle = '#7d5836';
    rr(ctx, d.x - 4, d.y + 30, d.w + 8, 34, 4);
    ctx.fill();
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(d.x + 14, d.y + 38, 60, 12);
    ctx.fillStyle = '#c9a24a';
    ctx.beginPath();
    ctx.arc(d.x + d.w / 2, d.y + 8, 7, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#7d5836';
    rr(ctx, d.x, d.y, d.w, d.h, 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,10,4,0.5)';
    ctx.strokeRect(d.x + 4.5, d.y + 4.5, d.w - 9, d.h - 9);
    // Brass lock.
    ctx.fillStyle = '#c9a24a';
    ctx.beginPath();
    ctx.arc(d.x + d.w / 2, d.y + d.h / 2, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2416';
    ctx.beginPath();
    ctx.arc(d.x + d.w / 2, d.y + d.h / 2, 4, 0, Math.PI * 2);
    ctx.fill();
    const g = 0.5 + Math.sin(world.time * 2.4) * 0.5;
    ctx.fillStyle = `rgba(255,240,180,${0.25 + g * 0.35})`;
    ctx.beginPath();
    ctx.arc(d.x + d.w / 2 - 3, d.y + d.h / 2 - 3, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Desk props: oil lamp, inkwell, stacked papers, a logbook.
  ctx.fillStyle = '#2e4a2c';
  ctx.fillRect(640, 398, 10, 32);
  ctx.fillStyle = '#ffd678';
  ellipse(ctx, 645, 392, 7, 11 + Math.sin(world.time * 8) * 1.5);
  ctx.fillStyle = 'rgba(255,214,120,0.25)';
  ctx.beginPath();
  ctx.arc(645, 394, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.save();
  ctx.translate(600, 420);
  ctx.rotate(-0.08);
  ctx.fillRect(-26, -16, 52, 32);
  ctx.restore();
  ctx.fillStyle = '#3a2416';
  ctx.fillRect(560, 412, 16, 18);
  ctx.fillStyle = '#8a6a48';
  ctx.fillRect(452, 404, 60, 24);
  ctx.fillStyle = '#a8875e';
  ctx.fillRect(452, 404, 60, 5);
}

function paintChart(ctx, world) {
  // Framed chart on the wall, torn where the page is missing.
  const x = 700, y = 96, w = 178, h = 190;
  ctx.fillStyle = '#3a2416';
  rr(ctx, x - 8, y - 8, w + 16, h + 16, 4);
  ctx.fill();
  ctx.fillStyle = '#e3d3a8';
  ctx.fillRect(x, y, w, h);
  // Coastline and sea.
  ctx.strokeStyle = '#7a6a4a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 12, y + 150);
  ctx.quadraticCurveTo(x + 60, y + 90, x + 90, y + 130);
  ctx.quadraticCurveTo(x + 130, y + 170, x + 166, y + 120);
  ctx.stroke();
  ctx.fillStyle = '#8fa3c9';
  ctx.beginPath();
  ctx.moveTo(x + 90, y + 130);
  ctx.quadraticCurveTo(x + 130, y + 170, x + 166, y + 120);
  ctx.lineTo(x + 166, y + 178);
  ctx.lineTo(x + 90, y + 178);
  ctx.closePath();
  ctx.fill();
  // Compass rose.
  ctx.strokeStyle = '#7a6a4a';
  ctx.beginPath();
  ctx.arc(x + 40, y + 40, 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 40, y + 22);
  ctx.lineTo(x + 40, y + 58);
  ctx.moveTo(x + 22, y + 40);
  ctx.lineTo(x + 58, y + 40);
  ctx.stroke();
  // The torn corner — or the restored page with its X.
  if (world.flags.mapFound && world.flags.solved) {
    ctx.fillStyle = '#e3d3a8';
    ctx.beginPath();
    ctx.moveTo(x + 96, y + 96);
    ctx.lineTo(x + 166, y + 96);
    ctx.lineTo(x + 166, y + 178);
    ctx.lineTo(x + 96, y + 178);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#a33a2a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 128, y + 128);
    ctx.lineTo(x + 148, y + 148);
    ctx.moveTo(x + 148, y + 128);
    ctx.lineTo(x + 128, y + 148);
    ctx.stroke();
    ctx.strokeStyle = '#a33a2a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x + 138, y + 138, 20, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Torn edge: the missing half, pale wall showing through.
    ctx.fillStyle = '#8a6a48';
    ctx.beginPath();
    ctx.moveTo(x + 96, y + 96);
    ctx.lineTo(x + 112, y + 112);
    ctx.lineTo(x + 104, y + 128);
    ctx.lineTo(x + 122, y + 142);
    ctx.lineTo(x + 112, y + 160);
    ctx.lineTo(x + 128, y + 178);
    ctx.lineTo(x + 166, y + 178);
    ctx.lineTo(x + 166, y + 96);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#5d4a2c';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText('MARROW BAY', x + 14, y + 176);
}

function paintTelescope(ctx, world) {
  // Tripod legs.
  ctx.strokeStyle = '#3a2c18';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(1000, 540);
  ctx.lineTo(950, 640);
  ctx.moveTo(1000, 540);
  ctx.lineTo(1050, 640);
  ctx.moveTo(1000, 540);
  ctx.lineTo(1000, 640);
  ctx.stroke();
  // Brass tube, tilted toward the window.
  ctx.save();
  ctx.translate(1000, 520);
  ctx.rotate(-0.32);
  const tube = ctx.createLinearGradient(0, -14, 0, 14);
  tube.addColorStop(0, '#e8c25e');
  tube.addColorStop(0.5, '#a8873a');
  tube.addColorStop(1, '#6e5620');
  ctx.fillStyle = tube;
  rr(ctx, -110, -14, 190, 28, 12);
  ctx.fill();
  ctx.fillStyle = '#3a2c18';
  ctx.fillRect(-118, -10, 16, 20);
  ctx.fillStyle = '#1c2a3a';
  ctx.beginPath();
  ctx.arc(84, 0, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(180,220,255,0.7)';
  ctx.beginPath();
  ctx.arc(84, 0, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // A glint travelling along the tube.
  const g = (world.time * 0.4) % 1;
  ctx.fillStyle = `rgba(255,240,180,${0.5 * (1 - g)})`;
  ctx.fillRect(920 + g * 130, 500, 26, 4);
}

// --- the people ----------------------------------------------------------------

function paintMara(ctx, world, t) {
  const x = MARA_POS.x, feetY = MARA_POS.y;
  const sway = Math.sin(t * 1.2) * 2;
  const solved = world.flags.solved;
  ctx.save();
  ctx.translate(x + sway, 0);
  // Long skirt.
  ctx.fillStyle = '#4a3a5e';
  ctx.beginPath();
  ctx.moveTo(-26, feetY);
  ctx.lineTo(26, feetY);
  ctx.lineTo(16, feetY - 96);
  ctx.lineTo(-16, feetY - 96);
  ctx.closePath();
  ctx.fill();
  // Shawl over shoulders.
  ctx.fillStyle = solved ? '#7a4a3a' : '#5e3a4a';
  ctx.beginPath();
  ctx.moveTo(-24, feetY - 96);
  ctx.quadraticCurveTo(0, feetY - 132, 24, feetY - 96);
  ctx.lineTo(18, feetY - 78);
  ctx.quadraticCurveTo(0, feetY - 104, -18, feetY - 78);
  ctx.closePath();
  ctx.fill();
  // Apron.
  ctx.fillStyle = '#d9c9a8';
  ctx.beginPath();
  ctx.moveTo(-14, feetY - 92);
  ctx.lineTo(14, feetY - 92);
  ctx.lineTo(18, feetY - 20);
  ctx.lineTo(-18, feetY - 20);
  ctx.closePath();
  ctx.fill();
  // Arms: one resting, one toward the desk.
  ctx.strokeStyle = '#5e3a4a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-18, feetY - 108);
  ctx.quadraticCurveTo(-30, feetY - 80, -24, feetY - 58);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(18, feetY - 108);
  ctx.quadraticCurveTo(34, feetY - 92, solved ? 44 : 38, feetY - 96);
  ctx.stroke();
  // Head and grey bun — she reads by silhouette.
  ctx.fillStyle = '#e8c9a8';
  ctx.beginPath();
  ctx.arc(0, feetY - 138, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9c9c9';
  ctx.beginPath();
  ctx.arc(0, feetY - 148, 14, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, feetY - 156, 7, 0, Math.PI * 2);
  ctx.fill();
  // Eyes, looking toward Pip.
  ctx.fillStyle = '#241d33';
  ctx.beginPath();
  ctx.arc(-5, feetY - 138, 1.8, 0, Math.PI * 2);
  ctx.arc(5, feetY - 138, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // After the solve she smiles, and holds the restored page.
  if (solved) {
    ctx.strokeStyle = '#241d33';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, feetY - 132, 5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = '#e3d3a8';
    ctx.save();
    ctx.translate(44, feetY - 96);
    ctx.rotate(0.2);
    ctx.fillRect(-9, -12, 18, 24);
    ctx.restore();
  }
  // Soft shadow.
  ctx.restore();
  ctx.fillStyle = 'rgba(20,10,4,0.35)';
  ellipse(ctx, x, feetY + 4, 34, 7);
}

function paintPip(ctx, world, t) {
  const p = world.pip;
  const bob = p.walking ? Math.abs(Math.sin(p.stepPhase)) * 4 : Math.sin(t * 2) * 1;
  const y = p.y - bob;
  ctx.save();
  ctx.translate(p.x, y);
  // Shadow.
  ctx.fillStyle = 'rgba(20,10,4,0.35)';
  ellipse(ctx, 0, bob + 4, 24, 5);
  // Legs, scissoring while he walks.
  const swing = p.walking ? Math.sin(p.stepPhase) * 8 : 0;
  ctx.strokeStyle = '#2e3a5e';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-3, -34);
  ctx.lineTo(-3 + swing, 0);
  ctx.moveTo(3, -34);
  ctx.lineTo(3 - swing, 0);
  ctx.stroke();
  // Coat.
  ctx.fillStyle = '#7a4a2e';
  ctx.beginPath();
  ctx.moveTo(-13, 0 - 34);
  ctx.lineTo(13, -34);
  ctx.lineTo(11, -62);
  ctx.lineTo(-11, -62);
  ctx.closePath();
  ctx.fill();
  // Red scarf — his silhouette.
  ctx.fillStyle = '#a33a2a';
  ctx.fillRect(-12, -66, 24, 8);
  ctx.fillRect(4 * p.facing, -60, 8, 16);
  // Arms.
  ctx.strokeStyle = '#7a4a2e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-11, -58);
  ctx.lineTo(-16, -40 + (p.walking ? swing * 0.5 : 0));
  ctx.moveTo(11, -58);
  ctx.lineTo(16, -40 - (p.walking ? swing * 0.5 : 0));
  ctx.stroke();
  // Head, hair, eyes.
  ctx.fillStyle = '#e8c9a8';
  ctx.beginPath();
  ctx.arc(0, -76, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath();
  ctx.arc(0, -80, 11, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#241d33';
  ctx.beginPath();
  ctx.arc(-4 * p.facing + 2, -76, 1.6, 0, Math.PI * 2);
  ctx.arc(4 * p.facing + 2, -76, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintRug(ctx) {
  ctx.fillStyle = '#6e2f2f';
  rr(ctx, 480, 600, 420, 44, 8);
  ctx.fill();
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 3;
  rr(ctx, 496, 608, 388, 28, 6);
  ctx.stroke();
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath();
  ctx.arc(690, 622, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6e2f2f';
  ctx.beginPath();
  ctx.arc(690, 622, 6, 0, Math.PI * 2);
  ctx.fill();
}

function paintDust(ctx, world, t) {
  const rng = mulberry32(hashString('dust'));
  ctx.fillStyle = 'rgba(255,230,180,0.35)';
  for (let i = 0; i < 26; i++) {
    const bx = rng() * VIEW_W;
    const by = rng() * 560;
    const dx = Math.sin(t * 0.3 + i) * 8;
    const dy = ((t * 6 + i * 37) % 560);
    ctx.fillRect(bx + dx, (by + dy) % 560, 2, 2);
  }
}

function paintHotspotGlow(ctx, game) {
  const hover = game.hover;
  if (!hover) return;
  const hs = HOTSPOTS.find((h) => h.id === hover);
  if (!hs) return;
  const pulse = 0.5 + Math.sin(game.world.time * 4) * 0.3;
  ctx.strokeStyle = `rgba(255,214,120,${pulse})`;
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  rr(ctx, hs.rect.x - 6, hs.rect.y - 6, hs.rect.w + 12, hs.rect.h + 12, 10);
  ctx.stroke();
  ctx.setLineDash([]);
  // Label tag under the cursor's hotspot.
  ctx.font = '600 14px "Segoe UI", Arial, sans-serif';
  const label = game.selectedItem
    ? `Use ${game.world.inventory.find((i) => i.id === game.selectedItem)?.name || ''} on ${hs.label}`
    : hs.useLabel;
  const w = ctx.measureText(label).width + 20;
  const lx = Math.max(8, Math.min(VIEW_W - w - 8, hs.rect.x + hs.rect.w / 2 - w / 2));
  const ly = hs.rect.y + hs.rect.h + 10;
  ctx.fillStyle = 'rgba(10,8,16,0.88)';
  rr(ctx, lx, ly, w, 28, 6);
  ctx.fill();
  ctx.fillStyle = '#ffd678';
  ctx.fillText(label, lx + 10, ly + 19);
}

// --- frame -------------------------------------------------------------------

export function renderScene(ctx, game) {
  const world = game.world;
  const t = world.time;
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  paintWallAndFloor(ctx);
  paintFireplace(ctx, t);
  paintCoat(ctx, world);
  paintDesk(ctx, world);
  paintChart(ctx, world);
  paintWindow(ctx, world, t);
  paintTelescope(ctx, world);
  paintRug(ctx);
  paintMara(ctx, world, t);
  paintPip(ctx, world, t);
  paintDust(ctx, world, t);
  paintHotspotGlow(ctx, game);
  // Vignette: the room gathers dark at the edges, the window stays bright.
  const vig = ctx.createRadialGradient(640, 380, 300, 640, 400, 820);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(10,6,16,0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}
