import type { KnownProperties, MessageKind } from "../definitions/messageDefinitions.ts";
import type { PhotonParameters } from "../protocol18/PhotonValue.ts";

/** Datos comunes a todos los mensajes de Albion Online. */
interface AlbionMessageBase<Kind extends MessageKind, Code extends number> {
    readonly kind: Kind;
    /** Código de Albion. Solo falta en los mensajes que no lo indican, que llegan a `onAnyMessage`. */
    readonly code: number extends Code ? number | undefined : Code;
    /** Nombre del evento o de la operación, si el código se conoce. */
    readonly name: string | undefined;
    /** Código de la capa Photon. Casi siempre es 1 y no identifica el mensaje. */
    readonly photonCode: number;
    /** Todos los parámetros recibidos, identificados por su número. */
    readonly parameters: PhotonParameters;
    /** Parámetros con nombre conocido. */
    readonly properties: KnownProperties<Kind, Code>;
    /** Parámetros que todavía no tienen nombre. */
    readonly unnamedParameters: PhotonParameters;
}

/** Aviso del servidor. */
export interface AlbionEvent<Code extends number = number> extends AlbionMessageBase<"event", Code> {}

/** Petición del cliente al servidor. */
export interface AlbionOperationRequest<Code extends number = number> extends AlbionMessageBase<"operationRequest", Code> {}

/** Respuesta del servidor a una petición. */
export interface AlbionOperationResponse<Code extends number = number> extends AlbionMessageBase<"operationResponse", Code> {
    /** Resultado de la operación. El valor 0 indica que ha ido bien. */
    readonly returnCode: number;
    /** Mensaje de depuración del servidor, si lo hay. */
    readonly debugMessage: string | undefined;
}

export type AlbionMessage = AlbionEvent | AlbionOperationRequest | AlbionOperationResponse;
