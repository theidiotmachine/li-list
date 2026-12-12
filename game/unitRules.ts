/**
 * Derives the parts of a unit's stat line which the rulebook defines by rule, not by printing them
 * per unit: tactical strength (a base value per unit type plus trait modifiers) and the rear armour
 * save (one worse than the front save).
 */
import { DetachmentType, Save, Stats, UnitTrait } from "./types.ts";

/** What we type per unit. Tactical strength and the rear armour save are derived by deriveStats. */
export type RawStats = Omit<Stats, "tacticalStrength"> & {
    /**
     * Explicit tactical strength, for units whose value isn't explained by their type and traits.
     * Prefer encoding the rule instead of using this.
     */
    tacticalStrength?: number;
};

const baseTacticalStrength: Record<DetachmentType, number> = {
    "Infantry": 5,
    "Cavalry": 3,
    "Walker": 3,
    "Vehicle": 2,
    "Super-heavy vehicle": 2,
    "Knight": 1,
    "Titan": 0,
    "Structure": 0,
};

export function deriveTacticalStrength(detachmentType: DetachmentType, traits: UnitTrait[]): number {
    // These override the base value (Automated Sentry is from the FAQ).
    if (traits.includes("Automated Sentry") || traits.includes("Drop Pod")) return 0;

    let ts = baseTacticalStrength[detachmentType];
    if (traits.includes("Line")) ts += 2;
    if (traits.includes("Steadfast")) ts += 1;
    return ts;
}

/** An armour save written for the Front arc implies a Rear save one worse, to a minimum of 6+. */
export function deriveSaves(saves: Save[]): Save[] {
    const out: Save[] = [];
    for (const s of saves) {
        out.push(s);
        if (s.saveType == "Armour" && s.arc == "Front") {
            out.push({ saveType: "Armour", save: Math.min(s.save + 1, 6), arc: "Rear" });
        }
    }
    return out;
}

export function deriveStats(raw: RawStats): Stats {
    return {
        ...raw,
        saves: deriveSaves(raw.saves),
        tacticalStrength: raw.tacticalStrength ?? deriveTacticalStrength(raw.detachmentType, raw.unitTraits),
    };
}
