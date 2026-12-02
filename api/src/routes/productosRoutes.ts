import type { DatabaseSync } from "node:sqlite";
import { Router } from "express";
import { crearControladorProductos } from "../controllers/productosController.js";

/**
 * Rutas de catálogo de productos (`/productos`).
 */
export function crearRutasProductos(db: DatabaseSync): Router {
  const router = Router();
  const obtenerProductos = crearControladorProductos(db);

  router.get("/", obtenerProductos);

  return router;
}
