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
import { ProductoSoloKitError } from '../../domain/errors/producto.errors';
import { TipoProducto } from '../../domain/enums/tipo-producto.enum';
import {
  Componente,
  normalizarComponentes,
} from '../../domain/policies/configuracion-producto.policy';

export type ReemplazarComponentesProductoInput = {
  actor: ActorAuditoria;
  productoId: number;
  componentes: Componente[];
};

@Injectable()
export class ReemplazarComponentesProductoUseCase {
  constructor(
    @Inject(PRODUCTO_REPOSITORY)
    private readonly productos: ProductoRepositoryPort,
    @Inject(PRODUCTO_CONFIGURACION_REPOSITORY)
    private readonly configuracion: ProductoConfiguracionRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: ReemplazarComponentesProductoInput): Promise<void> {
    return this.unidad.ejecutar(async () => {
      const producto = await this.productos.findById(input.productoId);
      if (!producto) throw new ProductoNoEncontradoError();
      if (producto.toPrimitives().tipo !== TipoProducto.KIT) {
        throw new ProductoSoloKitError();
      }
      const propias = await this.configuracion.varianteIdsDelProducto(
        input.productoId,
      );
      await this.configuracion.reemplazarComponentes(
        input.productoId,
        normalizarComponentes(input.componentes, propias),
      );

      await this.auditoria.registrar({
        actor: input.actor,
        accion: 'PRODUCTO_COMPONENTES_CAMBIADOS',
        entidad: 'Producto',
        entidadId: input.productoId,
      });
    });
  }
}
