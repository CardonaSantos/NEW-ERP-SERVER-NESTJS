import { CategoriaVista } from '../../application/queries/categoria-vista';
import { CategoriaNodo } from '../../application/queries/categoria.read-model';
import {
  CategoriaNodoResponseDto,
  CategoriaResponseDto,
} from '../dto/categoria-response.dto';

export class CategoriaPresenter {
  static detalle(d: CategoriaVista): CategoriaResponseDto {
    return {
      id: d.id,
      padreId: d.padreId,
      padre: d.padre ? { ...d.padre } : null,
      totalHijas: d.totalHijas,
      totalProductos: d.totalProductos,
      imagen: d.imagen,
      nombre: d.nombre,
      slug: d.slug,
      descripcion: d.descripcion,
      orden: d.orden,
      activa: d.activa,
      creadoEn: d.creadoEn.toISOString(),
      actualizadoEn: d.actualizadoEn.toISOString(),
    };
  }

  static nodo(n: CategoriaNodo): CategoriaNodoResponseDto {
    return {
      id: n.id,
      nombre: n.nombre,
      slug: n.slug,
      orden: n.orden,
      activa: n.activa,
      hijas: n.hijas.map((h) => CategoriaPresenter.nodo(h)),
    };
  }
}
