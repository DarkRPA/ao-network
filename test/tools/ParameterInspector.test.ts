import assert from "node:assert/strict";
import { test } from "node:test";
import { Events } from "../../src/data/Events.ts";
import { createAlbionMessage } from "../../src/messages/AlbionMessageFactory.ts";
import type { PhotonValue } from "../../src/protocol18/PhotonValue.ts";
import { ParameterInspector } from "../../tools/ParameterInspector.ts";

function recordNewCharacter(inspector: ParameterInspector, parameters: Array<[number, PhotonValue]>): void {
    const allParameters = new Map<number, PhotonValue>([...parameters, [252, Events.NewCharacter]]);
    inspector.recordMessage(createAlbionMessage({ kind: "event", photonCode: 1, parameters: allParameters }));
}

test("agrupa los parámetros sin nombre con sus tipos y ejemplos", function reportsUnnamedParameters() {
    const inspector = new ParameterInspector();
    recordNewCharacter(inspector, [[1, "Jugador"], [30, 5n], [31, ["a|b"]]]);
    recordNewCharacter(inspector, [[1, "Otro"], [30, 1.5]]);
    const report = inspector.createReport();
    assert.match(report, /## event: NewCharacter \(\d+\)\n\nRecibido 2 veces\./);
    assert.ok(report.includes("| 30 | 2 | entero largo, decimal | `\"5\"` · `1.5` |"));
    assert.ok(report.includes("| 31 | 1 | lista de texto | `[\"a\\|b\"]` |"));
    assert.ok(!report.includes("Jugador"));
});

test("señala las propiedades que no encajan con su definición", function reportsIncompatibleProperties() {
    const inspector = new ParameterInspector();
    recordNewCharacter(inspector, [[1, 99], [8, null]]);
    const report = inspector.createReport();
    assert.ok(report.includes("| 1 name | 1 | entero | `99` |"));
    assert.ok(!report.includes("guildName"));
});
