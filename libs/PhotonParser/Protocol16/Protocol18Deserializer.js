import { Buffer } from "buffer"

const Protocol18Type = {
    Unknown: 0,
    Boolean: 2,
    Byte: 3,
    Short: 4,
    Float: 5,
    Double: 6,
    String: 7,
    Null: 8,
    CompressedInt: 9,
    CompressedLong: 10,
    Int1: 11,
    Int1Negative: 12,
    Int2: 13,
    Int2Negative: 14,
    Long1: 15,
    Long1Negative: 16,
    Long2: 17,
    Long2Negative: 18,
    Custom: 19,
    Dictionary: 20,
    Hashtable: 21,
    ObjectArray: 23,
    OperationRequest: 24,
    OperationResponse: 25,
    EventData: 26,
    BooleanFalse: 27,
    BooleanTrue: 28,
    ShortZero: 29,
    IntZero: 30,
    LongZero: 31,
    FloatZero: 32,
    DoubleZero: 33,
    ByteZero: 34,
    Array: 0x40,
    BooleanArray: 66,
    ByteArray: 67,
    ShortArray: 68,
    FloatArray: 69,
    DoubleArray: 70,
    StringArray: 71,
    CompressedIntArray: 73,
    CompressedLongArray: 74,
    CustomTypeArray: 83,
    DictionaryArray: 84,
    HashtableArray: 85,
    CustomTypeSlim: 0x80,
};

class OperationRequest {
    constructor(operationCode, parameters) {
        this.operationCode = operationCode;
        this.parameters = parameters; // Map
    }

}

class OperationResponse {
    constructor(operationCode, returnCode, debugMessage, parameters) {
        this.operationCode = operationCode;
        this.returnCode = returnCode;
        this.debugMessage = debugMessage;
        this.parameters = parameters; // Map
    }
}

class EventData {
    constructor(code, parameters) {
        this.code = code;
        this.parameters = parameters; // Map
    }

    toString(){
        let result = "";
        let paramKeys = this.parameters.keys();
        paramKeys.forEach(key => result = result.concat(`${key}:${this.parameters.get(key)}\n`));

        return result;
    }
}

export class Protocol18Deserializer {
    static deserializeOperationRequest(input) {
        const operationCode = this._ReadByte(input);
        const parameters = this._deserializeParameterTable(input);
        return new OperationRequest(operationCode, parameters);
    }

    static deserializeOperationResponse(input) {
        const operationCode = this._ReadByte(input);
        const returnCode = this._ReadBytes(input, 2).readInt16LE(0);
        let debugMessage = "";

        const debugValue = this.deserializeAuto(input);
        debugMessage = typeof debugValue === 'string' ? debugValue : "";

        const parameters = this._deserializeParameterTable(input);
        return new OperationResponse(operationCode, returnCode, debugMessage, parameters);
    }

    static deserializeEventData(input, p) {
        let code = this._ReadByte(input);
        let parameters = this._deserializeParameterTable(input, p);

        return new EventData(code, parameters);
    }

    static deserializeAuto(input) {
        return this.deserialize(input, this._ReadByte(input));
    }

    static deserialize(input, typeCode) {
        if (typeCode >= Protocol18Type.CustomTypeSlim && typeCode <= 228) {
            return this._deserializeCustom(input, typeCode);
        }

        switch (typeCode) {
            case Protocol18Type.Null:
                return null;
            case Protocol18Type.Boolean:
                return this._ReadByte(input) !== 0;
            case Protocol18Type.Byte:
                return this._ReadByte(input);
            case Protocol18Type.Short:
                return this._ReadBytes(input, 2).readInt16LE(0);
            case Protocol18Type.Float:
                return this._ReadBytes(input, 4).readFloatLE(0);
            case Protocol18Type.Double:
                return this._ReadBytes(input, 8).readDoubleLE(0);
            case Protocol18Type.String:
                return this._ReadString(input);
            case Protocol18Type.CompressedInt:
                return this._ReadCompressedInt32(input);
            case Protocol18Type.CompressedLong:
                return this._ReadCompressedInt64(input);
            case Protocol18Type.Int1:
                return this._ReadByte(input);
            case Protocol18Type.Int1Negative:
                return -this._ReadByte(input);
            case Protocol18Type.Int2:
                return this._ReadBytes(input, 2).readUInt16LE(0);
            case Protocol18Type.Int2Negative:
                return -this._ReadBytes(input, 2).readUInt16LE(0);
            case Protocol18Type.Long1:
                return BigInt(this._ReadByte(input));
            case Protocol18Type.Long1Negative:
                return -BigInt(this._ReadByte(input));
            case Protocol18Type.Long2:
                return BigInt(this._ReadBytes(input, 2).readUInt16LE(0));
            case Protocol18Type.Long2Negative:
                return -BigInt(this._ReadBytes(input, 2).readUInt16LE(0));
            case Protocol18Type.Custom:
                return this._deserializeCustom(input, 0);
            case Protocol18Type.Dictionary:
                return this._deserializeDictionary(input);
            case Protocol18Type.Hashtable:
                return this._deserializeHashtable(input);
            case Protocol18Type.ObjectArray:
                return this._deserializeObjectArray(input);
            case Protocol18Type.OperationRequest:
                return this.deserializeOperationRequest(input);
            case Protocol18Type.OperationResponse:
                return this.deserializeOperationResponse(input);
            case Protocol18Type.EventData:
                return this.deserializeEventData(input);
            case Protocol18Type.BooleanFalse:
                return false;
            case Protocol18Type.BooleanTrue:
                return true;
            case Protocol18Type.ShortZero:
                return 0; // JS numbers
            case Protocol18Type.IntZero:
                return 0;
            case Protocol18Type.LongZero:
                return 0n; // BigInt
            case Protocol18Type.FloatZero:
                return 0.0;
            case Protocol18Type.DoubleZero:
                return 0.0;
            case Protocol18Type.ByteZero:
                return 0;
            case Protocol18Type.Array:
                return this._deserializeNestedArray(input);
            case Protocol18Type.BooleanArray:
            case Protocol18Type.ByteArray:
            case Protocol18Type.ShortArray:
            case Protocol18Type.FloatArray:
            case Protocol18Type.DoubleArray:
            case Protocol18Type.StringArray:
            case Protocol18Type.CompressedIntArray:
            case Protocol18Type.CompressedLongArray:
            case Protocol18Type.CustomTypeArray:
            case Protocol18Type.DictionaryArray:
            case Protocol18Type.HashtableArray:
                return this._deserializeTypedArray(input, typeCode & ~Protocol18Type.Array);
            default:
                throw new Error(`Type code: ${typeCode} not implemented.`);
        }
    }

    static _deserializeParameterTable(input, p) {
        const dictionarySize = this._ReadByte(input);
        const dictionary = new Map();

        for (let i = 0; i < dictionarySize; i++) {
            const key = this._ReadByte(input);
            const valueTypeCode = this._ReadByte(input);
            try {
                const value = this.deserialize(input, valueTypeCode);
                dictionary.set(key, value);
            } catch (ex) {
                throw new Error(`Failed to deserialize parameter key=${key} valueType=0x${valueTypeCode} remaining=${this._Remaining(input)}. Original: ${ex.message}`);
            }
        }
        return dictionary;
    }

    static _deserializeDictionaryType(input) {
        const keyTypeCode = this._ReadByte(input);
        let valueTypeCode = this._ReadByte(input);

        if (valueTypeCode === Protocol18Type.Dictionary) {
            this._deserializeDictionaryType(input);
        } else if (valueTypeCode === Protocol18Type.Array) {
            // La cabecera describe el array; cada valor incluye su propio tipo.
            let elementTypeCode = this._ReadByte(input);
            while (elementTypeCode === Protocol18Type.Array) {
                elementTypeCode = this._ReadByte(input);
            }
            valueTypeCode = Protocol18Type.Unknown;
        }

        return { keyTypeCode, valueTypeCode };
    }

    static _deserializeDictionary(input) {
        const { keyTypeCode, valueTypeCode } = this._deserializeDictionaryType(input);
        return this._deserializeDictionaryElements(input, keyTypeCode, valueTypeCode);
    }

    static _deserializeDictionaryElements(input, keyTypeCode, valueTypeCode) {
        const dictionarySize = this._ReadCount(input);
        const output = new Map();

        for (let i = 0; i < dictionarySize; i++) {
            const key = this.deserialize(input, keyTypeCode === Protocol18Type.Unknown ? this._ReadByte(input) : keyTypeCode);
            const value = this.deserialize(input, valueTypeCode === Protocol18Type.Unknown ? this._ReadByte(input) : valueTypeCode);
            output.set(key, value);
        }
        return output;
    }

    static _deserializeDictionaryArray(input) {
        const { keyTypeCode, valueTypeCode } = this._deserializeDictionaryType(input);
        const size = this._ReadCount(input);
        this._EnsureRemaining(input, size);
        const result = new Array(size);

        for (let i = 0; i < size; i++) {
            result[i] = this._deserializeDictionaryElements(input, keyTypeCode, valueTypeCode);
        }
        return result;
    }

    static _deserializeHashtable(input) {
        const size = this._ReadCount(input);
        this._EnsureRemaining(input, size * 2);
        const output = new Map();

        for (let i = 0; i < size; i++) {
            const key = this.deserializeAuto(input);
            const value = this.deserializeAuto(input);
            output.set(key, value);
        }
        return output;
    }

    static _deserializeObjectArray(input) {
        const size = this._ReadCount(input);
        this._EnsureRemaining(input, size);
        const result = new Array(size);
        for (let i = 0; i < size; i++) {
            result[i] = this.deserializeAuto(input);
        }
        return result;
    }

    static _deserializeNestedArray(input) {
        const size = this._ReadCount(input);
        this._EnsureRemaining(input, size);
        const result = new Array(size);

        for (let i = 0; i < size; i++) {
            const typeCode = this._ReadByte(input);
            try {
                result[i] = this.deserialize(input, typeCode);
            } catch (ex) {
                throw new Error(`Failed to deserialize nested array item index=${i} type=0x${typeCode.toString(16)} size=${size} remaining=${this._Remaining(input)}. Original: ${ex.message}`);
            }
        }
        return result;
    }

    static _deserializeTypedArray(input, elementTypeCode) {
        if (elementTypeCode === Protocol18Type.Dictionary) {
            return this._deserializeDictionaryArray(input);
        }

        const size = this._ReadCount(input);
        // Cada elemento necesita al menos un byte, salvo los booleanos empaquetados.
        let byteLength = size;
        if (elementTypeCode === Protocol18Type.Boolean) byteLength = Math.ceil(size / 8);
        if (elementTypeCode === Protocol18Type.Short) byteLength = size * 2;
        if (elementTypeCode === Protocol18Type.Float) byteLength = size * 4;
        if (elementTypeCode === Protocol18Type.Double) byteLength = size * 8;
        this._EnsureRemaining(input, byteLength);
        try {
            switch (elementTypeCode) {
                case Protocol18Type.Boolean: {
                    const result = new Array(size);
                    const packedByteCount = Math.floor((size + 7) / 8);
                    const packed = this._ReadBytes(input, packedByteCount);
                    for (let i = 0; i < size; i++) {
                        const byteIndex = Math.floor(i / 8);
                        const bitIndex = i % 8;
                        result[i] = (packed[byteIndex] & (1 << bitIndex)) !== 0;
                    }
                    return result;
                }
                case Protocol18Type.Byte:
                    return Array.from(this._ReadBytes(input, size));
                case Protocol18Type.Short: {
                    const result = new Array(size);
                    for (let i = 0; i < size; i++) result[i] = this._ReadBytes(input, 2).readInt16LE(0);
                    return result;
                }
                case Protocol18Type.Float: {
                    const result = new Array(size);
                    for (let i = 0; i < size; i++) result[i] = this._ReadBytes(input, 4).readFloatLE(0);
                    return result;
                }
                case Protocol18Type.Double: {
                    const result = new Array(size);
                    for (let i = 0; i < size; i++) result[i] = this._ReadBytes(input, 8).readDoubleLE(0);
                    return result;
                }
                case Protocol18Type.String: {
                    const result = new Array(size);
                    for (let i = 0; i < size; i++) result[i] = this._ReadString(input);
                    return result;
                }
                case Protocol18Type.Custom: {
                    const customType = this._ReadByte(input);
                    const result = new Array(size);
                    for (let i = 0; i < size; i++) result[i] = this._deserializeCustomPayload(input, customType);
                    return result;
                }
                case Protocol18Type.Hashtable: {
                    const result = new Array(size);
                    for (let i = 0; i < size; i++) result[i] = this._deserializeHashtable(input);
                    return result;
                }
                case Protocol18Type.CompressedInt: {
                    const result = new Array(size);
                    for (let i = 0; i < size; i++) result[i] = this._ReadCompressedInt32(input);
                    return result;
                }
                case Protocol18Type.CompressedLong: {
                    const result = new Array(size);
                    for (let i = 0; i < size; i++) result[i] = this._ReadCompressedInt64(input);
                    return result;
                }
                default: {
                    const result = new Array(size);
                    for (let i = 0; i < size; i++) result[i] = this.deserialize(input, elementTypeCode);
                    return result;
                }
            }
        } catch (ex) {
            throw new Error(`Failed to deserialize typed array elementType=0x${elementTypeCode.toString(16)} size=${size} remaining=${this._Remaining(input)}. Original: ${ex.message}`);
        }
    }

    static _deserializeCustom(input, gpType) {
        const isSlimCustomType = gpType >= Protocol18Type.CustomTypeSlim;
        const customType = isSlimCustomType ? (gpType & 0x7F) : this._ReadByte(input);
        return this._deserializeCustomPayload(input, customType);
    }

    static _deserializeCustomPayload(input, customType) {
        const size = this._ReadCount(input);
        if (size > this._Remaining(input)) {
            throw new Error(`Custom type ${customType} reported invalid size ${size}.`);
        }
        return Array.from(this._ReadBytes(input, size));
    }

    static _ReadString(input) {
        const length = this._ReadCount(input);
        return this._ReadBytes(input, length).toString('utf8');
    }

    static _Remaining(input) {
        // Stream puede limitar la longitud lógica sin reducir su buffer.
        const length = input.length ?? input.buffer?.length ?? input.buf?.length;
        const remaining = length === undefined ? input.remaining : length - input.position;
        return input.remaining === undefined ? remaining : Math.min(remaining, input.remaining);
    }

    static _EnsureRemaining(input, count) {
        const remaining = this._Remaining(input);
        if (!Number.isSafeInteger(count) || count < 0 || !Number.isSafeInteger(remaining) || count > remaining) {
            throw new Error(`Unable to Read ${count} byte(s); got ${remaining}.`);
        }
    }

    static _ReadByte(input) {
        this._EnsureRemaining(input, 1);
        const value = input.ReadByte();
        if (!Number.isInteger(value) || value < 0 || value > 255) {
            throw new Error("Unexpected end of stream.");
        }
        return value;
    }

    static _ReadBytes(input, count) {
        this._EnsureRemaining(input, count);
        if (count === 0) return Buffer.alloc(0);
        const bytes = input.ReadBytes(count);
        if (bytes.length !== count) {
            throw new Error(`Unable to Read ${count} byte(s); got ${bytes.length}.`);
        }
        return bytes;
    }

    static _ReadCount(input) {
        const count = this._ReadCompressedUInt32(input);
        if (count > 2147483647) {
            throw new Error(`Invalid Protocol18 count: ${count}.`);
        }
        return count;
    }

    static _ReadCompressedUInt32(input) {
        let value = 0;
        let shift = 0;

        while (shift < 35) {
            const current = this._ReadByte(input);
            if (shift === 28 && (current & 0xF0) !== 0) {
                throw new Error("Compressed UInt32 is too large.");
            }
            value |= (current & 0x7F) << shift;
            if ((current & 0x80) === 0) {
                return value >>> 0;
            }
            shift += 7;
        }
        throw new Error("Compressed UInt32 is too large.");
    }

    static _ReadCompressedUInt64(input) {
        let value = 0n;
        let shift = 0n;

        while (shift < 70n) {
            const current = BigInt(this._ReadByte(input));
            if (shift === 63n && (current & 0xFEn) !== 0n) {
                throw new Error("Compressed UInt64 is too large.");
            }
            value |= (current & 0x7Fn) << shift;
            if ((current & 0x80n) === 0n) {
                return value;
            }
            shift += 7n;
        }
        throw new Error("Compressed UInt64 is too large.");
    }

    static _ReadCompressedInt32(input) {
        const value = this._ReadCompressedUInt32(input);
        // Zig-zag decoding compatible con operaciones a nivel de bits de 32 bits de JS
        return (value >>> 1) ^ -(value & 1);
    }

    static _ReadCompressedInt64(input) {
        const value = this._ReadCompressedUInt64(input);
        // Zig-zag decoding usando BigInt
        return (value >> 1n) ^ -(value & 1n);
    }
}