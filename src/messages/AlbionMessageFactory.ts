import { findEventName, findOperationName } from "../data/codeNames.ts";
import { Operations } from "../data/Operations.ts";
import type { MessageDefinition, UntypedProperties } from "../definitions/defineMessage.ts";
import { findMessageDefinition } from "../definitions/messageDefinitions.ts";
import { getCandidateKeys, readInteger, readProperty } from "../definitions/PropertyReader.ts";
import type { PropertyValue } from "../definitions/PropertyTypes.ts";
import type { PhotonMessage, PhotonOperationResponse, PhotonParameters, PhotonValue } from "../protocol18/PhotonValue.ts";
import type { AlbionMessage } from "./AlbionMessage.ts";

/** Parámetro en el que viaja el código de cada clase de mensaje. */
const CODE_KEYS = {
    event: 252,
    operationRequest: 253,
    operationResponse: 253,
} as const;

const MARKET_ORDERS_KEY = 0;

/** Valor de `photonCode` que usan casi todos los mensajes, sin relación con el código de Albion. */
const GENERIC_PHOTON_CODE = 1;

/** Convierte un mensaje de Photon en uno de Albion: averigua su código y pone nombre a sus propiedades. */
export function createAlbionMessage(message: PhotonMessage): AlbionMessage {
    const code = resolveCode(message);
    const parameters = message.kind === "operationResponse" ? includeMarketOrders(message) : message.parameters;
    const definition = code === undefined ? undefined : findMessageDefinition(message.kind, code);
    const content = {
        code,
        name: code === undefined ? undefined : findName(message, code),
        photonCode: message.photonCode,
        parameters,
        properties: readProperties(definition ?? {}, parameters),
        unnamedParameters: selectUnnamedParameters(definition ?? {}, CODE_KEYS[message.kind], parameters),
    };
    if (message.kind === "operationResponse") {
        const debugMessage = typeof message.debugValue === "string" ? message.debugValue : undefined;
        return { kind: message.kind, ...content, returnCode: message.returnCode, debugMessage };
    }
    return { kind: message.kind, ...content };
}

/**
 * Averigua el código de Albion. Si falta su parámetro, una lista de órdenes de mercado se
 * considera una consulta de ofertas y, en otro caso, sirve el código de Photon si no es el genérico.
 */
function resolveCode(message: PhotonMessage): number | undefined {
    const code = readInteger(message.parameters.get(CODE_KEYS[message.kind]) ?? null);
    if (code !== undefined) {
        return code;
    }
    if (message.kind === "operationResponse" && isTextList(message.debugValue)) {
        return Operations.AuctionGetOffers;
    }
    return message.photonCode === GENERIC_PHOTON_CODE ? undefined : message.photonCode;
}

function findName(message: PhotonMessage, code: number): string | undefined {
    return message.kind === "event" ? findEventName(code) : findOperationName(code);
}

/** Coloca en su parámetro habitual las órdenes que llegan en el lugar del mensaje de depuración. */
function includeMarketOrders(message: PhotonOperationResponse): PhotonParameters {
    if (!isTextList(message.debugValue) || message.parameters.has(MARKET_ORDERS_KEY)) {
        return message.parameters;
    }
    return new Map([[MARKET_ORDERS_KEY, message.debugValue], ...message.parameters]);
}

function isTextList(value: PhotonValue): boolean {
    if (!Array.isArray(value)) {
        return false;
    }
    for (const element of value) {
        if (typeof element !== "string") {
            return false;
        }
    }
    return true;
}

function readProperties(definition: MessageDefinition, parameters: PhotonParameters): UntypedProperties {
    const properties: Record<string, PropertyValue | undefined> = {};
    for (const [name, propertyDefinition] of Object.entries(definition)) {
        properties[name] = readProperty(parameters, propertyDefinition);
    }
    return properties;
}

function selectUnnamedParameters(definition: MessageDefinition, codeKey: number, parameters: PhotonParameters): PhotonParameters {
    const unnamedParameters = new Map(parameters);
    unnamedParameters.delete(codeKey);
    for (const propertyDefinition of Object.values(definition)) {
        for (const key of getCandidateKeys(parameters, propertyDefinition)) {
            unnamedParameters.delete(key);
        }
    }
    return unnamedParameters;
}
