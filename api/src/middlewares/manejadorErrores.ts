import type { NextFunction, Request, Response } from "express";
import { ErrorValidacion } from "../validations/productosValidation.js";

/**
 * Middleware centralizado de errores.
 * Devuelve respuestas `{ error }` sin exponer stack traces ni detalles internos.
 */
export function manejadorErrores(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (error instanceof ErrorValidacion) {
    res.status(error.statusCode).json({ error: error.message });
    return;
  }

  res.status(500).json({ error: "Error interno del servidor" });
}
