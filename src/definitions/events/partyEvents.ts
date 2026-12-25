import { Events } from "../../data/Events.ts";
import { defineMessage } from "../defineMessage.ts";

/** Grupos e intercambios entre jugadores. */
export const partyEvents = {
    [Events.PartyJoined]: defineMessage({
        /** Cada identificador corresponde al nombre que ocupa la misma posición. */
        memberGuids: { key: 8, type: "guidList" },
        memberNames: { key: 9, type: "textList" },
    }),
    [Events.PartyPlayerJoined]: defineMessage({
        playerGuid: { key: 1, type: "guid" },
        playerName: { key: 2, type: "text" },
    }),
    [Events.PartyPlayerLeft]: defineMessage({
        playerGuid: { key: 1, type: "guid" },
    }),
    [Events.PartySilverGained]: defineMessage({
        timestampTicks: { key: 0, type: "long" },
        targetObjectId: { key: 1, type: "integer" },
        silverAfterTax: { key: 2, type: "fixedPoint" },
        silverBeforeTax: { key: 3, type: "fixedPoint" },
    }),
    [Events.InvitationPlayerTrade]: defineMessage({
        partnerObjectId: { key: 0, type: "integer" },
        partnerName: { key: 1, type: "text" },
        partnerGuildName: { key: 2, type: "text" },
        tradeId: { key: 6, type: "integer" },
    }),
    [Events.PlayerTradeUpdate]: defineMessage({
        tradeId: { key: 0, type: "integer" },
        revision: { key: 1, type: "integer" },
        localSilver: { key: 2, type: "fixedPoint" },
        partnerSilver: { key: 4, type: "fixedPoint" },
        localItemIndexes: { key: 8, type: "integerList" },
        localItemQuantities: { key: 15, type: "integerList" },
        partnerItemIndexes: { key: 18, type: "integerList" },
        partnerItemQuantities: { key: 25, type: "integerList" },
    }),
    [Events.PlayerTradeCancel]: defineMessage({
        tradeId: { key: 0, type: "integer" },
    }),
    [Events.PlayerTradeFinished]: defineMessage({
        tradeId: { key: 0, type: "integer" },
    }),
} as const;
