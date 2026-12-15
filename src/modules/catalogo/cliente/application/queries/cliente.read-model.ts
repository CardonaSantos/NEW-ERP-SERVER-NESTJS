import { DireccionOrden, Paginacion } from 'src/common/hexagonal/paginacion';

import { TipoPersona } from '../../domain/enums/tipo-persona.enum';
import { TipoDocumentoCliente } from '../../domain/enums/tipo-documento-cliente.enum';
import { OrdenCliente } from '../../domain/enums/orden-cliente.enum';

export type ClienteFiltros = Paginacion & {
  search: string | null;
  activo: boolean | null;
  sortBy: OrdenCliente;
  sortDir: DireccionOrden;
};

export type ClienteResumen = {
  id: number;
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
  municipioId: number | null;
  referencia: string | null;
  latitud: string | null;
  longitud: string | null;
  esPrincipal: boolean;
};

export type ClienteDetalle = ClienteResumen & {
  documentos: ClienteDocumentoLectura[];
  contactos: ClienteContactoLectura[];
  direcciones: ClienteDireccionLectura[];
};
