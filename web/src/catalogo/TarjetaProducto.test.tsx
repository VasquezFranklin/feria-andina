import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TarjetaProducto } from "./TarjetaProducto";

describe("TarjetaProducto", () => {
  it("muestra nombre, precio en pesos y stock disponible", () => {
    render(
      <TarjetaProducto
        producto={{
          id: 10,
          cooperativaId: 1,
          nombre: "Miel de caña 500g",
          precio: 3500,
          stock: 12,
        }}
      />
    );

    expect(screen.getByRole("heading", { name: "Miel de caña 500g" })).toBeInTheDocument();
    expect(screen.getByText("$3.500")).toBeInTheDocument();
    expect(screen.getByText("Stock: 12")).toBeInTheDocument();
  });

  it('muestra "Sin stock" cuando el stock del producto es 0', () => {
    render(
      <TarjetaProducto
        producto={{
          id: 14,
          cooperativaId: 1,
          nombre: "Quinoa orgánica 1kg",
          precio: 2500,
          stock: 0,
        }}
      />
    );

    expect(screen.getByRole("heading", { name: "Quinoa orgánica 1kg" })).toBeInTheDocument();
    expect(screen.getByText("$2.500")).toBeInTheDocument();
    expect(screen.getByText("Sin stock")).toBeInTheDocument();
  });
});
