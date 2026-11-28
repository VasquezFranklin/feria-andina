export interface ItemCarrito {
  readonly precio: number;
  readonly cantidad: number;
  readonly descuento?: number;
}

function redondearADosDecimales(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

export function calcularTotal(items: readonly ItemCarrito[]): number {
  const total = items.reduce((acumulado, item) => {
    if (item.cantidad < 0) {
      throw new Error("Cantidad inválida");
    }

    const descuento = item.descuento ?? 0;
    return acumulado + item.precio * item.cantidad * (1 - descuento);
  }, 0);

  return redondearADosDecimales(total);
}
