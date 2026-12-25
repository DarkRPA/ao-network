/** Coordenadas dentro de un mapa. */
export interface MapPosition {
    readonly x: number;
    readonly y: number;
}

/** Identificador numérico del objeto que ocupa cada hueco del equipamiento. */
export interface CharacterEquipment {
    readonly mainHand: number;
    readonly offHand: number;
    readonly head: number;
    readonly chest: number;
    readonly shoes: number;
    readonly bag: number;
    readonly cape: number;
    readonly mount: number;
    readonly potion: number;
    readonly food: number;
}

/**
 * Tipos en los que se entregan las propiedades. El protocolo envía un mismo dato con
 * distintos tamaños según su valor, así que cada tipo acepta todas sus variantes.
 */
export interface PropertyTypeMap {
    readonly boolean: boolean;
    readonly integer: number;
    /** Entero de 64 bits. Se usa para los instantes en ticks de .NET, que no caben en un `number`. */
    readonly long: bigint;
    readonly decimal: number;
    /** Cantidad que Albion envía multiplicada por 10.000, como la plata o la fama. Se entrega ya dividida. */
    readonly fixedPoint: number;
    readonly text: string;
    /** Identificador único, en el formato habitual `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`. */
    readonly guid: string;
    readonly position: MapPosition;
    readonly equipment: CharacterEquipment;
    readonly integerList: readonly number[];
    readonly longList: readonly bigint[];
    readonly decimalList: readonly number[];
    readonly fixedPointList: readonly number[];
    readonly textList: readonly string[];
    readonly guidList: readonly string[];
    readonly integerGroups: ReadonlyArray<readonly number[]>;
    readonly textGroups: ReadonlyArray<readonly string[]>;
}

export type PropertyType = keyof PropertyTypeMap;
export type PropertyValue = PropertyTypeMap[PropertyType];
