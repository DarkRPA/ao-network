import { Operations } from "../../data/Operations.ts";
import { defineMessage } from "../defineMessage.ts";

/** Propiedades conocidas de las peticiones del cliente. */
export const requestDefinitions = {
    [Operations.Move]: defineMessage({
        timestampTicks: { key: 0, type: "long" },
        position: { key: 1, type: "position" },
        direction: { key: 2, type: "decimal" },
        newPosition: { key: 3, type: "position" },
        speed: { key: 4, type: "decimal" },
    }),
    [Operations.ChangeCluster]: defineMessage({
        targetObjectId: { key: 0, type: "integer" },
    }),
    [Operations.ExitEnterStart]: defineMessage({
        targetObjectId: { key: 1, type: "integer" },
    }),
    [Operations.GetGameServerByCluster]: defineMessage({
        clusterId: { key: 0, type: "text" },
    }),
    [Operations.RegisterToObject]: defineMessage({
        buildingObjectId: { key: 0, type: "integer" },
    }),
    [Operations.UnRegisterFromObject]: defineMessage({
        buildingObjectId: { key: 0, type: "integer" },
    }),
    [Operations.ActionOnBuildingStart]: defineMessage({
        timestampTicks: { key: 0, type: "long" },
        buildingObjectId: { key: 1, type: "integer" },
        actionType: { key: 2, type: "integer" },
        /** Valor sin convertir. */
        costs: { key: 4, type: "integer" },
        itemObjectIds: { key: 5, type: "integerList" },
        itemQuantities: { key: 6, type: "integerList" },
        itemIndex: { key: 7, type: "integer" },
        quantity: { key: 9, type: "integer" },
        itemQualities: { key: 13, type: "integerList" },
        /** Valor sin convertir. */
        awakenedWeaponSilverCosts: { key: 17, type: "integer" },
    }),
    [Operations.InventoryMoveItem]: defineMessage({
        containerSlot: { key: 0, type: "integer" },
        containerGuid: { key: 1, type: "guid" },
        inventorySlot: { key: 3, type: "integer" },
        userInteractGuid: { key: 4, type: "guid" },
    }),
    [Operations.InventoryMoveGivenItems]: defineMessage({
        containerGuid: { key: 0, type: "guid" },
        userInteractGuid: { key: 2, type: "guid" },
        itemObjectIds: { key: 4, type: "integerList" },
        quantities: { key: 5, type: "integerList" },
    }),
    [Operations.FishingStart]: defineMessage({
        eventId: { key: 0, type: "integer" },
        itemIndex: { key: 2, type: "integer" },
    }),
    [Operations.FishingCatch]: defineMessage({
        actionId: { key: 0, type: "integer" },
    }),
    [Operations.FishingFinish]: defineMessage({
        succeeded: { key: 1, type: "boolean" },
    }),
    [Operations.AuctionGetOffers]: defineMessage({
        category: { key: 1, type: "text" },
        subCategory: { key: 2, type: "text" },
        quality: { key: 5, type: "text" },
        enchantment: { key: 6, type: "integer" },
        itemIndexes: { key: 8, type: "integerList" },
        enchantmentLevel: { key: 10, type: "text" },
        maxResults: { key: 12, type: "integer" },
        isAscendingOrder: { key: 14, type: "boolean" },
    }),
    [Operations.AuctionBuyOffer]: defineMessage({
        objectId: { key: 0, type: "integer" },
        amount: { key: 1, type: "integer" },
        auctionId: { key: 2, type: "integer" },
    }),
    [Operations.AuctionSellSpecificItemRequest]: defineMessage({
        objectId: { key: 0, type: "integer" },
        auctionId: { key: 1, type: "integer" },
        itemIndex: { key: 2, type: "integer" },
        amount: { key: 4, type: "integer" },
    }),
    [Operations.AuctionGetItemAverageStats]: defineMessage({
        itemIndex: { key: 1, type: "integer" },
        quality: { key: 2, type: "integer" },
        timeRange: { key: 3, type: "integer" },
        enchantment: { key: 4, type: "integer" },
        /** Relaciona la petición con su respuesta. */
        messageId: { key: 255, type: "integer" },
    }),
    [Operations.RealEstateGetAuctionData]: defineMessage({
        plotId: { key: 0, type: "integer" },
    }),
    [Operations.GetGuildAccountLogs]: defineMessage({
        tabId: { key: 1, type: "integer" },
    }),
    [Operations.ClaimPaymentTransaction]: defineMessage({
        isReSpecBoostActive: { key: 1, type: "boolean" },
    }),
} as const;
