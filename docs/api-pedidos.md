# Diseño de la API de Pedidos · Feria Andina

Documento de diseño generado mediante una **cadena incremental de 4 prompts** (revisada y corregida paso a paso) para la API REST de pedidos de **Feria Andina**, respetando las convenciones de [`AGENTS.md`](../AGENTS.md) y [`api/package.json`](../api/package.json).

---

## 1. Modelo de datos

Un pedido pertenece a **una única cooperativa** (regla de dominio para simplificar logística, retiro y liquidación) y contiene uno o más ítems asociados a productos de esa cooperativa.

```mermaid
erDiagram
  COOPERATIVAS ||--o{ PRODUCTOS : ofrece
  COOPERATIVAS ||--o{ PEDIDOS : recibe
  PEDIDOS ||--|{ PEDIDO_ITEMS : contiene
  PRODUCTOS ||--o{ PEDIDO_ITEMS : integra

  COOPERATIVAS {
    int id PK
    string nombre
    string localidad
    boolean activa
    datetime creado_en
  }

  PRODUCTOS {
    int id PK
    int cooperativa_id FK
    string nombre
    number precio
    int stock
    boolean activo
    datetime creado_en
  }

  PEDIDOS {
    int id PK
    int cooperativa_id FK
    string comprador_nombre
    string comprador_contacto
    string estado
    number total
    datetime creado_en
    datetime actualizado_en
  }

  PEDIDO_ITEMS {
    int id PK
    int pedido_id FK
    int producto_id FK
    int cantidad
    number precio_unitario
    number subtotal
  }
```

### Reglas e invariantes del modelo
- `productos.precio` ≥ 0 y `productos.stock` ≥ 0.
- `pedido_items.cantidad` debe ser entero ≥ 1.
- `pedido_items.precio_unitario` congela el precio del producto al momento de crear el pedido (evita que cambios futuros de catálogo alteren pedidos históricos).
- `pedidos.total` es la suma redondeada a 2 decimales de los subtotales de sus ítems.
- Todos los productos de un mismo pedido deben pertenecer a `pedidos.cooperativa_id`.
- Estados válidos de `pedidos.estado`: `pendiente`, `confirmado`, `preparado`, `entregado`, `cancelado`.

---

## 2. Contrato de endpoints

Base URL: `/api` (formato JSON, `Content-Type: application/json`).

| Método | Ruta | Descripción | Códigos HTTP |
| :--- | :--- | :--- | :--- |
| `POST` | `/pedidos` | Crea un nuevo pedido validando stock y cooperativa | `201`, `400`, `404`, `409` |
| `GET` | `/pedidos` | Lista pedidos con filtros opcionales (`cooperativaId`, `estado`, `pagina`) | `200`, `400` |
| `GET` | `/pedidos/:id` | Obtiene el detalle completo de un pedido y sus ítems | `200`, `400`, `404` |
| `PATCH` | `/pedidos/:id/estado` | Cambia el estado de un pedido siguiendo transiciones válidas | `200`, `400`, `404`, `409` |

### `POST /pedidos` — Crear pedido
**Request:**
```json
{
  "cooperativaId": 1,
  "compradorNombre": "Lucía Mamani",
  "compradorContacto": "+54 9 388 555-0142",
  "items": [
    { "productoId": 10, "cantidad": 2 },
    { "productoId": 14, "cantidad": 1 }
  ]
}
```

**Response `201 Created`:**
```json
{
  "id": 42,
  "cooperativaId": 1,
  "compradorNombre": "Lucía Mamani",
  "compradorContacto": "+54 9 388 555-0142",
  "estado": "pendiente",
  "total": 9500,
  "creadoEn": "2026-12-02T16:00:00.000Z",
  "items": [
    { "productoId": 10, "nombre": "Miel de caña 500g", "cantidad": 2, "precioUnitario": 3500, "subtotal": 7000 },
    { "productoId": 14, "nombre": "Quinoa orgánica 1kg", "cantidad": 1, "precioUnitario": 2500, "subtotal": 2500 }
  ]
}
```

### `GET /pedidos` — Consultar pedidos
**Query params opcionales:**
- `cooperativaId` (entero positivo)
- `estado` (`pendiente` | `confirmado` | `preparado` | `entregado` | `cancelado`)
- `pagina` (entero ≥ 1, por defecto `1`, tamaño de página fijo: `20`)

**Response `200 OK`:**
```json
{
  "pagina": 1,
  "porPagina": 20,
  "total": 1,
  "datos": [
    {
      "id": 42,
      "cooperativaId": 1,
      "compradorNombre": "Lucía Mamani",
      "estado": "pendiente",
      "total": 9500,
      "creadoEn": "2026-12-02T16:00:00.000Z"
    }
  ]
}
```

### `GET /pedidos/:id` — Detalle de un pedido
**Response `200 OK`:** Misma estructura que la respuesta de `POST /pedidos`.

### `PATCH /pedidos/:id/estado` — Cambiar estado
**Request:**
```json
{
  "estado": "confirmado"
}
```

**Transiciones permitidas:**
- `pendiente` → `confirmado` | `cancelado`
- `confirmado` → `preparado` | `cancelado`
- `preparado` → `entregado`
- `entregado` → *(estado terminal, sin transiciones)*
- `cancelado` → *(estado terminal, sin transiciones)*

**Response `200 OK`:**
```json
{
  "id": 42,
  "estado": "confirmado",
  "actualizadoEn": "2026-12-02T16:10:00.000Z"
}
```

---

## 3. Estructura de carpetas Express (`api/`)

Siguiendo [`AGENTS.md`](../AGENTS.md) (ESM `"type": "module"`, TypeScript estricto, nombres en español y tests `*.test.ts` junto a cada archivo):

```text
api/
├── package.json
├── tsconfig.json
└── src/
    ├── app.ts                       # Configuración de Express, middlewares y montaje de rutas
    ├── server.ts                    # Arranque del servidor HTTP
    ├── db/
    │   └── conexion.ts              # Cliente/pool de base de datos con queries parametrizadas
    ├── middlewares/
    │   └── manejadorErrores.ts      # Captura errores de dominio y evita exponer trazas internas
    ├── validations/
    │   ├── pedidosValidation.ts     # Validación estricta de body, params y query
    │   └── pedidosValidation.test.ts
    ├── services/
    │   ├── pedidosService.ts        # Lógica de negocio (stock, total, transiciones de estado)
    │   └── pedidosService.test.ts
    ├── controllers/
    │   └── pedidosController.ts     # Traduce req/res HTTP hacia y desde pedidosService
    └── routes/
        ├── pedidosRoutes.ts         # Define rutas /pedidos y conecta validations + controller
        └── pedidosRoutes.test.ts    # Tests de integración con Supertest
```

### Responsabilidad por capa
- **`routes/`**: Enlaza método + URL con su validación y controlador. Sin lógica de negocio.
- **`validations/`**: Valida tipos, rangos y formatos antes de llegar al controlador.
- **`controllers/`**: Extrae datos validados de `req`, llama al servicio y responde con el status HTTP correcto.
- **`services/`**: Ejecuta reglas de dominio (verificación de cooperativa, stock disponible, cálculo de total, máquina de estados) e interactúa con `db/`.

---

## 4. Validaciones y códigos HTTP de error

Todas las respuestas de error siguen un formato uniforme sin filtrar stack traces ni errores crudos de SQL:

```json
{
  "error": "Mensaje claro para el cliente",
  "detalles": ["Campo 'items' debe contener al menos un producto"]
}
```
*(El campo `detalles` es opcional y se incluye principalmente en errores `400` de validación).*

| Código HTTP | Cuándo se devuelve | Ejemplos concretos en Feria Andina |
| :--- | :--- | :--- |
| **`400 Bad Request`** | Datos de entrada ausentes, mal tipados o fuera de rango | `cooperativaId` no es entero positivo; `items` vacío; `cantidad <= 0`; `id` de ruta no numérico; `estado` desconocido; `pagina < 1`. |
| **`404 Not Found`** | El recurso referenciado no existe | La `cooperativaId` no existe o está inactiva; alguno de los `productoId` no existe; el `pedido` con `:id` no existe. |
| **`409 Conflict`** | Conflicto con el estado actual o reglas de negocio sobre recursos existentes | Stock insuficiente para algún producto al crear pedido; producto no pertenece a la `cooperativaId` del pedido; transición de estado inválida (ej. `entregado` → `cancelado`). |
| **`500 Internal Server Error`** | Fallo inesperado no controlado | Error de conexión a BD. Devuelve `{ "error": "Error interno del servidor" }` sin detalles internos. |
