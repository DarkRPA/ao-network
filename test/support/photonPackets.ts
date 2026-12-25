import { calculatePhotonCrc } from "../../src/photon/PhotonCrc.ts";
import { encodeParameterTable } from "./protocol18Bytes.ts";
import type { EncodedParameter } from "./protocol18Bytes.ts";

const HEADER_LENGTH = 12;
const CRC_FLAG = 0xcc;

export interface PacketOptions {
    flags?: number;
    peerId?: number;
    challenge?: number;
}

export interface FragmentOptions {
    startSequence: number;
    fragmentCount: number;
    fragmentNumber: number;
    totalLength: number;
    offset: number;
    channelId?: number;
}

export function buildPacket(commands: Buffer[], options: PacketOptions = {}): Buffer {
    const header = Buffer.alloc(HEADER_LENGTH);
    header.writeUInt16BE(options.peerId ?? 1, 0);
    header.writeUInt8(options.flags ?? 0, 2);
    header.writeUInt8(commands.length, 3);
    header.writeUInt32BE(options.challenge ?? 99, 8);
    return Buffer.concat([header, ...commands]);
}

export function buildPacketWithCrc(commands: Buffer[]): Buffer {
    const header = buildPacket(commands, { flags: CRC_FLAG }).subarray(0, HEADER_LENGTH);
    const packet = Buffer.concat([header, Buffer.alloc(4), ...commands]);
    packet.writeUInt32BE(calculatePhotonCrc(packet), HEADER_LENGTH);
    return packet;
}

export function buildCommand(commandType: number, payload: Buffer, sequenceNumber: number, channelId = 0): Buffer {
    const header = Buffer.alloc(HEADER_LENGTH);
    header.writeUInt8(commandType, 0);
    header.writeUInt8(channelId, 1);
    header.writeUInt32BE(HEADER_LENGTH + payload.length, 4);
    header.writeUInt32BE(sequenceNumber, 8);
    return Buffer.concat([header, payload]);
}

export function buildReliableCommand(message: Buffer, sequenceNumber: number, channelId = 0): Buffer {
    return buildCommand(6, message, sequenceNumber, channelId);
}

export function buildUnreliableCommand(message: Buffer, sequenceNumber: number): Buffer {
    return buildCommand(7, Buffer.concat([Buffer.alloc(4), message]), sequenceNumber);
}

export function buildFragmentCommand(content: Buffer, options: FragmentOptions): Buffer {
    const fragmentHeader = Buffer.alloc(20);
    fragmentHeader.writeUInt32BE(options.startSequence, 0);
    fragmentHeader.writeUInt32BE(options.fragmentCount, 4);
    fragmentHeader.writeUInt32BE(options.fragmentNumber, 8);
    fragmentHeader.writeUInt32BE(options.totalLength, 12);
    fragmentHeader.writeUInt32BE(options.offset, 16);
    const sequenceNumber = options.startSequence + options.fragmentNumber;
    return buildCommand(8, Buffer.concat([fragmentHeader, content]), sequenceNumber, options.channelId ?? 0);
}

/** Divide un mensaje en fragmentos del tamaño indicado. */
export function splitIntoFragments(message: Buffer, fragmentLength: number, startSequence: number, channelId = 0): Buffer[] {
    const fragmentCount = Math.ceil(message.length / fragmentLength);
    const commands: Buffer[] = [];
    for (let fragmentNumber = 0; fragmentNumber < fragmentCount; fragmentNumber++) {
        const offset = fragmentNumber * fragmentLength;
        const content = message.subarray(offset, offset + fragmentLength);
        commands.push(buildFragmentCommand(content, { startSequence, fragmentCount, fragmentNumber, totalLength: message.length, offset, channelId }));
    }
    return commands;
}

export function buildMessage(messageType: number, body: number[]): Buffer {
    return Buffer.from([243, messageType, ...body]);
}

export function buildRequestMessage(parameters: EncodedParameter[], photonCode = 1): Buffer {
    return buildMessage(2, [photonCode, ...encodeParameterTable(parameters)]);
}

export function buildEventMessage(parameters: EncodedParameter[], photonCode = 1): Buffer {
    return buildMessage(4, [photonCode, ...encodeParameterTable(parameters)]);
}

export function buildResponseMessage(typedDebugValue: number[], parameters: EncodedParameter[], messageType = 3): Buffer {
    return buildMessage(messageType, [1, 0, 0, ...typedDebugValue, ...encodeParameterTable(parameters)]);
}
