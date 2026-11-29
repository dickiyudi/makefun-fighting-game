// Ember Clash — make.fun entry program (Node 22, standard library only).
// Copies game/ and screenshots/ into the output directory and writes
// /output/dossier.json with buildDossier from vendor/makefun-game.ts.
// Run locally with:  MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

const gameSrc = join(repoRoot, 'game');
const shotsSrc = join(repoRoot, 'screenshots');

if (!existsSync(gameSrc)) throw new Error(`game/ not found at ${gameSrc}`);
if (!existsSync(shotsSrc)) throw new Error(`screenshots/ not found at ${shotsSrc}`);

mkdirSync(outputDir, { recursive: true });

// Start clean so a re-run never leaves stale files behind.
for (const name of ['game', 'screenshots', 'dossier.json']) {
  const target = join(outputDir, name);
  if (existsSync(target)) rmSync(target, { recursive: true, force: true });
}

cpSync(gameSrc, join(outputDir, 'game'), { recursive: true });
cpSync(shotsSrc, join(outputDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);

// The gate caps dossier.json at 1.5 MiB; warn loudly instead of failing silently.
if (dossier.length > 1572864) {
  console.warn(`WARNING: dossier.json is ${dossier.length} bytes, over the 1.5 MiB gate cap`);
}

console.log(`Ember Clash entry written to ${outputDir}`);
console.log(`dossier.json: ${dossier.length} bytes`);
