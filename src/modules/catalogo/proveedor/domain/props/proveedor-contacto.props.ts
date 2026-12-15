export type ProveedorContactoProps = {
  id: number | null;
  nombre: string;
  puesto: string | null;
  telefono: string | null;
  correo: string | null;
  esPrincipal: boolean;
};

/** Con `id` se actualiza la fila existente; sin él se crea una nueva. */
export type ProveedorContactoInput = {
  id?: number | null;
  nombre: string;
  puesto?: string | null;
  telefono?: string | null;
  correo?: string | null;
  esPrincipal?: boolean;
};
