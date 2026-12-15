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
import { ProductoVarianteEntity } from '../../domain/entities/producto-variante.entity';
import { ProductoEntity } from '../../domain/entities/producto.entity';
import {
  PRODUCTO_REPOSITORY,
  ProductoRepositoryPort,
} from '../../domain/ports/producto-repository.port';
import {
  PRODUCTO_VARIANTE_REPOSITORY,
  ProductoVarianteRepositoryPort,
} from '../../domain/ports/producto-variante-repository.port';
import { CodigoEntrada } from '../../domain/props/producto-variante.props';
import { CrearProductoProps } from '../../domain/props/producto.props';

export type CrearProductoInput = CrearProductoProps & {
  actor: ActorAuditoria;
  /** SKU de la variante predeterminada; sin él se arma con el id. */
  sku?: string | null;
  /** Códigos de barras de la variante predeterminada. */
  codigos?: CodigoEntrada[];
  pesoGramos?: number | null;
};

export type CrearProductoResult = { productoId: number; varianteId: number };

@Injectable()
export class CrearProductoUseCase {
  constructor(
    @Inject(PRODUCTO_REPOSITORY)
    private readonly repositorio: ProductoRepositoryPort,
    @Inject(CATEGORIA) private readonly categorias: CategoriaFacadePort,
    @Inject(MARCA) private readonly marcas: MarcaFacadePort,
    @Inject(UNIDAD) private readonly unidades: UnidadFacadePort,
    @Inject(PRODUCTO_VARIANTE_REPOSITORY)
    private readonly variantes: ProductoVarianteRepositoryPort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  execute(input: CrearProductoInput): Promise<CrearProductoResult> {
    const { actor, sku, codigos, pesoGramos, ...datos } = input;

    return this.unidad.ejecutar(async () => {
      await validarReferencias(
        datos,
        this.categorias,
        this.marcas,
        this.unidades,
      );
      const ahora = this.reloj.ahora();
      const nueva = ProductoEntity.create(
        { ...datos, creadoPorId: actor.usuarioId },
        ahora,
      );
      const creada = await this.repositorio.create(nueva);

      // Todo producto nace con su variante predeterminada: precio, stock y
      // kardex apuntan a la variante.
      const variante = await this.variantes.create(
        ProductoVarianteEntity.create(
          {
            productoId: creada.id!,
            sku,
            esPredeterminada: true,
            pesoGramos,
            codigos,
          },
          ahora,
        ),
      );

      await this.auditoria.registrar({
        actor,
        accion: 'PRODUCTO_CREADO',
        entidad: 'Producto',
        entidadId: creada.id!,
      });

      return { productoId: creada.id!, varianteId: variante.id! };
    });
  }
}
