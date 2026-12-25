import type { Clock } from "./Clock.ts";
import { RecentSequenceRegistry } from "./RecentSequenceRegistry.ts";

const MAX_MESSAGE_LENGTH = 16 * 1024 * 1024;
const MAX_FRAGMENT_COUNT = 16 * 1024;
const MAX_PENDING_MESSAGES = 256;
const MAX_PENDING_BYTES = 64 * 1024 * 1024;
const TIME_TO_LIVE = 15000;

/** Un trozo de un mensaje demasiado grande para viajar en un solo comando. */
export interface Fragment {
    /** Identifica el mensaje al que pertenece. */
    messageKey: string;
    fragmentCount: number;
    fragmentNumber: number;
    /** Longitud del mensaje completo. */
    totalLength: number;
    /** Posición del contenido dentro del mensaje completo. */
    offset: number;
    content: Buffer;
}

interface ReceivedRange {
    start: number;
    end: number;
}

interface PendingMessage {
    fragmentCount: number;
    content: Buffer;
    receivedRanges: Map<number, ReceivedRange>;
    receivedBytes: number;
    lastUpdateTime: number;
}

/** Reconstruye los mensajes divididos en fragmentos, aunque lleguen desordenados o repetidos. */
export class FragmentAssembler {
    private readonly clock: Clock;
    private readonly pendingMessages = new Map<string, PendingMessage>();
    private readonly completedMessages: RecentSequenceRegistry;
    private pendingBytes = 0;

    public constructor(clock: Clock) {
        this.clock = clock;
        this.completedMessages = new RecentSequenceRegistry(clock, TIME_TO_LIVE, MAX_PENDING_MESSAGES);
    }

    /**
     * Añade un fragmento a su mensaje.
     * @returns El mensaje completo si este era el último fragmento que faltaba
     * @throws Error si el fragmento no es válido o contradice a los anteriores
     */
    public addFragment(fragment: Fragment): Buffer | undefined {
        this.ensureValidFragment(fragment);
        this.removeExpiredMessages();
        if (this.completedMessages.has(fragment.messageKey)) {
            return undefined;
        }

        const pendingMessage = this.getOrCreatePendingMessage(fragment);
        this.storeFragment(pendingMessage, fragment);

        const hasEveryFragment = pendingMessage.receivedRanges.size === pendingMessage.fragmentCount;
        const hasEveryByte = pendingMessage.receivedBytes === pendingMessage.content.length;
        if (!hasEveryFragment || !hasEveryByte) {
            return undefined;
        }
        this.removePendingMessage(fragment.messageKey);
        this.completedMessages.add(fragment.messageKey);
        return pendingMessage.content;
    }

    private ensureValidFragment(fragment: Fragment): void {
        const hasValidLength = fragment.totalLength > 0 && fragment.totalLength <= MAX_MESSAGE_LENGTH;
        const hasValidCount = fragment.fragmentCount > 0 && fragment.fragmentCount <= MAX_FRAGMENT_COUNT;
        const hasValidNumber = fragment.fragmentNumber < fragment.fragmentCount;
        const hasContent = fragment.content.length > 0;
        const fitsInMessage = fragment.offset + fragment.content.length <= fragment.totalLength;
        if (!hasValidLength || !hasValidCount || !hasValidNumber || !hasContent || !fitsInMessage) {
            throw new Error("Invalid fragment range.");
        }
    }

    private getOrCreatePendingMessage(fragment: Fragment): PendingMessage {
        const existingMessage = this.pendingMessages.get(fragment.messageKey);
        if (existingMessage === undefined) {
            return this.createPendingMessage(fragment);
        }
        const hasSameLength = existingMessage.content.length === fragment.totalLength;
        const hasSameCount = existingMessage.fragmentCount === fragment.fragmentCount;
        if (!hasSameLength || !hasSameCount) {
            this.removePendingMessage(fragment.messageKey);
            throw new Error("Incompatible fragment headers.");
        }
        return existingMessage;
    }

    private createPendingMessage(fragment: Fragment): PendingMessage {
        this.makeRoomFor(fragment.totalLength);
        const pendingMessage: PendingMessage = {
            fragmentCount: fragment.fragmentCount,
            content: Buffer.alloc(fragment.totalLength),
            receivedRanges: new Map(),
            receivedBytes: 0,
            lastUpdateTime: this.clock.now(),
        };
        this.pendingMessages.set(fragment.messageKey, pendingMessage);
        this.pendingBytes += fragment.totalLength;
        return pendingMessage;
    }

    private storeFragment(pendingMessage: PendingMessage, fragment: Fragment): void {
        const newRange: ReceivedRange = { start: fragment.offset, end: fragment.offset + fragment.content.length };
        const existingRange = pendingMessage.receivedRanges.get(fragment.fragmentNumber);
        pendingMessage.lastUpdateTime = this.clock.now();

        if (existingRange !== undefined) {
            if (!this.isSameFragment(pendingMessage, existingRange, newRange, fragment.content)) {
                this.removePendingMessage(fragment.messageKey);
                throw new Error("Conflicting duplicate fragment.");
            }
            return;
        }
        if (this.overlapsReceivedRange(pendingMessage, newRange)) {
            this.removePendingMessage(fragment.messageKey);
            throw new Error("Overlapping fragments.");
        }

        fragment.content.copy(pendingMessage.content, newRange.start);
        pendingMessage.receivedRanges.set(fragment.fragmentNumber, newRange);
        pendingMessage.receivedBytes += fragment.content.length;
    }

    private isSameFragment(pendingMessage: PendingMessage, existingRange: ReceivedRange, newRange: ReceivedRange, content: Buffer): boolean {
        if (existingRange.start !== newRange.start || existingRange.end !== newRange.end) {
            return false;
        }
        return pendingMessage.content.subarray(existingRange.start, existingRange.end).equals(content);
    }

    private overlapsReceivedRange(pendingMessage: PendingMessage, newRange: ReceivedRange): boolean {
        for (const receivedRange of pendingMessage.receivedRanges.values()) {
            if (newRange.start < receivedRange.end && receivedRange.start < newRange.end) {
                return true;
            }
        }
        return false;
    }

    /** Descarta los mensajes incompletos más antiguos hasta que quepa uno nuevo. */
    private makeRoomFor(byteCount: number): void {
        for (const oldestKey of this.pendingMessages.keys()) {
            const hasFreeSlot = this.pendingMessages.size < MAX_PENDING_MESSAGES;
            const hasFreeMemory = this.pendingBytes + byteCount <= MAX_PENDING_BYTES;
            if (hasFreeSlot && hasFreeMemory) {
                return;
            }
            this.removePendingMessage(oldestKey);
        }
    }

    private removeExpiredMessages(): void {
        const currentTime = this.clock.now();
        for (const [messageKey, pendingMessage] of this.pendingMessages) {
            if (currentTime - pendingMessage.lastUpdateTime >= TIME_TO_LIVE) {
                this.removePendingMessage(messageKey);
            }
        }
    }

    private removePendingMessage(messageKey: string): void {
        const pendingMessage = this.pendingMessages.get(messageKey);
        if (pendingMessage === undefined) {
            return;
        }
        this.pendingBytes -= pendingMessage.content.length;
        this.pendingMessages.delete(messageKey);
    }
}
