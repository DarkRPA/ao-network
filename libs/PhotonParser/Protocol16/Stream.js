export class Stream {
    constructor(length) {
        this.buffer = Buffer.alloc(length);
        this.position = 0;
        this._length = null;

        this.canRead = true;
        this.canSeek = true;
        this.canWrite = true;

        this.isBig = true;
    }

    get length() {
        return this._length == null ? this.buffer.length : this._length;
    }

    setLength(length) {
        if(!Number.isSafeInteger(length) || length < 0 || length > this.buffer.length) {
            throw new Error(`Invalid length: ${length}.`);
        }
        this._length = length;
        this.position = Math.min(this.position, length);
    }

    setBuffer(buffer) {
        this.buffer = buffer;
        this._length = null;
        this.position = 0;
    }

    writeBuffer(buffer, offset, length) {
        if(!Number.isSafeInteger(offset) || offset < 0 || !Number.isSafeInteger(length) || length < 0 || offset + length > buffer.length || length > this.buffer.length) {
            throw new Error("Invalid buffer range.");
        }
        buffer.copy(this.buffer, 0, offset, offset + length);
        this._length = length;
        this.position = 0;
    }

    getPosition() {
        return this.position;
    }

    setPosition(position) {
        if(!Number.isSafeInteger(position) || position < 0 || position > this.length) {
            throw new Error(`Invalid position: ${position}.`);
        }
        this.position = position;
    }

    _Read(buffer, offset, count) {
        if(!Number.isSafeInteger(offset) || offset < 0 || !Number.isSafeInteger(count) || count < 0 || offset + count > buffer.length) {
            throw new Error("Invalid buffer range.");
        }
        this.ensureRemaining(0);
        count = Math.min(count, this.remaining);
        this.buffer.copy(buffer, offset, this.position, this.position + count);
        this.position += count;
        return count;
    }

    ensureRemaining(count) {
        if(!Number.isSafeInteger(count) || count < 0 || !Number.isSafeInteger(this.position) || this.position < 0 || count > this.remaining) {
            throw new Error(`Unable to Read ${count} byte(s); got ${this.remaining}.`);
        }
    }

    Read(byte, func) {
        this.ensureRemaining(byte);
        const value = this.buffer[func](this.position);
        this.position += byte;
        return value;
    }

    get remaining() {
        return this.length - this.position;
    }

    ReadByte() {
        return this.ReadUInt8();
    }

    ReadUInt8() {
        return this.Read(1, 'readUInt8');
    }

    ReadUInt16() {
        return this.Read(2, 'readUInt16LE');
    }

    ReadUInt32() {
        return this.Read(4, 'readUInt32LE');
    }

    ReadInt8() {
        return this.Read(1, 'readInt8');
    }

    ReadInt16() {
        return this.Read(2, 'readInt16LE');
    }

    ReadInt32() {
        return this.Read(4, 'readInt32LE');
    }

    ReadFloat() {
        return this.Read(4, 'readFloatLE');
    }

    ReadDouble() {
        return this.Read(8, 'readDoubleLE');
    }

    ReadSingle() {
        return this.ReadFloat();
    }

    ReadLong() {
        this.ensureRemaining(8);

        const low = this.buffer.readInt32BE(this.position + 4);
        let n = this.buffer.readInt32BE(this.position) * 4294967296.0 + low;

        this.position += 8;

        if(low < 0) {
            n += 4294967296;
        }

        return n;
    }

    ReadString(length) {
        this.ensureRemaining(length);
        const value = this.buffer.toString('UTF8', this.position, this.position + length);
        this.position += length;

        return value;
    }

    ReadBytes(len) {
        this.ensureRemaining(len);
        const value = Buffer.from(this.buffer.subarray(this.position, this.position + len));
        this.position += len;
        return value;
    }
}
