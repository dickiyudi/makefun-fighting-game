// Ember Clash — hand-in program (Node 22, standard library only).
// It copies this repository's game/ and screenshots/ to the output directory
// and writes output/dossier.json with the vendored make.fun library.
// Paths resolve from this file's own URL, never from the working directory,
// so the grader can run it from anywhere with a read-only repository.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');

mkdirSync(out, { recursive: true });
cpSync(gameDir, join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the dossier bytes; the
// others refuse an entry the scorer would refuse (more than 4 screenshots or
// one over 256 KiB; more than 993 files in game/ or 48 MiB of game files in
// all, or a path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalReport(out, err));
  process.exitCode = 1;
}

/** A short report of every refusal buildDossier would make, for local runs. */
function refusalReport(dir: string, err: Error): string {
  const lines: string[] = [`main.ts: no dossier.json written: ${err.message}`];
  const gameRoot = join(dir, 'game');
  if (!existsSync(join(gameRoot, 'index.html'))) {
    lines.push('dossier: game/index.html is missing (the page a browser opens, at game/\'s root)');
  }
  const shotsRoot = join(dir, 'screenshots');
  if (!existsSync(shotsRoot)) {
    lines.push('dossier: screenshots/ is missing (it holds your PNG or JPEG screenshots)');
  } else {
    const shots = readdirSync(shotsRoot, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) lines.push('dossier: screenshots/ holds no image (the first by name is the cover)');
    if (shots.length > 4) lines.push(`dossier cap: screenshots/ has ${shots.length} files (max 4): ${shots.join(', ')}`);
    for (const name of shots) {
      const size = lstatSync(join(shotsRoot, name)).size;
      if (size > 262144) lines.push(`dossier cap: screenshots/${name} is ${size.toLocaleString('en-US')} bytes (max 262144)`);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        lines.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
      }
    }
  }
  return lines.join('\n');
}
