import { TipoPersona } from '../../domain/enums/tipo-persona.enum';
export class ClienteResponseDto {
  id!: number;
  tipoPersona!: TipoPersona;
  nombre!: string;
  nombreComercial!: string | null;
  correo!: string | null;
  telefono!: string | null;
  grupoClienteId!: number | null;
  esAgenteRetenedor!: boolean;
  notas!: string | null;
  activo!: boolean;
  desactivadoEn!: string | null;
  creadoPorId!: number | null;
  creadoEn!: string;
  actualizadoEn!: string;
}
