/** Tipos de la parte de `cap` que utilizamos, porque el paquete no los incluye. */
declare module "cap" {
    import type { EventEmitter } from "node:events";

    interface PacketHandler {
        (byteCount: number, isTruncated: boolean): void;
    }

    class Cap extends EventEmitter {
        /** Nombre del dispositivo que tiene la IP indicada. */
        static findDevice(ipAddress: string): string | undefined;
        /** Abre un dispositivo. Cada paquete capturado se escribe al principio de `packetBuffer`. */
        open(device: string, filter: string, captureBufferSize: number, packetBuffer: Buffer): string;
        close(): void;
        /** Solo existe en Windows. */
        setMinBytes?(byteCount: number): void;
        on(eventName: "packet", handler: PacketHandler): this;
    }

    const cap: { readonly Cap: typeof Cap };
    export default cap;
}
