import type { DatabaseSync } from "node:sqlite";
import express, { type Express } from "express";
import { manejadorErrores } from "./middlewares/manejadorErrores.js";
import { crearRutasProductos } from "./routes/productosRoutes.js";

/**
 * Construye la aplicación Express inyectando la base de datos.
 */
export function crearApp(db: DatabaseSync): Express {
  const app = express();
  app.use(express.json());

  app.use("/productos", crearRutasProductos(db));
  app.use(manejadorErrores);

  return app;
}
