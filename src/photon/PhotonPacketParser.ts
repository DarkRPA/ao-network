import { hash } from "node:crypto";
import type { PhotonMessage } from "../protocol18/PhotonValue.ts";
import { Protocol18Deserializer } from "../protocol18/Protocol18Deserializer.ts";
import { BinaryReader } from "./BinaryReader.ts";
import type { Clock } from "./Clock.ts";
import { FragmentAssembler } from "./FragmentAssembler.ts";
import { calculatePhotonCrc } from "./PhotonCrc.ts";
import { COMMAND_HEADER_LENGTH, CommandType, ENCRYPTED_MESSAGE_FLAG, MESSAGE_SIGNATURE, MessageType, PacketFlag, PHOTON_HEADER_LENGTH } from "./PhotonProtocol.ts";
import { RecentSequenceRegistry } from "./RecentSequenceRegistry.ts";

const RETRANSMISSION_WINDOW = 15000;
const MAX_REMEMBERED_COMMANDS = 8192;

/** Recibe el resultado de interpretar los paquetes. */
export interface PhotonMessageListener {
    handleMessage(message: PhotonMessage): void;
    handleEncryptedMessage(): void;
    handleDecodingError(error: unknown): void;
}

interface PacketHeader {
    peerId: number;
    flags: number;
    commandCount: number;
    challenge: number;
}

interface PhotonCommand {
    type: number;
    channelId: number;
    sequenceNumber: number;
    payload: Buffer;
}

/** Interpreta los datagramas de Photon y entrega los mensajes que contienen. */
export class PhotonPacketParser {
    private readonly listener: PhotonMessageListener;
    private readonly fragmentAssembler: FragmentAssembler;
    private readonly processedCommands: RecentSequenceRegistry;

    public constructor(listener: PhotonMessageListener, clock: Clock) {
        this.listener = listener;
        this.fragmentAssembler = new FragmentAssembler(clock);
        this.processedCommands = new RecentSequenceRegistry(clock, RETRANSMISSION_WINDOW, MAX_REMEMBERED_COMMANDS);
    }

    /**
     * Procesa un datagrama, que puede contener varios paquetes Photon seguidos.
     * @param datagram Contenido del datagrama UDP
     * @param connection Identifica el origen y el destino, para no mezclar conexiones
     */
    public parse(datagram: Buffer, connection: string): void {
        if (datagram.length < PHOTON_HEADER_LENGTH) {
            return;
        }
        const firstHeader = this.readPacketHeader(datagram);
        let pendingBytes = datagram;
        while (this.startsWithPacketFrom(pendingBytes, firstHeader)) {
            const packetLength = this.measurePacket(pendingBytes);
            this.parsePacket(pendingBytes.subarray(0, packetLength), connection);
            pendingBytes = pendingBytes.subarray(packetLength);
        }
    }

    private readPacketHeader(packet: Buffer): PacketHeader {
        const reader = new BinaryReader(packet);
        const peerId = reader.readUInt16BigEndian();
        const flags = reader.readUInt8();
        const commandCount = reader.readUInt8();
        reader.readUInt32BigEndian(); // Marca de tiempo, sin uso.
        const challenge = reader.readUInt32BigEndian();
        return { peerId, flags, commandCount, challenge };
    }

    /** Los paquetes de un mismo datagrama comparten identidad; cualquier otra cosa son bytes sobrantes. */
    private startsWithPacketFrom(bytes: Buffer, expectedHeader: PacketHeader): boolean {
        if (bytes.length < PHOTON_HEADER_LENGTH) {
            return false;
        }
        const header = this.readPacketHeader(bytes);
        return header.peerId === expectedHeader.peerId && header.challenge === expectedHeader.challenge;
    }

    /**
     * Calcula dónde termina el primer paquete sumando la longitud de sus comandos.
     * Si está cifrado o truncado no se puede saber, así que ocupa todos los bytes restantes.
     */
    private measurePacket(bytes: Buffer): number {
        const header = this.readPacketHeader(bytes);
        if (header.flags === PacketFlag.Encrypted) {
            return bytes.length;
        }
        const reader = this.createCommandReader(bytes, header);
        try {
            for (let index = 0; index < header.commandCount; index++) {
                this.readCommand(reader);
            }
            return PHOTON_HEADER_LENGTH + reader.position;
        } catch {
            return bytes.length;
        }
    }

    private parsePacket(packet: Buffer, connection: string): void {
        const header = this.readPacketHeader(packet);
        if (header.flags === PacketFlag.Encrypted) {
            this.listener.handleEncryptedMessage();
            return;
        }
        const reader = this.createCommandReader(packet, header);
        try {
            if (header.flags === PacketFlag.CrcEnabled) {
                this.ensureValidCrc(packet);
            }
            const commandScope = `${connection}|${header.peerId}|${header.challenge}`;
            for (let index = 0; index < header.commandCount; index++) {
                this.processCommand(this.readCommand(reader), commandScope);
            }
        } catch (error) {
            this.listener.handleDecodingError(error);
        }
    }

    /** Crea un lector situado en el primer comando, después de la cabecera y del posible CRC. */
    private createCommandReader(packet: Buffer, header: PacketHeader): BinaryReader {
        const reader = new BinaryReader(packet.subarray(PHOTON_HEADER_LENGTH));
        if (header.flags === PacketFlag.CrcEnabled && reader.remaining >= 4) {
            reader.readUInt32BigEndian();
        }
        return reader;
    }

    private ensureValidCrc(packet: Buffer): void {
        const reader = new BinaryReader(packet.subarray(PHOTON_HEADER_LENGTH));
        const receivedCrc = reader.readUInt32BigEndian();
        if (receivedCrc !== calculatePhotonCrc(packet)) {
            throw new Error("Invalid Photon CRC.");
        }
    }

    private readCommand(reader: BinaryReader): PhotonCommand {
        const type = reader.readUInt8();
        const channelId = reader.readUInt8();
        reader.readBytes(2); // Opciones y byte reservado, sin uso.
        const commandLength = reader.readUInt32BigEndian();
        const sequenceNumber = reader.readUInt32BigEndian();
        if (commandLength < COMMAND_HEADER_LENGTH) {
            throw new Error(`Invalid Photon command length: ${commandLength}.`);
        }
        const payload = reader.readBytes(commandLength - COMMAND_HEADER_LENGTH);
        return { type, channelId, sequenceNumber, payload };
    }

    /** Procesa un comando. Si su contenido es incorrecto, avisa sin afectar a los siguientes. */
    private processCommand(command: PhotonCommand, commandScope: string): void {
        let messageBytes: Buffer | undefined;
        try {
            messageBytes = this.extractMessageBytes(command, `${commandScope}|${command.channelId}`);
        } catch (error) {
            this.listener.handleDecodingError(error);
        }
        if (messageBytes !== undefined) {
            this.processMessage(messageBytes);
        }
    }

    /** @returns Los bytes de un mensaje completo, si el comando aporta uno nuevo */
    private extractMessageBytes(command: PhotonCommand, channelScope: string): Buffer | undefined {
        switch (command.type) {
            case CommandType.SendReliable:
                return this.isRetransmission(command, channelScope) ? undefined : command.payload;
            case CommandType.SendUnreliable:
                return this.extractUnreliableMessage(command.payload);
            case CommandType.SendFragment:
                return this.extractFragmentedMessage(command.payload, channelScope);
            default:
                return undefined;
        }
    }

    /**
     * Photon reenvía los comandos fiables cuya confirmación no llega a tiempo. También se compara
     * el contenido, para no perder un mensaje nuevo si la numeración vuelve a empezar.
     */
    private isRetransmission(command: PhotonCommand, channelScope: string): boolean {
        const contentHash = hash("sha1", command.payload);
        const commandKey = `${channelScope}|${command.sequenceNumber}|${contentHash}`;
        if (this.processedCommands.has(commandKey)) {
            return true;
        }
        this.processedCommands.add(commandKey);
        return false;
    }

    private extractUnreliableMessage(payload: Buffer): Buffer {
        const reader = new BinaryReader(payload);
        reader.readUInt32BigEndian(); // Número de secuencia no fiable, sin uso.
        return reader.readRemainingBytes();
    }

    private extractFragmentedMessage(payload: Buffer, channelScope: string): Buffer | undefined {
        const reader = new BinaryReader(payload);
        const startSequenceNumber = reader.readUInt32BigEndian();
        const fragmentCount = reader.readUInt32BigEndian();
        const fragmentNumber = reader.readUInt32BigEndian();
        const totalLength = reader.readUInt32BigEndian();
        const offset = reader.readUInt32BigEndian();
        const content = reader.readRemainingBytes();
        const messageKey = `${channelScope}|${startSequenceNumber}`;
        return this.fragmentAssembler.addFragment({ messageKey, fragmentCount, fragmentNumber, totalLength, offset, content });
    }

    private processMessage(messageBytes: Buffer): void {
        let message: PhotonMessage | undefined;
        try {
            const reader = new BinaryReader(messageBytes);
            const signature = reader.readUInt8();
            const messageType = reader.readUInt8();
            if (signature !== MESSAGE_SIGNATURE) {
                throw new Error(`Invalid Photon message signature: ${signature}.`);
            }
            if ((messageType & ENCRYPTED_MESSAGE_FLAG) !== 0) {
                this.listener.handleEncryptedMessage();
                return;
            }
            message = this.deserializeMessage(messageType, reader.readRemainingBytes());
        } catch (error) {
            this.listener.handleDecodingError(error);
        }
        if (message !== undefined) {
            this.listener.handleMessage(message);
        }
    }

    private deserializeMessage(messageType: number, body: Buffer): PhotonMessage | undefined {
        const deserializer = new Protocol18Deserializer(body);
        let message: PhotonMessage;
        switch (messageType) {
            case MessageType.OperationRequest:
                message = deserializer.deserializeOperationRequest();
                break;
            case MessageType.OperationResponse:
            case MessageType.AlternativeOperationResponse:
                message = deserializer.deserializeOperationResponse();
                break;
            case MessageType.Event:
                message = deserializer.deserializeEvent();
                break;
            default:
                return undefined;
        }
        deserializer.ensureFullyRead();
        return message;
    }
}
