import type { DatabaseSync } from "node:sqlite";
import type { NextFunction, Request, Response } from "express";
import { listarProductosPorCooperativa } from "../services/productosService.js";
import { validarQueryProductos } from "../validations/productosValidation.js";

/**
 * Controlador de `GET /productos`.
 * Valida `cooperativaId` (obligatorio) y `pagina` (opcional, 20 por página)
 * y delega la consulta parametrizada al servicio.
 */
export function crearControladorProductos(db: DatabaseSync) {
  return function obtenerProductos(req: Request, res: Response, next: NextFunction): void {
    try {
      const { cooperativaId, pagina } = validarQueryProductos(
        req.query as Record<string, unknown>
      );
      const resultado = listarProductosPorCooperativa(db, cooperativaId, pagina);
      res.status(200).json(resultado);
    } catch (error) {
      next(error);
    }
  };
}
