import type { PhotonParameters, PhotonValue } from "../protocol18/PhotonValue.ts";
import type { PropertyDefinition } from "./defineMessage.ts";
import type { CharacterEquipment, MapPosition, PropertyType, PropertyTypeMap, PropertyValue } from "./PropertyTypes.ts";

const FIXED_POINT_FACTOR = 10000;
const GUID_LENGTH = 16;
const EQUIPMENT_SLOT_COUNT = 10;

/** Convierte un valor de Photon, o devuelve `undefined` si no corresponde al tipo esperado. */
interface ValueReader<Value> {
    (value: PhotonValue): Value | undefined;
}

type ValueReaders = { readonly [Type in PropertyType]: ValueReader<PropertyTypeMap[Type]> };

const valueReaders: ValueReaders = {
    boolean: readBoolean,
    integer: readInteger,
    long: readLong,
    decimal: readDecimal,
    fixedPoint: readFixedPoint,
    text: readText,
    guid: readGuid,
    position: readPosition,
    equipment: readEquipment,
    integerList: readIntegerList,
    longList: readLongList,
    decimalList: readDecimalList,
    fixedPointList: readFixedPointList,
    textList: readTextList,
    guidList: readGuidList,
    integerGroups: readIntegerGroups,
    textGroups: readTextGroups,
};

/**
 * Busca una propiedad en los parámetros de un mensaje y la convierte a su tipo.
 * @returns El valor, o `undefined` si falta o no tiene el formato esperado
 */
export function readProperty(parameters: PhotonParameters, definition: PropertyDefinition): PropertyValue | undefined {
    for (const key of getCandidateKeys(parameters, definition)) {
        const value = parameters.get(key);
        const property = value === undefined ? undefined : valueReaders[definition.type](value);
        if (property !== undefined) {
            return property;
        }
    }
    return undefined;
}

/** Parámetros en los que puede venir una propiedad, en orden de preferencia. */
export function getCandidateKeys(parameters: PhotonParameters, definition: PropertyDefinition): number[] {
    const { shiftedKey, alternativeKeys = [] } = definition;
    const isShifted = shiftedKey !== undefined && typeof parameters.get(shiftedKey.whenTextAt) === "string";
    return isShifted ? [shiftedKey.key] : [definition.key, ...alternativeKeys];
}

/** Lee un entero que quepa en un `number` sin perder precisión. */
export function readInteger(value: PhotonValue): number | undefined {
    const isNumeric = typeof value === "number" || typeof value === "bigint";
    const integer = isNumeric ? Number(value) : undefined;
    return Number.isSafeInteger(integer) ? integer : undefined;
}

function readBoolean(value: PhotonValue): boolean | undefined {
    return typeof value === "boolean" ? value : undefined;
}

function readLong(value: PhotonValue): bigint | undefined {
    if (typeof value === "bigint") {
        return value;
    }
    const integer = readInteger(value);
    return integer === undefined ? undefined : BigInt(integer);
}

function readDecimal(value: PhotonValue): number | undefined {
    return typeof value === "number" ? value : readInteger(value);
}

function readFixedPoint(value: PhotonValue): number | undefined {
    const integer = readInteger(value);
    return integer === undefined ? undefined : integer / FIXED_POINT_FACTOR;
}

function readText(value: PhotonValue): string | undefined {
    return typeof value === "string" ? value : undefined;
}

function isList(value: PhotonValue): value is readonly PhotonValue[] {
    return Array.isArray(value);
}

/** Convierte todos los elementos de una lista. Si alguno no encaja, la lista entera se rechaza. */
function readList<Value>(value: PhotonValue, readElement: ValueReader<Value>): Value[] | undefined {
    if (!isList(value)) {
        return undefined;
    }
    const elements: Value[] = [];
    for (const item of value) {
        const element = readElement(item);
        if (element === undefined) {
            return undefined;
        }
        elements.push(element);
    }
    return elements;
}

/** Albion envía a veces las listas numéricas de un solo elemento como un número suelto. */
function readNumericList<Value>(value: PhotonValue, readElement: ValueReader<Value>): Value[] | undefined {
    const singleElement = readElement(value);
    return singleElement === undefined ? readList(value, readElement) : [singleElement];
}

function readIntegerList(value: PhotonValue): number[] | undefined {
    return readNumericList(value, readInteger);
}

function readLongList(value: PhotonValue): bigint[] | undefined {
    return readNumericList(value, readLong);
}

function readDecimalList(value: PhotonValue): number[] | undefined {
    return readNumericList(value, readDecimal);
}

function readFixedPointList(value: PhotonValue): number[] | undefined {
    return readNumericList(value, readFixedPoint);
}

function readTextList(value: PhotonValue): string[] | undefined {
    return readList(value, readText);
}

function readIntegerGroups(value: PhotonValue): number[][] | undefined {
    return readList(value, readIntegerList);
}

function readTextGroups(value: PhotonValue): string[][] | undefined {
    return readList(value, readTextList);
}

function readPosition(value: PhotonValue): MapPosition | undefined {
    const [x, y] = readDecimalList(value) ?? [];
    return x === undefined || y === undefined ? undefined : { x, y };
}

function readEquipment(value: PhotonValue): CharacterEquipment | undefined {
    const itemIndexes = readIntegerList(value);
    if (itemIndexes === undefined || itemIndexes.length < EQUIPMENT_SLOT_COUNT) {
        return undefined;
    }
    const [mainHand = 0, offHand = 0, head = 0, chest = 0, shoes = 0, bag = 0, cape = 0, mount = 0, potion = 0, food = 0] = itemIndexes;
    return { mainHand, offHand, head, chest, shoes, bag, cape, mount, potion, food };
}

/** Lee una lista de bytes, comprobando que cada elemento esté entre 0 y 255. */
function readByteList(value: PhotonValue): Buffer | undefined {
    const integers = readList(value, readInteger);
    if (integers === undefined) {
        return undefined;
    }
    for (const integer of integers) {
        if (integer < 0 || integer > 255) {
            return undefined;
        }
    }
    return Buffer.from(integers);
}

function readGuid(value: PhotonValue): string | undefined {
    const bytes = readByteList(value);
    return bytes?.length === GUID_LENGTH ? formatGuid(bytes) : undefined;
}

/** Los identificadores pueden venir en listas separadas o seguidos en una sola lista de bytes. */
function readGuidList(value: PhotonValue): string[] | undefined {
    const bytes = readByteList(value);
    if (bytes === undefined) {
        return readList(value, readGuid);
    }
    if (bytes.length % GUID_LENGTH !== 0) {
        return undefined;
    }
    const guids: string[] = [];
    for (let start = 0; start < bytes.length; start += GUID_LENGTH) {
        guids.push(formatGuid(bytes.subarray(start, start + GUID_LENGTH)));
    }
    return guids;
}

/** El servidor usa el formato de .NET, que invierte los bytes de los tres primeros grupos. */
function formatGuid(bytes: Buffer): string {
    const groups = [
        Buffer.from(bytes.subarray(0, 4)).reverse(),
        Buffer.from(bytes.subarray(4, 6)).reverse(),
        Buffer.from(bytes.subarray(6, 8)).reverse(),
        bytes.subarray(8, 10),
        bytes.subarray(10, 16),
    ];
    const groupsInHexadecimal: string[] = [];
    for (const group of groups) {
        groupsInHexadecimal.push(group.toString("hex"));
    }
    return groupsInHexadecimal.join("-");
}
