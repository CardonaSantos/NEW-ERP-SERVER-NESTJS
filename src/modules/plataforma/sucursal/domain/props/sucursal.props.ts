export type SucursalProps = {
  id: number | null;
  /** Código corto interno (CENTRAL, XELA-01). */
  codigo: string;
  nombre: string;
  /** Código de establecimiento de la SAT (FEL). */
  codigoEstablecimientoSat: number;
  nombreComercial: string | null;
  direccion: string;
  departamentoId: number;
  municipioId: number;
  codigoPostal: string;
  telefono: string | null;
  activa: boolean;
  desactivadaEn: Date | null;
  creadoEn: Date;
  actualizadoEn: Date;
};

export type CrearSucursalProps = {
  codigo: string;
  nombre: string;
  codigoEstablecimientoSat: number;
  nombreComercial?: string | null;
  direccion: string;
  departamentoId: number;
  municipioId: number;
  codigoPostal?: string | null;
  telefono?: string | null;
};

export type ActualizarSucursalProps = Partial<CrearSucursalProps>;
