import { Events } from "./Events.ts";
import { Operations } from "./Operations.ts";

const eventNames = groupNamesByCode(Events);
const operationNames = groupNamesByCode(Operations);

/** Nombre de un evento, o `undefined` si el código no se conoce. */
export function findEventName(code: number): string | undefined {
    return eventNames.get(code);
}

/** Nombre de una operación, o `undefined` si el código no se conoce. */
export function findOperationName(code: number): string | undefined {
    return operationNames.get(code);
}

function groupNamesByCode(codesByName: Readonly<Record<string, number>>): ReadonlyMap<number, string> {
    const namesByCode = new Map<number, string>();
    for (const [name, code] of Object.entries(codesByName)) {
        namesByCode.set(code, name);
    }
    return namesByCode;
}
