import { TipoDocumentoCliente } from '../../domain/enums/tipo-documento-cliente.enum';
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

export class ClienteDocumentoResponseDto {
  id!: number;
  tipo!: TipoDocumentoCliente;
  numero!: string;
  esFiscal!: boolean;
}

export class ClienteContactoResponseDto {
  id!: number;
  nombre!: string;
  puesto!: string | null;
  telefono!: string | null;
  correo!: string | null;
  esPrincipal!: boolean;
}

export class ClienteDireccionResponseDto {
  id!: number;
  alias!: string | null;
  direccion!: string;
  departamentoId!: number | null;
  municipioId!: number | null;
  referencia!: string | null;
  latitud!: string | null;
  longitud!: string | null;
  esPrincipal!: boolean;
}

export class ClienteDetalleResponseDto extends ClienteResponseDto {
  documentos!: ClienteDocumentoResponseDto[];
  contactos!: ClienteContactoResponseDto[];
  direcciones!: ClienteDireccionResponseDto[];
}
