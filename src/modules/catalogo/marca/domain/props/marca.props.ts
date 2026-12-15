export type MarcaProps = {
  id: number | null;
  nombre: string;
  activa: boolean;
  creadoEn: Date;
  actualizadoEn: Date;
};

export type CrearMarcaProps = {
  nombre: string;
};

export type ActualizarMarcaProps = Partial<CrearMarcaProps>;
