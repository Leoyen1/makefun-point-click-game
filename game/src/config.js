// The Last Light of Marrow Bay — scene constants and story data.
// Everything the rest of the game reads lives here, so tuning is one file.
// All names, places and lines are original to this game.

export const VIEW_W = 1280;
export const VIEW_H = 800;

// The floor the player can walk on (canvas coordinates).
export const FLOOR = { top: 600, bottom: 772, left: 60, right: 1220 };
export const WALK_SPEED = 230; // px per second
export const REACH = 130; // how close Pip must be to use a hotspot

// Where Pip starts, by the door at the bottom left.
export const PIP_START = { x: 210, y: 620 };

// Where Mara the keeper stands, by the desk.
export const MARA_POS = { x: 745, y: 618 };

// Hotspots: id, label shown under the cursor, rect on the canvas,
// the floor point Pip walks to before using it, and a short hint.
export const HOTSPOTS = [
  {
    id: 'coat',
    label: 'Coat on the hook',
    useLabel: 'Search the coat',
    rect: { x: 296, y: 208, w: 84, h: 190 },
    approach: { x: 340, y: 625 },
    hint: 'Mara’s oilskin coat, still damp from the evening round.',
  },
  {
    id: 'drawer',
    label: 'Locked desk drawer',
    useLabel: 'Open the drawer',
    rect: { x: 428, y: 486, w: 150, h: 62 },
    approach: { x: 500, y: 625 },
    hint: 'The drawer of the keeper’s desk. The lock is brass, and stubborn.',
  },
  {
    id: 'chart',
    label: 'Faded chart of the bay',
    useLabel: 'Study the chart',
    rect: { x: 700, y: 96, w: 178, h: 190 },
    approach: { x: 790, y: 620 },
    hint: 'A hand-drawn chart of Marrow Bay, its ink bleached by thirty summers.',
  },
  {
    id: 'telescope',
    label: 'Brass telescope',
    useLabel: 'Look through the telescope',
    rect: { x: 912, y: 470, w: 240, h: 150 },
    approach: { x: 1020, y: 625 },
    hint: 'A brass telescope on a tripod, aimed out at the dark water.',
  },
  {
    id: 'mara',
    label: 'Keeper Mara Venn',
    useLabel: 'Talk to Mara',
    rect: { x: 700, y: 418, w: 96, h: 202 },
    approach: { x: 690, y: 625 },
    hint: 'Mara Venn, keeper of the Marrow Bay light for thirty years.',
  },
];

// Inventory objects. Two slots, filled by the story, never more.
export const ITEMS = {
  key: {
    id: 'key',
    name: 'Brass Key',
    blurb: 'Small, warm from Mara’s pocket. It fits the desk drawer.',
  },
  map: {
    id: 'map',
    name: 'Torn Map Page',
    blurb: 'The missing half of the bay chart — a pencilled X off Gull Rock.',
  },
};

// Mara's dialogue. She remembers what the player has done: each line is
// picked from the story flags, so her words change as the puzzle moves.
export const DIALOGUE = {
  intro:
    'Mara: The light went out at dusk, Pip. No ship will find the bay tonight — and I cannot say why.',
  coatFirst:
    'Pip: Something small and brass in the coat pocket… a key! Mara must have hidden it from herself.',
  coatEmpty:
    'Pip: Only salt, lint and a boiled sweet. The key is gone — I already found it.',
  drawerLocked:
    'Mara: That drawer stays shut. Whatever I locked away, I locked it away for a reason.',
  drawerLockedHint:
    'Pip: Locked tight. The key must be somewhere in this room — Mara never leaves the study.',
  drawerOpened:
    'Pip: The key turns! Inside: a torn page — the missing half of the bay chart, marked with an X.',
  drawerOpen:
    'Pip: The drawer hangs open. The torn page is already in my pocket.',
  chartEarly:
    'Pip: The chart ends at Gull Rock. A whole half of the bay is missing — torn clean away.',
  chartSolved:
    'Pip: With the torn page back, the chart is whole again. The X sits off Gull Rock, where the old wreck buoy floats.',
  telescopeDark:
    'Pip: Through the glass: black water, black sky. The lamp room is dark — no light at all.',
  telescopeLit:
    'Pip: Through the glass: the lamp burns gold again, and its beam sweeps the bay like a slow heartbeat.',
  maraKey:
    'Mara: You found my key? I hid it in my own coat and forgot. Some keeper I am.',
  maraMapEarly:
    'Mara: That page… I tore it out myself, the night the lens went missing. I could not bear to look at the X.',
  maraMapGiven:
    'Mara: Gull Rock. Of course — old Fenwick rowed the spare lens out to the wreck buoy and never told a soul. The light never died, Pip. It was waiting to be fetched home.',
  maraSolved:
    'Mara: Look at it burn, Pip. Thirty years I kept this light — and tonight you brought it back.',
  maraIdle:
    'Mara: The kettle is on, the fire is warm. Stay a while, Pip. The bay is safe tonight.',
};

// Objective list shown in the HUD, in story order.
export const OBJECTIVES = [
  { id: 'find-key', text: 'Find the brass key' },
  { id: 'open-drawer', text: 'Open the locked drawer' },
  { id: 'give-map', text: 'Return the torn page to Mara' },
  { id: 'relight', text: 'Bring the light home' },
];

export const GAME_TITLE = 'The Last Light of Marrow Bay';
export const GAME_TAGLINE = 'A POINT-AND-CLICK TALE · KEEPER MARA VENN · MARROW BAY';
