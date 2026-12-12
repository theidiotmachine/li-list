/**
 * Merges the readings of several models and prints weapons that are not in the repo yet, in the format
 * of game/weapons.ts. A weapon every model read identically is printed clean; anything else carries a
 * REVIEW comment naming the disagreement or problem. Nothing is written to disk: paste what you accept.
 * Run with `npm run extract:emit -- <results dir> <modelA> <modelB> [...]`.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { allWeaponNames } from "../../game/weapons.ts";
// @ts-expect-error plain JS module
import { parsePage } from "./parse.mjs";

type Profile = { minRange?: number; maxRange?: number; dice?: number | string; hit?: number; ap?: number; structureAp?: number; traits: string[] };
type Weapon = { name: string; arc: string; profiles: Profile[] };

const [dir, ...models] = process.argv.slice(2);
if (!dir || models.length < 2) { console.error("Usage: extract:emit <dir> <modelA> <modelB> ..."); process.exit(2); }
const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

const src = readFileSync("game/weaponTypes.ts", "utf8");
const start = src.indexOf("export type WeaponTrait");
const knownTraits = new Set([...src.slice(start, src.indexOf(";", start)).matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1].replace(/\\"/g, '"')));
const known = new Set(allWeaponNames().map((n) => norm(n)));

const profileText = (p: Profile) => JSON.stringify({ ...p, traits: [...p.traits].sort() });
const weaponText = (w: Weapon) => w.arc + JSON.stringify(w.profiles.map(profileText));

const tsString = (s: string) => JSON.stringify(s);
function emitProfile(p: Profile): string {
    const parts: string[] = [];
    for (const k of ["minRange", "maxRange", "dice", "hit", "ap", "structureAp"] as const)
        if (p[k] !== undefined) parts.push(`${k}: ${typeof p[k] === "string" ? tsString(p[k] as string) : p[k]}`);
    parts.push(`traits: [${p.traits.map(tsString).join(", ")}]`);
    return `        {${parts.join(", ")}},`;
}
function emit(w: Weapon, notes: string[]): string {
    const head = `    [${tsString(w.name)}, {arc: ${tsString(w.arc)}, profiles: [\n${w.profiles.map(emitProfile).join("\n")}\n    ]}],`;
    return notes.length ? head + notes.map((n) => `\n    // REVIEW: ${n}`).join("") : head;
}

const clean: string[] = [], review: string[] = [];
const pages = readdirSync(join(dir, models[0])).filter((f) => f.endsWith(".json")).sort();
for (const file of pages) {
    const parsed = models.map((m) => {
        try { return parsePage(JSON.parse(readFileSync(join(dir, m, file), "utf8")).json); } catch { return undefined; }
    });
    const by: Map<string, Weapon>[] = parsed.map((p: any) => new Map((p ? [...p.weapons, ...p.datasheets.flatMap((d: any) => d.weapons)] : []).map((w: Weapon) => [norm(w.name), w])));
    const names = [...new Set(by.flatMap((m) => [...m.keys()]))].sort();
    for (const n of names) {
        if (known.has(n)) continue;
        const readings = by.map((m) => m.get(n));
        const present = readings.filter((r): r is Weapon => !!r);
        const notes: string[] = [];
        if (present.length < models.length) notes.push(`only read by ${present.length} of ${models.length} models`);
        else if (new Set(present.map(weaponText)).size > 1) {
            notes.push("models disagree:");
            models.forEach((m, i) => notes.push(`  ${m}: ${weaponText(present[i])}`));
        }
        const w = present[0];
        for (const t of new Set(present.flatMap((p) => p.profiles.flatMap((x) => x.traits))))
            if (!knownTraits.has(t)) notes.push(`trait ${tsString(t)} is not in WeaponTrait yet`);
        (notes.length ? review : clean).push(`// ${file}\n` + emit(w, notes));
    }
}
console.log(`// ${clean.length} weapons agreed by all models, ${review.length} need review. Paste into rawWeapons in game/weapons.ts.\n`);
console.log("// ===== AGREED =====\n" + clean.join("\n"));
console.log("\n// ===== REVIEW =====\n" + review.join("\n"));
