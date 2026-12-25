# Estado del proyecto

Documento de traspaso entre sesiones. Actualízalo al terminar cada paso.

## Objetivo

Reescribir ao-network en TypeScript (versión 4.0.0), corregir los [errores encontrados](errores-encontrados.md) y dar nombre a las propiedades de los mensajes.

## Decisiones tomadas

- API pública nueva, sin compatibilidad con la 3.x.
- Licencia GPL-3.0, para reutilizar las definiciones de StatisticsAnalysis.
- Sin funciones lambda en ninguna parte del código.
- La validación con tráfico real la hace el propietario antes de publicar en npm.

## Pasos

- [x] 1. Guardar las tablas de códigos actualizadas
- [x] 2. Documentar los errores
- [x] 3. Licencia y créditos
- [x] 4. Configuración de TypeScript y tablas de datos
- [x] 5. `protocol18/`
- [x] 6. `photon/`
- [x] 7. `messages/` y `capture/`
- [x] 8. `definitions/`
- [x] 9. `AlbionSniffer`, ejemplo e inspector
- [ ] 10. Retirar el JavaScript antiguo y publicar la documentación
