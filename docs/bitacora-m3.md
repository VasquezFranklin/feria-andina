# Bitácora · Módulo 3 (Desarrollo asistido por IA)

- **Proyecto:** Feria Andina (`Cardón Software`)
- **Herramienta de IA utilizada:** Antigravity (modelo Gemini)
- **Alcance implementado:** Backend `GET /productos` (`api/`) + Frontend Redux/React `Catalogo` y `TarjetaProducto` (`web/`) + Tests + [`docs/catalogo.md`](./catalogo.md).

---

## 1. Evaluación crítica de propuestas de la IA (≥ 3 propuestas)

| # | Propuesta de la IA | Decisión | Motivo | Qué se cambió |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Usar `SELECT * FROM productos WHERE cooperativa_id = ?` en `productosService.ts` | 🔴 Descartar / Reemplazar | Exponía columnas internas como `costo_interno` y `activo` hacia el frontend y acoplaba el contrato a la tabla. | Se reemplazó por `SELECT id, cooperativa_id AS cooperativaId, nombre, precio, stock` usando siempre placeholders `?` parametrizados. |
| 2 | Usar `better-sqlite3` como dependencia nativa en `api/` | 🟡 Ajustar | En Windows sin Visual Studio Build Tools puede fallar la compilación nativa de `node-gyp`. | Como el entorno corre **Node.js v24.15.0**, se usó el módulo nativo `node:sqlite` (`DatabaseSync`), manteniendo SQLite real con queries parametrizadas y cero dependencias C++. |
| 3 | Tipar `styles` de CSS Modules con `Record<string, any>` o `as any` en `TarjetaProducto.tsx` | 🔴 Descartar | Viola la regla de [`AGENTS.md`](../AGENTS.md) de prohibir `any` en todo el código TypeScript. | Se creó [`web/src/styles.d.ts`](../web/src/styles.d.ts) con `Readonly<Record<string, string>>` para mantener `strict: true` sin `any`. |
| 4 | Implementar `cargarCatalogo` con `createAsyncThunk` y hooks `useAppDispatch` / `useAppSelector` | 🟢 Aceptar | Cumple con Redux Toolkit tipado, maneja los tres estados (`loading`, `success`, `error`) y evita errores de tipos en componentes. | Se aceptó la estructura y se tipó explícitamente el `rejectValue: string` para mostrar mensajes de error claros del backend. |

---

## 2. Prueba de los tests (ruptura intencional)

Para comprobar que la suite realmente detecta regresiones y no es un test vacío:

1. **Cambio intencional:** En [`web/src/catalogo/TarjetaProducto.tsx`](../web/src/catalogo/TarjetaProducto.tsx), se cambió temporalmente el texto `"Sin stock"` por `"Agotado"`.
2. **Ejecución:** Se corrió `npm test --prefix web`.
3. **Test que falló:**
   - Archivo: `src/catalogo/TarjetaProducto.test.tsx`
   - Caso: `TarjetaProducto > muestra "Sin stock" cuando el stock del producto es 0`
   - Error observado: `TestingLibraryElementError: Unable to find an element with the text: Sin stock.` (mostrando `<p class="_sinStock_24ccfe">Agotado</p>` en el DOM).
4. **Restauración:** Se restauró `"Sin stock"` y se volvió a ejecutar `npm test` completo, pasando **9/9 tests** (4 en `api/` + 5 en `web/`).

---

## 3. Agregados para `AGENTS.md`

A partir de lo trabajado en este módulo, se incorporaron las siguientes reglas en [`AGENTS.md`](../AGENTS.md):

- **Consultas SQL:** Usar siempre queries parametrizadas (`?`) y seleccionar explícitamente solo las columnas necesarias para la respuesta (nunca `SELECT *`).
- **Errores HTTP:** Validar parámetros de entrada devolviendo `400` con `{ error }` y nunca exponer stack traces ni mensajes crudos de base de datos en respuestas `500`.
- **Frontend React / Redux:** Usar hooks tipados (`useAppDispatch`, `useAppSelector`), CSS Modules tipados sin `any`, y `key` estables basadas en IDs de dominio.
