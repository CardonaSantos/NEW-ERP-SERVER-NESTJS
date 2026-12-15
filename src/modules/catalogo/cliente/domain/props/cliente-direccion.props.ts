export type ClienteDireccionProps = {
  id: number | null;
  alias: string | null;
  direccion: string;
  departamentoId: number | null;
  municipioId: number | null;
  referencia: string | null;
  latitud: number | null;
  longitud: number | null;
  esPrincipal: boolean;
};

/** Con `id` se actualiza la fila existente; sin él se crea una nueva. */
export type ClienteDireccionInput = {
  id?: number | null;
  alias?: string | null;
  direccion: string;
  departamentoId?: number | null;
  municipioId?: number | null;
  referencia?: string | null;
  latitud?: number | null;
  longitud?: number | null;
  esPrincipal?: boolean;
};
