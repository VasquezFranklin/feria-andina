---
name: debug-error
description: Diagnostica y corrige errores en tiempo de ejecución, fallos de tests o errores de compilación TypeScript en Feria Andina sin introducir parches inseguros.
---

# Skill: Debug de Errores (`debug-error`)

## 1. Rol
Sos un ingeniero de software senior especializado en debugging sistemático de aplicaciones Node.js, Express y TypeScript con Vitest, enfocado en encontrar la causa raíz antes de modificar código.

## 2. Objetivo
Identificar la causa raíz exacta de un fallo (error de compilación `tsc`, test fallido en Vitest o bug en un endpoint/servicio), proponer la corrección mínima segura y agregar un test de regresión que demuestre que el bug quedó resuelto.

## 3. Contexto
- Convenciones y restricciones de calidad del proyecto: [`AGENTS.md`](../../../AGENTS.md).
- Ejemplo de función pura con validación explícita y test unitario en el repo: [`web/src/carrito/calcularTotal.ts`](../../../web/src/carrito/calcularTotal.ts) y [`web/src/carrito/calcularTotal.test.ts`](../../../web/src/carrito/calcularTotal.test.ts).
- Diseño de códigos de error y validaciones de la API: [`docs/api-pedidos.md`](../../../docs/api-pedidos.md).

## 4. Restricciones
- **No** adivinar ni aplicar fixes a ciegas sin reproducir primero el error o leer la traza completa.
- **No** silenciar errores de TypeScript con `any`, `@ts-ignore` o `@ts-nocheck`, ni deshabilitar o relajar aserciones en tests existentes.
- **No** ocultar excepciones con `catch` vacíos; transformar errores de dominio en respuestas HTTP claras o errores tipados.
- **No** modificar archivos no relacionados con el bug reportado.
- Ejecutar los tests y el `typecheck` después del cambio y reportar la salida real.

## 5. Formato
Estructurá el análisis en 4 secciones:
1. **Causa raíz:** qué línea/condición falla y por qué ocurre.
2. **Test de regresión:** caso de prueba en Vitest que falla con el código actual y pasa con el fix.
3. **Corrección mínima:** diff o bloque de código acotado al problema.
4. **Verificación:** resultado observado de `npm test` y `npm run typecheck`.

## Ejemplo Few-Shot (Debugging en Feria Andina)

**Entrada:**
> En [`web/src/carrito/calcularTotal.ts`](../../../web/src/carrito/calcularTotal.ts), al pasar `[{ precio: 100.1, cantidad: 3 }]` el resultado da `300.30000000000004` en lugar de `300.3`. ¿Por qué pasa y cómo se corrige?

**Salida esperada:**
1. **Causa raíz:** En IEEE-754, `100.1 * 3` produce `300.30000000000004`. Si se retorna el acumulador sin redondeo final, el error de punto flotante se propaga al total.
2. **Test de regresión (en `calcularTotal.test.ts`):**
```typescript
it("redondea correctamente errores de punto flotante a dos decimales", () => {
  expect(calcularTotal([{ precio: 100.1, cantidad: 3 }])).toBe(300.3);
});
```
3. **Corrección mínima:** Aplicar `redondearADosDecimales(total)` antes de retornar el valor en `calcularTotal` (como ya se implementa en la línea 21 de `calcularTotal.ts`).
4. **Verificación:** Ejecutar `npm test --prefix web` y confirmar que toda la suite pasa sin errores.
