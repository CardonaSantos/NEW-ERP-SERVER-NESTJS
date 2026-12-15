import { AuditoriaListadoItem } from '../../application/queries/auditoria-listado.read-model';
import { AuditoriaResponseDto } from '../dto/auditoria-response.dto';

export class AuditoriaPresenter {
  static item(r: AuditoriaListadoItem): AuditoriaResponseDto {
    return {
      id: r.id,
      accion: r.accion,
      entidad: r.entidad,
      entidadId: r.entidadId,
      actor: r.actor ? { id: r.actor.id, nombre: r.actor.nombre } : null,
      sucursal: r.sucursal
        ? { id: r.sucursal.id, nombre: r.sucursal.nombre }
        : null,
      ip: r.ip,
      creadoEn: r.creadoEn.toISOString(),
      cambios: r.cambios.map((c) => ({
        campo: c.campo,
        anterior: c.anterior,
        nuevo: c.nuevo,
      })),
    };
  }
}
