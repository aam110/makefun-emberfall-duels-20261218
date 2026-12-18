// Emberfall Duels — hand-in program.
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json with the kit's buildDossier. Never deletes the output dir:
// the grader mountpoint cannot be removed, so this only mkdirs and copies.
import { copyFileSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(src: string, dst: string): number {
  mkdirSync(dst, { recursive: true });
  let copied = 0;
  for (const entry of readdirSync(src).sort()) {
    const from = join(src, entry);
    const to = join(dst, entry);
    if (statSync(from).isDirectory()) {
      copied += copyTree(from, to);
    } else {
      copyFileSync(from, to);
      copied += 1;
    }
  }
  return copied;
}

mkdirSync(outDir, { recursive: true });
const gameFiles = copyTree(join(here, 'game'), join(outDir, 'game'));
const shots = copyTree(join(here, 'screenshots'), join(outDir, 'screenshots'));
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`Emberfall Duels: copied ${gameFiles} game files, ${shots} screenshots, dossier ${dossier.length} bytes -> ${outDir}`);
