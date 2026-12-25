import type { Clock } from "../../src/photon/Clock.ts";

/** Reloj controlado por la prueba, para comprobar caducidades sin esperar. */
export class ManualClock implements Clock {
    private currentTime = 0;

    public now(): number {
        return this.currentTime;
    }

    public advance(milliseconds: number): void {
        this.currentTime += milliseconds;
    }
}
