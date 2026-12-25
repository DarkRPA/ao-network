import assert from "node:assert/strict";
import { test } from "node:test";
import { extractAlbionDatagram } from "../../src/capture/UdpPayloadExtractor.ts";
import { buildFrame } from "../support/networkFrames.ts";

const IP_HEADER_START = 14;
const PAYLOAD = Buffer.from("datos");

test("extrae el contenido y la conexión sin el relleno", function extractsPayload() {
    const datagram = extractAlbionDatagram(buildFrame(PAYLOAD, { paddingLength: 10 }));
    assert.equal(datagram?.connection, "10.0.0.1:5056>10.0.0.2:40000");
    assert.deepEqual(datagram?.payload, PAYLOAD);
});

test("acepta etiquetas VLAN y tráfico hacia el servidor", function acceptsVlanAndOutgoingTraffic() {
    assert.deepEqual(extractAlbionDatagram(buildFrame(PAYLOAD, { vlanTagCount: 2 }))?.payload, PAYLOAD);
    assert.deepEqual(extractAlbionDatagram(buildFrame(PAYLOAD, { sourcePort: 40000, destinationPort: 5056 }))?.payload, PAYLOAD);
});

test("ignora el tráfico ajeno a Albion", function ignoresOtherTraffic() {
    assert.equal(extractAlbionDatagram(buildFrame(PAYLOAD, { sourcePort: 53 })), undefined);

    const tcpFrame = buildFrame(PAYLOAD);
    tcpFrame.writeUInt8(6, IP_HEADER_START + 9);
    assert.equal(extractAlbionDatagram(tcpFrame), undefined);

    const arpFrame = buildFrame(PAYLOAD);
    arpFrame.writeUInt16BE(0x0806, 12);
    assert.equal(extractAlbionDatagram(arpFrame), undefined);
});

test("ignora los fragmentos IP y las longitudes imposibles", function ignoresInvalidPackets() {
    const fragmentedFrame = buildFrame(PAYLOAD);
    fragmentedFrame.writeUInt16BE(0x2000, IP_HEADER_START + 6);
    assert.equal(extractAlbionDatagram(fragmentedFrame), undefined);

    const oversizedUdpFrame = buildFrame(PAYLOAD);
    oversizedUdpFrame.writeUInt16BE(500, IP_HEADER_START + 20 + 4);
    assert.equal(extractAlbionDatagram(oversizedUdpFrame), undefined);
});

test("no falla con ninguna trama truncada", function toleratesTruncatedFrames() {
    const frame = buildFrame(PAYLOAD, { vlanTagCount: 1 });
    for (let length = 0; length < frame.length; length++) {
        assert.equal(extractAlbionDatagram(frame.subarray(0, length)), undefined);
    }
});
