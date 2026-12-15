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
  cambio,
} from 'src/modules/plataforma/auditoria/public/auditoria.facade.port';

import {
  CATEGORIA,
  CategoriaFacadePort,
} from '../../../categoria/public/categoria.facade.port';
import {
  MARCA,
  MarcaFacadePort,
} from '../../../marca/public/marca.facade.port';
import {
  UNIDAD,
  UnidadFacadePort,
} from '../../../unidad/public/unidad.facade.port';
import { validarReferencias } from '../producto-referencias';
import { ProductoNoEncontradoError } from '../../domain/errors/producto.errors';
import {
  PRODUCTO_REPOSITORY,
  ProductoRepositoryPort,
} from '../../domain/ports/producto-repository.port';
import { ActualizarProductoProps } from '../../domain/props/producto.props';

export type ActualizarProductoInput = ActualizarProductoProps & {
  actor: ActorAuditoria;
  productoId: number;
};

export type ActualizarProductoResult = { camposCambiados: string[] };

@Injectable()
export class ActualizarProductoUseCase {
  constructor(
    @Inject(PRODUCTO_REPOSITORY)
    private readonly repositorio: ProductoRepositoryPort,
    @Inject(CATEGORIA) private readonly categorias: CategoriaFacadePort,
    @Inject(MARCA) private readonly marcas: MarcaFacadePort,
    @Inject(UNIDAD) private readonly unidades: UnidadFacadePort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: ActualizarProductoInput): Promise<ActualizarProductoResult> {
    const { actor, productoId, ...cambios } = input;

    return this.unidad.ejecutar(async () => {
      const existente = await this.repositorio.findById(productoId);
      if (!existente) throw new ProductoNoEncontradoError();

      const antes = existente.toPrimitives();
      await validarReferencias(
        {
          categoriaId:
            cambios.categoriaId !== antes.categoriaId
              ? cambios.categoriaId
              : undefined,
          marcaId:
            cambios.marcaId !== antes.marcaId ? cambios.marcaId : undefined,
          unidadBaseId:
            cambios.unidadBaseId !== antes.unidadBaseId
              ? cambios.unidadBaseId
              : undefined,
        },
        this.categorias,
        this.marcas,
        this.unidades,
      );
      const camposCambiados = existente.actualizar(cambios, this.reloj.ahora());
      if (camposCambiados.length === 0) return { camposCambiados };

      await this.repositorio.update(existente, antes.actualizadoEn);

      const despues = existente.toPrimitives();
      await this.auditoria.registrar({
        actor,
        accion: 'PRODUCTO_EDITADO',
        entidad: 'Producto',
        entidadId: productoId,
        cambios: camposCambiados.flatMap((campo) =>
          cambio(
            campo,
            antes[campo as keyof typeof antes],
            despues[campo as keyof typeof despues],
          ),
        ),
      });

      return { camposCambiados };
    });
  }
}
