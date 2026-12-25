import assert from "node:assert/strict";
import { test } from "node:test";
import { Events } from "../../src/data/Events.ts";
import { Operations } from "../../src/data/Operations.ts";
import type { MessageDefinition } from "../../src/definitions/defineMessage.ts";
import { characterEvents } from "../../src/definitions/events/characterEvents.ts";
import { itemEvents } from "../../src/definitions/events/itemEvents.ts";
import { partyEvents } from "../../src/definitions/events/partyEvents.ts";
import { worldEvents } from "../../src/definitions/events/worldEvents.ts";
import { messageDefinitions } from "../../src/definitions/messageDefinitions.ts";

const RESERVED_KEYS = [252, 253];

test("ninguna definición repite un parámetro ni usa los reservados", function usesUniqueKeys() {
    for (const [kind, definitions] of Object.entries(messageDefinitions)) {
        for (const [code, definition] of Object.entries<MessageDefinition>(definitions)) {
            const usedKeys = new Set<number>();
            for (const [name, { key }] of Object.entries(definition)) {
                const description = `${kind} ${code}: ${name}`;
                assert.ok(!usedKeys.has(key), `${description} repite el parámetro ${key}`);
                assert.ok(!RESERVED_KEYS.includes(key), `${description} usa un parámetro reservado`);
                assert.ok(key >= 0 && key <= 255, `${description} está fuera de rango`);
                usedKeys.add(key);
            }
        }
    }
});

test("todas las definiciones corresponden a un código existente", function usesKnownCodes() {
    const eventCodes = new Set<number>(Object.values(Events));
    const operationCodes = new Set<number>(Object.values(Operations));
    for (const code of Object.keys(messageDefinitions.event)) {
        assert.ok(eventCodes.has(Number(code)));
    }
    for (const definitions of [messageDefinitions.operationRequest, messageDefinitions.operationResponse]) {
        for (const code of Object.keys(definitions)) {
            assert.ok(operationCodes.has(Number(code)));
        }
    }
});

test("ningún evento está definido en dos grupos", function definesEachEventOnce() {
    let definitionCount = 0;
    for (const group of [characterEvents, itemEvents, partyEvents, worldEvents]) {
        definitionCount += Object.keys(group).length;
    }
    assert.equal(definitionCount, Object.keys(messageDefinitions.event).length);
});
