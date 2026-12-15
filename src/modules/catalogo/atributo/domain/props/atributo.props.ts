export type AtributoProps = {
  id: number | null;
  nombre: string;
  orden: number;
  activo: boolean;
  creadoEn: Date;
  actualizadoEn: Date;
};

export type CrearAtributoProps = {
  nombre: string;
  orden?: number;
};

export type ActualizarAtributoProps = Partial<CrearAtributoProps>;
