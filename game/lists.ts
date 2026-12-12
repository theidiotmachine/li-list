import { getAuxiliaDetachmentConfigurationForDetachmentName, getAuxiliaDetachmentNamesForSlot, getShapeForAuxiliaFormationName, getStatsForAuxiliaModelType } from "./auxiliaList.ts";
import { AllAuxiliaModelNames, AuxiliaDetachmentName, AuxiliaFormationName, AuxiliaFormationNames, AuxiliaModelName } from "./auxiliaTypes.ts";
import { getStatsForLegionModelType, getLegionDetachmentConfigurationForDetachmentName, getLegionDetachmentNamesForSlot, getShapeForLegionFormationName } from "./legionList.ts";
import { AllLegionModelNames, LegionDetachmentName, LegionFormationName, LegionFormationNames, LegionModelName } from "./legionTypes.ts";
import { getDarkMechanicumDetachmentNamesForSlot, getMechanicumDetachmentConfigurationForDetachmentName, getMechanicumDetachmentNamesForSlot, getShapeForDarkMechanicumFormationName, getShapeForMechanicumFormationName, getStatsForMechanicumModelName } from "./mechanicumList.ts";
import { DarkMechanicumFormationName, DarkMechanicumFormationNames, DarkMechanicumModelName, DarkMechanicumModelNames, MechanicumDetachmentName, MechanicumFormationName, MechanicumFormationNames, MechanicumModelName, MechanicumModelNames } from "./mechanicumTypes.ts";
import { getCollegiaTitanicaDetachmentNamesForSlot, getQuestorisFamiliaDetachmentNamesForSlot, getShapeForCollegiaTitanicaFormationName, getShapeForQuestorisFamiliaFormationName, getShapeForStrategicAssetFormationName, getStatsForStrategicAssetModelType, getStrategicAssetDetachmentConfigurationForDetachmentName, getStrategicAssetDetachmentNamesForSlot } from "./strategicAssetList.ts";
import { AllStrategicAssetModelNames, CollegiaTitanicaFormationName, CollegiaTitanicaFormationNames, QuestorisFamiliaFormationName, QuestorisFamiliaFormationNames, StrategicAssetDetachmentName, StrategicAssetFormationName, StrategicAssetFormationNames, StrategicAssetModelName } from "./strategicAssetTypes.ts";
import { Allegiance, ArmyListName, DetachmentConfiguration, DetachmentName, FormationShape, FormationSlot, FormationName, ModelName, Stats, EmptyNormalFormationShape, IconicDetachment } from "./types.ts";


const formationNamesForArmyListName: Map<ArmyListName, FormationName[]> = new Map([
    //yes this is bad, but whatever
    ["Collegia Titanica", CollegiaTitanicaFormationNames as unknown as FormationName[]], 
    ["Dark Mechanicum", DarkMechanicumFormationNames as unknown as FormationName[]],
    ["Legiones Astartes", LegionFormationNames as unknown as FormationName[]], 
    ["Mechanicum Taghmata", MechanicumFormationNames as unknown as FormationName[]],
    ["Questoris Familia", QuestorisFamiliaFormationNames as unknown as FormationName[]],
    ["Solar Auxilia", AuxiliaFormationNames as unknown as FormationName[]],
    ["Strategic Asset", StrategicAssetFormationNames as unknown as FormationName[]],
]);

function getRawFormationNamesForArmyListName(armyListName: ArmyListName | ""): FormationName[] {
    if(armyListName === "")
        return [];
    return formationNamesForArmyListName.get(armyListName) ?? [];
}

function getRawShapeForFormationName(armyListName: ArmyListName | "", formationName: FormationName | ""): FormationShape {
    if(armyListName == "") return EmptyNormalFormationShape;
    if(formationName == "") return EmptyNormalFormationShape;

    switch(armyListName) {
        case "Collegia Titanica":
            return getShapeForCollegiaTitanicaFormationName(formationName as CollegiaTitanicaFormationName);
        case "Dark Mechanicum":
            return getShapeForDarkMechanicumFormationName(formationName as DarkMechanicumFormationName)
        case "Legiones Astartes":
            return getShapeForLegionFormationName(formationName as LegionFormationName);
        case "Mechanicum Taghmata":
            return getShapeForMechanicumFormationName(formationName as MechanicumFormationName)
        case "Questoris Familia":
            return getShapeForQuestorisFamiliaFormationName(formationName as QuestorisFamiliaFormationName);
        case "Solar Auxilia":
            return getShapeForAuxiliaFormationName(formationName as AuxiliaFormationName);
        case "Strategic Asset":
            return getShapeForStrategicAssetFormationName(formationName as StrategicAssetFormationName);
        default:
            return EmptyNormalFormationShape;
    }
}

function getRawDetachmentNamesForSlot(armyListName: ArmyListName, slot: FormationSlot, allegiance: Allegiance | ""): DetachmentName[] {
    switch(armyListName) {
        case "Collegia Titanica":
            return getCollegiaTitanicaDetachmentNamesForSlot(slot, allegiance);
        case "Dark Mechanicum":
            return getDarkMechanicumDetachmentNamesForSlot(slot, allegiance);
        case "Legiones Astartes":
            return getLegionDetachmentNamesForSlot(slot);
        case "Mechanicum Taghmata":
            return getMechanicumDetachmentNamesForSlot(slot, allegiance);
        case "Questoris Familia":
            return getQuestorisFamiliaDetachmentNamesForSlot(slot, allegiance);
        case "Solar Auxilia":
            return getAuxiliaDetachmentNamesForSlot(slot);
        case "Strategic Asset":
            return getStrategicAssetDetachmentNamesForSlot(slot, allegiance);
        default:
            return [];
    }
}

function getRawDetachmentConfigurationForDetachmentName(armyListName: ArmyListName, detachmentName: DetachmentName): DetachmentConfiguration {
    switch(armyListName) {
        case "Legiones Astartes":
            return getLegionDetachmentConfigurationForDetachmentName(detachmentName as LegionDetachmentName);
        case "Solar Auxilia":
            return getAuxiliaDetachmentConfigurationForDetachmentName(detachmentName as AuxiliaDetachmentName);
        case "Dark Mechanicum":
        case "Mechanicum Taghmata":
            return getMechanicumDetachmentConfigurationForDetachmentName(detachmentName as MechanicumDetachmentName);
        case "Questoris Familia":
        case "Strategic Asset":
        case "Collegia Titanica":
            return getStrategicAssetDetachmentConfigurationForDetachmentName(detachmentName as StrategicAssetDetachmentName);
        default:
            return { modelGroupShapes: [] };
    }
}

export function getStatsForModelName(modelName: ModelName): Stats | undefined {
    if(AllLegionModelNames.findIndex(a=>a==modelName) != -1) {
        return getStatsForLegionModelType(modelName as LegionModelName);
    }
    if(AllStrategicAssetModelNames.findIndex(a=>a==modelName) != -1) {
        return getStatsForStrategicAssetModelType(modelName as StrategicAssetModelName);
    }
    if(AllAuxiliaModelNames.findIndex(a=>a==modelName) != -1) {
        return getStatsForAuxiliaModelType(modelName as AuxiliaModelName);
    }
    if(MechanicumModelNames.findIndex(a=>a==modelName) != -1) {
        return getStatsForMechanicumModelName(modelName as MechanicumModelName)
    }
    if(DarkMechanicumModelNames.findIndex(a=>a==modelName) != -1) {
        return getStatsForMechanicumModelName(modelName as DarkMechanicumModelName)
    }
}


/*
 * Some models don't have their stats entered yet. Rather than let the builder offer things which then
 * can't be built, hide them: model options are dropped, detachments with no usable models are hidden,
 * iconic formations which need a hidden detachment are hidden, and optional (Expanded) iconic
 * detachments are dropped. Everything reappears automatically once the stats exist.
 */
const hasStatsCache = new Map<ModelName, boolean>();
export function hasStatsForModelName(modelName: ModelName): boolean {
    let has = hasStatsCache.get(modelName);
    if(has === undefined) {
        try {
            has = getStatsForModelName(modelName) !== undefined;
        } catch (_e) {
            has = false;
        }
        hasStatsCache.set(modelName, has);
    }
    return has;
}

function isDetachmentAvailable(armyListName: ArmyListName, detachmentName: DetachmentName): boolean {
    const raw = getRawDetachmentConfigurationForDetachmentName(armyListName, detachmentName);
    return raw.modelGroupShapes.length == 0 || raw.modelGroupShapes.some((s)=>hasStatsForModelName(s.modelName));
}

function isIconicDetachmentAvailable(armyListName: ArmyListName, d: IconicDetachment): boolean {
    return isDetachmentAvailable(armyListName, d.detachmentName) && d.modelGroups.every((g)=>hasStatsForModelName(g.modelName));
}

function isFormationAvailable(armyListName: ArmyListName, formationName: FormationName): boolean {
    const shape = getRawShapeForFormationName(armyListName, formationName);
    if(shape.formationType != "Iconic")
        return true;
    return shape.iconicDetachments.every((d)=>d.iconicDetachmentRequirementType != "Standard" || isIconicDetachmentAvailable(armyListName, d));
}

export function getFormationNamesForArmyListName(armyListName: ArmyListName | ""): FormationName[] {
    const names = getRawFormationNamesForArmyListName(armyListName);
    return armyListName === "" ? names : names.filter((f)=>isFormationAvailable(armyListName, f));
}

export function getShapeForFormationName(armyListName: ArmyListName | "", formationName: FormationName | ""): FormationShape {
    const shape = getRawShapeForFormationName(armyListName, formationName);
    if(shape.formationType != "Iconic" || armyListName === "")
        return shape;
    const iconicDetachments = shape.iconicDetachments.filter((d)=>isIconicDetachmentAvailable(armyListName, d));
    return iconicDetachments.length == shape.iconicDetachments.length ? shape : {...shape, iconicDetachments};
}

export function getDetachmentNamesForSlot(armyListName: ArmyListName, slot: FormationSlot, allegiance: Allegiance | ""): DetachmentName[] {
    return getRawDetachmentNamesForSlot(armyListName, slot, allegiance).filter((d)=>isDetachmentAvailable(armyListName, d));
}

export function getDetachmentConfigurationForDetachmentName(armyListName: ArmyListName, detachmentName: DetachmentName): DetachmentConfiguration {
    const raw = getRawDetachmentConfigurationForDetachmentName(armyListName, detachmentName);
    const modelGroupShapes = raw.modelGroupShapes.filter((s)=>hasStatsForModelName(s.modelName));
    return modelGroupShapes.length == raw.modelGroupShapes.length ? raw : {...raw, modelGroupShapes};
}
