export class BinaryReader {
    constructor(buf, isBig = true, encoding = 'ascii') {
        this.buf        = buf;
        this.isBig      = isBig;
        this.encoding   = encoding;
        this.length     = this.buf.length;
        this.position   = 0;
    }

    get remaining() {
        return this.length - this.position;
    }

    ensureRemaining(count) {
        if(!Number.isSafeInteger(count) || count < 0 || !Number.isSafeInteger(this.position) || this.position < 0 || count > this.remaining) {
            throw new Error(`Unable to Read ${count} byte(s); got ${this.remaining}.`);
        }
    }

    setPosition(position) {
        if(!Number.isSafeInteger(position) || position < 0 || position > this.length) {
            throw new Error(`Invalid position: ${position}.`);
        }
        this.position = position;
    }

    ReadByte() {
        return this.ReadUInt8();
    }

    Read(byte, func) {
        this.ensureRemaining(byte);
        const value = this.buf[func](this.position);
        this.position += byte;
        return value;
    }

    ReadBytes(count) {
        this.ensureRemaining(count);
        const slice = this.buf.subarray(this.position, this.position + count);
        this.position += count;
        return slice;
    }

    ReadUInt8() {
        return this.Read(1, 'readUInt8');
    }

    ReadUInt16() {
        return this.Read(2, this.isBig ? 'readUInt16BE' : 'readUInt16LE');
    }

    ReadUInt32() {
        return this.Read(4, this.isBig ? 'readUInt32BE' : 'readUInt32LE');
    }
    

    ReadUInt16BE() {
        return this.Read(2, 'readUInt16BE');
    }

    ReadUInt32BE() {
        return this.Read(4, 'readUInt32BE');
    }
    
    ReadInt8() {
        return this.Read(1, 'readInt8');
    }

    ReadInt16() {
        return this.Read(2, this.isBig ? 'readInt16BE' : 'readInt16LE');
    }


    ReadInt32() {
        return this.Read(4, this.isBig ? 'readInt32BE' : 'readInt32LE');
    }

    ReadFloat() {
        return this.Read(4, this.isBig ? 'readFloatBE' : 'readFloatLE');
    }

    ReadSingle() {
        return this.ReadFloat();
    }

    ReadDouble() {
        return this.Read(8, this.isBig ? 'readDoubleBE' : 'readDoubleLE');
    }
}