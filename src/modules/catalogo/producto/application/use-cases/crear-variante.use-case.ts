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
import { ProductoNoEncontradoError } from '../../domain/errors/producto.errors';
import {
  PRODUCTO_REPOSITORY,
  ProductoRepositoryPort,
} from '../../domain/ports/producto-repository.port';
import {
  PRODUCTO_VARIANTE_REPOSITORY,
  ProductoVarianteRepositoryPort,
} from '../../domain/ports/producto-variante-repository.port';
import { CrearVarianteProps } from '../../domain/props/producto-variante.props';

export type CrearVarianteInput = Omit<
  CrearVarianteProps,
  'esPredeterminada'
> & { actor: ActorAuditoria };

export type CrearVarianteResult = { varianteId: number };

@Injectable()
export class CrearVarianteUseCase {
  constructor(
    @Inject(PRODUCTO_REPOSITORY)
    private readonly productos: ProductoRepositoryPort,
    @Inject(PRODUCTO_VARIANTE_REPOSITORY)
    private readonly repositorio: ProductoVarianteRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: CrearVarianteInput): Promise<CrearVarianteResult> {
    const { actor, ...datos } = input;

    return this.unidad.ejecutar(async () => {
      const producto = await this.productos.findById(datos.productoId);
      if (!producto) throw new ProductoNoEncontradoError();

      const creada = await this.repositorio.create(
        ProductoVarianteEntity.create(
          { ...datos, esPredeterminada: false },
          this.reloj.ahora(),
        ),
      );

      await this.auditoria.registrar({
        actor,
        accion: 'VARIANTE_CREADA',
        entidad: 'ProductoVariante',
        entidadId: creada.id!,
      });

      return { varianteId: creada.id! };
    });
  }
}
