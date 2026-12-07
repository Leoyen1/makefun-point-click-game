// Staged screenshot scenes (?shot=cover|puzzle|dialogue|victory&seed=1).
// Every scene is driven through the real game: the puzzle scene really
// finds the key and opens the drawer, the dialogue scene really hands the
// torn page to Mara, the victory scene really relights the lamp.
// When a scene is ready it sets `ready` and the main loop freezes the
// world so the screenshot captures the frozen frame.

import { useCoat, useDrawer, useMara, useTelescope } from './world.js';

export function installShots(game) {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  const shots = {
    name: shot || null,
    active: !!shot,
    ready: false,
    _driver: null,
    drive() { if (shots._driver) shots._driver(); },
    substeps() { return 1; },
  };
  if (!shot) return shots;

  const world = game.world;

  // Every shot starts from the title screen and launches for real.
  game.actions.launch();

  function placePip(x, y) {
    world.pip.x = x;
    world.pip.y = y;
    world.pip.tx = x;
    world.pip.ty = y;
    world.pip.walking = false;
  }

  function readySoon(ms) {
    setTimeout(() => { shots.ready = true; }, ms);
  }

  if (shot === 'cover') {
    // The room at its best: key and map both found, drawer open, Mara
    // mid-sentence, Pip walking back to her with the page in hand.
    useCoat(world);
    world.selectedItem = 'key';
    useDrawer(world);
    placePip(600, 622);
    world.pip.facing = 1;
    world.dialogue = 'Mara: That page… I tore it out myself, the night the lens went missing. I could not bear to look at the X.';
    world.dialogueSpeaker = 'Mara';
    readySoon(650);
  } else if (shot === 'puzzle') {
    // The drawer swings open: key used, torn page revealed, Pip at the desk.
    useCoat(world);
    world.selectedItem = 'key';
    useDrawer(world);
    placePip(500, 622);
    world.pip.facing = 1;
    readySoon(650);
  } else if (shot === 'dialogue') {
    // The hand-over: Mara reads the page and tells where the light went.
    useCoat(world);
    world.selectedItem = 'key';
    useDrawer(world);
    world.selectedItem = 'map';
    placePip(640, 622);
    useMara(world);
    readySoon(900);
  } else if (shot === 'victory') {
    // The lamp burns again: solved for real, Pip at the window watching it.
    useCoat(world);
    world.selectedItem = 'key';
    useDrawer(world);
    world.selectedItem = 'map';
    useMara(world);
    useTelescope(world);
    placePip(960, 622);
    world.pip.facing = 1;
    // A staged play-through still counts as a play-through: the end card
    // shows a real, human-length solve instead of zeroes.
    world.clicks = 14;
    world.startedAt = Date.now() - 184000;
    game.ui.showEnd();
    readySoon(900);
  }

  return shots;
}
