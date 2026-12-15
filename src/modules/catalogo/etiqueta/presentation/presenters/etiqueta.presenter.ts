import { EtiquetaDetalle } from '../../application/queries/etiqueta.read-model';
import { EtiquetaResponseDto } from '../dto/etiqueta-response.dto';

export class EtiquetaPresenter {
  static detalle(d: EtiquetaDetalle): EtiquetaResponseDto {
    return {
      id: d.id,
      nombre: d.nombre,
      creadoEn: d.creadoEn.toISOString(),
      actualizadoEn: d.actualizadoEn.toISOString(),
    };
  }
}
