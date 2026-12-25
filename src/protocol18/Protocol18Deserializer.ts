import { PhotonCustomValue } from "./PhotonValue.ts";
import type { PhotonEvent, PhotonOperationRequest, PhotonOperationResponse, PhotonParameters, PhotonValue } from "./PhotonValue.ts";
import { Protocol18Reader } from "./Protocol18Reader.ts";
import { FIRST_SLIM_CUSTOM_TYPE, LAST_SLIM_CUSTOM_TYPE, Protocol18Type } from "./Protocol18Type.ts";

const BITS_PER_BYTE = 8;

interface DictionaryTypes {
    keyType: number;
    valueType: number;
}

/** Convierte el contenido de un mensaje Protocol18 en valores de JavaScript. */
export class Protocol18Deserializer {
    private readonly reader: Protocol18Reader;

    public constructor(payload: Buffer) {
        this.reader = new Protocol18Reader(payload);
    }

    /**
     * Comprueba que no queden bytes sin leer, señal de que el formato no se ha interpretado bien.
     * @throws Error si queda contenido pendiente
     */
    public ensureFullyRead(): void {
        if (this.reader.remaining !== 0) {
            throw new Error(`Unread Protocol18 payload: ${this.reader.remaining} byte(s).`);
        }
    }

    public deserializeEvent(): PhotonEvent {
        const photonCode = this.reader.readUInt8();
        return { kind: "event", photonCode, parameters: this.deserializeParameters() };
    }

    public deserializeOperationRequest(): PhotonOperationRequest {
        const photonCode = this.reader.readUInt8();
        return { kind: "operationRequest", photonCode, parameters: this.deserializeParameters() };
    }

    /**
     * Lee una respuesta. Cuando Albion envía las órdenes de mercado en lugar del mensaje de
     * depuración, el contenido puede terminar ahí, sin tabla de parámetros.
     */
    public deserializeOperationResponse(): PhotonOperationResponse {
        const photonCode = this.reader.readUInt8();
        const returnCode = this.reader.readInt16LittleEndian();
        const debugValue = this.deserializeValue();
        const hasParameterTable = this.reader.remaining > 0;
        const parameters = hasParameterTable ? this.deserializeParameters() : new Map<number, PhotonValue>();
        return { kind: "operationResponse", photonCode, returnCode, debugValue, parameters };
    }

    /** Lee un valor precedido por su código de tipo. */
    public deserializeValue(): PhotonValue {
        return this.deserializeValueOfType(this.reader.readUInt8());
    }

    private deserializeParameters(): PhotonParameters {
        const parameterCount = this.reader.readUInt8();
        const parameters = new Map<number, PhotonValue>();
        for (let index = 0; index < parameterCount; index++) {
            const key = this.reader.readUInt8();
            const valueType = this.reader.readUInt8();
            parameters.set(key, this.deserializeParameterValue(key, valueType));
        }
        return parameters;
    }

    private deserializeParameterValue(key: number, valueType: number): PhotonValue {
        try {
            return this.deserializeValueOfType(valueType);
        } catch (error) {
            const typeInHexadecimal = valueType.toString(16).padStart(2, "0");
            throw new Error(`Failed to deserialize parameter ${key} (type 0x${typeInHexadecimal}).`, { cause: error });
        }
    }

    private deserializeValueOfType(valueType: number): PhotonValue {
        if (valueType >= FIRST_SLIM_CUSTOM_TYPE && valueType <= LAST_SLIM_CUSTOM_TYPE) {
            return this.deserializeCustomValue(valueType - FIRST_SLIM_CUSTOM_TYPE);
        }

        switch (valueType) {
            case Protocol18Type.Null:
                return null;
            case Protocol18Type.Boolean:
                return this.reader.readUInt8() !== 0;
            case Protocol18Type.BooleanFalse:
                return false;
            case Protocol18Type.BooleanTrue:
                return true;
            case Protocol18Type.Byte:
            case Protocol18Type.Int1:
                return this.reader.readUInt8();
            case Protocol18Type.Int1Negative:
                return 0 - this.reader.readUInt8();
            case Protocol18Type.Short:
                return this.reader.readInt16LittleEndian();
            case Protocol18Type.Int2:
                return this.reader.readUInt16LittleEndian();
            case Protocol18Type.Int2Negative:
                return 0 - this.reader.readUInt16LittleEndian();
            case Protocol18Type.CompressedInt:
                return this.reader.readCompressedInt32();
            case Protocol18Type.Long1:
                return BigInt(this.reader.readUInt8());
            case Protocol18Type.Long1Negative:
                return -BigInt(this.reader.readUInt8());
            case Protocol18Type.Long2:
                return BigInt(this.reader.readUInt16LittleEndian());
            case Protocol18Type.Long2Negative:
                return -BigInt(this.reader.readUInt16LittleEndian());
            case Protocol18Type.CompressedLong:
                return this.reader.readCompressedInt64();
            case Protocol18Type.Float:
                return this.reader.readFloatLittleEndian();
            case Protocol18Type.Double:
                return this.reader.readDoubleLittleEndian();
            case Protocol18Type.ByteZero:
            case Protocol18Type.ShortZero:
            case Protocol18Type.IntZero:
            case Protocol18Type.FloatZero:
            case Protocol18Type.DoubleZero:
                return 0;
            case Protocol18Type.LongZero:
                return 0n;
            case Protocol18Type.String:
                return this.reader.readText();
            case Protocol18Type.Custom:
                return this.deserializeCustomValue(this.reader.readUInt8());
            case Protocol18Type.Dictionary:
                return this.deserializeDictionary();
            case Protocol18Type.Hashtable:
                return this.deserializeHashtable();
            case Protocol18Type.EventData:
                return this.deserializeEvent();
            case Protocol18Type.OperationRequest:
                return this.deserializeOperationRequest();
            case Protocol18Type.OperationResponse:
                return this.deserializeOperationResponse();
            default:
                return this.deserializeListOfType(valueType);
        }
    }

    private deserializeListOfType(listType: number): PhotonValue[] {
        switch (listType) {
            case Protocol18Type.ObjectArray:
            case Protocol18Type.Array:
                return this.deserializeSelfDescribedList();
            case Protocol18Type.BooleanArray:
                return this.deserializeBooleanList();
            case Protocol18Type.ByteArray:
                return [...this.reader.readBytes(this.reader.readCount())];
            case Protocol18Type.ShortArray:
                return this.deserializeUniformList(Protocol18Type.Short, 2);
            case Protocol18Type.FloatArray:
                return this.deserializeUniformList(Protocol18Type.Float, 4);
            case Protocol18Type.DoubleArray:
                return this.deserializeUniformList(Protocol18Type.Double, 8);
            case Protocol18Type.StringArray:
                return this.deserializeUniformList(Protocol18Type.String, 1);
            case Protocol18Type.CompressedIntArray:
                return this.deserializeUniformList(Protocol18Type.CompressedInt, 1);
            case Protocol18Type.CompressedLongArray:
                return this.deserializeUniformList(Protocol18Type.CompressedLong, 1);
            case Protocol18Type.HashtableArray:
                return this.deserializeUniformList(Protocol18Type.Hashtable, 1);
            case Protocol18Type.CustomTypeArray:
                return this.deserializeCustomValueList();
            case Protocol18Type.DictionaryArray:
                return this.deserializeDictionaryList();
            default:
                throw new Error(`Unknown Protocol18 type: 0x${listType.toString(16).padStart(2, "0")}.`);
        }
    }

    /** Lista en la que todos los elementos son del mismo tipo, que no se repite en cada uno. */
    private deserializeUniformList(elementType: number, minimumBytesPerElement: number): PhotonValue[] {
        const elementCount = this.reader.readBoundedCount(minimumBytesPerElement);
        const elements: PhotonValue[] = [];
        for (let index = 0; index < elementCount; index++) {
            elements.push(this.deserializeValueOfType(elementType));
        }
        return elements;
    }

    /** Lista en la que cada elemento va precedido por su código de tipo. */
    private deserializeSelfDescribedList(): PhotonValue[] {
        const elementCount = this.reader.readBoundedCount(1);
        const elements: PhotonValue[] = [];
        for (let index = 0; index < elementCount; index++) {
            elements.push(this.deserializeValue());
        }
        return elements;
    }

    /** Los booleanos se agrupan de ocho en ocho, empezando por el bit menos significativo. */
    private deserializeBooleanList(): boolean[] {
        const elementCount = this.reader.readCount();
        const packedValues = this.reader.readBytes(Math.ceil(elementCount / BITS_PER_BYTE));
        const elements: boolean[] = [];
        for (let index = 0; index < elementCount; index++) {
            const packedByte = packedValues.readUInt8(Math.floor(index / BITS_PER_BYTE));
            const bitMask = 1 << (index % BITS_PER_BYTE);
            elements.push((packedByte & bitMask) !== 0);
        }
        return elements;
    }

    private deserializeCustomValue(customType: number): PhotonCustomValue {
        const bytes = this.reader.readBytes(this.reader.readCount());
        return new PhotonCustomValue(customType, [...bytes]);
    }

    private deserializeCustomValueList(): PhotonCustomValue[] {
        const elementCount = this.reader.readBoundedCount(1);
        const customType = this.reader.readUInt8();
        const elements: PhotonCustomValue[] = [];
        for (let index = 0; index < elementCount; index++) {
            elements.push(this.deserializeCustomValue(customType));
        }
        return elements;
    }

    private deserializeHashtable(): Map<PhotonValue, PhotonValue> {
        const untypedEntries: DictionaryTypes = { keyType: Protocol18Type.Unknown, valueType: Protocol18Type.Unknown };
        return this.deserializeDictionaryEntries(untypedEntries);
    }

    private deserializeDictionary(): Map<PhotonValue, PhotonValue> {
        return this.deserializeDictionaryEntries(this.deserializeDictionaryTypes());
    }

    private deserializeDictionaryList(): Array<Map<PhotonValue, PhotonValue>> {
        const types = this.deserializeDictionaryTypes();
        const elementCount = this.reader.readBoundedCount(1);
        const elements: Array<Map<PhotonValue, PhotonValue>> = [];
        for (let index = 0; index < elementCount; index++) {
            elements.push(this.deserializeDictionaryEntries(types));
        }
        return elements;
    }

    /**
     * Lee los tipos de clave y valor de un diccionario. Si los valores son diccionarios o listas,
     * la cabecera también describe su contenido, aunque cada valor vuelve a indicar sus tipos.
     */
    private deserializeDictionaryTypes(): DictionaryTypes {
        const keyType = this.reader.readUInt8();
        const valueType = this.reader.readUInt8();
        if (valueType === Protocol18Type.Dictionary) {
            this.deserializeDictionaryTypes();
        }
        if (valueType === Protocol18Type.Array) {
            this.skipNestedListTypes();
            return { keyType, valueType: Protocol18Type.Unknown };
        }
        return { keyType, valueType };
    }

    private skipNestedListTypes(): void {
        let elementType = this.reader.readUInt8();
        while (elementType === Protocol18Type.Array) {
            elementType = this.reader.readUInt8();
        }
    }

    private deserializeDictionaryEntries(types: DictionaryTypes): Map<PhotonValue, PhotonValue> {
        const entryCount = this.reader.readBoundedCount(1);
        const entries = new Map<PhotonValue, PhotonValue>();
        for (let index = 0; index < entryCount; index++) {
            const key = this.deserializeDictionaryItem(types.keyType);
            const value = this.deserializeDictionaryItem(types.valueType);
            entries.set(key, value);
        }
        return entries;
    }

    private deserializeDictionaryItem(itemType: number): PhotonValue {
        if (itemType === Protocol18Type.Unknown) {
            return this.deserializeValue();
        }
        return this.deserializeValueOfType(itemType);
    }
}
