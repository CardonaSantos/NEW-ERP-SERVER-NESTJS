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
import {
  ProductoInvalidoError,
  ProductoNoEncontradoError,
} from '../../domain/errors/producto.errors';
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
import {
  combinaciones,
  EjeDeMatriz,
  fragmentoDeSku,
  llaveDeCombinacion,
} from '../../domain/policies/configuracion-producto.policy';

export type GenerarVariantesMatrizInput = {
  actor: ActorAuditoria;
  productoId: number;
  ejes: EjeDeMatriz[];
  /** Base de los SKU nuevos; sin ella se usa el de la variante predeterminada. */
  skuBase?: string | null;
};

export type GenerarVariantesMatrizResult = {
  creadas: number;
  yaExistian: number;
};

/**
 * Crea una variante por cada combinación de valores que el producto aún no
 * tiene ("M / Negro", "M / Blanco"…). Las que ya existen se respetan.
 */
@Injectable()
export class GenerarVariantesMatrizUseCase {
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

  execute(
    input: GenerarVariantesMatrizInput,
  ): Promise<GenerarVariantesMatrizResult> {
    return this.unidad.ejecutar(async () => {
      const producto = await this.productos.findById(input.productoId);
      if (!producto) throw new ProductoNoEncontradoError();

      const todas = combinaciones(input.ejes);

      const delProducto = await this.configuracion.atributoIdsDelProducto(
        input.productoId,
      );
      if (input.ejes.some((e) => !delProducto.includes(e.atributoId))) {
        throw new ProductoInvalidoError(
          'Agrega primero al producto los atributos de la matriz.',
        );
      }

      const valorIds = input.ejes.flatMap((e) => e.valorIds);
      const valores = new Map(
        (await this.configuracion.valoresParaMatriz(valorIds)).map((v) => [
          v.id,
          v,
        ]),
      );
      if (valorIds.some((id) => valores.get(id)?.atributoId === undefined)) {
        throw new ProductoInvalidoError(
          'Un valor no existe, está inactivo o no pertenece a su atributo.',
        );
      }
      for (const eje of input.ejes) {
        if (
          eje.valorIds.some(
            (id) => valores.get(id)!.atributoId !== eje.atributoId,
          )
        ) {
          throw new ProductoInvalidoError(
            'Un valor no pertenece al atributo indicado.',
          );
        }
      }

      const base =
        input.skuBase?.trim() ||
        (await this.configuracion.skuPredeterminadoDe(input.productoId)) ||
        `P${input.productoId}`;
      const existentes = new Set(
        await this.configuracion.combinacionesExistentes(input.productoId),
      );
      const ahora = this.reloj.ahora();

      let creadas = 0;
      for (const combo of todas) {
        if (existentes.has(llaveDeCombinacion(combo))) continue;

        const textos = combo.map((c) => valores.get(c.atributoValorId)!.valor);
        const sku = [base, ...textos.map(fragmentoDeSku)]
          .join('-')
          .slice(0, 50);
        const variante = await this.variantes.create(
          ProductoVarianteEntity.create(
            {
              productoId: input.productoId,
              sku,
              nombre: textos.join(' / '),
              orden: creadas + 1,
            },
            ahora,
          ),
        );
        await this.configuracion.reemplazarValoresVariante(variante.id!, combo);
        creadas += 1;
      }

      await this.auditoria.registrar({
        actor: input.actor,
        accion: 'PRODUCTO_VARIANTES_GENERADAS',
        entidad: 'Producto',
        entidadId: input.productoId,
      });

      return { creadas, yaExistian: todas.length - creadas };
    });
  }
}
