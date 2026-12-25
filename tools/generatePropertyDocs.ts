import { writeFileSync } from "node:fs";
import { findEventName, findOperationName } from "../src/data/codeNames.ts";
import type { MessageDefinition, PropertyDefinition } from "../src/definitions/defineMessage.ts";
import { messageDefinitions } from "../src/definitions/messageDefinitions.ts";
import type { MessageKind } from "../src/definitions/messageDefinitions.ts";

const OUTPUT_FILE = new URL("../docs/propiedades-conocidas.md", import.meta.url);

const KIND_TITLES: Readonly<Record<MessageKind, string>> = {
    event: "Eventos",
    operationRequest: "Peticiones",
    operationResponse: "Respuestas",
};

const STATISTICS_ANALYSIS = "SA";
const ALBION_DATA_CLIENT = "ADC";

/** Mensajes, o propiedades sueltas, cuyo nombre procede solo de albiondata-client. */
const ALBION_DATA_CLIENT_ENTRIES = new Set([
    "event.FestivitiesUpdate",
    "event.RedZoneWorldEvent",
    "operationRequest.AuctionGetOffers",
    "operationRequest.AuctionGetItemAverageStats.enchantment",
    "operationRequest.GetGameServerByCluster",
    "operationRequest.RealEstateGetAuctionData",
    "operationResponse.AuctionBuyOffer",
    "operationResponse.GetClusterMapInfo",
    "operationResponse.GetGameServerByCluster",
    "operationResponse.GetMailInfos.locationIds",
    "operationResponse.GoldMarketGetAverageInfo",
    "operationResponse.Join.guildGuid",
    "operationResponse.RealEstateGetAuctionData",
]);

const INTRODUCTION = `# Propiedades conocidas

> Generado con \`npm run docs:properties\` a partir de \`src/definitions/\`. No lo edites a mano.

Por la red solo viajan números. Estos nombres los ha deducido la comunidad, así que pueden fallar o cambiar con un parche del juego.

- **Estado:** ninguna propiedad se ha confirmado todavía con tráfico real desde esta librería.
- **Fuente:** \`SA\` es StatisticsAnalysis y \`ADC\` es albiondata-client. Consulta [los créditos](creditos.md).
- **Parámetro:** \`5 o 4\` indica que se usa el segundo si falta el primero. \`7 (8 si el 6 es texto)\` indica que la propiedad se desplaza.
- **Conflicto sin resolver:** en la respuesta \`GetMailInfos\`, ADC interpreta el parámetro 10 como tipo de orden y el 11 como caducidad. Aquí se sigue a SA.
`;

function describeParameter({ key, alternativeKeys = [], shiftedKey }: PropertyDefinition): string {
    if (shiftedKey !== undefined) {
        return `${key} (${shiftedKey.key} si el ${shiftedKey.whenTextAt} es texto)`;
    }
    return [key, ...alternativeKeys].join(" o ");
}

function describeSource(messagePath: string, propertyName: string): string {
    const isFromAlbionDataClient = ALBION_DATA_CLIENT_ENTRIES.has(messagePath) || ALBION_DATA_CLIENT_ENTRIES.has(`${messagePath}.${propertyName}`);
    return isFromAlbionDataClient ? ALBION_DATA_CLIENT : STATISTICS_ANALYSIS;
}

function describeMessage(kind: MessageKind, code: number, definition: MessageDefinition): string {
    const name = kind === "event" ? findEventName(code) : findOperationName(code);
    const lines = [`### ${name} (${code})`, "", "| Parámetro | Propiedad | Tipo | Fuente |", "|---|---|---|---|"];
    for (const [propertyName, property] of Object.entries(definition)) {
        const source = describeSource(`${kind}.${name}`, propertyName);
        lines.push(`| ${describeParameter(property)} | \`${propertyName}\` | \`${property.type}\` | ${source} |`);
    }
    return lines.join("\n");
}

function describeKind(kind: MessageKind): string {
    const sections = [`## ${KIND_TITLES[kind]}`];
    for (const [code, definition] of Object.entries<MessageDefinition>(messageDefinitions[kind])) {
        sections.push(describeMessage(kind, Number(code), definition));
    }
    return sections.join("\n\n");
}

const documentSections = [INTRODUCTION.trimEnd(), describeKind("event"), describeKind("operationRequest"), describeKind("operationResponse")];
writeFileSync(OUTPUT_FILE, `${documentSections.join("\n\n")}\n`);
