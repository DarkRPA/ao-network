import assert from "node:assert/strict";
import type { NetworkInterfaceInfo } from "node:os";
import { test } from "node:test";
import { findCaptureDevices } from "../../src/capture/NetworkDeviceFinder.ts";
import type { DeviceLocator } from "../../src/capture/NetworkDeviceFinder.ts";
import type { CaptureListener } from "../../src/capture/PacketCapture.ts";

class RecordingCaptureListener implements CaptureListener {
    public readonly errors: unknown[] = [];

    public handleFrame(): void {
        assert.fail("No debía recibir tramas");
    }

    public handleCaptureError(error: unknown): void {
        this.errors.push(error);
    }
}

class FakeDeviceLocator implements DeviceLocator {
    private readonly devicesByAddress = new Map([["192.168.1.2", "eth0"], ["192.168.1.3", "eth0"], ["192.168.2.2", "wlan0"]]);

    public findDevice(ipAddress: string): string | undefined {
        return this.devicesByAddress.get(ipAddress);
    }
}

function createIpv4Address(address: string, internal = false): NetworkInterfaceInfo {
    return { address, internal, family: "IPv4", netmask: "255.255.255.0", mac: "00:00:00:00:00:00", cidr: null };
}

test("error 4: devuelve una sola vez un dispositivo con varias direcciones", function returnsUniqueDevices() {
    const listener = new RecordingCaptureListener();
    const interfaces = {
        eth0: [createIpv4Address("192.168.1.2"), createIpv4Address("192.168.1.3")],
        wlan0: [createIpv4Address("192.168.2.2")],
        lo: [createIpv4Address("127.0.0.1", true)],
    };
    assert.deepEqual(findCaptureDevices(interfaces, new FakeDeviceLocator(), listener), ["eth0", "wlan0"]);
    assert.deepEqual(listener.errors, []);
});

test("error 3: avisa de una interfaz sin dispositivo y sigue con las demás", function skipsMissingDevices() {
    const listener = new RecordingCaptureListener();
    const interfaces = { vpn: [createIpv4Address("10.8.0.2")], wlan0: [createIpv4Address("192.168.2.2")] };
    assert.deepEqual(findCaptureDevices(interfaces, new FakeDeviceLocator(), listener), ["wlan0"]);
    assert.match(String(listener.errors[0]), /vpn/);
});
