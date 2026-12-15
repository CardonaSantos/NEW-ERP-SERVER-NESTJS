import { Inject, Injectable } from '@nestjs/common';

import {
  UNIDAD_DE_TRABAJO,
  UnidadDeTrabajoPort,
} from 'src/common/transaccion/unidad-de-trabajo.port';
import {
  ActorAuditoria,
  AUDITORIA,
  AuditoriaFacadePort,
} from 'src/modules/plataforma/auditoria/public/auditoria.facade.port';

import { VarianteNoEncontradaError } from '../../domain/errors/producto-variante.errors';
import {
  PRODUCTO_CONFIGURACION_REPOSITORY,
  ProductoConfiguracionRepositoryPort,
} from '../../domain/ports/producto-configuracion-repository.port';
import {
  PRODUCTO_VARIANTE_REPOSITORY,
  ProductoVarianteRepositoryPort,
} from '../../domain/ports/producto-variante-repository.port';
import {
  normalizarValoresDeVariante,
  ValorDeVariante,
} from '../../domain/policies/configuracion-producto.policy';

export type ReemplazarValoresVarianteInput = {
  actor: ActorAuditoria;
  productoId: number;
  varianteId: number;
  valores: ValorDeVariante[];
};

/** Qué valor de cada atributo es la variante ("Talla M", "Color Negro"). */
@Injectable()
export class ReemplazarValoresVarianteUseCase {
  constructor(
    @Inject(PRODUCTO_VARIANTE_REPOSITORY)
    private readonly variantes: ProductoVarianteRepositoryPort,
    @Inject(PRODUCTO_CONFIGURACION_REPOSITORY)
    private readonly configuracion: ProductoConfiguracionRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
  ) {}

  execute(input: ReemplazarValoresVarianteInput): Promise<void> {
    return this.unidad.ejecutar(async () => {
      const variante = await this.variantes.findById(input.varianteId);
      if (!variante || variante.productoId !== input.productoId) {
        throw new VarianteNoEncontradaError();
      }
      const delProducto = await this.configuracion.atributoIdsDelProducto(
        input.productoId,
      );
      await this.configuracion.reemplazarValoresVariante(
        input.varianteId,
        normalizarValoresDeVariante(input.valores, delProducto),
      );
      await this.auditoria.registrar({
        actor: input.actor,
        accion: 'VARIANTE_VALORES_CAMBIADOS',
        entidad: 'ProductoVariante',
        entidadId: input.varianteId,
      });
    });
  }
}
