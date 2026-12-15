import { DireccionOrden, Paginacion } from 'src/common/hexagonal/paginacion';

import { OrdenUsuario } from '../../domain/enums/orden-usuario.enum';

export type UsuarioFiltros = Paginacion & {
  search: string | null;
  activo: boolean | null;
  sucursalId: number | null;
  rolId: number | null;
  sortBy: OrdenUsuario;
  sortDir: DireccionOrden;
};

export type AsignacionDetalle = {
  sucursal: { id: number; codigo: string; nombre: string; activa: boolean };
  rol: { id: number; nombre: string };
};

export type UsuarioListadoItem = {
  id: number;
  correo: string;
  nombre: string;
  puesto: string | null;
  activo: boolean;
  debeCambiarContrasena: boolean;
  ultimoLoginEn: Date | null;
  asignaciones: AsignacionDetalle[];
};

export type UsuarioDetalle = UsuarioListadoItem & {
  nombres: string;
  apellidos: string | null;
  telefono: string | null;
  desactivadoEn: Date | null;
  creadoEn: Date;
  actualizadoEn: Date;
};
