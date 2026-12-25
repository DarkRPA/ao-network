import type { CaptureListener } from "./capture/PacketCapture.ts";
import { extractAlbionDatagram } from "./capture/UdpPayloadExtractor.ts";
import { createAlbionMessage } from "./messages/AlbionMessageFactory.ts";
import type { MessageDispatcher } from "./messages/MessageDispatcher.ts";
import { SystemClock } from "./photon/Clock.ts";
import { PhotonPacketParser } from "./photon/PhotonPacketParser.ts";
import type { PhotonMessageListener } from "./photon/PhotonPacketParser.ts";
import type { PhotonMessage } from "./protocol18/PhotonValue.ts";

/** Recorrido completo de los datos: de la trama capturada al mensaje con nombre. */
export class PacketPipeline implements CaptureListener, PhotonMessageListener {
    private readonly dispatcher: MessageDispatcher;
    private readonly packetParser = new PhotonPacketParser(this, new SystemClock());

    public constructor(dispatcher: MessageDispatcher) {
        this.dispatcher = dispatcher;
    }

    public handleFrame(frame: Buffer): void {
        const datagram = extractAlbionDatagram(frame);
        if (datagram !== undefined) {
            this.packetParser.parse(datagram.payload, datagram.connection);
        }
    }

    public handleCaptureError(error: unknown): void {
        this.dispatcher.reportError("capture", error);
    }

    public handleMessage(message: PhotonMessage): void {
        this.dispatcher.dispatchMessage(createAlbionMessage(message));
    }

    public handleEncryptedMessage(): void {
        this.dispatcher.dispatchEncryptedMessage();
    }

    public handleDecodingError(error: unknown): void {
        this.dispatcher.reportError("decoding", error);
    }
}
