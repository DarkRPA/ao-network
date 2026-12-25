/**
 * Lee valores consecutivos de un buffer comprobando siempre que queden bytes suficientes.
 * El orden de los bytes se indica en el nombre de cada método: Photon usa big endian
 * en sus cabeceras y Protocol18 usa little endian en los datos.
 */
export class BinaryReader {
    private readonly buffer: Buffer;
    private currentPosition = 0;

    public constructor(buffer: Buffer) {
        this.buffer = buffer;
    }

    public get position(): number {
        return this.currentPosition;
    }

    public get remaining(): number {
        return this.buffer.length - this.currentPosition;
    }

    /**
     * Comprueba que se puedan leer los bytes indicados.
     * @throws Error si quedan menos bytes de los solicitados
     */
    public ensureRemaining(byteCount: number): void {
        if (byteCount > this.remaining) {
            throw new Error(`Unable to read ${byteCount} byte(s): only ${this.remaining} left.`);
        }
    }

    public readUInt8(): number {
        return this.buffer.readUInt8(this.advance(1));
    }

    public readUInt16BigEndian(): number {
        return this.buffer.readUInt16BE(this.advance(2));
    }

    public readUInt32BigEndian(): number {
        return this.buffer.readUInt32BE(this.advance(4));
    }

    public readUInt16LittleEndian(): number {
        return this.buffer.readUInt16LE(this.advance(2));
    }

    public readInt16LittleEndian(): number {
        return this.buffer.readInt16LE(this.advance(2));
    }

    public readFloatLittleEndian(): number {
        return this.buffer.readFloatLE(this.advance(4));
    }

    public readDoubleLittleEndian(): number {
        return this.buffer.readDoubleLE(this.advance(8));
    }

    /**
     * Lee los bytes indicados sin copiarlos: el resultado comparte memoria con el buffer original.
     */
    public readBytes(byteCount: number): Buffer {
        const start = this.advance(byteCount);
        return this.buffer.subarray(start, start + byteCount);
    }

    public readRemainingBytes(): Buffer {
        return this.readBytes(this.remaining);
    }

    /**
     * Avanza la posición de lectura.
     * @returns La posición en la que empiezan los bytes reservados
     */
    private advance(byteCount: number): number {
        this.ensureRemaining(byteCount);
        const start = this.currentPosition;
        this.currentPosition += byteCount;
        return start;
    }
}
