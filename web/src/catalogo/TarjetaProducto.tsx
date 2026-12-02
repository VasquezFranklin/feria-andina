import type { Producto } from "./catalogoSlice";
import styles from "./TarjetaProducto.module.css";

export interface TarjetaProductoProps {
  readonly producto: Producto;
}

function formatearPrecioEnPesos(precio: number): string {
  return `$${new Intl.NumberFormat("es-AR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(precio)}`;
}

/**
 * Muestra la ficha de un producto del catálogo con su nombre,
 * precio en pesos argentinos y disponibilidad de stock (`"Sin stock"` cuando es 0).
 */
export function TarjetaProducto({ producto }: TarjetaProductoProps) {
  const sinStock = producto.stock <= 0;

  return (
    <article className={styles.tarjeta} aria-label={producto.nombre}>
      <h3 className={styles.nombre}>{producto.nombre}</h3>
      <p className={styles.precio}>{formatearPrecioEnPesos(producto.precio)}</p>
      <p className={sinStock ? styles.sinStock : styles.stock}>
        {sinStock ? "Sin stock" : `Stock: ${producto.stock}`}
      </p>
    </article>
  );
}
