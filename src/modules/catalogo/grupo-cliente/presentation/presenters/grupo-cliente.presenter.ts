import { GrupoClienteDetalle } from '../../application/queries/grupo-cliente.read-model';
import { GrupoClienteResponseDto } from '../dto/grupo-cliente-response.dto';

export class GrupoClientePresenter {
  static detalle(d: GrupoClienteDetalle): GrupoClienteResponseDto {
    return {
      id: d.id,
      nombre: d.nombre,
      descripcion: d.descripcion,
      activo: d.activo,
      creadoEn: d.creadoEn.toISOString(),
      actualizadoEn: d.actualizadoEn.toISOString(),
    };
  }
}
