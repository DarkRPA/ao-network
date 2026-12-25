import { Events } from "../../data/Events.ts";
import { defineMessage } from "../defineMessage.ts";

/** Personajes, criaturas, combate y progreso. */
export const characterEvents = {
    [Events.Leave]: defineMessage({
        objectId: { key: 0, type: "integer" },
    }),
    [Events.NewCharacter]: defineMessage({
        objectId: { key: 0, type: "integer" },
        name: { key: 1, type: "text" },
        guid: { key: 7, type: "guid" },
        guildName: { key: 8, type: "text" },
        equipment: { key: 40, type: "equipment" },
        allianceName: { key: 51, type: "text" },
    }),
    [Events.CharacterEquipmentChanged]: defineMessage({
        objectId: { key: 0, type: "integer" },
        equipment: { key: 2, type: "equipment" },
        spellIndexes: { key: 7, type: "integerList" },
    }),
    [Events.NewMob]: defineMessage({
        objectId: { key: 0, type: "integer" },
        mobIndex: { key: 1, type: "integer" },
        moveSpeed: { key: 11, type: "decimal" },
        hitPoints: { key: 13, type: "decimal" },
        maxHitPoints: { key: 14, type: "decimal" },
        energy: { key: 17, type: "decimal" },
        maxEnergy: { key: 18, type: "decimal" },
        energyRegeneration: { key: 19, type: "decimal" },
    }),
    [Events.HealthUpdate]: defineMessage({
        affectedObjectId: { key: 0, type: "integer" },
        timestampTicks: { key: 1, type: "long" },
        healthChange: { key: 2, type: "decimal" },
        newHealthValue: { key: 3, type: "decimal" },
        effectType: { key: 4, type: "integer" },
        effectOrigin: { key: 5, type: "integer" },
        causerObjectId: { key: 6, type: "integer" },
        causingSpellIndex: { key: 7, type: "integer" },
    }),
    [Events.HealthUpdates]: defineMessage({
        affectedObjectId: { key: 0, type: "integer" },
        healthChanges: { key: 2, type: "decimalList" },
        newHealthValues: { key: 3, type: "decimalList" },
        effectTypes: { key: 4, type: "integerList" },
        effectOrigins: { key: 5, type: "integerList" },
        causerObjectIds: { key: 6, type: "integerList" },
        causingSpellIndexes: { key: 7, type: "integerList" },
    }),
    [Events.ActiveSpellEffectsUpdate]: defineMessage({
        objectId: { key: 0, type: "integer" },
        spellIndexes: { key: 1, type: "integerList" },
    }),
    [Events.InCombatStateUpdate]: defineMessage({
        objectId: { key: 0, type: "integer" },
        isInActiveCombat: { key: 1, type: "boolean" },
        isInPassiveCombat: { key: 2, type: "boolean" },
    }),
    [Events.KnockedDown]: defineMessage({
        knockedDownObjectId: { key: 0, type: "integer" },
        attackerObjectId: { key: 2, type: "integer" },
        attackerName: { key: 3, type: "text" },
        playerObjectId: { key: 4, type: "integer" },
        playerName: { key: 5, type: "text" },
    }),
    [Events.KilledPlayer]: defineMessage({
        killerObjectId: { key: 0, type: "integer" },
        victimObjectId: { key: 1, type: "integer" },
        victimName: { key: 2, type: "text" },
    }),
    [Events.Died]: defineMessage({
        victimObjectId: { key: 1, type: "integer" },
        victimName: { key: 2, type: "text" },
        victimGuildName: { key: 3, type: "text" },
        killerObjectId: { key: 9, type: "integer" },
        killerName: { key: 10, type: "text" },
        killerGuildName: { key: 11, type: "text" },
        isLethal: { key: 17, type: "boolean" },
    }),
    [Events.UpdateFame]: defineMessage({
        totalFame: { key: 1, type: "fixedPoint" },
        /** Fama ganada, con el multiplicador de zona y sin la bonificación premium. */
        gainedFame: { key: 2, type: "fixedPoint" },
        zoneFame: { key: 3, type: "fixedPoint" },
        multiplier: { key: 4, type: "fixedPoint" },
        isPremiumBonus: { key: 5, type: "boolean" },
        usedInsightBagItemIndex: { key: 8, type: "integer" },
        satchelFame: { key: 10, type: "fixedPoint" },
        bonusFactor: { key: 17, type: "decimal" },
    }),
    [Events.UpdateReSpecPoints]: defineMessage({
        /** El total de puntos es el segundo elemento. */
        reSpecPoints: { key: 0, type: "fixedPointList" },
        gainedReSpecPoints: { key: 2, type: "fixedPoint" },
        paidSilver: { key: 3, type: "fixedPoint" },
    }),
    [Events.UpdateMoney]: defineMessage({
        currentSilver: { key: 1, type: "fixedPoint" },
    }),
    [Events.UpdateCurrency]: defineMessage({
        cityFaction: { key: 2, type: "integer" },
        gainedFactionCoins: { key: 3, type: "fixedPoint" },
        factionRankPoints: { key: 4, type: "fixedPoint" },
        factionRankPointsPopulationBonus: { key: 6, type: "fixedPoint" },
        factionRankPointsPremiumBonus: { key: 8, type: "fixedPoint" },
        totalFactionPoints: { key: 9, type: "fixedPoint" },
    }),
    [Events.UpdateFactionStanding]: defineMessage({
        cityFaction: { key: 0, type: "integer" },
        gainedFactionFlagPoints: { key: 1, type: "fixedPoint" },
        premiumBonusFactionFlagPoints: { key: 2, type: "fixedPoint" },
        totalFactionFlagPoints: { key: 3, type: "fixedPoint" },
    }),
    [Events.UpdateStanding]: defineMessage({
        totalPoints: { key: 0, type: "fixedPoint" },
        premiumBonus: { key: 1, type: "fixedPoint" },
    }),
    [Events.MightAndFavorReceivedEvent]: defineMessage({
        might: { key: 1, type: "fixedPoint" },
        bonusMight: { key: 2, type: "fixedPoint" },
        premiumMight: { key: 3, type: "fixedPoint" },
        favor: { key: 4, type: "fixedPoint" },
        bonusFavor: { key: 5, type: "fixedPoint" },
        premiumFavor: { key: 6, type: "fixedPoint" },
        totalFavor: { key: 7, type: "fixedPoint" },
    }),
    [Events.ReceivedGvgSeasonPoints]: defineMessage({
        seasonPoints: { key: 1, type: "integer" },
    }),
} as const;
