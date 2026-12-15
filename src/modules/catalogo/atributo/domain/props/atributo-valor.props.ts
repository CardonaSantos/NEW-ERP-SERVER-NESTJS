export type AtributoValorProps = {
  id: number | null;
  valor: string;
  codigoColor: string | null;
  orden: number;
  activo: boolean;
};

/** Con `id` se actualiza la fila existente; sin él se crea una nueva. */
export type AtributoValorInput = {
  id?: number | null;
  valor: string;
  codigoColor?: string | null;
  orden?: number;
  activo?: boolean;
};
