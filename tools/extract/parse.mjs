// Turns the verbatim strings the model transcribed into the numbers and shapes the game data uses.
// Pure functions, no dependencies; everything that can't be interpreted is reported in `problems`.

const clean = (s) => (s ?? "").replace(/[−–—]/g, "-").replace(/[“”″ʺ]/g, '"').replace(/[‘’]/g, "'").trim();
const isDash = (s) => /^-?$/.test(clean(s)) || clean(s) === "—";

export function parseRange(cell) {
  const s = clean(cell);
  if (isDash(s)) return {}; // melee
  if (/^t$/i.test(s)) return { template: true };
  let m = s.match(/^(\d+)"?\s*-\s*(\d+)"?$/);
  if (m) return { minRange: Number(m[1]), maxRange: Number(m[2]) };
  m = s.match(/^(\d+)"?$/);
  if (m) return { minRange: 0, maxRange: Number(m[1]) };
  return { problem: `range ${JSON.stringify(cell)}` };
}

export function parseDice(cell) {
  const s = clean(cell);
  if (isDash(s)) return {};
  if (/^\d+$/.test(s)) return { dice: Number(s) };
  if (/^[A-Za-z]+\d*$/.test(s)) return { dice: s.toUpperCase() }; // SP, D6, ...
  return { problem: `dice ${JSON.stringify(cell)}` };
}

export function parseToHit(cell) {
  const s = clean(cell);
  if (isDash(s)) return {};
  const m = s.match(/^(\d)\+?$/);
  return m ? { hit: Number(m[1]) } : { problem: `to hit ${JSON.stringify(cell)}` };
}

export function parseSigned(cell, what) {
  const s = clean(cell).replace(/^\+/, "");
  if (isDash(s)) return {};
  return /^-?\d+$/.test(s) ? { value: Number(s) } : { problem: `${what} ${JSON.stringify(cell)}` };
}

/** Splits "Arc (Front), Anti-tank, Blast (5")" on commas that are not inside brackets. */
export function splitTraits(cell) {
  const s = clean(cell);
  if (isDash(s)) return [];
  const out = []; let depth = 0, cur = "";
  for (const ch of s) {
    if (ch === "(") depth++;
    if (ch === ")") depth = Math.max(0, depth - 1);
    if (ch === "," && depth === 0) { out.push(cur.trim()); cur = ""; } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out.filter(Boolean);
}

// Spellings the book (or the model) uses which differ from the names in the game data.
const traitAliases = new Map([
  ["ignore cover", "Ignores Cover"],
  ["point defense", "Point Defence"],
  ["light (at)", "Light AT"],
  ["light(at)", "Light AT"],
  ["neutron flux", "Neutron-flux"],
]);
export function normaliseTrait(t) {
  const key = t.toLowerCase().replace(/\s+/g, " ");
  return traitAliases.get(key) ?? t.replace(/\s+/g, " ");
}

/**
 * Converts weaponRows (as transcribed) into weapons: { name, arc, profiles[] }.
 * Rows without a name continue the previous weapon with another profile.
 */
const isEmptyCell = (c) => /^[-\s]*$/.test(clean(c));

/**
 * A name which wraps over two printed lines is sometimes transcribed as two rows: the first holds the
 * values, the second holds only the rest of the name. A real weapon always has something in its other
 * cells (melee weapons have traits), so a row with a name and nothing else is a wrapped name.
 */
export function mergeWrappedNames(rows) {
  const out = [];
  for (const row of rows) {
    const stub = clean(row.name) !== "" && [row.range, row.dice, row.toHit, row.ap, row.traits].every(isEmptyCell);
    if (stub && out.length > 0) out[out.length - 1] = { ...out[out.length - 1], name: clean(out[out.length - 1].name) + " " + clean(row.name) };
    else out.push(row);
  }
  return out;
}

export function parseWeaponRows(rows, problems = []) {
  const weapons = [];
  for (const row of mergeWrappedNames(rows)) {
    const name = clean(row.name).replace(/\s+/g, " ");
    const range = parseRange(row.range), dice = parseDice(row.dice), hit = parseToHit(row.toHit);
    const ap = parseSigned(row.ap, "AP");
    for (const p of [range.problem, dice.problem, hit.problem, ap.problem]) if (p) problems.push(`${name || "(continuation)"}: ${p}`);

    let arc;
    const traits = [];
    for (const t of splitTraits(row.traits)) {
      const m = t.match(/^Arc\s*\(\s*(Front|Rear|All)\s*\)$/i);
      if (m) arc = m[1][0].toUpperCase() + m[1].slice(1).toLowerCase();
      else traits.push(normaliseTrait(t));
    }

    const isMelee = range.minRange === undefined && !range.template && dice.dice === undefined;
    const profile = { traits };
    if (range.minRange !== undefined) { profile.minRange = range.minRange; profile.maxRange = range.maxRange; }
    if (dice.dice !== undefined) profile.dice = dice.dice;
    if (hit.hit !== undefined) profile.hit = hit.hit;
    if (ap.value !== undefined) { if (isMelee) profile.structureAp = ap.value; else profile.ap = ap.value; }

    if (name === "" && weapons.length > 0) {
      weapons[weapons.length - 1].profiles.push(profile);
      if (arc && !weapons[weapons.length - 1].arc) weapons[weapons.length - 1].arc = arc;
    } else {
      weapons.push({ name, arc, profiles: [profile], melee: isMelee });
    }
  }
  for (const w of weapons) w.arc = w.arc ?? (w.melee ? "Melee" : "All");
  return weapons.map(({ melee: _m, ...w }) => w);
}

export function parseTypeLine(cell, problems = []) {
  const m = clean(cell).match(/^(.+?)\s*\((\d)\)$/);
  if (!m) { problems.push(`type line ${JSON.stringify(cell)}`); return {}; }
  const t = m[1].trim().toLowerCase();
  const detachmentType = { "super-heavy vehicle": "Super-heavy vehicle", "super heavy vehicle": "Super-heavy vehicle" }[t]
    ?? t.replace(/^./, (c) => c.toUpperCase());
  return { detachmentType, scale: Number(m[2]) };
}

export function parseModel(m, problems = []) {
  const num = (cell, what, re) => { const x = clean(cell).match(re); if (!x) { if (!isDash(cell)) problems.push(`${m.name}: ${what} ${JSON.stringify(cell)}`); return undefined; } return Number(x[1]); };
  return {
    name: clean(m.name),
    move: num(m.movement, "movement", /^(\d+)"?$/),
    save: num(m.sv, "save", /^(\d)\+?$/),
    caf: num(m.caf, "CAF", /^([+-]?\d+)$/),
    morale: num(m.morale, "morale", /^(\d)\+?$/),
    wounds: num(m.w, "wounds", /^(\d+)$/),
  };
}

export function parseDatasheet(d) {
  const problems = [];
  const type = parseTypeLine(d.typeLine, problems);
  const pointsMatch = clean(d.points).match(/(\d+)\s*points(\s*per\s*model)?/i);
  if (!pointsMatch) problems.push(`points ${JSON.stringify(d.points)}`);
  return {
    title: clean(d.title),
    ...type,
    points: pointsMatch ? Number(pointsMatch[1]) : undefined,
    perModel: pointsMatch ? Boolean(pointsMatch[2]) : undefined,
    detachmentSize: clean(d.detachmentSize),
    models: d.models.map((m) => parseModel(m, problems)),
    weapons: parseWeaponRows(d.weaponRows, problems),
    weaponsText: d.weaponsText,
    upgrades: d.upgrades,
    specialRules: splitTraits(d.specialRules).map(normaliseTrait),
    problems,
  };
}

export function parsePage(json) {
  const problems = [];
  return {
    datasheets: json.datasheets.map(parseDatasheet),
    weapons: parseWeaponRows(json.weaponTable, problems),
    problems,
  };
}
