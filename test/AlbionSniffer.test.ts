import assert from "node:assert/strict";
import { test } from "node:test";
import type { TestContext } from "node:test";
import { AlbionSniffer, Events, Operations, SnifferError } from "../src/index.ts";
import type { AlbionEvent, AlbionMessage, AlbionOperationResponse, CaptureListener, PacketCapture } from "../src/index.ts";
import { buildFrame } from "./support/networkFrames.ts";
import { buildEventMessage, buildMessage, buildPacket, buildReliableCommand, buildResponseMessage, buildUnreliableCommand } from "./support/photonPackets.ts";
import { encodeInteger, encodeText, encodeTextList } from "./support/protocol18Bytes.ts";

/** Captura simulada que entrega las tramas que indica la prueba. */
class FakePacketCapture implements PacketCapture {
    private listener: CaptureListener | undefined;
    public startCount = 0;

    public start(listener: CaptureListener): void {
        this.listener = listener;
        this.startCount++;
    }

    public stop(): void {
        this.listener = undefined;
    }

    /** Envía un mensaje en un comando no fiable, para que no cuente como retransmisión. */
    public sendMessage(message: Buffer): void {
        this.sendPacket(buildPacket([buildUnreliableCommand(message, 1)]));
    }

    public sendPacket(packet: Buffer): void {
        this.listener?.handleFrame(buildFrame(packet));
    }

    public sendError(error: Error): void {
        this.listener?.handleCaptureError(error);
    }
}

const NEW_CHARACTER_MESSAGE = buildEventMessage([
    { key: 0, typedValue: encodeInteger(500) },
    { key: 1, typedValue: encodeText("Jugador") },
    { key: 252, typedValue: encodeInteger(Events.NewCharacter) },
]);

function createRunningSniffer(): { sniffer: AlbionSniffer; capture: FakePacketCapture } {
    const capture = new FakePacketCapture();
    const sniffer = new AlbionSniffer({ packetCapture: capture });
    sniffer.start();
    return { sniffer, capture };
}

test("entrega un evento con propiedades tipadas", function deliversTypedEvent() {
    const { sniffer, capture } = createRunningSniffer();
    const receivedNames: Array<string | undefined> = [];
    const receivedIds: Array<number | undefined> = [];
    function handleNewCharacter(event: AlbionEvent<typeof Events.NewCharacter>): void {
        receivedNames.push(event.properties.name);
        receivedIds.push(event.properties.objectId);
    }
    sniffer.onEvent(Events.NewCharacter, handleNewCharacter);
    capture.sendMessage(NEW_CHARACTER_MESSAGE);
    capture.sendMessage(buildEventMessage([{ key: 252, typedValue: encodeInteger(Events.NewMob) }]));
    assert.deepEqual(receivedNames, ["Jugador"]);
    assert.deepEqual(receivedIds, [500]);
});

test("los tipos rechazan nombres y tipos de propiedad incorrectos", function checksPropertyTypes() {
    function handleNewCharacter(event: AlbionEvent<typeof Events.NewCharacter>): void {
        // @ts-expect-error La propiedad no existe.
        event.properties.nombre;
        // @ts-expect-error El nombre es un texto, no un número.
        const name: number | undefined = event.properties.name;
        void name;
    }
    function handleUnnamedEvent(event: AlbionEvent<typeof Events.GuildUpdate>): void {
        // Los mensajes sin definición permiten consultar cualquier nombre, sin tipo concreto.
        event.properties["loQueSea"];
    }
    const { sniffer } = createRunningSniffer();
    sniffer.onEvent(Events.NewCharacter, handleNewCharacter);
    sniffer.onEvent(Events.GuildUpdate, handleUnnamedEvent);
    // @ts-expect-error La función espera otro evento.
    sniffer.onEvent(Events.NewMob, handleNewCharacter);
});

test("error 1: entrega las órdenes de mercado", function deliversMarketOrders() {
    const { sniffer, capture } = createRunningSniffer();
    const receivedOrders: string[] = [];
    function handleOffers(response: AlbionOperationResponse<typeof Operations.AuctionGetOffers>): void {
        receivedOrders.push(...(response.properties.marketOrders ?? []));
    }
    sniffer.onOperationResponse(Operations.AuctionGetOffers, handleOffers);
    capture.sendMessage(buildMessage(3, [1, 0, 0, ...encodeTextList(["orden"])]));
    capture.sendMessage(buildResponseMessage(encodeTextList(["otra"]), [{ key: 253, typedValue: encodeInteger(Operations.AuctionGetOffers) }]));
    assert.deepEqual(receivedOrders, ["orden", "otra"]);
});

test("error 2: el fallo de una función se notifica y no afecta a las demás", function isolatesListenerErrors() {
    const { sniffer, capture } = createRunningSniffer();
    const failure = new Error("fallo de la aplicación");
    const errors: SnifferError[] = [];
    let messageCount = 0;
    sniffer.onEvent(Events.NewCharacter, function failOnPurpose(): void {
        throw failure;
    });
    sniffer.onAnyMessage(function countMessage(): void {
        messageCount++;
    });
    sniffer.onError(function recordError(error: SnifferError): void {
        errors.push(error);
    });
    capture.sendMessage(NEW_CHARACTER_MESSAGE);
    assert.equal(messageCount, 1);
    assert.equal(errors[0]?.source, "listener");
    assert.equal(errors[0]?.cause, failure);
});

test("error 2: sin onError, los fallos se muestran en la consola", function printsUnhandledErrors(context: TestContext) {
    const consoleError = context.mock.method(console, "error", function ignoreOutput(): void {});
    const { sniffer, capture } = createRunningSniffer();
    sniffer.onAnyMessage(function failOnPurpose(): void {
        throw new Error("fallo");
    });
    capture.sendMessage(NEW_CHARACTER_MESSAGE);
    assert.equal(consoleError.mock.callCount(), 1);

    capture.sendMessage(buildEventMessage([{ key: 0, typedValue: [22] }]));
    assert.equal(consoleError.mock.callCount(), 1, "Los errores de decodificación solo se muestran con debug");
});

test("error 3: notifica los errores de captura", function reportsCaptureErrors() {
    const { sniffer, capture } = createRunningSniffer();
    const errors: SnifferError[] = [];
    sniffer.onError(function recordError(error: SnifferError): void {
        errors.push(error);
    });
    capture.sendError(new Error("sin permisos"));
    assert.equal(errors[0]?.message, "capture: sin permisos");
});

test("error 9: se puede detener y reanudar", function stopsAndResumes() {
    const { sniffer, capture } = createRunningSniffer();
    const messages: AlbionMessage[] = [];
    sniffer.onAnyMessage(function recordMessage(message: AlbionMessage): void {
        messages.push(message);
    });
    sniffer.start();
    assert.equal(capture.startCount, 1);
    sniffer.stop();
    sniffer.stop();
    capture.sendMessage(NEW_CHARACTER_MESSAGE);
    assert.equal(messages.length, 0);
    sniffer.start();
    capture.sendMessage(NEW_CHARACTER_MESSAGE);
    assert.equal(messages.length, 1);
});

test("error 12: avisa de los mensajes cifrados", function reportsEncryptedMessages() {
    const { sniffer, capture } = createRunningSniffer();
    let encryptedMessageCount = 0;
    sniffer.onEncryptedMessage(function countEncryptedMessage(): void {
        encryptedMessageCount++;
    });
    capture.sendPacket(buildPacket([buildReliableCommand(buildMessage(131, [1]), 1)]));
    assert.equal(encryptedMessageCount, 1);
});

test("deja de avisar a una función eliminada", function removesListener() {
    const { sniffer, capture } = createRunningSniffer();
    let messageCount = 0;
    function countMessage(): void {
        messageCount++;
    }
    sniffer.onEvent(Events.NewCharacter, countMessage);
    sniffer.onAnyMessage(countMessage);
    capture.sendMessage(NEW_CHARACTER_MESSAGE);
    sniffer.removeListener(countMessage);
    capture.sendMessage(NEW_CHARACTER_MESSAGE);
    assert.equal(messageCount, 2);
});
