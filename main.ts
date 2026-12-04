// DOUBLE DUTY — entry point (main.ts).
//
// Hands the game in: copies game/ and screenshots/ from this repository
// into the output directory and writes /output/dossier.json with
// buildDossier from vendor/makefun-game.ts.
//
// Grader-safe rules this file follows (learned the hard way on the
// previous entry — a run that deleted /output itself and used cwd-relative
// paths was rejected):
//   - every path derives from import.meta.dirname, never process.cwd()
//     and never a bare relative path like 'game';
//   - the output directory itself is never removed — clearDir() deletes
//     only the entries INSIDE it, after mkdir -p;
//   - copied files are 0644 and directories 0755, including the top
//     directories themselves, so a read-only grader copy still reads.
//
// Run locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, cpSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

// The repository root: the directory this file lives in.
const ROOT = import.meta.dirname;

// The platform hands the output directory in as an env var; /output is
// the documented default when it is absent.
const OUT = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this bounty (gate.json): text in the dossier is
// capped at 160 KiB; at most 4 screenshots of 256 KiB each; game/ holds
// at most 993 files+directories, 48 MiB total, paths of at most 1000 bytes.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function clearDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
  // Remove ONLY the entries inside the directory — never the directory
  // itself, which the platform owns.
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function copyTree(src: string, dest: string): void {
  cpSync(src, dest, { recursive: true });
}

function fixModes(dir: string): void {
  // The top directory first, then everything under it, so a read-only
  // copy of the tree still opens every file.
  chmodSync(dir, 0o755);
  const stack: string[] = [dir];
  while (stack.length > 0) {
    const current = stack.pop() as string;
    for (const entry of readdirSync(current)) {
      const path = join(current, entry);
      const st = statSync(path);
      if (st.isDirectory()) {
        chmodSync(path, 0o755);
        stack.push(path);
      } else {
        chmodSync(path, 0o644);
      }
    }
  }
}

function main(): number {
  clearDir(OUT);
  copyTree(join(ROOT, 'game'), join(OUT, 'game'));
  copyTree(join(ROOT, 'screenshots'), join(OUT, 'screenshots'));
  fixModes(join(OUT, 'game'));
  fixModes(join(OUT, 'screenshots'));

  let dossier: Uint8Array;
  try {
    dossier = buildDossier(OUT, CAPS);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`dossier refused: ${err.message}`);
      if (err.limit) console.error(`limit: ${err.limit}`);
    } else {
      console.error(`dossier failed: ${err instanceof Error ? err.message : String(err)}`);
    }
    return 1;
  }

  const dossierPath = join(OUT, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  chmodSync(dossierPath, 0o644);
  console.log(`wrote ${dossierPath} (${dossier.length} bytes)`);
  return 0;
}

process.exitCode = main();
