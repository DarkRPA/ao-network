# Migrar de la versión 3 a la 4

La versión 4 tiene una API nueva y no es compatible con la 3. También cambia la licencia, de ISC a **GPL-3.0**: consulta los [créditos](creditos.md) antes de actualizar.

## Equivalencias

| Versión 3 | Versión 4 |
|---|---|
| `import { App } from "ao-network-revitalized"` | `import { AlbionSniffer } from "ao-network-revitalized"` |
| `new App(debug)` empieza a capturar | `new AlbionSniffer({ debug })` y después `sniffer.start()` |
| `app.on(4, función)` y comprobar el parámetro 252 | `sniffer.onEvent(Events.X, función)` |
| `app.on(2, función)` y comprobar el parámetro 253 | `sniffer.onOperationRequest(Operations.X, función)` |
| `app.on(3, función)` y comprobar el parámetro 253 | `sniffer.onOperationResponse(Operations.X, función)` |
| `app.use(función)`, con `{ event, context }` | `sniffer.onAnyMessage(función)`, con el mensaje y su `kind` |
| `context.parameters.get(1)` | `event.properties.name` o `event.parameters.get(1)` |
| `context.code`, `context.operationCode` | `event.photonCode`; el código de Albion está en `event.code` |
| `app.data.events` | `Events` y `Operations` |
| — | `sniffer.stop()`, `sniffer.onError(función)` |

## Ejemplo

Antes:

```js
app.on(4, (context) => {
    if(context.parameters.get(252) !== 29) return;
    console.log(context.parameters.get(1));
});
```

Ahora:

```ts
function handleNewCharacter(event: AlbionEvent<typeof Events.NewCharacter>): void {
    console.log(event.properties.name);
}

sniffer.onEvent(Events.NewCharacter, handleNewCharacter);
```

## Cambios de comportamiento

- **Tus errores ya no se ocultan.** Si una función falla, el error llega a `onError` o, si no la usas, a la consola. Las demás funciones siguen recibiendo el mensaje.
- **Sin duplicados.** Los mensajes retransmitidos por la red se entregan una sola vez.
- **Órdenes de mercado.** Ahora se entregan también cuando el servidor las envía en el lugar del mensaje de depuración.
- **Valores propios de Albion.** Los tipos personalizados de Photon son objetos `PhotonCustomValue`, con `customType` y `bytes`. Antes solo llegaban los bytes.
- **Interfaces de red.** Una que no se pueda abrir, como la de una VPN, ya no impide capturar en las demás.
