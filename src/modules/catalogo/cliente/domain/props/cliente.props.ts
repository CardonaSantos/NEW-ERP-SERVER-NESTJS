import { TipoPersona } from '../enums/tipo-persona.enum';
export type ClienteProps = {
  id: number | null;
  tipoPersona: TipoPersona;
  nombre: string;
  nombreComercial: string | null;
  correo: string | null;
  telefono: string | null;
  grupoClienteId: number | null;
  esAgenteRetenedor: boolean;
  notas: string | null;
  activo: boolean;
  desactivadoEn: Date | null;
  creadoPorId: number | null;
  creadoEn: Date;
  actualizadoEn: Date;
};

export type CrearClienteProps = {
  tipoPersona?: TipoPersona;
  nombre: string;
  nombreComercial?: string | null;
  correo?: string | null;
  telefono?: string | null;
  grupoClienteId?: number | null;
  esAgenteRetenedor?: boolean;
  notas?: string | null;
  creadoPorId?: number | null;
};

export type ActualizarClienteProps = Partial<CrearClienteProps>;
