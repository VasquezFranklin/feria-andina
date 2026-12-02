export class ErrorValidacion extends Error {
  public readonly statusCode = 400;

  constructor(mensaje: string) {
    super(mensaje);
    this.name = "ErrorValidacion";
  }
}

export interface QueryProductosValidada {
  readonly cooperativaId: number;
  readonly pagina: number;
}

function parsearEnteroPositivo(valor: unknown, nombreCampo: string): number {
  if (typeof valor !== "string" || !/^\d+$/.test(valor.trim())) {
    throw new ErrorValidacion(`El parámetro '${nombreCampo}' debe ser un entero positivo`);
  }

  const numero = Number(valor.trim());
  if (!Number.isSafeInteger(numero) || numero < 1) {
    throw new ErrorValidacion(`El parámetro '${nombreCampo}' debe ser un entero positivo`);
  }

  return numero;
}

/**
 * Valida los parámetros de consulta de `GET /productos`.
 * - `cooperativaId` es obligatorio y debe ser un entero positivo.
 * - `pagina` es opcional (por defecto `1`) y debe ser un entero positivo.
 */
export function validarQueryProductos(query: Record<string, unknown>): QueryProductosValidada {
  if (query.cooperativaId === undefined || query.cooperativaId === "") {
    throw new ErrorValidacion("El parámetro 'cooperativaId' es obligatorio");
  }

  const cooperativaId = parsearEnteroPositivo(query.cooperativaId, "cooperativaId");
  const pagina =
    query.pagina === undefined || query.pagina === ""
      ? 1
      : parsearEnteroPositivo(query.pagina, "pagina");

  return { cooperativaId, pagina };
}
