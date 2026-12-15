import { DireccionOrden, Paginacion } from 'src/common/hexagonal/paginacion';

import { TipoPersona } from '../../domain/enums/tipo-persona.enum';
import { OrdenCliente } from '../../domain/enums/orden-cliente.enum';

export type ClienteFiltros = Paginacion & {
  search: string | null;
  activo: boolean | null;
  sortBy: OrdenCliente;
  sortDir: DireccionOrden;
};

export type ClienteDetalle = {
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
