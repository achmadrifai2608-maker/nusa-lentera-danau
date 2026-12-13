// NUSA — Lentera Danau
// Genre: game mancing perahu lentera — lempar, baca gigitan, lawan ritme lari–istirahat,
// kumpulkan tangkapan di Buku Hasil, dan tukar koinnya di toko dermaga.
// Program ini menyalin game/ + screenshots/ ke direktori keluaran dan menulis dossier.json.
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildDossier } from "./vendor/makefun-game.ts";

const here = import.meta.dirname;
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

mkdirSync(outDir, { recursive: true });
for (const part of ["game", "screenshots"]) {
  const dest = join(outDir, part);
  rmSync(dest, { recursive: true, force: true });
  cpSync(join(here, part), dest, { recursive: true });
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, "dossier.json"), dossier);
console.log("NUSA — Lentera Danau: game + screenshots + dossier.json -> " + outDir);
