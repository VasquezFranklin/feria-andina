import type { DatabaseSync } from "node:sqlite";

export const PRODUCTOS_POR_PAGINA = 20;

export interface ProductoPublico {
  readonly id: number;
  readonly cooperativaId: number;
  readonly nombre: string;
  readonly precio: number;
  readonly stock: number;
}

export interface RespuestaProductos {
  readonly pagina: number;
  readonly porPagina: number;
  readonly total: number;
  readonly datos: readonly ProductoPublico[];
}

/**
 * Lista los productos activos de una cooperativa usando consultas SQL parametrizadas
 * y seleccionando únicamente las columnas requeridas por el frontend.
 */
export function listarProductosPorCooperativa(
  db: DatabaseSync,
  cooperativaId: number,
  pagina: number
): RespuestaProductos {
  const offset = (pagina - 1) * PRODUCTOS_POR_PAGINA;

  const conteoStmt = db.prepare(`
    SELECT COUNT(*) AS total
    FROM productos
    WHERE cooperativa_id = ? AND activo = 1
  `);
  const conteoFila = conteoStmt.get(cooperativaId) as { total: number } | undefined;
  const total = conteoFila?.total ?? 0;

  const datosStmt = db.prepare(`
    SELECT
      id,
      cooperativa_id AS cooperativaId,
      nombre,
      precio,
      stock
    FROM productos
    WHERE cooperativa_id = ? AND activo = 1
    ORDER BY id ASC
    LIMIT ? OFFSET ?
  `);

  const filas = datosStmt.all(cooperativaId, PRODUCTOS_POR_PAGINA, offset) as unknown as ProductoPublico[];

  return {
    pagina,
    porPagina: PRODUCTOS_POR_PAGINA,
    total,
    datos: filas,
  };
}
