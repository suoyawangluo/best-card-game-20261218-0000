// Ember Sigils — hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ beside this file to /output (MAKEFUN_OUTPUT_DIR
// outside the grader) and writes /output/dossier.json with buildDossier from the
// vendored make.fun library, deterministically: same input, same bytes.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  // Output check: the hand-in is only good if the game page, all screenshots
  // and a parseable dossier actually landed in the output directory.
  const parsed = JSON.parse(Buffer.from(dossier).toString('utf8'));
  const shots = ['1-table.jpg', '2-title.jpg', '3-victory.jpg', '4-defeat.jpg']
    .filter((name) => existsSync(join(out, 'screenshots', name)));
  if (!existsSync(join(out, 'game', 'index.html')) || shots.length !== 4 || !parsed) {
    console.error(`main.ts: output check failed (index=${existsSync(join(out, 'game', 'index.html'))}, screenshots=${shots.length}/4)`);
    process.exitCode = 1;
  } else {
    console.log(`dossier.json written (${dossier.length} bytes), output check passed: game/index.html + ${shots.length} screenshots`);
  }
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
