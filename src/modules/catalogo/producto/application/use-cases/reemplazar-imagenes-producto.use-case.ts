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
import {
  ARCHIVO,
  ArchivoFacadePort,
} from 'src/modules/plataforma/archivo/public/archivo.facade.port';

import {
  ProductoInvalidoError,
  ProductoNoEncontradoError,
} from '../../domain/errors/producto.errors';
import { normalizarImagenes } from '../../domain/policies/configuracion-producto.policy';
import {
  PRODUCTO_CONFIGURACION_REPOSITORY,
  ProductoConfiguracionRepositoryPort,
} from '../../domain/ports/producto-configuracion-repository.port';
import {
  PRODUCTO_REPOSITORY,
  ProductoRepositoryPort,
} from '../../domain/ports/producto-repository.port';

export type ReemplazarImagenesProductoInput = {
  actor: ActorAuditoria;
  productoId: number;
  /** En el orden en que se muestran. */
  imagenes: {
    archivoId: string;
    varianteId?: number | null;
    esPrincipal?: boolean;
    altTexto?: string | null;
  }[];
};

@Injectable()
export class ReemplazarImagenesProductoUseCase {
  constructor(
    @Inject(PRODUCTO_REPOSITORY)
    private readonly productos: ProductoRepositoryPort,
    @Inject(PRODUCTO_CONFIGURACION_REPOSITORY)
    private readonly configuracion: ProductoConfiguracionRepositoryPort,
    @Inject(ARCHIVO) private readonly archivos: ArchivoFacadePort,
    @Inject(AUDITORIA) private readonly auditoria: AuditoriaFacadePort,
    @Inject(UNIDAD_DE_TRABAJO) private readonly unidad: UnidadDeTrabajoPort,
  ) {}

  async execute(input: ReemplazarImagenesProductoInput): Promise<void> {
    const quitadas = await this.unidad.ejecutar(async () => {
      const producto = await this.productos.findById(input.productoId);
      if (!producto) throw new ProductoNoEncontradoError();

      const items = normalizarImagenes(input.imagenes);
      const ids = items.map((i) => i.archivoId);

      const descritos = await this.archivos.describir(ids);
      if (
        descritos.length !== ids.length ||
        descritos.some((d) => !d.esImagen)
      ) {
        throw new ProductoInvalidoError(
          'Una de las imágenes no existe o no es una imagen.',
        );
      }
      const variantes = await this.configuracion.varianteIdsDelProducto(
        input.productoId,
      );
      if (
        items.some(
          (i) => i.varianteId !== null && !variantes.includes(i.varianteId),
        )
      ) {
        throw new ProductoInvalidoError(
          'Una imagen apunta a una variante que no es de este producto.',
        );
      }

      const antes = await this.configuracion.archivoIdsDeImagenes(
        input.productoId,
      );
      await this.configuracion.reemplazarImagenes(input.productoId, items);

      await this.auditoria.registrar({
        actor: input.actor,
        accion: 'PRODUCTO_IMAGENES_CAMBIADAS',
        entidad: 'Producto',
        entidadId: input.productoId,
      });
      return antes.filter((id) => !ids.includes(id));
    });

    // Fuera de la transacción: borrar del almacenamiento es del archivo.
    for (const id of quitadas) {
      await this.archivos.eliminarSiHuerfano(id, input.actor);
    }
  }
}
