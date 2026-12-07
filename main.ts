// The Last Light of Marrow Bay — hand-in entrypoint (Node 22 stdlib only).
// Hands the game in: copies game/ and screenshots/ from this repository
// into the output directory and writes /output/dossier.json with
// buildDossier from vendor/makefun-game.ts. Outside the grader,
// MAKEFUN_OUTPUT_DIR stands in for /output. Both runs write
// byte-identical output: entries are copied in sorted order, the output
// directory is emptied first, and the dossier is deterministic.

import { buildDossier } from './vendor/makefun-game.ts';
import {
  chmodSync,
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function fail(message) {
  throw new Error(`main.ts: ${message}`);
}

function emptyDir(dir) {
  mkdirSync(dir, { recursive: true });
  const entries = readdirSync(dir).sort();
  for (const entry of entries) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

const gameSrc = join(root, 'game');
const shotsSrc = join(root, 'screenshots');
if (!existsSync(gameSrc)) fail('game/ is missing');
if (!existsSync(shotsSrc)) fail('screenshots/ is missing');

// In the grader /output is a mount point: never remove, rename, recreate
// or chmod the directory itself, only the entries inside it.
emptyDir(out);

cpSync(gameSrc, join(out, 'game'), { recursive: true });
cpSync(shotsSrc, join(out, 'screenshots'), { recursive: true });

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});

const dossierFile = join(out, 'dossier.json');
writeFileSync(dossierFile, dossier);
// The grader reads /output as another user, so the dossier must be
// readable whatever the process umask is.
chmodSync(dossierFile, 0o644);
