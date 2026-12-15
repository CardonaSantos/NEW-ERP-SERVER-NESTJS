export type ProveedorProps = {
  id: number | null;
  nit: string | null;
  razonSocial: string;
  nombreComercial: string | null;
  esExtranjero: boolean;
  pais: string | null;
  idTributarioExterno: string | null;
  afiliacionIvaCodigo: string | null;
  regimenIsrCodigo: string | null;
  correo: string | null;
  telefono: string | null;
  direccion: string | null;
  activo: boolean;
  desactivadoEn: Date | null;
  creadoPorId: number | null;
  creadoEn: Date;
  actualizadoEn: Date;
};

export type CrearProveedorProps = {
  nit?: string | null;
  razonSocial: string;
  nombreComercial?: string | null;
  esExtranjero?: boolean;
  pais?: string | null;
  idTributarioExterno?: string | null;
  afiliacionIvaCodigo?: string | null;
  regimenIsrCodigo?: string | null;
  correo?: string | null;
  telefono?: string | null;
  direccion?: string | null;
  creadoPorId?: number | null;
};

export type ActualizarProveedorProps = Partial<CrearProveedorProps>;
