# Comparativa M1 · calcularTotal

## Herramientas usadas
- Herramienta A: Antigravity (rama `feat/calcular-total-antigravity`)
- Herramienta B: [Pendiente: Copilot o Cursor en una segunda rama, ej. `feat/calcular-total-copilot`]

## Comparación
| Criterio | Herramienta A (Antigravity) | Herramienta B |
|---|---|---|
| Tiempo hasta una versión aceptable | 1 iteración (~15 segundos entre creación de archivos, `tsc --noEmit` y `vitest run`) | _Completar al probar Herramienta B_ |
| Correcciones necesarias | 0 correcciones de compilación o tests para los requisitos del prompt | _Completar al probar Herramienta B_ |
| Tests (¿pasan? ¿cubren casos borde?) | Sí: 3/3 tests pasan en Vitest (`1.18s`). Cubren los 3 casos pedidos (carrito vacío, producto con descuento, cantidad negativa); no cubren casos borde extra no pedidos (ej. descuento fuera de `[0, 1]` o precio negativo) | _Completar al probar Herramienta B_ |
| Fidelidad a AGENTS.md | Alta: TypeScript estricto sin `any`, interfaz `ItemCarrito` tipada, función pura, tests en `*.test.ts` junto al módulo, validación con `Error("Cantidad inválida")`, verificación real con `npm run typecheck` y `npm test` | _Completar al probar Herramienta B_ |

### Evidencia · Herramienta A (Antigravity)
Salida verificada en `feat/calcular-total-antigravity`:
```text
> @feria-andina/web@0.1.0 typecheck
> tsc --noEmit

> @feria-andina/web@0.1.0 test
> vitest run

 ✓ src/carrito/calcularTotal.test.ts (3 tests) 6ms

 Test Files  1 passed (1)
      Tests  3 passed (3)
```

## Qué acepté, qué corregí y por qué
- **Qué acepté (Herramienta A):** La interfaz `ItemCarrito` exportada con `readonly ItemCarrito[]`, el uso de `Math.round((total + Number.EPSILON) * 100) / 100` para mitigar errores de punto flotante en el redondeo a 2 decimales, y la estructura de los 3 tests unitarios en `web/src/carrito/calcularTotal.test.ts`.
- **Qué revisé / qué queda abierto:** Para mantener la comparación justa contra el prompt original, no se agregaron validaciones extra que cambiaran la firma o el comportamiento esperado por defecto; sin embargo, en una revisión para producción conviene decidir explícitamente qué hacer con descuentos fuera de rango o precios negativos (ver sección siguiente).
- **Herramienta B:** _Completar luego de ejecutar el mismo prompt en la segunda herramienta._

## Un caso borde que el prompt no contemplaba
1. **`descuento` fuera del rango `[0, 1]` (ej. `-0.2` o `1.5`):** El prompt aclara que `descuento` va de `0` a `1`, pero no define qué hacer si llega un valor negativo (aumentaría el precio) o mayor a `1` (daría un total negativo).
2. **Otros casos borde relacionados:**
   - `precio` negativo o `NaN` / `Infinity`.
   - `cantidad` decimal (ej. `1.5` unidades en productos que solo se venden por entero).
   - **Redondeo por ítem vs. redondeo al final:** Redondear cada línea vs. sumar todo y redondear al final puede variar por 1 centavo según la regla contable del negocio.

## Para qué tarea usaría cada herramienta
- **Antigravity:** Ideal para tareas que requieren autonomía de punta a punta en el repositorio (crear archivos respetando `AGENTS.md`, correr `tsc --noEmit` y `vitest run` para verificar que todo compila y pasa, y hacer commits ordenados sin supervisión paso a paso).
- **Herramienta B (Copilot / Cursor):** _Completar según la experiencia al ejecutar el mismo prompt en la segunda herramienta (por ejemplo, autocompletado en línea o ediciones rápidas dentro del IDE)._
