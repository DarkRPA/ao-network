import type { PropertyType, PropertyTypeMap, PropertyValue } from "./PropertyTypes.ts";

/** Indica en qué parámetro viaja una propiedad y cómo se interpreta. */
export interface PropertyDefinition {
    readonly key: number;
    readonly type: PropertyType;
    /** Otros parámetros en los que puede venir, si el principal falta o no encaja con el tipo. */
    readonly alternativeKeys?: readonly number[];
    /** Parámetro que sustituye al principal cuando otro contiene un texto y desplaza a los siguientes. */
    readonly shiftedKey?: ShiftedKey;
}

export interface ShiftedKey {
    readonly key: number;
    readonly whenTextAt: number;
}

/** Propiedades conocidas de un mensaje, identificadas por su nombre. */
export type MessageDefinition = Readonly<Record<string, PropertyDefinition>>;

/**
 * Propiedades de un mensaje con el tipo que indica su definición.
 * Todas pueden faltar, porque el servidor omite parámetros con frecuencia.
 */
export type PropertiesOf<Definition extends MessageDefinition> = {
    readonly [Name in keyof Definition]: PropertyTypeMap[Definition[Name]["type"]] | undefined;
};

/** Propiedades de un mensaje cuyo código no se conoce al compilar. */
export type UntypedProperties = Readonly<Record<string, PropertyValue | undefined>>;

/** Declara las propiedades de un mensaje conservando sus nombres y tipos exactos. */
export function defineMessage<const Definition extends MessageDefinition>(definition: Definition): Definition {
    return definition;
}
