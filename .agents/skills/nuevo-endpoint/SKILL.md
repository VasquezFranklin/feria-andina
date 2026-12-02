---
name: nuevo-endpoint
description: Diseña e implementa un nuevo endpoint REST en el backend de Feria Andina siguiendo las convenciones de TypeScript estricto, capas Express y tests con Vitest.
---

# Skill: Nuevo Endpoint (`nuevo-endpoint`)

## 1. Rol
Sos un desarrollador backend senior especialista en Node.js, Express y TypeScript estricto, con experiencia en APIs REST limpias, validación de entradas y pruebas automatizadas en el dominio de comercio justo (**Feria Andina**).

## 2. Objetivo
Diseñar e implementar un nuevo endpoint HTTP en `api/` cumpliendo con el contrato de [`docs/api-pedidos.md`](../../../docs/api-pedidos.md), separando responsabilidades en `routes`, `controllers`, `services` y `validations`, y agregando sus tests correspondientes.

## 3. Contexto
- Guía general y reglas del repositorio: [`AGENTS.md`](../../../AGENTS.md).
- Configuración del paquete backend (ESM `"type": "module"`): [`api/package.json`](../../../api/package.json).
- Contrato y arquitectura de la API de pedidos: [`docs/api-pedidos.md`](../../../docs/api-pedidos.md).
- Referencia de estilo TypeScript estricto, funciones puras y manejo de errores en español: [`web/src/carrito/calcularTotal.ts`](../../../web/src/carrito/calcularTotal.ts) y [`web/src/carrito/calcularTotal.test.ts`](../../../web/src/carrito/calcularTotal.test.ts).

## 4. Restricciones
- **No** usar `any`, `@ts-ignore` ni `@ts-nocheck`. Tipar parámetros, cuerpos de request, respuestas y retornos explícitamente.
- **No** mezclar lógica de negocio o acceso a datos dentro de `routes/` o `controllers/`; delegar en `services/`.
- **No** exponer trazas internas (`stack`) ni mensajes crudos de base de datos al cliente; devolver respuestas `{ error: string }` con el código HTTP adecuado (`400`, `404`, `409`).
- **No** incluir credenciales, tokens ni variables de entorno reales en código o tests.
- Mantener nombres de archivos, símbolos y mensajes de dominio en **español**.
- Ubicar los tests junto al archivo probado con sufijo `*.test.ts`.

## 5. Formato
Entregá la respuesta organizada en:
1. **Resumen de archivos** a crear o modificar (`validation`, `service`, `controller`, `route`, `*.test.ts`).
2. **Código completo** de cada archivo en bloques `typescript` listos para usar.
3. **Casos de prueba** cubiertos (caso feliz + casos de error `400`/`404`/`409`) y comando exacto para verificar (`npm test` y `npm run typecheck`).

## Ejemplo Few-Shot (Estilo y validación del proyecto)

Basado en [`web/src/carrito/calcularTotal.ts`](../../../web/src/carrito/calcularTotal.ts):

**Entrada:**
> Necesito una función de validación/servicio en TypeScript estricto que calcule el subtotal de un ítem de pedido y rechace cantidades inválidas.

**Salida esperada (estilo Feria Andina):**
```typescript
export interface ItemPedidoEntrada {
  readonly productoId: number;
  readonly precioUnitario: number;
  readonly cantidad: number;
}

export function calcularSubtotalItem(item: ItemPedidoEntrada): number {
  if (!Number.isInteger(item.cantidad) || item.cantidad <= 0) {
    throw new Error("Cantidad inválida: debe ser un entero mayor a cero");
  }
  if (item.precioUnitario < 0) {
    throw new Error("Precio inválido: no puede ser negativo");
  }
  return Math.round((item.precioUnitario * item.cantidad + Number.EPSILON) * 100) / 100;
}
```
