/** Valor de un tipo propio de Albion: Photon solo transporta sus bytes. */
export class PhotonCustomValue {
    public readonly customType: number;
    public readonly bytes: readonly number[];

    public constructor(customType: number, bytes: readonly number[]) {
        this.customType = customType;
        this.bytes = bytes;
    }
}

/** Cualquier valor que puede contener un mensaje de Photon. Los enteros de 64 bits son `bigint`. */
export type PhotonValue =
    | null
    | boolean
    | number
    | bigint
    | string
    | PhotonCustomValue
    | PhotonMessage
    | readonly PhotonValue[]
    | ReadonlyMap<PhotonValue, PhotonValue>;

/** Parámetros de un mensaje, identificados por un número entre 0 y 255. */
export type PhotonParameters = ReadonlyMap<number, PhotonValue>;

/** Aviso que el servidor envía al cliente. */
export interface PhotonEvent {
    readonly kind: "event";
    readonly photonCode: number;
    readonly parameters: PhotonParameters;
}

/** Petición que el cliente envía al servidor. */
export interface PhotonOperationRequest {
    readonly kind: "operationRequest";
    readonly photonCode: number;
    readonly parameters: PhotonParameters;
}

/** Respuesta del servidor a una petición. */
export interface PhotonOperationResponse {
    readonly kind: "operationResponse";
    readonly photonCode: number;
    readonly returnCode: number;
    /** Normalmente es un texto, pero Albion también lo usa para enviar las órdenes de mercado. */
    readonly debugValue: PhotonValue;
    readonly parameters: PhotonParameters;
}

export type PhotonMessage = PhotonEvent | PhotonOperationRequest | PhotonOperationResponse;
