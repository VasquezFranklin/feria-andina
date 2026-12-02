import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export interface Producto {
  readonly id: number;
  readonly cooperativaId: number;
  readonly nombre: string;
  readonly precio: number;
  readonly stock: number;
}

export interface RespuestaCatalogoApi {
  readonly pagina: number;
  readonly porPagina: number;
  readonly total: number;
  readonly datos: readonly Producto[];
}

export type EstadoCarga = "idle" | "loading" | "success" | "error";

export interface EstadoCatalogo {
  readonly items: readonly Producto[];
  readonly estado: EstadoCarga;
  readonly error: string | null;
  readonly pagina: number;
  readonly total: number;
}

export interface ParametrosCargaCatalogo {
  readonly cooperativaId: number;
  readonly pagina?: number;
}

const estadoInicial: EstadoCatalogo = {
  items: [],
  estado: "idle",
  error: null,
  pagina: 1,
  total: 0,
};

/**
 * Thunk asincrónico que obtiene el catálogo paginado de una cooperativa
 * desde `GET /productos?cooperativaId=...&pagina=...`.
 */
export const cargarCatalogo = createAsyncThunk<
  RespuestaCatalogoApi,
  ParametrosCargaCatalogo,
  { rejectValue: string }
>("catalogo/cargarCatalogo", async ({ cooperativaId, pagina = 1 }, { rejectWithValue }) => {
  try {
    const params = new URLSearchParams({
      cooperativaId: String(cooperativaId),
      pagina: String(pagina),
    });
    const respuesta = await fetch(`/productos?${params.toString()}`);

    if (!respuesta.ok) {
      const cuerpo = (await respuesta.json().catch(() => null)) as { error?: string } | null;
      return rejectWithValue(cuerpo?.error ?? "No se pudo cargar el catálogo");
    }

    const datos = (await respuesta.json()) as RespuestaCatalogoApi;
    return datos;
  } catch {
    return rejectWithValue("Error de conexión al cargar el catálogo");
  }
});

const catalogoSlice = createSlice({
  name: "catalogo",
  initialState: estadoInicial,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(cargarCatalogo.pending, (state) => {
        state.estado = "loading";
        state.error = null;
      })
      .addCase(cargarCatalogo.fulfilled, (state, action) => {
        state.estado = "success";
        state.items = [...action.payload.datos];
        state.pagina = action.payload.pagina;
        state.total = action.payload.total;
      })
      .addCase(cargarCatalogo.rejected, (state, action) => {
        state.estado = "error";
        state.error = action.payload ?? "No se pudo cargar el catálogo";
      });
  },
});

export const catalogoReducer = catalogoSlice.reducer;
