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
import { ProductoAtributoEnUsoError } from '../../domain/errors/producto.errors';
import {
  AtributoDelProducto,
  normalizarAtributos,
} from '../../domain/policies/configuracion-producto.policy';

export type ReemplazarAtributosProductoInput = {
  actor: ActorAuditoria;
  productoId: number;
  atributos: AtributoDelProducto[];
};

@Injectable()
export class ReemplazarAtributosProductoUseCase {
  constructor(
    @Inject(PRODUCTO_REPOSITORY)
    private readonly productos: ProductoRepositoryPort,
    @Inject(PRODUCTO_CONFIGURACION_REPOSITORY)
    private readonly configuracion: ProductoConfiguracionRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: ReemplazarAtributosProductoInput): Promise<void> {
    return this.unidad.ejecutar(async () => {
      const producto = await this.productos.findById(input.productoId);
      if (!producto) throw new ProductoNoEncontradoError();
      const nuevos = normalizarAtributos(input.atributos);

      // Un atributo que alguna variante ya usa no se puede quitar.
      const usados = await this.configuracion.atributoIdsUsadosPorVariantes(
        input.productoId,
      );
      const quedan = nuevos.map((a) => a.atributoId);
      if (usados.some((id) => !quedan.includes(id))) {
        throw new ProductoAtributoEnUsoError();
      }

      await this.configuracion.reemplazarAtributos(input.productoId, nuevos);

      await this.auditoria.registrar({
        actor: input.actor,
        accion: 'PRODUCTO_ATRIBUTOS_CAMBIADOS',
        entidad: 'Producto',
        entidadId: input.productoId,
      });
    });
  }
}
