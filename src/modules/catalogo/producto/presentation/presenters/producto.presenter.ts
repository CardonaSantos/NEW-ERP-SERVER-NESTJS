import {
  ProductoDetalleVista,
  ProductoResumenVista,
} from '../../application/queries/producto-vista';
import {
  ProductoDetalleResponseDto,
  ProductoResponseDto,
} from '../dto/producto-response.dto';

export class ProductoPresenter {
  static resumen(d: ProductoResumenVista): ProductoResponseDto {
    return {
      id: d.id,
      nombre: d.nombre,
      descripcion: d.descripcion,
      tipo: d.tipo,
      categoriaId: d.categoriaId,
      categoria: { ...d.categoria },
      marcaId: d.marcaId,
      marca: d.marca ? { ...d.marca } : null,
      unidadBaseId: d.unidadBaseId,
      unidadBase: { ...d.unidadBase },
      skuPrincipal: d.skuPrincipal,
      totalVariantes: d.totalVariantes,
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
      imagenPrincipal: d.imagenPrincipal,
    };
  }

  static detalle(d: ProductoDetalleVista): ProductoDetalleResponseDto {
    return {
      ...ProductoPresenter.resumen(d),
      creadoPor: d.creadoPor ? { ...d.creadoPor } : null,
      imagenes: d.imagenes.map((i) => ({ ...i })),
      etiquetas: d.etiquetas.map((e) => ({ ...e })),
      unidadesAlternas: d.unidadesAlternas.map((u) => ({
        unidad: { ...u.unidad },
        factor: u.factor,
      })),
      atributos: d.atributos.map((a) => ({ ...a })),
      componentes: d.componentes.map((c) => ({
        ...c,
        unidad: c.unidad ? { ...c.unidad } : null,
      })),
      variantes: d.variantes.map((v) => ({
        ...v,
        codigos: v.codigos.map((c) => ({ ...c })),
        valores: v.valores.map((x) => ({ ...x })),
      })),
    };
  }
}
