import type { DatabaseSync } from "node:sqlite";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { crearApp } from "../app.js";
import { crearConexion } from "../db/conexion.js";

describe("GET /productos", () => {
  let db: DatabaseSync;

  beforeEach(() => {
    db = crearConexion(":memory:");
    db.prepare("INSERT INTO cooperativas (id, nombre, localidad) VALUES (?, ?, ?)").run(
      1,
      "Cooperativa Quebrada",
      "Tilcara"
    );
    db.prepare("INSERT INTO cooperativas (id, nombre, localidad) VALUES (?, ?, ?)").run(
      2,
      "Cooperativa Puna",
      "Abra Pampa"
    );

    const insertarProducto = db.prepare(`
      INSERT INTO productos (cooperativa_id, nombre, precio, stock, costo_interno, activo)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    for (let i = 1; i <= 25; i++) {
      insertarProducto.run(1, `Producto ${i}`, 1000 + i * 50, i === 1 ? 0 : 10, 500, 1);
    }
    insertarProducto.run(1, "Producto inactivo", 999, 5, 100, 0);
    insertarProducto.run(2, "Producto otra cooperativa", 2500, 8, 900, 1);
  });

  afterEach(() => {
    db.close();
  });

  it("devuelve 200 con productos filtrados por cooperativaId, paginados de a 20 y sin columnas internas", async () => {
    const app = crearApp(db);

    const resPagina1 = await request(app).get("/productos?cooperativaId=1&pagina=1");
    expect(resPagina1.status).toBe(200);
    expect(resPagina1.body.pagina).toBe(1);
    expect(resPagina1.body.porPagina).toBe(20);
    expect(resPagina1.body.total).toBe(25);
    expect(resPagina1.body.datos).toHaveLength(20);
    expect(resPagina1.body.datos[0]).toEqual({
      id: 1,
      cooperativaId: 1,
      nombre: "Producto 1",
      precio: 1050,
      stock: 0,
    });
    expect(resPagina1.body.datos[0]).not.toHaveProperty("costo_interno");
    expect(resPagina1.body.datos[0]).not.toHaveProperty("activo");

    const resPagina2 = await request(app).get("/productos?cooperativaId=1&pagina=2");
    expect(resPagina2.status).toBe(200);
    expect(resPagina2.body.pagina).toBe(2);
    expect(resPagina2.body.datos).toHaveLength(5);
  });

  it("devuelve 400 cuando falta el parámetro obligatorio cooperativaId", async () => {
    const app = crearApp(db);

    const res = await request(app).get("/productos");
    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: "El parámetro 'cooperativaId' es obligatorio",
    });
  });

  it("devuelve 400 cuando cooperativaId es inválido o intenta inyección", async () => {
    const app = crearApp(db);

    const res = await request(app).get("/productos?cooperativaId=1 OR 1=1");
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
    expect(typeof res.body.error).toBe("string");
  });

  it("devuelve 400 cuando pagina es menor a 1 o no numérica", async () => {
    const app = crearApp(db);

    const resCero = await request(app).get("/productos?cooperativaId=1&pagina=0");
    expect(resCero.status).toBe(400);
    expect(resCero.body).toEqual({
      error: "El parámetro 'pagina' debe ser un entero positivo",
    });

    const resTexto = await request(app).get("/productos?cooperativaId=1&pagina=abc");
    expect(resTexto.status).toBe(400);
    expect(resTexto.body).toHaveProperty("error");
  });
});
