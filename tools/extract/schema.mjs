// What we ask the model to transcribe. Every table cell is a verbatim string; parse.mjs turns the
// strings into numbers. That keeps the model's job to reading, not interpreting.

const str = { type: "string" };
const strings = { type: "array", items: str };

/*
 * The constrained-decoding grammar emits object keys in ALPHABETICAL order, whatever order they are listed in
 * here. A model fills values in the order it reads them, so keys must sort into reading order or the values
 * land in the wrong fields (Gemma rotated every column of a table that way). Hence the a_, b_, c_ prefixes;
 * unprefix() removes them again.
 */
const weaponRow = {
  type: "object", additionalProperties: false,
  required: ["a_name", "b_range", "c_dice", "d_toHit", "e_ap", "f_traits"],
  properties: {
    a_name: { ...str, description: "Weapon name, joined if it wraps over two lines. Empty string for a continuation row that has no name of its own." },
    b_range: { ...str, description: "Range cell exactly as printed, e.g. 22\", 8\"-75\", T, or -" },
    c_dice: { ...str, description: "Dice cell exactly as printed, e.g. 3, SP, or -" },
    d_toHit: { ...str, description: "To Hit cell exactly as printed, e.g. 4+ or -" },
    e_ap: { ...str, description: "AP cell exactly as printed, e.g. -1, 0 or -" },
    f_traits: { ...str, description: "Traits cell exactly as printed, comma separated, joined if it wraps" },
  },
};

const model = {
  type: "object", additionalProperties: false,
  required: ["a_name", "b_movement", "c_sv", "d_caf", "e_morale", "f_w"],
  properties: { a_name: str, b_movement: str, c_sv: str, d_caf: str, e_morale: str, f_w: str },
};

const datasheet = {
  type: "object", additionalProperties: false,
  required: ["a_title", "b_points", "c_typeLine", "d_detachmentSize", "e_models", "f_weaponsText", "g_weaponRows", "h_upgrades", "i_specialRules"],
  properties: {
    a_title: { ...str, description: "Detachment name in the black header bar, e.g. Legion Land Raider Detachment" },
    b_points: { ...str, description: "Points text from the header bar, e.g. 35 Points per Model" },
    c_typeLine: { ...str, description: "The line under the header, e.g. Vehicle (2)" },
    d_detachmentSize: { ...str, description: "Text after 'Detachment Size:', e.g. Variable or 4" },
    e_models: { type: "array", items: model },
    f_weaponsText: { ...strings, description: "Each bullet or paragraph in the Weapons box, verbatim, in reading order" },
    g_weaponRows: { type: "array", items: weaponRow },
    h_upgrades: { ...strings, description: "Each line in the Upgrades box, verbatim. Empty array if there is no Upgrades box" },
    i_specialRules: { ...str, description: "Text of the Special Rules box, verbatim" },
  },
};

export const PAGE_SCHEMA = {
  type: "object", additionalProperties: false,
  required: ["a_datasheets", "b_weaponTable"],
  properties: {
    a_datasheets: { type: "array", items: datasheet },
    b_weaponTable: {
      ...{ type: "array", items: weaponRow },
      description: "Rows of any weapon table on the page which is NOT inside a datasheet (a page of just weapons)",
    },
  },
};

export const PROMPT = `This is a photo of a page from the Legiones Imperialis rulebook. Transcribe it into JSON exactly as printed.

Rules:
- Include every datasheet that is fully visible. Ignore datasheets that are cut off at the page edge and ignore ordinary body text in the margins.
- A datasheet has a black header bar (name and points), a type line such as "Vehicle (2)", a stats table, a Weapons box, a weapon table, optionally an Upgrades box, and Special Rules.
- Copy table cells exactly as printed, as strings. Keep signs, plus signs, quotation marks and dashes: "+2", "4+", "22\\"", "-1", "-". Do not convert or interpret anything.
- A weapon that has two or more rows (for example two range bands, or a ranged profile followed by a melee profile) is one row per printed line. A continuation row has an empty name.
- If the page is only a weapon table with no datasheet, put the rows in b_weaponTable and leave a_datasheets empty.
- Do not invent or complete anything that is not printed.`;

/** Removes the ordering prefixes added to the schema's keys, recursively. */
export function unprefix(value) {
  if (Array.isArray(value)) return value.map(unprefix);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k.replace(/^[a-j]_/, ""), unprefix(v)]));
  return value;
}
