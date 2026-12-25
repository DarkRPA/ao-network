/** Puerto que usan los servidores de Albion Online. */
export const ALBION_SERVER_PORT = 5056;

const ETHERNET_TYPE_OFFSET = 12;
const ETHERNET_TYPE_LENGTH = 2;
const VLAN_TAG_LENGTH = 4;
const MIN_IPV4_HEADER_LENGTH = 20;
const UDP_HEADER_LENGTH = 8;
const UDP_PROTOCOL = 17;

const EthernetType = {
    Ipv4: 0x0800,
    Vlan: 0x8100,
    ProviderVlan: 0x88a8,
} as const;

/** Contenido de un datagrama UDP y la conexión a la que pertenece. */
export interface UdpDatagram {
    /** Origen y destino, con el formato `ip:puerto>ip:puerto`. */
    readonly connection: string;
    readonly payload: Buffer;
}

interface Ipv4Packet {
    readonly sourceAddress: string;
    readonly destinationAddress: string;
    readonly protocol: number;
    readonly payload: Buffer;
}

/**
 * Extrae el datagrama UDP de Albion contenido en una trama Ethernet.
 * @returns El datagrama, o `undefined` si la trama contiene otra cosa o está incompleta
 */
export function extractAlbionDatagram(frame: Buffer): UdpDatagram | undefined {
    const ipv4Bytes = extractIpv4Bytes(frame);
    const ipv4Packet = ipv4Bytes === undefined ? undefined : parseIpv4Packet(ipv4Bytes);
    if (ipv4Packet === undefined || ipv4Packet.protocol !== UDP_PROTOCOL || ipv4Packet.payload.length < UDP_HEADER_LENGTH) {
        return undefined;
    }

    const udpBytes = ipv4Packet.payload;
    const sourcePort = udpBytes.readUInt16BE(0);
    const destinationPort = udpBytes.readUInt16BE(2);
    const udpLength = udpBytes.readUInt16BE(4);
    const isAlbionTraffic = sourcePort === ALBION_SERVER_PORT || destinationPort === ALBION_SERVER_PORT;
    const hasValidLength = udpLength >= UDP_HEADER_LENGTH && udpLength <= udpBytes.length;
    if (!isAlbionTraffic || !hasValidLength) {
        return undefined;
    }
    const connection = `${ipv4Packet.sourceAddress}:${sourcePort}>${ipv4Packet.destinationAddress}:${destinationPort}`;
    return { connection, payload: udpBytes.subarray(UDP_HEADER_LENGTH, udpLength) };
}

/** Salta la cabecera Ethernet y las posibles etiquetas VLAN. */
function extractIpv4Bytes(frame: Buffer): Buffer | undefined {
    let typeOffset = ETHERNET_TYPE_OFFSET;
    while (typeOffset + ETHERNET_TYPE_LENGTH <= frame.length) {
        const ethernetType = frame.readUInt16BE(typeOffset);
        if (ethernetType === EthernetType.Ipv4) {
            return frame.subarray(typeOffset + ETHERNET_TYPE_LENGTH);
        }
        if (ethernetType !== EthernetType.Vlan && ethernetType !== EthernetType.ProviderVlan) {
            return undefined;
        }
        typeOffset += VLAN_TAG_LENGTH;
    }
    return undefined;
}

function parseIpv4Packet(bytes: Buffer): Ipv4Packet | undefined {
    if (bytes.length < MIN_IPV4_HEADER_LENGTH) {
        return undefined;
    }
    const version = bytes.readUInt8(0) >> 4;
    const headerLength = (bytes.readUInt8(0) & 0x0f) * 4;
    const totalLength = bytes.readUInt16BE(2);
    const isFragment = (bytes.readUInt16BE(6) & 0x3fff) !== 0;
    const hasValidLengths = headerLength >= MIN_IPV4_HEADER_LENGTH && totalLength >= headerLength && totalLength <= bytes.length;
    // Los fragmentos IP no contienen necesariamente una cabecera UDP completa.
    if (version !== 4 || !hasValidLengths || isFragment) {
        return undefined;
    }
    return {
        protocol: bytes.readUInt8(9),
        sourceAddress: formatIpv4Address(bytes.subarray(12, 16)),
        destinationAddress: formatIpv4Address(bytes.subarray(16, 20)),
        payload: bytes.subarray(headerLength, totalLength),
    };
}

function formatIpv4Address(bytes: Buffer): string {
    return [...bytes].join(".");
}
