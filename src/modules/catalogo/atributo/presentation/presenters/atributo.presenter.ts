import { AtributoDetalle } from '../../application/queries/atributo.read-model';
import { AtributoResponseDto } from '../dto/atributo-response.dto';

export class AtributoPresenter {
  static detalle(d: AtributoDetalle): AtributoResponseDto {
    return {
      id: d.id,
      nombre: d.nombre,
      orden: d.orden,
      activo: d.activo,
      creadoEn: d.creadoEn.toISOString(),
      actualizadoEn: d.actualizadoEn.toISOString(),
    };
  }
}
