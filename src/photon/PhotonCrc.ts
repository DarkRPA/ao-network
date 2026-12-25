import { PHOTON_HEADER_LENGTH } from "./PhotonProtocol.ts";

export const CRC_LENGTH = 4;

const REVERSED_POLYNOMIAL = 0xedb88320;

/**
 * Calcula el CRC de un paquete Photon completo.
 * El propio campo CRC, situado tras la cabecera, cuenta como si contuviera ceros.
 */
export function calculatePhotonCrc(packet: Buffer): number {
    let crc = 0xffffffff;
    for (const [index, byte] of packet.entries()) {
        const isCrcField = index >= PHOTON_HEADER_LENGTH && index < PHOTON_HEADER_LENGTH + CRC_LENGTH;
        crc ^= isCrcField ? 0 : byte;
        for (let bit = 0; bit < 8; bit++) {
            const hasLowestBit = (crc & 1) !== 0;
            crc = (crc >>> 1) ^ (hasLowestBit ? REVERSED_POLYNOMIAL : 0);
        }
    }
    return crc >>> 0;
}
