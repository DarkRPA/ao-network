import { BinaryReader } from "../photon/BinaryReader.ts";

const MAX_COUNT = 2147483647;

/** Añade a {@link BinaryReader} los formatos propios de Protocol18: enteros comprimidos y textos. */
export class Protocol18Reader extends BinaryReader {
    /**
     * Lee el número de elementos de una colección.
     * @throws Error si el tamaño no es válido
     */
    public readCount(): number {
        const count = this.readCompressedUInt32();
        if (count > MAX_COUNT) {
            throw new Error(`Invalid Protocol18 count: ${count}.`);
        }
        return count;
    }

    /**
     * Lee el número de elementos y comprueba que quepan en los bytes restantes,
     * para no recorrer ni reservar tamaños imposibles.
     * @param minimumBytesPerElement Los bytes que ocupa como mínimo cada elemento
     */
    public readBoundedCount(minimumBytesPerElement: number): number {
        const count = this.readCount();
        this.ensureRemaining(count * minimumBytesPerElement);
        return count;
    }

    public readText(): string {
        return this.readBytes(this.readCount()).toString("utf8");
    }

    public readCompressedInt32(): number {
        const value = this.readCompressedUInt32();
        return (value >>> 1) ^ -(value & 1);
    }

    public readCompressedInt64(): bigint {
        const value = this.readCompressedUInt64();
        return (value >> 1n) ^ -(value & 1n);
    }

    /** Cada byte aporta 7 bits; el octavo indica si hay más bytes. */
    private readCompressedUInt32(): number {
        let value = 0;
        for (let shift = 0; shift < 35; shift += 7) {
            const currentByte = this.readUInt8();
            const exceedsLastBits = shift === 28 && (currentByte & 0xf0) !== 0;
            if (exceedsLastBits) {
                break;
            }
            value |= (currentByte & 0x7f) << shift;
            if ((currentByte & 0x80) === 0) {
                return value >>> 0;
            }
        }
        throw new Error("Compressed UInt32 is too large.");
    }

    private readCompressedUInt64(): bigint {
        let value = 0n;
        for (let shift = 0n; shift < 70n; shift += 7n) {
            const currentByte = BigInt(this.readUInt8());
            const exceedsLastBits = shift === 63n && (currentByte & 0xfen) !== 0n;
            if (exceedsLastBits) {
                break;
            }
            value |= (currentByte & 0x7fn) << shift;
            if ((currentByte & 0x80n) === 0n) {
                return value;
            }
        }
        throw new Error("Compressed UInt64 is too large.");
    }
}
