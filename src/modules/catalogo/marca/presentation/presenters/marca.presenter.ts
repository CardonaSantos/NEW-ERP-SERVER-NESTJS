import { MarcaDetalle } from '../../application/queries/marca.read-model';
import { MarcaResponseDto } from '../dto/marca-response.dto';

export class MarcaPresenter {
  static detalle(d: MarcaDetalle): MarcaResponseDto {
    return {
      id: d.id,
      nombre: d.nombre,
      activa: d.activa,
      creadoEn: d.creadoEn.toISOString(),
      actualizadoEn: d.actualizadoEn.toISOString(),
    };
  }
}
