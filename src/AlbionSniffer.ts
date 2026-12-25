import { NetworkCapture } from "./capture/NetworkCapture.ts";
import type { PacketCapture } from "./capture/PacketCapture.ts";
import type { AlbionEvent, AlbionMessage, AlbionOperationRequest, AlbionOperationResponse } from "./messages/AlbionMessage.ts";
import { MessageDispatcher } from "./messages/MessageDispatcher.ts";
import type { AnyListener, EncryptedMessageListener, ErrorListener, MessageListener } from "./messages/MessageDispatcher.ts";
import { PacketPipeline } from "./PacketPipeline.ts";

export interface AlbionSnifferOptions {
    /** Muestra en la consola los paquetes que no se entienden, si no se ha registrado `onError`. */
    readonly debug?: boolean;
    /** Sustituye la captura de red, por ejemplo para reproducir tráfico grabado. */
    readonly packetCapture?: PacketCapture;
}

/**
 * Escucha el tráfico de Albion Online y entrega sus mensajes ya interpretados.
 *
 * Registra primero las funciones que quieras recibir y llama después a {@link start}.
 */
export class AlbionSniffer {
    private readonly packetCapture: PacketCapture;
    private readonly dispatcher: MessageDispatcher;
    private readonly pipeline: PacketPipeline;
    private isRunning = false;

    public constructor(options: AlbionSnifferOptions = {}) {
        this.packetCapture = options.packetCapture ?? new NetworkCapture();
        this.dispatcher = new MessageDispatcher(options.debug ?? false);
        this.pipeline = new PacketPipeline(this.dispatcher);
    }

    /**
     * Empieza a capturar. No hace nada si ya estaba en marcha.
     * @throws Error si no se puede abrir ninguna interfaz de red
     */
    public start(): void {
        if (this.isRunning) {
            return;
        }
        this.packetCapture.start(this.pipeline);
        this.isRunning = true;
    }

    /** Detiene la captura. Las funciones registradas se conservan para poder reanudarla. */
    public stop(): void {
        if (!this.isRunning) {
            return;
        }
        this.packetCapture.stop();
        this.isRunning = false;
    }

    /**
     * Recibe los eventos de un tipo.
     * @param code Código del evento, por ejemplo `Events.NewCharacter`
     */
    public onEvent<const Code extends number>(code: Code, listener: MessageListener<AlbionEvent<Code>>): void {
        this.addListener("event", code, listener);
    }

    /**
     * Recibe las peticiones que envía el cliente para una operación.
     * @param code Código de la operación, por ejemplo `Operations.Move`
     */
    public onOperationRequest<const Code extends number>(code: Code, listener: MessageListener<AlbionOperationRequest<Code>>): void {
        this.addListener("operationRequest", code, listener);
    }

    /**
     * Recibe las respuestas del servidor a una operación.
     * @param code Código de la operación, por ejemplo `Operations.AuctionGetOffers`
     */
    public onOperationResponse<const Code extends number>(code: Code, listener: MessageListener<AlbionOperationResponse<Code>>): void {
        this.addListener("operationResponse", code, listener);
    }

    /** Recibe todos los mensajes, incluidos los que no indican su código. */
    public onAnyMessage(listener: MessageListener<AlbionMessage>): void {
        this.dispatcher.addGeneralListener(listener);
    }

    /** Avisa de cada mensaje cifrado. Su contenido no se puede leer. */
    public onEncryptedMessage(listener: EncryptedMessageListener): void {
        this.dispatcher.addEncryptedMessageListener(listener);
    }

    /** Recibe los errores de captura, de decodificación y de las demás funciones registradas. */
    public onError(listener: ErrorListener): void {
        this.dispatcher.addErrorListener(listener);
    }

    /** Elimina una función de todos los avisos en los que esté registrada. */
    public removeListener(listener: AnyListener): void {
        this.dispatcher.removeListener(listener);
    }

    /**
     * El repartidor solo llama a cada función con mensajes de su clase y su código,
     * así que es seguro tratarla como una función que acepta cualquier mensaje.
     */
    private addListener(kind: AlbionMessage["kind"], code: number, listener: MessageListener<never>): void {
        this.dispatcher.addListener(kind, code, listener as MessageListener<AlbionMessage>);
    }
}
