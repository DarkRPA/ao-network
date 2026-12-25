import { Protocol18Type } from "../../src/protocol18/Protocol18Type.ts";

/** Parámetro ya codificado: su clave y los bytes de su tipo y su valor. */
export interface EncodedParameter {
    key: number;
    typedValue: number[];
}

/** Codifica un entero sin signo con longitud variable, como hace Protocol18. */
export function encodeCompressedUInt(value: number): number[] {
    const bytes: number[] = [];
    let pendingValue = value;
    while (pendingValue > 127) {
        bytes.push((pendingValue % 128) + 128);
        pendingValue = Math.floor(pendingValue / 128);
    }
    bytes.push(pendingValue);
    return bytes;
}

/** Codifica la longitud y el contenido de un texto, sin su código de tipo. */
export function encodeTextContent(text: string): number[] {
    const content = Buffer.from(text, "utf8");
    return [...encodeCompressedUInt(content.length), ...content];
}

export function encodeText(text: string): number[] {
    return [Protocol18Type.String, ...encodeTextContent(text)];
}

export function encodeTextList(texts: string[]): number[] {
    const bytes: number[] = [Protocol18Type.StringArray, ...encodeCompressedUInt(texts.length)];
    for (const text of texts) {
        bytes.push(...encodeTextContent(text));
    }
    return bytes;
}

export function encodeByteList(values: number[]): number[] {
    return [Protocol18Type.ByteArray, ...encodeCompressedUInt(values.length), ...values];
}

/** Codifica un entero positivo de hasta dos bytes. */
export function encodeInteger(value: number): number[] {
    return [Protocol18Type.Int2, value % 256, Math.floor(value / 256)];
}

export function encodeParameterTable(parameters: EncodedParameter[]): number[] {
    const bytes: number[] = [parameters.length];
    for (const parameter of parameters) {
        bytes.push(parameter.key, ...parameter.typedValue);
    }
    return bytes;
}
