import { Inject, Injectable } from '@nestjs/common';

import { RELOJ, RelojPort } from 'src/common/reloj/reloj.port';
import {
  UNIDAD_DE_TRABAJO,
  UnidadDeTrabajoPort,
} from 'src/common/transaccion/unidad-de-trabajo.port';
import {
  ActorAuditoria,
  AUDITORIA,
  AuditoriaFacadePort,
} from 'src/modules/plataforma/auditoria/public/auditoria.facade.port';

import { ProductoVarianteEntity } from '../../domain/entities/producto-variante.entity';
import { ProductoEntity } from '../../domain/entities/producto.entity';
import { ProductoNoEncontradoError } from '../../domain/errors/producto.errors';
import {
  PRODUCTO_CONFIGURACION_REPOSITORY,
  ProductoConfiguracionRepositoryPort,
} from '../../domain/ports/producto-configuracion-repository.port';
import {
  PRODUCTO_REPOSITORY,
  ProductoRepositoryPort,
} from '../../domain/ports/producto-repository.port';
import {
  PRODUCTO_VARIANTE_REPOSITORY,
  ProductoVarianteRepositoryPort,
} from '../../domain/ports/producto-variante-repository.port';

export type DuplicarProductoInput = {
  actor: ActorAuditoria;
  productoId: number;
  /** Sin nombre, el original más " (copia)". */
  nombre?: string | null;
  sku?: string | null;
};

export type DuplicarProductoResult = { productoId: number };

/**
 * Copia la ficha (sin slug), sus etiquetas, unidades, atributos y componentes.
 * La copia nace con su propia variante predeterminada: sin códigos de barras,
 * porque cada código es único.
 */
@Injectable()
export class DuplicarProductoUseCase {
  constructor(
    @Inject(PRODUCTO_REPOSITORY)
    private readonly productos: ProductoRepositoryPort,
    @Inject(PRODUCTO_VARIANTE_REPOSITORY)
    private readonly variantes: ProductoVarianteRepositoryPort,
    @Inject(PRODUCTO_CONFIGURACION_REPOSITORY)
    private readonly configuracion: ProductoConfiguracionRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: DuplicarProductoInput): Promise<DuplicarProductoResult> {
    return this.unidad.ejecutar(async () => {
      const origen = await this.productos.findById(input.productoId);
      if (!origen) throw new ProductoNoEncontradoError();

      const p = origen.toPrimitives();
      const ahora = this.reloj.ahora();
      const copia = await this.productos.create(
        ProductoEntity.create(
          {
            nombre: input.nombre?.trim() || `${p.nombre} (copia)`,
            descripcion: p.descripcion,
            tipo: p.tipo,
            categoriaId: p.categoriaId,
            marcaId: p.marcaId,
            unidadBaseId: p.unidadBaseId,
            manejaSerie: p.manejaSerie,
            manejaLote: p.manejaLote,
            seVende: p.seVende,
            seCompra: p.seCompra,
            garantiaDias: p.garantiaDias,
            exentoIva: p.exentoIva,
            slug: null,
            creadoPorId: input.actor.usuarioId,
          },
          ahora,
        ),
      );

      await this.variantes.create(
        ProductoVarianteEntity.create(
          { productoId: copia.id!, sku: input.sku, esPredeterminada: true },
          ahora,
        ),
      );
      await this.configuracion.copiarConfiguracion(origen.id!, copia.id!);

      await this.auditoria.registrar({
        actor: input.actor,
        accion: 'PRODUCTO_DUPLICADO',
        entidad: 'Producto',
        entidadId: copia.id!,
      });

      return { productoId: copia.id! };
    });
  }
}
