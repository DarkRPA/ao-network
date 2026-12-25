# Propiedades conocidas

> Generado con `npm run docs:properties` a partir de `src/definitions/`. No lo edites a mano.

Por la red solo viajan números. Estos nombres los ha deducido la comunidad, así que pueden fallar o cambiar con un parche del juego.

- **Estado:** ninguna propiedad se ha confirmado todavía con tráfico real desde esta librería.
- **Fuente:** `SA` es StatisticsAnalysis y `ADC` es albiondata-client. Consulta [los créditos](creditos.md).
- **Parámetro:** `5 o 4` indica que se usa el segundo si falta el primero. `7 (8 si el 6 es texto)` indica que la propiedad se desplaza.
- **Conflicto sin resolver:** en la respuesta `GetMailInfos`, ADC interpreta el parámetro 10 como tipo de orden y el 11 como caducidad. Aquí se sigue a SA.

## Eventos

### Leave (1)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |

### HealthUpdate (6)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `affectedObjectId` | `integer` | SA |
| 1 | `timestampTicks` | `long` | SA |
| 2 | `healthChange` | `decimal` | SA |
| 3 | `newHealthValue` | `decimal` | SA |
| 4 | `effectType` | `integer` | SA |
| 5 | `effectOrigin` | `integer` | SA |
| 6 | `causerObjectId` | `integer` | SA |
| 7 | `causingSpellIndex` | `integer` | SA |

### HealthUpdates (7)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `affectedObjectId` | `integer` | SA |
| 2 | `healthChanges` | `decimalList` | SA |
| 3 | `newHealthValues` | `decimalList` | SA |
| 4 | `effectTypes` | `integerList` | SA |
| 5 | `effectOrigins` | `integerList` | SA |
| 6 | `causerObjectIds` | `integerList` | SA |
| 7 | `causingSpellIndexes` | `integerList` | SA |

### ActiveSpellEffectsUpdate (11)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |
| 1 | `spellIndexes` | `integerList` | SA |

### InventoryPutItem (26)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |
| 1 | `inventorySlot` | `integer` | SA |
| 2 | `containerGuid` | `guid` | SA |

### InventoryDeleteItem (27)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |

### NewCharacter (29)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |
| 1 | `name` | `text` | SA |
| 7 | `guid` | `guid` | SA |
| 8 | `guildName` | `text` | SA |
| 40 | `equipment` | `equipment` | SA |
| 51 | `allianceName` | `text` | SA |

### NewEquipmentItem (30)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |
| 1 | `itemIndex` | `integer` | SA |
| 2 | `quantity` | `integer` | SA |
| 4 | `estimatedMarketValue` | `fixedPoint` | SA |
| 5 | `estimatedBlackMarketValue` | `fixedPoint` | SA |
| 6 (7 si el 6 es texto) | `quality` | `integer` | SA |
| 7 (8 si el 6 es texto) | `durability` | `fixedPoint` | SA |
| 8 (9 si el 6 es texto) | `spellIndexes` | `integerList` | SA |

### NewSiegeBannerItem (31)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |
| 1 | `itemIndex` | `integer` | SA |
| 2 | `quantity` | `integer` | SA |
| 4 | `estimatedMarketValue` | `fixedPoint` | SA |

### NewSimpleItem (32)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |
| 1 | `itemIndex` | `integer` | SA |
| 2 | `quantity` | `integer` | SA |
| 4 | `estimatedMarketValue` | `fixedPoint` | SA |
| 7 | `durability` | `fixedPoint` | SA |

### NewFurnitureItem (33)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |
| 1 | `itemIndex` | `integer` | SA |
| 2 | `quantity` | `integer` | SA |
| 4 | `estimatedMarketValue` | `fixedPoint` | SA |
| 7 | `durability` | `fixedPoint` | SA |

### NewKillTrophyItem (34)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |
| 1 | `itemIndex` | `integer` | SA |
| 2 | `quantity` | `integer` | SA |
| 4 | `estimatedMarketValue` | `fixedPoint` | SA |
| 7 | `durability` | `fixedPoint` | SA |

### NewJournalItem (35)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |
| 1 | `itemIndex` | `integer` | SA |
| 2 | `quantity` | `integer` | SA |
| 4 | `estimatedMarketValue` | `fixedPoint` | SA |
| 7 | `durability` | `fixedPoint` | SA |

### NewLaborerItem (36)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |
| 1 | `itemIndex` | `integer` | SA |
| 2 | `quantity` | `integer` | SA |
| 4 | `estimatedMarketValue` | `fixedPoint` | SA |
| 7 | `durability` | `fixedPoint` | SA |

### CraftBuildingInfo (49)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |
| 2 | `buildingObjectId` | `integer` | SA |
| 3 | `buildingName` | `text` | SA |

### HarvestFinished (61)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `userObjectId` | `integer` | SA |
| 3 | `harvestableObjectId` | `integer` | SA |
| 4 | `itemIndex` | `integer` | SA |
| 5 | `standardAmount` | `integer` | SA |
| 6 | `collectorBonusAmount` | `integer` | SA |
| 7 | `premiumBonusAmount` | `integer` | SA |
| 8 | `remainingCharges` | `integer` | SA |

### TakeSilver (62)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |
| 1 | `timestampTicks` | `long` | SA |
| 2 | `targetObjectId` | `integer` | SA |
| 3 | `silverBeforeTax` | `fixedPoint` | SA |
| 4 | `clusterTax` | `fixedPoint` | SA |
| 5 | `guildTax` | `fixedPoint` | SA |
| 6 | `alliancePenalty` | `fixedPoint` | SA |
| 7 | `isPremiumBonus` | `boolean` | SA |
| 8 | `multiplier` | `fixedPoint` | SA |

### ActionOnBuildingFinished (66)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `userObjectId` | `integer` | SA |
| 2 | `buildingObjectId` | `integer` | SA |
| 4 | `actionType` | `integer` | SA |

### ItemRerollQualityFinished (67)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 3 | `resultObjectIds` | `integerList` | SA |
| 4 | `sourceObjectIds` | `integerList` | SA |

### CraftItemFinished (71)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `userObjectId` | `integer` | SA |
| 1 | `buildingObjectId` | `integer` | SA |

### UpdateMoney (81)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 1 | `currentSilver` | `fixedPoint` | SA |

### UpdateFame (82)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 1 | `totalFame` | `fixedPoint` | SA |
| 2 | `gainedFame` | `fixedPoint` | SA |
| 3 | `zoneFame` | `fixedPoint` | SA |
| 4 | `multiplier` | `fixedPoint` | SA |
| 5 | `isPremiumBonus` | `boolean` | SA |
| 8 | `usedInsightBagItemIndex` | `integer` | SA |
| 10 | `satchelFame` | `fixedPoint` | SA |
| 17 | `bonusFactor` | `decimal` | SA |

### UpdateReSpecPoints (84)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `reSpecPoints` | `fixedPointList` | SA |
| 2 | `gainedReSpecPoints` | `fixedPoint` | SA |
| 3 | `paidSilver` | `fixedPoint` | SA |

### UpdateCurrency (85)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 2 | `cityFaction` | `integer` | SA |
| 3 | `gainedFactionCoins` | `fixedPoint` | SA |
| 4 | `factionRankPoints` | `fixedPoint` | SA |
| 6 | `factionRankPointsPopulationBonus` | `fixedPoint` | SA |
| 8 | `factionRankPointsPremiumBonus` | `fixedPoint` | SA |
| 9 | `totalFactionPoints` | `fixedPoint` | SA |

### UpdateFactionStanding (86)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `cityFaction` | `integer` | SA |
| 1 | `gainedFactionFlagPoints` | `fixedPoint` | SA |
| 2 | `premiumBonusFactionFlagPoints` | `fixedPoint` | SA |
| 3 | `totalFactionFlagPoints` | `fixedPoint` | SA |

### UpdateStanding (87)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `totalPoints` | `fixedPoint` | SA |
| 1 | `premiumBonus` | `fixedPoint` | SA |

### CharacterEquipmentChanged (90)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |
| 2 | `equipment` | `equipment` | SA |
| 7 | `spellIndexes` | `integerList` | SA |

### NewLoot (98)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |
| 3 | `lootBody` | `text` | SA |

### AttachItemContainer (99)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |
| 1 | `containerGuid` | `guid` | SA |
| 2 | `privateContainerGuid` | `guid` | SA |
| 3 | `slotObjectIds` | `integerList` | SA |

### NewMob (123)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |
| 1 | `mobIndex` | `integer` | SA |
| 11 | `moveSpeed` | `decimal` | SA |
| 13 | `hitPoints` | `decimal` | SA |
| 14 | `maxHitPoints` | `decimal` | SA |
| 17 | `energy` | `decimal` | SA |
| 18 | `maxEnergy` | `decimal` | SA |
| 19 | `energyRegeneration` | `decimal` | SA |

### KilledPlayer (163)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `killerObjectId` | `integer` | SA |
| 1 | `victimObjectId` | `integer` | SA |
| 2 | `victimName` | `text` | SA |

### Died (164)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 1 | `victimObjectId` | `integer` | SA |
| 2 | `victimName` | `text` | SA |
| 3 | `victimGuildName` | `text` | SA |
| 9 | `killerObjectId` | `integer` | SA |
| 10 | `killerName` | `text` | SA |
| 11 | `killerGuildName` | `text` | SA |
| 17 | `isLethal` | `boolean` | SA |

### KnockedDown (165)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `knockedDownObjectId` | `integer` | SA |
| 2 | `attackerObjectId` | `integer` | SA |
| 3 | `attackerName` | `text` | SA |
| 4 | `playerObjectId` | `integer` | SA |
| 5 | `playerName` | `text` | SA |

### InvitationPlayerTrade (175)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `partnerObjectId` | `integer` | SA |
| 1 | `partnerName` | `text` | SA |
| 2 | `partnerGuildName` | `text` | SA |
| 6 | `tradeId` | `integer` | SA |

### PlayerTradeCancel (177)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `tradeId` | `integer` | SA |

### PlayerTradeUpdate (178)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `tradeId` | `integer` | SA |
| 1 | `revision` | `integer` | SA |
| 2 | `localSilver` | `fixedPoint` | SA |
| 4 | `partnerSilver` | `fixedPoint` | SA |
| 8 | `localItemIndexes` | `integerList` | SA |
| 15 | `localItemQuantities` | `integerList` | SA |
| 18 | `partnerItemIndexes` | `integerList` | SA |
| 25 | `partnerItemQuantities` | `integerList` | SA |

### PlayerTradeFinished (179)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `tradeId` | `integer` | SA |

### PartyJoined (230)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 8 | `memberGuids` | `guidList` | SA |
| 9 | `memberNames` | `textList` | SA |

### PartyPlayerJoined (232)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 1 | `playerGuid` | `guid` | SA |
| 2 | `playerName` | `text` | SA |

### PartyPlayerLeft (234)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 1 | `playerGuid` | `guid` | SA |

### PartySilverGained (237)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `timestampTicks` | `long` | SA |
| 1 | `targetObjectId` | `integer` | SA |
| 2 | `silverAfterTax` | `fixedPoint` | SA |
| 3 | `silverBeforeTax` | `fixedPoint` | SA |

### RewardGranted (266)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 1 | `itemIndex` | `integer` | SA |
| 3 | `quantity` | `integer` | SA |

### InCombatStateUpdate (277)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |
| 1 | `isInActiveCombat` | `boolean` | SA |
| 2 | `isInPassiveCombat` | `boolean` | SA |

### OtherGrabbedLoot (278)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 1 | `lootedFromName` | `text` | SA |
| 2 | `looterName` | `text` | SA |
| 3 | `isSilver` | `boolean` | SA |
| 4 | `itemIndex` | `integer` | SA |
| 5 | `quantity` | `integer` | SA |

### TreasureChestUsingStart (279)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 2 | `playerName` | `text` | SA |

### NewExpeditionCheckPoint (315)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |
| 2 | `status` | `integer` | SA |

### NewRandomDungeonExit (324)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |
| 1 | `position` | `position` | SA |
| 3 | `uniqueName` | `text` | SA |
| 4 | `dungeonType` | `text` | SA |
| 9 | `level` | `integer` | SA |
| 10 | `isAlreadyEntered` | `boolean` | SA |

### NewLootChest (392)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |
| 3 | `uniqueName` | `text` | SA |
| 4 | `uniqueNameWithLocation` | `text` | SA |
| 21 | `rarity` | `integer` | SA |
| 23 | `staticDungeonRarity` | `integer` | SA |

### UpdateLootChest (393)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |
| 1 | `state` | `integer` | SA |
| 3 | `playerGuids` | `guidList` | SA |
| 5 o 4 | `secondaryPlayerGuids` | `guidList` | SA |
| 10 | `lootFactor` | `decimal` | SA |
| 13 | `rarity` | `integer` | SA |

### LootChestOpened (394)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |

### NewShrine (396)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |
| 3 | `uniqueName` | `text` | SA |
| 4 | `objectName` | `text` | SA |

### GuildVaultInfo (412)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |
| 1 | `locationId` | `text` | SA |
| 2 | `vaultGuids` | `guidList` | SA |
| 3 | `vaultNames` | `textList` | SA |
| 4 | `iconTags` | `textList` | SA |

### BankVaultInfo (413)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |
| 1 | `locationId` | `text` | SA |
| 2 | `vaultGuids` | `guidList` | SA |
| 3 | `vaultNames` | `textList` | SA |
| 4 | `iconTags` | `textList` | SA |
| 5 | `vaultColors` | `integerList` | SA |

### ReceivedGvgSeasonPoints (432)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 1 | `seasonPoints` | `integer` | SA |

### RedZoneWorldEvent (479)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `phaseEndTicks` | `long` | ADC |
| 1 | `phase` | `integer` | ADC |
| 2 | `provinces` | `textList` | ADC |

### MightAndFavorReceivedEvent (496)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 1 | `might` | `fixedPoint` | SA |
| 2 | `bonusMight` | `fixedPoint` | SA |
| 3 | `premiumMight` | `fixedPoint` | SA |
| 4 | `favor` | `fixedPoint` | SA |
| 5 | `bonusFavor` | `fixedPoint` | SA |
| 6 | `premiumFavor` | `fixedPoint` | SA |
| 7 | `totalFavor` | `fixedPoint` | SA |

### FestivitiesUpdate (518)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `kinds` | `integerList` | ADC |
| 1 | `categories` | `textList` | ADC |
| 2 | `uniqueNames` | `textList` | ADC |
| 3 | `startTicks` | `longList` | ADC |
| 4 | `endTicks` | `longList` | ADC |

### RerollItemTraitValueFinished (552)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `userObjectId` | `integer` | SA |
| 2 | `buildingObjectId` | `integer` | SA |
| 6 | `isProc` | `boolean` | SA |

### NewHellDungeonRoomShrineObject (643)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |
| 4 | `objectName` | `text` | SA |

## Peticiones

### GetGameServerByCluster (17)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `clusterId` | `text` | ADC |

### Move (22)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `timestampTicks` | `long` | SA |
| 1 | `position` | `position` | SA |
| 2 | `direction` | `decimal` | SA |
| 3 | `newPosition` | `position` | SA |
| 4 | `speed` | `decimal` | SA |

### InventoryMoveItem (30)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `containerSlot` | `integer` | SA |
| 1 | `containerGuid` | `guid` | SA |
| 3 | `inventorySlot` | `integer` | SA |
| 4 | `userInteractGuid` | `guid` | SA |

### InventoryMoveGivenItems (39)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `containerGuid` | `guid` | SA |
| 2 | `userInteractGuid` | `guid` | SA |
| 4 | `itemObjectIds` | `integerList` | SA |
| 5 | `quantities` | `integerList` | SA |

### ChangeCluster (41)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `targetObjectId` | `integer` | SA |

### RegisterToObject (45)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `buildingObjectId` | `integer` | SA |

### UnRegisterFromObject (46)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `buildingObjectId` | `integer` | SA |

### ActionOnBuildingStart (55)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `timestampTicks` | `long` | SA |
| 1 | `buildingObjectId` | `integer` | SA |
| 2 | `actionType` | `integer` | SA |
| 4 | `costs` | `integer` | SA |
| 5 | `itemObjectIds` | `integerList` | SA |
| 6 | `itemQuantities` | `integerList` | SA |
| 7 | `itemIndex` | `integer` | SA |
| 9 | `quantity` | `integer` | SA |
| 13 | `itemQualities` | `integerList` | SA |
| 17 | `awakenedWeaponSilverCosts` | `integer` | SA |

### AuctionGetOffers (81)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 1 | `category` | `text` | ADC |
| 2 | `subCategory` | `text` | ADC |
| 5 | `quality` | `text` | ADC |
| 6 | `enchantment` | `integer` | ADC |
| 8 | `itemIndexes` | `integerList` | ADC |
| 10 | `enchantmentLevel` | `text` | ADC |
| 12 | `maxResults` | `integer` | ADC |
| 14 | `isAscendingOrder` | `boolean` | ADC |

### AuctionBuyOffer (83)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |
| 1 | `amount` | `integer` | SA |
| 2 | `auctionId` | `integer` | SA |

### AuctionGetItemAverageStats (95)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 1 | `itemIndex` | `integer` | SA |
| 2 | `quality` | `integer` | SA |
| 3 | `timeRange` | `integer` | SA |
| 4 | `enchantment` | `integer` | ADC |
| 255 | `messageId` | `integer` | SA |

### GetGuildAccountLogs (159)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 1 | `tabId` | `integer` | SA |

### ExitEnterStart (237)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 1 | `targetObjectId` | `integer` | SA |

### RealEstateGetAuctionData (264)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `plotId` | `integer` | ADC |

### ClaimPaymentTransaction (297)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 1 | `isReSpecBoostActive` | `boolean` | SA |

### AuctionSellSpecificItemRequest (315)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |
| 1 | `auctionId` | `integer` | SA |
| 2 | `itemIndex` | `integer` | SA |
| 4 | `amount` | `integer` | SA |

### FishingStart (316)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `eventId` | `integer` | SA |
| 2 | `itemIndex` | `integer` | SA |

### FishingCatch (319)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `actionId` | `integer` | SA |

### FishingFinish (322)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 1 | `succeeded` | `boolean` | SA |

## Respuestas

### Join (2)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `objectId` | `integer` | SA |
| 1 | `guid` | `guid` | SA |
| 2 | `name` | `text` | SA |
| 8 | `clusterId` | `text` | SA |
| 27 | `currentFocusPoints` | `decimal` | SA |
| 28 | `maxFocusPoints` | `decimal` | SA |
| 33 | `silver` | `fixedPoint` | SA |
| 34 | `gold` | `fixedPoint` | SA |
| 37 | `learningPoints` | `fixedPoint` | SA |
| 41 | `reputation` | `decimal` | SA |
| 43 | `reSpecPoints` | `fixedPointList` | SA |
| 54 | `interactGuid` | `guid` | SA |
| 56 | `guildGuid` | `guid` | ADC |
| 58 | `guildName` | `text` | SA |
| 64 | `sourceExitPosition` | `position` | SA |
| 65 | `sourceClusterId` | `text` | SA |
| 66 | `staticDungeonSourceClusterId` | `text` | SA |
| 67 | `homeClusterId` | `text` | SA |
| 79 | `allianceName` | `text` | SA |
| 98 | `isReSpecActive` | `boolean` | SA |

### GetGameServerByCluster (17)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `clusterId` | `text` | ADC |

### ChangeCluster (41)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `clusterId` | `text` | SA |
| 1 | `worldMapDataType` | `text` | SA |
| 2 | `islandName` | `text` | SA |
| 3 | `dungeonInformation` | `integerList` | SA |

### AuctionGetOffers (81)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `marketOrders` | `textList` | SA |

### AuctionGetRequests (82)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `marketOrders` | `textList` | SA |

### AuctionBuyOffer (83)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `marketOrders` | `textList` | ADC |

### AuctionGetItemAverageStats (95)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `itemAmounts` | `integerList` | SA |
| 1 | `silverAmounts` | `fixedPointList` | SA |
| 2 | `timestampTicks` | `longList` | SA |
| 255 | `messageId` | `integer` | SA |

### GetCharacterEquipment (143)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `guid` | `guid` | SA |
| 1 | `equipment` | `equipment` | SA |
| 3 | `itemPower` | `decimal` | SA |

### GetGuildAccountLogs (159)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `playerNames` | `textList` | SA |
| 3 | `quantities` | `fixedPointList` | SA |
| 4 | `timestampTicks` | `longList` | SA |

### InviteToPlayerTrade (161)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `partnerObjectId` | `integer` | SA |
| 1 | `partnerName` | `text` | SA |
| 6 | `tradeId` | `integer` | SA |

### GetMailInfos (174)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `guid` | `guid` | SA |
| 3 | `mailIds` | `integerList` | SA |
| 6 | `locationIds` | `textList` | ADC |
| 7 | `subjects` | `textList` | SA |
| 11 | `mailTypes` | `textList` | SA |
| 12 | `timestampTicks` | `longList` | SA |

### ReadMail (176)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `mailId` | `integer` | SA |
| 1 | `content` | `text` | SA |

### GetClusterMapInfo (197)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `clusterId` | `text` | ADC |
| 17 | `buildingTypes` | `integerList` | ADC |
| 18 | `buildingCoordinates` | `integerGroups` | ADC |
| 20 | `buildingDurabilities` | `integerList` | ADC |
| 22 | `availableFood` | `integerList` | ADC |
| 23 | `rewards` | `integerList` | ADC |
| 24 | `availableSilver` | `integerList` | ADC |
| 25 | `ownerNames` | `textList` | ADC |
| 31 | `permissions` | `integerList` | ADC |
| 33 | `associateFees` | `integerList` | ADC |
| 34 | `publicFees` | `integerList` | ADC |

### PartyMakeLeader (231)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `playerName` | `text` | SA |

### GoldMarketBuyGold (244)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `goldAmount` | `fixedPoint` | SA |
| 2 o 1 | `totalPrice` | `fixedPoint` | SA |

### GoldMarketSellGold (245)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `goldAmount` | `fixedPoint` | SA |
| 2 o 1 | `totalPrice` | `fixedPoint` | SA |

### GoldMarketGetAverageInfo (250)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 0 | `goldPrices` | `integerList` | ADC |
| 1 | `timestampTicks` | `longList` | ADC |

### RealEstateGetAuctionData (264)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 1 | `highestBidderName` | `text` | ADC |
| 2 | `currentWinningBid` | `integer` | ADC |
| 3 | `auctionStartTicks` | `long` | ADC |
| 4 | `auctionEndTicks` | `long` | ADC |

### AuctionGetLoadoutOffers (458)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 1 | `marketOrderGroups` | `textGroups` | SA |
| 2 | `quantityGroups` | `integerGroups` | SA |

### AuctionBuyLoadoutOffer (459)

| Parámetro | Propiedad | Tipo | Fuente |
|---|---|---|---|
| 3 | `purchaseIds` | `integerList` | SA |
