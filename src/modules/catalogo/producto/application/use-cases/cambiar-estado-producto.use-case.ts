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
  PRODUCTO_REPOSITORY,
  ProductoRepositoryPort,
} from '../../domain/ports/producto-repository.port';

export type CambiarEstadoProductoInput = {
  actor: ActorAuditoria;
  productoId: number;
  activo: boolean;
};

export type CambiarEstadoProductoResult = {
  productoId: number;
  activo: boolean;
  cambio: boolean;
};

/** Activa o desactiva. Nada se borra: lo ya usado sigue apuntando a el producto. */
@Injectable()
export class CambiarEstadoProductoUseCase {
  constructor(
    @Inject(PRODUCTO_REPOSITORY)
    private readonly repositorio: ProductoRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(
    input: CambiarEstadoProductoInput,
  ): Promise<CambiarEstadoProductoResult> {
    return this.unidad.ejecutar(async () => {
      const existente = await this.repositorio.findById(input.productoId);
      if (!existente) throw new ProductoNoEncontradoError();

      const leidaEn = existente.actualizadoEn;
      const ahora = this.reloj.ahora();
      const cambio = input.activo
        ? existente.activar(ahora)
        : existente.desactivar(ahora);

      if (cambio) {
        await this.repositorio.update(existente, leidaEn);
        await this.auditoria.registrar({
          actor: input.actor,
          accion: input.activo ? 'PRODUCTO_ACTIVADO' : 'PRODUCTO_DESACTIVADO',
          entidad: 'Producto',
          entidadId: input.productoId,
        });
      }

      return { productoId: input.productoId, activo: input.activo, cambio };
    });
  }
}
