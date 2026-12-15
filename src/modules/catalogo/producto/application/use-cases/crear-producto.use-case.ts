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

import { ProductoEntity } from '../../domain/entities/producto.entity';
import {
  PRODUCTO_REPOSITORY,
  ProductoRepositoryPort,
} from '../../domain/ports/producto-repository.port';
import { CrearProductoProps } from '../../domain/props/producto.props';

export type CrearProductoInput = CrearProductoProps & { actor: ActorAuditoria };

export type CrearProductoResult = { productoId: number };

@Injectable()
export class CrearProductoUseCase {
  constructor(
    @Inject(PRODUCTO_REPOSITORY)
    private readonly repositorio: ProductoRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: CrearProductoInput): Promise<CrearProductoResult> {
    const { actor, ...datos } = input;

    return this.unidad.ejecutar(async () => {
      const nueva = ProductoEntity.create(
        { ...datos, creadoPorId: actor.usuarioId },
        this.reloj.ahora(),
      );
      const creada = await this.repositorio.create(nueva);

      await this.auditoria.registrar({
        actor,
        accion: 'PRODUCTO_CREADO',
        entidad: 'Producto',
        entidadId: creada.id!,
      });

      return { productoId: creada.id! };
    });
  }
}
