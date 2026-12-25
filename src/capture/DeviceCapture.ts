import cap from "cap";
import type { CaptureListener } from "./PacketCapture.ts";
import { ALBION_SERVER_PORT } from "./UdpPayloadExtractor.ts";

const PACKET_FILTER = `udp and (dst port ${ALBION_SERVER_PORT} or src port ${ALBION_SERVER_PORT})`;
const CAPTURE_BUFFER_SIZE = 10 * 1024 * 1024;
const MAX_FRAME_LENGTH = 65535;
const SUPPORTED_LINK_TYPE = "ETHERNET";

/** Captura el tráfico de Albion en un dispositivo de red. */
export class DeviceCapture {
    private readonly nativeCapture = new cap.Cap();
    private readonly frameBuffer = Buffer.alloc(MAX_FRAME_LENGTH);
    private readonly listener: CaptureListener;

    public constructor(listener: CaptureListener) {
        this.listener = listener;
    }

    /**
     * Abre el dispositivo y empieza a entregar sus tramas.
     * @throws Error si faltan permisos o el tipo de enlace no es compatible
     */
    public open(device: string): void {
        this.nativeCapture.on("packet", this.handlePacket.bind(this));
        const linkType = this.nativeCapture.open(device, PACKET_FILTER, CAPTURE_BUFFER_SIZE, this.frameBuffer);
        if (linkType !== SUPPORTED_LINK_TYPE) {
            this.close();
            throw new Error(`Unsupported link type ${linkType} on device ${device}.`);
        }
        this.nativeCapture.setMinBytes?.(0);
    }

    public close(): void {
        this.nativeCapture.close();
    }

    private handlePacket(byteCount: number, isTruncated: boolean): void {
        if (isTruncated || byteCount > this.frameBuffer.length) {
            return;
        }
        this.listener.handleFrame(this.frameBuffer.subarray(0, byteCount));
    }
}
