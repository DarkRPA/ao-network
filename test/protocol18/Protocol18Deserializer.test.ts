import assert from "node:assert/strict";
import { test } from "node:test";
import { PhotonCustomValue } from "../../src/protocol18/PhotonValue.ts";
import type { PhotonValue } from "../../src/protocol18/PhotonValue.ts";
import { Protocol18Deserializer } from "../../src/protocol18/Protocol18Deserializer.ts";
import { Protocol18Type } from "../../src/protocol18/Protocol18Type.ts";
import { encodeInteger, encodeParameterTable, encodeText, encodeTextContent, encodeTextList } from "../support/protocol18Bytes.ts";

function deserializeValue(bytes: number[]): PhotonValue {
    const deserializer = new Protocol18Deserializer(Buffer.from(bytes));
    const value = deserializer.deserializeValue();
    deserializer.ensureFullyRead();
    return value;
}

function encodeDouble(value: number): number[] {
    const buffer = Buffer.alloc(8);
    buffer.writeDoubleLE(value);
    return [...buffer];
}

test("lee los valores simples", function readsScalarValues() {
    const cases: Array<[number[], PhotonValue]> = [
        [[Protocol18Type.Null], null],
        [[Protocol18Type.Boolean, 1], true],
        [[Protocol18Type.BooleanFalse], false],
        [[Protocol18Type.BooleanTrue], true],
        [[Protocol18Type.Byte, 200], 200],
        [[Protocol18Type.Short, 0xfe, 0xff], -2],
        [[Protocol18Type.Float, 0, 0, 0xc0, 0x3f], 1.5],
        [[Protocol18Type.Double, ...encodeDouble(-2.25)], -2.25],
        [[Protocol18Type.Int1, 9], 9],
        [[Protocol18Type.Int1Negative, 9], -9],
        [[Protocol18Type.Int2, 0, 1], 256],
        [[Protocol18Type.Int2Negative, 0, 1], -256],
        [[Protocol18Type.Long1, 7], 7n],
        [[Protocol18Type.Long1Negative, 7], -7n],
        [[Protocol18Type.Long2, 0, 1], 256n],
        [[Protocol18Type.Long2Negative, 0, 1], -256n],
        [[Protocol18Type.ShortZero], 0],
        [[Protocol18Type.IntZero], 0],
        [[Protocol18Type.LongZero], 0n],
        [[Protocol18Type.FloatZero], 0],
        [[Protocol18Type.DoubleZero], 0],
        [[Protocol18Type.ByteZero], 0],
        [encodeText("Ñandú"), "Ñandú"],
    ];
    for (const [bytes, expectedValue] of cases) {
        assert.deepEqual(deserializeValue(bytes), expectedValue);
    }
});

test("lee los enteros comprimidos en sus límites", function readsCompressedIntegerLimits() {
    assert.equal(deserializeValue([Protocol18Type.CompressedInt, 0xff, 0xff, 0xff, 0xff, 0x0f]), -2147483648);
    assert.equal(deserializeValue([Protocol18Type.CompressedInt, 0xfe, 0xff, 0xff, 0xff, 0x0f]), 2147483647);
    const allBitsSet = [0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0x01];
    assert.equal(deserializeValue([Protocol18Type.CompressedLong, ...allBitsSet]), -9223372036854775808n);
});

test("rechaza los enteros comprimidos demasiado grandes", function rejectsOversizedCompressedIntegers() {
    assert.throws(function readOversizedInteger() {
        deserializeValue([Protocol18Type.CompressedInt, 0xff, 0xff, 0xff, 0xff, 0x1f]);
    }, /too large/);
});

test("lee las listas con tipo", function readsTypedLists() {
    assert.deepEqual(deserializeValue([Protocol18Type.BooleanArray, 9, 0b00000101, 1]), [true, false, true, false, false, false, false, false, true]);
    assert.deepEqual(deserializeValue([Protocol18Type.ByteArray, 2, 1, 255]), [1, 255]);
    assert.deepEqual(deserializeValue([Protocol18Type.ShortArray, 2, 1, 0, 0xff, 0xff]), [1, -1]);
    assert.deepEqual(deserializeValue([Protocol18Type.FloatArray, 1, 0, 0, 0xc0, 0x3f]), [1.5]);
    assert.deepEqual(deserializeValue([Protocol18Type.DoubleArray, 1, ...encodeDouble(4.5)]), [4.5]);
    assert.deepEqual(deserializeValue(encodeTextList(["a", "bc"])), ["a", "bc"]);
    assert.deepEqual(deserializeValue([Protocol18Type.CompressedIntArray, 2, 2, 1]), [1, -1]);
    assert.deepEqual(deserializeValue([Protocol18Type.CompressedLongArray, 1, 2]), [1n]);
    assert.deepEqual(deserializeValue([Protocol18Type.HashtableArray, 1, 1, Protocol18Type.Int1, 1, Protocol18Type.Int1, 2]), [new Map([[1, 2]])]);
});

test("lee listas cuyos elementos indican su propio tipo", function readsSelfDescribedLists() {
    assert.deepEqual(deserializeValue([Protocol18Type.ObjectArray, 2, Protocol18Type.Int1, 5, ...encodeText("x")]), [5, "x"]);
    assert.deepEqual(deserializeValue([Protocol18Type.Array, 2, ...encodeTextList(["a"]), ...encodeTextList(["b"])]), [["a"], ["b"]]);
});

test("lee los valores personalizados conservando su tipo", function readsCustomValues() {
    assert.deepEqual(deserializeValue([Protocol18Type.Custom, 4, 2, 10, 11]), new PhotonCustomValue(4, [10, 11]));
    assert.deepEqual(deserializeValue([0x80 + 5, 1, 9]), new PhotonCustomValue(5, [9]));
    assert.deepEqual(deserializeValue([Protocol18Type.CustomTypeArray, 2, 6, 1, 1, 1, 2]), [new PhotonCustomValue(6, [1]), new PhotonCustomValue(6, [2])]);
});

test("lee los diccionarios", function readsDictionaries() {
    const typedDictionary = [Protocol18Type.Dictionary, Protocol18Type.Byte, Protocol18Type.String, 1, 3, ...encodeTextContent("z")];
    assert.deepEqual(deserializeValue(typedDictionary), new Map([[3, "z"]]));

    const untypedDictionary = [Protocol18Type.Dictionary, 0, 0, 1, Protocol18Type.Int1, 3, Protocol18Type.BooleanTrue];
    assert.deepEqual(deserializeValue(untypedDictionary), new Map([[3, true]]));

    const dictionaryOfLists = [Protocol18Type.Dictionary, Protocol18Type.Byte, Protocol18Type.Array, Protocol18Type.Byte, 1, 3, Protocol18Type.ByteArray, 1, 8];
    assert.deepEqual(deserializeValue(dictionaryOfLists), new Map([[3, [8]]]));

    const dictionaryList = [Protocol18Type.DictionaryArray, Protocol18Type.Byte, Protocol18Type.Byte, 2, 1, 1, 2, 1, 3, 4];
    assert.deepEqual(deserializeValue(dictionaryList), [new Map([[1, 2]]), new Map([[3, 4]])]);
});

test("error 6: rechaza de inmediato un diccionario con un tamaño imposible", function rejectsImpossibleDictionarySize() {
    const startTime = performance.now();
    assert.throws(function readMalformedDictionary() {
        deserializeValue([Protocol18Type.Dictionary, 29, 29, 0x80, 0xc2, 0xd7, 0x2f]);
    }, /Unable to read/);
    assert.ok(performance.now() - startTime < 200);
});

test("lee un evento", function readsEvent() {
    const bytes = [1, ...encodeParameterTable([{ key: 0, typedValue: encodeInteger(500) }, { key: 252, typedValue: encodeInteger(29) }])];
    const event = new Protocol18Deserializer(Buffer.from(bytes)).deserializeEvent();
    assert.deepEqual(event, { kind: "event", photonCode: 1, parameters: new Map([[0, 500], [252, 29]]) });
});

test("lee una respuesta con mensaje de texto", function readsOperationResponse() {
    const bytes = [1, 0xff, 0xff, ...encodeText("fallo"), ...encodeParameterTable([])];
    const response = new Protocol18Deserializer(Buffer.from(bytes)).deserializeOperationResponse();
    assert.deepEqual(response, { kind: "operationResponse", photonCode: 1, returnCode: -1, debugValue: "fallo", parameters: new Map() });
});

test("error 1: conserva la lista de textos que ocupa el lugar del mensaje", function keepsTextListInDebugSlot() {
    const withoutTable = new Protocol18Deserializer(Buffer.from([1, 0, 0, ...encodeTextList(["orden"])])).deserializeOperationResponse();
    assert.deepEqual(withoutTable.debugValue, ["orden"]);
    assert.equal(withoutTable.parameters.size, 0);

    const bytesWithTable = [1, 0, 0, ...encodeTextList(["orden"]), ...encodeParameterTable([{ key: 253, typedValue: encodeInteger(82) }])];
    const withTable = new Protocol18Deserializer(Buffer.from(bytesWithTable)).deserializeOperationResponse();
    assert.deepEqual(withTable.debugValue, ["orden"]);
    assert.equal(withTable.parameters.get(253), 82);
});

test("error 14: identifica el parámetro que falla con su tipo en hexadecimal", function reportsFailingParameter() {
    assert.throws(function readUnknownType() {
        new Protocol18Deserializer(Buffer.from([1, 1, 5, 22])).deserializeEvent();
    }, /parameter 5 \(type 0x16\)/);
});

test("error 14: el mensaje de error no crece con el anidamiento", function keepsErrorMessageShort() {
    const nestedBytes: number[] = [1, 1, 5];
    for (let depth = 0; depth < 1000; depth++) {
        nestedBytes.push(Protocol18Type.Array, 1);
    }
    try {
        new Protocol18Deserializer(Buffer.from(nestedBytes)).deserializeEvent();
        assert.fail("Debía fallar");
    } catch (error) {
        assert.ok(error instanceof Error);
        assert.ok(error.message.length < 200, error.message.slice(0, 300));
    }
});
