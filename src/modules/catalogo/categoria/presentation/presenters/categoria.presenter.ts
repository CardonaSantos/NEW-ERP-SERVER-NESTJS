import { CategoriaDetalle } from '../../application/queries/categoria.read-model';
import { CategoriaResponseDto } from '../dto/categoria-response.dto';

export class CategoriaPresenter {
  static detalle(d: CategoriaDetalle): CategoriaResponseDto {
    return {
      id: d.id,
      padreId: d.padreId,
      nombre: d.nombre,
      slug: d.slug,
      descripcion: d.descripcion,
      orden: d.orden,
      activa: d.activa,
      creadoEn: d.creadoEn.toISOString(),
      actualizadoEn: d.actualizadoEn.toISOString(),
    };
  }
}
