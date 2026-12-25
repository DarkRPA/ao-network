import { findMessageDefinition } from "../src/definitions/messageDefinitions.ts";
import type { AlbionMessage } from "../src/messages/AlbionMessage.ts";
import { PhotonCustomValue } from "../src/protocol18/PhotonValue.ts";
import type { PhotonValue } from "../src/protocol18/PhotonValue.ts";

const MAX_EXAMPLES = 5;
const MAX_EXAMPLE_LENGTH = 80;

interface ParameterObservation {
    readonly types: Set<string>;
    readonly examples: Set<string>;
    occurrences: number;
}

interface MessageObservation {
    readonly title: string;
    readonly unnamedParameters: Map<string, ParameterObservation>;
    readonly incompatibleProperties: Map<string, ParameterObservation>;
    occurrences: number;
}

/**
 * Reúne lo que falta por conocer de cada mensaje: los parámetros sin nombre y las
 * propiedades con nombre cuyo valor no encaja con el tipo de su definición.
 */
export class ParameterInspector {
    private readonly observations = new Map<string, MessageObservation>();

    public recordMessage(message: AlbionMessage): void {
        const observation = this.getMessageObservation(message);
        observation.occurrences++;
        for (const [key, value] of message.unnamedParameters) {
            recordValue(observation.unnamedParameters, String(key), value);
        }
        this.recordIncompatibleProperties(observation, message);
    }

    /** Redacta el informe en Markdown, con los mensajes más frecuentes primero. */
    public createReport(): string {
        const observations = [...this.observations.values()].sort(compareByOccurrences);
        const sections = ["# Informe del inspector"];
        for (const observation of observations) {
            sections.push(`## ${observation.title}\n\nRecibido ${observation.occurrences} veces.`);
            if (observation.incompatibleProperties.size > 0) {
                sections.push(`**Propiedades que no encajan con su definición**\n\n${createTable(observation.incompatibleProperties)}`);
            }
            if (observation.unnamedParameters.size > 0) {
                sections.push(`**Parámetros sin nombre**\n\n${createTable(observation.unnamedParameters)}`);
            }
        }
        return `${sections.join("\n\n")}\n`;
    }

    private getMessageObservation(message: AlbionMessage): MessageObservation {
        const title = `${message.kind}: ${message.name ?? "desconocido"} (${message.code ?? "sin código"})`;
        const existingObservation = this.observations.get(title);
        if (existingObservation !== undefined) {
            return existingObservation;
        }
        const observation = { title, unnamedParameters: new Map(), incompatibleProperties: new Map(), occurrences: 0 };
        this.observations.set(title, observation);
        return observation;
    }

    private recordIncompatibleProperties(observation: MessageObservation, message: AlbionMessage): void {
        const definition = message.code === undefined ? undefined : findMessageDefinition(message.kind, message.code);
        for (const [name, { key }] of Object.entries(definition ?? {})) {
            const value = message.parameters.get(key);
            const isMissing = value === undefined || value === null;
            if (!isMissing && message.properties[name] === undefined) {
                recordValue(observation.incompatibleProperties, `${key} ${name}`, value);
            }
        }
    }
}

function recordValue(observations: Map<string, ParameterObservation>, label: string, value: PhotonValue): void {
    const observation = observations.get(label) ?? { types: new Set(), examples: new Set(), occurrences: 0 };
    observation.occurrences++;
    observation.types.add(describeType(value));
    if (observation.examples.size < MAX_EXAMPLES) {
        observation.examples.add(describeExample(value));
    }
    observations.set(label, observation);
}

function describeType(value: PhotonValue): string {
    if (value === null) {
        return "nulo";
    }
    if (value instanceof PhotonCustomValue) {
        return `personalizado ${value.customType}`;
    }
    if (value instanceof Map) {
        return "diccionario";
    }
    if (Array.isArray(value)) {
        const elementTypes = new Set<string>();
        for (const element of value) {
            elementTypes.add(describeType(element));
        }
        return `lista de ${[...elementTypes].join(" y ") || "nada"}`;
    }
    switch (typeof value) {
        case "string":
            return "texto";
        case "boolean":
            return "booleano";
        case "bigint":
            return "entero largo";
        case "number":
            return Number.isInteger(value) ? "entero" : "decimal";
        default:
            return "mensaje";
    }
}

/** Resume un valor en una línea que se pueda incluir en una tabla de Markdown. */
function describeExample(value: PhotonValue): string {
    const text = JSON.stringify(convertToSerializable(value)) ?? "";
    const shortText = text.length > MAX_EXAMPLE_LENGTH ? `${text.slice(0, MAX_EXAMPLE_LENGTH)}…` : text;
    return shortText.replaceAll("|", "\\|").replaceAll("`", "'");
}

function convertToSerializable(value: unknown): unknown {
    if (typeof value === "bigint") {
        return String(value);
    }
    if (value instanceof PhotonCustomValue) {
        return Buffer.from(value.bytes).toString("hex");
    }
    if (value instanceof Map) {
        return convertToSerializable([...value]);
    }
    if (Array.isArray(value)) {
        const elements: unknown[] = [];
        for (const element of value) {
            elements.push(convertToSerializable(element));
        }
        return elements;
    }
    return value;
}

function createTable(observations: ReadonlyMap<string, ParameterObservation>): string {
    const lines = ["| Parámetro | Veces | Tipos | Ejemplos |", "|---|---|---|---|"];
    for (const [label, { occurrences, types, examples }] of observations) {
        lines.push(`| ${label} | ${occurrences} | ${[...types].join(", ")} | \`${[...examples].join("` · `")}\` |`);
    }
    return lines.join("\n");
}

function compareByOccurrences(first: MessageObservation, second: MessageObservation): number {
    return second.occurrences - first.occurrences;
}
