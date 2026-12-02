import { DatabaseSync } from "node:sqlite";

/**
 * Crea una instancia de base de datos SQLite e inicializa las tablas necesarias.
 * Por defecto usa memoria para entornos de prueba o una ruta de archivo en disco.
 */
export function crearConexion(ruta = ":memory:"): DatabaseSync {
  const db = new DatabaseSync(ruta);
  inicializarEsquema(db);
  return db;
}

/**
 * Inicializa las tablas `cooperativas` y `productos` si no existen.
 */
export function inicializarEsquema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS cooperativas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      localidad TEXT NOT NULL,
      activa INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS productos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cooperativa_id INTEGER NOT NULL,
      nombre TEXT NOT NULL,
      precio REAL NOT NULL,
      stock INTEGER NOT NULL,
      costo_interno REAL NOT NULL DEFAULT 0,
      activo INTEGER NOT NULL DEFAULT 1,
      FOREIGN KEY (cooperativa_id) REFERENCES cooperativas(id)
    );
  `);
}
