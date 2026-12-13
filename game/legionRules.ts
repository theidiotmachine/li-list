/**
 * The Legiones Astartes legion special rules, for the cheatsheet. Each rule records where its text came from,
 * because the community spreadsheet this started from turned out to be wrong in places (it understated Dark
 * Angels and Iron Warriors badly). Text is ASCII so the PDF's standard font can draw it.
 *
 * Some rules are worked out for the army (legionNotes below); the rest are printed as text and marked as not
 * calculated, with the reason, so the sheet never implies a rule was applied when it wasn't.
 */
import { Army, DetachmentConfiguration, DetachmentName, ModelName, Stats } from "./types.ts";
import { AllLegionNames, LegionName } from "./legionTypes.ts";

export type LegionRuleSource =
    | "Rulebook"
    | "Rulebook FAQ"
    | "Community sheet, checked by a player"
    | "Community sheet, NOT checked against the book";

export type LegionRule = {
    allegiance: "Loyalist" | "Traitor";
    title: string;
    text: string;
    source: LegionRuleSource;
    /** Page references, e.g. "Rulebook p50". */
    reference?: string;
    /** Why the cheatsheet can't apply this rule for you. Absent when legionNotes works it out. */
    notCalculated?: string;
};

export const legionRules: Record<LegionName, LegionRule> = {
    "Dark Angels": {
        allegiance: "Loyalist", title: "Formations of the Hexagrammaton", source: "Rulebook", reference: "p50",
        text: "At the start of the battle, before any Detachment is deployed, determine which Dark Angels Formations contain a total of three or more different Detachment types (Infantry, Cavalry, Walker, Vehicle and so on). Dedicated Transports are ignored for this. Any Formation that qualifies gains ONE of these benefits, chosen by the controlling player: (1) all Detachments in the Formation that contain only Dark Angels Infantry models gain Phosphex and Implacable; (2) all Detachments that contain only Cavalry models gain Outflank; (3) all Detachments that contain only Vehicle models gain Nimble. If the Formation has Dedicated Transports, the models of the chosen type gain the rule but the Transports do not.",
    },
    "Emperor's Children": {
        allegiance: "Traitor", title: "Emperor's Children", source: "Community sheet, NOT checked against the book",
        text: "Once per battle, an army with 1 full Emperor's Children Formation (ignoring allies) can choose to win initiative instead of rolling. If an Allied Contingent consists entirely of Emperor's Children detachments, the controlling player can re-roll the dice for initiative instead.",
        notCalculated: "Happens during the game.",
    },
    "Iron Warriors": {
        allegiance: "Traitor", title: "The Bitter End", source: "Rulebook", reference: "p52",
        text: "When determining which player controls a neutral Objective marker, Iron Warriors Infantry and Walker models count their Tactical Strength as 1 higher than normal. In addition, when determining who controls an Objective marker in a deployment zone, Iron Warriors Infantry and Walker models count their Tactical Strength as 2 higher than normal if within their own deployment zone. This is only for working out Objective control, not for other reasons unless stated.",
    },
    "White Scars": {
        allegiance: "Loyalist", title: "White Scars", source: "Community sheet, checked by a player",
        text: "Jink (X) saves are improved by 1, to a maximum of 3+.",
    },
    "Space Wolves": {
        allegiance: "Loyalist", title: "Space Wolves", source: "Community sheet, NOT checked against the book",
        text: "Enemy Detachments with Infiltrate can't be deployed within 16\" of a Space Wolves model. Enemy models with Outflank may not be placed within 8\" of any Space Wolves unless arriving from their own Battlefield Edge.",
        notCalculated: "Depends on deployment.",
    },
    "Imperial Fists": {
        allegiance: "Loyalist", title: "Imperial Fists", source: "Community sheet, checked by a player", reference: "Heavy bolters added from the book",
        text: "If an Imperial Fists Infantry Detachment is issued the First Fire Order, any of the following weapons its models have gain the Accurate trait until the end of that round: Legion bolters, Legion combi-bolters, Legion bolt pistols, Missile launchers, Plasma cannon, Lascannon, Autocannon, Heavy bolters.",
        notCalculated: "Depends on the Order.",
    },
    "Night Lords": {
        allegiance: "Traitor", title: "Night Lords", source: "Community sheet, NOT checked against the book",
        text: "If a Night Lords model destroys an enemy model with the Commander or the Solar Auxilia HQ (X) special rule, each enemy Detachment within 4\" of the destroyed model suffers a number of Hits equal to three times the starting Wounds characteristic of the destroyed model. When making Save rolls against these Hits, models count their Save characteristic as equal to their Morale characteristic and cannot use any additional saves, nor can these Hits be allocated to Void Shields. Models in a Broken Detachment subtract 2 from the results of these Save rolls. Knights, Titans and models with a Morale characteristic of '-' are unaffected.",
        notCalculated: "Happens during the game.",
    },
    "Blood Angels": {
        allegiance: "Loyalist", title: "Encarmine Fury", source: "Community sheet, NOT checked against the book",
        text: "All models within a Blood Angels Detachment that win a Combat may move up to 3\" after all Withdrawal moves have been completed, so long as the Detachment is not Engaged. They can move into base contact with enemy models, but may not Embark or Garrison a Structure. If this Engages an enemy Detachment that is in a Combat but has yet to Fight, the Blood Angels Detachment may Fight again this round. Otherwise do not resolve the Combat. A Detachment can only move this way once per round and cannot move if it is still Engaged after the Combat is won.",
        notCalculated: "Happens during the game.",
    },
    "Iron Hands": {
        allegiance: "Loyalist", title: "Iron Hands", source: "Community sheet, NOT checked against the book",
        text: "Iron Hands models with the Feel No Pain special rule benefit from it when they suffer a Wound from a weapon with the Light or Light AT trait, instead of just the Light trait. In addition, any Hits scored against an Iron Hands Vehicle or Super-heavy Vehicle issued with a First Fire Order worsen their AP by 1, to a minimum of 0. The First Fire Order must still be in effect (it cannot have Overwatched or fired yet this round). This does not affect the AP if Hits are allocated to Void Shields.",
        notCalculated: "Depends on the Order.",
    },
    "World Eaters": {
        allegiance: "Traitor", title: "World Eaters", source: "Community sheet, NOT checked against the book",
        text: "Whenever they make a Fight roll, all World Eaters Infantry, Cavalry and Walker models can re-roll a single D6 when making Fight rolls.",
        notCalculated: "Happens during the game.",
    },
    "Ultramarines": {
        allegiance: "Loyalist", title: "Interlocking Tactics", source: "Rulebook FAQ", reference: "FAQ p164; sheet checked by a player",
        text: "An Ultramarines model may re-roll any Hit rolls of a 1 when firing upon an enemy Detachment that has already had one or more Hits scored against it this round by an Ultramarines model from a different Detachment in the same Formation as the firing model. Hits from Light weapons that are discarded still count as having been scored for this rule.",
        notCalculated: "Depends on what has already been shot this round.",
    },
    "Death Guard": {
        allegiance: "Traitor", title: "Death Guard", source: "Community sheet, NOT checked against the book",
        text: "Death Guard Detachments do not suffer Hits for moving through Dangerous terrain. At the start of the battle, before any Detachments are deployed, a player whose Army has at least one Death Guard Formation may pick up to two areas of terrain, which count as Dangerous terrain for the rest of the battle in addition to any other rules. Two Structures can be selected in place of a single area of terrain. Each time a model Garrisons or leaves a Structure designated as Dangerous terrain, it counts as having moved 1\" through it.",
        notCalculated: "Happens during setup and play.",
    },
    "Thousand Sons": {
        allegiance: "Traitor", title: "Thousand Sons", source: "Community sheet, NOT checked against the book",
        text: "Thousand Sons models with the Commander special rule gain the Shield Generator (6+) special rule.",
        notCalculated: "Depends on which models are Commanders and where they stand.",
    },
    "Sons of Horus": {
        allegiance: "Traitor", title: "Sons of Horus", source: "Community sheet, checked by a player",
        text: "When a Sons of Horus model issued an Advance Order fires at a target within 6\" of it, it may re-roll Hit rolls of a 1 when firing a weapon with the Light or Light AT trait while the Order is in effect.",
        notCalculated: "Depends on the Order and the range.",
    },
    "Word Bearers": {
        allegiance: "Traitor", title: "True Believers", source: "Rulebook FAQ", reference: "FAQ p168 (first sentence); rest from the community sheet, not checked",
        text: "Detachments within a Word Bearers Formation never count as Broken for the purposes of being issued an Order, i.e. they can be issued any Order they normally could instead of just the Advance Order or Charge Order. In addition, all Word Bearers Detachments ignore the effects of the Dread Aura (X) special rule.",
        notCalculated: "Happens during the game.",
    },
    "Salamanders": {
        allegiance: "Loyalist", title: "Salamanders", source: "Community sheet, checked by a player",
        text: "When making a Morale check, a Detachment that contains only Salamanders models rolls two D6 and chooses which result they prefer. In addition, all Salamanders Detachments in the Army gain the Implacable special rule.",
    },
    "Raven Guard": {
        allegiance: "Loyalist", title: "Raven Guard", source: "Community sheet, checked by a player",
        text: "All Detachments that contain only Raven Guard Infantry models gain the Infiltrate special rule - if the Formation has Dedicated Transports, it does not gain this rule. All Detachments that contain only Raven Guard Cavalry or Walker models, or Raven Guard Infantry models with Dedicated Transports, gain the Forward Deployment special rule.",
        notCalculated: "Not worked out for you yet; check each Detachment's models.",
    },
    "Alpha Legion": {
        allegiance: "Traitor", title: "Mutable Tactics", source: "Rulebook FAQ", reference: "FAQ p67 and p171 (first sentence); rest from the community sheet, not checked",
        text: "At the start of the battle, before any Detachments are deployed, for each Formation made up entirely of Alpha Legion Detachments in an Army (ignoring Allied Contingents), the controlling player may select up to 3 Alpha Legion Detachments in the Army to be affected by Mutable Tactics. For each Allied Contingent made up entirely of Alpha Legion Detachments, the controlling player may select up to 1 Alpha Legion Detachment. Detachments with the Flyer special rule cannot be chosen. A chosen Detachment gains a special rule by Detachment type: if it is Infantry, Cavalry, Walker or Vehicle, all its models gain either Infiltrate, Outflank or Forward Deployment (the controlling player chooses, and different Detachments can choose differently); if it is any other type it gains Forward Deployment.",
        notCalculated: "Your choice at the start of the battle.",
    },
};

export type LegionNotes = {
    legion: LegionName;
    rule: LegionRule;
    /** Things worked out for this army, each saying exactly what applies. Empty when nothing was calculated. */
    applied: string[];
    /** Set when the rule was not worked out, with the reason. */
    notCalculated?: string;
};

/** What legionNotes needs from the game data, passed in so this module doesn't depend on every army list. */
export type LegionNotesContext = {
    getStats: (modelName: ModelName) => Stats | undefined;
    getDetachmentConfiguration: (armyListName: "Legiones Astartes", detachmentName: DetachmentName) => DetachmentConfiguration;
};

const unique = <T,>(xs: T[]) => [...new Set(xs)];

/**
 * Notes for every legion that has at least one Legiones Astartes Formation in the army. Legion rules only
 * apply to that legion's models in a Legiones Astartes army, so allied formations are not counted.
 */
export function legionNotes(army: Army, ctx: LegionNotesContext): LegionNotes[] {
    const out: LegionNotes[] = [];
    for (const legion of AllLegionNames) {
        const formations = army.formations.filter((f) => f.legionName === legion && f.armyListName === "Legiones Astartes");
        if (formations.length == 0) continue;
        const rule = legionRules[legion];
        const applied: string[] = [];

        // The models of a detachment, leaving out any Dedicated Transports.
        const nonTransportModels = (formation: typeof formations[number]) =>
            formation.detachments.map((d) => {
                if (d.detachmentName == "") return { detachment: d, models: [] as ModelName[] };
                const shapes = ctx.getDetachmentConfiguration("Legiones Astartes", d.detachmentName).modelGroupShapes;
                const transports = new Set(shapes.filter((s) => s.dedicatedTransport).map((s) => s.modelName));
                return { detachment: d, models: d.modelGroups.filter((g) => g.number > 0 && !transports.has(g.modelName)).map((g) => g.modelName) };
            });

        if (legion == "Dark Angels") {
            for (const [i, formation] of formations.entries()) {
                const types = unique(nonTransportModels(formation).flatMap(({ models }) => {
                    const t = models.map((m) => ctx.getStats(m)?.detachmentType).find((x) => x !== undefined);
                    return t ? [t] : [];
                }));
                const label = `Formation ${i + 1} of ${formations.length} (${formation.detachments.filter((d) => d.detachmentName != "").length} Detachments): ${types.length} Detachment type${types.length == 1 ? "" : "s"} (${types.join(", ") || "none"})`;
                applied.push(types.length >= 3
                    ? `${label} - QUALIFIES. Choose ONE: Infantry-only Detachments gain Phosphex and Implacable, OR Cavalry-only Detachments gain Outflank, OR Vehicle-only Detachments gain Nimble.`
                    : `${label} - does NOT qualify (needs 3 or more different types, Dedicated Transports ignored).`);
            }
        } else if (legion == "Iron Warriors") {
            const seen = new Map<ModelName, Stats>();
            for (const f of formations) for (const { models } of nonTransportModels(f)) for (const m of models) {
                const s = ctx.getStats(m);
                if (s && (s.detachmentType == "Infantry" || s.detachmentType == "Walker")) seen.set(m, s);
            }
            if (seen.size == 0) applied.push("No Infantry or Walker models in the Iron Warriors formations, so this rule does nothing for this army.");
            for (const [m, s] of seen)
                applied.push(`${m}: Tactical Strength ${s.tacticalStrength} normally; ${s.tacticalStrength + 1} for neutral Objectives; ${s.tacticalStrength + 2} for Objectives in its own deployment zone. No change for anything else.`);
        } else if (legion == "White Scars") {
            const seen = new Map<ModelName, string>();
            for (const f of formations) for (const { models } of nonTransportModels(f)) for (const m of models) {
                const jinks = ctx.getStats(m)?.saves.filter((s) => s.saveType == "Jink") ?? [];
                if (jinks.length > 0) seen.set(m, jinks.map((j) => `${j.save}+ becomes ${j.save > 3 ? j.save - 1 : j.save}+`).join(", "));
            }
            if (seen.size == 0) applied.push("No White Scars models in this army have a Jink save, so this rule does nothing.");
            for (const [m, change] of seen) applied.push(`${m}: Jink ${change}.`);
        } else if (legion == "Salamanders") {
            const names = unique(formations.flatMap((f) => f.detachments.map((d) => d.detachmentName).filter((n) => n != "")));
            applied.push(`Implacable applies to all Salamanders Detachments: ${names.join(", ") || "none yet"}. The two-dice Morale roll is not calculated.`);
        }

        out.push({ legion, rule, applied, notCalculated: rule.notCalculated });
    }
    return out;
}
