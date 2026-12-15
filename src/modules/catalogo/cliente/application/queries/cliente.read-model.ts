import { TipoAdjunto } from '../../domain/enums/tipo-adjunto.enum';
import { DireccionOrden, Paginacion } from 'src/common/hexagonal/paginacion';

import { TipoPersona } from '../../domain/enums/tipo-persona.enum';
import { TipoDocumentoCliente } from '../../domain/enums/tipo-documento-cliente.enum';
import { OrdenCliente } from '../../domain/enums/orden-cliente.enum';

export type ClienteFiltros = Paginacion & {
  search: string | null;
  activo: boolean | null;
  grupoClienteId: number | null;
  tipoPersona: TipoPersona | null;
  esAgenteRetenedor: boolean | null;
  sortBy: OrdenCliente;
  sortDir: DireccionOrden;
};

export type NombradoLectura = { id: number; nombre: string };

export type ContactoPrincipalLectura = {
  nombre: string;
  telefono: string | null;
  correo: string | null;
};

export type ClienteResumen = {
  id: number;
  tipoPersona: TipoPersona;
  nombre: string;
  nombreComercial: string | null;
  correo: string | null;
  telefono: string | null;
  grupoClienteId: number | null;
  grupo: NombradoLectura | null;
  /** El documento con que se factura; sin él, consumidor final. */
  documentoFiscal: { tipo: TipoDocumentoCliente; numero: string } | null;
  contactoPrincipal: ContactoPrincipalLectura | null;
  esAgenteRetenedor: boolean;
  notas: string | null;
  activo: boolean;
  desactivadoEn: Date | null;
  creadoPorId: number | null;
  creadoEn: Date;
  actualizadoEn: Date;
};

export type ClienteDocumentoLectura = {
  id: number;
  tipo: TipoDocumentoCliente;
  numero: string;
  esFiscal: boolean;
};

export type ClienteContactoLectura = {
  id: number;
  nombre: string;
  puesto: string | null;
  telefono: string | null;
  correo: string | null;
  esPrincipal: boolean;
};

export type ClienteDireccionLectura = {
  id: number;
  alias: string | null;
  direccion: string;
  departamentoId: number | null;
  departamento: NombradoLectura | null;
  municipioId: number | null;
  municipio: NombradoLectura | null;
  referencia: string | null;
  latitud: string | null;
  longitud: string | null;
  esPrincipal: boolean;
};

export type ClienteArchivoLectura = {
  id: number;
  archivoId: string;
  tipo: TipoAdjunto;
  descripcion: string | null;
  creadoEn: Date;
};

export type ClienteDetalle = ClienteResumen & {
  archivos: ClienteArchivoLectura[];
  creadoPor: NombradoLectura | null;
  documentos: ClienteDocumentoLectura[];
  contactos: ClienteContactoLectura[];
  direcciones: ClienteDireccionLectura[];
};

/** Un cliente en un select. */
export type ClienteOpcion = {
  id: number;
  nombre: string;
  nombreComercial: string | null;
  documentoFiscal: string | null;
  telefono: string | null;
};
