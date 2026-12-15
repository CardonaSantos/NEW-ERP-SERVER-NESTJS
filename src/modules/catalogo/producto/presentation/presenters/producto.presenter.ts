import { ProductoDetalle } from '../../application/queries/producto.read-model';
import { ProductoResponseDto } from '../dto/producto-response.dto';

export class ProductoPresenter {
  static detalle(d: ProductoDetalle): ProductoResponseDto {
    return {
      id: d.id,
      nombre: d.nombre,
      descripcion: d.descripcion,
      tipo: d.tipo,
      categoriaId: d.categoriaId,
      marcaId: d.marcaId,
      unidadBaseId: d.unidadBaseId,
      manejaSerie: d.manejaSerie,
      manejaLote: d.manejaLote,
      seVende: d.seVende,
      seCompra: d.seCompra,
      garantiaDias: d.garantiaDias,
      exentoIva: d.exentoIva,
      slug: d.slug,
      activo: d.activo,
      desactivadoEn: d.desactivadoEn?.toISOString() ?? null,
      creadoPorId: d.creadoPorId,
      creadoEn: d.creadoEn.toISOString(),
      actualizadoEn: d.actualizadoEn.toISOString(),
    };
  }
}
