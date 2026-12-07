// World state: the story flags, the inventory, Pip's position, and Mara's
// memory. Every interaction in the game flows through the functions here,
// so the puzzle chain is one place: key -> drawer -> map -> Mara -> light.

import { DIALOGUE, FLOOR, ITEMS, MARA_POS, PIP_START } from './config.js';

export function createWorld(seed) {
  return {
    seed,
    // Story flags — the puzzle chain, in order.
    flags: {
      keyFound: false,
      drawerOpen: false,
      mapFound: false,
      mapGiven: false,
      solved: false,
      metMara: false,
      lookedScope: false,
      readChart: false,
    },
    // Inventory: two slots, filled by the story. Order is fixed: key, map.
    inventory: [],
    selectedItem: null, // 'key' | 'map' | null
    // Pip, the player character.
    pip: {
      x: PIP_START.x,
      y: PIP_START.y,
      tx: PIP_START.x,
      ty: PIP_START.y,
      walking: false,
      facing: 1, // 1 = right, -1 = left
      stepPhase: 0,
    },
    // What Pip is walking to do when he arrives.
    pendingUse: null, // { kind: 'hotspot'|'mara', id: string } | null
    // Dialogue line currently shown in the scene.
    dialogue: DIALOGUE.intro,
    dialogueSpeaker: 'Mara',
    // Play statistics for the end card.
    clicks: 0,
    startedAt: Date.now(),
    solvedAt: null,
    // Ambient animation clock (seconds).
    time: 0,
  };
}

export function hasItem(world, id) {
  return world.inventory.some((it) => it.id === id);
}

export function addItem(world, id) {
  if (hasItem(world, id)) return false;
  world.inventory.push(ITEMS[id]);
  return true;
}

export function selectItem(world, id) {
  world.selectedItem = world.selectedItem === id ? null : id;
}

export function objectiveStates(world) {
  const f = world.flags;
  return [
    { id: 'find-key', done: f.keyFound },
    { id: 'open-drawer', done: f.drawerOpen },
    { id: 'give-map', done: f.mapGiven },
    { id: 'relight', done: f.solved },
  ];
}

export function setDialogue(world, text, speaker) {
  world.dialogue = text;
  world.dialogueSpeaker = speaker || 'Pip';
}

// Walk Pip toward a floor point. Returns nothing; update() moves him.
export function walkTo(world, x, y) {
  const p = world.pip;
  p.tx = Math.max(FLOOR.left, Math.min(FLOOR.right, x));
  p.ty = Math.max(FLOOR.top, Math.min(FLOOR.bottom, y));
  p.walking = true;
}

// --- The puzzle chain -------------------------------------------------------

// Searching the coat finds the brass key.
export function useCoat(world) {
  if (!world.flags.keyFound) {
    world.flags.keyFound = true;
    addItem(world, 'key');
    setDialogue(world, DIALOGUE.coatFirst, 'Pip');
    return { sound: 'pickup', log: 'Found the brass key in Mara’s coat.' };
  }
  setDialogue(world, DIALOGUE.coatEmpty, 'Pip');
  return { sound: 'click', log: 'The coat holds nothing more.' };
}

// The drawer needs the key; opening it reveals the torn map page.
export function useDrawer(world) {
  const f = world.flags;
  if (f.drawerOpen) {
    setDialogue(world, DIALOGUE.drawerOpen, 'Pip');
    return { sound: 'click', log: 'The drawer is already open.' };
  }
  if (world.selectedItem === 'key' || f.keyFound) {
    f.drawerOpen = true;
    f.mapFound = true;
    addItem(world, 'map');
    world.selectedItem = null;
    setDialogue(world, DIALOGUE.drawerOpened, 'Pip');
    return { sound: 'unlock', log: 'The drawer opens — the torn map page is inside.' };
  }
  setDialogue(world, f.keyFound ? DIALOGUE.drawerLockedHint : DIALOGUE.drawerLocked, 'Pip');
  return { sound: 'locked', log: 'The drawer is locked.' };
}

// The chart hints at the missing half; after the solve it reads whole.
export function useChart(world) {
  world.flags.readChart = true;
  setDialogue(
    world,
    world.flags.solved ? DIALOGUE.chartSolved : DIALOGUE.chartEarly,
    'Pip',
  );
  return { sound: 'paper', log: 'Studied the faded chart of the bay.' };
}

// The telescope shows the dark lamp — or the relit one, after the solve.
export function useTelescope(world) {
  world.flags.lookedScope = true;
  setDialogue(
    world,
    world.flags.solved ? DIALOGUE.telescopeLit : DIALOGUE.telescopeDark,
    'Pip',
  );
  return { sound: 'click', log: 'Looked through the brass telescope.' };
}

// Talking to Mara. She remembers everything the player has done, and her
// lines change with it. Giving her the torn map page ends the story.
export function useMara(world) {
  const f = world.flags;
  if (f.solved) {
    setDialogue(world, DIALOGUE.maraSolved, 'Mara');
    return { sound: 'click', log: 'Mara watches the light burn.' };
  }
  if (world.selectedItem === 'map' && f.mapFound) {
    f.mapGiven = true;
    f.solved = true;
    world.solvedAt = Date.now();
    world.inventory = world.inventory.filter((it) => it.id !== 'map');
    world.selectedItem = null;
    setDialogue(world, DIALOGUE.maraMapGiven, 'Mara');
    return { sound: 'chime', log: 'Mara takes the torn page — and tells where the light went.' };
  }
  if (f.mapFound) {
    setDialogue(world, DIALOGUE.maraMapEarly, 'Mara');
    return { sound: 'click', log: 'Mara looks at the torn page.' };
  }
  if (f.keyFound) {
    setDialogue(world, DIALOGUE.maraKey, 'Mara');
    return { sound: 'click', log: 'Mara laughs at her own forgetfulness.' };
  }
  f.metMara = true;
  setDialogue(world, DIALOGUE.intro, 'Mara');
  return { sound: 'click', log: 'Talked with Keeper Mara.' };
}

// One entry point for every hotspot click, so input and staged shots share it.
export function useHotspot(world, id) {
  switch (id) {
    case 'coat': return useCoat(world);
    case 'drawer': return useDrawer(world);
    case 'chart': return useChart(world);
    case 'telescope': return useTelescope(world);
    case 'mara': return useMara(world);
    default: return { sound: 'click', log: '' };
  }
}

export function maraPosition() {
  return { x: MARA_POS.x, y: MARA_POS.y };
}
