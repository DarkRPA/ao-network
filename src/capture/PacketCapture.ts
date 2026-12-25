/** Recibe las tramas de red capturadas. */
export interface CaptureListener {
    /** La trama solo es válida durante la llamada: después su memoria se reutiliza. */
    handleFrame(frame: Buffer): void;
    handleCaptureError(error: unknown): void;
}

/** Origen de las tramas de red. */
export interface PacketCapture {
    /** @throws Error si no se puede capturar en ninguna interfaz */
    start(listener: CaptureListener): void;
    stop(): void;
}
