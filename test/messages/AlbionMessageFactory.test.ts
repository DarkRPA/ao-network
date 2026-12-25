import assert from "node:assert/strict";
import { test } from "node:test";
import { Events } from "../../src/data/Events.ts";
import { Operations } from "../../src/data/Operations.ts";
import { createAlbionMessage } from "../../src/messages/AlbionMessageFactory.ts";
import type { PhotonOperationResponse, PhotonValue } from "../../src/protocol18/PhotonValue.ts";

function createResponse(debugValue: PhotonValue, parameters: Array<[number, PhotonValue]>): PhotonOperationResponse {
    return { kind: "operationResponse", photonCode: 1, returnCode: 0, debugValue, parameters: new Map(parameters) };
}

test("pone nombre a las propiedades y separa las desconocidas", function namesProperties() {
    const parameters = new Map<number, PhotonValue>([[0, 500], [1, "Jugador"], [8, 77], [30, true], [252, Events.NewCharacter]]);
    const message = createAlbionMessage({ kind: "event", photonCode: 1, parameters });
    assert.equal(message.code, Events.NewCharacter);
    assert.equal(message.name, "NewCharacter");
    assert.equal(message.properties["objectId"], 500);
    assert.equal(message.properties["name"], "Jugador");
    assert.equal(message.properties["guildName"], undefined);
    assert.equal(message.parameters, parameters);
    assert.deepEqual(message.unnamedParameters, new Map([[30, true]]));
});

test("desplaza las propiedades de un arma con artesano", function readsShiftedEquipmentItem() {
    const baseParameters: Array<[number, PhotonValue]> = [[0, 1], [1, 2], [2, 1], [252, Events.NewEquipmentItem]];
    const regularItem = createAlbionMessage({ kind: "event", photonCode: 1, parameters: new Map([...baseParameters, [6, 3], [7, 900000], [8, [5, 6]]]) });
    const craftedItem = createAlbionMessage({ kind: "event", photonCode: 1, parameters: new Map([...baseParameters, [6, "Artesano"], [7, 3], [8, 900000], [9, [5, 6]]]) });
    for (const item of [regularItem, craftedItem]) {
        assert.equal(item.properties["quality"], 3);
        assert.equal(item.properties["durability"], 90);
        assert.deepEqual(item.properties["spellIndexes"], [5, 6]);
    }
    assert.deepEqual(craftedItem.unnamedParameters, new Map([[6, "Artesano"]]));
});

test("usa el código de Photon solo cuando no es el genérico", function resolvesMissingCode() {
    const moveEvent = createAlbionMessage({ kind: "event", photonCode: Events.Move, parameters: new Map() });
    assert.equal(moveEvent.name, "Move");
    const unidentifiedEvent = createAlbionMessage({ kind: "event", photonCode: 1, parameters: new Map([[0, 5]]) });
    assert.equal(unidentifiedEvent.code, undefined);
    assert.equal(unidentifiedEvent.name, undefined);
});

test("error 1: entrega las órdenes de mercado con cualquiera de sus formatos", function exposesMarketOrders() {
    const orders = ["{\"Id\":1}", "{\"Id\":2}"];
    const withoutCode = createAlbionMessage(createResponse(orders, []));
    assert.equal(withoutCode.code, Operations.AuctionGetOffers);
    assert.deepEqual(withoutCode.properties["marketOrders"], orders);

    const withCode = createAlbionMessage(createResponse(orders, [[253, Operations.AuctionGetRequests]]));
    assert.equal(withCode.code, Operations.AuctionGetRequests);
    assert.deepEqual(withCode.properties["marketOrders"], orders);

    const inParameter = createAlbionMessage(createResponse(null, [[0, orders], [253, Operations.AuctionGetOffers]]));
    assert.deepEqual(inParameter.properties["marketOrders"], orders);
});

test("conserva el resultado y el mensaje de una respuesta", function keepsResponseDetails() {
    const message = createAlbionMessage({ ...createResponse("fallo", [[253, Operations.Join]]), returnCode: -1 });
    assert.ok(message.kind === "operationResponse");
    assert.equal(message.returnCode, -1);
    assert.equal(message.debugMessage, "fallo");
});
