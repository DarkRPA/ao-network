import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { AlbionSniffer } from "../src/index.ts";
import type { SnifferError } from "../src/index.ts";
import { ParameterInspector } from "./ParameterInspector.ts";

const REPORT_DIRECTORY = new URL("../inspector-reports/", import.meta.url);

const inspector = new ParameterInspector();
const sniffer = new AlbionSniffer();
const errorCounts = new Map<string, number>();
let encryptedMessageCount = 0;

function countError(error: SnifferError): void {
    errorCounts.set(error.message, (errorCounts.get(error.message) ?? 0) + 1);
}

function countEncryptedMessage(): void {
    encryptedMessageCount++;
}

function createErrorSummary(): string {
    const lines = ["## Errores", "", `Mensajes cifrados: ${encryptedMessageCount}`, ""];
    for (const [message, count] of errorCounts) {
        lines.push(`- ${count} × ${message}`);
    }
    return `${lines.join("\n")}\n`;
}

function saveReportAndExit(): void {
    sniffer.stop();
    const fileName = `${new Date().toISOString().replaceAll(":", "-")}.md`;
    const reportFile = new URL(fileName, REPORT_DIRECTORY);
    mkdirSync(REPORT_DIRECTORY, { recursive: true });
    writeFileSync(reportFile, `${inspector.createReport()}\n${createErrorSummary()}`);
    console.log(`Informe guardado en ${fileURLToPath(reportFile)}`);
    process.exit(0);
}

sniffer.onAnyMessage(inspector.recordMessage.bind(inspector));
sniffer.onEncryptedMessage(countEncryptedMessage);
sniffer.onError(countError);
process.once("SIGINT", saveReportAndExit);
sniffer.start();
console.log("Inspector en marcha. Juega con normalidad y pulsa Ctrl+C para guardar el informe.");
console.log("El informe puede contener nombres de otros jugadores: revísalo antes de compartirlo.");
