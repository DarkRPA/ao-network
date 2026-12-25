import { networkInterfaces } from "node:os";
import cap from "cap";
import { DeviceCapture } from "./DeviceCapture.ts";
import { findCaptureDevices } from "./NetworkDeviceFinder.ts";
import type { CaptureListener, PacketCapture } from "./PacketCapture.ts";

/** Captura el tráfico de Albion en todas las interfaces de red disponibles. */
export class NetworkCapture implements PacketCapture {
    private readonly openCaptures: DeviceCapture[] = [];

    public start(listener: CaptureListener): void {
        for (const device of findCaptureDevices(networkInterfaces(), cap.Cap, listener)) {
            this.openDevice(device, listener);
        }
        if (this.openCaptures.length === 0) {
            throw new Error("No network interface could be opened. Check that Npcap or libpcap is installed and that you have capture permissions.");
        }
    }

    public stop(): void {
        for (const capture of this.openCaptures) {
            capture.close();
        }
        this.openCaptures.length = 0;
    }

    /** Una interfaz que no se puede abrir no impide capturar en las demás. */
    private openDevice(device: string, listener: CaptureListener): void {
        const capture = new DeviceCapture(listener);
        try {
            capture.open(device);
            this.openCaptures.push(capture);
        } catch (error) {
            listener.handleCaptureError(error);
        }
    }
}
