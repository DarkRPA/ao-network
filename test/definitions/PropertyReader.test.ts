import assert from "node:assert/strict";
import { test } from "node:test";
import { readProperty } from "../../src/definitions/PropertyReader.ts";
import type { PropertyType, PropertyValue } from "../../src/definitions/PropertyTypes.ts";
import type { PhotonValue } from "../../src/protocol18/PhotonValue.ts";

const GUID_BYTES = [0x33, 0x22, 0x11, 0x00, 0x55, 0x44, 0x77, 0x66, 0x88, 0x99, 0xaa, 0xbb, 0xcc, 0xdd, 0xee, 0xff];
const GUID_TEXT = "00112233-4455-6677-8899-aabbccddeeff";
const EQUIPMENT_INDEXES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const EQUIPMENT = { mainHand: 1, offHand: 2, head: 3, chest: 4, shoes: 5, bag: 6, cape: 7, mount: 8, potion: 9, food: 10 };

function readAs(type: PropertyType, value: PhotonValue): PropertyValue | undefined {
    return readProperty(new Map([[0, value]]), { key: 0, type });
}

test("convierte los valores válidos de cada tipo", function readsValidValues() {
    const cases: Array<[PropertyType, PhotonValue, PropertyValue]> = [
        ["boolean", true, true],
        ["integer", 5, 5],
        ["integer", 5n, 5],
        ["long", 639075060010075967n, 639075060010075967n],
        ["long", 0, 0n],
        ["decimal", 1.5, 1.5],
        ["decimal", 2n, 2],
        ["fixedPoint", 15000n, 1.5],
        ["text", "", ""],
        ["guid", GUID_BYTES, GUID_TEXT],
        ["position", [1.5, -2], { x: 1.5, y: -2 }],
        ["equipment", EQUIPMENT_INDEXES, EQUIPMENT],
        ["integerList", [1, 2n], [1, 2]],
        ["integerList", 7, [7]],
        ["longList", [1, 2n], [1n, 2n]],
        ["decimalList", [0.5, 1], [0.5, 1]],
        ["fixedPointList", [10000, 5000n], [1, 0.5]],
        ["textList", ["a", "b"], ["a", "b"]],
        ["guidList", [GUID_BYTES, GUID_BYTES], [GUID_TEXT, GUID_TEXT]],
        ["guidList", [...GUID_BYTES, ...GUID_BYTES], [GUID_TEXT, GUID_TEXT]],
        ["guidList", [], []],
        ["integerGroups", [[1], [2, 3]], [[1], [2, 3]]],
        ["textGroups", [["a"], []], [["a"], []]],
    ];
    for (const [type, value, expectedProperty] of cases) {
        assert.deepEqual(readAs(type, value), expectedProperty, type);
    }
});

test("devuelve undefined si el valor no encaja con el tipo", function rejectsIncompatibleValues() {
    const cases: Array<[PropertyType, PhotonValue]> = [
        ["boolean", 1], ["integer", 1.5], ["integer", 2n ** 60n], ["integer", "5"], ["long", 1.5], ["decimal", "1"],
        ["fixedPoint", null], ["text", 5], ["guid", [1, 2]], ["guid", new Array<number>(16).fill(300)], ["position", [1]],
        ["equipment", [1, 2]], ["integerList", ["a"]], ["longList", "a"], ["decimalList", [true]], ["fixedPointList", [1.5]],
        ["textList", ["a", 1]], ["textList", "a"], ["guidList", [1, 2, 3]], ["integerGroups", [["a"]]], ["textGroups", ["a"]],
    ];
    for (const [type, value] of cases) {
        assert.equal(readAs(type, value), undefined, type);
    }
});

test("devuelve undefined si falta el parámetro", function handlesMissingParameter() {
    assert.equal(readProperty(new Map(), { key: 0, type: "integer" }), undefined);
});

test("recurre a los parámetros alternativos si falta el principal", function usesAlternativeKeys() {
    const definition = { key: 5, type: "integer", alternativeKeys: [4] } as const;
    assert.equal(readProperty(new Map([[4, 1], [5, 2]]), definition), 2);
    assert.equal(readProperty(new Map([[4, 1]]), definition), 1);
});

test("usa el parámetro desplazado solo si hay un texto en la posición indicada", function usesShiftedKey() {
    const definition = { key: 7, type: "integer", shiftedKey: { key: 8, whenTextAt: 6 } } as const;
    assert.equal(readProperty(new Map<number, PhotonValue>([[6, 3], [7, 90], [8, 1]]), definition), 90);
    assert.equal(readProperty(new Map<number, PhotonValue>([[6, "Artesano"], [7, 3], [8, 90]]), definition), 90);
    assert.equal(readProperty(new Map<number, PhotonValue>([[6, "Artesano"], [7, 3]]), definition), undefined);
});
