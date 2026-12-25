# Errores encontrados en la versión 3.1.0

Análisis realizado el 25-12-2026 sobre el commit `69fb9a9`, antes de reescribir el proyecto en TypeScript. Las rutas y líneas se refieren a ese commit.

Cómo se detectó cada error:

- **Ejecutado**: reproducido lanzando el código original.
- **Leído**: visto al revisar el código, sin reproducirlo.
- **Contrastado**: comparado con [albiondata-client](https://github.com/ao-data/albiondata-client).

**Estado:** los 15 están corregidos en la versión 4.0.0. Los de comportamiento (1 a 9 y 12) tienen pruebas en `test/`; falta confirmar el resultado con tráfico real.

> El código activo decodifica **Protocol18**. Lo que quedaba de Protocol16 no se utilizaba.

## Críticos

### 1. Se pierden las órdenes de mercado
`Protocol18Deserializer.js:96-99` · Ejecutado y contrastado

El servidor puede enviar las órdenes como una lista de textos en el hueco de `debugMessage`. El código descartaba todo lo que no fuera un texto simple. Si tras la lista no quedaban más bytes, fallaba al leer la tabla de parámetros y se perdía la respuesta completa.

## Altos

### 2. Las excepciones del usuario desaparecen
`AODecoder.js:110-119` · Ejecutado

Los callbacks se ejecutaban dentro del `try/catch` del decodificador. Un fallo en la aplicación solo se veía con `debug` activado y, además, impedía que se ejecutara `use()`.

### 3. Una interfaz que no se puede abrir detiene toda la aplicación
`interface.js:21-22`, `app.js:38` · Leído

El constructor lanzaba un error si `cap` no encontraba el dispositivo, algo normal con VPN, Docker o adaptadores virtuales.

### 4. Eventos duplicados con varias IP en la misma tarjeta
`app.js:30-41` · Leído

Se abría una captura por dirección IPv4 en lugar de una por dispositivo.

### 5. Las retransmisiones se emiten dos veces
`AODecoder.js:102` · Ejecutado

Photon reenvía los comandos fiables cuya confirmación se pierde. El número de secuencia se leía, pero no se usaba para descartar repeticiones.

### 6. Un paquete malformado bloquea el proceso
`Protocol18Deserializer.js:243-253` · Ejecutado

Los diccionarios no comprobaban el número de elementos. Con solo 6 bytes el proceso quedó bloqueado 1,9 segundos, y un tamaño mayor lo alarga más.

## Medios

### 7. Solo se procesa el primer paquete Photon del datagrama
`AODecoder.js:70-78` · Leído y contrastado

### 8. Se ignoran las respuestas de tipo 7
`AODecoder.js:154-166` · Leído y contrastado

Algunas versiones de Albion las usan como respuesta de operación.

### 9. No se puede detener la captura
`interface.js` · Leído

### 10. Los tipos no corresponden al código
`index.d.ts`, `package.json` · Leído

- Importaba `events`, que no existe: el módulo exporta `Events`.
- `MessageType` declaraba textos (`"4"`) y el código usa números (`4`).
- `on` y `use` declaraban dos argumentos y el código entrega uno.
- `App` declaraba `cap`, `linkType` y `buffer`, que no existen.
- `package.json` no indicaba dónde estaban los tipos.

### 11. La documentación y el ejemplo no funcionan
`data/index.js`, `README.md`, `example.js:1` · Ejecutado

- `aoNet.data.operations` era `undefined`.
- El README usaba `require` y `hasOwnProperty` sobre un `Map`, que siempre devuelve `false`.
- `example.js` importaba `./app` sin extensión y no arrancaba.

### 12. Los mensajes cifrados se descartan sin avisar
`AODecoder.js:56-59,149` · Leído

## Bajos

### 13. Código muerto
`Deserializer.js`, `AODecoder.js:122-234`, `package.json` · Ejecutado y leído

- Deserializador de Protocol16 con un `while(true)`, enteros largos mal calculados y mensajes de depuración permanentes.
- Funciones de recuperación de puntero que ya no llamaba nadie.
- Dependencia `network` sin uso.

### 14. Mensajes de error engañosos
`Protocol18Deserializer.js:214,300` · Ejecutado

El tipo 22 aparecía como `0x22`, que en hexadecimal es 34. Con datos muy anidados, el mensaje llegaba a 300 KB.

### 15. Requisitos y licencia contradictorios
`README.md`, `package.json` · Leído

El README prometía Node 14, pero `EventData.toString` exige Node 22. La licencia era ISC en `package.json` y MIT en el README.

## Sin errores

Las tablas de `data/` contienen 712 eventos y 556 operaciones, sin huecos ni duplicados, e idénticas a las de StatisticsAnalysis.
