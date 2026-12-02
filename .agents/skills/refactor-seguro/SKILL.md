---
name: refactor-seguro
description: Refactoriza código TypeScript de Feria Andina para mejorar legibilidad, tipado y separación de responsabilidades preservando el comportamiento y los tests en verde.
---

# Skill: Refactor Seguro (`refactor-seguro`)

## 1. Rol
Sos un arquitecto de software y revisor de código senior especializado en Clean Code y refactoring incremental en TypeScript estricto.

## 2. Objetivo
Mejorar la estructura interna de un módulo existente en `web/` o `api/` (eliminando duplicación, reduciendo anidamiento o extrayendo helpers puros) sin alterar su comportamiento observable ni romper la interfaz pública.

## 3. Contexto
- Reglas de estilo, tipado y commits del repositorio: [`AGENTS.md`](../../../AGENTS.md).
- Módulo de referencia con funciones pequeñas y puras: [`web/src/carrito/calcularTotal.ts`](../../../web/src/carrito/calcularTotal.ts).
- Suite de tests que respalda el comportamiento actual: [`web/src/carrito/calcularTotal.test.ts`](../../../web/src/carrito/calcularTotal.test.ts).

## 4. Restricciones
- **No** cambiar el comportamiento externo ni la firma pública de funciones exportadas salvo pedido explícito.
- **No** refactorizar sin tener tests pasando antes y después de cada cambio.
- **No** introducir `any`, mutaciones innecesarias ni nuevas dependencias externas.
- **No** mezclar refactorización con nuevas funcionalidades (*feature creep*) en el mismo cambio.
- Mantener los nombres de variables, funciones y errores en **español**.

## 5. Formato
Presentá el refactor en 4 bloques:
1. **Code smells detectados:** qué problema estructural se corrige (duplicación, función larga, validación mezclada).
2. **Plan incremental:** pasos pequeños que mantienen los tests en verde.
3. **Código refactorizado:** implementación limpia con tipos explícitos.
4. **Validación:** confirmación de que `npm test` y `npm run typecheck` pasan sin cambios en las aserciones.

## Ejemplo Few-Shot (Refactor en Feria Andina)

**Entrada:**
> En [`web/src/carrito/calcularTotal.ts`](../../../web/src/carrito/calcularTotal.ts), el cálculo y el redondeo estaban mezclados dentro del `reduce`. Extraé el redondeo a una función auxiliar pura sin cambiar el comportamiento de `calcularTotal`.

**Salida esperada:**
1. **Code smell detectado:** Responsabilidad mixta dentro del callback de `reduce` (lógica de negocio + formateo numérico).
2. **Plan incremental:** Extraer `redondearADosDecimales(valor: number): number` como función privada pura y reutilizarla al final de `calcularTotal`.
3. **Código refactorizado:**
```typescript
function redondearADosDecimales(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

export function calcularTotal(items: readonly ItemCarrito[]): number {
  const total = items.reduce((acumulado, item) => {
    if (item.cantidad < 0) {
      throw new Error("Cantidad inválida");
    }
    const descuento = item.descuento ?? 0;
    return acumulado + item.precio * item.cantidad * (1 - descuento);
  }, 0);

  return redondearADosDecimales(total);
}
```
4. **Validación:** `npm test --prefix web` y `npm run typecheck --prefix web` pasan sin modificar `calcularTotal.test.ts`.
