export type ClienteContactoProps = {
  id: number | null;
  nombre: string;
  puesto: string | null;
  telefono: string | null;
  correo: string | null;
  esPrincipal: boolean;
};

/** Con `id` se actualiza la fila existente; sin él se crea una nueva. */
export type ClienteContactoInput = {
  id?: number | null;
  nombre: string;
  puesto?: string | null;
  telefono?: string | null;
  correo?: string | null;
  esPrincipal?: boolean;
};
