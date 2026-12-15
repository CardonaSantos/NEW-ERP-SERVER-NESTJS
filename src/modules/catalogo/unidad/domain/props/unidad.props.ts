export type UnidadProps = {
  id: number | null;
  codigo: string;
  nombre: string;
  activa: boolean;
  creadoEn: Date;
  actualizadoEn: Date;
};

export type CrearUnidadProps = {
  codigo: string;
  nombre: string;
};

export type ActualizarUnidadProps = Partial<CrearUnidadProps>;
