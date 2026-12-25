import type { NetworkInterfaceInfo } from "node:os";
import type { CaptureListener } from "./PacketCapture.ts";

/** Averigua qué dispositivo de captura corresponde a una dirección IP. */
export interface DeviceLocator {
    findDevice(ipAddress: string): string | undefined;
}

type NetworkInterfaces = Readonly<Record<string, NetworkInterfaceInfo[] | undefined>>;

/**
 * Busca los dispositivos con dirección IPv4 externa. Cada uno aparece una sola vez, aunque
 * tenga varias direcciones. Las interfaces sin dispositivo se notifican y se omiten.
 */
export function findCaptureDevices(networkInterfaces: NetworkInterfaces, locator: DeviceLocator, listener: CaptureListener): string[] {
    const devices = new Set<string>();
    for (const [interfaceName, addresses = []] of Object.entries(networkInterfaces)) {
        for (const address of addresses) {
            if (address.family !== "IPv4" || address.internal) {
                continue;
            }
            const device = locator.findDevice(address.address);
            if (device === undefined) {
                listener.handleCaptureError(new Error(`No capture device found for network interface ${interfaceName}.`));
                continue;
            }
            devices.add(device);
        }
    }
    return [...devices];
}
