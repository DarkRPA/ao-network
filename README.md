# AO Network

Lee el tráfico de Albion Online en tiempo real y entrega sus eventos y operaciones con nombre y tipo.

[![npm](https://img.shields.io/npm/v/ao-network-revitalized)](https://www.npmjs.com/package/ao-network-revitalized)
[![Licencia: GPL-3.0](https://img.shields.io/badge/licencia-GPL--3.0-blue.svg)](LICENSE)

Bifurcación de [Revalto/ao-network](https://github.com/Revalto/ao-network), reescrita en TypeScript. Si vienes de la versión 3, consulta la [guía de migración](docs/migracion-v4.md).

## Requisitos

- **Node.js 22** o posterior. El paquete es ESM: se carga con `import`.
- **Windows:** [Npcap](https://npcap.com/), instalado en modo compatible con WinPcap.
- **Linux y macOS:** `libpcap` con sus cabeceras de desarrollo y permisos para capturar tráfico.

```sh
npm install ao-network-revitalized
```

En un proyecto TypeScript, instala también `@types/node`.

## Uso

```ts
import { AlbionSniffer, Events } from "ao-network-revitalized";
import type { AlbionEvent, SnifferError } from "ao-network-revitalized";

function handleNewCharacter(event: AlbionEvent<typeof Events.NewCharacter>): void {
    console.log(event.properties.name, event.properties.guildName);
}

function handleError(error: SnifferError): void {
    console.error(error.source, error.cause);
}

const sniffer = new AlbionSniffer();
sniffer.onEvent(Events.NewCharacter, handleNewCharacter);
sniffer.onError(handleError);
sniffer.start();
```

| Método | Recibe |
|---|---|
| `onEvent(código, función)` | Los eventos de un tipo |
| `onOperationRequest(código, función)` | Las peticiones del cliente para una operación |
| `onOperationResponse(código, función)` | Las respuestas del servidor, con `returnCode` y `debugMessage` |
| `onAnyMessage(función)` | Todos los mensajes, incluidos los que no indican su código |
| `onEncryptedMessage(función)` | Un aviso por cada mensaje cifrado, cuyo contenido no se puede leer |
| `onError(función)` | Los errores de captura, de decodificación y de tus propias funciones |
| `removeListener(función)` | — |
| `start()` y `stop()` | — |

`start()` lanza un error si no puede abrir ninguna interfaz de red. Si solo fallan algunas, avisa por `onError` y captura en las demás.

## Contenido de un mensaje

| Campo | Contenido |
|---|---|
| `properties` | Las propiedades con nombre, como `properties.guildName` |
| `unnamedParameters` | Los parámetros que todavía no tienen nombre |
| `parameters` | Todos los parámetros originales, por número |
| `kind`, `code`, `name` | Clase de mensaje, código y nombre |

- **Cualquier propiedad puede ser `undefined`**, porque el servidor omite parámetros con frecuencia.
- **Los nombres son deducciones de la comunidad:** por la red solo viajan números. Hay 98 mensajes con nombres, todos en [propiedades conocidas](docs/propiedades-conocidas.md).
- **Plata, fama y similares** (`fixedPoint`) se entregan ya divididas entre 10.000.
- **Los enteros de 64 bits** de `parameters` y las marcas de tiempo son `bigint`.

### Órdenes de mercado

Cada orden llega como un texto JSON:

```ts
import { AlbionSniffer, Operations } from "ao-network-revitalized";
import type { AlbionOperationResponse } from "ao-network-revitalized";

function handleOffers(response: AlbionOperationResponse<typeof Operations.AuctionGetOffers>): void {
    for (const order of response.properties.marketOrders ?? []) {
        console.log(JSON.parse(order));
    }
}

const sniffer = new AlbionSniffer();
sniffer.onOperationResponse(Operations.AuctionGetOffers, handleOffers);
sniffer.start();
```

## Desarrollo

| Comando | Qué hace |
|---|---|
| `npm run typecheck` | Comprueba los tipos |
| `npm test` | Ejecuta las pruebas |
| `npm run example` | Muestra personajes cercanos, cambios de mapa y órdenes de mercado |
| `npm run inspect` | Reúne los parámetros sin nombre en `inspector-reports/` para identificarlos |
| `npm run docs:properties` | Regenera la lista de propiedades conocidas |

En Linux, `example` e `inspect` necesitan permisos de captura. Lo más sencillo es `sudo "$(which node)" examples/live-capture.ts` o `sudo "$(which node)" tools/inspect.ts`.

**Para añadir un nombre**, edita la definición del mensaje en `src/definitions/` y regenera la lista.

## Licencia

[GPL-3.0](LICENSE). Si distribuyes una aplicación que incluye este paquete, también debe ser GPL-3.0. Las fuentes están en [créditos](docs/creditos.md).
