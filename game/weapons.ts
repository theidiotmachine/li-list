import { RawWeaponStats, deriveWeaponStats } from "./weaponRules.ts";
import { WeaponStats, WeaponType } from "./weaponTypes.ts";

/*
 * Weapon profiles as printed in the rulebook: dice, to-hit, range, arc, one AP value and traits.
 * The per-target stat lines (infantry, walker, vehicle, ion shield, void shields, structure) are
 * derived from these by deriveWeaponStats in weaponRules.ts. Do not type them in here.
 */
const rawWeapons = new Map<WeaponType, RawWeaponStats>([
    ["Acastus autocannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 16, dice: 3, hit: 5, ap: -1, traits: ["Light AT"]},
    ]}],
    ["Acastus lascannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 22, dice: 1, hit: 4, ap: -1, traits: ["Anti-tank"]},
    ]}],
    ["Acheron pattern flame cannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 8, dice: 3, hit: 4, ap: -2, traits: ["Light AT", "Ignores Cover"]},
    ]}],
    ["Aiolus missile launcher", {arc: "All", profiles: [
        {minRange: 0, maxRange: 25, dice: 1, hit: 4, ap: -2, traits: ["Anti-tank", "Skyfire"]},
    ]}],
    ["Annihiliator twin lascannon", {arc: "All", profiles: [
        {minRange: 0, maxRange: 22, dice: 1, hit: 4, ap: -1, traits: ["Accurate", "Anti-tank"]},
    ]}],
    ["Anvilus autocannon battery", {arc: "All", profiles: [
        {minRange: 0, maxRange: 16, dice: 2, hit: 5, ap: -1, traits: ["Accurate", "Light AT"]},
    ]}],
    ["Arc blasters", {arc: "All", profiles: [
        {minRange: 0, maxRange: 10, dice: 2, hit: 4, ap: 0, traits: ["Neutron-flux"]},
    ]}],
    ["Archeotech pistols", {arc: "All", profiles: [
        {minRange: 0, maxRange: 6, dice: 1, hit: 5, ap: -1, traits: ["Accurate", "Light"]},
    ]}],
    ["Arcus missile launcher", {arc: "All", profiles: [
        {minRange: 0, maxRange: 16, dice: 2, hit: 4, ap: -2, traits: ["Anti-tank", "Ripple Fire"]},
        {minRange: 0, maxRange: 20, dice: 1, hit: 5, ap: -2, traits: ["Anti-tank", "Skyfire", "Tracking"]},
    ]}],
    ["Ardex mega-bolters", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 12, dice: 9, hit: 5, ap: -1, traits: ["Light AT", "Point Defence", "Rapid Fire", "Shieldbane"]},
    ]}],
    ["Ascalon inferno gun", {arc: "Front", profiles: [
        {hit: 4, ap: -2, traits: ["Firestorm", "Light AT"]},
    ]}],
    ["Atrapos lascutter", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 6, dice: 1, hit: 2, ap: -4, traits: ["Engine Killer (1)", "Rend", "Wrecker (3)"]},
    ]}],
    ["Autocannon", {arc: "All", profiles: [
        {minRange: 0, maxRange: 16, dice: 2, hit: 5, ap: -1, traits: ["Light AT"]},
    ]}],
    ["Auxilia laspistols", {arc: "All", profiles: [
        {minRange: 0, maxRange: 6, dice: 1, hit: 5, ap: 0, traits: ["Light"]},
    ]}],
    ["Auxilia lasrifles", {arc: "All", profiles: [
        {minRange: 0, maxRange: 10, dice: 1, hit: 5, ap: 0, traits: ["Light", "Ripple Fire"]},
    ]}],
    ["Avenger autocannon", {arc: "All", profiles: [
        {minRange: 0, maxRange: 16, dice: 4, hit: 5, ap: -1, traits: ["Light AT", "Rapid Fire", "Skyfire"]},
    ]}],
    ["Avenger bolt cannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 16, dice: 5, hit: 5, ap: -1, traits: ["Light AT", "Rapid Fire", "Skyfire"]},
    ]}],
    ["Avenger lascannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 22, dice: 2, hit: 4, ap: -1, traits: ["Anti-tank", "Skyfire"]},
    ]}],
    ["Baneblade cannon", {arc: "All", profiles: [
        {minRange: 0, maxRange: 25, dice: 1, hit: 4, ap: -3, traits: []},
    ]}],
    ["Bolt pistols", {arc: "All", profiles: [
        {minRange: 0, maxRange: 6, dice: 1, hit: 5, ap: 0, traits: ["Light"]},
    ]}],
    ["Castigator pattern bolt cannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 14, dice: 4, hit: 5, ap: -2, traits: ["Light AT", "Rapid Fire", "Shieldbane"]},
    ]}],
    ["Charonite claws", {arc: "Melee", profiles: [
        {traits: ["Rend"]},
    ]}],
    ["Co-axial autocannon", {arc: "All", profiles: [
        {minRange: 0, maxRange: 16, dice: 2, hit: 5, ap: -1, traits: ["Co-axial", "Light AT"]},
    ]}],
    ["Co-axial multi-laser", {arc: "All", profiles: [
        {minRange: 0, maxRange: 12, dice: 2, hit: 4, ap: 0, traits: ["Co-axial", "Light AT"]},
    ]}],
    ["Colossus Bomb", {arc: "Rear", profiles: [
        {dice: 6, hit: 3, ap: -4, traits: ["Bombing Run", "Bunker Buster", "Limited (1)"]},
    ]}],
    ["Combi bolters", {arc: "All", profiles: [
        {minRange: 0, maxRange: 4, dice: 2, hit: 5, ap: 0, traits: ["Accurate", "Assault", "Light"]},
        {minRange: 4, maxRange: 8, dice: 1, hit: 5, ap: 0, traits: ["Accurate", "Assault", "Light"]},
    ]}],
    ["Conversion beamers", {arc: "All", profiles: [
        {minRange: 4, maxRange: 22, dice: 1, hit: 4, ap: -2, traits: []},
    ]}],
    ["Conversion beam dissipator", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 6, dice: 2, hit: 4, ap: -2, traits: ["Accurate"]},
        {minRange: 6, maxRange: 18, dice: 3, hit: 3, ap: -3, traits: ["Accurate", "Demolisher"]},
        {minRange: 18, maxRange: 35, dice: 3, hit: 3, ap: -4, traits: ["Accurate", "Demolisher"]},
    ]}],
    ["Conversion beam dissolutor", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 6, dice: 2, hit: 4, ap: -2, traits: []},
        {minRange: 6, maxRange: 18, dice: 2, hit: 3, ap: -3, traits: ["Demolisher"]},
        {minRange: 18, maxRange: 35, dice: 2, hit: 2, ap: -4, traits: ["Demolisher"]},
    ]}],
    ["Conversion beam extripator", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 6, dice: 2, hit: 3, ap: -2, traits: ["Accurate"]},
        {minRange: 6, maxRange: 18, dice: 3, hit: 3, ap: -3, traits: ["Accurate", "Demolisher"]},
        {minRange: 18, maxRange: 35, dice: 3, hit: 2, ap: -4, traits: ["Accurate", "Demolisher"]},
    ]}],
    ["Cyclone missile launcher", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 20, dice: 2, hit: 4, ap: 0, traits: ["Ignores Cover", "Light"]},
    ]}],
    ["Cyclonic melta lance", {arc: "All", profiles: [
        {minRange: 0, maxRange: 6, dice: 1, hit: 4, ap: -3, traits: ["Anti-tank", "Demolisher"]},
    ]}],
    ["Deathstorm missile launcher", {arc: "All", profiles: [
        {minRange: 0, maxRange: 10, dice: 2, hit: 5, ap: -1, traits: ["Light AT", "Limited (1)", "Saturation Fire"]},
    ]}],
    ["Demolisher cannon", {arc: "All", profiles: [
        {minRange: 0, maxRange: 12, dice: 1, hit: 4, ap: -3, traits: ["Demolisher", "Ignores Cover"]},
    ]}],
    ["Demolition charge", {arc: "All", profiles: [
        {minRange: 0, maxRange: 1, dice: 1, hit: 3, ap: -1, traits: ["Blast (3\")", "Demolisher"]},
    ]}],
    ["Destroyer bomb bay", {arc: "Rear", profiles: [
        {dice: 2, hit: 4, ap: -2, traits: ["Bombing Run"]},
    ]}],
    ["Disintegrator cannon", {arc: "All", profiles: [
        {minRange: 0, maxRange: 10, dice: 1, hit: 4, ap: -3, traits: ["Power Capacitor"]},
    ]}],
    ["Disruption fists", {arc: "Melee", profiles: [
        {traits: ["Disruptive"]},
    ]}],
    ["Domitar missile launcher", {arc: "All", profiles: [
        {minRange: 0, maxRange: 20, dice: 1, hit: 4, ap: 0, traits: ["Ignores Cover", "Light"]},
        {minRange: 0, maxRange: 20, dice: 1, hit: 4, ap: -1, traits: ["Anti-tank"]},
    ]}],
    ["Errax lascutters", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 4, dice: 1, hit: 4, ap: -2, traits: ["Anti-tank", "Bunker Buster"]},
    ]}],
    ["Errax meltagun", {arc: "All", profiles: [
        {minRange: 0, maxRange: 6, dice: 1, hit: 4, ap: -3, traits: ["Anti-tank"]},
    ]}],
    ["Executioner plasma cannon", {arc: "All", profiles: [
        {minRange: 0, maxRange: 12, dice: 2, hit: 4, ap: -1, traits: ["Light AT"]},
    ]}],
    ["Exo-planar bombard", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 15, dice: 3, hit: 4, ap: -1, traits: ["Bypass", "Ignores Cover", "Shred"]},
    ]}],
    ["Exo-planar cannon", {arc: "All", profiles: [
        {minRange: 0, maxRange: 10, dice: 2, hit: 4, ap: -1, traits: ["Ignores Cover", "Light", "Shred"]},
    ]}],
    ["Exo-planar repeaters", {arc: "All", profiles: [
        {minRange: 0, maxRange: 10, dice: 1, hit: 5, ap: -1, traits: ["Light", "Shred"]},
    ]}],
    ["Exterminator autocannon", {arc: "All", profiles: [
        {minRange: 0, maxRange: 16, dice: 3, hit: 5, ap: -1, traits: ["Light AT"]},
    ]}],
    ["Fellblade accelerator cannon", {arc: "All", profiles: [
        {minRange: 0, maxRange: 25, dice: 2, hit: 4, ap: -3, traits: ["Anti-tank", "Armourbane"]},
        {minRange: 0, maxRange: 30, dice: 3, hit: 4, ap: -1, traits: ["Light AT"]},
    ]}],
    ["Flamers", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 6, dice: 1, hit: 4, ap: 0, traits: ["Ignores Cover", "Light"]},
    ]}],
    ["Gravis autocannon batteries", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 16, dice: 3, hit: 5, ap: -1, traits: ["Light AT", "Skyfire"]},
    ]}],
    ["Graviton eradicator", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 30, dice: 2, hit: 0, ap: -2, traits: ["Graviton Pulse", "Demolisher"]},
    ]}],
    ["Graviton gun", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 6, dice: 1, ap: -1, traits: ["Graviton Pulse"]},
    ]}],
    ["Graviton hammers", {arc: "Melee", profiles: [
        {structureAp: -2, traits: ["Wrecker (1)"]},
    ]}],
    ["Graviton pulveriser", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 8, dice: 1, ap: -2, traits: ["Graviton Pulse"]},
    ]}],
    ["Graviton ram", {arc: "Melee", profiles: [
        {structureAp: -2, traits: ["Wrecker (2)"]},
    ]}],
    ["Graviton singularity cannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 16, dice: 2, ap: -3, traits: ["Armourbane", "Collapsing Singularity"]},
    ]}],
    ["Harpax lascutters", {arc: "All", profiles: [
        {minRange: 0, maxRange: 4, dice: 1, hit: 5, ap: -1, traits: ["Anti-tank", "Bunker Buster"]},
    ]}],
    ["Heavy bolter", {arc: "All", profiles: [
        {minRange: 0, maxRange: 12, dice: 2, hit: 5, ap: 0, traits: ["Light", "Point Defence"]},
    ]}],
    ["Heavy plasma bombard", {arc: "All", profiles: [
        {minRange: 0, maxRange: 16, dice: 2, hit: 4, ap: -1, traits: ["Barrage", "Light AT"]},
    ]}],
    ["Heavy stubber", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 14, dice: 1, hit: 5, ap: 0, traits: ["Light", "Point Defence"]},
    ]}],
    ["Heavy stubber tail gun", {arc: "Rear", profiles: [
        {minRange: 0, maxRange: 14, dice: 2, hit: 6, ap: 0, traits: ["Light AT", "Point Defence", "Skyfire"]},
    ]}],
    ["Hekaton siege claw", {arc: "Melee", profiles: [
        {structureAp: -3, traits: ["Rend", "Wrecker (3)"]},
    ]}],
    ["Hellfire plasma cannonade", {arc: "All", profiles: [
        {minRange: 0, maxRange: 14, dice: 2, hit: 4, ap: -2, traits: ["Light AT"]},
    ]}],
    ["Helios defence missiles", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 25, dice: 2, hit: 4, ap: -2, traits: ["Anti-tank", "Skyfire", "Tracking"]},
    ]}],
    ["Hellhammer cannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 14, dice: 1, hit: 4, ap: -3, traits: ["Demolisher", "Ignores Cover"]},
    ]}],
    ["Hellstrike missiles", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 30, dice: 2, hit: 4, ap: -1, traits: ["Armourbane"]},
    ]}],
    ["Hull Mounted autocannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 16, dice: 2, hit: 5, ap: -1, traits: ["Light AT"]},
    ]}],
    ["Hull Mounted Anvilus autocannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 16, dice: 3, hit: 5, ap: -1, traits: ["Light AT"]},
    ]}],
    ["Hull Mounted demolisher cannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 12, dice: 1, hit: 4, ap: -3, traits: ["Demolisher", "Ignores Cover"]},
    ]}],
    ["Hull Mounted dreadhammer siege cannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 16, dice: 2, hit: 3, ap: -4, traits: ["Demolisher", "Ignores Cover"]},
    ]}],
    ["Hull Mounted heavy bolter", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 12, dice: 2, hit: 5, ap: 0, traits: ["Light", "Point Defence"]},
    ]}],
    ["Hull Mounted heavy bolter turret", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 12, dice: 2, hit: 5, ap: 0, traits: ["Light", "Point Defence"]},
    ]}],
    ["Hull Mounted heavy bolters", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 12, dice: 2, hit: 5, ap: 0, traits: ["Light", "Point Defence"]},
    ]}],
    ["Hull Mounted lascannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 22, dice: 1, hit: 4, ap: -1, traits: ["Anti-tank"]},
    ]}],
    ["Hull mounted multi-melta", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 6, dice: 1, hit: 5, ap: -3, traits: ["Anti-tank"]},
    ]}],
    ["Hull Mounted neutron blaster", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 12, dice: 1, hit: 4, ap: -3, traits: ["Anti-tank", "Shock Pulse"]},
    ]}],
    ["Hull Mounted neutron laser battery", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 24, dice: 3, hit: 4, ap: -3, traits: ["Shock Pulse"]},
    ]}],
    ["Hull Mounted twin lascannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 22, dice: 1, hit: 4, ap: -1, traits: ["Accurate", "Anti-tank"]},
    ]}],
    ["Hunter-killer missile", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 12, dice: 1, hit: 5, ap: -3, traits: ["Anti-tank", "Limited (1)"]},
    ]}],
    ["Hyperios air-defence missile launcher", {arc: "All", profiles: [
        {minRange: 0, maxRange: 25, dice: 1, hit: 4, ap: -1, traits: ["Skyfire", "Tracking"]},
    ]}],
    ["In-built bolters", {arc: "All", profiles: [
        {minRange: 0, maxRange: 4, dice: 2, hit: 5, ap: 0, traits: ["Assault", "Light"]},
        {minRange: 4, maxRange: 8, dice: 1, hit: 5, ap: 0, traits: ["Assault", "Light"]},
    ]}],
    ["In-built twin-linked bolter", {arc: "All", profiles: [
        {minRange: 0, maxRange: 4, dice: 2, hit: 5, ap: 0, traits: ["Assault", "Light", "Point Defence"]},
        {minRange: 4, maxRange: 8, dice: 1, hit: 5, ap: 0, traits: ["Assault", "Light", "Point Defence"]},
    ]}],
    ["In-built twin-linked heavy bolters", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 12, dice: 2, hit: 5, ap: 0, traits: ["Light", "Point Defence"]},
    ]}],
    ["Incineration charge", {arc: "All", profiles: [
        {minRange: 0, maxRange: 1, dice: 1, hit: 3, ap: -1, traits: ["Blast (3\")", "Ignores Cover", "Light AT"]},
    ]}],
    ["Incisor pattern melta lance", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 6, dice: 1, hit: 3, ap: -4, traits: ["Accurate", "Anti-tank", "Demolisher", "Engine Killer (2)"]},
        {minRange: 0, maxRange: 14, dice: 1, hit: 4, ap: -3, traits: ["Anti-tank", "Demolisher"]},
    ]}],
    ["Inferno gun", {arc: "Front", profiles: [
        {hit: 4, ap: -2, traits: ["Firestorm", "Light AT", "Shieldbane"]},
    ]}],
    ["Inversion beamer", {arc: "All", profiles: [
        {minRange: 0, maxRange: 8, dice: 1, hit: 3, ap: -2, traits: []},
        {minRange: 0, maxRange: 16, dice: 1, hit: 4, ap: -1, traits: []},
    ]}],
    ["Ion gauntlet shield", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 6, dice: 2, hit: 5, ap: -2, traits: []},
    ]}],
    ["Irad-scourer", {arc: "All", profiles: [
        {minRange: 0, maxRange: 16, dice: 2, hit: 4, ap: -2, traits: ["Light AT", "Ignores Cover"]},
    ]}],
    ["Ironstorm missile pod", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 25, dice: 3, hit: 4, ap: -1, traits: ["Light AT"]},
    ]}],
    ["Irradiation engine", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 10, dice: 3, hit: 4, ap: -3, traits: ["Light AT", "Ignores Cover"]},
    ]}],
    ["Karacnos mortar battery", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 30, dice: 2, hit: 4, ap: -1, traits: ["Barrage", "Ignores Cover"]},
    ]}],
    ["Kheres assault cannon", {arc: "All", profiles: [
        {minRange: 0, maxRange: 10, dice: 1, hit: 5, ap: -1, traits: ["Light AT", "Rapid Fire"]},
    ]}],
    ["Kratos autocannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 16, dice: 2, hit: 5, ap: -1, traits: ["Light AT"]},
    ]}],
    ["Kratos battlecannon", {arc: "All", profiles: [
        {minRange: 0, maxRange: 10, dice: 1, hit: 4, ap: -4, traits: ["Anti-tank", "Armourbane"]},
        {minRange: 0, maxRange: 20, dice: 2, hit: 4, ap: -1, traits: []},
    ]}],
    ["Kratos lascannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 22, dice: 1, hit: 4, ap: -1, traits: ["Anti-tank"]},
    ]}],
    ["Krios lightning cannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 22, dice: 2, hit: 5, ap: -2, traits: []},
    ]}],
    ["Las-locks", {arc: "All", profiles: [
        {minRange: 0, maxRange: 6, dice: 1, hit: 6, ap: 0, traits: ["Light"]},
    ]}],
    ["Lascannon batteries", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 22, dice: 2, hit: 4, ap: -1, traits: ["Anti-tank", "Skyfire"]},
    ]}],
    ["Lascannon sponson turrets", {arc: "All", profiles: [
        {minRange: 0, maxRange: 22, dice: 1, hit: 4, ap: -1, traits: ["Anti-tank"]},
    ]}],
    ["Laser destroyer array", {arc: "All", profiles: [
        {minRange: 0, maxRange: 15, dice: 2, hit: 4, ap: -2, traits: ["Anti-tank"]},
    ]}],
    ["Legion bolters", {arc: "All", profiles: [
        {minRange: 0, maxRange: 4, dice: 2, hit: 5, ap: 0, traits: ["Assault", "Light"]},
        {minRange: 4, maxRange: 8, dice: 1, hit: 5, ap: 0, traits: ["Assault", "Light"]},
    ]}],
    ["Leman Russ battlecannon", {arc: "All", profiles: [
        {minRange: 0, maxRange: 25, dice: 1, hit: 4, ap: -1, traits: []},
    ]}],
    ["Leviathan siege claw", {arc: "Melee", profiles: [
        {structureAp: -2, traits: ["Rend", "Wrecker (2)"]},
    ]}],
    ["Leviathan storm cannon", {arc: "All", profiles: [
        {minRange: 0, maxRange: 10, dice: 1, hit: 4, ap: -1, traits: ["Light AT", "Rapid Fire"]},
    ]}],
    ["Lightning cannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 22, dice: 2, hit: 5, ap: -2, traits: []},
    ]}],
    ["Lightning guns", {arc: "All", profiles: [
        {minRange: 0, maxRange: 8, dice: 2, hit: 5, ap: -1, traits: ["Light AT"]},
    ]}],
    ["Lightning locks", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 12, dice: 2, hit: 5, ap: -1, traits: ["Point Defence"]},
    ]}],
    ["Lightning twin lascannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 22, dice: 2, hit: 4, ap: -1, traits: ["Anti-tank", "Skyfire"]},
    ]}],
    ["Lightning twin multi-laser", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 14, dice: 4, hit: 5, ap: 0, traits: ["Light AT", "Skyfire"]},
    ]}],
    ["Malcador battlecannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 25, dice: 1, hit: 4, ap: -1, traits: []},
    ]}],
    ["Malcador autocannon sponsons", {arc: "All", profiles: [
        {minRange: 0, maxRange: 16, dice: 2, hit: 5, ap: -1, traits: ["Light AT"]},
    ]}],
    ["Malcador inferno gun", {arc: "Front", profiles: [
        {hit: 4, ap: -1, traits: ["Firestorm", "Light AT"]},
    ]}],
    ["Malcador lascannon sponsons", {arc: "All", profiles: [
        {minRange: 0, maxRange: 22, dice: 1, hit: 4, ap: -1, traits: ["Anti-tank"]},
    ]}],
    ["Malcador lascannon turret", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 22, dice: 2, hit: 4, ap: -1, traits: ["Anti-tank"]},
    ]}],
    ["Malcador Vanquisher battlecannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 32, dice: 1, hit: 4, ap: -2, traits: ["Anti-tank", "Armourbane"]},
    ]}],
    ["Mauler bolt cannon", {arc: "All", profiles: [
        {minRange: 0, maxRange: 8, dice: 3, hit: 5, ap: -1, traits: ["Light AT"]},
    ]}],
    ["Marauder bomb bay", {arc: "Rear", profiles: [
        {dice: 3, hit: 4, ap: -2, traits: ["Bombing Run"]},
    ]}],
    ["Marauder heavy bolter turrets", {arc: "Rear", profiles: [
        {minRange: 0, maxRange: 12, dice: 3, hit: 6, ap: 0, traits: ["Light AT", "Point Defence", "Skyfire"]},
    ]}],
    ["Maxima bolters", {arc: "All", profiles: [
        {minRange: 0, maxRange: 4, dice: 4, hit: 5, ap: 0, traits: ["Assault", "Light"]},
        {minRange: 4, maxRange: 8, dice: 2, hit: 5, ap: 0, traits: ["Assault", "Light"]},
    ]}],
    ["Missile launchers", {arc: "All", profiles: [
        {minRange: 0, maxRange: 20, dice: 2, hit: 5, ap: 0, traits: ["Ignores Cover", "Light"]},
        {minRange: 0, maxRange: 20, dice: 1, hit: 4, ap: -1, traits: ["Anti-tank"]},
    ]}],
    ["Melta blastgun", {arc: "All", profiles: [
        {minRange: 0, maxRange: 8, dice: 1, hit: 4, ap: -4, traits: ["Anti-tank", "Armourbane", "Bunker Buster"]},
    ]}],
    ["Meltagun", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 6, dice: 1, hit: 4, ap: -3, traits: ["Anti-tank"]},
    ]}],
    ["Mole mortar", {arc: "All", profiles: [
        {minRange: 0, maxRange: 20, dice: 1, hit: 4, ap: -1, traits: ["Burrowing"]},
    ]}],
    ["Multi-laser", {arc: "All", profiles: [
        {minRange: 0, maxRange: 12, dice: 2, hit: 5, ap: -1, traits: ["Light AT"]},
    ]}],
    ["Multi-melta", {arc: "All", profiles: [
        {minRange: 0, maxRange: 6, dice: 1, hit: 4, ap: -3, traits: ["Anti-tank"]},
    ]}],
    ["Myrmidon plasma-fusil", {arc: "All", profiles: [
        {minRange: 0, maxRange: 10, dice: 1, hit: 4, ap: -1, traits: ["Light AT"]},
    ]}],
    ["Myrmidon volkites", {arc: "All", profiles: [
        {minRange: 0, maxRange: 12, dice: 2, hit: 4, ap: 0, traits: ["Deflagrate", "Light"]},
    ]}],
    ["Natrix shock lance", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 6, dice: 1, hit: 2, ap: -1, traits: ["Bypass", "Shock Pulse"]},
    ]}],
    ["Neutron beam laser", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 22, dice: 1, hit: 4, ap: -3, traits: ["Shock Pulse"]},
    ]}],
    ["Neutron wave cannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 30, dice: 2, hit: 4, ap: -3, traits: ["Accurate", "Shock Pulse"]},
    ]}],
    ["Nose Mounted autocannon array", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 16, dice: 6, hit: 5, ap: -1, traits: ["Light AT", "Skyfire"]},
    ]}],
    ["Nose Mounted heavy bolter", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 12, dice: 3, hit: 6, ap: 0, traits: ["Light AT", "Point Defence", "Skyfire"]},
    ]}],
    ["Nose Mounted heavy flamer", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 6, dice: 1, hit: 4, ap: 0, traits: ["Ignores Cover", "Light", "Point Defence"]},
    ]}],
    ["Nose Mounted lascannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 22, dice: 2, hit: 4, ap: -1, traits: ["Anti-tank", "Skyfire"]},
    ]}],
    ["Omega plasma array", {arc: "All", profiles: [
        {minRange: 0, maxRange: 12, dice: 1, hit: 4, ap: -2, traits: ["Accurate"]},
    ]}],
    ["Orias heavy frag missiles", {arc: "All", profiles: [
        {minRange: 0, maxRange: 24, dice: 2, hit: 4, ap: 0, traits: ["Barrage", "Blast (3\")", "Light", "Limited (2)"]},
    ]}],
    ["Paired plasma bombards", {arc: "All", profiles: [
        {minRange: 0, maxRange: 12, dice: 2, hit: 4, ap: -1, traits: ["Accurate", "Barrage", "Light AT"]},
    ]}],
    ["Paired twin heavy disintegrators", {arc: "All", profiles: [
        {minRange: 0, maxRange: 8, dice: 1, hit: 4, ap: -2, traits: ["Accurate", "Power Capacitor"]},
    ]}],
    ["Particle shredders", {arc: "All", profiles: [
        {minRange: 0, maxRange: 4, dice: 1, hit: 4, ap: -1, traits: ["Ignores Cover", "Light AT"]},
    ]}],
    ["Phased plasma-fusil", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 10, dice: 1, hit: 4, ap: -2, traits: ["Light AT"]},
    ]}],
    ["Phosphex bomb clusters", {arc: "Rear", profiles: [
        {dice: 2, hit: 4, ap: -1, traits: ["Bombing Run", "Light AT", "Ignores Cover"]},
    ]}],
    ["Pintle Mounted multi-laser", {arc: "All", profiles: [
        {minRange: 0, maxRange: 12, dice: 2, hit: 5, ap: 0, traits: ["Light AT", "Point Defence"]},
    ]}],
    ["Pintle Mounted multi-melta", {arc: "All", profiles: [
        {minRange: 0, maxRange: 6, dice: 1, hit: 5, ap: -3, traits: ["Anti-tank"]},
    ]}],
    ["Pintle Mounted havoc launcher", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 15, dice: 1, hit: 4, ap: 0, traits: ["Light AT", "Point Defence"]},
    ]}],
    ["Pintle Mounted heavy bolter", {arc: "All", profiles: [
        {minRange: 0, maxRange: 12, dice: 2, hit: 5, ap: 0, traits: ["Light", "Point Defence"]},
    ]}],
    ["Pintle Mounted heavy stubber", {arc: "All", profiles: [
        {minRange: 0, maxRange: 14, dice: 2, hit: 6, ap: 0, traits: ["Light", "Point Defence"]},
    ]}],
    ["Pintle Mounted twin bolter", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 4, dice: 2, hit: 5, ap: 0, traits: ["Assault", "Light", "Point Defence"]},
        {minRange: 4, maxRange: 8, dice: 1, hit: 5, ap: 0, traits: ["Assault", "Light", "Point Defence"]},
    ]}],
    ["Pintle Mounted twin-linked bolter", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 4, dice: 2, hit: 5, ap: 0, traits: ["Assault", "Light", "Point Defence"]},
        {minRange: 4, maxRange: 8, dice: 1, hit: 5, ap: 0, traits: ["Assault", "Light", "Point Defence"]},
    ]}],
    ["Plasma blastgun", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 20, dice: 3, hit: 3, ap: -3, traits: []},
    ]}],
    ["Plasma bombards", {arc: "All", profiles: [
        {minRange: 0, maxRange: 12, dice: 2, hit: 4, ap: -1, traits: ["Barrage", "Light AT"]},
    ]}],
    ["Plasma cannon", {arc: "All", profiles: [
        {minRange: 0, maxRange: 12, dice: 1, hit: 4, ap: -1, traits: ["Light AT"]},
    ]}],
    ["Plasma guns", {arc: "All", profiles: [
        {minRange: 0, maxRange: 4, dice: 2, hit: 4, ap: -1, traits: ["Assault", "Light AT"]},
        {minRange: 4, maxRange: 8, dice: 1, hit: 4, ap: -1, traits: ["Assault", "Light AT"]},
    ]}],
    ["Plasma mortar", {arc: "All", profiles: [
        {minRange: 0, maxRange: 18, dice: 1, hit: 3, ap: -3, traits: ["Demolisher", "Ignores Cover"]},
    ]}],
    ["Power axes", {arc: "Melee", profiles: [
        {traits: ["Rend"]},
    ]}],
    ["Power blade arrays", {arc: "Melee", profiles: [
        {traits: ["Rend"]},
    ]}],
    ["Predator cannon", {arc: "All", profiles: [
        {minRange: 0, maxRange: 18, dice: 2, hit: 4, ap: -1, traits: ["Light AT"]},
    ]}],
    ["Predator lascannon", {arc: "All", profiles: [
        {minRange: 0, maxRange: 22, dice: 1, hit: 4, ap: -1, traits: ["Accurate", "Anti-tank"]},
    ]}],
    ["Pulsar-fusil", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 12, dice: 1, hit: 3, ap: -3, traits: ["Anti-tank"]},
    ]}],
    ["Punisher rotary cannon", {arc: "All", profiles: [
        {minRange: 0, maxRange: 12, dice: 4, hit: 4, ap: -1, traits: ["Light AT", "Rapid Fire"]},
    ]}],
    ["Quad accelerator autocannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 18, dice: 5, hit: 5, ap: -1, traits: ["Tracking"]},
    ]}],
    ["Quad autocannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 16, dice: 4, hit: 5, ap: -1, traits: ["Light AT", "Skyfire"]},
    ]}],
    ["Quad heavy bolter batteries", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 12, dice: 4, hit: 5, ap: 0, traits: ["Light", "Point Defence", "Skyfire"]},
    ]}],
    ["Quad launcher", {arc: "All", profiles: [
        {minRange: 0, maxRange: 16, dice: 1, hit: 4, ap: -1, traits: ["Demolisher", "Light AT"]},
        {minRange: 6, maxRange: 30, dice: 2, hit: 4, ap: -1, traits: ["Barrage", "Light"]},
    ]}],
    ["Questoris-avenger gatling cannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 16, dice: 5, hit: 5, ap: -2, traits: ["Light AT", "Rapid Fire"]},
    ]}],
    ["Rapid-fire battlecannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 28, dice: 2, hit: 4, ap: -2, traits: ["Rapid Fire"]},
    ]}],
    ["Reaper chainfist", {arc: "Melee", profiles: [
        {traits: ["Rend"]},
    ]}],
    ["Reaper chainsword", {arc: "Melee", profiles: [
        {traits: ["Rend"]},
    ]}],
    ["Rear Mounted heavy bolter", {arc: "Rear", profiles: [
        {minRange: 0, maxRange: 12, dice: 3, hit: 6, ap: 0, traits: ["Light AT", "Point Defence", "Skyfire"]},
    ]}],
    ["Reaver conversion beam dissolutor", {arc: "All", profiles: [
        {minRange: 0, maxRange: 6, dice: 2, hit: 4, ap: -2, traits: []},
        {minRange: 6, maxRange: 18, dice: 2, hit: 3, ap: -3, traits: ["Demolisher"]},
        {minRange: 18, maxRange: 35, dice: 2, hit: 3, ap: -4, traits: ["Demolisher"]},
    ]}],
    ["Reaver graviton eradicator", {arc: "All", profiles: [
        {minRange: 0, maxRange: 30, dice: 2, hit: 0, ap: -2, traits: ["Graviton Pulse", "Demolisher"]},
    ]}],
    ["Reaver turbo-laser destructor", {arc: "All", profiles: [
        {minRange: 0, maxRange: 40, dice: 2, hit: 4, ap: -3, traits: ["Accurate"]},
    ]}],
    ["Reaver volkite eradicator", {arc: "All", profiles: [
        {minRange: 0, maxRange: 16, dice: 3, hit: 4, ap: -2, traits: ["Beam", "Deflagrate", "Light AT", "Shieldbane"]},
    ]}],
    ["Reaver Vulcan mega-bolter", {arc: "All", profiles: [
        {minRange: 0, maxRange: 22, dice: 9, hit: 5, ap: -1, traits: ["Light AT", "Rapid Fire", "Shieldbane"]},
    ]}],
    ["Rocket pods", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 16, dice: 2, hit: 4, ap: -1, traits: ["Barrage"]},
    ]}],
    ["Rotor cannon", {arc: "All", profiles: [
        {minRange: 0, maxRange: 12, dice: 3, hit: 5, ap: -1, traits: ["Light", "Rapid Fire"]},
    ]}],
    ["Sabre missiles", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 12, dice: 1, hit: 5, ap: -1, traits: ["Light AT"]},
    ]}],
    ["Sarcophagus mounted weapon", {arc: "All", profiles: [
        {minRange: 0, maxRange: 8, dice: 1, hit: 6, ap: 0, traits: ["Light", "Point Defence"]},
    ]}],
    ["Saturnine power weapons", {arc: "Melee", profiles: [
        {traits: ["Rend"]},
    ]}],
    ["Scimitar heavy bolter", {arc: "All", profiles: [
        {minRange: 0, maxRange: 12, dice: 2, hit: 5, ap: 0, traits: ["Light", "Point Defence"]},
    ]}],
    ["Scintillax lascutter", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 4, dice: 1, hit: 3, ap: -3, traits: ["Anti-tank", "Bunker Buster"]},
    ]}],
    ["Scorpius missile launcher", {arc: "All", profiles: [
        {minRange: 0, maxRange: 18, dice: 2, hit: 4, ap: -2, traits: ["Barrage", "Light AT"]},
    ]}],
    ["Sentinel missile launcher", {arc: "All", profiles: [
        {minRange: 0, maxRange: 20, dice: 2, hit: 5, ap: 0, traits: ["Ignores Cover", "Light"]},
        {minRange: 0, maxRange: 20, dice: 1, hit: 4, ap: -1, traits: ["Anti-tank"]},
    ]}],
    ["Serperos lascutters", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 4, dice: 1, hit: 2, ap: -3, traits: ["Anti-tank", "Bunker Buster", "Engine Killer (1)", "Rend"]},
    ]}],
    ["Shadowsword heavy bolter sponsons", {arc: "All", profiles: [
        {minRange: 0, maxRange: 12, dice: 4, hit: 5, ap: 0, traits: ["Light", "Point Defence"]},
    ]}],
    ["Shock lance", {arc: "Melee", profiles: [
        {traits: ["Reach", "Rend"]},
    ]}],
    ["Shock ram", {arc: "Melee", profiles: [
        {structureAp: -2, traits: ["Wrecker (2)"]},
    ]}],
    ["Siege melta array", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 6, dice: 1, hit: 3, ap: -4, traits: ["Anti-tank", "Demolisher", "Engine Killer (2)"]},
    ]}],
    ["Skyreaper battery", {arc: "All", profiles: [
        {minRange: 0, maxRange: 20, dice: 3, hit: 5, ap: -1, traits: ["Light AT", "Skyfire", "Tracking"]},
    ]}],
    ["Skystrike missiles", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 30, dice: 2, hit: 4, ap: -1, traits: ["Anti-tank", "Skyfire", "Tracking"]},
    ]}],
    ["Sollex heavy-las", {arc: "All", profiles: [
        {minRange: 0, maxRange: 22, dice: 1, hit: 4, ap: -1, traits: ["Armourbane"]},
    ]}],
    ["Sponson Mounted heavy bolters", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 12, dice: 2, hit: 5, ap: 0, traits: ["Light", "Point Defence"]},
    ]}],
    ["Sponson Mounted heavy flamers", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 6, dice: 2, hit: 4, ap: 0, traits: ["Ignores Cover", "Light", "Point Defence"]},
    ]}],
    ["Sponson Mounted lascannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 22, dice: 1, hit: 4, ap: -1, traits: ["Anti-tank"]},
    ]}],
    ["Sponson Mounted laser destroyers", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 15, dice: 2, hit: 4, ap: -2, traits: ["Accurate", "Anti-tank"]},
    ]}],
    ["Sponson Mounted quad heavy bolters", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 12, dice: 4, hit: 5, ap: 0, traits: ["Light", "Point Defence"]},
    ]}],
    ["Sponson Mounted quad lascannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 22, dice: 2, hit: 4, ap: -1, traits: ["Accurate", "Anti-tank"]},
    ]}],
    ["Sponson Mounted twin-linked lascannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 22, dice: 1, hit: 4, ap: -1, traits: ["Accurate", "Anti-tank"]},
    ]}],
    ["Stalker maxima bolters", {arc: "All", profiles: [
        {minRange: 0, maxRange: 4, dice: 6, hit: 5, ap: 0, traits: ["Assault", "Light", "Point Defence"]},
        {minRange: 4, maxRange: 8, dice: 3, hit: 5, ap: 0, traits: ["Assault", "Light", "Point Defence"]},
    ]}],
    ["Storm Eagle heavy bolter", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 12, dice: 3, hit: 5, ap: 0, traits: ["Light", "Point Defence", "Skyfire"]},
    ]}],
    ["Storm laser", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 15, dice: 3, hit: 5, ap: -1, traits: ["Light AT", "Rapid Fire", "Shieldbane"]},
    ]}],
    ["Storm laser array", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 15, dice: 5, hit: 4, ap: -1, traits: ["Light AT", "Rapid Fire", "Shieldbane"]},
    ]}],
    ["Storm laser flenser", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 22, dice: 3, hit: 4, ap: -1, traits: ["Light AT", "Shieldbane"]},
    ]}],
    ["Stormhammer cannon", {arc: "All", profiles: [
        {minRange: 0, maxRange: 28, dice: 2, hit: 4, ap: -2, traits: ["Shred"]},
    ]}],
    ["Stormhammer lascannon sponsons", {arc: "All", profiles: [
        {minRange: 0, maxRange: 22, dice: 4, hit: 4, ap: -1, traits: ["Anti-tank"]},
    ]}],
    ["Stormhammer multi-laser sponsons", {arc: "All", profiles: [
        {minRange: 0, maxRange: 12, dice: 5, hit: 4, ap: 0, traits: ["Light AT", "Point Defence"]},
    ]}],
    ["Stormsword siege cannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 30, dice: 1, hit: 3, ap: -2, traits: ["Demolisher", "Ignores Cover"]},
    ]}],
    ["Super-heavy autocannon sponsons", {arc: "All", profiles: [
        {minRange: 0, maxRange: 16, dice: 2, hit: 5, ap: -1, traits: ["Light AT", "Point Defence"]},
    ]}],
    ["Super-heavy heavy bolter sponsons", {arc: "All", profiles: [
        {minRange: 0, maxRange: 12, dice: 4, hit: 5, ap: 0, traits: ["Light", "Point Defence"]},
    ]}],
    ["Super-heavy heavy flamer sponsons", {arc: "All", profiles: [
        {minRange: 0, maxRange: 6, dice: 2, hit: 4, ap: 0, traits: ["Ignores Cover", "Light", "Point Defence"]},
    ]}],
    ["Tarantula lascannon battery", {arc: "All", profiles: [
        {minRange: 0, maxRange: 22, dice: 2, hit: 5, ap: -1, traits: ["Accurate", "Anti-tank"]},
    ]}],
    ["Tempest warblade", {arc: "Melee", profiles: [
        {traits: ["Rend"]},
    ]}],
    ["Tempest rockets", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 35, dice: 1, hit: 2, ap: -2, traits: ["Skyfire"]},
    ]}],
    ["Termite twin-linked bolters", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 4, dice: 4, hit: 5, ap: 0, traits: ["Assault", "Light", "Point Defence"]},
        {minRange: 4, maxRange: 8, dice: 2, hit: 5, ap: 0, traits: ["Assault", "Light", "Point Defence"]},
    ]}],
    ["Thermal cannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 6, dice: 1, hit: 3, ap: -4, traits: ["Anti-tank", "Demolisher", "Engine Killer (1)"]},
        {minRange: 0, maxRange: 12, dice: 2, hit: 4, ap: -3, traits: ["Anti-tank", "Demolisher"]},
    ]}],
    ["Thunderbolt twin-linked lascannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 22, dice: 2, hit: 4, ap: -1, traits: ["Anti-tank", "Skyfire"]},
    ]}],
    ["Thunderhawk heavy bolters", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 12, dice: 3, hit: 5, ap: 0, traits: ["Light AT", "Point Defence", "Skyfire"]},
    ]}],
    ["Thunderhawk lascannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 22, dice: 2, hit: 4, ap: -1, traits: ["Anti-tank", "Skyfire"]},
    ]}],
    ["Thunderstrike gauntlet", {arc: "Melee", profiles: [
        {structureAp: -2, traits: ["Rend", "Wrecker (1)"]},
    ]}],
    ["Turret Mounted twin bolter", {arc: "All", profiles: [
        {minRange: 0, maxRange: 4, dice: 2, hit: 5, ap: 0, traits: ["Assault", "Light", "Point Defence"]},
        {minRange: 4, maxRange: 8, dice: 1, hit: 5, ap: 0, traits: ["Assault", "Light", "Point Defence"]},
    ]}],
    ["Turbo-laser destructor", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 40, dice: 2, hit: 4, ap: -3, traits: ["Accurate"]},
    ]}],
    ["Twin magna lascannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 25, dice: 2, hit: 4, ap: -3, traits: ["Accurate", "Anti-tank"]},
    ]}],
    ["Twin-linked accelerator autocannon", {arc: "All", profiles: [
        {minRange: 0, maxRange: 16, dice: 3, hit: 5, ap: -1, traits: ["Tracking"]},
    ]}],
    ["Twin-linked bolters", {arc: "All", profiles: [
        {minRange: 0, maxRange: 4, dice: 2, hit: 5, ap: 0, traits: ["Assault", "Light", "Point Defence"]},
        {minRange: 4, maxRange: 8, dice: 1, hit: 5, ap: 0, traits: ["Assault", "Light", "Point Defence"]},
    ]}],
    ["Twin-linked lascannon", {arc: "All", profiles: [
        {minRange: 0, maxRange: 22, dice: 1, hit: 4, ap: -1, traits: ["Accurate", "Anti-tank"]},
    ]}],
    ["Twin-linked mauler bolt cannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 8, dice: 3, hit: 5, ap: -1, traits: ["Light AT"]},
    ]}],
    ["Twin-linked volkite calvier", {arc: "All", profiles: [
        {minRange: 0, maxRange: 12, dice: 1, hit: 4, ap: 0, traits: ["Accurate", "Deflagrate", "Light", "Point Defence"]},
    ]}],
    ["Twin-linked volkite calviers", {arc: "All", profiles: [
        {minRange: 0, maxRange: 12, dice: 1, hit: 4, ap: 0, traits: ["Accurate", "Deflagrate", "Light"]},
    ]}],
    ["Twin heavy disintegrators", {arc: "All", profiles: [
        {minRange: 0, maxRange: 8, dice: 1, hit: 4, ap: -2, traits: ["Power Capacitor"]},
    ]}],
    ["Twin plasma guns", {arc: "All", profiles: [
        {minRange: 0, maxRange: 4, dice: 2, hit: 4, ap: -1, traits: ["Assault", "Light AT"]},
        {minRange: 4, maxRange: 8, dice: 1, hit: 4, ap: -1, traits: ["Assault", "Light AT"]},
    ]}],
    ["Twin punisher cannon", {arc: "All", profiles: [
        {minRange: 0, maxRange: 12, dice: 4, hit: 4, ap: -1, traits: ["Accurate", "Light AT", "Rapid Fire", "Skyfire"]},
    ]}],
    ["Ursus claw", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 6, dice: 1, hit: 4, traits: ["Impale"]},
    ]}],
    ["Vanquisher battlecannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 32, dice: 1, hit: 4, ap: -2, traits: ["Anti-tank", "Armourbane"]},
    ]}],
    ["Vengance launcher", {arc: "All", profiles: [
        {minRange: 0, maxRange: 25, dice: 2, hit: 4, ap: -1, traits: ["Light AT"]},
    ]}],
    ["Volcano cannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 70, dice: 1, hit: 3, ap: -4, traits: ["Engine Killer (2)"]},
    ]}],
    ["Volkite carronade", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 18, dice: 3, hit: 4, ap: -2, traits: ["Beam", "Deflagrate", "Light AT"]},
    ]}],
    ["Volkite calvier sponsons", {arc: "All", profiles: [
        {minRange: 0, maxRange: 12, dice: 1, hit: 4, ap: 0, traits: ["Accurate", "Deflagrate", "Light", "Point Defence"]},
    ]}],
    ["Volkite chargers", {arc: "All", profiles: [
        {minRange: 0, maxRange: 8, dice: 1, hit: 5, ap: 0, traits: ["Deflagrate", "Light"]},
    ]}],
    ["Volkite chieorovile", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 12, dice: 3, hit: 4, ap: -2, traits: ["Deflagrate", "Light AT", "Shieldbane"]},
    ]}],
    ["Volkite culverins", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 14, dice: 2, hit: 4, ap: 0, traits: ["Deflagrate", "Light"]},
    ]}],
    ["Volkite destructor", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 16, dice: 4, hit: 4, ap: -2, traits: ["Beam", "Deflagrate", "Light AT", "Shieldbane"]},
    ]}],
    ["Volkite eradicator", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 16, dice: 3, hit: 4, ap: -2, traits: ["Beam", "Deflagrate", "Light AT", "Shieldbane"]},
    ]}],
    ["Volkite incinerators", {arc: "All", profiles: [
        {minRange: 0, maxRange: 6, dice: 2, hit: 5, ap: 0, traits: ["Deflagrate", "Light"]},
    ]}],
    ["Volkite serpenta", {arc: "All", profiles: [
        {minRange: 0, maxRange: 6, dice: 1, hit: 5, ap: 0, traits: ["Deflagrate", "Light"]},
    ]}],
    ["Vulcan mega-bolter", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 22, dice: 10, hit: 5, ap: -1, traits: ["Light AT", "Rapid Fire", "Shieldbane"]},
    ]}],
    ["Vultarax havoc launcher", {arc: "All", profiles: [
        {minRange: 0, maxRange: 15, dice: 2, hit: 4, ap: 0, traits: ["Light AT"]},
    ]}],
    ["Warhound shudder missiles", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 35, dice: 2, hit: 4, ap: -1, traits: ["Barrage", "Quake"]},
    ]}],
    ["Warhound swarmer missiles", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 35, dice: 8, hit: 5, ap: -1, traits: ["Light AT", "Rapid Fire", "Shieldbane"]},
    ]}],
    ["Warlord graviton ruinator", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 30, dice: 3, hit: 0, ap: -3, traits: ["Graviton Pulse", "Demolisher"]},
    ]}],
    ["Whirlwind missile launcher", {arc: "All", profiles: [
        {minRange: 0, maxRange: 30, dice: 2, hit: 4, ap: 0, traits: ["Barrage", "Ignores Cover", "Rapid Fire"]},
    ]}],
    ["Wing bombs", {arc: "Rear", profiles: [
        {dice: 2, hit: 4, ap: -2, traits: ["Bombing Run"]},
    ]}],
    ["Wing Mounted lascannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 22, dice: 2, hit: 4, ap: -1, traits: ["Anti-tank", "Skyfire"]},
    ]}],
    ["Xiphon lascannon array", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 22, dice: 2, hit: 4, ap: -1, traits: ["Accurate", "Anti-tank", "Skyfire"]},
    ]}],
    ["Xiphon rotary missile launcher", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 24, dice: 2, hit: 4, ap: -1, traits: ["Skyfire", "Tracking"]},
    ]}],
    ["Anvilus pattern defence batteries", {arc: "All", profiles: [
        {minRange: 0, maxRange: 20, dice: 5, hit: 5, ap: -1, traits: ["Point Defence", "Skyfire"]},
    ]}],
    ["Apocalypse missile array", {arc: "Front", profiles: [
        {minRange: 8, maxRange: 100, dice: 4, hit: 4, ap: -1, traits: ["Heavy Barrage"]},
    ]}],
    ["Ardex-defensor bombard turrets", {arc: "All", profiles: [
        {minRange: 0, maxRange: 15, dice: 4, hit: 5, ap: -2, traits: ["Barrage", "Light AT", "Ignores Cover"]},
    ]}],
    ["Ardex-defensor lascannon turrets", {arc: "Rear", profiles: [
        {minRange: 0, maxRange: 16, dice: 2, hit: 5, ap: -1, traits: ["Anti-tank", "Point Defence"]},
    ]}],
    ["Ardex-defensor mauler bolt cannon turrets", {arc: "All", profiles: [
        {minRange: 0, maxRange: 8, dice: 5, hit: 5, ap: -2, traits: ["Light AT", "Point Defence"]},
    ]}],
    ["Cruciator gatling array", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 24, dice: 14, hit: 5, ap: -1, traits: ["Light AT", "Shieldbane", "Shred"]},
    ]}],
    ["Desolator chainsword", {arc: "Melee", profiles: [
        {traits: ["Engine Killer (2)", "Reach", "Rend"]},
    ]}],
    ["Kirus grav imploder", {arc: "All", profiles: [
        {minRange: 0, maxRange: 6, dice: 2, hit: 3, ap: -3, traits: ["Demolisher", "Ignores Cover", "Quake"]},
        {structureAp: -5, traits: ["Rend", "Wrecker (5)"]},
    ]}],
    ["Kirus siege drill", {arc: "Melee", profiles: [
        {structureAp: -7, traits: ["Rend", "Wrecker (8)"]},
    ]}],
    ["Melta cannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 14, dice: 2, hit: 4, ap: -3, traits: ["Anti-tank", "Demolisher"]},
        {minRange: 0, maxRange: 8, dice: 2, hit: 3, ap: -4, traits: ["Anti-tank", "Demolisher", "Engine Killer (2)"]},
    ]}],
    ["Reaver laser blaster", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 40, dice: 3, hit: 4, ap: -3, traits: []},
    ]}],
    ["Reaver power fist", {arc: "Melee", profiles: [
        {structureAp: -4, traits: ["Engine Killer (1)", "Rend", "Wrecker (4)"]},
    ]}],
    ["Reaver Titan warp missile", {arc: "Front", profiles: [
        {minRange: 8, maxRange: 75, dice: "SP", hit: 2, ap: -3, traits: ["Engine Killer (3)", "Limited (1)", "Warp"]},
    ]}],
    ["Reaver volcano cannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 60, dice: 1, hit: 2, ap: -4, traits: ["Engine Killer (3)"]},
    ]}],
    ["Revelator missile launcher", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 40, dice: 2, hit: 4, ap: -2, traits: ["Blast (5\")"]},
    ]}],
    ["Sarcophagus Mounted weapons", {arc: "All", profiles: [
        {minRange: 0, maxRange: 8, dice: 1, hit: 6, ap: 0, traits: ["Light", "Point Defence"]},
    ]}],
    ["Sinistramanus Tenebrae", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 40, dice: 3, hit: 4, ap: -4, traits: ["Heavy Beam", "Psi"]},
    ]}],
    ["Reaver melta cannon", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 14, dice: 2, hit: 4, ap: -3, traits: ["Anti-tank", "Demolisher"]},
        {minRange: 0, maxRange: 8, dice: 2, hit: 3, ap: -4, traits: ["Anti-tank", "Demolisher", "Engine Killer (4)"]},
    ]}],
    ["Siege melta array", {arc: "Front", profiles: [
        {minRange: 0, maxRange: 6, dice: 1, hit: 3, ap: -4, traits: ["Anti-tank", "Demolisher", "Engine Killer (2)"]},
    ]}],
]);

const derivedCache = new Map<WeaponType, WeaponStats>();

export function getWeaponStats(weaponType: WeaponType): WeaponStats | undefined {
    let derived = derivedCache.get(weaponType);
    if (derived === undefined) {
        const raw = rawWeapons.get(weaponType);
        if (raw === undefined) return undefined;
        derived = { arc: raw.arc, weaponStatsAtRange: raw.profiles.map(deriveWeaponStats) };
        derivedCache.set(weaponType, derived);
    }
    return derived;
}

export function allWeaponNames(): WeaponType[] {
    return [...rawWeapons.keys()];
}

/** The weapon as printed in the rulebook, before any stats are derived from it. */
export function getRawWeaponStats(weaponType: WeaponType): RawWeaponStats | undefined {
    return rawWeapons.get(weaponType);
}
