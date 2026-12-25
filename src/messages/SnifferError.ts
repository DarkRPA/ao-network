/**
 * Origen de un error:
 * - `capture`: no se ha podido abrir o leer una interfaz de red.
 * - `decoding`: ha llegado un paquete que no se entiende.
 * - `listener`: ha fallado una función de la aplicación.
 */
export type SnifferErrorSource = "capture" | "decoding" | "listener";

/** Error ocurrido mientras el sniffer estaba en marcha. El original está en `cause`. */
export class SnifferError extends Error {
    public override readonly name = "SnifferError";
    public readonly source: SnifferErrorSource;

    public constructor(source: SnifferErrorSource, cause: unknown) {
        const detail = cause instanceof Error ? cause.message : String(cause);
        super(`${source}: ${detail}`, { cause });
        this.source = source;
    }
}
