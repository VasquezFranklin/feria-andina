import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { cargarCatalogo } from "./catalogoSlice";
import { TarjetaProducto } from "./TarjetaProducto";
import styles from "./Catalogo.module.css";

export interface CatalogoProps {
  readonly cooperativaId: number;
  readonly pagina?: number;
}

/**
 * Lista el catálogo de productos de una cooperativa usando Redux Toolkit
 * (`loading`, `success`, `error`) y renderiza cada ítem con `TarjetaProducto`.
 */
export function Catalogo({ cooperativaId, pagina = 1 }: CatalogoProps) {
  const dispatch = useAppDispatch();
  const { items, estado, error } = useAppSelector((state) => state.catalogo);

  useEffect(() => {
    void dispatch(cargarCatalogo({ cooperativaId, pagina }));
  }, [dispatch, cooperativaId, pagina]);

  if (estado === "loading") {
    return (
      <p className={styles.mensajeEstado} role="status">
        Cargando catálogo...
      </p>
    );
  }

  if (estado === "error") {
    return (
      <p className={styles.mensajeError} role="alert">
        {error ?? "No se pudo cargar el catálogo"}
      </p>
    );
  }

  if (estado === "success" && items.length === 0) {
    return <p className={styles.mensajeEstado}>No hay productos disponibles para esta cooperativa.</p>;
  }

  return (
    <section className={styles.contenedor} aria-label="Catálogo de productos">
      <ul className={styles.grilla}>
        {items.map((producto) => (
          <li key={producto.id}>
            <TarjetaProducto producto={producto} />
          </li>
        ))}
      </ul>
    </section>
  );
}
