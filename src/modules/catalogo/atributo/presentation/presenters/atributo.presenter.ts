import {
  AtributoDetalle,
  AtributoResumen,
} from '../../application/queries/atributo.read-model';
import {
  AtributoDetalleResponseDto,
  AtributoResponseDto,
} from '../dto/atributo-response.dto';

export class AtributoPresenter {
  static resumen(d: AtributoResumen): AtributoResponseDto {
    return {
      id: d.id,
      totalValores: d.totalValores,
      nombre: d.nombre,
      orden: d.orden,
      activo: d.activo,
      creadoEn: d.creadoEn.toISOString(),
      actualizadoEn: d.actualizadoEn.toISOString(),
    };
  }

  static detalle(d: AtributoDetalle): AtributoDetalleResponseDto {
    return {
      ...AtributoPresenter.resumen(d),
      valores: d.valores.map((x) => ({ ...x })),
    };
  }
}
