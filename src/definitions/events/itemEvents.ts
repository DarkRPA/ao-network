import { Events } from "../../data/Events.ts";
import { defineMessage } from "../defineMessage.ts";

/** Propiedades que comparten los objetos de inventario que pueden desgastarse. */
const durableItemDefinition = defineMessage({
    objectId: { key: 0, type: "integer" },
    itemIndex: { key: 1, type: "integer" },
    quantity: { key: 2, type: "integer" },
    estimatedMarketValue: { key: 4, type: "fixedPoint" },
    durability: { key: 7, type: "fixedPoint" },
});

/** Objetos, inventario, botín, plata y artesanía. */
export const itemEvents = {
    [Events.NewSimpleItem]: durableItemDefinition,
    [Events.NewFurnitureItem]: durableItemDefinition,
    [Events.NewJournalItem]: durableItemDefinition,
    [Events.NewKillTrophyItem]: durableItemDefinition,
    [Events.NewLaborerItem]: durableItemDefinition,
    [Events.NewSiegeBannerItem]: defineMessage({
        objectId: { key: 0, type: "integer" },
        itemIndex: { key: 1, type: "integer" },
        quantity: { key: 2, type: "integer" },
        estimatedMarketValue: { key: 4, type: "fixedPoint" },
    }),
    /**
     * Cuando el parámetro 6 contiene un texto, la calidad, la durabilidad y los hechizos
     * se desplazan una posición.
     */
    [Events.NewEquipmentItem]: defineMessage({
        objectId: { key: 0, type: "integer" },
        itemIndex: { key: 1, type: "integer" },
        quantity: { key: 2, type: "integer" },
        estimatedMarketValue: { key: 4, type: "fixedPoint" },
        estimatedBlackMarketValue: { key: 5, type: "fixedPoint" },
        quality: { key: 6, type: "integer", shiftedKey: { key: 7, whenTextAt: 6 } },
        durability: { key: 7, type: "fixedPoint", shiftedKey: { key: 8, whenTextAt: 6 } },
        spellIndexes: { key: 8, type: "integerList", shiftedKey: { key: 9, whenTextAt: 6 } },
    }),
    [Events.InventoryPutItem]: defineMessage({
        objectId: { key: 0, type: "integer" },
        inventorySlot: { key: 1, type: "integer" },
        containerGuid: { key: 2, type: "guid" },
    }),
    [Events.InventoryDeleteItem]: defineMessage({
        objectId: { key: 0, type: "integer" },
    }),
    [Events.AttachItemContainer]: defineMessage({
        objectId: { key: 0, type: "integer" },
        containerGuid: { key: 1, type: "guid" },
        privateContainerGuid: { key: 2, type: "guid" },
        /** Objeto que ocupa cada hueco del contenedor. */
        slotObjectIds: { key: 3, type: "integerList" },
    }),
    [Events.BankVaultInfo]: defineMessage({
        objectId: { key: 0, type: "integer" },
        locationId: { key: 1, type: "text" },
        vaultGuids: { key: 2, type: "guidList" },
        vaultNames: { key: 3, type: "textList" },
        iconTags: { key: 4, type: "textList" },
        vaultColors: { key: 5, type: "integerList" },
    }),
    [Events.GuildVaultInfo]: defineMessage({
        objectId: { key: 0, type: "integer" },
        locationId: { key: 1, type: "text" },
        vaultGuids: { key: 2, type: "guidList" },
        vaultNames: { key: 3, type: "textList" },
        iconTags: { key: 4, type: "textList" },
    }),
    [Events.NewLoot]: defineMessage({
        objectId: { key: 0, type: "integer" },
        lootBody: { key: 3, type: "text" },
    }),
    [Events.OtherGrabbedLoot]: defineMessage({
        lootedFromName: { key: 1, type: "text" },
        looterName: { key: 2, type: "text" },
        isSilver: { key: 3, type: "boolean" },
        itemIndex: { key: 4, type: "integer" },
        /** Valor sin convertir: si es plata, hay que dividirlo entre 10.000. */
        quantity: { key: 5, type: "integer" },
    }),
    [Events.TakeSilver]: defineMessage({
        objectId: { key: 0, type: "integer" },
        timestampTicks: { key: 1, type: "long" },
        targetObjectId: { key: 2, type: "integer" },
        silverBeforeTax: { key: 3, type: "fixedPoint" },
        clusterTax: { key: 4, type: "fixedPoint" },
        guildTax: { key: 5, type: "fixedPoint" },
        alliancePenalty: { key: 6, type: "fixedPoint" },
        isPremiumBonus: { key: 7, type: "boolean" },
        multiplier: { key: 8, type: "fixedPoint" },
    }),
    [Events.RewardGranted]: defineMessage({
        itemIndex: { key: 1, type: "integer" },
        quantity: { key: 3, type: "integer" },
    }),
    [Events.HarvestFinished]: defineMessage({
        userObjectId: { key: 0, type: "integer" },
        harvestableObjectId: { key: 3, type: "integer" },
        itemIndex: { key: 4, type: "integer" },
        standardAmount: { key: 5, type: "integer" },
        collectorBonusAmount: { key: 6, type: "integer" },
        premiumBonusAmount: { key: 7, type: "integer" },
        remainingCharges: { key: 8, type: "integer" },
    }),
    [Events.CraftBuildingInfo]: defineMessage({
        objectId: { key: 0, type: "integer" },
        buildingObjectId: { key: 2, type: "integer" },
        buildingName: { key: 3, type: "text" },
    }),
    [Events.CraftItemFinished]: defineMessage({
        userObjectId: { key: 0, type: "integer" },
        buildingObjectId: { key: 1, type: "integer" },
    }),
    [Events.ActionOnBuildingFinished]: defineMessage({
        userObjectId: { key: 0, type: "integer" },
        buildingObjectId: { key: 2, type: "integer" },
        actionType: { key: 4, type: "integer" },
    }),
    [Events.ItemRerollQualityFinished]: defineMessage({
        resultObjectIds: { key: 3, type: "integerList" },
        sourceObjectIds: { key: 4, type: "integerList" },
    }),
    [Events.RerollItemTraitValueFinished]: defineMessage({
        userObjectId: { key: 0, type: "integer" },
        buildingObjectId: { key: 2, type: "integer" },
        isProc: { key: 6, type: "boolean" },
    }),
} as const;
