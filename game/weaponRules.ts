/**
 * Derives the per-target-class stat line of a weapon from what the rulebook actually prints
 * (dice, to-hit, range, arc, one AP value, traits). Every rule here is a rule from the rulebook's
 * weapon-trait and special-ability tables; nothing about a particular weapon is typed twice.
 */
import { SaveModifier, traitValue, WeaponArc, WeaponStatsAtRange, WeaponTrait } from "./weaponTypes.ts";

/** What the book prints for one weapon profile. */
export type RawWeaponProfile = {
    minRange?: number;
    maxRange?: number;
    dice?: number | string;
    hit?: number;
    /** The printed AP, as a modifier to the target's save (0, -1, -2...). Absent for melee weapons. */
    ap?: number;
    /** Melee weapons (Wrecker) print their own AP against structures. */
    structureAp?: number;
    traits: WeaponTrait[];
};


/** A weapon as printed: its arc, and one or more profiles (usually by range band). */
export type RawWeaponStats = {
    arc: WeaponArc;
    profiles: RawWeaponProfile[];
};

const has = (traits: WeaponTrait[], t: WeaponTrait) => traits.includes(t);

/** Wounds a Wrecker (X) weapon inflicts on a structure that fails its save. */
function wreckerWounds(traits: WeaponTrait[]): number | undefined {
    return traitValue(traits, "Wrecker");
}

/** Extra wounds from Engine Killer (X) against vehicles, super-heavy vehicles, knights and titans. */
function engineKillerWounds(traits: WeaponTrait[]): number {
    return traitValue(traits, "Engine Killer") ?? 0;
}

/**
 * Ion Shield (X): the weapon's AP is not used as normal. AP 0 or -1 has no effect, AP -2 or -3 reduces
 * the ion save by 1, AP -4 or better reduces it by 2.
 */
export function ionShieldModifier(apVsVehicle: number): number {
    if (apVsVehicle >= -1) return 0;
    if (apVsVehicle >= -3) return -1;
    return -2;
}

// Weapons with these traits never interact with void shields.
const bypassesVoidShields: WeaponTrait[] = ["Bypass", "Burrowing", "Impale", "Psi", "Warp"];

/**
 * Assault: doubles the dice if the target is within half the weapon's range. The book prints one row;
 * the game needs two range bands, so a profile with Assault is split at half its maximum range.
 */
export function deriveWeaponProfiles(raw: RawWeaponProfile): WeaponStatsAtRange[] {
    if (!has(raw.traits, "Assault") || raw.maxRange === undefined || typeof raw.dice !== "number")
        return [deriveWeaponStats(raw)];
    const half = raw.maxRange / 2;
    return [
        deriveWeaponStats({ ...raw, maxRange: half, dice: raw.dice * 2 }),
        deriveWeaponStats({ ...raw, minRange: half }),
    ];
}

export function deriveWeaponStats(raw: RawWeaponProfile): WeaponStatsAtRange {
    const { traits, ap } = raw;
    const out: WeaponStatsAtRange = {
        minRange: raw.minRange,
        maxRange: raw.maxRange,
        dice: raw.dice,
        hit: raw.hit,
        traits,
    };

    const light = has(traits, "Light");
    const lightAT = has(traits, "Light AT");
    const antiTank = has(traits, "Anti-tank");
    const wounds = 1 + engineKillerWounds(traits);

    if (ap !== undefined) {
        // Anti-tank: treated as AP 0 against infantry and cavalry.
        out.infAndCav = { modifier: antiTank ? 0 : ap, wounds: 1 };
        out.walker = { modifier: ap, wounds: 1 };

        // Light: hits against vehicles, super-heavy vehicles, knights and titans are discarded.
        // Light AT: counted as AP 0 against them.
        if (!light) {
            const vehicleAp = lightAT ? 0 : ap;
            const vehicle: SaveModifier = { modifier: vehicleAp, wounds };
            out.vShvKT = vehicle;
            out.ionShield = { modifier: ionShieldModifier(vehicleAp), wounds };

            // Hits can only be allocated to void shields with a modified AP of -1 or better, unless
            // the weapon has Shieldbane. (Light weapons can't be allocated to void shields at all.)
            if ((vehicleAp <= -1 || has(traits, "Shieldbane")) && !bypassesVoidShields.some((t) => has(traits, t))) {
                // Shock Pulse: each hit decreases the void shield level by 2 instead of 1.
                out.voidShields = has(traits, "Shock Pulse") ? 2 : 1;
            }
        }
    }

    // Structures: only Demolisher, Heavy Barrage, Heavy Beam, Bunker Buster and Wrecker weapons can damage them. Bunker Buster
    // doubles the AP; Wrecker (X) weapons inflict X wounds on a failed save.
    const wrecker = wreckerWounds(traits);
    const canHitStructures = has(traits, "Demolisher") || has(traits, "Heavy Barrage") || has(traits, "Heavy Beam") || has(traits, "Bunker Buster") || wrecker !== undefined;
    if (canHitStructures) {
        const structureAp = raw.structureAp ?? (ap === undefined ? undefined : has(traits, "Bunker Buster") ? ap * 2 : ap);
        if (structureAp !== undefined) out.structure = { modifier: structureAp, wounds: wrecker ?? 1 };
    }

    return out;
}
