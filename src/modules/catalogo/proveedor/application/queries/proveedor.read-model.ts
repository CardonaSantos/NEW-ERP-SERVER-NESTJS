import { DireccionOrden, Paginacion } from 'src/common/hexagonal/paginacion';

import { OrdenProveedor } from '../../domain/enums/orden-proveedor.enum';

export type ProveedorFiltros = Paginacion & {
  search: string | null;
  activo: boolean | null;
  sortBy: OrdenProveedor;
  sortDir: DireccionOrden;
};

export type ProveedorDetalle = {
  id: number;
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
