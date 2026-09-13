import {BinaryReader} from './BinaryReader.js';
import {Protocol16} from './PhotonParser/index.js';
import {Protocol18Deserializer} from './PhotonParser/Protocol16/Protocol18Deserializer.js';

export class AODecoder {
    CODIGO_1 = -12;
    CODIGO_4 = -12;
    CODIGO_5 = -12;
    CODIGO_6 = -12;
    CODIGO_7 = -16;
    CODIGO_8 = -32;

    constructor(events, debug) {
        this.events = events;
        this.debug = debug;

        this.commandHeaderLength = 12;
        this.photonHeaderLength = 12;

        this.commandType = {
            Ping: 5,
            Acknowledge: 1,
            Disconnect: 4,
            SendReliable: 6,
            SendUnreliable: 7,
            SendFragment: 8
        };

        this.messageType = {
            OperationRequest: 2,
            OperationResponse: 3,
            Event: 4
        };

        this.Deserializer = new Protocol16.Protocol18Deserializer();
        this._pendingSegments = new Map();
        this._completedSegments = new Map();
        this._pendingSegmentBytes = 0;
        this.maxSegmentLength = 16 * 1024 * 1024;
        this.maxFragmentCount = 16 * 1024;
        this.maxPendingSegments = 256;
        this.maxPendingSegmentBytes = 64 * 1024 * 1024;
        this.segmentTimeout = 15000;
    }

    packetHandler(buf, connection = "") {
        this.cleanupSegments();
        if(buf.length < this.photonHeaderLength) return;
        const p = new BinaryReader(buf);
        const peerId = p.ReadUInt16();
        const flags = p.ReadByte();
        const commandCount = p.ReadByte();
        const timestamp = p.ReadUInt32();
        const challenge = p.ReadUInt32();

        if(flags === 1) {
            if(this.debug) console.log("Encrypted packages are not supported");
            return;
        }

        if(flags === 204) {
            if(p.remaining < 4) return;
            const crc = p.ReadUInt32();
            if(crc !== this.calculateCrc(buf)) {
                if(this.debug) console.log("Invalid Photon CRC.");
                return;
            }
        }

        for(let commandIdx = 0; commandIdx < commandCount; commandIdx++) {
            try {
                this.handleCommand(p, { connection, peerId, challenge });
            } catch (error) {
                // Sin una longitud válida no conocemos dónde empieza el siguiente comando.
                if(this.debug) console.log(error);
                break;
            }
        }
    }

    calculateCrc(buffer) {
        let result = 0xFFFFFFFF;
        for(let i = 0; i < buffer.length; i++) {
            // El campo CRC ocupa los cuatro bytes posteriores a la cabecera Photon.
            const value = i >= this.photonHeaderLength && i < this.photonHeaderLength + 4 ? 0 : buffer[i];
            result ^= value;
            for(let bit = 0; bit < 8; bit++) {
                result = (result >>> 1) ^ ((result & 1) !== 0 ? 0xEDB88320 : 0);
            }
        }
        return result >>> 0;
    }

    handleCommand(p, context = {}) {
        p.ensureRemaining(this.commandHeaderLength);
        const commandStart = p.position;
        const commandType = p.ReadUInt8();
        const channelId = p.ReadUInt8();
        const commandFlags = p.ReadUInt8();
        const unkBytes = p.ReadUInt8();
        const commandLength = p.ReadUInt32();
        const sequenceNumber = p.ReadUInt32();

        if(commandLength < this.commandHeaderLength || commandLength > p.length - commandStart) {
            throw new Error("Invalid command length.");
        }

        // Aislamos el comando antes de deserializar: un fallo no invade el siguiente.
        const payload = new BinaryReader(p.ReadBytes(commandLength - this.commandHeaderLength));
        try {
            if(commandType === this.commandType.SendReliable || commandType === this.commandType.SendUnreliable) {
                if(commandType === this.commandType.SendUnreliable) payload.ReadUInt32();
                this.handleSendReliable(payload, payload.remaining);
            } else if(commandType === this.commandType.SendFragment) {
                this.handleSendFragment(payload, payload.remaining, { ...context, channelId });
            }
        } catch (error) {
            if(this.debug) console.log(error);
        }
    }

    checkIfLengthIsCorrect(p, length, startingPoint){
        return (p.buf[startingPoint + length] == this.commandType.SendReliable || p.buf[startingPoint + length] == this.commandType.SendFragment || p.buf[startingPoint + length] == this.commandType.SendUnreliable || p.buf[startingPoint + length] == this.commandType.SendFragment || p.buf[startingPoint + length] == 0);
    }

    findCorrectLengthOfCommand(p, startingPoint){
        let internalCounter = p.position;
        let found = false;
        let result = -1;

        while(!found && internalCounter >= 0 && internalCounter + 3 < p.length){
            if((p.buf[internalCounter] == this.commandType.SendFragment || p.buf[internalCounter] == this.commandType.SendReliable || p.buf[internalCounter] == this.commandType.SendUnreliable) && (p.buf[internalCounter + 3] == 0)){
                found = true;
                result = (internalCounter - startingPoint);
            }else{
                internalCounter++;
            }
        }

        return result;
    }

    handleSendReliable(p, commandLength) {
        if(commandLength < 2) throw new Error("Incomplete Photon message header.");
        const message = new BinaryReader(p.ReadBytes(commandLength));
        const signature = message.ReadByte();
        const messageType = message.ReadByte();
        if(signature !== 243) throw new Error("Invalid Photon message signature.");
        if((messageType & 0x80) !== 0) return;

        const payload = new Protocol16.Stream(0);
        payload.setBuffer(message.ReadBytes(message.remaining));
        let context;
        switch(messageType) {
            case this.messageType.OperationRequest:
                context = Protocol18Deserializer.deserializeOperationRequest(payload);
                break;
            case this.messageType.OperationResponse:
                context = Protocol18Deserializer.deserializeOperationResponse(payload);
                break;
            case this.messageType.Event:
                context = Protocol18Deserializer.deserializeEventData(payload);
                break;
            default:
                return;
        }

        if(payload.remaining !== 0) throw new Error(`Unread Photon payload: ${payload.remaining} byte(s).`);
        this.events.emitPacketEvent(messageType, context);
    }

    checkBytesPlus(p, bytes){
        let starting = p.position - 1;
        return p.buf[starting + Math.abs(bytes)] == 243 && (p.buf[starting + Math.abs(bytes) + 1] == this.messageType.Event || p.buf[starting + Math.abs(bytes) + 1] == this.messageType.OperationRequest || p.buf[starting + Math.abs(bytes) + 1] == this.messageType.OperationResponse);
    }

    checkBytesPlusReliable(p){
        return this.checkBytesPlus(p, this.CODIGO_6);
    }

    checkBytesPlusUnReliable(p){
        return this.checkBytesPlus(p, this.CODIGO_7);
    }

    checkBytesPlusFragment(p){
        return this.checkBytesPlus(p, this.CODIGO_8);
    }

    handleRetrySkip(p){
        return this.trySkipCommand(p);
    }

    retryCommand(p){
        return this.trySkipCommand(p, true);
    }

    // Funciones que probablemente queden obsoletas ya que el puntero ya no se desincronizará
    trySkipCommand(p, retry = false){
        let startingPosition = p.position;
        let startFound = false;
        let sumatorio = (!retry)?1:-1;
        
        while(!startFound){
            if(p.position >= p.length || p.position < 0) startFound = true;
            if(p.buf[p.position] == 243 && (p.buf[p.position + Math.abs(sumatorio)] == this.messageType.Event || p.buf[p.position + Math.abs(sumatorio)] == this.messageType.OperationRequest || p.buf[p.position + Math.abs(sumatorio)] == this.messageType.OperationResponse)){
                
                if(p.buf[p.position + this.CODIGO_7] == this.commandType.SendUnreliable){
                    p.position += this.CODIGO_7;
                    return (retry)?1:0;
                }

                if(p.buf[p.position + this.CODIGO_6] == this.commandType.SendReliable){
                    p.position += this.CODIGO_6;
                    return (retry)?1:0;
                }

                if(p.buf[p.position + this.CODIGO_8] == this.commandType.SendFragment){
                    p.position += this.CODIGO_8;
                    return (retry)?1:0;
                }

                p.position += sumatorio;
            }else{
                p.position += sumatorio;
            }
        }

        if(!retry){
            return -2;
        }

        p.position = startingPosition;
        return -1;
    }

    handleSendFragment(p, commandLength, context = {}) {
        if(commandLength <= 20 || commandLength > p.remaining) {
            throw new Error("Invalid fragment command length.");
        }
        const startSequenceNumber = p.ReadUInt32();
        const fragmentCount = p.ReadUInt32();
        const fragmentNumber = p.ReadUInt32();
        const totalLength = p.ReadUInt32();
        const fragmentOffset = p.ReadUInt32();
        const fragmentLength = commandLength - 20;

        if(totalLength <= 0 || totalLength > this.maxSegmentLength || fragmentCount <= 0 || fragmentCount > this.maxFragmentCount || fragmentCount > totalLength || fragmentNumber >= fragmentCount || fragmentOffset > totalLength || fragmentLength > totalLength - fragmentOffset) {
            throw new Error("Invalid fragment range.");
        }

        const key = JSON.stringify([context.connection ?? "", context.peerId ?? 0, context.challenge ?? 0, context.channelId ?? 0, startSequenceNumber]);
        this.handleSegmentedPayload(key, totalLength, fragmentLength, fragmentOffset, p, fragmentCount, fragmentNumber);
    }

    handleFinishedSegmentedPackage(totalPayload) {
        const p = new BinaryReader(totalPayload);
        this.handleSendReliable(p, totalPayload.length);
    }

    handleSegmentedPayload(key, totalLength, fragmentLength, fragmentOffset, p, fragmentCount, fragmentNumber) {
        if(![totalLength, fragmentLength, fragmentOffset, fragmentCount, fragmentNumber].every(Number.isSafeInteger) || totalLength <= 0 || totalLength > this.maxSegmentLength || fragmentLength <= 0 || fragmentOffset < 0 || fragmentOffset + fragmentLength > totalLength || fragmentCount <= 0 || fragmentCount > this.maxFragmentCount || fragmentCount > totalLength || fragmentNumber < 0 || fragmentNumber >= fragmentCount) {
            throw new Error("Invalid fragment range.");
        }
        const bytes = p.ReadBytes(fragmentLength);
        if(this._completedSegments.has(key)) return;
        const segmentedPackage = this.getSegmentedPackage(key, totalLength, fragmentCount);
        const existing = segmentedPackage.fragments.get(fragmentNumber);

        if(existing) {
            if(existing.offset !== fragmentOffset || existing.length !== fragmentLength || !bytes.equals(segmentedPackage.totalPayload.subarray(fragmentOffset, fragmentOffset + fragmentLength))) {
                this.removeSegment(key);
                throw new Error("Conflicting duplicate fragment.");
            }
            segmentedPackage.lastSeen = Date.now();
            return;
        }

        for(const fragment of segmentedPackage.fragments.values()) {
            if(fragmentOffset < fragment.offset + fragment.length && fragment.offset < fragmentOffset + fragmentLength) {
                this.removeSegment(key);
                throw new Error("Overlapping fragments.");
            }
        }

        bytes.copy(segmentedPackage.totalPayload, fragmentOffset);
        segmentedPackage.fragments.set(fragmentNumber, { offset: fragmentOffset, length: fragmentLength });
        segmentedPackage.bytesWritten += fragmentLength;
        segmentedPackage.lastSeen = Date.now();

        if(segmentedPackage.fragments.size === fragmentCount && segmentedPackage.bytesWritten === totalLength) {
            this.removeSegment(key);
            this._completedSegments.set(key, Date.now());
            if(this._completedSegments.size > this.maxPendingSegments) {
                this._completedSegments.delete(this._completedSegments.keys().next().value);
            }
            this.handleFinishedSegmentedPackage(segmentedPackage.totalPayload);
        }
    }

    removeSegment(key) {
        const segment = this._pendingSegments.get(key);
        if(segment) {
            this._pendingSegmentBytes -= segment.totalLength;
            this._pendingSegments.delete(key);
        }
    }

    cleanupSegments() {
        const now = Date.now();
        for(const [key, segment] of this._pendingSegments) {
            if(now - segment.lastSeen >= this.segmentTimeout) this.removeSegment(key);
        }
        for(const [key, timestamp] of this._completedSegments) {
            if(now - timestamp >= this.segmentTimeout) this._completedSegments.delete(key);
        }
    }

    getSegmentedPackage(key, totalLength, fragmentCount) {
        const existing = this._pendingSegments.get(key);
        if(existing) {
            if(existing.totalLength !== totalLength || existing.fragmentCount !== fragmentCount) {
                this.removeSegment(key);
                throw new Error("Incompatible fragment headers.");
            }
            return existing;
        }

        while(this._pendingSegments.size >= this.maxPendingSegments || this._pendingSegmentBytes + totalLength > this.maxPendingSegmentBytes) {
            const oldestKey = this._pendingSegments.keys().next().value;
            if(oldestKey === undefined) throw new Error("Fragment assembly exceeds memory limit.");
            this.removeSegment(oldestKey);
        }

        const segmentedPackage = {
            totalLength,
            fragmentCount,
            bytesWritten: 0,
            fragments: new Map(),
            totalPayload: Buffer.alloc(totalLength),
            lastSeen: Date.now()
        };
        this._pendingSegments.set(key, segmentedPackage);
        this._pendingSegmentBytes += totalLength;
        return segmentedPackage;
    }
}
