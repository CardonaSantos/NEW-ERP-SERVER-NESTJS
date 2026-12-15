import { DireccionOrden, Paginacion } from 'src/common/hexagonal/paginacion';

export type AuditoriaFiltros = Paginacion & {
  desde: Date | null;
  hasta: Date | null;
  sucursalId: number | null;
  actorUsuarioId: number | null;
  entidad: string | null;
  entidadId: string | null;
  accion: string | null;
  sortDir: DireccionOrden;
};

export type AuditoriaListadoItem = {
  id: string;
  accion: string;
  entidad: string;
  entidadId: string;
  actor: { id: number; nombre: string } | null;
  sucursal: { id: number; nombre: string } | null;
  ip: string | null;
  creadoEn: Date;
  cambios: { campo: string; anterior: string | null; nuevo: string | null }[];
};
