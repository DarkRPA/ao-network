import type { Clock } from "./Clock.ts";

/** Recuerda durante un tiempo las secuencias ya procesadas, para descartar retransmisiones. */
export class RecentSequenceRegistry {
    private readonly clock: Clock;
    private readonly timeToLive: number;
    private readonly maxEntries: number;
    /** Un Map conserva el orden de inserción: las primeras claves son las más antiguas. */
    private readonly registrationTimes = new Map<string, number>();

    /**
     * @param timeToLive Milisegundos que se recuerda cada clave
     * @param maxEntries Número máximo de claves recordadas
     */
    public constructor(clock: Clock, timeToLive: number, maxEntries: number) {
        this.clock = clock;
        this.timeToLive = timeToLive;
        this.maxEntries = maxEntries;
    }

    public has(key: string): boolean {
        this.removeExpiredKeys();
        return this.registrationTimes.has(key);
    }

    public add(key: string): void {
        this.removeExpiredKeys();
        this.registrationTimes.delete(key);
        this.registrationTimes.set(key, this.clock.now());
        if (this.registrationTimes.size > this.maxEntries) {
            this.removeOldestKey();
        }
    }

    private removeExpiredKeys(): void {
        const currentTime = this.clock.now();
        for (const [key, registrationTime] of this.registrationTimes) {
            if (currentTime - registrationTime < this.timeToLive) {
                return;
            }
            this.registrationTimes.delete(key);
        }
    }

    private removeOldestKey(): void {
        for (const oldestKey of this.registrationTimes.keys()) {
            this.registrationTimes.delete(oldestKey);
            return;
        }
    }
}
