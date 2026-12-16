// Harbour, Twice — entrypoint the grader runs (Node 22, TypeScript as-is).
// It copies the playable game and its screenshots into the output folder,
// then hands the entry in through the kit's vendored library: buildDossier
// reads game/ and screenshots/ from this directory and returns the dossier
// bytes, which land beside the copies as dossier.json. Running it twice on
// the same tree produces byte-identical output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.argv[2] ?? (existsSync('/output') ? '/output' : join(here, 'out'));

mkdirSync(outDir, { recursive: true });
for (const part of ['game', 'screenshots']) {
  cpSync(join(here, part), join(outDir, part), { recursive: true });
}

const dossier = buildDossier(here, {
  text_max_bytes: 1572864,
  screenshots: { max: 4, max_bytes: 262144 },
});
writeFileSync(join(outDir, 'dossier.json'), dossier);

console.log(`Harbour, Twice: dossier.json is ${dossier.length} bytes; everything written to ${outDir}`);
