# Documentación del Catálogo de Productos · Feria Andina

## 1. Endpoint Backend: `GET /productos`

Implementado en [`api/src/routes/productosRoutes.ts`](../api/src/routes/productosRoutes.ts), [`api/src/controllers/productosController.ts`](../api/src/controllers/productosController.ts), [`api/src/validations/productosValidation.ts`](../api/src/validations/productosValidation.ts) y [`api/src/services/productosService.ts`](../api/src/services/productosService.ts).

### Parámetros de consulta (Query Params)
| Parámetro | Requerido | Tipo | Regla |
| :--- | :--- | :--- | :--- |
| `cooperativaId` | Sí | Entero positivo (`>= 1`) | Filtra los productos activos de la cooperativa indicada. |
| `pagina` | No | Entero positivo (`>= 1`) | Por defecto `1`. Tamaño fijo de página: **20** productos. |

### Seguridad y SQL
- Todas las consultas usan **placeholders parametrizados (`?`)** con `node:sqlite`.
- La consulta selecciona únicamente las columnas públicas necesarias (`id`, `cooperativaId`, `nombre`, `precio`, `stock`), omitiendo `costo_interno` y `activo`.
- Errores de validación devuelven `400 Bad Request` con `{ "error": "..." }` sin exponer detalles internos.

### Respuesta `200 OK`
```json
{
  "pagina": 1,
  "porPagina": 20,
  "total": 25,
  "datos": [
    {
      "id": 10,
      "cooperativaId": 1,
      "nombre": "Miel de caña 500g",
      "precio": 3500,
      "stock": 12
    }
  ]
}
```

---

## 2. Frontend: Redux + Componentes de Catálogo

### Slice `catalogo` ([`web/src/catalogo/catalogoSlice.ts`](../web/src/catalogo/catalogoSlice.ts))
- Thunk `cargarCatalogo({ cooperativaId, pagina })` creado con `createAsyncThunk`.
- Maneja los estados `"idle" | "loading" | "success" | "error"` y almacena `items`, `pagina`, `total` y `error`.
- Consumido mediante hooks tipados [`useAppDispatch` y `useAppSelector`](../web/src/store/hooks.ts) sin uso de `any`.

### Componente `Catalogo` ([`web/src/catalogo/Catalogo.tsx`](../web/src/catalogo/Catalogo.tsx))
- Despacha `cargarCatalogo` al montar o cambiar `cooperativaId` / `pagina`.
- Renderiza mensajes accesibles (`role="status"` en carga, `role="alert"` en error) y una grilla de `TarjetaProducto` con `key={producto.id}`.

### Componente `TarjetaProducto` ([`web/src/catalogo/TarjetaProducto.tsx`](../web/src/catalogo/TarjetaProducto.tsx))
- Estilizado con **CSS Modules** ([`TarjetaProducto.module.css`](../web/src/catalogo/TarjetaProducto.module.css)).
- Muestra el nombre del producto, el precio formateado en pesos argentinos (`$3.500`) y el stock disponible, o **`"Sin stock"`** cuando `stock <= 0`.
