import assert from "node:assert/strict";
import { test } from "node:test";
import { PhotonPacketParser } from "../../src/photon/PhotonPacketParser.ts";
import type { PhotonMessageListener } from "../../src/photon/PhotonPacketParser.ts";
import type { PhotonMessage } from "../../src/protocol18/PhotonValue.ts";
import { Protocol18Type } from "../../src/protocol18/Protocol18Type.ts";
import { ManualClock } from "../support/ManualClock.ts";
import {
    buildCommand, buildEventMessage, buildFragmentCommand, buildMessage, buildPacket, buildPacketWithCrc,
    buildReliableCommand, buildRequestMessage, buildResponseMessage, buildUnreliableCommand, splitIntoFragments,
} from "../support/photonPackets.ts";
import { encodeByteList, encodeInteger, encodeText } from "../support/protocol18Bytes.ts";

const CONNECTION = "10.0.0.1:5056>10.0.0.2:40000";

class RecordingListener implements PhotonMessageListener {
    public readonly messages: PhotonMessage[] = [];
    public readonly errors: unknown[] = [];
    public encryptedMessageCount = 0;

    public handleMessage(message: PhotonMessage): void {
        this.messages.push(message);
    }

    public handleEncryptedMessage(): void {
        this.encryptedMessageCount++;
    }

    public handleDecodingError(error: unknown): void {
        this.errors.push(error);
    }

    /** Valor del parámetro 0 de cada mensaje recibido. */
    public getFirstParameters(): unknown[] {
        const values: unknown[] = [];
        for (const message of this.messages) {
            values.push(message.parameters.get(0));
        }
        return values;
    }
}

function createParser(): { parser: PhotonPacketParser; listener: RecordingListener; clock: ManualClock } {
    const listener = new RecordingListener();
    const clock = new ManualClock();
    return { parser: new PhotonPacketParser(listener, clock), listener, clock };
}

function buildNumberedEvent(value: number): Buffer {
    return buildEventMessage([{ key: 0, typedValue: encodeInteger(value) }]);
}

function buildLongEvent(byteCount: number): Buffer {
    return buildEventMessage([{ key: 0, typedValue: encodeByteList(new Array<number>(byteCount).fill(7)) }]);
}

test("entrega peticiones, respuestas y eventos en orden", function deliversEveryMessageKind() {
    const { parser, listener } = createParser();
    parser.parse(buildPacket([
        buildReliableCommand(buildRequestMessage([]), 1),
        buildReliableCommand(buildResponseMessage([Protocol18Type.Null], []), 2),
        buildUnreliableCommand(buildNumberedEvent(5), 3),
    ]), CONNECTION);
    assert.deepEqual([listener.messages[0]?.kind, listener.messages[1]?.kind, listener.messages[2]?.kind], ["operationRequest", "operationResponse", "event"]);
    assert.deepEqual(listener.errors, []);
});

test("entrega mensajes distintos aunque repitan el número de secuencia", function keepsDifferentMessagesWithSameSequence() {
    const { parser, listener } = createParser();
    parser.parse(buildPacket([buildReliableCommand(buildNumberedEvent(5), 0), buildReliableCommand(buildNumberedEvent(6), 0)]), CONNECTION);
    assert.equal(listener.messages.length, 2);
});

test("error 5: descarta un comando fiable retransmitido", function ignoresRetransmissions() {
    const { parser, listener, clock } = createParser();
    const packet = buildPacket([buildReliableCommand(buildNumberedEvent(5), 77)]);
    parser.parse(packet, CONNECTION);
    clock.advance(1000);
    parser.parse(packet, CONNECTION);
    assert.equal(listener.messages.length, 1);
});

test("error 5: no confunde canales, conexiones ni comandos no fiables", function keepsIndependentSequences() {
    const { parser, listener } = createParser();
    const event = buildNumberedEvent(5);
    parser.parse(buildPacket([buildReliableCommand(event, 77, 0), buildReliableCommand(event, 77, 1)]), CONNECTION);
    parser.parse(buildPacket([buildReliableCommand(event, 77, 0)]), "otra conexión");
    parser.parse(buildPacket([buildReliableCommand(event, 77, 0)], { challenge: 5 }), CONNECTION);
    parser.parse(buildPacket([buildUnreliableCommand(event, 77), buildUnreliableCommand(event, 77)]), CONNECTION);
    assert.equal(listener.messages.length, 6);
});

test("error 7: procesa todos los paquetes Photon de un datagrama", function readsCoalescedPackets() {
    const { parser, listener } = createParser();
    const firstPacket = buildPacketWithCrc([buildReliableCommand(buildNumberedEvent(1), 1)]);
    const secondPacket = buildPacket([buildReliableCommand(buildNumberedEvent(2), 2)]);
    parser.parse(Buffer.concat([firstPacket, secondPacket]), CONNECTION);
    assert.deepEqual(listener.getFirstParameters(), [1, 2]);
});

test("ignora los bytes sobrantes que no son otro paquete", function ignoresTrailingBytes() {
    const { parser, listener } = createParser();
    const packet = buildPacket([buildReliableCommand(buildNumberedEvent(1), 1)]);
    parser.parse(Buffer.concat([packet, Buffer.alloc(30)]), CONNECTION);
    assert.equal(listener.messages.length, 1);
    assert.deepEqual(listener.errors, []);
});

test("error 8: acepta las respuestas de tipo 7", function acceptsAlternativeResponse() {
    const { parser, listener } = createParser();
    const message = buildResponseMessage(encodeText("ok"), [], 7);
    parser.parse(buildPacket([buildReliableCommand(message, 1)]), CONNECTION);
    assert.equal(listener.messages[0]?.kind, "operationResponse");
});

test("error 12: avisa de los mensajes y paquetes cifrados", function reportsEncryptedMessages() {
    const { parser, listener } = createParser();
    parser.parse(buildPacket([buildReliableCommand(buildMessage(131, [1, 2, 3]), 1)]), CONNECTION);
    parser.parse(buildPacket([], { flags: 1 }), CONNECTION);
    assert.equal(listener.encryptedMessageCount, 2);
    assert.deepEqual(listener.errors, []);
});

test("comprueba el CRC", function validatesCrc() {
    const { parser, listener } = createParser();
    const packet = buildPacketWithCrc([buildReliableCommand(buildNumberedEvent(1), 1)]);
    parser.parse(packet, CONNECTION);
    assert.equal(listener.messages.length, 1);

    const corruptedPacket = Buffer.from(packet);
    corruptedPacket.writeUInt8(corruptedPacket.readUInt8(20) ^ 1, 20);
    parser.parse(corruptedPacket, CONNECTION);
    assert.equal(listener.messages.length, 1);
    assert.equal(listener.errors.length, 1);
});

test("un mensaje incorrecto no impide leer el siguiente", function isolatesMalformedMessages() {
    const { parser, listener } = createParser();
    const unknownType = buildEventMessage([{ key: 0, typedValue: [22] }]);
    const unreadBytes = Buffer.concat([buildNumberedEvent(1), Buffer.from([0])]);
    parser.parse(buildPacket([
        buildReliableCommand(unknownType, 1),
        buildReliableCommand(unreadBytes, 2),
        buildReliableCommand(buildNumberedEvent(3), 3),
    ]), CONNECTION);
    assert.deepEqual(listener.getFirstParameters(), [3]);
    assert.equal(listener.errors.length, 2);
});

test("conserva los comandos válidos anteriores a uno truncado", function keepsCommandsBeforeTruncation() {
    const { parser, listener } = createParser();
    const packet = buildPacket([buildReliableCommand(buildNumberedEvent(1), 1), buildReliableCommand(buildNumberedEvent(2), 2)]);
    parser.parse(packet.subarray(0, packet.length - 3), CONNECTION);
    assert.deepEqual(listener.getFirstParameters(), [1]);
    assert.equal(listener.errors.length, 1);
});

test("ignora los comandos sin mensaje, como los de confirmación", function ignoresOtherCommands() {
    const { parser, listener } = createParser();
    parser.parse(buildPacket([buildCommand(1, Buffer.alloc(8), 1), buildReliableCommand(buildNumberedEvent(1), 2)]), CONNECTION);
    parser.parse(Buffer.alloc(5), CONNECTION);
    assert.equal(listener.messages.length, 1);
    assert.deepEqual(listener.errors, []);
});

test("une los fragmentos desordenados y descarta los repetidos", function reassemblesFragments() {
    const { parser, listener } = createParser();
    const fragments = splitIntoFragments(buildLongEvent(300), 100, 10);
    for (const fragment of [...fragments].reverse()) {
        parser.parse(buildPacket([fragment, fragment]), CONNECTION);
    }
    parser.parse(buildPacket(fragments), CONNECTION);
    assert.equal(listener.messages.length, 1);
    assert.equal((listener.getFirstParameters()[0] as number[]).length, 300);
});

test("no mezcla fragmentos de canales distintos", function separatesFragmentChannels() {
    const { parser, listener } = createParser();
    const firstChannel = splitIntoFragments(buildLongEvent(150), 100, 10, 0);
    const secondChannel = splitIntoFragments(buildLongEvent(160), 100, 10, 1);
    parser.parse(buildPacket([firstChannel[0]!, secondChannel[0]!, firstChannel[1]!, secondChannel[1]!]), CONNECTION);
    assert.equal(listener.messages.length, 2);
});

test("olvida los fragmentos incompletos cuando caducan", function expiresIncompleteFragments() {
    const { parser, listener, clock } = createParser();
    const fragments = splitIntoFragments(buildLongEvent(150), 100, 10);
    parser.parse(buildPacket([fragments[0]!]), CONNECTION);
    clock.advance(15000);
    parser.parse(buildPacket([fragments[1]!]), CONNECTION);
    assert.equal(listener.messages.length, 0);
});

test("rechaza fragmentos con rangos imposibles o solapados", function rejectsInvalidFragments() {
    const { parser, listener } = createParser();
    const content = Buffer.alloc(10);
    const validHeader = { startSequence: 1, fragmentCount: 2, fragmentNumber: 0, totalLength: 20, offset: 0 };
    parser.parse(buildPacket([buildFragmentCommand(content, { ...validHeader, offset: 15 })]), CONNECTION);
    parser.parse(buildPacket([buildFragmentCommand(content, { ...validHeader, fragmentNumber: 2 })]), CONNECTION);
    parser.parse(buildPacket([buildFragmentCommand(content, { ...validHeader, totalLength: 17 * 1024 * 1024 })]), CONNECTION);
    assert.equal(listener.errors.length, 3);

    parser.parse(buildPacket([buildFragmentCommand(content, validHeader)]), CONNECTION);
    parser.parse(buildPacket([buildFragmentCommand(content, { ...validHeader, fragmentNumber: 1, offset: 5 })]), CONNECTION);
    assert.equal(listener.errors.length, 4);
    assert.equal(listener.messages.length, 0);
});
