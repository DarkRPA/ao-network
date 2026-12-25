/** Fuente de tiempo en milisegundos. Permite probar las caducidades sin esperar. */
export interface Clock {
    now(): number;
}

/** Reloj real. No retrocede aunque cambie la hora del sistema. */
export class SystemClock implements Clock {
    public now(): number {
        return performance.now();
    }
}
