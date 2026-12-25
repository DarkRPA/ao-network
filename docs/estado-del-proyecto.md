# Estado del proyecto

Documento de traspaso entre sesiones. Actualízalo al terminar cada paso.

## Situación

La reescritura en TypeScript (versión 4.0.0) está terminada en la rama `refactor/typescript`. **Falta probarla con tráfico real**: no se ha publicado en npm ni se ha subido la rama.

## Decisiones tomadas

- API pública nueva, sin compatibilidad con la 3.x ([guía de migración](migracion-v4.md)).
- Licencia GPL-3.0, para reutilizar las definiciones de StatisticsAnalysis ([créditos](creditos.md)).
- Sin funciones lambda en ninguna parte del código.
- La validación con tráfico real la hace el propietario antes de publicar en npm.

## Recorrido de los datos

| Carpeta de `src/` | Responsabilidad |
|---|---|
| `capture/` | Abre las interfaces de red y extrae los datagramas UDP. Es la única que usa `cap` |
| `photon/` | Separa los comandos, une fragmentos y descarta retransmisiones |
| `protocol18/` | Convierte los bytes en valores |
| `messages/` | Averigua el código de Albion, asigna los nombres y reparte los mensajes |
| `definitions/` | Número, nombre y tipo de cada propiedad conocida |
| `data/` | Códigos de eventos y operaciones |

`PacketPipeline.ts` une estas capas y `AlbionSniffer.ts` es la API pública.

## Comprobado

- Comprobación de tipos y 62 pruebas.
- El decodificador antiguo y el nuevo dan el mismo resultado con 20.000 mensajes sintéticos que cubren todos los tipos. Solo cambian los errores corregidos, los valores personalizados y las respuestas sin tabla de parámetros, que ahora se aceptan.
- Los parámetros de las definiciones coinciden con los que leen los manejadores de StatisticsAnalysis.
- El paquete se instala y compila en un proyecto externo con `strict`.

## Pendiente de confirmar con tráfico real

- [ ] La captura en sí: solo se ha probado con tramas sintéticas.
- [ ] Los nombres y tipos de las propiedades.
- [ ] El formato de las listas anidadas (`0x40`), las tablas hash y las listas de diccionarios. StatisticsAnalysis los lee como aquí, pero albiondata-client y albion-rust no.
- [ ] Los parámetros 10 a 12 de la respuesta `GetMailInfos`, en los que las fuentes no coinciden.
- [ ] El descarte de retransmisiones.

**Cómo hacerlo:** ejecuta `npm run inspect` con el juego abierto. Muévete, cambia de mapa, combate, abre el mercado y el correo, y pulsa Ctrl+C. En el informe, revisa sobre todo las «Propiedades que no encajan con su definición» y el apartado «Errores».

## Mantenimiento

- **Tras un parche del juego:** actualiza `src/data/` si cambian los códigos y repasa el informe del inspector.
- **Para añadir un nombre:** edita `src/definitions/` y ejecuta `npm run docs:properties`. Si procede solo de albiondata-client, añádelo a la lista de `tools/generatePropertyDocs.ts`.
