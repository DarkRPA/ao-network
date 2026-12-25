export interface FrameOptions {
    sourcePort?: number;
    destinationPort?: number;
    /** Etiquetas VLAN que preceden al paquete IP. */
    vlanTagCount?: number;
    /** Bytes de relleno al final de la trama. */
    paddingLength?: number;
}

/** Construye una trama Ethernet con un datagrama UDP. */
export function buildFrame(payload: Buffer, options: FrameOptions = {}): Buffer {
    const macAddresses = Buffer.alloc(12);
    const vlanTags: Buffer[] = [];
    for (let index = 0; index < (options.vlanTagCount ?? 0); index++) {
        vlanTags.push(Buffer.from([0x81, 0x00, 0x00, 0x01]));
    }
    const ethernetType = Buffer.from([0x08, 0x00]);

    const ipHeader = Buffer.alloc(20);
    ipHeader.writeUInt8(0x45, 0);
    ipHeader.writeUInt16BE(20 + 8 + payload.length, 2);
    ipHeader.writeUInt8(17, 9);
    ipHeader.set([10, 0, 0, 1], 12);
    ipHeader.set([10, 0, 0, 2], 16);

    const udpHeader = Buffer.alloc(8);
    udpHeader.writeUInt16BE(options.sourcePort ?? 5056, 0);
    udpHeader.writeUInt16BE(options.destinationPort ?? 40000, 2);
    udpHeader.writeUInt16BE(8 + payload.length, 4);

    return Buffer.concat([macAddresses, ...vlanTags, ethernetType, ipHeader, udpHeader, payload, Buffer.alloc(options.paddingLength ?? 0)]);
}
