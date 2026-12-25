import type { MessageKind } from "../definitions/messageDefinitions.ts";
import type { AlbionMessage } from "./AlbionMessage.ts";
import { SnifferError } from "./SnifferError.ts";
import type { SnifferErrorSource } from "./SnifferError.ts";

export interface MessageListener<Message> {
    (message: Message): void;
}

export interface EncryptedMessageListener {
    (): void;
}

export interface ErrorListener {
    (error: SnifferError): void;
}

/** Cualquier función registrada por la aplicación. */
export type AnyListener = MessageListener<never> | EncryptedMessageListener | ErrorListener;

/** Reparte los mensajes entre las funciones registradas, sin que el fallo de una afecte a las demás. */
export class MessageDispatcher {
    private readonly isDebugEnabled: boolean;
    private readonly listenersByCode = new Map<string, Set<MessageListener<AlbionMessage>>>();
    private readonly generalListeners = new Set<MessageListener<AlbionMessage>>();
    private readonly encryptedMessageListeners = new Set<EncryptedMessageListener>();
    private readonly errorListeners = new Set<ErrorListener>();

    public constructor(isDebugEnabled: boolean) {
        this.isDebugEnabled = isDebugEnabled;
    }

    public addListener(kind: MessageKind, code: number, listener: MessageListener<AlbionMessage>): void {
        const listenerKey = this.createListenerKey(kind, code);
        const listeners = this.listenersByCode.get(listenerKey) ?? new Set();
        listeners.add(listener);
        this.listenersByCode.set(listenerKey, listeners);
    }

    public addGeneralListener(listener: MessageListener<AlbionMessage>): void {
        this.generalListeners.add(listener);
    }

    public addEncryptedMessageListener(listener: EncryptedMessageListener): void {
        this.encryptedMessageListeners.add(listener);
    }

    public addErrorListener(listener: ErrorListener): void {
        this.errorListeners.add(listener);
    }

    /** Elimina una función de todos los avisos en los que esté registrada. */
    public removeListener(listener: AnyListener): void {
        const listenerGroups: Array<Set<unknown>> = [
            ...this.listenersByCode.values(), this.generalListeners, this.encryptedMessageListeners, this.errorListeners,
        ];
        for (const listeners of listenerGroups) {
            listeners.delete(listener);
        }
    }

    /** Entrega un mensaje primero a las funciones de su código y después a las generales. */
    public dispatchMessage(message: AlbionMessage): void {
        const codeListeners = message.code === undefined ? undefined : this.listenersByCode.get(this.createListenerKey(message.kind, message.code));
        for (const listener of [...(codeListeners ?? []), ...this.generalListeners]) {
            try {
                listener(message);
            } catch (error) {
                this.reportError("listener", error);
            }
        }
    }

    public dispatchEncryptedMessage(): void {
        for (const listener of [...this.encryptedMessageListeners]) {
            try {
                listener();
            } catch (error) {
                this.reportError("listener", error);
            }
        }
    }

    /**
     * Avisa de un error. Si nadie escucha los errores se muestra en la consola, excepto los de
     * decodificación, que son frecuentes y solo se muestran en modo de depuración.
     */
    public reportError(source: SnifferErrorSource, cause: unknown): void {
        const error = new SnifferError(source, cause);
        if (this.errorListeners.size === 0) {
            if (source !== "decoding" || this.isDebugEnabled) {
                console.error(error);
            }
            return;
        }
        for (const listener of [...this.errorListeners]) {
            try {
                listener(error);
            } catch (listenerError) {
                console.error(new SnifferError("listener", listenerError));
            }
        }
    }

    private createListenerKey(kind: MessageKind, code: number): string {
        return `${kind}|${code}`;
    }
}
