# Bitácora · Módulo 2 (Prompt Engineering para Desarrollo)

- **Proyecto:** Feria Andina (`Cardón Software`)
- **Herramienta de IA utilizada:** Antigravity (modelo Gemini)
- **Entregables asociados:** [`.agents/skills/`](../.agents/skills/), [`docs/api-pedidos.md`](./api-pedidos.md)

---

## 1. Registro de la cadena incremental de prompts (`docs/api-pedidos.md`)

Se ejecutó una cadena de 4 prompts consecutivos, validando y ajustando cada salida antes de usarla como contexto del paso siguiente.

### Paso 1 · Modelo de datos
- **Prompt:**
  > Actuá como arquitecto backend para Feria Andina (ver `AGENTS.md`). Diseñá el modelo de datos relacional para la API de pedidos incluyendo `cooperativas`, `productos`, `pedidos` y sus relaciones, con tipos, claves y restricciones de negocio.
- **Qué revisé:**
  - Que existieran las 3 entidades pedidas (`cooperativas`, `productos`, `pedidos`) más la tabla intermedia de ítems.
  - Que el precio del producto quedara congelado al momento de comprar.
  - Que la relación entre `pedidos` y `cooperativas` reflejara la regla real del negocio.
- **Qué corregí y por qué:**
  - La IA propuso inicialmente un pedido multi-cooperativa sin `cooperativa_id` en `pedidos`. Lo corregí para que `pedidos` tenga `cooperativa_id` obligatorio (un pedido pertenece a una única cooperativa) y agregué la regla de que todos los `productos` del pedido deben pertenecer a esa misma cooperativa. También agregué `precio_unitario` y `subtotal` en `pedido_items` para preservar el historial ante cambios de precio.

### Paso 2 · Contrato de endpoints
- **Prompt:**
  > Tomando el modelo de datos aprobado en el Paso 1, definí el contrato REST de la API de pedidos para crear pedidos, consultar pedidos (listado y detalle) y cambiar el estado de un pedido. Incluí método, ruta, payload de ejemplo, respuesta y códigos HTTP.
- **Qué revisé:**
  - Que estuvieran cubiertos los 3 flujos: creación, consulta y cambio de estado.
  - Que los nombres de rutas y campos mantuvieran el español de forma consistente con `AGENTS.md`.
  - Que el cambio de estado no permitiera saltos arbitrarios.
- **Qué corregí y por qué:**
  - La IA había sugerido `PUT /pedidos/:id` para cambiar el estado y devolvía `200` al crear el pedido. Lo corregí a `PATCH /pedidos/:id/estado` (semántica parcial correcta) y `201 Created` para `POST /pedidos`. Además, restringí las transiciones de estado explícitas (por ejemplo, impedir pasar de `entregado` a `cancelado`) y agregué paginación fija de 20 elementos (`?pagina=`) en `GET /pedidos`.

### Paso 3 · Estructura de carpetas Express
- **Prompt:**
  > A partir del modelo (Paso 1) y el contrato de endpoints (Paso 2), definí la estructura de carpetas en `api/` usando Express y TypeScript estricto según `AGENTS.md` y `api/package.json`, separando `routes`, `controllers`, `services` y `validations`.
- **Qué revisé:**
  - Que respetara `api/package.json` (`"type": "module"`) y la convención de `AGENTS.md` de ubicar `*.test.ts` junto al archivo probado.
  - Que no hubiera lógica de negocio ni SQL dentro de rutas o controladores.
- **Qué corregí y por qué:**
  - La IA había puesto una carpeta global `tests/` separada y archivos en inglés (`orderController.ts`). Lo corregí para usar nombres en español (`pedidosController.ts`, `pedidosService.ts`, `pedidosValidation.ts`, `pedidosRoutes.ts`) y ubicar cada `*.test.ts` al lado de su módulo, tal como exige `AGENTS.md`.

### Paso 4 · Validaciones y códigos de error HTTP
- **Prompt:**
  > Con base en el contrato (Paso 2) y la arquitectura en capas (Paso 3), detallá las validaciones de entrada y la tabla de códigos de error HTTP (`400`, `404`, `409`, `500`) con un formato de respuesta uniforme y seguro.
- **Qué revisé:**
  - Que distinguiera claramente errores de formato/entrada (`400`), recursos inexistentes (`404`) y conflictos de negocio (`409`).
  - Que ningún error expusiera stack traces ni mensajes internos de base de datos.
- **Qué corregí y por qué:**
  - La IA devolvía `400` para falta de stock y también incluía `error.message` crudo en el `500`. Lo corregí para devolver `409 Conflict` ante stock insuficiente o transición de estado inválida, y dejé un mensaje genérico `"Error interno del servidor"` para el `500`, manteniendo el formato `{ error, detalles? }`.

---

## 2. Decisiones tomadas por el equipo en lugar de la IA

1. **Pedido de una sola cooperativa (`pedidos.cooperativa_id`):** Aunque la IA sugirió permitir productos de distintas cooperativas en un mismo pedido, decidimos limitarlo a **una cooperativa por pedido**. En Feria Andina cada cooperativa gestiona su propio stock, preparación y retiro, por lo que mezclar cooperativas en un único pedido complicaría los estados y la liquidación sin aportar valor al MVP.
2. **Uso de `409 Conflict` para stock insuficiente y transiciones inválidas:** Frente a la sugerencia inicial de usar `400` para todo rechazo, decidimos separar errores sintácticos/de validación (`400`) de conflictos con el estado actual del recurso (`409`), facilitando que el frontend distinga un formulario mal completado de un producto que se quedó sin stock.

---

## 3. Análisis de la Prompt Library (`.agents/skills/`)

De las 3 skills creadas en `.agents/skills/` (`nuevo-endpoint`, `debug-error`, `refactor-seguro`), la que más usaría en el resto del proyecto es **`nuevo-endpoint`**.

**Por qué:** En los próximos módulos debemos implementar varios endpoints en `api/` (catálogo de productos, creación y gestión de pedidos, validaciones y tests con Supertest). Tener encapsuladas en `nuevo-endpoint` las restricciones de TypeScript estricto, la separación en capas (`validations` → `controllers` → `services`), el formato de errores HTTP y un ejemplo *few-shot* del propio repositorio evita repetir instrucciones en cada prompt y garantiza consistencia desde el primer borrador.
