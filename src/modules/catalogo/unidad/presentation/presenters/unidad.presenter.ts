import { UnidadDetalle } from '../../application/queries/unidad.read-model';
import { UnidadResponseDto } from '../dto/unidad-response.dto';

export class UnidadPresenter {
  static detalle(d: UnidadDetalle): UnidadResponseDto {
    return {
      id: d.id,
      codigo: d.codigo,
      nombre: d.nombre,
      activa: d.activa,
      creadoEn: d.creadoEn.toISOString(),
      actualizadoEn: d.actualizadoEn.toISOString(),
    };
  }
}
