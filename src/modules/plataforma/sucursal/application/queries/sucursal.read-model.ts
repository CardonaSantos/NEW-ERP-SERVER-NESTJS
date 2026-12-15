import { DireccionOrden, Paginacion } from 'src/common/hexagonal/paginacion';

import { OrdenSucursal } from '../../domain/enums/orden-sucursal.enum';

export type SucursalFiltros = Paginacion & {
  search: string | null;
  activa: boolean | null;
  sortBy: OrdenSucursal;
  sortDir: DireccionOrden;
};

export type SucursalListadoItem = {
  id: number;
  codigo: string;
  nombre: string;
  codigoEstablecimientoSat: number;
  departamento: string;
  municipio: string;
  activa: boolean;
  usuariosAsignados: number;
};

export type SucursalDetalle = {
  id: number;
  codigo: string;
  nombre: string;
  codigoEstablecimientoSat: number;
  nombreComercial: string | null;
  direccion: string;
  departamento: { id: number; nombre: string };
  municipio: { id: number; nombre: string };
  codigoPostal: string;
  telefono: string | null;
  activa: boolean;
  desactivadaEn: Date | null;
  creadoEn: Date;
  actualizadoEn: Date;
};

export type DepartamentoConMunicipios = {
  id: number;
  codigo: string;
  nombre: string;
  municipios: { id: number; nombre: string }[];
};
