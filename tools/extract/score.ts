/**
 * Scores extraction results against the data already in the repo.
 * Run with `npm run extract:score -- <results dir>` where the dir holds <model>/<page>.json from run.mjs.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { allWeaponNames, getRawWeaponStats } from "../../game/weapons.ts";
import { getStatsForModelName } from "../../game/lists.ts";
import { AllModelNames } from "../../game/types.ts";
import { matchesUnion, readUnion } from "./traits.ts";
// @ts-expect-error plain JS module
import { parsePage } from "./parse.mjs";

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

function unionStrings(file: string, typeName: string): Set<string> {
    const src = readFileSync(file, "utf8");
    const start = src.indexOf(`export type ${typeName}`);
    const block = src.slice(start, src.indexOf(";", start));
    return new Set([...block.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1].replace(/\\"/g, '"')));
}
const weaponTraitUnion = readUnion("game/weaponTypes.ts", "WeaponTrait");
const knownWeaponTraits = weaponTraitUnion.literals;
const knownUnitTraits = unionStrings("game/types.ts", "UnitTrait");

type Profile = { minRange?: number; maxRange?: number; dice?: number | string; hit?: number; ap?: number; structureAp?: number; traits: string[] };
type Weapon = { name: string; arc: string; profiles: Profile[] };

// Data side. Assault is folded into the data as two range bands; the book prints one row.
const dataWeapons = new Map<string, Weapon>();
for (const n of allWeaponNames()) {
    const raw = getRawWeaponStats(n)!;
    let profiles: Profile[] = raw.profiles.map((p) => ({ ...p, traits: [...p.traits] }));
    if (profiles.length == 2 && profiles.every((p) => p.traits.includes("Assault")) && profiles[0].maxRange != profiles[1].maxRange)
        profiles = [{ ...profiles.reduce((a, b) => ((a.maxRange ?? 0) >= (b.maxRange ?? 0) ? a : b)), minRange: 0 }];
    dataWeapons.set(norm(n), { name: n, arc: raw.arc, profiles });
}

// Every word in a known weapon, unit or trait name. A word outside this list in a freshly read name is
// either a genuinely new word or a misreading, and either way a person should look at it.
const vocabulary = new Set<string>();
const addWords = (text: string) => text.toLowerCase().split(/[^a-z']+/).filter(Boolean).forEach((w) => vocabulary.add(w));
[...dataWeapons.keys(), ...AllModelNames, ...knownWeaponTraits, ...knownUnitTraits].forEach(addWords);
const unfamiliarWords = (name: string) => [...new Set(name.toLowerCase().split(/[^a-z']+/).filter((w) => w && !vocabulary.has(w)))];

const sortKey = (p: Profile) => `${String(9999 - (p.maxRange ?? 0)).padStart(4, "0")}|${p.dice ?? ""}|${p.hit ?? ""}`;
const fmt = (v: unknown) => (v === undefined ? "-" : String(v));

type Tally = { fields: number; wrong: number; notes: string[] };
function compareWeapon(ex: Weapon, data: Weapon, t: Tally) {
    const check = (what: string, a: unknown, b: unknown) => {
        t.fields++;
        if (String(a) !== String(b)) { t.wrong++; t.notes.push(`${ex.name}: ${what} read ${fmt(a)}, data has ${fmt(b)}`); }
    };
    check("arc", ex.arc, data.arc);
    const a = [...ex.profiles].sort((x, y) => sortKey(x).localeCompare(sortKey(y)));
    const b = [...data.profiles].sort((x, y) => sortKey(x).localeCompare(sortKey(y)));
    check("number of profiles", a.length, b.length);
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
        const tag = a.length > 1 ? ` [#${i + 1}]` : "";
        for (const f of ["minRange", "maxRange", "dice", "hit", "ap", "structureAp"] as const) check(f + tag, a[i][f], b[i][f]);
        check("traits" + tag, [...a[i].traits].sort().join(", "), [...b[i].traits].sort().join(", "));
    }
}

function lookupUnit(name: string) {
    const match = AllModelNames.find((m) => norm(m) == norm(name)) ?? AllModelNames.find((m) => norm(m) == norm(name.replace(/s$/, "")));
    if (!match) return undefined;
    try { return { name: match, stats: getStatsForModelName(match) }; } catch { return undefined; }
}

const dir = process.argv[2];
if (!dir) { console.error("Usage: score <results dir>"); process.exit(2); }

for (const model of readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)) {
    console.log(`\n==================== ${model} ====================`);
    const total = { weaponFields: 0, weaponWrong: 0, unitFields: 0, unitWrong: 0, seconds: 0 };
    for (const file of readdirSync(join(dir, model)).filter((f) => f.endsWith(".json")).sort()) {
        const r = JSON.parse(readFileSync(join(dir, model, file), "utf8"));
        total.seconds += r.seconds ?? 0;
        console.log(`\n--- ${r.image}: ${r.seconds?.toFixed(0)}s, ${r.usage?.completion_tokens} tokens${r.json ? "" : "  ** NO VALID JSON **"}`);
        if (!r.json) continue;
        const page = parsePage(r.json);
        const notes: string[] = [];
        for (const p of page.problems) notes.push("parse: " + p);

        const weapons: Weapon[] = [...page.weapons, ...page.datasheets.flatMap((d: any) => d.weapons)];
        const t: Tally = { fields: 0, wrong: 0, notes: [] };
        let matched = 0; const unknownNames: string[] = [];
        for (const w of weapons) {
            for (const p of w.profiles) for (const tr of p.traits) if (!matchesUnion(weaponTraitUnion, tr)) notes.push(`unknown weapon trait "${tr}" (${w.name})`);
            const d = dataWeapons.get(norm(w.name));
            if (!d) { unknownNames.push(w.name); const odd = unfamiliarWords(w.name); if (odd.length) notes.push(`check spelling of "${w.name}": unfamiliar ${odd.join(", ")}`); continue; }
            matched++; compareWeapon(w, d, t);
        }
        total.weaponFields += t.fields; total.weaponWrong += t.wrong;
        if (weapons.length) console.log(`weapons: ${weapons.length} read, ${matched} found in data, ${t.fields - t.wrong}/${t.fields} fields agree`);
        t.notes.forEach((n) => console.log("   x " + n));
        if (unknownNames.length) console.log(`   not in data: ${unknownNames.join("; ")}`);

        const u: Tally = { fields: 0, wrong: 0, notes: [] };
        for (const d of page.datasheets) {
            for (const tr of d.specialRules) if (!knownUnitTraits.has(tr) && !/^Void Shields \(\d+\)$/.test(tr)) notes.push(`unknown unit trait "${tr}" (${d.title})`);
            for (const m of d.models) {
                const found = lookupUnit(m.name);
                if (!found?.stats) { console.log(`   unit "${m.name}" (${d.title}): not in data`); continue; }
                const s: any = found.stats;
                const check = (what: string, a: unknown, b: unknown) => { u.fields++; if (String(a) !== String(b)) { u.wrong++; u.notes.push(`${m.name}: ${what} read ${fmt(a)}, data has ${fmt(b)}`); } };
                check("type", d.detachmentType, s.detachmentType); check("scale", d.scale, s.scale); check("move", m.move, s.move);
                check("armour save", m.save, s.saves.find((x: any) => x.saveType == "Armour")?.save);
                check("CAF", m.caf, s.caf); check("morale", m.morale, s.morale); check("wounds", m.wounds, s.wounds);
                const vs = d.specialRules.find((x: string) => /^Void Shields/.test(x))?.match(/\d+/)?.[0];
                if (vs) check("void shields", Number(vs), s.voidShields);
                check("traits", d.specialRules.filter((x: string) => !/^Void Shields/.test(x)).sort().join(", "), [...s.unitTraits].sort().join(", "));
            }
        }
        total.unitFields += u.fields; total.unitWrong += u.wrong;
        if (u.fields) console.log(`units: ${u.fields - u.wrong}/${u.fields} fields agree`);
        u.notes.forEach((n) => console.log("   x " + n));
        notes.forEach((n) => console.log("   ! " + n));
    }
    const pct = (w: number, f: number) => (f ? `${(((f - w) / f) * 100).toFixed(1)}%` : "n/a");
    console.log(`\nTOTAL ${model}: weapon fields ${pct(total.weaponWrong, total.weaponFields)} (${total.weaponFields - total.weaponWrong}/${total.weaponFields}), unit fields ${pct(total.unitWrong, total.unitFields)} (${total.unitFields - total.unitWrong}/${total.unitFields}), ${total.seconds.toFixed(0)}s`);
}
