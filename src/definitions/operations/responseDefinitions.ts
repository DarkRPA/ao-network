import { Operations } from "../../data/Operations.ts";
import { defineMessage } from "../defineMessage.ts";

/** Órdenes de mercado. Cada elemento es un texto JSON con los datos de una orden. */
const marketOrdersDefinition = defineMessage({
    marketOrders: { key: 0, type: "textList" },
});

const goldTradeDefinition = defineMessage({
    goldAmount: { key: 0, type: "fixedPoint" },
    totalPrice: { key: 2, type: "fixedPoint", alternativeKeys: [1] },
});

/** Propiedades conocidas de las respuestas del servidor. */
export const responseDefinitions = {
    [Operations.Join]: defineMessage({
        objectId: { key: 0, type: "integer" },
        guid: { key: 1, type: "guid" },
        name: { key: 2, type: "text" },
        clusterId: { key: 8, type: "text" },
        currentFocusPoints: { key: 27, type: "decimal" },
        maxFocusPoints: { key: 28, type: "decimal" },
        silver: { key: 33, type: "fixedPoint" },
        gold: { key: 34, type: "fixedPoint" },
        learningPoints: { key: 37, type: "fixedPoint" },
        reputation: { key: 41, type: "decimal" },
        /** El total de puntos es el segundo elemento. */
        reSpecPoints: { key: 43, type: "fixedPointList" },
        interactGuid: { key: 54, type: "guid" },
        guildGuid: { key: 56, type: "guid" },
        guildName: { key: 58, type: "text" },
        sourceExitPosition: { key: 64, type: "position" },
        /** Mapa de origen, salvo en las mazmorras estáticas. */
        sourceClusterId: { key: 65, type: "text" },
        /** Mapa de origen en las mazmorras estáticas. */
        staticDungeonSourceClusterId: { key: 66, type: "text" },
        homeClusterId: { key: 67, type: "text" },
        allianceName: { key: 79, type: "text" },
        isReSpecActive: { key: 98, type: "boolean" },
    }),
    [Operations.ChangeCluster]: defineMessage({
        clusterId: { key: 0, type: "text" },
        worldMapDataType: { key: 1, type: "text" },
        islandName: { key: 2, type: "text" },
        dungeonInformation: { key: 3, type: "integerList" },
    }),
    [Operations.GetGameServerByCluster]: defineMessage({
        clusterId: { key: 0, type: "text" },
    }),
    [Operations.GetClusterMapInfo]: defineMessage({
        clusterId: { key: 0, type: "text" },
        buildingTypes: { key: 17, type: "integerList" },
        buildingCoordinates: { key: 18, type: "integerGroups" },
        buildingDurabilities: { key: 20, type: "integerList" },
        availableFood: { key: 22, type: "integerList" },
        rewards: { key: 23, type: "integerList" },
        availableSilver: { key: 24, type: "integerList" },
        ownerNames: { key: 25, type: "textList" },
        permissions: { key: 31, type: "integerList" },
        associateFees: { key: 33, type: "integerList" },
        publicFees: { key: 34, type: "integerList" },
    }),
    [Operations.GetCharacterEquipment]: defineMessage({
        guid: { key: 0, type: "guid" },
        equipment: { key: 1, type: "equipment" },
        itemPower: { key: 3, type: "decimal" },
    }),
    [Operations.AuctionGetOffers]: marketOrdersDefinition,
    [Operations.AuctionGetRequests]: marketOrdersDefinition,
    [Operations.AuctionBuyOffer]: marketOrdersDefinition,
    [Operations.AuctionGetItemAverageStats]: defineMessage({
        itemAmounts: { key: 0, type: "integerList" },
        /** Plata total de cada periodo. Para el precio medio, divídela entre `itemAmounts`. */
        silverAmounts: { key: 1, type: "fixedPointList" },
        timestampTicks: { key: 2, type: "longList" },
        /** Relaciona la respuesta con su petición. */
        messageId: { key: 255, type: "integer" },
    }),
    [Operations.AuctionGetLoadoutOffers]: defineMessage({
        marketOrderGroups: { key: 1, type: "textGroups" },
        quantityGroups: { key: 2, type: "integerGroups" },
    }),
    [Operations.AuctionBuyLoadoutOffer]: defineMessage({
        purchaseIds: { key: 3, type: "integerList" },
    }),
    [Operations.GoldMarketBuyGold]: goldTradeDefinition,
    [Operations.GoldMarketSellGold]: goldTradeDefinition,
    [Operations.GoldMarketGetAverageInfo]: defineMessage({
        /** Valores sin convertir. */
        goldPrices: { key: 0, type: "integerList" },
        timestampTicks: { key: 1, type: "longList" },
    }),
    [Operations.RealEstateGetAuctionData]: defineMessage({
        highestBidderName: { key: 1, type: "text" },
        currentWinningBid: { key: 2, type: "integer" },
        auctionStartTicks: { key: 3, type: "long" },
        auctionEndTicks: { key: 4, type: "long" },
    }),
    [Operations.GetMailInfos]: defineMessage({
        guid: { key: 0, type: "guid" },
        mailIds: { key: 3, type: "integerList" },
        locationIds: { key: 6, type: "textList" },
        subjects: { key: 7, type: "textList" },
        mailTypes: { key: 11, type: "textList" },
        timestampTicks: { key: 12, type: "longList" },
    }),
    [Operations.ReadMail]: defineMessage({
        mailId: { key: 0, type: "integer" },
        content: { key: 1, type: "text" },
    }),
    [Operations.GetGuildAccountLogs]: defineMessage({
        playerNames: { key: 0, type: "textList" },
        quantities: { key: 3, type: "fixedPointList" },
        timestampTicks: { key: 4, type: "longList" },
    }),
    [Operations.PartyMakeLeader]: defineMessage({
        playerName: { key: 0, type: "text" },
    }),
    [Operations.InviteToPlayerTrade]: defineMessage({
        partnerObjectId: { key: 0, type: "integer" },
        partnerName: { key: 1, type: "text" },
        tradeId: { key: 6, type: "integer" },
    }),
} as const;
