export type EtiquetaProps = {
  id: number | null;
  nombre: string;
  creadoEn: Date;
  actualizadoEn: Date;
};

export type CrearEtiquetaProps = {
  nombre: string;
};

export type ActualizarEtiquetaProps = Partial<CrearEtiquetaProps>;
