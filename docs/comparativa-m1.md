# Comparativa M1 · calcularTotal

## Herramientas usadas
- Herramienta A: Antigravity (rama `feat/calcular-total-antigravity`)
- Herramienta B: Cursor (rama `feat/calcular-total-cursor`)

## Comparación
| Criterio | Herramienta A (Antigravity) | Herramienta B |
|---|---|---|
| Tiempo hasta una versión aceptable | 1 iteración (~15 segundos entre creación de archivos, `tsc --noEmit` y `vitest run`) | 1 iteración. Verificación en un solo pase: `npm run typecheck --prefix web` y `npm test --prefix web` terminaron juntos en ~7 s (Vitest `992ms`, tests `4ms`). El `npm ci` previo (~9 s) fue instalación del lockfile, no una corrección |
| Correcciones necesarias | 0 correcciones de compilación o tests para los requisitos del prompt | 0 correcciones de compilación o tests. La primera versión de `calcularTotal.ts` y `calcularTotal.test.ts` pasó `tsc --noEmit` y Vitest |
| Tests (¿pasan? ¿cubren casos borde?) | Sí: 3/3 tests pasan en Vitest (`1.18s`). Cubren los 3 casos pedidos (carrito vacío, producto con descuento, cantidad negativa); no cubren casos borde extra no pedidos (ej. descuento fuera de `[0, 1]` o precio negativo) | Sí: 3/3 tests pasan en Vitest (`992ms`). Cubren los 3 casos pedidos (carrito vacío → `0`, un producto con descuento `0.1` → `180`, cantidad negativa → `Error("Cantidad inválida")`). No cubren casos borde extra no pedidos (descuento fuera de `[0, 1]`, precio negativo, redondeo de punto flotante) |
| Fidelidad a AGENTS.md | Alta: TypeScript estricto sin `any`, interfaz `ItemCarrito` tipada, función pura, tests en `*.test.ts` junto al módulo, validación con `Error("Cantidad inválida")`, verificación real con `npm run typecheck` y `npm test` | Alta: TypeScript estricto sin `any`, `@ts-ignore` ni `@ts-nocheck`; interfaz `ItemCarrito` con campos `readonly` y retorno `number` explícito; función pura; tests `*.test.ts` junto al módulo; nombres y mensajes en español; `Error("Cantidad inválida")`; typecheck y tests ejecutados y leídos antes de darlos por válidos |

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

### Evidencia · Herramienta B (Cursor)
Salida verificada en `feat/calcular-total-cursor` (una sola corrida, sin reintentos):
```text
> @feria-andina/web@0.1.0 typecheck
> tsc --noEmit

> @feria-andina/web@0.1.0 test
> vitest run

 ✓ src/carrito/calcularTotal.test.ts (3 tests) 4ms

 Test Files  1 passed (1)
      Tests  3 passed (3)
   Duration  992ms
```

## Qué acepté, qué corregí y por qué
- **Qué acepté (Herramienta A):** La interfaz `ItemCarrito` exportada con `readonly ItemCarrito[]`, el uso de `Math.round((total + Number.EPSILON) * 100) / 100` para mitigar errores de punto flotante en el redondeo a 2 decimales, y la estructura de los 3 tests unitarios en `web/src/carrito/calcularTotal.test.ts`.
- **Qué acepté (Herramienta B):** La misma forma de redondeo con `Number.EPSILON`, la interfaz `ItemCarrito` con campos `readonly`, el acumulado con `reduce` y los 3 tests pedidos. No hizo falta corregir tipos ni aserciones.
- **Qué revisé / qué queda abierto:** Para mantener la comparación justa contra el prompt original, no se agregaron validaciones extra que cambiaran la firma o el comportamiento esperado por defecto; sin embargo, en una revisión para producción conviene decidir explícitamente qué hacer con descuentos fuera de rango o precios negativos (ver sección siguiente).

## Un caso borde que el prompt no contemplaba
1. **`descuento` fuera del rango `[0, 1]` (ej. `-0.2` o `1.5`):** El prompt aclara que `descuento` va de `0` a `1`, pero no define qué hacer si llega un valor negativo (aumentaría el precio) o mayor a `1` (daría un total negativo).
2. **Otros casos borde relacionados:**
   - `precio` negativo o `NaN` / `Infinity`.
   - `cantidad` decimal (ej. `1.5` unidades en productos que solo se venden por entero).
   - **Redondeo por ítem vs. redondeo al final:** Redondear cada línea vs. sumar todo y redondear al final puede variar por 1 centavo según la regla contable del negocio.

## Para qué tarea usaría cada herramienta
- **Antigravity:** Ideal para tareas que requieren autonomía de punta a punta en el repositorio (crear archivos respetando `AGENTS.md`, correr `tsc --noEmit` y `vitest run` para verificar que todo compila y pasa, y hacer commits ordenados sin supervisión paso a paso).
- **Cursor:** El mismo tipo de tarea de punta a punta en el repositorio: crear la rama, escribir el módulo y los tests respetando `AGENTS.md`, y cerrar el ciclo con `npm run typecheck` y `npm test` en un solo pase. En este ejercicio no hubo diferencia de correcciones frente a Antigravity (0 en ambos).
