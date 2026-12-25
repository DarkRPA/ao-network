import type { MessageDefinition, PropertiesOf, UntypedProperties } from "./defineMessage.ts";
import { characterEvents } from "./events/characterEvents.ts";
import { itemEvents } from "./events/itemEvents.ts";
import { partyEvents } from "./events/partyEvents.ts";
import { worldEvents } from "./events/worldEvents.ts";
import { requestDefinitions } from "./operations/requestDefinitions.ts";
import { responseDefinitions } from "./operations/responseDefinitions.ts";

/** Propiedades conocidas de los eventos del servidor. */
const eventDefinitions = { ...characterEvents, ...itemEvents, ...partyEvents, ...worldEvents } as const;

/** Definiciones conocidas de cada clase de mensaje, agrupadas por código. */
export const messageDefinitions = {
    event: eventDefinitions,
    operationRequest: requestDefinitions,
    operationResponse: responseDefinitions,
} as const;

export type MessageKind = keyof typeof messageDefinitions;

/**
 * Propiedades con nombre de un mensaje según su clase y su código.
 * Si el código no se conoce al compilar, se pueden consultar por nombre sin un tipo concreto.
 */
export type KnownProperties<Kind extends MessageKind, Code extends number> = number extends Code
    ? UntypedProperties
    : Code extends keyof (typeof messageDefinitions)[Kind]
      ? (typeof messageDefinitions)[Kind][Code] extends infer Definition extends MessageDefinition
          ? PropertiesOf<Definition>
          : never
      : UntypedProperties;

/** Busca la definición de un mensaje, si se conocen sus propiedades. */
export function findMessageDefinition(kind: MessageKind, code: number): MessageDefinition | undefined {
    const definitionsByCode: Readonly<Record<number, MessageDefinition>> = messageDefinitions[kind];
    return definitionsByCode[code];
}
