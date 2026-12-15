import { ArchivoVista } from '../../../archivo-vista';
import { TipoAdjunto } from '../../domain/enums/tipo-adjunto.enum';
import { TipoDocumentoCliente } from '../../domain/enums/tipo-documento-cliente.enum';
import { TipoPersona } from '../../domain/enums/tipo-persona.enum';
export class NombradoResponseDto {
  id!: number;
  nombre!: string;
}

export class DocumentoFiscalResponseDto {
  tipo!: TipoDocumentoCliente;
  numero!: string;
}

export class ContactoPrincipalResponseDto {
  nombre!: string;
  telefono!: string | null;
  correo!: string | null;
}

export class ClienteResponseDto {
  id!: number;
  tipoPersona!: TipoPersona;
  nombre!: string;
  nombreComercial!: string | null;
  correo!: string | null;
  telefono!: string | null;
  grupoClienteId!: number | null;
  grupo!: NombradoResponseDto | null;
  documentoFiscal!: DocumentoFiscalResponseDto | null;
  contactoPrincipal!: ContactoPrincipalResponseDto | null;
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
  departamento!: NombradoResponseDto | null;
  municipioId!: number | null;
  municipio!: NombradoResponseDto | null;
  referencia!: string | null;
  latitud!: string | null;
  longitud!: string | null;
  esPrincipal!: boolean;
}

export class ClienteArchivoResponseDto {
  id!: number;
  archivoId!: string;
  tipo!: TipoAdjunto;
  descripcion!: string | null;
  creadoEn!: Date;
  archivo!: ArchivoVista | null;
}

export class ClienteDetalleResponseDto extends ClienteResponseDto {
  archivos!: ClienteArchivoResponseDto[];
  creadoPor!: NombradoResponseDto | null;
  documentos!: ClienteDocumentoResponseDto[];
  contactos!: ClienteContactoResponseDto[];
  direcciones!: ClienteDireccionResponseDto[];
}
