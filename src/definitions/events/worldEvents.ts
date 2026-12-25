import { Events } from "../../data/Events.ts";
import { defineMessage } from "../defineMessage.ts";

/** Cofres, santuarios, mazmorras y acontecimientos del mundo. */
export const worldEvents = {
    [Events.NewLootChest]: defineMessage({
        objectId: { key: 0, type: "integer" },
        uniqueName: { key: 3, type: "text" },
        uniqueNameWithLocation: { key: 4, type: "text" },
        rarity: { key: 21, type: "integer" },
        /** Solo es válida si `uniqueName` empieza por `STATIC_`. */
        staticDungeonRarity: { key: 23, type: "integer" },
    }),
    [Events.UpdateLootChest]: defineMessage({
        objectId: { key: 0, type: "integer" },
        /** El valor 7 indica que el cofre está abierto. */
        state: { key: 1, type: "integer" },
        playerGuids: { key: 3, type: "guidList" },
        secondaryPlayerGuids: { key: 5, type: "guidList", alternativeKeys: [4] },
        lootFactor: { key: 10, type: "decimal" },
        rarity: { key: 13, type: "integer" },
    }),
    [Events.LootChestOpened]: defineMessage({
        objectId: { key: 0, type: "integer" },
    }),
    [Events.TreasureChestUsingStart]: defineMessage({
        playerName: { key: 2, type: "text" },
    }),
    [Events.NewShrine]: defineMessage({
        objectId: { key: 0, type: "integer" },
        uniqueName: { key: 3, type: "text" },
        objectName: { key: 4, type: "text" },
    }),
    [Events.NewHellDungeonRoomShrineObject]: defineMessage({
        objectId: { key: 0, type: "integer" },
        objectName: { key: 4, type: "text" },
    }),
    [Events.NewRandomDungeonExit]: defineMessage({
        objectId: { key: 0, type: "integer" },
        position: { key: 1, type: "position" },
        uniqueName: { key: 3, type: "text" },
        dungeonType: { key: 4, type: "text" },
        level: { key: 9, type: "integer" },
        isAlreadyEntered: { key: 10, type: "boolean" },
    }),
    [Events.NewExpeditionCheckPoint]: defineMessage({
        objectId: { key: 0, type: "integer" },
        status: { key: 2, type: "integer" },
    }),
    [Events.RedZoneWorldEvent]: defineMessage({
        phaseEndTicks: { key: 0, type: "long" },
        phase: { key: 1, type: "integer" },
        provinces: { key: 2, type: "textList" },
    }),
    [Events.FestivitiesUpdate]: defineMessage({
        kinds: { key: 0, type: "integerList" },
        categories: { key: 1, type: "textList" },
        uniqueNames: { key: 2, type: "textList" },
        startTicks: { key: 3, type: "longList" },
        endTicks: { key: 4, type: "longList" },
    }),
} as const;
