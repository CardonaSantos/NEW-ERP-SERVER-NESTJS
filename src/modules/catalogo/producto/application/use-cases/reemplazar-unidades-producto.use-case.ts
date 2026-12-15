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
  normalizarUnidadesAlternas,
  UnidadAlterna,
} from '../../domain/policies/configuracion-producto.policy';

export type ReemplazarUnidadesProductoInput = {
  actor: ActorAuditoria;
  productoId: number;
  unidades: UnidadAlterna[];
};

@Injectable()
export class ReemplazarUnidadesProductoUseCase {
  constructor(
    @Inject(PRODUCTO_REPOSITORY)
    private readonly productos: ProductoRepositoryPort,
    @Inject(PRODUCTO_CONFIGURACION_REPOSITORY)
    private readonly configuracion: ProductoConfiguracionRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: ReemplazarUnidadesProductoInput): Promise<void> {
    return this.unidad.ejecutar(async () => {
      const producto = await this.productos.findById(input.productoId);
      if (!producto) throw new ProductoNoEncontradoError();
      await this.configuracion.reemplazarUnidades(
        input.productoId,
        normalizarUnidadesAlternas(
          input.unidades,
          producto.toPrimitives().unidadBaseId,
        ),
      );

      await this.auditoria.registrar({
        actor: input.actor,
        accion: 'PRODUCTO_UNIDADES_CAMBIADAS',
        entidad: 'Producto',
        entidadId: input.productoId,
      });
    });
  }
}
