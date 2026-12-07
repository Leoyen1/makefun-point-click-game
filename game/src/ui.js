// DOM interface: the dialogue line, the objective list, the inventory
// strip with its two objects, and the title / pause / victory screens.
// The canvas paints the room; this file speaks for it.

import { OBJECTIVES } from './config.js';
import { objectiveStates, selectItem } from './world.js';

export function createUI(game) {
  const world = game.world;
  const els = {
    dialogue: document.getElementById('dialogue-line'),
    speaker: document.getElementById('dialogue-speaker'),
    objectives: document.getElementById('objective-list'),
    inventory: document.getElementById('inventory-strip'),
    itemNote: document.getElementById('item-note'),
    title: document.getElementById('screen-title'),
    pause: document.getElementById('screen-pause'),
    end: document.getElementById('screen-end'),
    endTitle: document.getElementById('end-title'),
    endStats: document.getElementById('end-stats'),
    endNote: document.getElementById('end-note'),
  };

  let lastDialogue = '';
  let lastInventory = '';

  function renderObjectives() {
    const states = objectiveStates(world);
    els.objectives.innerHTML = OBJECTIVES.map((o) => {
      const st = states.find((s) => s.id === o.id);
      const cls = st.done ? 'done' : (o.id === nextObjectiveId() ? 'next' : '');
      const box = st.done ? '☑' : '☐';
      return `<li class="${cls}"><span class="box">${box}</span> ${o.text}</li>`;
    }).join('');
  }

  function nextObjectiveId() {
    const states = objectiveStates(world);
    const next = states.find((s) => !s.done);
    return next ? next.id : null;
  }

  // The inventory strip: two slots, key then map. An empty slot shows its
  // outline so the strip always reads as two objects, found or waiting.
  function renderInventory() {
    const slots = ['key', 'map'];
    els.inventory.innerHTML = slots.map((id) => {
      const item = world.inventory.find((it) => it.id === id);
      const selected = world.selectedItem === id;
      const icon = id === 'key' ? '🗝' : '🗺';
      if (!item) {
        return `<div class="inv-slot empty" data-item="${id}"><div class="inv-icon">?</div><div class="inv-name">???</div></div>`;
      }
      return `<div class="inv-slot ${selected ? 'selected' : ''}" data-item="${id}" role="button" tabindex="0"><div class="inv-icon">${icon}</div><div class="inv-name">${item.name}</div></div>`;
    }).join('');
    els.inventory.querySelectorAll('.inv-slot[data-item]').forEach((el) => {
      el.addEventListener('click', () => selectInventory(el.dataset.item));
    });
    const sel = world.selectedItem
      ? world.inventory.find((it) => it.id === world.selectedItem)
      : null;
    els.itemNote.textContent = sel
      ? `${sel.name} — ${sel.blurb} Click a hotspot to use it.`
      : world.inventory.length === 0
        ? 'Your pockets are empty. Click around the study — something here will help.'
        : 'Click an object to pick it up, then click where to use it.';
  }

  function selectInventory(id) {
    if (!world.inventory.some((it) => it.id === id)) return;
    selectItem(world, id);
    game.audio.blip();
    renderInventory();
  }

  function renderDialogue() {
    if (world.dialogue !== lastDialogue) {
      lastDialogue = world.dialogue;
      els.speaker.textContent = world.dialogueSpeaker;
      els.dialogue.textContent = world.dialogue;
    }
  }

  function showEnd() {
    const secs = Math.round(((world.solvedAt || Date.now()) - world.startedAt) / 1000);
    els.endTitle.textContent = 'THE LIGHT RETURNS';
    els.endStats.innerHTML =
      `<div>Time to relight the lamp <b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b></div>` +
      `<div>Clicks <b>${world.clicks}</b></div>` +
      `<div>Objects found <b>2 / 2</b></div>` +
      `<div>Keeper’s thanks <b>priceless</b></div>`;
    els.endNote.textContent =
      'Mara relights the lamp, and the beam sweeps the bay again. Somewhere out past Gull Rock, a ship turns for home.';
    els.end.classList.remove('hidden');
  }

  return {
    selectInventory,
    showEnd,
    update() {
      renderDialogue();
      const invKey = world.inventory.map((i) => i.id).join(',') + '|' + (world.selectedItem || '');
      if (invKey !== lastInventory) {
        lastInventory = invKey;
        renderInventory();
        renderObjectives();
      }
    },
    showTitle() { els.title.classList.remove('hidden'); },
    hideTitle() { els.title.classList.add('hidden'); },
    showPause() { els.pause.classList.remove('hidden'); },
    hidePause() { els.pause.classList.add('hidden'); },
    hideEnd() { els.end.classList.add('hidden'); },
  };
}
