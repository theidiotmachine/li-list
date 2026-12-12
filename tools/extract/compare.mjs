#!/usr/bin/env node
// Usage: node tools/extract/compare.mjs <results dir> <modelA> <modelB> [more models...]
// Lists every weapon row and datasheet field where the models disagree, after parsing.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parsePage } from "./parse.mjs";

const [dir, ...models] = process.argv.slice(2);
if (!dir || models.length < 2) { console.error("Usage: compare.mjs <dir> <modelA> <modelB> ..."); process.exit(2); }
const norm = (s) => s.toLowerCase().replace(/\s+/g, " ").trim();
const profileText = (p) => `${p.minRange ?? ""}-${p.maxRange ?? ""} d${p.dice ?? "-"} h${p.hit ?? "-"} ap${p.ap ?? "-"} sap${p.structureAp ?? "-"} [${[...p.traits].sort().join(", ")}]`;
const weaponText = (w) => `arc ${w.arc}; ` + w.profiles.map(profileText).join(" | ");

const pages = readdirSync(join(dir, models[0])).filter((f) => f.endsWith(".json")).sort();
let rows = 0, disagreements = 0;
for (const file of pages) {
  const parsed = models.map((m) => {
    try { return parsePage(JSON.parse(readFileSync(join(dir, m, file), "utf8")).json); } catch { return undefined; }
  });
  const weaponsBy = parsed.map((p) => new Map((p ? [...p.weapons, ...p.datasheets.flatMap((d) => d.weapons)] : []).map((w) => [norm(w.name), w])));
  const names = new Set(weaponsBy.flatMap((m) => [...m.keys()]));
  console.log(`\n--- ${file}`);
  for (const n of [...names].sort()) {
    rows++;
    const texts = weaponsBy.map((m) => (m.has(n) ? weaponText(m.get(n)) : "(missing)"));
    if (new Set(texts).size > 1) { disagreements++; console.log(`  ${n}`); models.forEach((m, i) => console.log(`     ${m.slice(0, 12).padEnd(12)} ${texts[i]}`)); }
  }
  // datasheet stats
  const sheets = parsed.map((p) => new Map((p?.datasheets ?? []).flatMap((d) => d.models.map((m) => [norm(m.name), { d, m }]))));
  for (const n of new Set(sheets.flatMap((s) => [...s.keys()]))) {
    const texts = sheets.map((s) => { const x = s.get(n); return x ? `${x.d.detachmentType} ${x.d.scale} mv${x.m.move} sv${x.m.save} caf${x.m.caf} mor${x.m.morale} w${x.m.wounds} pts${x.d.points}${x.d.perModel ? "/model" : ""} [${[...x.d.specialRules].sort().join(", ")}]` : "(missing)"; });
    rows++;
    if (new Set(texts).size > 1) { disagreements++; console.log(`  UNIT ${n}`); models.forEach((m, i) => console.log(`     ${m.slice(0, 12).padEnd(12)} ${texts[i]}`)); }
  }
}
console.log(`\n${disagreements} disagreements across ${rows} items`);
